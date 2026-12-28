-- Lo que pone nervioso: patrullas en coche, controles, focos, chivatos, guardias que disparan, coches fugados y pedidos urgentes.
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Config = require(ReplicatedStorage.Compartido.Config)
local Ciudad = require(ReplicatedStorage.Compartido.Ciudad)
local Red = require(ReplicatedStorage.Compartido.Red)
local Sesion = require(script.Parent.Sesion)
local Npcs = require(script.Parent.Npcs)
local Armas = require(script.Parent.Armas)

local Peligro = {}
local azar = Random.new()
local PATRULLA, FUGADO, VECINO = 4, 5, 6
local ALTO = Vector3.new(0, 4, 0)
local PUERTA = Vector3.new(340, 0, 64) -- entrada de la ciudad por la carretera

local function alerta(s: any, n: number)
	s.alerta = math.max(n, s.alerta)
	s.maxAlerta, s.visto, s.sucio = math.max(s.maxAlerta, s.alerta), os.clock(), true
end

-- CALLES ------------------------------------------------------------------------
local function cruce(p: Vector3): (number, number)
	return math.clamp(math.round(p.X / 128 + 2.5), 0, 5), math.clamp(math.round(p.Z / 128 + 2.5), 0, 5)
end
-- Siguiente punto para llegar a "meta" sin atravesar edificios.
local function siguiente(n: any, meta: Vector3): Vector3
	local aqui = n.pos * Vector3.new(1, 0, 1)
	meta *= Vector3.new(1, 0, 1)
	local fuera, metaFuera = aqui.X > 336, meta.X > 336
	if fuera and metaFuera then return meta end
	if fuera then return PUERTA end
	if (aqui - meta).Magnitude < 60 and Npcs.seVen(aqui + ALTO, meta + ALTO) then
		n.i = nil
		return meta
	end
	local i, j = n.i, n.j
	if not i then
		i, j = cruce(aqui)
	elseif (Ciudad.cruce(i, j) - aqui).Magnitude < 6 then
		-- En un cruce: al vecino que más acerca
		if metaFuera and i == 5 and j == 3 then return PUERTA + Vector3.new(20, 0, 0) end
		local a, b = cruce(if metaFuera then PUERTA else meta)
		local di, dj = a - i, b - j
		if di == 0 and dj == 0 then
			n.i = nil
			return meta
		end
		if math.abs(di) >= math.abs(dj) then i += math.sign(di) else j += math.sign(dj) end
	end
	n.i, n.j = i, j
	return Ciudad.cruce(i, j)
end

-- PATRULLAS EN COCHE ----------------------------------------------------------------
local function sitioPatrulla(p: Vector3): Vector3?
	if p.X > 336 then
		local x = if p.X < 700 then p.X + 220 else p.X - 220
		return Vector3.new(math.clamp(x, 345, 1060), 0, 64 + azar:NextNumber(-14, 14))
	end
	for _ = 1, 12 do
		local c = Ciudad.cruce(azar:NextInteger(0, 5), azar:NextInteger(0, 5))
		local d = (c - p * Vector3.new(1, 0, 1)).Magnitude
		if d > 120 and d < 300 and not Npcs.seVen(c + ALTO, p) then return c end
	end
	return nil
end
Npcs.mueve[PATRULLA] = function(n, dt, t)
	local s = n.presa
	local r = s and Sesion.de(s.j) == s and Sesion.raiz(s)
	if not r or s.bando ~= "contrabando" or s.alerta < 1 or t > n.pierde then return Npcs.quita(n) end
	local d = (r.Position - n.pos) * Vector3.new(1, 0, 1)
	if Npcs.visible(s, r, t) and d.Magnitude < 130 and Npcs.seVen(n.pos + ALTO, r.Position) then
		n.ultimo, n.pierde = r.Position, t + 11
		s.visto, s.sucio = t, true
		s.alerta = math.min(5, s.alerta + 0.12 * dt)
		s.maxAlerta = math.max(s.maxAlerta, s.alerta)
	end
	local vel = (40 + 4 * s.alerta) * (if n.freno > t then 0.3 else 1)
	if d.Magnitude < 9 and n.ultimo and Sesion.enCoche(s) and Npcs.visible(s, r, t) then
		-- Embiste: el coche aguanta unos cuantos golpes
		if (n.choque or 0) < t then
			n.choque = t + 1.7
			Armas.abolla(s, 34)
			Red.Aviso:FireAllClients("golpe", r.Position)
		end
		return
	elseif d.Magnitude < 7 then
		return
	end
	if n.ultimo then Npcs.camina(n, siguiente(n, n.ultimo), vel, dt) end
