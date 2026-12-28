-- Pantalla de juego: dinero, alerta, objetivo, mochila y habilidades.
local UserInputService = game:GetService("UserInputService")
local Players = game:GetService("Players")
local Compartido = game:GetService("ReplicatedStorage").Compartido
local Config = require(Compartido.Config)
local Ciudad = require(Compartido.Ciudad)
local Ui = require(script.Parent.Ui)
local C = Ui.C
local crea, marco, texto = Ui.crea, Ui.marco, Ui.texto
local CENTRO = Enum.TextXAlignment.Center

local Hud = {}
Hud.acciones = {} :: { [string]: () -> () }
Hud.abre = function(_: string) end
Hud.meta = nil :: Vector3?

local gui = Ui.pantalla("Hud", 1)
Hud.gui = gui
local lienzo = marco(gui, UDim2.new(), UDim2.fromScale(1, 1))
local tactil = UserInputService.TouchEnabled and not UserInputService.KeyboardEnabled
local ESC = 0.62
local cajas: { any } = {}
-- Cada grupo se ancla a su borde y lleva su propia escala
local function grupo(ancla: Vector2, pos: UDim2, tam: UDim2): Frame
	local f = marco(lienzo, pos, tam)
	f.AnchorPoint = ancla
	Ui.escala(f, 1180, 660, ESC, 1.3)
	table.insert(cajas, f)
	return f
end

-- Arriba a la izquierda: dinero y nivel
local iz = grupo(Vector2.zero, UDim2.fromOffset(14, 12), UDim2.fromOffset(250, 170))
local function pastilla(y: number, h: number, fondo: Color3): any
	local f = marco(iz, UDim2.fromOffset(0, y), UDim2.fromOffset(220, h), fondo, h / 2)
	return f
end
local dinero = pastilla(0, 46, C.tinta)
local moneda = marco(dinero, UDim2.fromOffset(7, 7), UDim2.fromOffset(32, 32), C.oro, 16)
Ui.borde(moneda, Color3.fromRGB(196, 136, 20), 3)
local tDinero = texto(dinero, "0", 26, C.blanco, UDim2.fromOffset(50, 0), UDim2.new(1, -60, 1, 0), { FontFace = Ui.TITULO })
local enMano = pastilla(52, 36, C.coral)
local tMano = texto(enMano, "", 18, C.tinta, UDim2.fromOffset(16, 0), UDim2.new(1, -24, 1, 0), { FontFace = Ui.FUERTE })
local nivel = pastilla(94, 34, C.papel)
local barraNivel = marco(nivel, UDim2.new(), UDim2.fromScale(0.3, 1), Color3.fromRGB(120, 206, 232), 17)
local tNivel = texto(nivel, "Nivel 1", 17, C.tinta, UDim2.fromOffset(16, 0), UDim2.new(1, -24, 1, 0), { FontFace = Ui.FUERTE })

-- Menú a la izquierda
local menu = grupo(Vector2.new(0, 0.5), UDim2.new(0, 14, 0.5, if tactil then -6 else 46), UDim2.fromOffset(150, 204))
Ui.lista(menu, Enum.FillDirection.Vertical, 8)
local avisoMision: any
for i, m in { { "Tienda", "tienda", C.coral }, { "Clases", "clases", Color3.fromRGB(150, 95, 240) }, { "Misiones", "misiones", Color3.fromRGB(24, 158, 104) }, { "Bando", "bando", C.azul } } do
	local b = Ui.boton(menu, m[1] :: string, m[3] :: Color3, UDim2.new(), UDim2.fromOffset(138, 45), function() Hud.abre(m[2] :: string) end, 19)
	b.LayoutOrder = i
	if m[2] == "misiones" then
		avisoMision = marco(b, UDim2.new(1, -13, 0, -5), UDim2.fromOffset(20, 20), C.oro, 10)
		avisoMision.Visible = false
	end
end

