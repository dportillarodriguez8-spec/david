-- Pantalla de juego: dinero, alerta, objetivo, mochila y habilidades.
local UserInputService = game:GetService("UserInputService")
local Players = game:GetService("Players")
local Compartido = game:GetService("ReplicatedStorage").Compartido
local Config = require(Compartido.Config)
local Modelos = require(Compartido.Modelos)
local Ciudad = require(Compartido.Ciudad)
local Ui = require(script.Parent.Ui)
local C = Ui.C
local crea, marco, texto = Ui.crea, Ui.marco, Ui.texto
local CENTRO = Enum.TextXAlignment.Center

local Hud = {}
Hud.acciones = {} :: { [string]: () -> () }
Hud.abre = function(_: string) end
Hud.meta = nil :: Vector3?
Hud.taser = 0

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

-- Oferta de bienvenida: solo si el pack existe de verdad y aún no lo tienes
local packInicio: any = nil
for _, p in Config.Packs :: any do
	if p.clave == "inicio" then packInicio = p end
end
local oferta = Ui.boton(iz, `Bienvenida: -{Config.rebaja(packInicio)} %`, C.oro, UDim2.fromOffset(0, 136), UDim2.fromOffset(220, 40), function() Hud.abre("robux") end, 18)
oferta.Visible = false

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
local av = grupo(Vector2.new(1, if tactil then 0 else 1), if tactil then UDim2.new(1, -14, 0, 60) else UDim2.new(1, -14, 1, -196), UDim2.fromOffset(300, 300))
Ui.lista(av, Enum.FillDirection.Vertical, 8, Enum.HorizontalAlignment.Right, if tactil then Enum.VerticalAlignment.Top else Enum.VerticalAlignment.Bottom)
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
	if id == "taser" then Hud.taser = os.clock() + t end
	local x = teclas[id]
	if x then x.hasta, x.total = os.clock() + t, math.max(t, 0.1) end
end

-- Armas: una fila de casillas y la munición. En móvil, encima del botón de saltar.
local ar = grupo(Vector2.new(1, 1), UDim2.new(1, -14, 1, if tactil then -106 else -14), UDim2.fromOffset(300, 170))
local municion = texto(ar, "", 34, C.blanco, UDim2.fromOffset(0, 32), UDim2.fromOffset(300, 40), { FontFace = Ui.TITULO, TextXAlignment = Enum.TextXAlignment.Right })
crea("UIStroke", { Color = C.tinta, Thickness = 3 }, municion)
local casillas = marco(ar, UDim2.fromOffset(0, 78), UDim2.fromOffset(300, 92))
Ui.lista(casillas, Enum.FillDirection.Horizontal, 8, Enum.HorizontalAlignment.Right, Enum.VerticalAlignment.Bottom)
Hud.mano = function(_: string) end
type Casilla = { b: any, borde: any, visor: any, que: string, cual: string?, tapa: any }
local casilla: { [string]: Casilla } = {}
for i, que in { "arma", "taser", "esposas" } do
	local b = crea("TextButton", { Text = "", Size = UDim2.fromOffset(92, 74), BackgroundColor3 = C.papel, LayoutOrder = i, ClipsDescendants = true }, casillas)
	Ui.redondo(b, 14)
	local visor = marco(b, UDim2.new(), UDim2.fromScale(1, 1))
	if not tactil then texto(b, tostring(i), 17, C.gris, UDim2.fromOffset(8, 3), UDim2.fromOffset(20, 22), { FontFace = Ui.FUERTE }) end
	local tapa = marco(b, UDim2.fromScale(0, 1), UDim2.fromScale(1, 0), C.noche)
	tapa.AnchorPoint, tapa.BackgroundTransparency = Vector2.new(0, 1), 0.35
	b.Activated:Connect(function() Hud.mano(que) end)
	casilla[que] = { b = b, borde = Ui.borde(b, C.tinta, 3), visor = visor, que = que, cual = nil, tapa = tapa }
end
-- Mira en el centro (o en el ratón) mientras hay algo en la mano
local mira = marco(gui, UDim2.fromScale(0.5, 0.5), UDim2.fromOffset(30, 30))
mira.AnchorPoint = Vector2.new(0.5, 0.5)
mira.Visible = false
for _, q in { { 0.5, 0, 3, 9 }, { 0.5, 1, 3, 9 }, { 0, 0.5, 9, 3 }, { 1, 0.5, 9, 3 } } do
	local l = marco(mira, UDim2.fromScale(q[1], q[2]), UDim2.fromOffset(q[3], q[4]), C.blanco)
	l.AnchorPoint = Vector2.new(q[1], q[2])
	Ui.borde(l, C.tinta, 1)
end
Hud.mira = mira
local diana = marco(mira, UDim2.fromScale(0.5, 0.5), UDim2.fromOffset(8, 8), C.coral, 4)
diana.AnchorPoint, diana.BackgroundTransparency = Vector2.new(0.5, 0.5), 1
function Hud.acierto(dano: number)
	diana.BackgroundTransparency = 0
	Ui.anima(diana, 0.35, { BackgroundTransparency = 1 })
	Ui.suena("clickfast.wav", 1.9, 0.5)
	local n = texto(mira, tostring(math.floor(dano + 0.5)), 22, C.oro, UDim2.fromOffset(34, -8), UDim2.fromOffset(70, 26), { FontFace = Ui.TITULO })
	crea("UIStroke", { Color = C.tinta, Thickness = 2 }, n)
	Ui.anima(n, 0.7, { Position = UDim2.fromOffset(40, -48), TextTransparency = 1 })
	task.delay(0.75, function() n:Destroy() end)
