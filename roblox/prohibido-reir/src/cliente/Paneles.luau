-- Ventanas: tienda, clases, misiones, almacén, frontera, bando y premio diario.
local MarketplaceService = game:GetService("MarketplaceService")
local Players = game:GetService("Players")
local Compartido = game:GetService("ReplicatedStorage").Compartido
local Config = require(Compartido.Config)
local Ciudad = require(Compartido.Ciudad)
local Modelos = require(Compartido.Modelos)
local Red = require(Compartido.Red)
local Ui = require(script.Parent.Ui)
local Ruleta = require(script.Parent.Ruleta)
local Coches = require(script.Parent.Coches)
local C, crea, marco, texto = Ui.C, Ui.crea, Ui.marco, Ui.texto
local CENTRO, ARRIBA = Enum.TextXAlignment.Center, Enum.TextYAlignment.Top

local Paneles = {}
local gui = Ui.pantalla("Paneles", 10)
local velo = crea("TextButton", { Text = "", Size = UDim2.fromScale(1, 1), BackgroundColor3 = C.noche, BackgroundTransparency = 0.45, Visible = false }, gui)
local caja = marco(gui, UDim2.fromScale(0.5, 0.5), UDim2.fromOffset(880, 560), C.papel, 20)
caja.AnchorPoint = Vector2.new(0.5, 0.5)
caja.Visible = false
Ui.escala(caja, 910, 590, 0.42, 1.35)
local cuerpo = marco(caja, UDim2.fromOffset(28, 84), UDim2.new(1, -56, 1, -104))
local titulo = texto(caja, "", 36, C.tinta, UDim2.fromOffset(28, 18), UDim2.fromOffset(500, 50), { FontFace = Ui.TITULO })
local saldo = texto(caja, "", 20, C.gris, UDim2.new(1, -444, 0, 22), UDim2.fromOffset(330, 40), { TextXAlignment = Enum.TextXAlignment.Right })

local abierto: string? = nil
local pestana = "herramientas"
local refresca: { (any) -> () } = {}

function Paneles.cierra()
	abierto = nil
	caja.Visible, velo.Visible = false, false
end
Ui.boton(caja, "Cerrar", C.papel2, UDim2.new(1, -78 - 28 + 28, 0, 20), UDim2.fromOffset(72, 44), Paneles.cierra, 17).AnchorPoint = Vector2.new(0.15, 0)
velo.Activated:Connect(Paneles.cierra)

local function limpia()
	refresca = {}
	cuerpo:ClearAllChildren()
end
-- Zona con desplazamiento en rejilla
local function rejilla(y: number, ancho: number, alto: number, sep: number): any
	local s = crea("ScrollingFrame", { Position = UDim2.fromOffset(0, y), Size = UDim2.new(1, 12, 1, -y), BackgroundTransparency = 1, CanvasSize = UDim2.new(), AutomaticCanvasSize = Enum.AutomaticSize.Y, ScrollBarThickness = 8, ScrollBarImageColor3 = C.gris, ScrollingDirection = Enum.ScrollingDirection.Y }, cuerpo)
	crea("UIGridLayout", { CellSize = UDim2.fromOffset(ancho, alto), CellPadding = UDim2.fromOffset(sep, sep), SortOrder = Enum.SortOrder.LayoutOrder }, s)
	return s
end
local function ficha(padre: any, i: number, nombre: string, t: string, color: Color3): any
	local f = marco(padre, UDim2.new(), UDim2.fromOffset(100, 100), C.blanco, 14)
	f.LayoutOrder = i
	marco(f, UDim2.fromOffset(16, 18), UDim2.fromOffset(18, 18), color, 9)
	texto(f, nombre, 21, C.tinta, UDim2.fromOffset(42, 12), UDim2.new(1, -56, 0, 30), { FontFace = Ui.TITULO, Name = "Nombre" })
	texto(f, t, 17, C.gris, UDim2.fromOffset(16, 44), UDim2.new(1, -32, 0, 42), { TextYAlignment = ARRIBA, Name = "Texto" })
	return f
end
local function pide(...: any) Red.Pide:FireServer(...) end

