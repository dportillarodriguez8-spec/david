-- Guardias, contrabandistas de la ciudad y dobles. El servidor calcula dónde están; cada cliente los dibuja.
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Config = require(ReplicatedStorage.Compartido.Config)
local Ciudad = require(ReplicatedStorage.Compartido.Ciudad)
local Red = require(ReplicatedStorage.Compartido.Red)
local Sesion = require(script.Parent.Sesion)

local Npcs = {}
export type Npc = {
	id: number, tipo: number, pos: Vector3, dir: Vector3, i: number, j: number, ruta: { Vector3 }, migas: { Vector3 }, presa: any, ultimo: Vector3?,
	pierde: number, lelo: number, rueda: number, freno: number, captura: number, hasta: number, empuje: Vector3?, huye: boolean, miga: number, fijo: Vector3?,
	ronda: { Vector3 }?, k: number?, tiro: number?, meta: Vector3?, choque: number?, premio: number?, vida: number?, visto: { [any]: number }?,
}
local FIJOS = { Vector3.new(-26, 0, -40), Vector3.new(-26, 0, 0), Vector3.new(-26, 0, 40), Vector3.new(-60, 0, -58), Vector3.new(22, 0, 20), Vector3.new(-396, 0, -16), Vector3.new(-396, 0, 16), Vector3.new(30, 0, 40), Vector3.new(30, 0, -40) }
-- Rondas a pie que sí se fijan en el saco: la senda, el campo junto al control y el almacén viejo
local function P(x: number, z: number) return Vector3.new(x, 0, z) end
local RONDAS = {
	{ P(1160, -86), P(1095, -66) }, { P(1080, -88), P(1020, -64) }, { P(1000, -86), P(950, -70), P(950, -20) },
	{ P(720, 0), P(660, -20) }, { P(660, 130), P(725, 150) }, { P(-34, 362), P(34, 362) }, { P(60, 346), P(130, 372) },
}
Npcs.alPasar = nil :: any -- la pone Frontera: sube la barrera de un carril
Npcs.alDisparar = nil :: any -- la pone Peligro
Npcs.mueve = {} :: { [number]: (any, number, number) -> () } -- movimiento de los tipos 4 (patrulla), 5 (coche fugado) y 6 (vecino)
local GUARDIA, MULA = 1, 2 -- 3 es el doble de la ilusionista
local lista: { [number]: Npc } = {}
Npcs.lista = lista
Npcs.nubes = {} :: { { pos: Vector3, hasta: number, bando: string } }
local azar = Random.new()
local sigId = 0

local rayo = RaycastParams.new()
rayo.FilterType = Enum.RaycastFilterType.Include

function Npcs.nubeEntre(a: Vector3, b: Vector3): boolean
	local t = os.clock()
	for _, n in Npcs.nubes do
		if n.hasta > t then
			local ab = b - a
			local k = math.clamp((n.pos - a):Dot(ab) / math.max(ab:Dot(ab), 0.01), 0, 1)
			if (a + ab * k - n.pos).Magnitude < 12 then return true end
		end
	end
	return false
end
-- Línea de visión sin paredes ni confeti por medio.
function Npcs.seVen(a: Vector3, b: Vector3): boolean
	if Npcs.nubeEntre(a, b) then return false end
	return workspace:Raycast(a, b - a, rayo) == nil
end

function Npcs.crea(tipo: number, pos: Vector3, dir: Vector3): Npc
	repeat sigId = sigId % 250 + 1 until not lista[sigId]
	local n: Npc = {
		id = sigId, tipo = tipo, pos = pos, dir = dir, i = 0, j = 0, ruta = {}, migas = {}, presa = nil, ultimo = nil, pierde = 0,
		lelo = 0, rueda = 0, freno = 0, captura = 0, hasta = 0, empuje = nil, huye = false, miga = 0,
	}
	lista[sigId] = n
	return n
end
function Npcs.quita(n: Npc)
	lista[n.id] = nil
end

function Npcs.carril(i: number, j: number, lado: number): Vector3
	return Ciudad.cruce(i, j) + Vector3.new(lado, 0, lado)
