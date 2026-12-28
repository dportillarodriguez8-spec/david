-- Lo que lleva puesto el personaje: sombrero de su clase, chaleco del bando, saco con la carga y patín.
local Config = require(game:GetService("ReplicatedStorage").Compartido.Config)
local Sombreros = require(game:GetService("ReplicatedStorage").Compartido.Sombreros)
local Modelos = require(game:GetService("ReplicatedStorage").Compartido.Modelos)
local Sesion = require(script.Parent.Sesion)
local Aspecto = {}

local function pieza(padre: Instance, a: BasePart, cf: CFrame, tam: Vector3, color: Color3, forma: Enum.PartType?, material: Enum.Material?): Part
	local p = Instance.new("Part")
	p.Shape = forma or Enum.PartType.Block
	p.Size, p.Color, p.Material = tam, color, material or Enum.Material.SmoothPlastic
	p.CanCollide, p.CanQuery, p.CanTouch, p.Massless = false, false, false, true
	p.CFrame = a.CFrame * cf
	local w = Instance.new("WeldConstraint")
	w.Part0, w.Part1 = a, p
	w.Parent = p
	p.Parent = padre
	return p
end
local function grupo(personaje: Model, nombre: string): Folder
	local v = personaje:FindFirstChild(nombre)
	if v then v:Destroy() end
	local f = Instance.new("Folder")
	f.Name = nombre
	f.Parent = personaje
	return f
end
local CIL, BOLA = Enum.PartType.Cylinder, Enum.PartType.Ball
local NEON, METAL = Enum.Material.Neon, Enum.Material.Metal
local v3, rgb = Vector3.new, Color3.fromRGB


function Aspecto.viste(s: any)
	local p = s.j.Character
	local cabeza = p and p:FindFirstChild("Head")
	local torso = p and (p:FindFirstChild("UpperTorso") or p:FindFirstChild("Torso"))
	if not cabeza or not torso then return end
	local c = Sesion.clase(s)
	if c then
		local f = grupo(p, "Traje")
		Sombreros.pon(c.id, c.color, function(cf, tam, color, forma, material) return pieza(f, cabeza, cf, tam, color, forma, material) end)
		if s.bando == "policia" then
			local azul = rgb(44, 62, 120)
			pieza(f, torso, CFrame.new(0, 0, 0), v3(torso.Size.X + 0.16, torso.Size.Y + 0.05, torso.Size.Z + 0.2), azul)
			pieza(f, torso, CFrame.new(-0.45, 0.35, -torso.Size.Z / 2 - 0.12), v3(0.32, 0.36, 0.08), rgb(255, 210, 80), nil, METAL)
		end
	end
	local estela = p:FindFirstChild("Estela")
	if estela then estela:Destroy() end
	if s.pases.vip then
		local g = grupo(p, "Estela")
		local a, b = Instance.new("Attachment"), Instance.new("Attachment")
		a.Position, b.Position = v3(0, 0.7, 0.4), v3(0, -0.7, 0.4)
		a.Parent, b.Parent = torso, torso
		local tr = Instance.new("Trail")
		tr.Attachment0, tr.Attachment1, tr.Lifetime = a, b, 0.5
		tr.Color = ColorSequence.new(rgb(255, 200, 60), rgb(255, 90, 140))
		tr.Transparency = NumberSequence.new(0.35, 1)
		tr.Parent = g
	end
	Aspecto.saco(s)
	Aspecto.patin(s)
	Aspecto.mano(s)
end

-- Lo que empuña. Va en un Tool para que el personaje levante el brazo con la animación de siempre.
function Aspecto.mano(s: any)
	local p = s.j.Character
	if not p then return end
	local v = p:FindFirstChild("EnMano")
	if v then v:Destroy() end
	s.j:SetAttribute("Mano", s.mano)
	if not s.mano or not p:FindFirstChildOfClass("Humanoid") then return end
	local tool = Instance.new("Tool")
	tool.Name, tool.CanBeDropped, tool.RequiresHandle = "EnMano", false, true
	local asa = Instance.new("Part")
	asa.Name, asa.Size, asa.Transparency = "Handle", v3(0.3, 0.8, 0.4), 1
	asa.CanCollide, asa.CanQuery, asa.CanTouch, asa.Massless = false, false, false, true
	asa.Parent = tool
	local id = if s.mano == "arma" then s.d.arma else s.mano
	local a = Config.busca(id)
	Modelos.arma(id, a.color or rgb(255, 210, 40), function(cf, tam, color, material, forma) return pieza(tool, asa, cf, tam, color, forma, material) end)
	-- El nivel se nota: una banda con el color de su material
	local n = if s.mano == "arma" then s.d.armas[id] or 1 else Sesion.herr(s, id)
	if n > 1 then pieza(tool, asa, CFrame.new(0, 0.3, -0.7), v3(0.54, 0.14, 0.9), Config.material(n).color) end
	tool.Parent = p
end