-- TIENDA -----------------------------------------------------------------------
local TIENDA: { [string]: () -> () } = {}
function TIENDA.herramientas()
	local r = rejilla(62, 264, 188, 14)
	local i = 0
	local function pon(h: any)
		i += 1
		local f = ficha(r, i, h.nombre, h.texto, C.gris)
		local dato = texto(f, "", 16, C.tinta, UDim2.fromOffset(16, 88), UDim2.new(1, -32, 0, 42), { TextYAlignment = ARRIBA, FontFace = Ui.FUERTE })
		local b = Ui.boton(f, "", C.oro, UDim2.new(0, 16, 1, -54), UDim2.new(1, -32, 0, 42), function() pide(if h.valores then "subir" else "mejora", h.id) end, 18)
		table.insert(refresca, function(e)
			local n, max, coste
			if h.valores then
				n, max = e.herr[h.id] or 1, Config.NivelMaxHerramienta
				coste = Config.costeHerramienta(h.id, n)
				local m = Config.material(n)
				f:FindFirstChildOfClass("Frame").BackgroundColor3 = m.color
				f.Nombre.Text = `{h.nombre} {n}`
				-- Solo el dato principal: lo que tienes y lo que tendrás
				local v = h.valores[1]
				local uno = math.floor(Config.valor(h.id, v[1], n) * 10 + 0.5) / 10
				local dos = math.floor(Config.valor(h.id, v[1], n + 1) * 10 + 0.5) / 10
				dato.Text = if n >= max then `{v[2]}: {Config.num(uno)}{v[5]}` else `{v[2]}: de {Config.num(uno)} a {Config.num(dos)}{v[5]}`
			else
				n, max = e[h.id], h.max
				coste = Config.costeMejora(h.id, n)
				f.Nombre.Text = h.nombre
				dato.Text = `Nivel {n} de {max}`
			end
			if n >= max then
				Ui.pinta(b, "Al máximo", C.papel2, true)
			else
				Ui.pinta(b, `Subir: {Config.num(coste)}`, C.oro, e.monedas < coste)
			end
		end)
	end
	local bando = Ui.estado and Ui.estado.bando
	for _, h in Config.Herramientas :: any do
		if h.bando == bando then pon(h) end
	end
	for id, m in Config.Mejoras :: any do pon({ id = id, nombre = m.nombre, texto = m.texto, max = m.max }) end
end
-- Tarjeta con el modelo en 3D arriba
local function vitrina(r: any, i: number, nombre: string, t: string, ojo: Vector3, mira: Vector3, pinta: (any) -> (), coche: string?): any
	local f = marco(r, UDim2.new(), UDim2.fromOffset(100, 100), C.blanco, 14)
	f.LayoutOrder = i
	local v = marco(f, UDim2.fromOffset(6, 6), UDim2.new(1, -12, 0, 112), C.papel2, 10)
	local visor = Ui.modelo(v, UDim2.new(), UDim2.fromScale(1, 1), ojo, mira, pinta)
	if coche then
		visor:SetAttribute("Coche", coche)
		task.spawn(Coches.viste, visor, coche, CFrame.identity)
	end
	texto(f, nombre, 20, C.tinta, UDim2.fromOffset(16, 122), UDim2.new(1, -32, 0, 28), { FontFace = Ui.TITULO, Name = "Nombre" })
	texto(f, t, 16, C.gris, UDim2.fromOffset(16, 150), UDim2.new(1, -32, 0, 40), { TextYAlignment = ARRIBA, Name = "Texto" })
	return f
end
function TIENDA.vehiculos()
	local r = rejilla(62, 264, 252, 14)
	local bando = Ui.estado and Ui.estado.bando
	local function boton(f: any, x: any, accion: string, lista: string, puesto: string, regalo: boolean?)
		local b = Ui.boton(f, "", C.oro, UDim2.new(0, 16, 1, -54), UDim2.new(1, -32, 0, 42), function()
			if x.pase and not Ui.estado.pases[x.pase] then return Paneles.abre("tienda", "robux") end
			pide(accion, x.id)
		end, 18)
		table.insert(refresca, function(e)
			local mio = regalo or e[lista][x.id] or (x.pase and e.pases[x.pase])
			if e[puesto] == x.id then
				Ui.pinta(b, "En uso", C.papel2, true)
			elseif mio then
				Ui.pinta(b, "Usar", C.verde)
			elseif x.pase then
				Ui.pinta(b, "Ver pack de Robux", C.azul)
			else
				Ui.pinta(b, "Comprar: " .. Config.num(x.coste), C.oro, e.monedas < x.coste)
			end
		end)
	end
	for i, v in Config.Vehiculos :: any do
		if (v.bando == "policia") == (bando == "policia") then
			local f = vitrina(r, i, v.nombre, `{v.velocidad} de velocidad` .. (if v.maletero > 0 then ` y {v.maletero} huecos más` else ""), Vector3.new(-19, 11, -25), Vector3.new(0, 2.6, 0), function(pon) Modelos.coche(v.id, v.color, pon) end, v.id)
			boton(f, v, "coche", "coches", if bando == "policia" then "cochePoli" else "coche", v.id == "patrulla")
		end
	end
	for i, p in Config.Patines :: any do
		local f = vitrina(r, 20 + i, p.nombre, `+{p.velocidad} de velocidad a pie`, Vector3.new(-4.6, 2.6, -6), Vector3.new(0, 0.9, 0), function(pon) Modelos.patin(p.id, p.color, pon) end)
		boton(f, p, "patin", "patines", "patin")
	end
