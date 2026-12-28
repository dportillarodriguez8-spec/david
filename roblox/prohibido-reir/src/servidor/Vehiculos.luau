-- Coches que se conducen. El servidor los crea; los mueve el cliente que va al volante.
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Config = require(ReplicatedStorage.Compartido.Config)
local Ciudad = require(ReplicatedStorage.Compartido.Ciudad)
local Modelos = require(ReplicatedStorage.Compartido.Modelos)
local Sesion = require(script.Parent.Sesion)

local Vehiculos = {}

function Vehiculos.quita(s: any)
	if s.vehiculo then
		local _, h = Sesion.raiz(s)
		if h and h.SeatPart then h.Sit = false end
		s.vehiculo:Destroy()
		s.vehiculo = nil
		s.sucio = true
	end
end

-- El punto de calzada más cercano y hacia dónde va la calle.
function Vehiculos.sitio(p: Vector3): CFrame
	if p.X > 336 then
		-- Desde la senda, al campo
		if p.Z < -48 and p.X < 1196 then p = Vector3.new(math.min(p.X, 940), p.Y, 64) end
		-- En la frontera, en mitad del carril más cercano y mirando a la barrera
		local F = Ciudad.FRONTERA.X
		local z = Ciudad.carrilZ(math.clamp(math.round((p.Z - 64) / 20 + 3.5), 1, 6))
		if p.X < 966 then return CFrame.lookAt(Vector3.new(math.max(p.X, 366), 1, math.clamp(p.Z, 52, 76)), Vector3.new(F, 1, math.clamp(p.Z, 52, 76))) end
		if p.X < F then return CFrame.lookAt(Vector3.new(math.clamp(p.X, 366, F - 24), 1, z), Vector3.new(F, 1, z)) end
		if p.X > F + 106 then
			-- En la calle del pueblo, mirando hacia la entrada
			local q = math.clamp(p.Z, -84, 212)
			if math.abs(q - 64) > 20 then return CFrame.lookAt(Vector3.new(1213, 1, q), Vector3.new(1213, 1, 64)) end
			return CFrame.lookAt(Vector3.new(1213, 1, q), Vector3.new(1212, 1, q))
		end
		local x = math.clamp(p.X, F + 24, F + 96)
		return CFrame.lookAt(Vector3.new(x, 1, z), Vector3.new(x - 1, 1, z))
	end
	if p.Z > 336 then return CFrame.lookAt(Vector3.new(math.clamp(p.X, -140, 140), 1, 326), Vector3.new(math.clamp(p.X, -140, 140) - 1, 1, 326)) end
	local function calle(v: number): number
		return math.clamp(math.round(v / Ciudad.PASO - 0.5) + 0.5, -2.5, 2.5) * Ciudad.PASO
	end
	local x, z = calle(p.X), calle(p.Z)
	if math.abs(x - p.X) < math.abs(z - p.Z) then return CFrame.lookAt(Vector3.new(x, 1, p.Z), Vector3.new(x, 1, p.Z - 1)) end
	return CFrame.lookAt(Vector3.new(p.X, 1, z), Vector3.new(p.X - 1, 1, z))
end

function Vehiculos.crea(id: string, donde: CFrame, tuneo: any?): (Model, VehicleSeat)
	local c = Config.busca(id)
	local m = Instance.new("Model")
	m.Name = "Coche"
	local chasis = Instance.new("Part")
	chasis.Name = "Chasis"
	chasis.Transparency = 1
	chasis.CustomPhysicalProperties = PhysicalProperties.new(1, 0, 0, 100, 1)
	local piezas = {}
	local largo, ancho, base = Modelos.coche(id, c.color, function(cf, tam, color, material, forma, nombre)
		local p = Instance.new("Part")
		p.Name = nombre or "Pieza"
		p.Shape = forma or Enum.PartType.Block
		p.Size, p.Color, p.Material = tam, color, material
		p.Reflectance = Modelos.brillo(material)
		p.CFrame = donde * cf
		p.CanCollide, p.CanTouch, p.CanQuery, p.Massless = false, false, false, true
		table.insert(piezas, p)
		return p
	end, tuneo)
	-- El chasis flota 0,9 sobre el suelo para subir los bordillos sin engancharse
	chasis.Size = Vector3.new(ancho, 3, largo)
	chasis.CFrame = donde * CFrame.new(0, 2.6, 0)
	chasis.Parent = m
	m.PrimaryPart = chasis
	local function une(p: BasePart)
		local w = Instance.new("WeldConstraint")
		w.Part0, w.Part1 = chasis, p
		w.Parent = p
		p.Parent = m
	end
	for _, p in piezas do une(p) end
	local volante = Instance.new("VehicleSeat")
	volante.Name, volante.HeadsUpDisplay, volante.MaxSpeed, volante.Torque = "Volante", false, 0, 0
	local detras = Instance.new("Seat")
	detras.Name = "Asiento"
	for i, a in { volante :: any, detras } do
		a.Size, a.Transparency, a.CanCollide, a.Massless, a.Disabled = Vector3.new(2, 0.6, 2), 1, false, true, true
		a.CFrame = donde * CFrame.new(if i == 1 then -1.5 else 1.5, base - 0.6, 0)
		une(a)
	end
	local giro = Instance.new("Attachment")
	giro.Parent = chasis
	local recto = Instance.new("AlignOrientation")
	recto.Name, recto.Mode, recto.Attachment0 = "Recto", Enum.OrientationAlignmentMode.OneAttachment, giro
	recto.Responsiveness, recto.MaxTorque, recto.RigidityEnabled = 30, math.huge, false
	recto.CFrame = donde.Rotation
	recto.Parent = chasis
	-- Faros de verdad: cada jugador los enciende en su pantalla cuando oscurece
	local faro = Instance.new("SpotLight")
	faro.Name, faro.Face, faro.Angle, faro.Range, faro.Brightness, faro.Color, faro.Enabled = "Faro", Enum.NormalId.Front, 62, 60, 3, Color3.fromRGB(255, 244, 220), false
	faro:AddTag("Faro")
	faro.Parent = chasis
	m:SetAttribute("Velocidad", c.velocidad)
	m:SetAttribute("Coche", id)
	m:SetAttribute("Origen", donde)
	m:AddTag("Coche")
	return m, volante
