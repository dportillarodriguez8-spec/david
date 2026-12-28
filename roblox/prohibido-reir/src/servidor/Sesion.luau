-- Estado de cada jugador mientras juega: bando, carga, alerta, dinero en mano, efectos. Lo usan todos los demás módulos.
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Config = require(ReplicatedStorage.Compartido.Config)
local Red = require(ReplicatedStorage.Compartido.Red)
local Datos = require(script.Parent.Datos)

local Sesion = {}
export type S = {
	j: Player, d: any, bando: string?, carga: { [string]: number }, enMano: number, alerta: number, visto: number,
	marcado: number, captura: number, preso: number, vehiculo: Model?, montado: boolean, sprint: number, freno: number, inmune: number, invisible: number, caja: number,
	recarga: { [string]: number }, rastro: { Vector3 }, pases: { [string]: boolean }, novato: number, sucio: boolean, maxAlerta: number, tele: number,
	mano: string?, balas: { [string]: number }, recargando: number, tiro: number, quieto: number, averia: number, pinchado: number, tumba: any,
	puesto: string?, lado: string?, este: boolean?,
}
local todas: { [Player]: S } = {}
Sesion.todas = todas

function Sesion.nueva(j: Player, d: any): S
	local s: S = {
		j = j, d = d, bando = nil, carga = {}, enMano = 0, alerta = 0, visto = 0, marcado = 0, captura = 0, preso = 0, vehiculo = nil, montado = false,
		sprint = 0, freno = 0, inmune = 0, invisible = 0, caja = 0, recarga = {}, rastro = {}, pases = {}, novato = 0, sucio = true, maxAlerta = 0, tele = 0,
		mano = nil, balas = {}, recargando = 0, tiro = 0, quieto = 0, averia = 0, pinchado = 0, tumba = nil,
	}
	todas[j] = s
	return s
end
function Sesion.de(j: Player): S?
	return todas[j]
end
function Sesion.fuera(j: Player)
	todas[j] = nil
end

function Sesion.raiz(s: S): (BasePart?, Humanoid?)
	local p = s.j.Character
	local h = p and p:FindFirstChildOfClass("Humanoid")
	local r = p and p:FindFirstChild("HumanoidRootPart")
	if h and r and h.Health > 0 then return r :: BasePart, h end
	return nil, nil
end
function Sesion.clase(s: S): any
	return Config.busca(s.d.clase)
end
function Sesion.mod(s: S, k: string): number
	local c = Sesion.clase(s)
	return c and c.mods[k] or 0
end
-- Nivel de una herramienta: todo el mundo empieza con el 1.
function Sesion.herr(s: S, id: string): number
	return s.d.herr[id] or 1
end
function Sesion.cuenta(s: S): number
	local n = 0
	for _, v in s.carga do n += v end
	return n
end
function Sesion.enCoche(s: S): boolean
	local _, h = Sesion.raiz(s)
	return h ~= nil and s.vehiculo ~= nil and h.SeatPart ~= nil and h.SeatPart:IsDescendantOf(s.vehiculo :: Model)
end
function Sesion.maletero(s: S): number
	local c = s.vehiculo and s.bando ~= "policia" and Config.busca(s.d.coche)
	return c and c.maletero or 0
end
-- Mueve al jugador de golpe; si va sentado, primero lo baja para no arrastrar el coche.
function Sesion.mueve(s: S, donde: CFrame)
	local _, h = Sesion.raiz(s)
	local p = s.j.Character
	if not h or not p then return end
	if h.SeatPart then
		local w = h.SeatPart:FindFirstChild("SeatWeld")
		if w then w:Destroy() end
		h.Sit = false
	end
	p:PivotTo(donde)
end
function Sesion.hueco(s: S): number
	return Config.MochilaBase + s.d.mochila + Sesion.mod(s, "mochila") + (if s.pases.mochilaxxl then 4 else 0) + Sesion.maletero(s)
end
function Sesion.enCarcel(s: S): boolean
	return s.preso > os.clock()