end
function TIENDA.armas()
	local r = rejilla(62, 264, 278, 14)
	for i, a in Config.Armas :: any do
		local f = vitrina(r, i, a.nombre, a.texto, Vector3.new(-9.5, 2.6, -3.4), Vector3.new(-0.2, 0.45, -0.9), function(pon) Modelos.arma(a.id, a.color, pon) end)
		local dato = texto(f, "", 16, C.tinta, UDim2.fromOffset(16, 188), UDim2.new(1, -32, 0, 30), { FontFace = Ui.FUERTE })
		local usar = Ui.boton(f, "", C.verde, UDim2.new(0, 16, 1, -54), UDim2.new(0.42, -14, 0, 42), function() pide("arma", a.id) end, 17)
		local sube = Ui.boton(f, "", C.oro, UDim2.new(0.42, 8, 1, -54), UDim2.new(0.58, -24, 0, 42), function()
			if Ui.estado.armas[a.id] then pide("subeArma", a.id) elseif a.pase and not Ui.estado.pases[a.pase] then Paneles.abre("tienda", "robux") else pide("arma", a.id) end
		end, 17)
		table.insert(refresca, function(e)
			local n = e.armas[a.id]
			local uno = Config.num(math.floor(Config.danoArma(a.id, n or 1) * a.perdigones * 10 + 0.5) / 10)
			dato.Text = if not n or n >= Config.NivelMaxHerramienta then `Daño {uno}, cargador de {a.cargador}` else `Daño {uno}, sube a {Config.num(math.floor(Config.danoArma(a.id, n + 1) * a.perdigones * 10 + 0.5) / 10)}`
			f.Nombre.Text = if n then `{a.nombre} {n}` else a.nombre
			usar.Visible = n ~= nil
			sube.Position = if n then UDim2.new(0.42, 8, 1, -54) else UDim2.new(0, 16, 1, -54)
			sube.Size = if n then UDim2.new(0.58, -24, 0, 42) else UDim2.new(1, -32, 0, 42)
			Ui.pinta(usar, if e.arma == a.id then "En uso" else "Usar", C.verde, e.arma == a.id)
			if not n then
				if a.pase and not e.pases[a.pase] then Ui.pinta(sube, "Ver pack de Robux", C.azul) elseif e.nivel < a.nivel then Ui.pinta(sube, "Nivel " .. a.nivel, C.papel2, true) else Ui.pinta(sube, "Comprar: " .. Config.num(a.coste), C.oro, e.monedas < a.coste) end
			elseif n >= Config.NivelMaxHerramienta then
				Ui.pinta(sube, "Al máximo", C.papel2, true)
			else
				local coste = Config.costeArma(a.id, n)
				Ui.pinta(sube, "Subir: " .. Config.num(coste), C.oro, e.monedas < coste)
			end
		end)
	end