end
local function patrulla(n: Npc)
	if n.ronda then
		n.k = (n.k or 0) % #n.ronda + 1
		n.ruta = { n.ronda[n.k :: number] }
		return
	end
	local ops = {}
	for _, d in { { 1, 0 }, { -1, 0 }, { 0, 1 }, { 0, -1 } } do
		local i, j = n.i + d[1], n.j + d[2]
		if i >= 0 and i <= 5 and j >= 0 and j <= 5 and not (n.dir:Dot(Vector3.new(d[1], 0, d[2])) < -0.7) then table.insert(ops, { i, j }) end
	end
	local e = ops[azar:NextInteger(1, #ops)]
	if n.fijo then
		n.ruta = { n.fijo + Vector3.new(0, 0, azar:NextNumber(-9, 9)) }
		return
	end
	n.i, n.j = e[1], e[2]
	n.ruta = { Npcs.carril(n.i, n.j, 8) }
end
local function nuevoGuardia()
	local i, j = azar:NextInteger(0, 5), azar:NextInteger(0, 4)
	local n = Npcs.crea(GUARDIA, Npcs.carril(i, j, 8), Vector3.zAxis)
	n.i, n.j = i, j
end
local function nuevaMula(desde: string?)
	local b = azar:NextInteger(1, #Ciudad.BARRIOS)
	local m = Ciudad.BARRIOS[b].comprador
	-- Vienen del otro lado: unos empiezan en la barrera y otros ya van por la puerta de la ciudad
	local i, j = 5, 3
	local lejos = desde == "frontera" or (desde == nil and azar:NextNumber() < 0.5)
	local k = azar:NextInteger(1, Ciudad.CARRILES)
	local n = Npcs.crea(MULA, if lejos then Vector3.new(1180, 0, Ciudad.carrilZ(k)) else Vector3.new(356, 0, 70), -Vector3.xAxis)
	if lejos then
		n.k = k
		local z = azar:NextNumber(40, 88)
		for _, q in { Vector3.new(1050, 0, Ciudad.carrilZ(k)), Vector3.new(960, 0, z), Vector3.new(360, 0, 70) } do table.insert(n.ruta, q) end
	end
	table.insert(n.ruta, Npcs.carril(i, j, -8))
	local fi, fj = m[1] + azar:NextInteger(0, 1), m[2] + 1
	while i ~= fi or j ~= fj do
		if j == fj or (i ~= fi and azar:NextNumber() < 0.5) then i += math.sign(fi - i) else j += math.sign(fj - j) end
		table.insert(n.ruta, Npcs.carril(i, j, -8))
	end
end

-- Avanza hacia un punto; devuelve true al llegar.
function Npcs.camina(n: Npc, meta: Vector3, vel: number, dt: number): boolean
	local d = (meta - n.pos) * Vector3.new(1, 0, 1)
	local paso = vel * dt
	if d.Magnitude <= paso + 0.05 then
		n.pos = Vector3.new(meta.X, 0, meta.Z)
		return true
	end
	n.dir = d.Unit
	n.pos += n.dir * paso
	return false
end

-- Dentro de la caja y quieto no hay quien le vea.
function Npcs.escondido(s: any, r: BasePart, t: number): boolean
	return s.caja > t and (r.AssemblyLinearVelocity * Vector3.new(1, 0, 1)).Magnitude < 1.5
end

-- ¿Puede verle la policía? Ni preso, ni invisible, ni en la caja, ni recién llegado, ni en sitio seguro.
function Npcs.visible(s: any, r: BasePart, t: number): boolean
	return not Sesion.enCarcel(s) and s.invisible < t and not Npcs.escondido(s, r, t) and s.novato < t and not Npcs.enGuarida(r.Position) and not Ciudad.enSalida(r.Position)
end

local function guardia(n: Npc, dt: number, t: number)
	local ojos = n.pos + Vector3.new(0, 5, 0)
	-- Buscar a quién perseguir
	local mejor, dist = nil, math.huge
	for _, s in Sesion.todas do
		local r = Sesion.raiz(s)
		if r and s.bando == "contrabando" and Npcs.visible(s, r, t) and (s.alerta >= 1 or (not Sesion.enCoche(s) and (Sesion.cuenta(s) > 0 or s.enMano > 0))) and not (n.fijo and s.alerta < 1) then
			local d = r.Position - n.pos
			local plano = Vector3.new(d.X, 0, d.Z)
			local alcance = (if n.presa == s then 90 else 56) * (1 - Sesion.mod(s, "vision"))
			local frente = n.presa == s or plano.Magnitude < 10 or n.dir:Dot(plano.Unit) > 0.7
			if plano.Magnitude < alcance and plano.Magnitude < dist and frente and Npcs.seVen(ojos, r.Position) then
				mejor, dist = s, plano.Magnitude
				n.ultimo = r.Position
			end
		end
	end
	if mejor then
		if not n.presa then Red.Aviso:FireAllClients("alto", n.id) end
		n.presa, n.pierde = mejor, t + 4
		mejor.visto = t
		mejor.alerta = math.min(5, mejor.alerta + 0.5 * dt)
		mejor.maxAlerta = math.max(mejor.maxAlerta, mejor.alerta)
		mejor.sucio = true
		if mejor.alerta >= 3 and dist < 50 and (n.tiro or 0) < t and Npcs.alDisparar then
			n.tiro = t + azar:NextNumber(1.1, 2)
			Npcs.alDisparar(n, mejor)
		end
	elseif n.presa and t > n.pierde then
		n.presa, n.ultimo = nil, nil
	end
	local vel = if n.freno > t then 6 else 1e9
	if n.presa and n.ultimo then
		if t > n.miga then
			n.miga = t + 0.8
			table.insert(n.migas, n.pos)
		end
		if dist > 4 then Npcs.camina(n, n.ultimo, math.min(vel, 19.5 + n.presa.alerta * 0.7), dt) end
	elseif #n.migas > 0 then
		-- Vuelve por donde vino para no atravesar edificios
		if Npcs.camina(n, n.migas[#n.migas], math.min(vel, 13), dt) then table.remove(n.migas) end
	else
		if #n.ruta == 0 then patrulla(n) end
		if Npcs.camina(n, n.ruta[1], math.min(vel, 9), dt) then table.remove(n.ruta, 1) end
	end
end

local function mula(n: Npc, dt: number, t: number)
	n.huye = false
	for _, s in Sesion.todas do
		local r = s.bando == "policia" and Sesion.raiz(s)
		if r and (r.Position - n.pos).Magnitude < 38 and Npcs.seVen(n.pos + Vector3.new(0, 4, 0), r.Position) then n.huye = true end
	end
	if #n.ruta == 0 then
		Npcs.quita(n)
		return
	end
	if n.k and n.pos.X < 1112 then
		if Npcs.alPasar then Npcs.alPasar(n.k) end
		n.k = nil
	end
	local vel = if n.freno > t then 5 elseif n.huye then 18.5 else 12
	if Npcs.camina(n, n.ruta[1], vel, dt) then table.remove(n.ruta, 1) end
end

function Npcs.enGuarida(p: Vector3): boolean
	for _, g in Ciudad.GUARIDAS do
		if (p - g).Magnitude < 17 then return true end
	end
	return false
end

function Npcs.paso(dt: number)
	local t = os.clock()
	local guardias, mulas, policias, enFrontera, vecinos = 0, 0, 0, 0, 0
	for _, s in Sesion.todas do
		if s.bando == "policia" then policias += 1 end
		if s.puesto == "frontera" then enFrontera += 1 end
	end
	for _, n in table.clone(lista) do
		if n.tipo == GUARDIA then guardias += 1 elseif n.tipo == MULA then mulas += 1 elseif n.tipo == 6 then vecinos += 1 end
		if n.empuje and n.rueda > t and n.tipo ~= 4 and n.tipo ~= 5 then
			-- Empujado: se para antes de atravesar una pared
			local mov = n.empuje * dt
			if not workspace:Raycast(n.pos + Vector3.new(0, 3, 0), mov * 2, rayo) then n.pos += mov end
			n.empuje *= 0.9
			if #n.migas == 0 then table.insert(n.migas, n.ruta[1] or n.pos) end
		elseif n.rueda > t or n.lelo > t then
			-- quieto
		elseif n.tipo == GUARDIA then
			guardia(n, dt, t)
		elseif n.tipo == MULA then
			mula(n, dt, t)
		elseif Npcs.mueve[n.tipo] then
			Npcs.mueve[n.tipo](n, dt, t)
		elseif t > n.hasta then
			Npcs.quita(n)
		else
			local mov = n.dir * 20 * dt
			if not workspace:Raycast(n.pos + Vector3.new(0, 3, 0), n.dir * 3, rayo) then n.pos += mov end
		end
	end
	-- Los de la frontera no patrullan: siempre hay alguien allí
	if guardias < #FIJOS + #RONDAS + math.max(6, Config.Guardias - policias) then nuevoGuardia() end
	if policias > 0 and mulas < Config.Mulas and azar:NextNumber() < dt * 0.6 then nuevaMula(if enFrontera == policias then "frontera" elseif enFrontera == 0 then "ciudad" else nil) end
	if vecinos < Config.Vecinos then
		local i, j = azar:NextInteger(0, 5), azar:NextInteger(0, 5)
		local n = Npcs.crea(6, Npcs.carril(i, j, 12), Vector3.zAxis)
		n.i, n.j = i, j
	end
	for k = #Npcs.nubes, 1, -1 do
		if Npcs.nubes[k].hasta < t then table.remove(Npcs.nubes, k) end
	end
end

-- 8 bytes por personaje: id, tipo, x, z, giro y estado.
function Npcs.manda()
	local t, n = os.clock(), 0
	for _ in lista do n += 1 end
	local b = buffer.create(n * 8)
	local o = 0
	for id, x in lista do
		buffer.writeu8(b, o, id)
		buffer.writeu8(b, o + 1, x.tipo)
		buffer.writei16(b, o + 2, math.round(math.clamp(x.pos.X, -1600, 1600) * 20))
		buffer.writei16(b, o + 4, math.round(math.clamp(x.pos.Z, -1600, 1600) * 20))
		buffer.writeu8(b, o + 6, math.floor(math.atan2(x.dir.X, x.dir.Z) / math.pi * 127 + 128))
		buffer.writeu8(b, o + 7, if x.rueda > t then 3 elseif x.lelo > t then 2 elseif x.presa or x.huye then 1 else 0)
		o += 8
	end
	Red.Npcs:FireAllClients(b)
end

function Npcs.empieza()
	rayo.FilterDescendantsInstances = { workspace:WaitForChild("Ciudad"), workspace:WaitForChild("Efectos") }
	for _, q in FIJOS do
		local n = Npcs.crea(GUARDIA, Ciudad.FRONTERA * Vector3.new(1, 0, 1) + q, -Vector3.xAxis)
		n.fijo = n.pos
	end
	for _, q in RONDAS do
		local n = Npcs.crea(GUARDIA, q[1], -Vector3.xAxis)
		n.ronda = q
	end
	for _ = 1, Config.Guardias do nuevoGuardia() end
end
return Npcs