end

-- COCHES FUGADOS, para la policía ------------------------------------------------------
Npcs.mueve[FUGADO] = function(n, dt, t)
	local cerca = false
	for _, s in Sesion.todas do
		local r = s.bando == "policia" and Sesion.raiz(s)
		if r and (r.Position - n.pos).Magnitude < 70 then cerca = true end
	end
	n.huye = cerca
	if (n.pos - n.meta).Magnitude < 12 then return Npcs.quita(n) end
	Npcs.camina(n, siguiente(n, n.meta), (if cerca then 57 else 44) * (if n.freno > t then 0.3 else 1), dt)
end
local function fuga()
	for _, n in Npcs.lista do if n.tipo == FUGADO then return end end
	local hay = false
	for _, s in Sesion.todas do hay = hay or s.bando == "policia" end
	if not hay then return end
	local n = Npcs.crea(FUGADO, Vector3.new(1060, 0, 64), -Vector3.xAxis)
	n.i, n.j = nil :: any, nil :: any
	n.meta = Ciudad.comprador(azar:NextInteger(1, #Ciudad.BARRIOS)) * Vector3.new(1, 0, 1)
	n.premio = 3
	for _, s in Sesion.todas do
		if s.bando == "policia" then Sesion.nota(s, "¡Un coche cargado se ha saltado la frontera! Va hacia la ciudad", "mal") end
	end
end

-- VECINOS: pasean y a veces se chivan -----------------------------------------------------
Npcs.mueve[VECINO] = function(n, dt, t)
	if #n.ruta == 0 then
		local ops = {}
		for _, d in { { 1, 0 }, { -1, 0 }, { 0, 1 }, { 0, -1 } } do
			local i, j = n.i + d[1], n.j + d[2]
			if i >= 0 and i <= 5 and j >= 0 and j <= 5 then table.insert(ops, { i, j }) end
		end
		local e = ops[azar:NextInteger(1, #ops)]
		n.i, n.j = e[1], e[2]
		n.ruta = { Npcs.carril(e[1], e[2], 12) }
	end
	if Npcs.camina(n, n.ruta[1], if n.huye then 15 else 6, dt) then table.remove(n.ruta, 1) end
	n.huye = n.tiro ~= nil and n.tiro > t
	local vistos = n.visto or {}
	n.visto = vistos
	for _, s in Sesion.todas do
		local r = s.bando == "contrabando" and Sesion.cuenta(s) > 0 and s.alerta < 1 and not Sesion.enCoche(s) and Sesion.raiz(s)
		if r and (vistos[s.j] or 0) < t and (r.Position - n.pos).Magnitude < 15 and Npcs.visible(s, r, t) then
			vistos[s.j] = t + 25
			if azar:NextNumber() < Config.ProbChivato * (1 - Sesion.mod(s, "vision")) then
				n.tiro = t + 5
				alerta(s, 1.6)
				Red.Aviso:FireAllClients("chivato", n.id)
				Sesion.nota(s, "Un vecino te ha visto el saco y ha avisado a la Brigada", "mal")
			end
		end
	end
end

-- GUARDIAS QUE DISPARAN pintura a quien lleva tres luces o más ----------------------------------
Npcs.alDisparar = function(n, s)
	local r, h = Sesion.raiz(s)
	if not r or not h then return end
	local coche = Sesion.enCoche(s)
	local mueve = math.clamp(r.AssemblyLinearVelocity.Magnitude / 40, 0, 1)
	local da = azar:NextNumber() < 0.62 - 0.34 * mueve
	local ini = n.pos + Vector3.new(0, 3.8, 0)
	local fin = r.Position + (if da then Vector3.zero else Vector3.new(azar:NextNumber(-5, 5), azar:NextNumber(-1, 4), azar:NextNumber(-5, 5)))
	Red.Aviso:FireAllClients("disparo", false, ini, { fin }, "pistola")
	if not da or s.inmune > os.clock() then return end
	if coche then return Armas.abolla(s, 10) end
	h.Health = math.max(0, h.Health - 9)
	Sesion.avisa(s, "herido", nil, 9)
end

-- UN VISTAZO A CADA JUGADOR ------------------------------------------------------------------
local lento, rapido, sigFuga, sigUrge = 0, 0, 45, 40
local function vigila(s: any, t: number)
	local r = Sesion.raiz(s)
	if not r or s.bando ~= "contrabando" or Sesion.enCarcel(s) then return end
	local p, n = r.Position, Sesion.cuenta(s)
	-- Meter carga en la ciudad, por donde sea
	if p.X > 1200 then
		s.lado = "fuera"
	elseif p.X < 966 and s.lado == "fuera" then
		s.lado = "dentro"
		if n > 0 then
			Sesion.mision(s, "frontera", 1)
			Sesion.xp(s, 20 + n * 3)
			Sesion.nota(s, "Carga dentro. Queda la carretera: el control se esquiva por el campo", "bien")
		end
	end
	-- Control de carretera
	local este = p.X > Ciudad.CONTROL.X
	if s.este == true and not este and n > 0 and math.abs(p.Z - 64) < 25 and s.alerta < 1 and Npcs.visible(s, r, t) then
		if azar:NextNumber() < Config.ProbControl then
			alerta(s, 2.4)
			Sesion.nota(s, "¡Alto! El control te ha visto la carga", "mal")
		else
			Sesion.nota(s, "El del control estaba bostezando. Has tenido suerte", "bien")
		end
	end
	s.este = este
	-- Focos de la senda
	if n > 0 and p.X > 940 and p.X < 1196 and p.Z < -48 and Npcs.visible(s, r, t) then
		for k = 1, #Ciudad.FOCOS do
			local d = (p - Ciudad.foco(k, workspace:GetServerTimeNow())) * Vector3.new(1, 0, 1)
			if d.Magnitude < Ciudad.RADIO_FOCO then
				if s.alerta < 2 then Sesion.nota(s, "¡Te ha pillado el foco!", "mal") end
				alerta(s, 2)
				for _, g in Npcs.lista do
					if g.tipo == 1 and (g.pos - p).Magnitude < 90 then g.presa, g.ultimo, g.pierde = s, p, t + 5 end
				end
			end
		end
	end
end
local function manda(s: any, t: number, total: number): boolean
	local r = Sesion.raiz(s)
	if not r or s.bando ~= "contrabando" or s.alerta < 2 or total >= Config.Patrullas or not Npcs.visible(s, r, t) then return false end
	if r.Position.X > 1060 or (r.Position.Z < -48 and r.Position.X > 336) then return false end
	local suyas = 0
	for _, n in Npcs.lista do if n.tipo == PATRULLA and n.presa == s then suyas += 1 end end
	if suyas >= math.clamp(math.floor(s.alerta) - 1, 1, 3) then return false end
	local donde = sitioPatrulla(r.Position)
	if not donde then return false end
	local n = Npcs.crea(PATRULLA, donde, -Vector3.xAxis)
	n.i, n.j = nil :: any, nil :: any
	n.presa, n.ultimo, n.pierde = s, r.Position, t + 14
	if suyas == 0 then Sesion.nota(s, "Una patrulla sale a por ti: piérdela de vista", "mal") end
	return true
end

function Peligro.paso(t: number)
	if t < rapido then return end
	rapido = t + 0.15
	for _, s in Sesion.todas do vigila(s, t) end
	if t < lento then return end
	lento = t + 3
	local total, fugado = 0, nil :: any
	for _, n in Npcs.lista do
		if n.tipo == PATRULLA then total += 1 elseif n.tipo == FUGADO then fugado = n end
	end
	for _, s in Sesion.todas do
		if manda(s, t, total) then total += 1 end
	end
	workspace:SetAttribute("Fuga", if fugado then fugado.pos else nil)
	if t > sigFuga then
		sigFuga = t + azar:NextNumber(55, 90)
		fuga()
	end
	-- Pedido urgente: un comprador paga el doble durante un minuto y medio, hasta la primera venta
	local ahora = workspace:GetServerTimeNow()
	if (workspace:GetAttribute("Urge") or 0) > 0 and (workspace:GetAttribute("UrgeFin") or 0) < ahora then workspace:SetAttribute("Urge", 0) end
	if t > sigUrge then
		sigUrge = t + azar:NextNumber(130, 180)
		local b = azar:NextInteger(1, #Ciudad.BARRIOS)
		workspace:SetAttribute("UrgeFin", ahora + 90)
		workspace:SetAttribute("Urge", b)
		for _, s in Sesion.todas do
			if s.bando == "contrabando" then Sesion.nota(s, `Pedido urgente en {Ciudad.BARRIOS[b].nombre}: pagan el doble`, "bien") end
		end
	end
end
function Peligro.empieza()
	local t = os.clock()
	sigFuga, sigUrge = t + 45, t + 40
end
return Peligro