end
local precios: { [number]: number } = {}
function TIENDA.robux()
	local r = rejilla(62, 264, 176, 14)
	local base = 0
	for _, p in Config.Packs :: any do
		if p.clave == "monedas1" then base = p.id end
	end
	for i, p in Config.Packs :: any do
		-- Los rebajados van delante, con fondo de color y su etiqueta
		local oferta = Config.rebaja(p) > 0
		local f = ficha(r, if oferta then i - 100 else i, p.nombre, p.texto, p.color)
		if oferta then
			f.BackgroundColor3 = Color3.fromRGB(255, 224, 130)
			f.Nombre.Size, f.Nombre.TextSize = UDim2.new(1, -118, 0, 30), 16
			f.Texto.TextColor3 = C.tinta
		end
		local chapa = marco(f, UDim2.new(1, -78, 0, 10), UDim2.fromOffset(68, 34), C.coral, 10)
		chapa.Rotation, chapa.Visible = 4, oferta
		local tChapa = texto(chapa, "", 21, C.tinta, UDim2.new(), UDim2.fromScale(1, 1), { FontFace = Ui.TITULO, TextXAlignment = CENTRO })
		local suelto = texto(f, "", 16, C.tinta, UDim2.fromOffset(16, 88), UDim2.new(1, -32, 0, 24))
		local b = Ui.boton(f, "", C.azul, UDim2.new(0, 16, 1, -54), UDim2.new(1, -32, 0, 42), function()
			local j = Players.LocalPlayer
			if p.tipo == "pase" then MarketplaceService:PromptGamePassPurchase(j, p.id) else MarketplaceService:PromptProductPurchase(j, p.id) end
		end, 18)
		table.insert(refresca, function(e)
			-- El ahorro se calcula con los precios reales en cuanto Roblox los da
			local n = Config.rebaja(p, precios[p.id], precios[base])
			chapa.Visible = n > 0
			tChapa.Text = `-{n} %`
			suelto.Text = if n > 0 then "Frente a comprarlo suelto" else ""
			if p.tipo == "pase" and e.pases[p.clave] then
				Ui.pinta(b, "Ya es tuyo", C.papel2, true)
			elseif p.id == 0 then
				Ui.pinta(b, "Próximamente", C.papel2, true)
			else
				Ui.pinta(b, if precios[p.id] then `{precios[p.id]} Robux` else "Ver precio", C.azul)
			end
		end)
		if p.id ~= 0 and not precios[p.id] then
			task.spawn(function()
				local ok, info = pcall(function() return MarketplaceService:GetProductInfoAsync(p.id, if p.tipo == "pase" then Enum.InfoType.GamePass else Enum.InfoType.Product) end)
				if ok and info and info.PriceInRobux then
					precios[p.id] = info.PriceInRobux
					Paneles.refresca()
				end
			end)
		end
	end
end
local function tienda()
	titulo.Text = "Tienda"
	local tiras = marco(cuerpo, UDim2.new(), UDim2.new(1, 0, 0, 48))
	Ui.lista(tiras, Enum.FillDirection.Horizontal, 10)
	for i, t in { { "Herramientas", "herramientas" }, { "Armas", "armas" }, { "Coches y patines", "vehiculos" }, { "Robux", "robux" } } do
		local on = pestana == t[2]
		Ui.boton(tiras, t[1], if on then C.tinta else C.papel2, UDim2.new(), UDim2.fromOffset(190, 46), function() Paneles.abre("tienda", t[2]) end, 19).LayoutOrder = i
	end
	TIENDA[pestana]()
end

-- CLASES -----------------------------------------------------------------------
local function clases()
	titulo.Text = "Clases"
	local pie = marco(cuerpo, UDim2.new(0, 0, 1, -64), UDim2.new(1, 0, 0, 64), C.tinta, 16)
	texto(pie, "Las fichas se ganan jugando: al subir de nivel, con misiones y por entrar cada día", 17, C.papel, UDim2.fromOffset(20, 0), UDim2.fromOffset(480, 64))
	local b = Ui.boton(pie, "", C.oro, UDim2.new(1, -270, 0, 9), UDim2.fromOffset(256, 48), function() pide("tirar") end, 19)
	table.insert(refresca, function(e) Ui.pinta(b, `Nueva clase: {Config.FichasTirada} fichas`, C.oro, e.fichas < Config.FichasTirada) end)
	local r = rejilla(0, 196, 268, 12)
	r.Size = UDim2.new(1, 12, 1, -76)
	for i, c in Config.Clases do
		local mia = Ui.estado.clases[c.id] == true
		local h = marco(r, UDim2.new(), UDim2.fromOffset(196, 268))
		h.LayoutOrder = i
		local carta = Ruleta.carta(h, c.id, UDim2.fromOffset(13, 0), not mia)
		if not mia then
			(carta:FindFirstChildOfClass("TextLabel") :: any).Text = c.nombre
		end
		local bt = Ui.boton(h, "", C.verde, UDim2.fromOffset(13, 224), UDim2.fromOffset(170, 40), function() Paneles.abre("clase", c.id) end, 17)
		table.insert(refresca, function(e)
			local q = `{Config.num(Config.probClase(c))} %`
			Ui.pinta(bt, if e.clase == c.id then "Eres tú" elseif e.clases[c.id] then "Ver" else "Sale el " .. q, if e.clase == c.id then C.oro elseif e.clases[c.id] then C.verde else C.papel2)
		end)
	end