end

function Vehiculos.sienta(s: any, asiento: any)
	local _, h = Sesion.raiz(s)
	if h and not asiento.Occupant and not Sesion.enCarcel(s) then asiento:Sit(h) end
end

function Vehiculos.llama(s: any, donde: CFrame?)
	local r = Sesion.raiz(s)
	local t = os.clock()
	if not r or not s.bando or Sesion.enCarcel(s) or s.quieto > t or s.freno > t or s.caja > t then return end
	if Sesion.enCoche(s) then return end
	local id = if s.bando == "policia" then s.d.cochePoli else s.d.coche
	if not id then return Sesion.nota(s, "Aún no tienes coche. Los hay en la tienda", "info") end
	if (s.recarga.coche or 0) > t then return Sesion.nota(s, "Tu coche está de camino. Espera unos segundos", "info") end
	-- Sin maletero no se puede soltar la furgoneta cargada para llevar de más
	if s.vehiculo and Sesion.cuenta(s) > Sesion.hueco(s) - Sesion.maletero(s) + Config.busca(id).maletero then return Sesion.nota(s, "Ese coche no puede con tanta carga", "mal") end
	s.recarga.coche = t + 12
	Vehiculos.quita(s)
	if s.montado then
		s.montado = false
		require(script.Parent.Aspecto).patin(s)
		Sesion.velocidad(s)
	end
	Vehiculos.saca(s, id, donde or Vehiculos.sitio(r.Position))
end

function Vehiculos.saca(s: any, id: string, donde: CFrame)
	local tuneo = {}
	for parte, x in s.d.tuneo do tuneo[parte] = Config.busca(x) end
	local m, volante = Vehiculos.crea(id, donde, tuneo)
	m:SetAttribute("Modelo", id)
	m:SetAttribute("Duenio", s.j.UserId)
	m.Parent = workspace
	s.vehiculo = m
	local pp = Instance.new("ProximityPrompt")
	pp.ActionText, pp.ObjectText, pp.MaxActivationDistance, pp.RequiresLineOfSight = "Subir", Config.busca(id).nombre, 12, false
	pp.Parent = m.PrimaryPart
	pp.Triggered:Connect(function(j)
		local o = Sesion.de(j)
		if o then Vehiculos.sienta(o, if o == s then volante else m:FindFirstChild("Asiento")) end
	end)
	volante:GetPropertyChangedSignal("Occupant"):Connect(function()
		if not m.Parent then return end
		local chasis = m.PrimaryPart :: BasePart
		if volante.Occupant then chasis:SetNetworkOwner(s.j) else chasis:SetNetworkOwnershipAuto() end
	end)
	Vehiculos.sienta(s, volante)
	s.sucio = true
end

-- Rehace el coche en el sitio con el aspecto nuevo.
function Vehiculos.repinta(s: any)
	local v = s.vehiculo
	if not v or not v.PrimaryPart then return end
	local donde = v.PrimaryPart.CFrame * CFrame.new(0, -2.6, 0)
	local id = v:GetAttribute("Modelo")
	Vehiculos.quita(s)
	Vehiculos.saca(s, id, donde)
end

-- Las redes y las canicas también frenan el coche.
function Vehiculos.paso(t: number)
	for _, s in Sesion.todas do
		if s.vehiculo then
			if not s.vehiculo.Parent then
				s.vehiculo, s.sucio = nil, true
			else
				local f = (s.freno > t and s.inmune < t) or s.averia > t or s.pinchado > t
				if s.vehiculo:GetAttribute("Derrape") ~= (s.pinchado > t) then s.vehiculo:SetAttribute("Derrape", s.pinchado > t) end
				if s.vehiculo:GetAttribute("Frenado") ~= f then s.vehiculo:SetAttribute("Frenado", f) end
			end
		end
	end
end
return Vehiculos
