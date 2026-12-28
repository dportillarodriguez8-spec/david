-- Lo que solo se dibuja: guardias y vecinos, color de los barrios, compradores, efectos y ambiente.
local Players = game:GetService("Players")
local CollectionService = game:GetService("CollectionService")
local Lighting = game:GetService("Lighting")
local Debris = game:GetService("Debris")
local Compartido = game:GetService("ReplicatedStorage").Compartido
local Config = require(Compartido.Config)
local Ciudad = require(Compartido.Ciudad)
local Red = require(Compartido.Red)
local Ui = require(script.Parent.Ui)
local Cielo = require(script.Parent.Cielo)
local Coches = require(script.Parent.Coches)
local Modelos = require(Compartido.Modelos)
local gira = Ciudad.gira
local crea = Ui.crea
local v3, rgb = Vector3.new, Color3.fromRGB
local yo = Players.LocalPlayer

local Mundo = {}
local capa = crea("Folder", { Name = "Dibujos" }, workspace)

-- MUÑECOS ----------------------------------------------------------------------
type Muneco = { raiz: Folder, partes: { { p: Part, cf: CFrame, que: string } }, pos: Vector3, dir: number, meta: Vector3, giro: number, est: number, tipo: number, fase: number, visto: number, cono: { Part }?, clon: Model?, chasis: BasePart?, giros: { Part }? }
local function muneco(cuerpo: Color3, piernas: Color3, piel: Color3): Muneco
	local raiz = crea("Folder", {}, capa)
	local m: Muneco = { raiz = raiz, partes = {}, pos = Vector3.zero, dir = 0, meta = Vector3.zero, giro = 0, est = 0, tipo = 0, fase = math.random() * 6, visto = 0, cono = nil, clon = nil, chasis = nil, giros = nil }
	local function pon(cf: CFrame, t: Vector3, c: Color3, que: string, forma: Enum.PartType?, mat: Enum.Material?)
		local p = crea("Part", { Anchored = true, CanCollide = false, CanQuery = false, CanTouch = false, Size = t, Color = c, Shape = forma or Enum.PartType.Block, Material = mat or Enum.Material.SmoothPlastic }, raiz)
		table.insert(m.partes, { p = p, cf = cf, que = que })
		return p
	end
	Mundo.pon = pon
	pon(CFrame.new(0, 3.1, 0), v3(2, 2.1, 1.1), cuerpo, "c")
	pon(CFrame.new(0, 4.8, 0), v3(1.3, 1.3, 1.3), piel, "c", Enum.PartType.Ball)
	for _, x in { -0.22, 0.22 } do pon(CFrame.new(x, 4.9, -0.6), v3(0.14, 0.22, 0.1), rgb(30, 30, 42), "c") end
	pon(CFrame.new(-1.35, 3.1, 0), v3(0.7, 2, 0.8), cuerpo, "b1")
	pon(CFrame.new(1.35, 3.1, 0), v3(0.7, 2, 0.8), cuerpo, "b2")
	pon(CFrame.new(-0.52, 1.05, 0), v3(0.9, 2.1, 1), piernas, "p1")
	pon(CFrame.new(0.52, 1.05, 0), v3(0.9, 2.1, 1), piernas, "p2")
	return m
end
local function guardia(): Muneco
	local azul = rgb(58, 66, 92)
	local m = muneco(azul, rgb(38, 42, 60), rgb(232, 196, 160))
	local pon = Mundo.pon
	pon(CFrame.new(0, 5.5, 0) * CFrame.Angles(0, 0, math.pi / 2), v3(0.5, 1.5, 1.5), azul, "c", Enum.PartType.Cylinder)
	pon(CFrame.new(0, 5.3, -0.8), v3(1.2, 0.12, 0.7), rgb(28, 30, 44), "c")
	pon(CFrame.new(0, 5.5, -0.78), v3(0.35, 0.35, 0.1), Ui.C.oro, "c")
	pon(CFrame.new(0, 4.55, -0.66), v3(0.9, 0.2, 0.15), rgb(74, 56, 48), "c") -- bigote
	pon(CFrame.new(-0.5, 3.6, -0.6), v3(0.35, 0.4, 0.1), Ui.C.oro, "c")
	-- Cono de visión en el suelo: dos cuñas tumbadas
	m.cono = {}
	for _ = 1, 2 do
		table.insert(m.cono :: any, crea("WedgePart", { Anchored = true, CanCollide = false, CanQuery = false, CanTouch = false, CastShadow = false, Size = v3(0.06, 26, 32), Color = rgb(255, 255, 255), Material = Enum.Material.Neon, Transparency = 0.86 }, m.raiz))
	end
	return m
end
local function saco(m: Muneco, pon: any)
	pon(CFrame.new(0, 3.4, 1.4), v3(2, 2, 2), rgb(150, 112, 74), "c", Enum.PartType.Ball, Enum.Material.Fabric)
	pon(CFrame.new(0, 4.5, 1.4), v3(0.7, 0.5, 0.7), rgb(110, 78, 50), "c", nil, Enum.Material.Fabric)
	return m