end
local function clase(id: string)
	local c = Config.busca(id)
	local q = Config.busca(c.calidad)
	titulo.Text = c.nombre
	local g = marco(cuerpo, UDim2.new(), UDim2.fromOffset(300, 360), q.color, 20)
	Ui.retrato(g, id, UDim2.new(), UDim2.fromScale(1, 1))
	local x = 336
	local function t(s: string, tam: number, col: Color3, y: number, alto: number, f: Font?) texto(cuerpo, s, tam, col, UDim2.fromOffset(x, y), UDim2.new(1, -x, 0, alto), { FontFace = f or Ui.TEXTO, TextYAlignment = ARRIBA }) end
	t(`{q.nombre}. Sale el {Config.num(Config.probClase(c))} % de las veces`, 20, C.gris, 0, 28)
	t("Siempre", 18, C.gris, 52, 24)
	t(c.pasiva, 24, C.tinta, 76, 64, Ui.FUERTE)
	t(`Habilidad, cada {c.recarga} segundos`, 18, C.gris, 156, 24)
	t(c.activa, 30, C.tinta, 180, 38, Ui.TITULO)
	t(c.texto, 21, C.tinta, 220, 80)
	Ui.boton(cuerpo, "Volver", C.papel2, UDim2.fromOffset(0, 388), UDim2.fromOffset(140, 52), function() Paneles.abre("clases") end, 20)
	local b = Ui.boton(cuerpo, "", C.verde, UDim2.fromOffset(x, 388), UDim2.fromOffset(240, 52), function() pide("clase", id) end, 21)
	table.insert(refresca, function(e)
		if e.clase == id then Ui.pinta(b, "Ya eres esta clase", C.papel2, true) elseif e.clases[id] then Ui.pinta(b, "Ser " .. c.nombre, C.verde) else Ui.pinta(b, "Aún no la tienes", C.papel2, true) end
	end)
end

-- MISIONES ---------------------------------------------------------------------
local function misiones()
	titulo.Text = "Misiones de hoy"
	for i, m in Ui.estado.misiones do
		local def: any = nil
		for _, d in Config.Misiones do
			if d.id == m.id then def = d end
		end
		local f = marco(cuerpo, UDim2.fromOffset(0, (i - 1) * 116), UDim2.new(1, 0, 0, 102), C.blanco, 16)
		texto(f, string.format(def.texto, Config.num(m.meta) :: any), 23, C.tinta, UDim2.fromOffset(22, 12), UDim2.fromOffset(540, 34), { FontFace = Ui.FUERTE })
		local riel = marco(f, UDim2.fromOffset(22, 58), UDim2.fromOffset(440, 22), C.papel2, 11)
		local barra = marco(riel, UDim2.new(), UDim2.fromScale(0, 1), C.verde, 11)
		local n = texto(f, "", 18, C.gris, UDim2.fromOffset(476, 54), UDim2.fromOffset(120, 30))
		local b = Ui.boton(f, "", C.oro, UDim2.new(1, -206, 0, 24), UDim2.fromOffset(184, 54), function() pide("cobrar", m.id) end, 18)
		table.insert(refresca, function(e)
			local a = e.misiones[i]
			if not a or a.id ~= m.id then return end
			barra.Size = UDim2.fromScale(a.lleva / a.meta, 1)
			n.Text = `{Config.num(a.lleva)} de {Config.num(a.meta)}`
			if a.cobrada then Ui.pinta(b, "Cobrada", C.papel2, true) elseif a.lleva >= a.meta then Ui.pinta(b, "Cobrar", C.oro) else Ui.pinta(b, `{Config.PremioMision.monedas} y 1 ficha`, C.papel2, true) end
		end)
	end
	texto(cuerpo, "Mañana habrá tres nuevas. Si entras varios días seguidos, el premio diario crece.", 18, C.gris, UDim2.fromOffset(0, 360), UDim2.new(1, 0, 0, 40))
end

