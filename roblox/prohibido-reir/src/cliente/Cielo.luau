-- Hora del día, tiempo que hace y luces. Todo sale del reloj del servidor, así que cada jugador ve lo mismo.
local CollectionService = game:GetService("CollectionService")
local Lighting = game:GetService("Lighting")
local SoundService = game:GetService("SoundService")
local Ui = require(script.Parent.Ui)
local crea, rgb = Ui.crea, Color3.fromRGB

local Cielo = {}
local DIA = 16 * 60 -- segundos que dura un día completo
local TRAMO = 210 -- segundos que dura cada tiempo

-- Más rato de día que de noche: de 24 horas, la noche pasa al doble de velocidad
function Cielo.hora(t: number): number
	local f = (t % DIA) / DIA
	return if f < 0.7 then 6 + f / 0.7 * 14 else (20 + (f - 0.7) / 0.3 * 10) % 24
end
-- nubes, lluvia, niebla
local TIEMPOS = { { 0.45, 0, 0 }, { 0.55, 0, 0.1 }, { 0.75, 0, 0.25 }, { 0.92, 1, 0.45 }, { 0.6, 0, 1 }, { 0.5, 0, 0 }, { 0.85, 0.6, 0.3 } }
local function de(n: number) return TIEMPOS[(n * 5 + n * n * 3) % #TIEMPOS + 1] end
function Cielo.tiempo(t: number): (number, number, number)
	local n = math.floor(t / TRAMO)
	local k = math.clamp(((t % TRAMO) - (TRAMO - 25)) / 25, 0, 1)
	local a, b = de(n), de(n + 1)
	return a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, a[3] + (b[3] - a[3]) * k
end

local nubes = crea("Clouds", { Cover = 0.5, Density = 0.7, Color = rgb(250, 250, 252) }, workspace.Terrain)
local rayos = crea("SunRaysEffect", { Intensity = 0.06, Spread = 0.8 }, Lighting)
crea("DepthOfFieldEffect", { FarIntensity = 0.12, NearIntensity = 0, FocusDistance = 60, InFocusRadius = 140 }, Lighting)

-- Lluvia: cae sobre la cámara y se corta bajo techo
local caja = crea("Part", { Name = "Lluvia", Anchored = true, CanCollide = false, CanQuery = false, CanTouch = false, CastShadow = false, Transparency = 1, Size = Vector3.new(90, 1, 90) }, workspace.CurrentCamera)
local gotas = crea("ParticleEmitter", {
	Enabled = false, Texture = "rbxasset://textures/particles/sparkles_main.dds", Color = ColorSequence.new(rgb(196, 208, 224)), Transparency = NumberSequence.new(0.55), Size = NumberSequence.new(0.5),
	Squash = NumberSequence.new(3), Lifetime = NumberRange.new(0.75), Speed = NumberRange.new(75), EmissionDirection = Enum.NormalId.Bottom, SpreadAngle = Vector2.new(2, 2), Rate = 0, LightInfluence = 1, Orientation = Enum.ParticleOrientation.FacingCameraWorldUp,
}, caja)
local function ruido(id: string, tono: number): Sound
	local s = crea("Sound", { SoundId = "rbxasset://sounds/" .. id, Looped = true, PlaybackSpeed = tono, Volume = 0 }, SoundService)
	s:Play()
	return s
end
local viento, agua = ruido("action_falling.mp3", 0.55), ruido("action_falling.mp3", 1.9)

-- Suelos que brillan mojados
local mojables: { BasePart } = {}
local bombillas: { BasePart } = {}
for _, p in workspace:WaitForChild("Ciudad"):GetDescendants() do
	if p:IsA("BasePart") then
		if p.Material == Enum.Material.Asphalt then table.insert(mojables, p) elseif p.Name == "Bombilla" then table.insert(bombillas, p) end
	end
end
-- Unas pocas luces de verdad que saltan a las farolas más cercanas
local luces: { PointLight } = {}
for _ = 1, 14 do table.insert(luces, crea("PointLight", { Range = 34, Brightness = 1.5, Color = rgb(255, 214, 150), Shadows = false }, nil)) end

local lento, mojado = 1, 0
function Cielo.paso(dt: number, aire: any)
	local t = workspace:GetServerTimeNow()
	local hora = Cielo.hora(t)
	local nub, llueve, niebla = Cielo.tiempo(t)
	local cam = workspace.CurrentCamera.CFrame
	-- 0 de noche, 1 de día
	local luz = math.clamp((math.min(hora - 5.4, 20.6 - hora)) / 1.6, 0, 1)
	Lighting.ClockTime = hora
	caja.CFrame = CFrame.new(cam.Position + cam.LookVector * Vector3.new(18, 0, 18) + Vector3.new(0, 32, 0))
	aire.Density = 0.27 + niebla * 0.24
	aire.Haze = 1 + niebla * 2.4 + llueve
	aire.Glare = 0.2 * luz * (1 - nub)
	lento += dt
	if lento < 0.4 then return end
	mojado += (llueve - mojado) * 0.08
	lento = 0
	local dia, noche = rgb(196, 206, 220), rgb(48, 58, 84)
	aire.Color = noche:Lerp(dia, luz)
	aire.Decay = rgb(30, 36, 56):Lerp(rgb(132, 140, 156), luz)
	Lighting.Brightness = 0.6 + luz * (2.4 - nub * 1.1)
	Lighting.Ambient = rgb(38, 42, 56):Lerp(rgb(92, 96, 106), luz)
	Lighting.OutdoorAmbient = rgb(58, 66, 92):Lerp(rgb(124, 130, 142), luz)
	Lighting.ExposureCompensation = 0.25 * (1 - luz)
	nubes.Cover, nubes.Density = nub, 0.45 + nub * 0.4
	nubes.Color = rgb(60, 66, 84):Lerp(rgb(250, 250, 252):Lerp(rgb(150, 156, 168), llueve), luz)
	rayos.Intensity = 0.07 * luz * (1 - nub)
	local techo = workspace:Raycast(cam.Position, Vector3.new(0, 60, 0))
	gotas.Enabled = llueve > 0.05 and not techo
	gotas.Rate = 420 * llueve
	agua.Volume = llueve * (if techo then 0.12 else 0.3)
	viento.Volume = 0.05 + niebla * 0.04
	for _, p in mojables do p.Reflectance = mojado * 0.16 end
	table.sort(bombillas, function(a, b) return (a.Position - cam.Position).Magnitude < (b.Position - cam.Position).Magnitude end)
	for i, l in luces do
		l.Enabled = luz < 0.6
		l.Parent = bombillas[i]
	end
	for _, f in CollectionService:GetTagged("Faro") do (f :: SpotLight).Enabled = luz < 0.6 or llueve > 0.5 end
end
return Cielo
