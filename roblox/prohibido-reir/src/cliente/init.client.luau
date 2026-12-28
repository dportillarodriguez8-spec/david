-- Prohibido Reír: arranque del cliente.
local Players = game:GetService("Players")
local RunService = game:GetService("RunService")
local ContextActionService = game:GetService("ContextActionService")
local Compartido = game:GetService("ReplicatedStorage"):WaitForChild("Compartido")
if not game:IsLoaded() then game.Loaded:Wait() end

local Config = require(Compartido:WaitForChild("Config"))
local Red = require(Compartido:WaitForChild("Red"))
local Ui = require(script.Ui)
local Hud = require(script.Hud)
local Paneles = require(script.Paneles)
local Ruleta = require(script.Ruleta)
local Mundo = require(script.Mundo)
local Conducir = require(script.Conducir)
local Disparo = require(script.Disparo)
local Coches = require(script.Coches)
local yo = Players.LocalPlayer
local cam = workspace.CurrentCamera
local C = Ui.C

Hud.abre = function(que)
	if que == "robux" then Paneles.abre("tienda", "robux") else Paneles.alterna(que) end
end

-- Acciones: las mismas para tecla, mando y botón de pantalla
local function mira(): Vector3
	local d = cam.CFrame.LookVector * Vector3.new(1, 0, 1)
	return if d.Magnitude > 0.01 then d.Unit else Vector3.zAxis
end
for t, f in {
	F = function() Red.Pide:FireServer("habilidad", mira()) end,
	Q = function() Red.Pide:FireServer("herramienta", "Q", mira()) end,
	R = function() Red.Pide:FireServer("herramienta", "R", mira()) end,
	T = function() Red.Pide:FireServer("herramienta", "T", mira()) end,
	G = function() Red.Pide:FireServer("herramienta", "G", mira()) end,
	H = function() Red.Pide:FireServer("herramienta", "H", mira()) end,
	Y = function() Red.Pide:FireServer("herramienta", "Y", mira()) end,
	B = function() Red.Pide:FireServer("conducir") end,
	V = function() Red.Pide:FireServer("montar") end,
} do Hud.acciones[t] = f end
local MANDO = { F = Enum.KeyCode.ButtonB, Q = Enum.KeyCode.ButtonL1, R = Enum.KeyCode.ButtonR1, B = Enum.KeyCode.DPadUp, V = Enum.KeyCode.DPadRight, T = Enum.KeyCode.DPadLeft, G = Enum.KeyCode.DPadDown, Y = Enum.KeyCode.ButtonY, H = Enum.KeyCode.ButtonR3 }
for t, f in Hud.acciones do
	ContextActionService:BindAction("Accion" .. t, function(_, estado)
		if estado ~= Enum.UserInputState.Begin or not Ui.estado or not Ui.estado.bando then return Enum.ContextActionResult.Pass end
		f()
		return Enum.ContextActionResult.Sink
	end, false, (Enum.KeyCode :: any)[t], MANDO[t])
end

-- Guía en el suelo hacia el objetivo
local guia = Ui.crea("Beam", { Width0 = 1.4, Width1 = 1.4, FaceCamera = true, Color = ColorSequence.new(C.oro), Transparency = NumberSequence.new(0.35, 0.75), LightInfluence = 0, Segments = 1, Enabled = false }, workspace.Terrain)
local g0 = Ui.crea("Attachment", {}, workspace.Terrain)
local g1 = Ui.crea("Attachment", {}, workspace.Terrain)
guia.Attachment0, guia.Attachment1 = g0, g1

-- Avisos del servidor
local enRuleta = false
local pendiente: { () -> () } = {}
local function luego(f: () -> ())
	if enRuleta then table.insert(pendiente, f) else f() end
