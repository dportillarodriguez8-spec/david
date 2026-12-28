-- Piezas de interfaz: paneles claros y sobrios, línea fina, y color solo donde importa.
local TweenService = game:GetService("TweenService")
local Compartido = game:GetService("ReplicatedStorage").Compartido
local Config = require(Compartido.Config)
local Sombreros = require(Compartido.Sombreros)

local Ui = {}
local rgb = Color3.fromRGB
Ui.C = {
	tinta = rgb(18, 21, 28), papel = rgb(244, 246, 248), papel2 = rgb(222, 226, 232), gris = rgb(88, 96, 110), blanco = rgb(255, 255, 255),
	coral = rgb(236, 92, 92), verde = rgb(52, 178, 124), oro = rgb(232, 184, 76), azul = rgb(74, 136, 236), noche = rgb(18, 21, 28),
}
local C = Ui.C
Ui.TITULO = Font.new("rbxasset://fonts/families/BuilderSans.json", Enum.FontWeight.ExtraBold)
Ui.TEXTO = Font.new("rbxasset://fonts/families/BuilderSans.json", Enum.FontWeight.Medium)
Ui.FUERTE = Font.new("rbxasset://fonts/families/BuilderSans.json", Enum.FontWeight.Bold)

function Ui.crea(clase: string, props: { [string]: any }, padre: Instance?): any
	local x = Instance.new(clase)
	if x:IsA("GuiObject") then x.BorderSizePixel = 0 end
	if x:IsA("GuiButton") then x.AutoButtonColor = false end
	for k, v in props :: any do (x :: any)[k] = v end
	x.Parent = padre
	return x
end
local crea = Ui.crea
function Ui.redondo(x: Instance, r: number)
	crea("UICorner", { CornerRadius = UDim.new(0, if r >= 16 then r else r * 0.6) }, x)
end
function Ui.borde(x: Instance, color: Color3, g: number)
	return crea("UIStroke", { Color = color, Thickness = math.max(1, g * 0.4), Transparency = 0.35, ApplyStrokeMode = Enum.ApplyStrokeMode.Border }, x)
end
function Ui.margen(x: Instance, h: number, v: number)
	crea("UIPadding", { PaddingLeft = UDim.new(0, h), PaddingRight = UDim.new(0, h), PaddingTop = UDim.new(0, v), PaddingBottom = UDim.new(0, v) }, x)
end
function Ui.lista(x: Instance, dir: Enum.FillDirection, sep: number, h: Enum.HorizontalAlignment?, v: Enum.VerticalAlignment?)
	return crea("UIListLayout", { FillDirection = dir, Padding = UDim.new(0, sep), SortOrder = Enum.SortOrder.LayoutOrder, HorizontalAlignment = h or Enum.HorizontalAlignment.Left, VerticalAlignment = v or Enum.VerticalAlignment.Top }, x)
end
function Ui.marco(padre: Instance?, pos: UDim2, tam: UDim2, color: Color3?, r: number?): Frame
	local f = crea("Frame", { Position = pos, Size = tam, BackgroundColor3 = color or C.papel, BackgroundTransparency = if color then 0 else 1 }, padre)
	if r then Ui.redondo(f, r) end
	return f
end
function Ui.texto(padre: Instance?, t: string, tam: number, color: Color3, pos: UDim2, size: UDim2, extra: { [string]: any }?): TextLabel
	local x = crea("TextLabel", { Text = t, TextSize = tam, TextColor3 = color, Position = pos, Size = size, BackgroundTransparency = 1, FontFace = Ui.TEXTO, TextXAlignment = Enum.TextXAlignment.Left, TextYAlignment = Enum.TextYAlignment.Center, TextWrapped = true }, padre)
	for k, v in (extra or {}) :: any do (x :: any)[k] = v end
	return x
end

function Ui.suena(id: string, tono: number?, vol: number?)
	local s = crea("Sound", { SoundId = "rbxasset://sounds/" .. id, PlaybackSpeed = tono or 1, Volume = vol or 0.5 }, game:GetService("SoundService"))
	s:Play()
	game:GetService("Debris"):AddItem(s, 4)