end
-- Vida: aparece solo cuando falta, y los bordes se tiñen al recibir
local vida = marco(ab, UDim2.fromOffset(170, -26), UDim2.fromOffset(300, 18), C.tinta, 9)
local barraVida = marco(vida, UDim2.fromOffset(3, 3), UDim2.new(1, -6, 1, -6), Color3.fromRGB(90, 214, 130), 6)
vida.Visible = false
local golpes = {}
for _, q in { { 0, 0, 1, 0.06 }, { 0, 0.94, 1, 0.06 }, { 0, 0, 0.035, 1 }, { 0.965, 0, 0.035, 1 } } do
	local g = marco(gui, UDim2.fromScale(q[1], q[2]), UDim2.fromScale(q[3], q[4]), C.coral)
	g.BackgroundTransparency, g.ZIndex = 1, 0
	table.insert(golpes, g)
end
function Hud.herido()
	for _, g in golpes do
		g.BackgroundTransparency = 0.45
		Ui.anima(g, 0.5, { BackgroundTransparency = 1 })
	end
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
	if e.bando == "policia" then
		local fuga = workspace:GetAttribute("Fuga")
		if fuga then return "¡Coche fugado! Alcánzalo y pégate a él", fuga end
		return if e.puesto == "frontera" then "Vigila las barreras y la senda: detén a quien lleve saco" else "Acércate a quien lleve saco y aguanta a su lado", nil
	end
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
	elseif n > 0 and pos.X > 1200 then
		-- Con papeles, por la barrera; sin ellos, a pie por el agujero del seto
		if e.papeles > 0 then return "Pasa la frontera con papeles", Vector3.new(Ciudad.FRONTERA.X + 12, 0.6, Ciudad.carrilZ(3)) end
		return "Cuélate a pie por el agujero del seto", Ciudad.AGUJERO
	elseif n > 0 and pos.X > 966 and pos.Z < -48 then
		return "Cruza la senda sin que te vean", Ciudad.FIN_SENDA
	elseif n > 0 then
		-- El comprador que mejor paga lo que llevas; a igualdad, el más cercano
		local mejor, nota = 1, -math.huge
		for b = 1, #Ciudad.BARRIOS do
			local v = (if e.carga[workspace:GetAttribute("Pide" .. b)] then 220 else 0) + (if workspace:GetAttribute("Urge") == b then 600 else 0)
			v -= (Ciudad.comprador(b) - pos).Magnitude
			if v > nota then mejor, nota = b, v end
		end
		return "Vende en " .. Ciudad.BARRIOS[mejor].nombre, Ciudad.comprador(mejor)
	end
	if pos.X < 900 then return "Vuelve al pueblo: hay taxi en las guaridas", cerca({ Ciudad.GUARIDAS[1], Ciudad.GUARIDAS[2] }) end
	return "Compra mercancía en el almacén", Ciudad.ALMACEN
end

Ui.alCambiar(function(e)
	gui.Enabled = e.bando ~= nil
	tDinero.Text = Config.num(e.monedas)
	enMano.Visible = e.enMano > 0
	tMano.Text = "En mano: " .. Config.num(e.enMano)
	barraNivel.Size = UDim2.fromScale(math.clamp(e.xp / Config.xpNivel(e.nivel), 0.08, 1), 1)
	tNivel.Text = `Nivel {e.nivel}   ·   {e.fichas} {if e.fichas == 1 then "ficha" else "fichas"}`
	oferta.Visible = packInicio.id ~= 0 and not e.pases.inicio and e.nivel < 12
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
	for que, x in casilla do
		x.b.Visible = que == "arma" or e.bando == "policia"
		x.b.BackgroundColor3 = if e.mano == que then C.oro else C.papel
		local cual = if que == "arma" then e.arma else que
		if x.cual ~= cual then
			x.cual = cual
			x.visor:ClearAllChildren()
			local a = Config.busca(cual)
			local cerca = que ~= "arma"
			Ui.modelo(x.visor, UDim2.new(), UDim2.fromScale(1, 1), if que == "esposas" then Vector3.new(-1.5, 2, -6) elseif cerca then Vector3.new(-5.4, 1.4, -1.6) else Vector3.new(-10.5, 2.4, -3), if que == "esposas" then Vector3.new(0, 0.1, -0.6) else Vector3.new(0, 0.3, if cerca then -0.4 else -0.9), function(pon) Modelos.arma(cual, a.color or C.oro, pon) end)
		end
	end
	municion.Visible = e.mano == "arma"
	municion.Text = if e.recargando > 0 then "Recargando" else `{e.balas} / {Config.busca(e.arma).cargador}`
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
	local listo = casilla.taser
	do
		local q = (Hud.taser or 0) - t
		listo.tapa.Size = UDim2.fromScale(1, math.clamp(q / Config.valor("taser", "recarga", e.herr.taser or 1), 0, 1))
	end
	local pj = Players.LocalPlayer.Character
	local hum = pj and pj:FindFirstChildOfClass("Humanoid")
	vida.Visible = hum ~= nil and hum.Health < hum.MaxHealth - 0.5
	if hum then
		local k = math.clamp(hum.Health / hum.MaxHealth, 0, 1)
		barraVida.Size = UDim2.new(k, -6, 1, -6)
		barraVida.BackgroundColor3 = if k < 0.35 then C.coral else Color3.fromRGB(90, 214, 130)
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