end
local AVISOS: { [string]: (...any) -> any } = {
	estado = Ui.llega,
	nota = Hud.nota,
	recarga = Hud.recarga,
	abre = function(que, arg) Paneles.abre(que, arg) end,
	elige = function() luego(function() Paneles.abre("bando") end) end,
	ruleta = function(id, motivo)
		enRuleta = true
		Paneles.cierra()
		task.spawn(Ruleta.gira, id, motivo, function()
			enRuleta = false
			if motivo == "primera" then Paneles.abre("bando") end
			for _, f in pendiente do task.spawn(f) end
			table.clear(pendiente)
		end)
	end,
	diario = function(dia, monedas, fichas)
		luego(function()
			-- Se enseña cuando ya ha elegido bando, para no tapar esa pantalla
			while not (Ui.estado and Ui.estado.bando) do task.wait(0.3) end
			task.wait(1.2)
			Paneles.abre("diario", dia)
		end)
		return monedas, fichas
	end,
	nivel = function(n)
		Hud.nota(`Has subido al nivel {n}. Te llevas una ficha`, "bien")
		for _, m in Config.Mercancia do
			if m.nivel == n then Hud.nota("Nueva mercancía: " .. m.nombre, "bien") end
		end
	end,
	comprado = function(id, n) Hud.nota(`{n} de {string.lower(Config.busca(id).nombre)} al saco`) end,
	mejorado = function() Ui.suena("electronicpingshort.wav", 1.5, 0.4) end,
	cobrada = function() Hud.nota(`Misión cobrada: {Config.PremioMision.monedas} monedas y una ficha`, "bien") end,
	guardado = function(n) Hud.nota(`A salvo: {Config.num(n)} monedas`, "bien") end,
	detenido = function(quien, botin)
		Hud.nota((if quien then `Te ha detenido {quien}` else "Te han detenido") .. (if botin > 0 then `. Has perdido {Config.num(botin)}` else ""), "mal")
	end,
	arresto = function(quien, premio) Hud.nota(`Has detenido a {quien}: +{Config.num(premio)}`, "bien") end,
	frontera = function(bien) Hud.nota(if bien then "Ha colado. Tu barrera está subiendo: pasa rápido" else "Esos papeles son de cartón. ¡Corre!", if bien then "bien" else "mal") end,
	fiesta = function() Hud.nota("¡La ciudad entera ha recuperado el color!", "bien") end,
	acierto = Hud.acierto,
	herido = Hud.herido,
	impulso = Conducir.impulso,
	burbujas = Conducir.vuela,
	marca = function(j, t) Mundo.marca(j, t, C.coral) end,
	paloma = function(l, t)
		for _, j in l do Mundo.marca(j, t, C.oro) end
		Hud.nota(if #l > 0 then `La paloma ve a {#l}` else "La paloma no ve a nadie")
	end,
	tarta = function()
		local g = Ui.pantalla("Tarta", 15)
		for _ = 1, 9 do
			local t = math.random(160, 420)
			local f = Ui.marco(g, UDim2.fromScale(math.random() - 0.1, math.random() - 0.15), UDim2.fromOffset(t, t), if math.random() < 0.5 then Color3.fromRGB(255, 244, 226) else Color3.fromRGB(255, 160, 184), t / 2)
			Ui.anima(f, 2.6, { Position = f.Position + UDim2.fromScale(0, 0.5), BackgroundTransparency = 1 }, Enum.EasingStyle.Quad, Enum.EasingDirection.In)
		end
		task.delay(2.7, function() g:Destroy() end)
	end,
}
for k, f in Mundo.efectos do AVISOS[k] = f end
Red.Aviso.OnClientEvent:Connect(function(que, ...)
	local f = AVISOS[que]
	if f then f(...) end
end)

-- La mochila de Roblox no se usa, y el chat baja a la esquina para no tapar el dinero
task.spawn(function()
	for _ = 1, 10 do
		if pcall(function() game:GetService("StarterGui"):SetCoreGuiEnabled(Enum.CoreGuiType.Backpack, false) end) then break end
		task.wait(1)
	end
end)
local chat = game:GetService("TextChatService"):FindFirstChildOfClass("ChatWindowConfiguration")
if chat then chat.VerticalAlignment, chat.HeightScale = Enum.VerticalAlignment.Bottom, 0.7 end

Mundo.empieza()
Coches.empieza()
RunService.RenderStepped:Connect(function(dt)
	Hud.paso()
	Disparo.paso()
	Coches.paso(dt)
	Mundo.paso(dt)
	local p = yo.Character
	local r = p and p:FindFirstChild("HumanoidRootPart")
	if r then
		guia.Enabled = Hud.meta ~= nil
		if Hud.meta then
			local a = r.Position - Vector3.new(0, 2.4, 0)
			local d = Hud.meta - a
			g0.WorldPosition = a + d.Unit * 4
			g1.WorldPosition = a + d.Unit * math.min(26, d.Magnitude)
		end
	else
		-- Hasta que elige bando, la cámara da vueltas sobre la plaza
		guia.Enabled = false
		cam.CameraType = Enum.CameraType.Scriptable
		local t = os.clock() * 0.06
		cam.CFrame = CFrame.lookAt(Vector3.new(math.cos(t) * 190, 105, math.sin(t) * 190), Vector3.new(0, 12, 0))
	end
end)
RunService.Heartbeat:Connect(Conducir.paso)
yo.CharacterAdded:Connect(function(p)
	cam.CameraType = Enum.CameraType.Custom
	cam.CameraSubject = p:WaitForChild("Humanoid") :: Humanoid
end)
Red.Pide:FireServer("listo")