-- ALMACÉN ----------------------------------------------------------------------
local function almacen()
	titulo.Text = "Cosas sin importancia"
	local r = rejilla(0, 264, 172, 14)
	for i, m in Config.Mercancia do
		local f = ficha(r, i, m.nombre, "", m.color)
		local b1 = Ui.boton(f, "", C.oro, UDim2.new(0, 16, 1, -54), UDim2.new(0.5, -20, 0, 42), function() pide("comprar", m.id, 1) end, 17)
		local b2 = Ui.boton(f, "Llenar", C.coral, UDim2.new(0.5, 4, 1, -54), UDim2.new(0.5, -20, 0, 42), function() pide("comprar", m.id, 99) end, 17)
		table.insert(refresca, function(e)
			local cerrado = e.nivel < m.nivel
			f.Texto.Text = `Cuesta {Config.num(m.coste)} y se vende a {Config.num(m.venta)}.\nLlevas {e.carga[m.id] or 0}`
			local n = 0
			for _, c in e.carga do n += c end
			local fiado = m.id == "pato" and n == 0 and e.enMano == 0
			if cerrado then
				Ui.pinta(b1, "Nivel " .. m.nivel, C.papel2, true)
			else
				Ui.pinta(b1, "Uno", C.oro, n >= e.hueco or (e.monedas < m.coste and not fiado))
			end
			Ui.pinta(b2, "Llenar", C.coral, cerrado or n >= e.hueco or e.monedas < m.coste)
		end)
	end
	for i, x in { { "papeles", "Papeles falsos", "Para pasar la frontera como si nada. ", Color3.fromRGB(120, 170, 220) }, { "bomba", "Bomba de confeti", "Revienta la barrera de la frontera. ", C.coral } } do
		local id = x[1] :: string
		local f = ficha(r, 20 + i, x[2] :: string, "", x[4] :: Color3)
		local coste = (Config.Frontera :: any)[id]
		local b = Ui.boton(f, "", C.oro, UDim2.new(0, 16, 1, -54), UDim2.new(1, -32, 0, 42), function() pide("extra", id) end, 17)
		table.insert(refresca, function(e)
			local n = if id == "bomba" then e.bombas else e.papeles
			f.Texto.Text = (x[3] :: string) .. `Tienes {n}`
			Ui.pinta(b, "Comprar: " .. coste, C.oro, n >= 10 or e.monedas < coste)
		end)
	end
end

-- FRONTERA ---------------------------------------------------------------------
local function frontera()
	titulo.Text = "Control de frontera"
	texto(cuerpo, "La carga se vende en la ciudad. ¿Cómo la metes? A pie también hay un agujero en el seto, al norte.", 18, C.tinta, UDim2.new(), UDim2.new(1, 0, 0, 36))
	local a = marco(cuerpo, UDim2.fromOffset(0, 56), UDim2.fromOffset(400, 330), C.blanco, 18)
	texto(a, "Con papeles", 28, C.tinta, UDim2.fromOffset(24, 18), UDim2.new(1, -48, 0, 38), { FontFace = Ui.TITULO })
	local pc = texto(a, "", 62, C.verde, UDim2.fromOffset(24, 62), UDim2.new(1, -48, 0, 74), { FontFace = Ui.TITULO })
	local ex = texto(a, "", 19, C.gris, UDim2.fromOffset(24, 140), UDim2.new(1, -48, 0, 104), { TextYAlignment = ARRIBA })
	local b = Ui.boton(a, "", C.verde, UDim2.new(0, 24, 1, -78), UDim2.new(1, -48, 0, 56), function()
		pide("pasar")
		Paneles.cierra()
	end, 21)
	local d = marco(cuerpo, UDim2.fromOffset(424, 56), UDim2.fromOffset(400, 330), C.blanco, 18)
	texto(d, "A lo bestia", 28, C.tinta, UDim2.fromOffset(24, 18), UDim2.new(1, -48, 0, 38), { FontFace = Ui.TITULO })
	local tb = texto(d, "", 21, C.tinta, UDim2.fromOffset(24, 66), UDim2.new(1, -48, 0, 170), { TextYAlignment = ARRIBA })
	table.insert(refresca, function(e)
		local n = 0
		for _, c in e.carga do n += c end
		local libre = e.bando == "policia" or (n == 0 and e.alerta < 1)
		local p = Config.cuela(e.herr.papeles or 1, n, e.alerta)
		pc.Text = if libre then "Pasas" else `{p} %`
		pc.TextColor3 = if libre or p >= 60 then C.verde else Color3.fromRGB(206, 52, 60)
		ex.Text = if libre then "No llevas nada raro y nadie te busca." else `de colar. Cuantos más bultos lleves y más te busquen, peor. Si te pillan, salen a por ti.\nTe quedan {e.papeles} papeles.`
		Ui.pinta(b, if libre then "Pasar" elseif e.papeles > 0 then "Enseñar papeles" else "No tienes papeles", C.verde, not libre and e.papeles < 1)
		tb.Text = `Pon una bomba de confeti en la barrera y aléjate 4 segundos.\n\nQuedan abiertos los seis carriles {Config.Frontera.abierta} segundos para todo el mundo, pero toda la policía irá a por ti.\n\nLlevas {e.bombas}.`
	end)
