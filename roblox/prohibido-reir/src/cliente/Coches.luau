-- Viste los coches con su carrocería curva. Las mallas se generan aquí, una vez por modelo, y se copian.
-- Si el dispositivo o los ajustes del juego no lo permiten, se queda la carrocería de piezas.
local AssetService = game:GetService("AssetService")
local CollectionService = game:GetService("CollectionService")
local Compartido = game:GetService("ReplicatedStorage").Compartido
local Carroceria = require(Compartido.Carroceria)

local Coches = {}
local rgb = Color3.fromRGB
local ASPECTO: { [string]: { any } } = {
	-- color, material, reflejo, transparencia
	chapa = { nil, Enum.Material.SmoothPlastic, 0.14, 0 },
	cristal = { rgb(26, 33, 40), Enum.Material.Glass, 0.28, 0.08 },
	negro = { rgb(24, 25, 28), Enum.Material.SmoothPlastic, 0, 0 },
	blanco = { rgb(236, 238, 242), Enum.Material.SmoothPlastic, 0.12, 0 },
	foco = { rgb(196, 204, 212), Enum.Material.Glass, 0.3, 0.1 },
	faro = { rgb(255, 246, 222), Enum.Material.Neon, 0, 0 },
	cromo = { rgb(206, 210, 216), Enum.Material.Metal, 0.35, 0 },
	goma = { rgb(24, 24, 26), Enum.Material.SmoothPlastic, 0, 0 },
	disco = { rgb(62, 64, 70), Enum.Material.Metal, 0, 0 },
	llanta = { nil, Enum.Material.Metal, 0.2, 0 },
	piloto = { rgb(178, 26, 30), Enum.Material.Neon, 0, 0 },
}

type Pieza = { p: MeshPart, centro: Vector3 }
local hechas: { [string]: { [string]: Pieza } | boolean } = {}

local function cuece(capa: Carroceria.Capa): Pieza?
	-- Se centra a mano: así da igual cómo coloque Roblox el origen de la malla
	local min, max = Vector3.one * math.huge, Vector3.one * -math.huge
	for _, v in capa.v do min, max = min:Min(v), max:Max(v) end
	local centro = (min + max) / 2
	local em = AssetService:CreateEditableMesh()
	if not em then return nil end
	local iv, inn = {}, {}
	for i, v in capa.v do
		iv[i], inn[i] = em:AddVertex(v - centro), em:AddNormal(capa.n[i])
	end
	for i = 1, #capa.t, 3 do
		local a, b, c = capa.t[i], capa.t[i + 1], capa.t[i + 2]
		local cara = em:AddTriangle(iv[a], iv[b], iv[c])
		em:SetFaceNormals(cara, { inn[a], inn[b], inn[c] })
	end
	-- Fijarla libera la memoria de edición, que en cliente es escasa
	local contenido = Content.fromObject(em)
	local ok, r, fijo = pcall(function() return AssetService:CreateDataModelContentAsync(contenido, {}) end)
	local cocida = ok and r == Enum.CreateContentResult.Success
	local p = AssetService:CreateMeshPartAsync(if cocida then fijo else contenido, { CollisionFidelity = Enum.CollisionFidelity.Box })
	if cocida then em:Destroy() end
	p.Anchored, p.CanCollide, p.CanQuery, p.CanTouch, p.Massless = true, false, false, false, true
	return { p = p, centro = centro }
end

local function plantilla(id: string): { [string]: Pieza }?
	while hechas[id] == false do task.wait(0.1) end -- otra petición la está cociendo
	local ya = hechas[id]
	if ya == true then return nil end
	if ya then return ya :: any end
	hechas[id] = false
	local lista: { [string]: Pieza } = {}
	local ok, e = pcall(function()
		for nombre, capa in if id == "rueda" then Carroceria.rueda() else Carroceria.crea(id) do
			local x = cuece(capa)
			if not x then error("sin memoria para mallas") end
			lista[nombre] = x
		end
	end)
	if not ok then
		for _, x in lista do x.p:Destroy() end
		print("Coches con carrocería sencilla: " .. tostring(e))
		hechas[id] = true
		return nil
	end
	hechas[id] = lista
	return lista
end

type Rueda = { w: Weld, eje: CFrame, resto: CFrame, radio: number, delante: boolean }
type Rodando = { base: BasePart, l: { Rueda }, giro: number, volante: number, v: number? }
local rodando: { [Instance]: Rodando } = {}
-- Los coches que solo se dibujan dicen aquí a qué velocidad van
function Coches.rueda(m: Instance, v: number)
	local r = rodando[m]
	if r then r.v = v end
