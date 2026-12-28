-- Armas de los dos bandos, táser y esposas. El cliente solo dice hacia dónde apunta: el servidor decide si da.
-- Disparan pintura: sin sangre y sin muertes, quien cae vuelve a su base.
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Config = require(ReplicatedStorage.Compartido.Config)
local Ciudad = require(ReplicatedStorage.Compartido.Ciudad)
local Red = require(ReplicatedStorage.Compartido.Red)
local Sesion = require(script.Parent.Sesion)
local Npcs = require(script.Parent.Npcs)
local Aspecto = require(script.Parent.Aspecto)

local Armas = {}
Armas.detiene = nil :: any -- lo pone Partida, que conoce las detenciones
Armas.detieneMula = nil :: any
local azar = Random.new()
local rayo = RaycastParams.new()
rayo.FilterType = Enum.RaycastFilterType.Include

-- En las bases no se dispara ni se recibe: nadie puede esperarte al aparecer.
local function enBase(p: Vector3): boolean
	return Ciudad.enSalida(p) or (p - Ciudad.COMISARIA).Magnitude < 62 or (p - Ciudad.PUESTO_FRONTERA).Magnitude < 26
end
local function direccion(dir: any): Vector3?
	if typeof(dir) ~= "Vector3" or dir ~= dir or dir.Magnitude < 0.5 or dir.Magnitude > 2 then return nil end
	return dir.Unit
end
local function pasajero(s: any): boolean
	local _, h = Sesion.raiz(s)
	return h ~= nil and h.SeatPart ~= nil and h.SeatPart.Name == "Asiento"
end
local function puede(s: any): (BasePart?, Humanoid?)
	local r, h = Sesion.raiz(s)
	local t = os.clock()
	if not r or not h or not s.bando or Sesion.enCarcel(s) or s.quieto > t or s.caja > t or (h.SeatPart and not pasajero(s)) then return nil, nil end
	return r, h
end

type Blanco = { que: string, quien: any, dist: number }
-- Lo primero que toca el disparo: jugador, coche, personaje o pared.
local function traza(s: any, o: Vector3, dir: Vector3, alcance: number, holgura: number): (Blanco?, Vector3)
	local pared = workspace:Raycast(o, dir * alcance, rayo)
	local lim = if pared then pared.Distance else alcance
	local mejor: Blanco? = nil
	local function mira(que: string, quien: any, pos: Vector3, ancho: number, alto: number)
		local d = pos - o
		local k = d:Dot(dir)
		if k < 0 or k > lim then return end
		local fuera = d - dir * k
		if math.abs(fuera.Y) < alto and (fuera * Vector3.new(1, 0, 1)).Magnitude < ancho then
			lim = k
			mejor = { que = que, quien = quien, dist = k }
		end
	end
	for _, x in Sesion.todas do
		local rx = Sesion.raiz(x)
		if x ~= s and x.bando and x.bando ~= s.bando and rx and not Sesion.enCarcel(x) then
			local coche = Sesion.enCoche(x) and x.vehiculo and x.vehiculo.PrimaryPart
			if coche then mira("coche", x, coche.Position, 5, 4) else mira("jugador", x, rx.Position, 1.8 * holgura, 3.2) end
		end
	end
	for _, n in Npcs.lista do
		if s.bando == "policia" then
			if n.tipo == 2 or n.tipo == 5 then mira("npc", n, n.pos + Vector3.new(0, 3, 0), if n.tipo == 5 then 5 else 1.8 * holgura, 3.4) end
		elseif n.tipo == 1 or n.tipo == 4 then
			mira("npc", n, n.pos + Vector3.new(0, 3, 0), if n.tipo == 4 then 5 else 1.8 * holgura, 3.4)
		end
	end
	return mejor, o + dir * lim
end

-- La policía solo puede ir a por sospechosos; disparar te convierte en uno.
local function vale(s: any, x: any): boolean
	local r = Sesion.raiz(x)
	local t = os.clock()
	if not r or x.inmune > t or x.novato > t or enBase(r.Position) then return false end
	return s.bando ~= "policia" or Sesion.sospechoso(x)
end