-- Caja de cartón encima del personaje.
function Aspecto.caja(s: any, puesta: boolean)
	local p = s.j.Character
	local r = p and p:FindFirstChild("HumanoidRootPart")
	if not r then return end
	local f = grupo(p, "Carton")
	-- Dentro no se ve a nadie: el cliente esconde el cuerpo mientras haya caja, y aquí se quitan el nombre y la estela
	p:SetAttribute("EnCaja", puesta or nil)
	local h = p:FindFirstChildOfClass("Humanoid")
	if h then h.DisplayDistanceType = if puesta then Enum.HumanoidDisplayDistanceType.None else Enum.HumanoidDisplayDistanceType.Viewer end
	local g = p:FindFirstChild("Estela")
	local tr = g and g:FindFirstChildOfClass("Trail")
	if tr then tr.Enabled = not puesta end
	if not puesta then return end
	local tono = Config.material(Sesion.herr(s, "carton")).color
	local C1, C2, CA = rgb(196, 152, 102), rgb(170, 128, 82), Enum.Material.Cardboard
	pieza(f, r, CFrame.new(0, -0.55, 0), v3(4.2, 4.6, 4.2), C1, nil, CA)
	-- Solapas de arriba mal cerradas, precinto y rendija para mirar
	for _, l in { -1, 1 } do
		pieza(f, r, CFrame.new(l * 1.15, 1.95, 0) * CFrame.Angles(0, 0, l * 0.22), v3(2.1, 0.14, 4.2), C2, nil, CA)
		pieza(f, r, CFrame.new(l * 2.12, -0.9, 0), v3(0.06, 0.5, 1.5), rgb(60, 44, 34))
	end
	pieza(f, r, CFrame.new(0, -0.6, -2.12), v3(0.7, 4.5, 0.06), tono)
	pieza(f, r, CFrame.new(0, 0.75, -2.13), v3(1.9, 0.34, 0.08), rgb(24, 22, 28))
	pieza(f, r, CFrame.new(1.35, -1.9, -2.13), v3(0.9, 0.9, 0.06), rgb(214, 70, 66))
end

-- El saco engorda con la carga: así se ve de lejos quién lleva algo.
function Aspecto.saco(s: any)
	local p = s.j.Character
	local torso = p and (p:FindFirstChild("UpperTorso") or p:FindFirstChild("Torso"))
	if not torso then return end
	local f = grupo(p, "Saco")
	local n = Sesion.cuenta(s)
	if n == 0 then return end
	local t = 1 + math.min(n, 16) * 0.13
	pieza(f, torso, CFrame.new(0, 0.1, torso.Size.Z / 2 + t * 0.4), v3(t, t, t), rgb(150, 112, 74), BOLA, Enum.Material.Fabric)
	pieza(f, torso, CFrame.new(0, 0.1 + t * 0.52, torso.Size.Z / 2 + t * 0.4), v3(t * 0.35, t * 0.25, t * 0.35), rgb(110, 78, 50), nil, Enum.Material.Fabric)
	local i = 0
	for id in s.carga do
		i += 1
		if i <= 3 then pieza(f, torso, CFrame.new((i - 2) * 0.3, 0.2 + t * 0.62, torso.Size.Z / 2 + t * 0.4), v3(0.35, 0.35, 0.35), Config.busca(id).color, BOLA) end
	end
end

function Aspecto.patin(s: any)
	local p = s.j.Character
	local h = p and p:FindFirstChildOfClass("Humanoid")
	local r = p and p:FindFirstChild("HumanoidRootPart")
	if not h or not r then return end
	local f = grupo(p, "Patin")
	local base = h:GetAttribute("Cadera")
	if not base then
		base = h.HipHeight
		h:SetAttribute("Cadera", base)
	end
	local que = s.montado and Config.busca(s.d.patin)
	h.HipHeight = base + (if que then 0.7 else 0)
	if not que then return end
	local y = -(base + r.Size.Y / 2) - 0.25
	pieza(f, r, CFrame.new(0, y, 0), v3(1.5, 0.22, 3.6), que.color)
	if que.id == "patinete" then
		pieza(f, r, CFrame.new(0, y + 1.7, -1.6), v3(0.16, 3.4, 0.16), rgb(70, 74, 90), nil, METAL)
		pieza(f, r, CFrame.new(0, y + 3.3, -1.6), v3(1.6, 0.18, 0.18), rgb(40, 42, 55))
	end
	if que.id == "patinete" or que.id == "monopatin" then
		for _, z in { -1.3, 1.3 } do
			for _, x in { -0.55, 0.55 } do pieza(f, r, CFrame.new(x, y - 0.25, z), v3(0.25, 0.45, 0.45), rgb(35, 37, 50), CIL) end
		end
	else
		pieza(f, r, CFrame.new(0, y - 0.15, 0), v3(1.1, 0.1, 3.1), if que.id == "arcoiris" then rgb(255, 230, 80) else rgb(140, 230, 255), nil, NEON)
	end
end
return Aspecto
