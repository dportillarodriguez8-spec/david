-- La habilidad activa de cada clase. El servidor decide; los saltos los aplica el dueño del personaje.
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Debris = game:GetService("Debris")
local Red = require(ReplicatedStorage.Compartido.Red)
local Sesion = require(script.Parent.Sesion)
local Npcs = require(script.Parent.Npcs)

local Habilidades = {}
local rgb = Color3.fromRGB

local function parte(cf: CFrame, tam: Vector3, color: Color3, dura: number): Part
	local p = Instance.new("Part")
	p.Anchored, p.CFrame, p.Size, p.Color = true, cf, tam, color
	p.Material = Enum.Material.SmoothPlastic
	p.Parent = workspace:FindFirstChild("Efectos")
	Debris:AddItem(p, dura)
	return p
end
local function rivales(s: any, radio: number): { any }
	local r = Sesion.raiz(s)
	local l = {}
	if not r then return l end
	for _, o in Sesion.todas do
		local ro = Sesion.raiz(o)
		if o ~= s and o.bando and o.bando ~= s.bando and ro and not Sesion.enCarcel(o) and (ro.Position - r.Position).Magnitude < radio then table.insert(l, o) end
	end
	return l
end
local function plano(v: Vector3): Vector3
	local p = Vector3.new(v.X, 0, v.Z)
	return if p.Magnitude > 0.01 then p.Unit else Vector3.zAxis
end
local ciudadRayo = RaycastParams.new()
ciudadRayo.FilterType = Enum.RaycastFilterType.Include

local HAZ: { [string]: (any, BasePart, Humanoid, Vector3) -> () } = {
	corredor = function(s) s.sprint = os.clock() + 4 end,
	mudancera = function(_, r, _, dir)
		local base = CFrame.lookAt(r.Position, r.Position + dir) * CFrame.new(0, 0, 5)
		for x = -1, 1 do
			for y = 0, 1 do
				parte(base * CFrame.new(x * 4.1, y * 4 - 1, 0) * CFrame.Angles(0, (x + y) * 0.09, 0), Vector3.new(4, 4, 4), if (x + y) % 2 == 0 then rgb(190, 140, 90) else rgb(170, 122, 76), 8).Material = Enum.Material.WoodPlanks
			end
		end
	end,
	acrobata = function(s, _, _, dir) Sesion.avisa(s, "impulso", dir * 62 + Vector3.new(0, 78, 0)) end,
	charlatan = function(_, r)
		for _, n in Npcs.lista do
			if n.tipo == 1 and (n.pos - r.Position).Magnitude < 42 then n.lelo, n.presa = os.clock() + 5, nil end
		end
	end,
	inventora = function(_, r, _, dir)
		local p = parte(CFrame.new(r.Position + dir * 5 - Vector3.new(0, 2.6, 0)) * CFrame.Angles(0, 0, math.pi / 2), Vector3.new(0.8, 6, 6), rgb(255, 110, 90), 14)
		p.Shape = Enum.PartType.Cylinder
		p.Material = Enum.Material.Neon
		p:SetAttribute("Trampolin", true)
		p.CanCollide = false
		local ultimo: { [Player]: number } = {}
		p.Touched:Connect(function(t)
			local j = game:GetService("Players"):GetPlayerFromCharacter(t.Parent)
			local o = j and Sesion.de(j)
			if o and j and os.clock() - (ultimo[j] or 0) > 0.6 then
				ultimo[j] = os.clock()
				Sesion.avisa(o, "impulso", Vector3.new(0, 105, 0))
			end
		end)
	end,
	humorista = function(s, r)
		table.insert(Npcs.nubes, { pos = r.Position, hasta = os.clock() + 7, bando = s.bando })
		for _, o in rivales(s, 16) do
			o.freno = os.clock() + 2.5
			Sesion.velocidad(o)
		end
	end,
	ilusionista = function(s, r, _, dir)
		s.invisible = os.clock() + 4
		s.j:SetAttribute("Invisible", true)
		local d = Npcs.crea(3, r.Position * Vector3.new(1, 0, 1), dir)
		d.hasta = os.clock() + 5
		Red.Aviso:FireAllClients("doble", d.id, s.j)
		for _, n in Npcs.lista do
			if n.presa == s then n.presa, n.ultimo, n.lelo = nil, nil, os.clock() + 1.5 end
		end
	end,
	magnate = function(s) s.inmune = os.clock() + 5 end,
	imantada = function(s, r)
		local signo = if s.bando == "policia" then -1 else 1
		for _, o in rivales(s, 38) do
			local ro = Sesion.raiz(o)
			if ro and o.inmune < os.clock() then Sesion.avisa(o, "impulso", plano(ro.Position - r.Position) * 60 * signo + Vector3.new(0, 25, 0)) end
		end
		for _, n in Npcs.lista do
			if (n.pos - r.Position).Magnitude < 38 and n.tipo == (if s.bando == "policia" then 2 else 1) then
				n.empuje, n.rueda = plano(n.pos - r.Position) * 34 * signo, os.clock() + 1.4
			end
		end
	end,
	relojera = function(s, r, _, _)
		local antes = s.rastro[1]
		if antes then
			Sesion.mueve(s, CFrame.new(antes) * r.CFrame.Rotation)
			table.clear(s.rastro)
		end
	end,
	sombra = function(s, r, _, dir)
		ciudadRayo.FilterDescendantsInstances = { workspace.Ciudad }
		local choca = workspace:Raycast(r.Position, dir * 45, ciudadRayo)
		local d = if choca then math.max(0, choca.Distance - 3) else 45
		Sesion.mueve(s, CFrame.new(r.Position + dir * d) * r.CFrame.Rotation)
	end,
	coloso = function(s, r)
		local p = s.j.Character
		local antes = p:GetScale()
		p:ScaleTo(antes * 1.7)
		s.inmune, s.sprint = os.clock() + 8, 0
		for _, n in Npcs.lista do
			local d = n.pos - r.Position
			if n.tipo ~= 3 and d.Magnitude < 22 then n.empuje, n.rueda = plano(d) * 40, os.clock() + 2.2 end
		end
		task.delay(8, function()
			if p.Parent then p:ScaleTo(antes) end
		end)
	end,
}
Habilidades.HAZ = HAZ

function Habilidades.usa(s: any, dir: any)
	local c = Sesion.clase(s)
	local r, h = Sesion.raiz(s)
	local t = os.clock()
	if not c or not r or not h or not s.bando or Sesion.enCarcel(s) or s.quieto > t or (s.recarga.F or 0) > t then return end
	local d = if typeof(dir) == "Vector3" and dir == dir and dir.Magnitude < 10 then plano(dir) else plano(r.CFrame.LookVector)
	local espera = c.recarga * (1 - Sesion.mod(s, "recarga"))
	s.recarga.F = t + espera
	HAZ[c.id](s, r, h, d)
	Sesion.velocidad(s)
	Sesion.avisa(s, "recarga", "F", espera)
	Red.Aviso:FireAllClients("habilidad", s.j, c.id, r.Position, d)
	Sesion.mision(s, "habilidad", 1)
end
return Habilidades