-- Arriba en el centro: alerta y objetivo
local ce = grupo(Vector2.new(0.5, 0), UDim2.new(0.5, 0, 0, 12), UDim2.fromOffset(470, 150))
local alerta = marco(ce, UDim2.fromOffset(95, 0), UDim2.fromOffset(280, 46), C.tinta, 23)
local tAlerta = texto(alerta, "Nadie te busca", 17, C.blanco, UDim2.fromOffset(18, 0), UDim2.fromOffset(128, 46), { FontFace = Ui.FUERTE })
local luces = {}
for k = 1, 5 do luces[k] = marco(alerta, UDim2.fromOffset(134 + (k - 1) * 26, 13), UDim2.fromOffset(20, 20), Color3.fromRGB(70, 74, 96), 10) end
local obj = marco(ce, UDim2.fromOffset(25, 54), UDim2.fromOffset(420, 38), C.papel, 19)
local tObj = texto(obj, "", 18, C.tinta, UDim2.fromOffset(14, 0), UDim2.new(1, -28, 1, 0), { TextXAlignment = CENTRO })
local captura = marco(ce, UDim2.fromOffset(75, 102), UDim2.fromOffset(320, 34), C.tinta, 17)
local barraCaptura = marco(captura, UDim2.new(), UDim2.fromScale(0, 1), C.coral, 17)
local tCaptura = texto(captura, "Te están deteniendo: corre", 17, C.blanco, UDim2.new(), UDim2.fromScale(1, 1), { TextXAlignment = CENTRO, FontFace = Ui.FUERTE })
captura.Visible = false

-- Avisos
local av = grupo(Vector2.new(1, 0), UDim2.new(1, -14, 0, if tactil then 60 else 12), UDim2.fromOffset(300, 300))
Ui.lista(av, Enum.FillDirection.Vertical, 8, Enum.HorizontalAlignment.Right)
local orden = 0
function Hud.nota(t: string, tono: string?)
	orden += 1
	local col = if tono == "bien" then Color3.fromRGB(110, 214, 160) elseif tono == "mal" then C.coral else C.papel
	local f = crea("Frame", { Size = UDim2.fromOffset(290, 0), AutomaticSize = Enum.AutomaticSize.Y, BackgroundColor3 = col, LayoutOrder = orden }, av)
	Ui.redondo(f, 12)
	Ui.margen(f, 14, 10)
	texto(f, t, 18, C.tinta, UDim2.new(), UDim2.new(1, 0, 0, 0), { AutomaticSize = Enum.AutomaticSize.Y })
	local hijos = {}
	for _, x in av:GetChildren() do
		if x:IsA("Frame") then table.insert(hijos, x) end
	end
	if #hijos > 4 then
		table.sort(hijos, function(a, b) return a.LayoutOrder < b.LayoutOrder end)
		hijos[1]:Destroy()
	end
	Ui.suena("electronicpingshort.wav", if tono == "mal" then 0.7 elseif tono == "bien" then 1.4 else 1, 0.25)
	task.delay(5, function() f:Destroy() end)
end

-- Abajo: mochila y habilidades
local ab = grupo(Vector2.new(0.5, 1), UDim2.new(0.5, 0, 1, -12), UDim2.fromOffset(640, 150))
local mochila = marco(ab, UDim2.fromOffset(120, 0), UDim2.fromOffset(400, 40), C.papel, 20)
Ui.lista(mochila, Enum.FillDirection.Horizontal, 10, Enum.HorizontalAlignment.Center, Enum.VerticalAlignment.Center)
local tMochila = texto(mochila, "", 18, C.tinta, UDim2.new(), UDim2.fromOffset(124, 40), { FontFace = Ui.FUERTE, TextXAlignment = CENTRO })
local bolas: { [string]: any } = {}
for i, m in Config.Mercancia do
	local f = marco(mochila, UDim2.new(), UDim2.fromOffset(34, 30), m.color, 15)
	f.LayoutOrder = i
	texto(f, "0", 17, C.tinta, UDim2.new(), UDim2.fromScale(1, 1), { FontFace = Ui.FUERTE, TextXAlignment = CENTRO, Name = "N" })
	bolas[m.id] = f
end
local fila = marco(ab, UDim2.fromOffset(0, 50), UDim2.fromOffset(640, 96))
Ui.lista(fila, Enum.FillDirection.Horizontal, 10, Enum.HorizontalAlignment.Center, Enum.VerticalAlignment.Bottom)