-- Daño al coche de un jugador, venga de un disparo o de un golpe.
function Armas.abolla(x: any, dano: number)
	local v = x.vehiculo
	if not v or not v.PrimaryPart then return end
	local vida = (v:GetAttribute("Vida") or Config.VidaCoche) - dano
	if vida <= 0 then
		-- Coche averiado: va a paso de tortuga unos segundos
		vida = Config.VidaCoche
		x.averia = os.clock() + 7
		Red.Aviso:FireAllClients("averia", v.PrimaryPart.Position)
		Sesion.nota(x, "Tu coche no puede más: apenas anda", "mal")
	end
	v:SetAttribute("Vida", vida)
end

local function toca(s: any, b: Blanco, dano: number)
	local t = os.clock()
	if b.que == "jugador" then
		if not vale(s, b.quien) then return end
		local _, h = Sesion.raiz(b.quien)
		if not h then return end
		b.quien.tumba = s
		h.Health = math.max(0, h.Health - dano)
		Sesion.avisa(b.quien, "herido", s.j, dano)
	elseif b.que == "coche" then
		local x = b.quien
		if not vale(s, x) then return end
		Armas.abolla(x, dano)
	else
		local n = b.quien
		n.vida = (n.vida or (if n.tipo >= 4 then 160 else Config.VidaNpc)) - dano
		if n.vida <= 0 then
			n.vida = nil
			n.lelo, n.presa = t + 7, nil
			Sesion.xp(s, 4)
		end
	end
	Sesion.avisa(s, "acierto", dano)
end

function Armas.equipa(s: any, que: any)
	if que ~= nil and que ~= "arma" and que ~= "taser" and que ~= "esposas" then return end
	if que and que ~= "arma" and s.bando ~= "policia" then return end
	if s.mano == que then que = nil end
	s.mano = que
	s.sucio = true
	Aspecto.mano(s)
end

local function carga(s: any, a: any): number
	return s.balas[a.id] or a.cargador
end
function Armas.recarga(s: any)
	local a = Config.busca(s.d.arma)
	local t = os.clock()
	if not a or not s.bando or s.recargando > t or carga(s, a) >= a.cargador then return end
	s.recargando = t + a.recarga
	s.sucio = true
	task.delay(a.recarga, function()
		s.balas[a.id] = a.cargador
		s.sucio = true
	end)
end

local function dispara(s: any, r: BasePart, dir: Vector3)
	local a = Config.busca(s.d.arma)
	local t = os.clock()
	if not a or s.recargando > t or s.tiro > t + 0.04 then return end
	local n = carga(s, a)
	if n <= 0 then return Armas.recarga(s) end
	-- Un poco de margen por el retardo de la red, sin dejar que se dispare más deprisa
	s.tiro = math.max(t, s.tiro) + a.cadencia
	s.balas[a.id] = n - 1
	local ojo = r.Position + Vector3.new(0, 1.4, 0)
	local dano = Config.danoArma(a.id, s.d.armas[a.id] or 1)
	local fines, suma = {}, {} :: { [any]: { b: Blanco, d: number } }
	for _ = 1, a.perdigones do
		local d = dir
		if a.dispersion > 0 then
			local x = CFrame.lookAt(Vector3.zero, dir)
			d = (dir + x.RightVector * azar:NextNumber(-a.dispersion, a.dispersion) + x.UpVector * azar:NextNumber(-a.dispersion, a.dispersion)).Unit
		end
		local b, fin = traza(s, ojo, d, a.alcance, 1)
		table.insert(fines, fin)
		if b then
			local q = suma[b.quien] or { b = b, d = 0 }
			q.d += dano
			suma[b.quien] = q
		end
	end
	for _, q in suma do toca(s, q.b, q.d) end
	if s.bando == "contrabando" then
		s.alerta, s.maxAlerta, s.visto = math.max(2, s.alerta), math.max(2, s.maxAlerta), t
	end
	Red.Aviso:FireAllClients("disparo", s.j, ojo, fines, a.id)
	if s.balas[a.id] <= 0 then Armas.recarga(s) end
	s.sucio = true
end