end
function Coches.paso(dt: number)
	local cam = workspace.CurrentCamera.CFrame.Position
	for m, r in rodando do
		if not m.Parent or not r.base.Parent then
			rodando[m] = nil
		elseif (r.base.Position - cam).Magnitude < 260 then
			local v = r.v or r.base.AssemblyLinearVelocity:Dot(r.base.CFrame.LookVector)
			local meta = if math.abs(v) > 2 then math.clamp(r.base.AssemblyAngularVelocity.Y * 7 / v, -0.55, 0.55) else 0
			r.volante += (meta - r.volante) * math.min(1, dt * 9)
			if math.abs(v) > 0.2 or math.abs(r.volante) > 0.01 then
				r.giro = (r.giro + v * dt) % 1000
				for _, q in r.l do
					q.w.C0 = q.eje * CFrame.Angles(0, if q.delante then r.volante else 0, 0) * CFrame.Angles(-r.giro / q.radio, 0, 0) * q.resto
				end
			end
		end
	end
end

-- "donde" es el centro del coche a ras de suelo. Con "base" las mallas van soldadas a ella.
function Coches.viste(m: Instance, id: string, donde: CFrame, base: BasePart?)
	local l, lr = plantilla(id), plantilla("rueda")
	if not l or not lr or not m.Parent then return end
	local mayor, vol = nil :: BasePart?, 0
	for _, p in m:GetChildren() do
		if p:IsA("BasePart") and p.Name == "Chapa" then
			local v = p.Size.X * p.Size.Y * p.Size.Z
			if v > vol then mayor, vol = p, v end
		end
	end
	if not mayor then return end
	local ref = mayor :: BasePart
	local sube = if id == "monstruo" then 2.4 else 0
	-- Si el coche ya se ha movido desde que salió, se parte de donde está ahora
	if base then donde = base.CFrame * CFrame.new(0, -2.6, 0) end
	for nombre, x in l do
		local p = x.p:Clone()
		local a = ASPECTO[nombre]
		p.Name = "Curva"
		p.Color, p.Material, p.Reflectance, p.Transparency = a[1] or ref.Color, a[2], a[3], a[4]
		p.CFrame = donde * CFrame.new(x.centro + Vector3.new(0, sube, 0))
		if nombre == "chapa" then
			if ref.Material == Enum.Material.Metal then p.Material, p.Reflectance = Enum.Material.Metal, 0.35 end
			ref:GetPropertyChangedSignal("Color"):Connect(function() p.Color = ref.Color end)
		end
		if base then
			p.Anchored = false
			local w = Instance.new("WeldConstraint")
			w.Part0, w.Part1 = base, p
			w.Parent = p
		end
		p.Parent = m
	end
	-- Ruedas: las de los coches que se conducen giran y se orientan
	local llanta = m:FindFirstChild("Llanta") :: BasePart
	local giran: { Rueda } = {}
	for i, q in Carroceria.ruedas(id) do
		for nombre, x in lr do
			local p = x.p:Clone()
			local a = ASPECTO[nombre]
			p.Name = "Curva"
			p.Size = Vector3.new(p.Size.X * q[5], p.Size.Y * q[4], p.Size.Z * q[4])
			p.Color, p.Material, p.Reflectance = a[1] or llanta.Color, if nombre == "llanta" then llanta.Material else a[2], a[3]
			local lado = if q[1] < 0 then CFrame.Angles(0, math.pi, 0) else CFrame.identity
			local centro = x.centro * Vector3.new(q[5], q[4], q[4])
			p.CFrame = donde * CFrame.new(q[1], q[2], q[3]) * lado * CFrame.new(centro)
			if base then
				p.Anchored = false
				local w = Instance.new("Weld")
				w.Part0, w.Part1 = base, p
				w.C0 = base.CFrame:ToObjectSpace(p.CFrame)
				w.Parent = p
				table.insert(giran, { w = w, eje = CFrame.new(q[1], q[2] - 2.6, q[3]), resto = lado * CFrame.new(centro), radio = q[4], delante = i <= 2 })
			end
			p.Parent = m
		end
	end
	if base then rodando[m] = { base = base, l = giran, giro = 0, volante = 0 } end
	for _, p in m:GetChildren() do
		if p:IsA("BasePart") and (p.Name == "Chapa" or p.Name == "Rueda" or p.Name == "Llanta") then p.Transparency = 1 end
	end
end

local function llega(m: Instance)
	if not m:IsA("Model") or not m:IsDescendantOf(workspace) then return end
	local id, donde = m:GetAttribute("Coche"), m:GetAttribute("Origen")
	if id and donde then Coches.viste(m, id, donde, m.PrimaryPart) end
end
function Coches.empieza()
	CollectionService:GetInstanceAddedSignal("Coche"):Connect(function(m)
		task.wait() -- deja que lleguen todas sus piezas
		llega(m)
	end)
	task.spawn(function()
		for i, m in CollectionService:GetTagged("Coche") do
			llega(m)
			if i % 4 == 0 then task.wait() end
		end
	end)
end
return Coches
