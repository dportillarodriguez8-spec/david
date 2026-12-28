-- Control de la frontera. Se pasa con papeles falsos y suerte, o reventando la barrera con una bomba de confeti.
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Config = require(ReplicatedStorage.Compartido.Config)
local Ciudad = require(ReplicatedStorage.Compartido.Ciudad)
local Red = require(ReplicatedStorage.Compartido.Red)
local Sesion = require(script.Parent.Sesion)
local Npcs = require(script.Parent.Npcs)

local Frontera = {}
local azar = Random.new()
type Brazo = { p: BasePart, cierre: CFrame, eje: CFrame?, trans: number }
local brazos: { { Brazo } } = {}
local abre: { number } = {} -- hasta cuándo está subida cada barrera
local arriba: { boolean } = {}
local abierta = 0
local puesta = false
local F = Ciudad.FRONTERA

local function mueve(k: number, sube: boolean, t: number)
	if arriba[k] == sube then return end
	arriba[k] = sube
	for _, b in brazos[k] do
		b.p.CanCollide = not sube
		if b.eje then
			local cf = if sube then b.eje * CFrame.Angles(math.rad(82), 0, 0) * b.eje:ToObjectSpace(b.cierre) else b.cierre
			game:GetService("TweenService"):Create(b.p, TweenInfo.new(t), { CFrame = cf }):Play()
		end
	end
	for _, l in brazos[k] do
		if l.p.Name == "Luz" then l.p.Color = if sube then Color3.fromRGB(70, 230, 130) else Color3.fromRGB(255, 70, 70) end
	end
end
-- Sube la barrera de un carril el tiempo justo para pasar, andando o en coche.
local function paso(k: number)
	abre[k] = os.clock() + Config.Frontera.paso
end

function Frontera.papeles(s: any)
	local r = Sesion.raiz(s)
	local t = os.clock()
	local k = r and Ciudad.carril(r.Position)
	if not r or not k or Sesion.enCarcel(s) or (s.recarga.papeles or 0) > t then return end
	if (abre[k] or 0) > t then return Sesion.nota(s, "Tu carril está abierto: pasa", "bien") end
	s.recarga.papeles = t + 2
	local bultos = Sesion.cuenta(s)
	-- Volver es gratis, y quien no lleva nada raro pasa sin más
	if r.Position.X > F.X or s.bando == "policia" or (bultos == 0 and s.alerta < 1) then return paso(k) end
	if s.d.papeles < 1 then return Sesion.nota(s, "Sin papeles no pasas con eso. Se compran en el mercado", "mal") end
	s.d.papeles -= 1
	s.sucio = true
	if azar:NextNumber(0, 100) < Config.cuela(Sesion.herr(s, "papeles"), bultos, s.alerta) then
		paso(k)
		Sesion.avisa(s, "frontera", true)
		if bultos > 0 then Sesion.mision(s, "frontera", 1) end
		Sesion.xp(s, 20 + bultos * 3)
	else
		s.alerta, s.maxAlerta, s.visto = math.max(3, s.alerta), math.max(3, s.maxAlerta), t
		for _, n in Npcs.lista do
			if n.tipo == 1 and (n.pos - r.Position).Magnitude < 60 then n.presa, n.ultimo, n.pierde = s, r.Position, t + 6 end
		end
		Sesion.avisa(s, "frontera", false)
	end
end

local function revienta(s: any, k: number)
	puesta = false
	local F = Vector3.new(F.X, F.Y, Ciudad.carrilZ(k))
	abierta = os.clock() + Config.Frontera.abierta
	for c = 1, Ciudad.CARRILES do
		mueve(c, true, 0.25)
	end
	Red.Aviso:FireAllClients("explota", F)
	for _, n in Npcs.lista do
		local d = n.pos - F
		if d.Magnitude < 34 then
			n.empuje, n.rueda = Vector3.new(d.X, 0, d.Z + 0.1).Unit * 40, os.clock() + 3.5
		end
	end
	for _, o in Sesion.todas do
		local ro = Sesion.raiz(o)
		if ro and (ro.Position - F).Magnitude < 22 then
			Sesion.avisa(o, "impulso", ((ro.Position - F) * Vector3.new(1, 0, 1) + Vector3.new(0.1, 0, 0)).Unit * 55 + Vector3.new(0, 60, 0))
		end
	end
	if Sesion.de(s.j) == s then
		s.alerta, s.maxAlerta, s.visto, s.sucio = 5, 5, os.clock(), true
		Sesion.xp(s, 25)
		if Sesion.cuenta(s) > 0 then Sesion.mision(s, "frontera", 1) end
	end
end

function Frontera.bomba(s: any)
	local r = Sesion.raiz(s)
	if not r or s.bando ~= "contrabando" or Sesion.enCarcel(s) or puesta then return end
	local k = Ciudad.carril(r.Position)
	if not k then return end
	if abierta > os.clock() then return Sesion.nota(s, "La barrera ya está reventada: pasa", "info") end
	if s.d.bombas < 1 then return Sesion.nota(s, "No llevas bombas de confeti. Se compran en el mercado", "mal") end
	s.d.bombas -= 1
	s.sucio, puesta = true, true
	Red.Aviso:FireAllClients("bomba", Vector3.new(F.X - 2, 1.6, Ciudad.carrilZ(k)), 4)
	task.delay(4, revienta, s, k)
end

function Frontera.paso(t: number)
	for k = 1, Ciudad.CARRILES do mueve(k, abierta > t or (abre[k] or 0) > t, 0.5) end
end

function Frontera.empieza()
	for k = 1, Ciudad.CARRILES do
		brazos[k] = {}
		-- El brazo gira por el lado de su cabina
		for _, p in (workspace.Ciudad.Frontera :: any)["Carril" .. k]:GetChildren() do
			if p:IsA("BasePart") then
				local brazo = p.Name == "Barrera"
				table.insert(brazos[k], { p = p, cierre = p.CFrame, eje = if brazo then CFrame.new(F.X, 4.4, Ciudad.carrilZ(k) - 7) else nil, trans = p.Transparency })
			end
		end
		arriba[k] = false
		local z = Ciudad.carrilZ(k)
		local function punto(x: number, dz: number, texto: string, objeto: string, hold: number, tecla: Enum.KeyCode, f: (any) -> ())
			local p = Instance.new("Part")
			p.Name, p.Size, p.Anchored, p.Transparency, p.CanCollide, p.CanQuery = "Punto", Vector3.new(1, 1, 1), true, 1, false, false
			p.Position = Vector3.new(F.X + x, 4, z + dz)
			p.Parent = workspace
			local pp = Instance.new("ProximityPrompt")
			pp.ActionText, pp.ObjectText, pp.HoldDuration, pp.MaxActivationDistance, pp.RequiresLineOfSight, pp.KeyboardKeyCode = texto, objeto, hold, 13, false, tecla
			pp.Parent = p
			pp.Triggered:Connect(function(j)
				local s = Sesion.de(j)
				if s then f(s) end
			end)
		end
		punto(-10, -5, "Enseñar papeles", "Carril " .. k, 0, Enum.KeyCode.E, function(s) Sesion.avisa(s, "abre", "frontera") end)
		punto(-3, 5, "Poner bomba de confeti", "Barrera", 1.2, Enum.KeyCode.C, Frontera.bomba)
		punto(10, 5, "Volver a la ciudad", "Carril " .. k, 0, Enum.KeyCode.E, Frontera.papeles)
	end
end
return Frontera
