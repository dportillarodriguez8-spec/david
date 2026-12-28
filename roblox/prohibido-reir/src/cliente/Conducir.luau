-- Movimiento que decide el dueño del personaje: coche, impulsos, doble salto y burbujas.
local Players = game:GetService("Players")
local UserInputService = game:GetService("UserInputService")
local Compartido = game:GetService("ReplicatedStorage").Compartido
local Ciudad = require(Compartido.Ciudad)
local Ui = require(script.Parent.Ui)
local Mundo = require(script.Parent.Mundo)
local Config = require(Compartido.Config)

local Conducir = {}
local yo = Players.LocalPlayer
local vel, rumbo, coche = 0, 0, nil :: Model?
local saltos, burbujas, ultimaBurbuja = 0, 0, 0
local rayo = RaycastParams.new()
rayo.FilterType = Enum.RaycastFilterType.Exclude

local function piezas(): (BasePart?, Humanoid?)
	local p = yo.Character
	return p and p:FindFirstChild("HumanoidRootPart") :: BasePart, p and p:FindFirstChildOfClass("Humanoid")
end

-- Pasa de velocidad actual a la siguiente. Separado para poder probarlo.
function Conducir.acelera(v: number, gas: number, max: number, frenado: boolean, dt: number): number
	if frenado then max *= 0.3 end
	local meta = if gas >= 0 then gas * max else gas * max * 0.4
	local ritmo = if gas == 0 then 26 elseif meta * v < 0 then 95 else 34 + max * 0.35
	if frenado and math.abs(v) > max then ritmo = 120 end
	return if v < meta then math.min(meta, v + ritmo * dt) else math.max(meta, v - ritmo * dt)
end
function Conducir.gira(v: number, max: number, volante: number, dt: number): number
	local k = math.clamp(math.abs(v) / 14, 0, 1) * (1 - 0.45 * math.clamp(math.abs(v) / max, 0, 1))
	return -volante * k * 2.5 * dt * (if v < 0 then -1 else 1)
end

local function conduce(dt: number)
	local _, h = piezas()
	local asiento = h and h.SeatPart
	if not asiento or asiento.Name ~= "Volante" or not asiento.Parent then
		coche = nil
		return
	end
	local m = asiento.Parent :: Model
	local chasis = m.PrimaryPart
	local recto = chasis and chasis:FindFirstChild("Recto") :: AlignOrientation?
	if not chasis or not recto then return end
	if coche ~= m then
		coche, vel = m, 0
		rumbo = math.atan2(-chasis.CFrame.LookVector.X, -chasis.CFrame.LookVector.Z)
	end
	local max = m:GetAttribute("Velocidad") or 40
	local real = chasis.AssemblyLinearVelocity:Dot(chasis.CFrame.LookVector)
	-- Si ha chocado, se pierde la velocidad de verdad
	if math.abs(real) < math.abs(vel) * 0.55 then vel = real end
	local s = asiento :: VehicleSeat
	vel = Conducir.acelera(vel, s.ThrottleFloat, max, m:GetAttribute("Frenado") == true, dt)
	rumbo += Conducir.gira(vel, max, s.SteerFloat, dt)
	if m:GetAttribute("Derrape") then rumbo += math.sin(os.clock() * 6) * 0.9 * dt * math.clamp(math.abs(vel) / 12, 0, 1) end
	recto.CFrame = CFrame.Angles(0, rumbo, 0)
	local dir = CFrame.Angles(0, rumbo, 0).LookVector
	rayo.FilterDescendantsInstances = { m, yo.Character :: any }
	local suelo = workspace:Raycast(chasis.Position, Vector3.new(0, -9, 0), rayo)
	local vy = chasis.AssemblyLinearVelocity.Y
	if suelo then
		-- Flota a su altura para tragarse bordillos y baches
		vy = math.clamp((suelo.Position.Y + 2.6 - chasis.Position.Y) * 14, -40, 30)
	end
	chasis.AssemblyLinearVelocity = dir * vel + Vector3.new(0, vy, 0)
end

function Conducir.impulso(v: Vector3)
	local r, h = piezas()
	if not r or not h then return end
	if h.SeatPart then return end
	h:ChangeState(Enum.HumanoidStateType.Freefall)
	r.AssemblyLinearVelocity = v
end
function Conducir.vuela(t: number)
	burbujas = os.clock() + t
end

UserInputService.JumpRequest:Connect(function()
	local e = Ui.estado
	local r, h = piezas()
	local c = e and Config.busca(e.clase)
	if not c or not c.mods.dobleSalto or not r or not h or h.FloorMaterial ~= Enum.Material.Air then return end
	-- El salto se mantiene pulsado: solo cuenta uno nuevo, ya en el aire
	if saltos == 1 and os.clock() - ultimaBurbuja > 0.25 then
		saltos = 2
		r.AssemblyLinearVelocity = Vector3.new(r.AssemblyLinearVelocity.X, 58, r.AssemblyLinearVelocity.Z)
		Mundo.anillo(r.Position - Vector3.new(0, 3, 0), 5, c.color, 0.4)
	end
end)

function Conducir.paso(dt: number)
	conduce(dt)
	local r, h = piezas()
	if not r or not h then return end
	if h.FloorMaterial ~= Enum.Material.Air then
		saltos = 0
	elseif saltos == 0 then
		saltos, ultimaBurbuja = 1, os.clock()
	end
	if burbujas > os.clock() and not h.SeatPart then
		local v = r.AssemblyLinearVelocity
		r.AssemblyLinearVelocity = Vector3.new(v.X, math.min(v.Y + 160 * dt + 196 * dt, 24), v.Z)
		if math.random() < dt * 14 then Mundo.particulas(r.Position - Vector3.new(0, 3, 0), 10, 8, 1) end
	end
end
Conducir.techo = Ciudad.PASO
return Conducir