type Tecla = { boton: any, tapa: any, cuenta: any, nombre: any, hasta: number, total: number }
local teclas: { [string]: Tecla } = {}
local function tecla(id: string, orden_: number, grande: boolean): Tecla
	local t = if grande then 90 else 74
	local b = crea("TextButton", { Text = "", Size = UDim2.fromOffset(t, t), BackgroundColor3 = C.tinta, LayoutOrder = orden_, ClipsDescendants = true }, fila)
	Ui.redondo(b, 18)
	local nombre = texto(b, "", 15, C.blanco, UDim2.new(0, 5, 0, if tactil then 5 else t * 0.36), UDim2.new(1, -10, 1, if tactil then -10 else -t * 0.36 - 5), { TextXAlignment = CENTRO, FontFace = Ui.FUERTE, LineHeight = 0.9 })
	if not tactil then
		local k = marco(b, UDim2.new(0.5, -13, 0, 7), UDim2.fromOffset(26, 24), C.papel, 6)
		texto(k, id, 17, C.tinta, UDim2.new(), UDim2.fromScale(1, 1), { TextXAlignment = CENTRO, FontFace = Ui.FUERTE })
	end
	local tapa = marco(b, UDim2.fromScale(0, 1), UDim2.fromScale(1, 0), C.noche)
	tapa.AnchorPoint = Vector2.new(0, 1)
	tapa.BackgroundTransparency = 0.25
	local cuenta = texto(b, "", 28, C.blanco, UDim2.new(), UDim2.fromScale(1, 1), { TextXAlignment = CENTRO, FontFace = Ui.TITULO })
	b.Activated:Connect(function()
		local f = Hud.acciones[id]
		if f then f() end
	end)
	local x = { boton = b, tapa = tapa, cuenta = cuenta, nombre = nombre, hasta = 0, total = 1 }
	teclas[id] = x
	return x
end
tecla("Q", 1, false)
tecla("F", 2, true)
tecla("R", 3, false)
for i, x in Config.Exclusivas do tecla(x.tecla, 3 + i, false) end
tecla("B", 8, false)
tecla("V", 9, false)
teclas.B.nombre.Text = "Coche"
teclas.V.nombre.Text = "Patín"
teclas.B.boton.BackgroundColor3 = Color3.fromRGB(66, 70, 92)
teclas.V.boton.BackgroundColor3 = Color3.fromRGB(66, 70, 92)
function Hud.recarga(id: string, t: number)
	local x = teclas[id]
	if x then x.hasta, x.total = os.clock() + t, math.max(t, 0.1) end
end

-- Fiesta
local ft = grupo(Vector2.new(0.5, 0), UDim2.new(0.5, 0, 0, 165), UDim2.fromOffset(560, 60))
local tFiesta = texto(ft, "", 32, C.oro, UDim2.new(), UDim2.fromScale(1, 1), { TextXAlignment = CENTRO, FontFace = Ui.TITULO })
crea("UIStroke", { Color = C.tinta, Thickness = 4 }, tFiesta)

local function objetivo(e: any): (string, Vector3?)
	local p = Players.LocalPlayer.Character
	local r = p and p:FindFirstChild("HumanoidRootPart")
	local pos = r and r.Position or Vector3.zero
	if e.preso > 0 then return `En el calabozo. Sales en {math.ceil(e.preso)} s`, nil end
	if e.bando == "policia" then return "Acércate a quien lleve saco y aguanta a su lado", nil end
	local n = 0
	for _, c in e.carga do n += c end
	local function cerca(l: { Vector3 }): Vector3
		local m = l[1]
		for _, x in l do
			if (x - pos).Magnitude < (m - pos).Magnitude then m = x end
		end
		return m
	end
	if e.enMano > 0 and (n == 0 or e.alerta >= 2) then
		return "Guarda el dinero en una guarida", cerca(Ciudad.GUARIDAS)
	elseif n > 0 then
		-- El comprador que mejor paga lo que llevas; a igualdad, el más cercano
		local mejor, nota = 1, -math.huge
		for b = 1, #Ciudad.BARRIOS do
			local v = if e.carga[workspace:GetAttribute("Pide" .. b)] then 220 else 0
			v -= (Ciudad.comprador(b) - pos).Magnitude
			if v > nota then mejor, nota = b, v end
		end
		return "Vende en " .. Ciudad.BARRIOS[mejor].nombre, Ciudad.comprador(mejor)
	end
	return "Compra mercancía en el almacén", Ciudad.ALMACEN