end
local function vecino(id: number): Muneco
	local cs = { rgb(255, 130, 110), rgb(90, 180, 200), rgb(240, 190, 80), rgb(160, 120, 220) }
	local m = muneco(cs[id % 4 + 1], rgb(70, 74, 96), rgb(240, 206, 170))
	Mundo.pon(CFrame.new(0, 5.35, 0), v3(1.45, 0.5, 1.45), rgb(74, 56, 48), "c")
	return saco(m, Mundo.pon)
end

local function paseante(id: number): Muneco
	local ropa = { rgb(230, 96, 84), rgb(72, 150, 190), rgb(236, 178, 64), rgb(128, 104, 190), rgb(92, 160, 110), rgb(214, 120, 160) }
	local pelo = { rgb(58, 40, 30), rgb(120, 78, 42), rgb(214, 172, 96), rgb(40, 38, 44), rgb(150, 150, 156) }
	local piel = { rgb(240, 206, 170), rgb(206, 158, 118), rgb(146, 100, 72), rgb(250, 220, 192) }
	local m = muneco(ropa[id % #ropa + 1], if id % 2 == 0 then rgb(66, 78, 110) else rgb(96, 80, 66), piel[id % #piel + 1])
	Mundo.pon(CFrame.new(0, 5.25, 0.12), v3(1.45, 0.75, 1.4), pelo[id % #pelo + 1], "c", Enum.PartType.Ball)
	return m
end
-- Coche que lleva el servidor: patrulla con sirena o coche fugado. Aquí solo se dibuja.
local function rodado(tipo: number, id: number): Muneco
	local raiz = crea("Folder", {}, capa)
	local m: Muneco = { raiz = raiz, partes = {}, pos = Vector3.zero, dir = 0, meta = Vector3.zero, giro = 0, est = 0, tipo = tipo, fase = 0, visto = 0, cono = nil, clon = nil, chasis = nil, giros = nil }
	local que = if tipo == 4 then "patrulla" else ({ "utilitario", "furgoneta", "deportivo" })[id % 3 + 1]
	local coche = crea("Model", { Name = "CocheNpc" }, nil)
	local chasis = crea("Part", { Name = "Chasis", Anchored = true, CanCollide = false, CanQuery = false, CanTouch = false, Transparency = 1, Size = v3(6, 3, 12), CFrame = CFrame.new(0, 2.6, 0) }, coche)
	coche.PrimaryPart = chasis
	Modelos.coche(que, Config.busca(que).color, function(cf, tam, color, material, forma, nombre)
		local p = crea("Part", { Name = nombre or "Pieza", Shape = forma or Enum.PartType.Block, Size = tam, Color = color, Material = material, Reflectance = Modelos.brillo(material), CFrame = cf, CanCollide = false, CanQuery = false, CanTouch = false, Massless = true }, coche)
		crea("WeldConstraint", { Part0 = chasis, Part1 = p }, p)
		return p
	end)
	if tipo == 4 then
		m.giros = {}
		for k, c in { rgb(255, 50, 60), rgb(50, 110, 255) } do
			local p = crea("Part", { Shape = Enum.PartType.Ball, Size = v3(1.5, 1.5, 1.5), Color = c, Material = Enum.Material.Neon, CFrame = CFrame.new(if k == 1 then -1.2 else 1.2, 6.2, 0), CanCollide = false, CanQuery = false, CanTouch = false, Massless = true }, coche)
			crea("WeldConstraint", { Part0 = chasis, Part1 = p }, p)
			crea("PointLight", { Color = c, Range = 26, Brightness = 3 }, p)
			table.insert(m.giros :: any, p)
		end
	end
	coche:SetAttribute("Coche", que)
	coche.Parent = raiz
	m.chasis = chasis
	task.spawn(Coches.viste, coche, que, CFrame.identity, chasis)
	return m
end

local BRAZO, PIERNA = v3(0, 1, 0), v3(0, 1.05, 0)
local function coloca(m: Muneco, dt: number)
	local mov = m.meta - m.pos
	if mov.Magnitude > 25 then m.pos = m.meta else m.pos += mov * math.min(1, dt * 9) end
	local dg = (m.giro - m.dir + math.pi) % (2 * math.pi) - math.pi
	m.dir += dg * math.min(1, dt * 10)
	local vel = math.min(mov.Magnitude * 9, 22)
	m.fase += dt * vel * 0.62
	local base = CFrame.new(m.pos) * CFrame.Angles(0, m.dir + math.pi, 0)
	if m.chasis then
		m.chasis.CFrame = base * CFrame.new(0, 2.6, 0)
		Coches.rueda(m.chasis.Parent :: Instance, mov.Magnitude * 9)
		if m.giros then
			local uno = os.clock() % 0.5 < 0.25
			for k, p in m.giros do
				local si = (k == 1) == uno and m.est ~= 2
				p.Transparency = if si then 0 else 0.7;
				(p:FindFirstChildOfClass("PointLight") :: PointLight).Enabled = si
			end
		end
		return
	end
	local paso = math.sin(m.fase) * math.min(vel / 14, 1) * 0.85
	local t = os.clock()
	if m.est == 3 then base *= CFrame.new(0, 1.2, 0) * CFrame.Angles(t * 9, 0, 0) * CFrame.new(0, -2.6, 0) elseif m.est == 2 then base *= CFrame.Angles(0, math.sin(t * 5) * 0.7, math.sin(t * 7) * 0.12) else base *= CFrame.new(0, math.abs(math.cos(m.fase)) * 0.12 * math.min(vel / 8, 1), 0) end
	for _, x in m.partes do
		local cf = x.cf
		if x.que ~= "c" then
			local s = if x.que == "b1" or x.que == "p2" then paso else -paso
			local eje = if x.que:sub(1, 1) == "b" then BRAZO else PIERNA
			cf = cf * CFrame.new(eje) * CFrame.Angles(if m.est == 1 and x.que:sub(1, 1) == "b" then s * 1.3 - 0.4 else s, 0, 0) * CFrame.new(-eje)
		end
		x.p.CFrame = base * cf
	end
	if m.cono then
		local ver = yo:GetAttribute("Bando") ~= "policia" and m.est < 2
		local f = base.LookVector
		local d = f:Cross(Vector3.yAxis)
		for k, p in m.cono do
			local lado = if k == 1 then d else -d
			local arriba = if k == 1 then Vector3.yAxis else -Vector3.yAxis
			p.Transparency = if ver then (if m.est == 1 then 0.72 else 0.88) else 1
			p.Color = if m.est == 1 then Ui.C.coral else rgb(255, 244, 200)
			p.CFrame = CFrame.fromMatrix(m.pos + f * 16.5 + lado * 13 + v3(0, 0.75, 0), arriba, lado, f)
		end
	end
end

local lista: { [number]: Muneco } = {}
local dobles: { [number]: Player } = {}
local function clona(id: number, m: Muneco)
	local j = dobles[id]
	local p = j and j.Character
	if not p then return end
	p.Archivable = true
	local c = p:Clone()
	for _, x in c:GetDescendants() do
		if x:IsA("BasePart") then
			x.Anchored, x.CanCollide, x.CanQuery, x.CanTouch, x.LocalTransparencyModifier = true, false, false, false, 0
			if x.Name ~= "HumanoidRootPart" then x.Transparency = 0 end
		elseif x:IsA("LuaSourceContainer") then
			x:Destroy()
		end
	end
	c.Parent = m.raiz
	m.clon = c
end
function Mundo.npcs(b: buffer)
	local t = os.clock()
	for o = 0, buffer.len(b) - 8, 8 do
		local id, tipo = buffer.readu8(b, o), buffer.readu8(b, o + 1)
		local p = v3(buffer.readi16(b, o + 2) / 20, 0, buffer.readi16(b, o + 4) / 20)
		p += v3(0, Ciudad.suelo(p), 0)
		local m = lista[id]
		if m and m.tipo ~= tipo then
			m.raiz:Destroy()
			m = nil :: any
		end
		if not m then
			m = if tipo == 1 then guardia() elseif tipo == 4 or tipo == 5 then rodado(tipo, id) elseif tipo == 6 then paseante(id) else vecino(id)
			m.tipo, m.pos = tipo, p
			lista[id] = m
			if tipo == 3 then
				clona(id, m)
				if m.clon then
					for _, x in m.partes do x.p.Transparency = 1 end
				end
			end
		end
		m.meta, m.visto = p, t
		m.giro = (buffer.readu8(b, o + 6) - 128) / 127 * math.pi
		m.est = buffer.readu8(b, o + 7)
	end
end

-- Vecinos quietos: la proveedora y los compradores, con lo que piden encima
local quietos: { Muneco } = {}
local carteles: { [number]: any } = {}
local function cartel(pos: Vector3, ancho: number): any
	local p = crea("Part", { Anchored = true, CanCollide = false, CanQuery = false, Transparency = 1, Size = v3(1, 1, 1), Position = pos }, capa)
	local g = crea("BillboardGui", { Size = UDim2.fromOffset(ancho, 58), AlwaysOnTop = false, MaxDistance = 170, LightInfluence = 0 }, p)
	local f = Ui.marco(g, UDim2.new(), UDim2.fromScale(1, 1), Ui.C.papel, 14)
	Ui.borde(f, Ui.C.tinta, 3)
	return f
end
local function parado(pos: Vector3, mira: number, color: Color3)
	local m = muneco(color, rgb(60, 62, 84), rgb(236, 200, 164))
	Mundo.pon(CFrame.new(0, 5.25, 0), v3(1.9, 0.18, 1.9), rgb(44, 40, 60), "c")
	Mundo.pon(CFrame.new(0, 5.6, 0), v3(1.2, 0.7, 1.2), rgb(44, 40, 60), "c")
	Mundo.pon(CFrame.new(0, 3.3, -0.02), v3(2.15, 0.35, 1.25), Ui.C.oro, "c")
	m.pos, m.meta, m.dir, m.giro = pos, pos, mira, mira
	table.insert(quietos, m)
end
function Mundo.empieza()
	parado(Ciudad.ALMACEN + gira(v3(0, 0, 11)), -math.pi / 2, Ui.C.coral)
	for _, p in Ciudad.PUESTOS do
		local m = Config.busca(p.que)
		if m and not m.venta then m = nil end -- "papeles" también es una herramienta
		parado(p.pos + gira(v3(0, 0, 4.4)), -math.pi / 2, if m then m.color else rgb(90, 200, 170))
		local f = cartel(p.pos + gira(v3(0, 13.4, -2)), 190)
		local t = Ui.texto(f, "", 18, Ui.C.tinta, UDim2.fromOffset(10, 4), UDim2.new(1, -20, 1, -8), { FontFace = Ui.FUERTE, TextXAlignment = Enum.TextXAlignment.Center })
		if m then
			Ui.alCambiar(function(e) t.Text = if e.nivel < m.nivel then `{m.nombre}: nivel {m.nivel}` else `{m.nombre}: {m.coste}` end)
		else
			t.Text = if p.que == "taller" then "Taller de herramientas" elseif p.que == "armas" then "Armería" elseif p.que == "bomba" then "Bomba de confeti: " .. Config.Frontera.bomba else "Papeles falsos: " .. Config.Frontera.papeles
		end
	end
	do
		local f = cartel(Ciudad.TUNEO + v3(0, 13, -26), 230)
		Ui.texto(f, "Taller de tuneo: entra con el coche", 17, Ui.C.tinta, UDim2.fromOffset(10, 4), UDim2.new(1, -20, 1, -8), { FontFace = Ui.FUERTE, TextXAlignment = Enum.TextXAlignment.Center })
	end
	for _, g in Ciudad.GARAJES do
		local c = Config.busca(g.id)
		local f = cartel(g.pos + gira(v3(0, 12, -20)), 230)
		local t = Ui.texto(f, "", 18, Ui.C.tinta, UDim2.fromOffset(10, 4), UDim2.new(1, -20, 1, -8), { FontFace = Ui.FUERTE, TextXAlignment = Enum.TextXAlignment.Center })
		Ui.alCambiar(function(e)
			local mio = e.coches[g.id] or (c.pase and e.pases[c.pase])
			t.Text = c.nombre .. (if mio then ": tuyo" elseif c.pase then ": pack de Robux" else ": " .. Config.num(c.coste))
		end)
	end
	for b = 1, Ciudad.GRANDE do
		local pos = Ciudad.comprador(b)
		parado(pos, if b == 7 then math.pi else 0, if b == 7 then rgb(110, 200, 150) else rgb(108, 96, 150))
		local f = cartel(pos + v3(0, 9, 0), 250)
		Ui.marco(f, UDim2.fromOffset(10, 13), UDim2.fromOffset(32, 32), Ui.C.oro, 16).Name = "Bola"
		Ui.texto(f, "", 17, Ui.C.tinta, UDim2.fromOffset(52, 4), UDim2.new(1, -60, 1, -8), { FontFace = Ui.FUERTE, Name = "T" })
		carteles[b] = f
		local function pinta()
			local m = Config.busca(workspace:GetAttribute("Pide" .. b))
			if not m then return end
			f.Bola.BackgroundColor3 = m.color
			f.T.Text = if workspace:GetAttribute("Urge") == b then "¡Urgente! Paga el doble" else (if b == 7 then `Paga un {math.floor((Config.Frontera.paga - 1) * 100 + 0.5)} % más. ` else "") .. m.nombre .. ": +50 %"
		end
		workspace:GetAttributeChangedSignal("Pide" .. b):Connect(pinta)
		workspace:GetAttributeChangedSignal("Urge"):Connect(pinta)
		pinta()
	end
	for _, q in { { Ciudad.AGUJERO, "Agujero del seto: a pie y sin papeles" }, { Ciudad.CONTROL + v3(26, 0, 0), "Control: mejor por el campo" } } :: { any } do
		Ui.texto(cartel(q[1] + v3(0, 13, 0), 270), q[2], 17, Ui.C.tinta, UDim2.fromOffset(10, 4), UDim2.new(1, -20, 1, -8), { FontFace = Ui.FUERTE, TextXAlignment = Enum.TextXAlignment.Center })
	end
	for _, g in Ciudad.GUARIDAS do
		local f = cartel(g + v3(0, 9, 0), 210)
		Ui.texto(f, "Guarida: guarda aquí tu dinero", 17, Ui.C.tinta, UDim2.fromOffset(12, 4), UDim2.new(1, -24, 1, -8), { FontFace = Ui.FUERTE, TextXAlignment = Enum.TextXAlignment.Center })
	end
end

-- COLOR DE LOS BARRIOS ------------------------------------------------------------
type Barrio = { l: { any }, hecho: number }
local barrios: { Barrio } = {}
for b = 1, #Ciudad.BARRIOS do barrios[b] = { l = {}, hecho = 0 } end
local function apunta(p: any)
	local b = barrios[p:GetAttribute("Barrio")]
	if b then table.insert(b.l, { p = p, gris = p.Color, vivo = p:GetAttribute("Vivo"), turno = p:GetAttribute("Turno") }) end
end
for _, p in CollectionService:GetTagged("Pintable") do apunta(p) end
for _, b in barrios do table.sort(b.l, function(x, y) return x.turno < y.turno end) end
local function colorea()
	for i, b in barrios do
		local v = workspace:GetAttribute("Barrio" .. i) or 0
		-- Unas pocas piezas por fotograma: el color se extiende en vez de saltar
		for _ = 1, 14 do
			local sig, ant = b.l[b.hecho + 1], b.l[b.hecho]
			if sig and sig.turno <= v then
				b.hecho += 1
				Ui.anima(sig.p, 0.6, { Color = sig.vivo })
			elseif ant and ant.turno > v then
				Ui.anima(ant.p, 0.6, { Color = ant.gris })
				b.hecho -= 1
			else
				break
			end
		end
	end
end

-- AMBIENTE -----------------------------------------------------------------------
local aire = crea("Atmosphere", { Density = 0.24, Offset = 0.1, Color = rgb(190, 214, 238), Decay = rgb(150, 156, 176), Glare = 0, Haze = 0.8 }, Lighting)
local tono = crea("ColorCorrectionEffect", { Saturation = 0.14, Contrast = 0.12 }, Lighting)
crea("BloomEffect", { Intensity = 0.4, Size = 24, Threshold = 1.7 }, Lighting)
local sat = 0.14

local function particulas(pos: Vector3, n: number, vel: number, vida: number)
	local p = crea("Part", { Anchored = true, CanCollide = false, CanQuery = false, Transparency = 1, Size = v3(1, 1, 1), Position = pos }, capa)
	for _, c in { rgb(255, 90, 95), rgb(255, 205, 60), rgb(70, 190, 240), rgb(110, 214, 120), rgb(190, 110, 240) } do
		local e = crea("ParticleEmitter", {
			Enabled = false, Color = ColorSequence.new(c), Size = NumberSequence.new(0.55), Lifetime = NumberRange.new(vida * 0.6, vida), Speed = NumberRange.new(vel * 0.4, vel), SpreadAngle = Vector2.new(180, 180),
			Acceleration = v3(0, -26, 0), Drag = 1.4, Rotation = NumberRange.new(0, 360), RotSpeed = NumberRange.new(-300, 300), Texture = "rbxasset://textures/particles/sparkles_main.dds", LightInfluence = 0.4,
		}, p)
		e:Emit(math.ceil(n / 5))
	end
	Debris:AddItem(p, vida + 1)
end
local function anillo(pos: Vector3, radio: number, color: Color3, t: number)
	local p = crea("Part", { Shape = Enum.PartType.Cylinder, Anchored = true, CanCollide = false, CanQuery = false, CastShadow = false, Material = Enum.Material.Neon, Color = color, Transparency = 0.45, Size = v3(0.3, 2, 2), CFrame = CFrame.new(pos) * CFrame.Angles(0, 0, math.pi / 2) }, capa)
	Ui.anima(p, t, { Size = v3(0.3, radio * 2, radio * 2), Transparency = 1 })
	Debris:AddItem(p, t + 0.1)
end
Mundo.particulas, Mundo.anillo = particulas, anillo

local ultimaFiesta = 0
local function lluvia()
	local cam = workspace.CurrentCamera
	if os.clock() - ultimaFiesta > 0.35 then
		ultimaFiesta = os.clock()
		particulas(cam.CFrame.Position + cam.CFrame.LookVector * 30 + v3(math.random(-25, 25), 18, math.random(-25, 25)), 30, 12, 2.6)
	end
end

-- EFECTOS DE HABILIDADES Y HERRAMIENTAS ---------------------------------------------
local PINTURA = { rgb(255, 90, 95), rgb(255, 205, 60), rgb(70, 190, 240), rgb(110, 214, 120), rgb(190, 110, 240) }
local rayo = RaycastParams.new()
rayo.FilterType = Enum.RaycastFilterType.Include
Mundo.efectos = {
	venta = function(b: number, j: Player, total: number)
		particulas(Ciudad.comprador(b) + v3(0, 5, 0), 60, 26, 2)
		if j == yo then Ui.suena("electronicpingshort.wav", 1.7, 0.5) end
		return total
	end,
	habilidad = function(_: Player, id: string, pos: Vector3)
		local c = Config.busca(id)
		anillo(pos - v3(0, 2.4, 0), 9, c.color, 0.6)
		if id == "humorista" then
			for k = 1, 6 do task.delay(k, particulas, pos + v3(math.random(-6, 6), 3, math.random(-6, 6)), 50, 16, 2.2) end
			particulas(pos + v3(0, 2, 0), 140, 26, 2.6)
		elseif id == "coloso" or id == "imantada" then
			anillo(pos - v3(0, 2.4, 0), 30, c.color, 0.9)
		end
	end,
	doble = function(id: number, j: Player) dobles[id] = j end,
	canicas = function(pos: Vector3, radio: number, color: Color3)
		for _ = 1, 26 do
			local a, r = math.random() * 6.28, math.sqrt(math.random()) * radio
			local p = crea("Part", { Shape = Enum.PartType.Ball, Anchored = true, CanCollide = false, CanQuery = false, Size = v3(0.7, 0.7, 0.7), Color = color:Lerp(rgb(255, 255, 255), math.random() * 0.5), Material = Enum.Material.Glass, Position = pos + v3(0, 1.5, 0) }, capa)
			Ui.anima(p, 0.5, { Position = pos + v3(math.cos(a) * r, 0.3, math.sin(a) * r) })
			Debris:AddItem(p, 6)
		end
	end,
	red = function(a: Vector3, b: Vector3, toca: boolean, color: Color3)
		local p = crea("Part", { Anchored = true, CanCollide = false, CanQuery = false, Material = Enum.Material.Neon, Color = color, Transparency = 0.2, Size = v3(0.3, 0.3, (b - a).Magnitude), CFrame = CFrame.lookAt((a + b) / 2, b) }, capa)
		Ui.anima(p, 0.35, { Transparency = 1, Size = v3(0.05, 0.05, (b - a).Magnitude) })
		Debris:AddItem(p, 0.4)
		if toca then anillo(b - v3(0, 2.5, 0), 6, color, 0.7) end
	end,
	disparo = function(j: Player, ini: Vector3, fines: { Vector3 }, id: string)
		local a = Config.busca(id)
		local tinta = PINTURA[math.random(1, #PINTURA)]
		local p = j and j.Character
		local tool = p and p:FindFirstChild("EnMano")
		local asa = tool and tool:FindFirstChild("Handle")
		local boca = if asa then asa.Position + (fines[1] - asa.Position).Unit * 2.4 else ini
		local cam = workspace.CurrentCamera.CFrame.Position
		if (cam - boca).Magnitude > 420 then return end
		Ui.suena("clickfast.wav", if id == "bazuca" then 0.35 elseif id == "escopeta" then 0.5 elseif id == "francotirador" then 0.45 else 0.8 + math.random() * 0.2, 0.6 * math.clamp(1 - (cam - boca).Magnitude / 260, 0.05, 1))
		local gorda = id == "bazuca"
		for k, fin in fines do
			local largo = (fin - boca).Magnitude
			local bola = crea("Part", { Shape = Enum.PartType.Ball, Anchored = true, CanCollide = false, CanQuery = false, CanTouch = false, CastShadow = false, Material = Enum.Material.Neon, Color = if a.perdigones > 1 then PINTURA[k % #PINTURA + 1] else tinta, Size = Vector3.one * (if gorda then 1.8 else 0.5), Position = boca }, capa)
			local t = math.clamp(largo / 420, 0.04, 0.6)
			Ui.anima(bola, t, { Position = fin }, Enum.EasingStyle.Linear)
			task.delay(t, function()
				bola:Destroy()
				-- Mancha pegada a lo que haya tocado
				rayo.FilterDescendantsInstances = { workspace.Ciudad }
				local dir = (fin - boca).Unit
				local choca = workspace:Raycast(fin - dir * 1.5, dir * 3, rayo)
				if choca then
					local d = if gorda then 7 else 1.6 + math.random() * 1.6
					local m = crea("Part", { Shape = Enum.PartType.Cylinder, Anchored = true, CanCollide = false, CanQuery = false, CanTouch = false, CastShadow = false, Color = bola.Color, Material = Enum.Material.SmoothPlastic, Size = v3(0.08, d, d), CFrame = CFrame.lookAt(choca.Position, choca.Position + choca.Normal) * CFrame.Angles(0, math.pi / 2, 0) }, capa)
					Debris:AddItem(m, 9)
				end
				if gorda then particulas(fin, 70, 24, 1.4) elseif k == 1 then particulas(fin, 12, 10, 0.6) end
			end)
		end
	end,
	taser = function(_: Player, a: Vector3, b: Vector3, dio: boolean)
		-- Rayo quebrado
		local ant = a
		for k = 1, 7 do
			local sig = a:Lerp(b, k / 7) + (if k < 7 then v3(math.random() - 0.5, math.random() - 0.5, math.random() - 0.5) * 1.6 else Vector3.zero)
			local p = crea("Part", { Anchored = true, CanCollide = false, CanQuery = false, CanTouch = false, CastShadow = false, Material = Enum.Material.Neon, Color = rgb(120, 225, 255), Size = v3(0.16, 0.16, (sig - ant).Magnitude), CFrame = CFrame.lookAt((ant + sig) / 2, sig) }, capa)
			Ui.anima(p, 0.3, { Transparency = 1 })
			Debris:AddItem(p, 0.35)
			ant = sig
		end
		Ui.suena("electronicpingshort.wav", 2.4, 0.5)
		if dio then particulas(b, 40, 14, 0.8) end
	end,
	golpe = function(pos: Vector3)
		particulas(pos, 24, 18, 0.7)
		if (workspace.CurrentCamera.CFrame.Position - pos).Magnitude < 140 then Ui.suena("impact_water.mp3", 0.6, 0.6) end
	end,
	chivato = function(id: number)
		local m = lista[id]
		if not m or not m.partes[2] then return end
		local g = crea("BillboardGui", { Size = UDim2.fromOffset(170, 40), StudsOffset = v3(0, 3, 0), MaxDistance = 120 }, m.partes[2].p)
		Ui.texto(Ui.marco(g, UDim2.new(), UDim2.fromScale(1, 1), Ui.C.papel, 12), "¡Agente, aquí!", 19, Ui.C.tinta, UDim2.new(), UDim2.fromScale(1, 1), { FontFace = Ui.TITULO, TextXAlignment = Enum.TextXAlignment.Center })
		Debris:AddItem(g, 2.4)
	end,
	averia = function(pos: Vector3) particulas(pos, 160, 26, 2) end,
	pinchazo = function(pos: Vector3)
		particulas(pos, 60, 20, 1)
		Ui.suena("electronicpingshort.wav", 0.5, 0.8)
	end,
	escaner = function(pos: Vector3, radio: number) anillo(pos - v3(0, 2, 0), radio, Ui.C.azul, 1.1) end,
	tartazo = function(pos: Vector3, dir: Vector3)
		for k = 1, 5 do
			local p = crea("Part", { Shape = Enum.PartType.Ball, Anchored = true, CanCollide = false, CanQuery = false, Size = v3(1.6, 1.6, 1.6), Color = if k % 2 == 0 then rgb(255, 244, 226) else rgb(255, 130, 160), Position = pos + dir * 2 }, capa)
			local d = CFrame.Angles(0, (k - 3) * 0.16, 0) * dir
			Ui.anima(p, 0.5, { Position = pos + d * 42 - v3(0, 1.5, 0) }, Enum.EasingStyle.Linear)
			Debris:AddItem(p, 0.55)
		end
	end,
	bomba = function(pos: Vector3, t: number)
		local p = crea("Part", { Anchored = true, CanCollide = false, CanQuery = false, Size = v3(2.2, 1.6, 1.6), Color = Ui.C.coral, Position = pos }, capa)
		local g = crea("BillboardGui", { Size = UDim2.fromOffset(90, 60), StudsOffset = v3(0, 3, 0), AlwaysOnTop = true }, p)
		local x = Ui.texto(g, "", 46, Ui.C.blanco, UDim2.new(), UDim2.fromScale(1, 1), { FontFace = Ui.TITULO, TextXAlignment = Enum.TextXAlignment.Center })
		crea("UIStroke", { Thickness = 4, Color = Ui.C.tinta }, x)
		task.spawn(function()
			for k = t, 1, -1 do
				x.Text = tostring(k)
				Ui.suena("electronicpingshort.wav", 1 + (t - k) * 0.25, 0.4)
				task.wait(1)
			end
			p:Destroy()
		end)
	end,
	explota = function(pos: Vector3)
		particulas(pos + v3(0, 6, 0), 400, 70, 4)
		particulas(pos + v3(0, 10, 0), 200, 40, 5)
		anillo(pos + v3(0, 0.6, 0), 45, Ui.C.oro, 0.8)
		anillo(pos + v3(0, 0.6, 0), 28, Ui.C.coral, 1.1)
		Ui.suena("electronicpingshort.wav", 0.3, 1)
	end,
	alto = function(id: number)
		local m = lista[id]
		if not m or not m.partes[2] then return end
		local g = crea("BillboardGui", { Size = UDim2.fromOffset(60, 70), StudsOffset = v3(0, 3.4, 0), AlwaysOnTop = true, MaxDistance = 140 }, m.partes[2].p)
		local x = Ui.texto(g, "!", 60, Ui.C.coral, UDim2.new(), UDim2.fromScale(1, 1), { FontFace = Ui.TITULO, TextXAlignment = Enum.TextXAlignment.Center })
		crea("UIStroke", { Thickness = 4, Color = Ui.C.blanco }, x)
		Debris:AddItem(g, 1.4)
	end,
} :: { [string]: (...any) -> any }

-- Contorno de un rival marcado o visto por la paloma
function Mundo.marca(j: Player, t: number, color: Color3)
	local p = j.Character
	if not p then return end
	local v = p:FindFirstChild("Marca")
	if v then v:Destroy() end
	Debris:AddItem(crea("Highlight", { Name = "Marca", FillColor = color, FillTransparency = 0.65, OutlineColor = color, Adornee = p, DepthMode = Enum.HighlightDepthMode.AlwaysOnTop }, p), t)
end

-- Invisibles y sospechosos
local function jugadores()
	for _, j in Players:GetPlayers() do
		local p = j.Character
		local cabeza = p and p:FindFirstChild("Head")
		if p and cabeza then
			local inv = j:GetAttribute("Invisible") == true
			if inv or p:GetAttribute("EraInvisible") then
				p:SetAttribute("EraInvisible", inv or nil)
				local x = if not inv then 0 elseif j == yo then 0.6 else 1
				for _, d in p:GetDescendants() do
					if d:IsA("BasePart") and d.Name ~= "HumanoidRootPart" then d.LocalTransparencyModifier = x end
				end
			end
			local busca = j:GetAttribute("Sospechoso") == true and j ~= yo and not inv and not p:GetAttribute("EnCaja")
			local g = cabeza:FindFirstChild("SeBusca")
			if busca and not g then
				g = crea("BillboardGui", { Name = "SeBusca", Size = UDim2.fromOffset(110, 34), StudsOffset = v3(0, 3.6, 0), MaxDistance = 120 }, cabeza)
				local f = Ui.marco(g, UDim2.new(), UDim2.fromScale(1, 1), Ui.C.coral, 10)
				Ui.texto(f, "Se busca", 19, Ui.C.tinta, UDim2.new(), UDim2.fromScale(1, 1), { FontFace = Ui.TITULO, TextXAlignment = Enum.TextXAlignment.Center })
			elseif g and not busca then
				g:Destroy()
			end
		end
	end
end

-- CAJA DE CARTÓN: quien va dentro no se ve. Se repasa en cada fotograma porque la cámara y las piezas nuevas lo cambian.
local tapados: { [Model]: boolean } = {}
local function enCaja(p: Model, tapa: boolean)
	local f = p:FindFirstChild("Carton")
	for _, d in p:GetDescendants() do
		if (d:IsA("BasePart") or d:IsA("Decal")) and not (f and d:IsDescendantOf(f)) then (d :: any).LocalTransparencyModifier = if tapa then 1 else 0 end
	end
end
local function cajas()
	for _, j in Players:GetPlayers() do
		local p = j.Character
		if p then
			local dentro = p:GetAttribute("EnCaja") == true
			if dentro then
				tapados[p] = true
				enCaja(p, true)
			elseif tapados[p] then
				tapados[p] = nil
				enCaja(p, false)
				p:SetAttribute("EraInvisible", true) -- por si además es invisible, que se repase
			end
		end
	end
	for p in tapados do if not p.Parent then tapados[p] = nil end end
end

-- FOCOS DE LA SENDA ------------------------------------------------------------------
local focos = {}
for k, c in Ciudad.FOCOS do
	focos[k] = {
		suelo = crea("Part", { Shape = Enum.PartType.Cylinder, Anchored = true, CanCollide = false, CanQuery = false, CanTouch = false, CastShadow = false, Material = Enum.Material.Neon, Color = rgb(255, 244, 190), Transparency = 0.55, Size = v3(0.15, Ciudad.RADIO_FOCO * 2, Ciudad.RADIO_FOCO * 2) }, capa),
		haz = crea("Part", { Anchored = true, CanCollide = false, CanQuery = false, CanTouch = false, CastShadow = false, Material = Enum.Material.Neon, Color = rgb(255, 246, 206), Transparency = 0.8, Size = v3(1.4, 1.4, 10) }, capa),
		torre = v3(c.X, 30, -44),
	}
end
local function mueveFocos()
	local cerca = workspace.CurrentCamera.CFrame.Position.X > 850
	for k, f in focos do
		if cerca then
			local p = Ciudad.foco(k, workspace:GetServerTimeNow())
			f.suelo.CFrame = CFrame.new(p + v3(0, 0.35, 0)) * CFrame.Angles(0, 0, math.pi / 2)
			f.haz.Size = v3(1.4, 1.4, (p - f.torre).Magnitude)
			f.haz.CFrame = CFrame.lookAt((p + f.torre) / 2, p)
		end
	end
end
-- Sirena de la patrulla más cercana
local pito = 0
local function sirena(t: number)
	if t < pito then return end
	pito = t + 0.42
	local cam, d = workspace.CurrentCamera.CFrame.Position, 190
	for _, m in lista do if m.tipo == 4 then d = math.min(d, (m.pos - cam).Magnitude) end end
	if d < 190 then Ui.suena("electronicpingshort.wav", if t % 0.84 < 0.42 then 0.95 else 0.7, 0.32 * (1 - d / 190)) end
end

local lento = 0
function Mundo.paso(dt: number)
	local t = os.clock()
	for id, m in lista do
		if t - m.visto > 1 then
			m.raiz:Destroy()
			lista[id] = nil
			dobles[id] = nil
		else
			coloca(m, dt)
			if m.clon then m.clon:PivotTo(CFrame.new(m.pos + v3(0, 3, 0)) * CFrame.Angles(0, m.dir + math.pi, 0)) end
		end
	end
	for _, m in quietos do coloca(m, dt) end
	colorea()
	cajas()
	mueveFocos()
	sirena(t)
	local cam = workspace.CurrentCamera
	local fiesta = (workspace:GetAttribute("Fiesta") or 0) > workspace:GetServerTimeNow()
	local meta = if fiesta or cam.CFrame.Position.X > Ciudad.FRONTERA.X then 0.34 else 0.14 + 0.2 * (workspace:GetAttribute("Barrio" .. math.max(1, Ciudad.barrioEn(cam.CFrame.Position))) or 0)
	sat += (meta - sat) * math.min(1, dt * 1.5)
	tono.Saturation = sat
	Cielo.paso(dt, aire)
	if fiesta then lluvia() end
	lento += dt
	if lento > 0.25 then
		lento = 0
		jugadores()
	end
end
Red.Npcs.OnClientEvent:Connect(Mundo.npcs)
return Mundo