end

-- TALLER DE TUNEO -----------------------------------------------------------------
local parteTuneo = "pintura"
local function tuneo()
	titulo.Text = "Taller de tuneo"
	local caja3d = marco(cuerpo, UDim2.new(), UDim2.fromOffset(384, 384), C.tinta, 18)
	local pie = texto(cuerpo, "Vale para todos tus coches. Solo cambia el aspecto.", 17, C.gris, UDim2.fromOffset(0, 394), UDim2.fromOffset(384, 50), { TextYAlignment = ARRIBA })
	pie.TextXAlignment = CENTRO
	local antes = ""
	local tiras = marco(cuerpo, UDim2.fromOffset(404, 0), UDim2.fromOffset(420, 46))
	Ui.lista(tiras, Enum.FillDirection.Horizontal, 8)
	for i, t in Config.PartesTuneo do
		Ui.boton(tiras, t[2], if parteTuneo == t[1] then C.tinta else C.papel2, UDim2.new(), UDim2.fromOffset(99, 44), function()
			parteTuneo = t[1]
			Paneles.abre("tuneo")
		end, 17).LayoutOrder = i
	end
	local r = rejilla(58, 204, 118, 12)
	r.Position, r.Size = UDim2.fromOffset(404, 58), UDim2.new(1, -392, 1, -58)
	for i, x in Config.Tuneo :: any do
		if x.parte == parteTuneo then
			local f = marco(r, UDim2.new(), UDim2.fromOffset(204, 118), C.blanco, 14)
			f.LayoutOrder = i
			Ui.borde(marco(f, UDim2.fromOffset(12, 12), UDim2.fromOffset(36, 36), x.color, 18), C.tinta, 2)
			texto(f, x.nombre, 18, C.tinta, UDim2.fromOffset(58, 10), UDim2.new(1, -66, 0, 40), { FontFace = Ui.FUERTE })
			local b = Ui.boton(f, "", C.oro, UDim2.new(0, 12, 1, -54), UDim2.new(1, -24, 0, 42), function()
				if x.pase and not Ui.estado.pases[x.pase] then return Paneles.abre("tienda", "robux") end
				pide("tunea", x.id)
			end, 17)
			table.insert(refresca, function(e)
				if e.tuneo[x.parte] == x.id then
					Ui.pinta(b, "Quitar", C.coral)
				elseif e.piezas[x.id] or (x.pase and e.pases[x.pase]) then
					Ui.pinta(b, "Poner", C.verde)
				elseif x.pase then
					Ui.pinta(b, "Pack de Robux", C.azul)
				else
					Ui.pinta(b, "Comprar: " .. Config.num(x.coste), C.oro, e.monedas < x.coste)
				end
			end)
		end
	end
	table.insert(refresca, function(e)
		local id = if e.bando == "policia" then e.cochePoli else e.coche or "utilitario"
		local puesto, firma = {}, id
		for _, t in Config.PartesTuneo do
			puesto[t[1]] = Config.busca(e.tuneo[t[1]])
			firma ..= tostring(e.tuneo[t[1]])
		end
		if firma == antes then return end
		antes = firma
		caja3d:ClearAllChildren()
		Ui.redondo(caja3d, 18)
		local visor = Ui.modelo(caja3d, UDim2.new(), UDim2.fromScale(1, 1), Vector3.new(-20, 11, -24), Vector3.new(0, 2.4, 0), function(pon) Modelos.coche(id, Config.busca(id).color, pon, puesto) end)
		visor:SetAttribute("Coche", id)
		task.spawn(Coches.viste, visor, id, CFrame.identity)
	end)
end