end
function Ui.anima(x: Instance, t: number, props: { [string]: any }, estilo: Enum.EasingStyle?, dir: Enum.EasingDirection?): Tween
	local tw = TweenService:Create(x, TweenInfo.new(t, estilo or Enum.EasingStyle.Quint, dir or Enum.EasingDirection.Out), props)
	tw:Play()
	return tw
end

-- Botón con canto: baja al pulsarlo. Funciona igual con ratón, dedo y mando.
function Ui.boton(padre: Instance?, t: string, color: Color3, pos: UDim2, tam: UDim2, f: () -> (), tamTexto: number?): any
	local b = crea("TextButton", { Text = "", Position = pos, Size = tam, BackgroundColor3 = color:Lerp(C.tinta, 0.35) }, padre)
	Ui.redondo(b, 10)
	local cara = Ui.marco(b, UDim2.new(), UDim2.new(1, 0, 1, -4), color, 10)
	local claro = color.R * 0.3 + color.G * 0.59 + color.B * 0.11 > 0.6
	local txt = Ui.texto(cara, t, tamTexto or 20, if claro then C.tinta else C.blanco, UDim2.fromOffset(6, 0), UDim2.new(1, -12, 1, 0), { FontFace = Ui.FUERTE, TextXAlignment = Enum.TextXAlignment.Center, Name = "Texto" })
	b.MouseEnter:Connect(function() if b.Active then cara.BackgroundColor3 = b:GetAttribute("Color"):Lerp(C.blanco, 0.14) end end)
	b.MouseLeave:Connect(function()
		cara.BackgroundColor3 = b:GetAttribute("Color")
		cara.Position = UDim2.new()
	end)
	b.MouseButton1Down:Connect(function() cara.Position = UDim2.fromOffset(0, 3) end)
	b.MouseButton1Up:Connect(function() cara.Position = UDim2.new() end)
	b:SetAttribute("Color", color)
	b.Activated:Connect(function()
		if not b:GetAttribute("Apagado") then
			Ui.suena("clickfast.wav", 1.1, 0.35)
			f()
		end
	end)
	return b
end
function Ui.pinta(b: any, t: string, color: Color3, apagado: boolean?)
	local cara = b:FindFirstChildOfClass("Frame")
	if apagado then color = C.papel2 end
	b:SetAttribute("Color", color)
	b:SetAttribute("Apagado", apagado or false)
	b.BackgroundColor3 = color:Lerp(C.tinta, 0.35)
	cara.BackgroundColor3 = color
	cara.Texto.Text = t
	cara.Texto.TextColor3 = if apagado then C.gris elseif color.R * 0.3 + color.G * 0.59 + color.B * 0.11 > 0.6 then C.tinta else C.blanco
end