-- Táser: deja quieto a un sospechoso cercano.
local function taser(s: any, r: BasePart, dir: Vector3)
	local t = os.clock()
	if (s.recarga.taser or 0) > t then return end
	local nivel = Sesion.herr(s, "taser")
	s.recarga.taser = t + Config.valor("taser", "recarga", nivel)
	local b, fin = traza(s, r.Position + Vector3.new(0, 1.2, 0), dir, Config.valor("taser", "alcance", nivel), 1.5)
	local dio = false
	if b and b.que == "jugador" and vale(s, b.quien) then
		dio = true
		local x = b.quien
		x.quieto, x.sprint = t + Config.valor("taser", "dura", nivel), 0
		if x.montado then
			x.montado = false
			Aspecto.patin(x)
		end
		Sesion.velocidad(x)
		Sesion.nota(x, "Descarga de táser: no puedes moverte", "mal")
		x.sucio = true
	elseif b and b.que == "npc" then
		dio = true
		b.quien.lelo = t + Config.valor("taser", "dura", nivel)
	end
	Red.Aviso:FireAllClients("taser", s.j, r.Position + Vector3.new(0, 1.2, 0), fin, dio)
	Sesion.avisa(s, "recarga", "taser", Config.valor("taser", "recarga", nivel))
	s.sucio = true
end

-- Esposas: al momento si está paralizado, frenado o en las últimas; si no, cada intento acerca la detención.
local function esposas(s: any, r: BasePart)
	local t = os.clock()
	if (s.recarga.esposas or 0) > t then return end
	s.recarga.esposas = t + 0.9
	local mejor, dist, npc = nil :: any, 9, false
	for _, x in Sesion.todas do
		local rx = Sesion.raiz(x)
		if rx and Sesion.sospechoso(x) and vale(s, x) and not Sesion.enCoche(x) and (rx.Position - r.Position).Magnitude < dist then mejor, dist = x, (rx.Position - r.Position).Magnitude end
	end
	for _, n in Npcs.lista do
		local d = (n.pos + Vector3.new(0, 3, 0) - r.Position).Magnitude
		if n.tipo == 2 and d < dist then mejor, dist, npc = n, d, true end
	end
	if not mejor then return Sesion.nota(s, "Acércate más a un sospechoso para esposarlo", "info") end
	if npc then return Armas.detieneMula(mejor, s) end
	local _, h = Sesion.raiz(mejor)
	if mejor.quieto > t or mejor.freno > t or (h and h.Health < 35) then return Armas.detiene(mejor, s) end
	mejor.captura += 0.3 / (1 - Config.valor("esposas", "quita", Sesion.herr(s, "esposas")) / 100)
	mejor.sucio = true
	if mejor.captura >= 1 then Armas.detiene(mejor, s) end
end

function Armas.usa(s: any, dir: any)
	local r = puede(s)
	local d = direccion(dir)
	if not r or not d or not s.mano then return end
	if enBase(r.Position) then
		if (s.recarga.base or 0) < os.clock() then
			s.recarga.base = os.clock() + 3
			Sesion.nota(s, "En las bases no se dispara", "info")
		end
		return
	end
	if s.mano == "arma" then dispara(s, r, d) elseif s.mano == "taser" then taser(s, r, d) else esposas(s, r) end
end

-- Comprar un arma, elegirla o subirla de nivel.
function Armas.elige(s: any, id: any)
	local a = Config.busca(id)
	if not a or not a.cargador then return end
	if not s.d.armas[id] then
		if a.pase and not s.pases[a.pase] then return Sesion.avisa(s, "abre", "tienda", "robux") end
		if s.d.nivel < a.nivel then return Sesion.nota(s, "La desbloqueas en el nivel " .. a.nivel, "mal") end
		if s.d.monedas < a.coste then return Sesion.nota(s, "No te llega el dinero", "mal") end
		s.d.monedas -= a.coste
		s.d.armas[id] = 1
		Sesion.avisa(s, "mejorado", id)
	end
	s.d.arma = id
	s.sucio = true
	Aspecto.mano(s)
end
function Armas.sube(s: any, id: any)
	local a = Config.busca(id)
	local n = a and a.cargador and s.d.armas[id]
	if not n or n >= Config.NivelMaxHerramienta then return end
	local coste = Config.costeArma(id, n)
	if s.d.monedas < coste then return Sesion.nota(s, "No te llega el dinero", "mal") end
	s.d.monedas -= coste
	s.d.armas[id] = n + 1
	Sesion.avisa(s, "mejorado", id)
	Aspecto.mano(s)
	s.sucio = true
end
function Armas.empieza()
	rayo.FilterDescendantsInstances = { workspace.Ciudad, workspace.Efectos }
end
return Armas
