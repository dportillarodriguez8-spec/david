-- Reglas del juego: bandos, comprar y vender, alerta, detenciones, barrios y fiesta.
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Config = require(ReplicatedStorage.Compartido.Config)
local Ciudad = require(ReplicatedStorage.Compartido.Ciudad)
local Red = require(ReplicatedStorage.Compartido.Red)
local Sesion = require(script.Parent.Sesion)
local Npcs = require(script.Parent.Npcs)
local Aspecto = require(script.Parent.Aspecto)
local Herramientas = require(script.Parent.Herramientas)
local Armas = require(script.Parent.Armas)

local Vehiculos = require(script.Parent.Vehiculos)

local Partida = { pasos = {} :: { (number) -> () } }
local azar = Random.new()
local function rebota(p: Vector3): Vector3
	return p + Vector3.new(azar:NextNumber(-6, 6), 4, azar:NextNumber(-3, 3))
end

function Partida.salida(s: any): Vector3
	if Sesion.enCarcel(s) then return Ciudad.CELDAS[s.j.UserId % #Ciudad.CELDAS + 1] + Vector3.new(0, 3, 0) end
	return rebota(if s.bando ~= "policia" then Ciudad.INICIO_CONTRABANDO elseif s.puesto == "frontera" then Ciudad.PUESTO_FRONTERA else Ciudad.SALIDA_COMISARIA)
end

-- Aparición del personaje, con todo lo que lleva puesto.
function Partida.aparece(s: any)
	if not s.j.Parent then return end
	s.j:LoadCharacter()
	local p = s.j.Character
	local h = p and p:WaitForChild("Humanoid", 10)
	if not p or not h or s.j.Character ~= p then return end
	-- Cada cual mira hacia lo suyo: el pueblo, las barreras o la calle
	p:PivotTo(CFrame.new(Partida.salida(s)) * CFrame.Angles(0, if s.bando == "policia" and s.puesto ~= "frontera" then math.pi else -math.pi / 2, 0))
	table.clear(s.rastro)
	s.montado, s.caja, s.captura = false, 0, 0
	s.quieto, s.tumba, s.balas, s.recargando = 0, nil, {}, 0
	Aspecto.viste(s)
	Sesion.velocidad(s)
	h.Died:Once(function()
		-- Caerse o reiniciarse no sirve para librarse de la policía
		local por = s.tumba
		if por and Sesion.de(por.j) ~= por then por = nil end
		if s.bando == "policia" then
			if por then
				Sesion.nota(por, `Has dejado a {s.j.DisplayName} de colores`, "bien")
				Sesion.xp(por, 25)
				por.alerta, por.maxAlerta = math.min(5, por.alerta + 1), 5
			end
		elseif s.alerta >= 1 or s.captura > 0 then
			Partida.detiene(s, por)
		else
			s.carga = {}
			Aspecto.saco(s)
		end
		s.sucio = true
		task.wait(3)
		if Sesion.de(s.j) == s and s.j.Character == p then Partida.aparece(s) end
	end)
end

function Partida.bando(s: any, b: any, puesto: any)
	puesto = if b ~= "policia" then nil elseif puesto == "frontera" then "frontera" else "ciudad"
	if (b ~= "policia" and b ~= "contrabando") or (b == s.bando and puesto == s.puesto) or Sesion.enCarcel(s) then return end
	local t = os.clock()
	if s.bando then
		if s.alerta >= 1 or Sesion.cuenta(s) > 0 or s.enMano > 0 then return Sesion.nota(s, "Primero vende, guarda el dinero y despista a la policía", "mal") end
		if t < (s.recarga.bando or 0) then return Sesion.nota(s, "Espera un poco para volver a cambiar", "mal") end
	else
		s.novato = t + 30
	end
	s.recarga.bando = t + 20
	Vehiculos.quita(s)
	s.mano = nil
	s.bando, s.puesto, s.lado = b, puesto, nil
	s.j:SetAttribute("Bando", b)
	s.j.Team = game:GetService("Teams"):FindFirstChild(if b == "policia" then "Policía" else "Contrabandistas")
	Partida.aparece(s)
	s.sucio = true
end

function Partida.compra(s: any, id: any, n: any)
	local m = Config.busca(id)
	local r = Sesion.raiz(s)
	if not m or not m.venta or not r or s.bando ~= "contrabando" or type(n) ~= "number" or n ~= n then return end
	if not Ciudad.enSalida(r.Position) then return end
	if s.d.nivel < m.nivel then return Sesion.nota(s, "Lo desbloqueas en el nivel " .. m.nivel, "mal") end
	n = math.min(math.clamp(math.floor(n), 1, 99), Sesion.hueco(s) - Sesion.cuenta(s))
	if n <= 0 then return Sesion.nota(s, "Llevas la mochila llena", "mal") end
	n = math.min(n, math.floor(s.d.monedas / m.coste))
	if n <= 0 then
		-- Nadie se queda atascado sin dinero: el primer pato se fía
		if m.id == "pato" and Sesion.cuenta(s) == 0 and s.enMano == 0 then n = 1 else return Sesion.nota(s, "No te llega el dinero", "mal") end
	end
	s.d.monedas = math.max(0, s.d.monedas - n * m.coste)
	s.carga[m.id] = (s.carga[m.id] or 0) + n
	Aspecto.saco(s)
	Sesion.avisa(s, "comprado", m.id, n)
	s.sucio = true
end

-- Bombas de confeti y papeles falsos, para la frontera.
function Partida.compraExtra(s: any, que: any)
	if que ~= "bomba" and que ~= "papeles" then return end
	local coste = (Config.Frontera :: any)[que]
	local k = if que == "bomba" then "bombas" else "papeles"
	if s.d[k] >= 10 then return Sesion.nota(s, "No te caben más", "mal") end
	if s.d.monedas < coste then return Sesion.nota(s, "No te llega el dinero", "mal") end
	s.d.monedas -= coste
	s.d[k] += 1
	Sesion.avisa(s, "mejorado", que)
	s.sucio = true
end

function Partida.vende(s: any, b: number)
	local r = Sesion.raiz(s)
	if not r or s.bando ~= "contrabando" or Sesion.enCarcel(s) or (r.Position - Ciudad.comprador(b)).Magnitude > 22 then return end
	local n = Sesion.cuenta(s)
	if n == 0 then return Sesion.nota(s, "No llevas nada que vender. Se compra al otro lado de la frontera", "mal") end
	local grande = b == Ciudad.GRANDE
	local urge = workspace:GetAttribute("Urge") == b
	local pide, total, pedidos = workspace:GetAttribute("Pide" .. b), 0, 0
	for id, c in s.carga do
		total += Config.busca(id).venta * c * (if id == pide then 1.5 else 1)
		if id == pide then pedidos += c end
	end
	total = math.floor(total * Sesion.multiplica(s) * (if grande then Config.Frontera.paga else 1) * (if urge then Config.PagaUrgente else 1))
	if urge then workspace:SetAttribute("Urge", 0) end
	s.carga = {}
	s.enMano += total
	s.d.ventas += n
	s.alerta = math.min(5, s.alerta + 0.9 + n * 0.15)
	s.maxAlerta = math.max(s.maxAlerta, s.alerta)
	s.visto = os.clock()
	Aspecto.saco(s)
	Sesion.xp(s, 6 + total ^ 0.62)
	Sesion.mision(s, "vender", n)
	if pedidos > 0 then Sesion.mision(s, "demanda", pedidos) end
	Red.Aviso:FireAllClients("venta", b, s.j, total)
	if not grande and (workspace:GetAttribute("Fiesta") or 0) <= workspace:GetServerTimeNow() then
		local k = "Barrio" .. b
		local antes = workspace:GetAttribute(k) or 0
		local ahora = math.min(1, antes + n / Config.VentasPorBarrio)
		workspace:SetAttribute(k, ahora)
		if antes < 1 and ahora >= 1 then Red.Aviso:FireAllClients("nota", Ciudad.BARRIOS[b].nombre .. " ha recuperado el color", "bien") end
	end
end

function Partida.detiene(s: any, por: any?)
	local botin = s.enMano
	for id, c in s.carga do botin += Config.busca(id).venta * c end
	s.carga, s.enMano = {}, 0
	s.alerta, s.marcado, s.captura, s.maxAlerta, s.caja, s.quieto, s.mano = 0, 0, 0, 0, 0, 0, nil
	s.montado = false
	s.preso = os.clock() + Config.Condena * (1 - Sesion.mod(s, "condena")) * (1 - Config.valor("lima", "quita", Sesion.herr(s, "lima")) / 100)
	if Sesion.raiz(s) then
		Aspecto.caja(s, false)
		Aspecto.viste(s)
		Vehiculos.quita(s)
		Sesion.mueve(s, CFrame.new(Partida.salida(s)))
	end
	Sesion.velocidad(s)
	Sesion.avisa(s, "detenido", por and por.j.DisplayName or nil, botin)
	s.sucio = true
	local b = 1
	if por then
		local premio = math.floor((60 + botin * 0.4) * Sesion.multiplica(por))
		por.d.monedas += premio
		por.d.arrestos += 1
		Sesion.xp(por, 25 + premio ^ 0.62)
		Sesion.mision(por, "arrestos", 1)
		Sesion.avisa(por, "arresto", s.j.DisplayName, premio)
		b = 3
	end
	-- Cada detención apaga un poco el barrio que iba más avanzado
	local cual, mayor = nil, 0
	for i = 1, #Ciudad.BARRIOS do
		local v = workspace:GetAttribute("Barrio" .. i) or 0
		if v > mayor and v < 1 then cual, mayor = i, v end
	end
	if cual then workspace:SetAttribute("Barrio" .. cual, math.max(0, mayor - b / Config.VentasPorBarrio)) end
end

local function detieneMula(n: any, por: any)
	Npcs.quita(n)
	local premio = math.floor((45 + por.d.nivel * 7) * (n.premio or 1) * Sesion.multiplica(por))
	por.d.monedas += premio
	por.d.arrestos += 1
	Sesion.xp(por, 14 + premio ^ 0.62)
	Sesion.mision(por, "arrestos", 1)
	Sesion.avisa(por, "arresto", if n.tipo == 5 then "un coche fugado" else "un contrabandista", premio)
end

Armas.detiene, Armas.detieneMula = Partida.detiene, detieneMula

local function ritmo(p: any): number
	return 1 / (Config.TiempoCaptura * (1 - Config.valor("esposas", "quita", Sesion.herr(p, "esposas")) / 100))
end

-- Quien aguanta cerca de un sospechoso lo detiene. No hay que apretar nada: vale igual en móvil y con mando.
local function capturas(dt: number, t: number)
	for _, s in Sesion.todas do
		local r = Sesion.raiz(s)
		if r and Sesion.sospechoso(s) and not (s.alerta < 2 and Ciudad.enSalida(r.Position)) then
			local mejor, quien, guardia = 0, nil, false
			if s.inmune < t then
				for _, p in Sesion.todas do
					local rp = p.bando == "policia" and Sesion.raiz(p)
					if rp and p.freno < t and s.novato < t and (rp.Position - r.Position).Magnitude < Config.RadioCaptura * (1 + Sesion.mod(p, "alcance")) and Npcs.seVen(rp.Position, r.Position) then
						local k = ritmo(p)
						if k > mejor then mejor, quien = k, p end
					end
				end
				for _, n in Npcs.lista do
					if n.tipo == 1 and n.presa == s and n.rueda < t and n.lelo < t and (n.pos + Vector3.new(0, 3, 0) - r.Position).Magnitude < 7 then
						if 1 > mejor then mejor, quien, guardia = 1, nil, true end
					elseif n.tipo == 4 and n.presa == s and n.rueda < t and n.lelo < t and (n.pos + Vector3.new(0, 3, 0) - r.Position).Magnitude < 12 then
						-- A quien va en coche solo lo cogen si lo tienen parado
						if (not Sesion.enCoche(s) or r.AssemblyLinearVelocity.Magnitude < 14) and 0.75 > mejor then mejor, quien, guardia = 0.75, nil, true end
					end
				end
			end
			local antes = s.captura
			s.captura = if mejor > 0 then s.captura + mejor * dt else math.max(0, s.captura - dt * 0.8)
			if s.captura ~= antes then s.sucio = true end
			if s.captura >= 1 and (quien or guardia) then Partida.detiene(s, quien) end
		elseif s.captura > 0 then
			s.captura, s.sucio = 0, true
		end
	end
	for _, n in table.clone(Npcs.lista) do
		if n.tipo == 2 or n.tipo == 5 then
			local mejor, quien = 0, nil :: any
			for _, p in Sesion.todas do
				local rp = p.bando == "policia" and Sesion.raiz(p)
				if rp and p.freno < t and (rp.Position - n.pos).Magnitude < Config.RadioCaptura * (1 + Sesion.mod(p, "alcance")) + (if n.tipo == 5 then 9 else 1) then
					local k = ritmo(p)
					if k > mejor then mejor, quien = k, p end
				end
			end
			n.captura = if quien then n.captura + mejor * dt else math.max(0, n.captura - dt)
			if quien and n.captura >= 1 then detieneMula(n, quien) end
		end
	end
end

local function jugador(s: any, dt: number, t: number)
	if s.preso > 0 and s.preso < t then
		s.preso = 0
		if Sesion.raiz(s) then Sesion.mueve(s, CFrame.new(Partida.salida(s))) end
		Sesion.velocidad(s)
		s.sucio = true
	end
	if s.invisible > 0 and s.invisible < t then
		s.invisible = 0
		s.j:SetAttribute("Invisible", nil)
	end
	for _, k in { "sprint", "freno", "quieto" } do
		if s[k] > 0 and s[k] < t then
			s[k] = 0
			Sesion.velocidad(s)
		end
	end
	local r = Sesion.raiz(s)
	if not r or s.bando ~= "contrabando" then return end
	local guarida = Npcs.enGuarida(r.Position)
	if guarida and s.enMano > 0 then
		local n = s.enMano
		s.enMano = 0
		s.d.monedas += n
		Sesion.mision(s, "guardar", n)
		Sesion.avisa(s, "guardado", n)
		if not s.d.tutorial then
			s.d.tutorial = true
			s.d.fichas += 1
			Sesion.nota(s, "Has aprendido el oficio. Te llevas una ficha de clase", "bien")
		end
		s.sucio = true
	end
	if s.alerta > 0 and t - s.visto > 3 then
		s.alerta = math.max(0, s.alerta - dt * 0.1 * (1 + Sesion.mod(s, "calma")) * (if guarida then 3 else 1))
		s.sucio = true
		if s.alerta < 1 and s.maxAlerta >= 1 then
			s.maxAlerta = 0
			Sesion.mision(s, "fugas", 1)
			Sesion.xp(s, 12)
			Sesion.nota(s, "Has despistado a la policía", "bien")
		end
	end
end

local function demanda()
	local tope = 1
	for _, s in Sesion.todas do tope = math.max(tope, s.d.nivel) end
	local ops = {}
	for _, m in Config.Mercancia do
		if m.nivel <= tope + 2 then table.insert(ops, m.id) end
	end
	for b = 1, Ciudad.GRANDE do workspace:SetAttribute("Pide" .. b, ops[azar:NextInteger(1, #ops)]) end
end

local function fiesta()
	local ahora = workspace:GetServerTimeNow()
	local fin = workspace:GetAttribute("Fiesta") or 0
	if fin > 0 and fin < ahora then
		workspace:SetAttribute("Fiesta", 0)
		for b = 1, #Ciudad.BARRIOS do workspace:SetAttribute("Barrio" .. b, 0) end
		Red.Aviso:FireAllClients("nota", "Se acabó la fiesta. La ciudad vuelve al gris", "info")
	elseif fin == 0 then
		for b = 1, #Ciudad.BARRIOS do
			if (workspace:GetAttribute("Barrio" .. b) or 0) < 1 then return end
		end
		workspace:SetAttribute("Fiesta", ahora + Config.DuracionFiesta)
		Red.Aviso:FireAllClients("fiesta")
	end
end

function Partida.empieza()
	for b = 1, #Ciudad.BARRIOS do workspace:SetAttribute("Barrio" .. b, 0) end
	workspace:SetAttribute("Fiesta", 0)
	demanda()
	local reloj, lento, pide = 0, 0, 0
	game:GetService("RunService").Heartbeat:Connect(function(dt)
		reloj += dt
		if reloj < 0.1 then return end
		dt, reloj = math.min(reloj, 0.5), 0
		local t = os.clock()
		Npcs.paso(dt)
		Npcs.manda()
		Herramientas.paso()
		Vehiculos.paso(t)
		for _, f in Partida.pasos do f(t) end
		capturas(dt, t)
		for _, s in Sesion.todas do jugador(s, dt, t) end
		lento += dt
		if lento >= 0.5 then
			lento = 0
			fiesta()
			for _, s in Sesion.todas do
				local r = Sesion.raiz(s)
				if r then
					table.insert(s.rastro, r.Position)
					if #s.rastro > 10 then table.remove(s.rastro, 1) end
				end
				s.j:SetAttribute("Sospechoso", Sesion.sospechoso(s))
				s.j:SetAttribute("Alerta", math.floor(s.alerta))
			end
		end
		pide += dt
		if pide > 90 then
			pide = 0
			demanda()
		end
		for _, s in Sesion.todas do
			if s.sucio then Sesion.envia(s) end
		end
	end)
	for b = 1, Ciudad.GRANDE do
		local p = Instance.new("Part")
		p.Name, p.Size, p.Anchored, p.Transparency, p.CanCollide = "Comprador" .. b, Vector3.new(2, 2, 2), true, 1, false
		p.Position = Ciudad.comprador(b) + Vector3.new(0, 2.5, 0)
		p.Parent = workspace
		local pp = Instance.new("ProximityPrompt")
		pp.ActionText, pp.ObjectText, pp.HoldDuration, pp.MaxActivationDistance, pp.RequiresLineOfSight = "Vender todo", "Comprador", 0.6, 11, false
		pp.Parent = p
		pp.Triggered:Connect(function(j)
			local s = Sesion.de(j)
			if s then Partida.vende(s, b) end
		end)
	end
	local m = Instance.new("Part")
	m.Name, m.Size, m.Anchored, m.Transparency, m.CanCollide = "Proveedor", Vector3.new(2, 2, 2), true, 1, false
	m.Position = Ciudad.ALMACEN + Vector3.new(0, 2.5, 0)
	m.Parent = workspace
	local pp = Instance.new("ProximityPrompt")
	pp.ActionText, pp.ObjectText, pp.MaxActivationDistance, pp.RequiresLineOfSight = "Ver mercancía", "Proveedora", 14, false
	pp.Parent = m
	pp.Triggered:Connect(function(j)
		local s = Sesion.de(j)
		if s and s.bando == "contrabando" then Sesion.avisa(s, "abre", "almacen") elseif s then Sesion.nota(s, "Aquí no hay nada que ver, agente", "info") end
	end)
end
return Partida