-- Retrato de una clase: cabeza con su accesorio, en 3D.
function Ui.retrato(padre: Instance?, id: string, pos: UDim2, tam: UDim2, oculta: boolean?): any
	local v = crea("ViewportFrame", { Position = pos, Size = tam, BackgroundTransparency = 1, Ambient = rgb(170, 170, 185), LightColor = rgb(255, 246, 230), LightDirection = Vector3.new(0.5, -0.8, 1) }, padre)
	v:SetAttribute("Clase", id)
	local cam = crea("Camera", { FieldOfView = 34, CFrame = CFrame.lookAt(Vector3.new(-1.7, 1.2, -6.4), Vector3.new(0, 0.42, 0)) }, v)
	v.CurrentCamera = cam
	local poli = id:sub(1, 7) == "policia"
	local c = if poli then { color = if id == "policia2" then rgb(30, 110, 104) else rgb(52, 74, 140) } else Config.busca(id)
	local function pon(cf: CFrame, t: Vector3, color: Color3, forma: Enum.PartType?, material: Enum.Material?)
		return crea("Part", { Anchored = true, CFrame = cf, Size = t, Color = if oculta then rgb(58, 60, 78) else color, Shape = forma or Enum.PartType.Block, Material = material or Enum.Material.SmoothPlastic }, v)
	end
	pon(CFrame.new(), Vector3.new(1.2, 1.2, 1.2), rgb(250, 214, 172), Enum.PartType.Ball)
	pon(CFrame.new(0, -1.25, 0), Vector3.new(1.9, 1.3, 1), c.color)
	if id ~= "sombra" and id ~= "acrobata" then
		for _, x in { -0.2, 0.2 } do pon(CFrame.new(x, 0.06, -0.57), Vector3.new(0.13, 0.2, 0.08), rgb(30, 30, 44)) end
	end
	if poli then
		-- Gorra de plato, placa y bigote
		pon(CFrame.new(0, 0.52, 0) * CFrame.Angles(0, 0, math.pi / 2), Vector3.new(0.3, 1.24, 1.24), c.color, Enum.PartType.Cylinder)
		pon(CFrame.new(0, 0.74, 0) * CFrame.Angles(0, 0, math.pi / 2), Vector3.new(0.22, 1.6, 1.6), c.color, Enum.PartType.Cylinder)
		pon(CFrame.new(0, 0.4, -0.66), Vector3.new(1, 0.09, 0.45), rgb(28, 30, 44))
		pon(CFrame.new(0, 0.6, -0.64), Vector3.new(0.26, 0.26, 0.08), rgb(255, 205, 80))
		pon(CFrame.new(0, -0.22, -0.58), Vector3.new(0.6, 0.14, 0.12), rgb(74, 56, 48))
		pon(CFrame.new(-0.5, -1, -0.54), Vector3.new(0.3, 0.34, 0.08), rgb(255, 205, 80))
	else
		Sombreros.pon(id, c.color, pon)
	end
	return v
end

-- Un coche o un arma en 3D. "pinta" recibe pon() y crea las piezas.
function Ui.modelo(padre: Instance?, pos: UDim2, tam: UDim2, ojo: Vector3, mira: Vector3, pinta: (any) -> ()): any
	local v = crea("ViewportFrame", { Position = pos, Size = tam, BackgroundTransparency = 1, Ambient = rgb(170, 170, 185), LightColor = rgb(255, 246, 230), LightDirection = Vector3.new(0.5, -0.8, 1) }, padre)
	v.CurrentCamera = crea("Camera", { FieldOfView = 32, CFrame = CFrame.lookAt(ojo, mira) }, v)
	pinta(function(cf: CFrame, t: Vector3, color: Color3, material: Enum.Material?, forma: Enum.PartType?, nombre: string?)
		return crea("Part", { Name = nombre or "Pieza", Anchored = true, CFrame = cf, Size = t, Color = color, Shape = forma or Enum.PartType.Block, Material = material or Enum.Material.SmoothPlastic }, v)
	end)
	return v
end

-- Estado del jugador y avisos entre módulos
Ui.estado = nil :: any
local oyentes: { (any) -> () } = {}
function Ui.alCambiar(f: (any) -> ())
	table.insert(oyentes, f)
	if Ui.estado then f(Ui.estado) end
end
function Ui.llega(e: any)
	Ui.estado = e
	for _, f in oyentes do f(e) end
end

local jugador = game:GetService("Players").LocalPlayer
function Ui.pantalla(nombre: string, orden: number): any
	local g = crea("ScreenGui", { Name = nombre, ResetOnSpawn = false, DisplayOrder = orden, ZIndexBehavior = Enum.ZIndexBehavior.Sibling }, jugador:WaitForChild("PlayerGui"))
	return g
end
-- Escala de la interfaz según la pantalla: el diseño mide "ancho" x "alto".
function Ui.escala(padre: Instance, ancho: number, alto: number, min: number, max: number): UIScale
	local e = crea("UIScale", {}, padre)
	local cam = workspace.CurrentCamera
	local function mide()
		local v = cam.ViewportSize
		e.Scale = math.clamp(math.min(v.X / ancho, (v.Y - 58) / alto), min, max)
	end
	cam:GetPropertyChangedSignal("ViewportSize"):Connect(mide)
	mide()
	return e
end
return Ui
