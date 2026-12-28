-- Apuntar y disparar: ratón, dedo y mando. Solo se manda la dirección; el servidor decide el resto.
local Players = game:GetService("Players")
local UserInputService = game:GetService("UserInputService")
local Compartido = game:GetService("ReplicatedStorage").Compartido
local Config = require(Compartido.Config)
local Red = require(Compartido.Red)
local Ui = require(script.Parent.Ui)
local Hud = require(script.Parent.Hud)

local Disparo = {}
local yo = Players.LocalPlayer
local apretado, sig = false, 0
local tactil = UserInputService.TouchEnabled and not UserInputService.KeyboardEnabled
local raton = UserInputService.MouseEnabled and not tactil
local rayo = RaycastParams.new()
rayo.FilterType = Enum.RaycastFilterType.Exclude

-- Punto al que se apunta: el ratón, o el centro de la pantalla con dedo y mando.
local function punto(): Vector2
	local cam = workspace.CurrentCamera
	if raton and UserInputService.MouseBehavior ~= Enum.MouseBehavior.LockCenter then return UserInputService:GetMouseLocation() end
	return cam.ViewportSize / 2
end
function Disparo.direccion(origen: Vector3): Vector3
	local cam = workspace.CurrentCamera
	local p = punto()
	local r = cam:ViewportPointToRay(p.X, p.Y)
	rayo.FilterDescendantsInstances = { yo.Character :: any }
	local choca = workspace:Raycast(r.Origin, r.Direction * 500, rayo)
	local fin = if choca then choca.Position else r.Origin + r.Direction * 500
	local d = fin - origen
	-- Si lo apuntado queda detrás del personaje, vale la dirección de la cámara
	return if d.Magnitude > 3 and d:Dot(r.Direction) > 0 then d.Unit else r.Direction
end

local function tira()
	local e = Ui.estado
	local p = yo.Character
	local r = p and p:FindFirstChild("HumanoidRootPart") :: BasePart
	local h = p and p:FindFirstChildOfClass("Humanoid")
	if not e or not e.mano or not r or not h or h.Health <= 0 or e.preso > 0 then return end
	local t = os.clock()
	if t < sig then return end
	local a = Config.busca(e.arma)
	sig = t + (if e.mano == "arma" then a.cadencia else 0.35)
	local d = Disparo.direccion(r.Position + Vector3.new(0, 1.4, 0))
	local plano = d * Vector3.new(1, 0, 1)
	if not h.SeatPart and plano.Magnitude > 0.05 then r.CFrame = CFrame.lookAt(r.Position, r.Position + plano) end
	Red.Pide:FireServer("dispara", d)
	if e.mano ~= "arma" or not a.auto then apretado = false end
end
function Disparo.aprieta(si: boolean)
	apretado = si
	if si then tira() end
end
function Disparo.recarga()
	if Ui.estado and Ui.estado.mano == "arma" then Red.Pide:FireServer("recargar") end
end
Hud.mano = function(que) Red.Pide:FireServer("mano", que) end
function Disparo.siguiente()
	local e = Ui.estado
	if not e or not e.bando then return end
	-- Con mando se pasa de una cosa a otra; la última vuelta guarda todo
	local orden = if e.bando == "policia" then { "arma", "taser", "esposas" } else { "arma" }
	local i = (if e.mano then table.find(orden, e.mano) or 0 else 0) + 1
	Hud.mano(orden[i] or e.mano)
end

UserInputService.InputBegan:Connect(function(i, enMenu)
	if enMenu then return end
	local k = i.KeyCode
	if i.UserInputType == Enum.UserInputType.MouseButton1 or k == Enum.KeyCode.ButtonR2 then
		Disparo.aprieta(true)
	elseif k == Enum.KeyCode.One then
		Hud.mano("arma")
	elseif k == Enum.KeyCode.Two then
		Hud.mano("taser")
	elseif k == Enum.KeyCode.Three then
		Hud.mano("esposas")
	elseif k == Enum.KeyCode.X then
		Disparo.recarga()
	elseif k == Enum.KeyCode.ButtonL2 then
		Disparo.siguiente()
	end
end)
UserInputService.InputEnded:Connect(function(i)
	if i.UserInputType == Enum.UserInputType.MouseButton1 or i.KeyCode == Enum.KeyCode.ButtonR2 then apretado = false end
end)
if tactil then
	-- Botón de disparo a la izquierda del de saltar
	local b = Ui.crea("TextButton", { Text = "", AnchorPoint = Vector2.new(1, 1), Position = UDim2.new(1, -112, 1, -18), Size = UDim2.fromOffset(72, 72), BackgroundColor3 = Ui.C.coral, Visible = false }, Hud.gui)
	Ui.redondo(b, 36)
	Ui.borde(b, Ui.C.tinta, 3)
	Ui.texto(b, "Usar", 19, Ui.C.tinta, UDim2.new(), UDim2.fromScale(1, 1), { FontFace = Ui.TITULO, TextXAlignment = Enum.TextXAlignment.Center })
	b.InputBegan:Connect(function(i) if i.UserInputType == Enum.UserInputType.Touch then Disparo.aprieta(true) end end)
	b.InputEnded:Connect(function(i) if i.UserInputType == Enum.UserInputType.Touch then apretado = false end end)
	Ui.alCambiar(function(e) b.Visible = e.mano ~= nil end)
end

function Disparo.paso()
	local e = Ui.estado
	local hay = e ~= nil and e.mano ~= nil and e.bando ~= nil
	Hud.mira.Visible = hay
	if hay then
		local p = punto()
		-- El ratón cuenta desde arriba del todo; la interfaz, desde debajo de la barra de Roblox
		local arriba = game:GetService("GuiService"):GetGuiInset()
		Hud.mira.Position = UDim2.fromOffset(p.X - arriba.X, p.Y - arriba.Y)
		if apretado then tira() end
	else
		apretado = false
	end
end
return Disparo