end
-- Sospechoso: la policía puede detenerle.
function Sesion.sospechoso(s: S): boolean
	return s.bando == "contrabando" and not Sesion.enCarcel(s) and (s.alerta >= 1 or s.marcado > os.clock())
end

function Sesion.avisa(s: S, tipo: string, ...: any)
	Red.Aviso:FireClient(s.j, tipo, ...)
end
function Sesion.nota(s: S, texto: string, tono: string?)
	Red.Aviso:FireClient(s.j, "nota", texto, tono or "info")
end

function Sesion.velocidad(s: S)
	local _, h = Sesion.raiz(s)
	if not h then return end
	local t = os.clock()
	local v = Config.VelocidadBase + s.d.zapas + Sesion.mod(s, "velocidad")
	if s.montado then
		local p = Config.busca(s.d.patin)
		if p then v += p.velocidad end
	end
	if s.sprint > t then v *= 1.6 end
	if s.freno > t and s.inmune < t then v *= 0.4 end
	if s.caja > t then v *= 0.35 end
	if Sesion.enCarcel(s) then v = 8 end
	if s.quieto > t then v = 0 end
	h.WalkSpeed = v
	h.JumpHeight = if s.quieto > t then 0 else 7.2
end

local function multiplica(s: S): number
	local m = 1 + Sesion.mod(s, "ganancia") + (if s.pases.vip then 0.2 else 0)
	if s.d.dobleHasta > os.time() then m *= 2 end
	if (workspace:GetAttribute("Fiesta") or 0) > workspace:GetServerTimeNow() then m *= 2 end
	return m
end
Sesion.multiplica = multiplica

function Sesion.xp(s: S, n: number)
	local d = s.d
	d.xp += math.floor(n)
	while d.xp >= Config.xpNivel(d.nivel) do
		d.xp -= Config.xpNivel(d.nivel)
		d.nivel += 1
		d.fichas += 1
		Sesion.avisa(s, "nivel", d.nivel)
	end
	s.sucio = true
end

function Sesion.mision(s: S, id: string, n: number)
	for _, m in s.d.misiones.lista do
		if m.id == id and not m.cobrada and m.lleva < m.meta then
			m.lleva = math.min(m.meta, m.lleva + n)
			if m.lleva >= m.meta then Sesion.nota(s, "Misión cumplida. Cóbrala en Misiones", "bien") end
			s.sucio = true
		end
	end
end

function Sesion.envia(s: S)
	s.sucio = false
	local d, t = s.d, os.clock()
	local rec = {}
	for k, v in s.recarga do
		if v > t then rec[k] = v - t end
	end
	Red.Aviso:FireClient(s.j, "estado", {
		monedas = d.monedas, fichas = d.fichas, xp = d.xp, nivel = d.nivel, clase = d.clase, clases = d.clases, mochila = d.mochila, zapas = d.zapas, herr = d.herr,
		patin = d.patin, patines = d.patines, coche = d.coche, coches = d.coches, bombas = d.bombas, papeles = d.papeles, fuera = s.vehiculo ~= nil, misiones = d.misiones.lista, doble = math.max(0, d.dobleHasta - os.time()), tutorial = d.tutorial,
		bando = s.bando, puesto = s.puesto, carga = s.carga, hueco = Sesion.hueco(s), enMano = s.enMano, alerta = s.alerta, marcado = s.marcado > t,
		captura = s.captura, preso = math.max(0, s.preso - t), montado = s.montado, pases = s.pases, recarga = rec, armas = d.armas, arma = d.arma, cochePoli = d.cochePoli, tuneo = d.tuneo, piezas = d.piezas, mano = s.mano, balas = s.balas[d.arma] or Config.busca(d.arma).cargador, recargando = math.max(0, s.recargando - t), quieto = math.max(0, s.quieto - t), visto = t - s.visto < 1.2,
	})
	local ls = s.j:FindFirstChild("leaderstats")
	if ls then
		(ls:FindFirstChild("Nivel") :: IntValue).Value = d.nivel;
		(ls:FindFirstChild("Monedas") :: IntValue).Value = d.monedas
	end
end

function Sesion.guarda(s: S)
	task.spawn(Datos.guarda, s.j)
end
return Sesion