-- BANDO ------------------------------------------------------------------------
local function bando()
	titulo.Text = "¿De qué lado estás?"
	for i, x in {
		{ "contrabando", "Contrabandista", C.coral, "Compra diversión prohibida en el pueblo, cuélala por la frontera y véndela en la ciudad.\n\nEl dinero es tuyo cuando lo guardas en una guarida.", "corredor", nil },
		{ "policia", "Policía de frontera", Color3.fromRGB(30, 150, 140), "Vigila las barreras, la senda y la carretera. Para a quien intente meter carga.\n\nTe quedas parte de lo que llevaba.", "policia2", "frontera" },
		{ "policia", "Policía de ciudad", C.azul, "Patrulla los barrios y caza a quien venda por las esquinas.\n\nTe quedas parte de lo que llevaba.", "policia", "ciudad" },
	} :: { any } do
		local f = marco(cuerpo, UDim2.fromOffset((i - 1) * 279, 0), UDim2.fromOffset(266, 430), x[3] :: Color3, 20)
		local dentro = marco(f, UDim2.fromOffset(8, 158), UDim2.new(1, -16, 1, -166), C.papel, 14)
		Ui.retrato(f, x[5] :: string, UDim2.fromOffset(53, 0), UDim2.fromOffset(160, 158))
		texto(dentro, x[2] :: string, 23, C.tinta, UDim2.fromOffset(16, 10), UDim2.new(1, -32, 0, 34), { FontFace = Ui.TITULO })
		texto(dentro, x[4] :: string, 16, C.tinta, UDim2.fromOffset(16, 46), UDim2.new(1, -32, 0, 146), { TextYAlignment = ARRIBA })
		local e = Ui.estado
		Ui.boton(dentro, if e and e.bando == x[1] and e.puesto == x[6] then "Ya estás aquí" else "Jugar", x[3] :: Color3, UDim2.new(0, 16, 1, -62), UDim2.new(1, -32, 0, 50), function()
			pide("bando", x[1], x[6])
			Paneles.cierra()
		end, 21)
	end
end

-- PREMIO DIARIO ------------------------------------------------------------------
local function diario(dia: any)
	titulo.Text = "Premio de hoy"
	texto(cuerpo, "Entra mañana y el siguiente será tuyo. Si faltas un día, vuelve al primero.", 20, C.gris, UDim2.new(), UDim2.new(1, 0, 0, 34))
	for i, p in Config.Diario do
		local hoy = i == dia
		local w = 106
		local f = marco(cuerpo, UDim2.fromOffset((i - 1) * (w + 13), if hoy then 58 else 74), UDim2.fromOffset(w, if hoy then 262 else 230), if hoy then C.oro elseif i < dia then C.papel2 else C.blanco, 14)
		texto(f, "Día " .. i, 20, C.tinta, UDim2.fromOffset(0, 16), UDim2.new(1, 0, 0, 28), { FontFace = Ui.TITULO, TextXAlignment = CENTRO })
		local m = marco(f, UDim2.new(0.5, -24, 0, 62), UDim2.fromOffset(48, 48), if hoy then C.blanco else C.oro, 24)
		Ui.borde(m, Color3.fromRGB(196, 136, 20), 4)
		texto(f, Config.num(p.monedas), 23, C.tinta, UDim2.fromOffset(0, 124), UDim2.new(1, 0, 0, 30), { FontFace = Ui.TITULO, TextXAlignment = CENTRO })
		if p.fichas > 0 then texto(f, `+{p.fichas} {if p.fichas == 1 then "ficha" else "fichas"}`, 18, C.tinta, UDim2.fromOffset(0, 156), UDim2.new(1, 0, 0, 26), { FontFace = Ui.FUERTE, TextXAlignment = CENTRO }) end
	end
	Ui.boton(cuerpo, "Gracias", C.verde, UDim2.new(0.5, -120, 0, 352), UDim2.fromOffset(240, 58), Paneles.cierra, 23)
end

local QUE: { [string]: (any) -> () } = { tienda = tienda, clases = clases, clase = clase, misiones = misiones, almacen = almacen, frontera = frontera, tuneo = tuneo, bando = bando, diario = diario }
function Paneles.refresca()
	local e = Ui.estado
	if not e or not abierto then return end
	saldo.Text = if e.bando then `{Config.num(e.monedas)} monedas   ·   {e.fichas} {if e.fichas == 1 then "ficha" else "fichas"}` else ""
	for _, f in refresca do f(e) end
end
function Paneles.abre(que: string, arg: any?)
	if not Ui.estado or (Ui.estado.preso > 0 and que == "bando") then return end
	if que == "tienda" and arg then pestana = arg end
	limpia()
	local nuevo = abierto == nil
	abierto = que
	QUE[que](arg)
	caja.Visible, velo.Visible = true, true
	Paneles.refresca()
	if nuevo then
		caja.Position = UDim2.new(0.5, 0, 0.5, 26)
		Ui.anima(caja, 0.28, { Position = UDim2.fromScale(0.5, 0.5) })
	end
end
function Paneles.alterna(que: string)
	if abierto == que or (que == "clases" and abierto == "clase") then Paneles.cierra() else Paneles.abre(que) end
end
Ui.alCambiar(function() Paneles.refresca() end)
Paneles.barrios = Ciudad.BARRIOS
return Paneles