end

Ui.alCambiar(function(e)
	gui.Enabled = e.bando ~= nil
	tDinero.Text = Config.num(e.monedas)
	enMano.Visible = e.enMano > 0
	tMano.Text = "En mano: " .. Config.num(e.enMano)
	barraNivel.Size = UDim2.fromScale(math.clamp(e.xp / Config.xpNivel(e.nivel), 0.08, 1), 1)
	tNivel.Text = `Nivel {e.nivel}   ·   {e.fichas} {if e.fichas == 1 then "ficha" else "fichas"}`
	local contra = e.bando == "contrabando"
	alerta.Visible, mochila.Visible = contra, contra
	obj.Position = UDim2.fromOffset(25, if contra then 54 else 0)
	for k = 1, 5 do luces[k].BackgroundColor3 = if e.alerta >= k - 0.01 then C.coral elseif e.alerta > k - 1 then Color3.fromRGB(150, 84, 98) else Color3.fromRGB(70, 74, 96) end
	tAlerta.Text = if e.visto then "Te están viendo" elseif e.marcado then "Te han marcado" elseif e.alerta >= 1 then "Te buscan" else "Nadie te busca"
	local n = 0
	for id, f in bolas do
		local c = e.carga[id] or 0
		n += c
		f.Visible = c > 0
		f.N.Text = c
	end
	tMochila.Text = `Mochila {n}/{e.hueco}`
	captura.Visible = e.captura > 0
	barraCaptura.Size = UDim2.fromScale(math.clamp(e.captura, 0, 1), 1)
	local c = Config.busca(e.clase)
	if c then
		teclas.F.nombre.Text = c.activa
		teclas.F.boton.BackgroundColor3 = Config.busca(c.calidad).color:Lerp(C.tinta, 0.45)
	end
	for _, h in Config.Herramientas :: any do
		if h.tecla and h.bando == e.bando then
			teclas[h.tecla].nombre.Text = h.nombre
			teclas[h.tecla].boton.BackgroundColor3 = Config.material(e.herr[h.id] or 1).color:Lerp(C.tinta, 0.62)
		end
	end
	for _, x in Config.Exclusivas do
		teclas[x.tecla].boton.Visible = e.pases[x.pase] == true
		teclas[x.tecla].nombre.Text = x.nombre
	end
	teclas.B.boton.Visible = e.bando == "policia" or e.coche ~= nil
	teclas.V.boton.Visible = e.patin ~= nil
	avisoMision.Visible = false
	for _, m in e.misiones do
		if m.lleva >= m.meta and not m.cobrada then avisoMision.Visible = true end
	end
end)

function Hud.paso()
	local e = Ui.estado
	if not e or not e.bando then return end
	local t = os.clock()
	for _, x in teclas do
		local q = x.hasta - t
		x.tapa.Size = UDim2.fromScale(1, math.clamp(q / x.total, 0, 1))
		x.cuenta.Text = if q > 0 then tostring(math.ceil(q)) else ""
		x.nombre.Visible = q <= 0
	end
	if e.preso > 0 then e.preso = math.max(0, e.preso - 1 / 60) end
	local que, donde = objetivo(e)
	Hud.meta = donde
	local r = Players.LocalPlayer.Character and Players.LocalPlayer.Character:FindFirstChild("HumanoidRootPart")
	tObj.Text = if donde and r then `{que}: {math.floor((donde - r.Position).Magnitude)} m` else que
	local f = (workspace:GetAttribute("Fiesta") or 0) - workspace:GetServerTimeNow()
	tFiesta.Text = if f > 0 then `¡Fiesta! Todo vale el doble: {math.ceil(f)} s` else ""
end
return Hud
