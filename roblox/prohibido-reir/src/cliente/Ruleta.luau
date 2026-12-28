-- La tirada de clase: las cartas pasan, frenan y se paran en la que ha decidido el servidor.
local Compartido = game:GetService("ReplicatedStorage").Compartido
local Config = require(Compartido.Config)
local Ui = require(script.Parent.Ui)
local C, crea, marco, texto = Ui.C, Ui.crea, Ui.marco, Ui.texto
local CENTRO = Enum.TextXAlignment.Center

local Ruleta = {}
local ANCHO, SEP, GANA = 170, 14, 34

function Ruleta.carta(padre: Instance, id: string, pos: UDim2, oculta: boolean?): Frame
	local c = Config.busca(id)
	local q = Config.busca(c.calidad)
	local f = marco(padre, pos, UDim2.fromOffset(ANCHO, 220), C.papel, 16)
	local arriba = marco(f, UDim2.fromOffset(6, 6), UDim2.new(1, -12, 0, 142), if oculta then C.papel2 else q.color, 12)
	Ui.retrato(arriba, id, UDim2.new(), UDim2.fromScale(1, 1), oculta)
	texto(f, if oculta then "Sin descubrir" else c.nombre, 21, C.tinta, UDim2.fromOffset(6, 152), UDim2.new(1, -12, 0, 30), { FontFace = Ui.TITULO, TextXAlignment = CENTRO })
	texto(f, q.nombre, 17, C.gris, UDim2.fromOffset(6, 183), UDim2.new(1, -12, 0, 24), { TextXAlignment = CENTRO })
	return f
end

function Ruleta.gira(id: string, motivo: string, fin: () -> ())
	local gui = Ui.pantalla("Ruleta", 20)
	gui.IgnoreGuiInset = true
	local fondo = crea("TextButton", { Text = "", Size = UDim2.fromScale(1, 1), BackgroundColor3 = C.noche, Modal = true }, gui)
	fondo.BackgroundTransparency = 0.12
	local caja = marco(fondo, UDim2.fromScale(0.5, 0.5), UDim2.fromOffset(960, 560))
	caja.AnchorPoint = Vector2.new(0.5, 0.5)
	Ui.escala(caja, 980, 590, 0.4, 1.4)
	local titulo = texto(caja, if motivo == "primera" then "¿Quién eres en esta ciudad?" else "Probando otra vida", 44, C.papel, UDim2.fromOffset(0, 24), UDim2.new(1, 0, 0, 56), { FontFace = Ui.TITULO, TextXAlignment = CENTRO })
	local sub = texto(caja, "Tu clase sale al azar. Cada calidad tiene su probabilidad:", 21, C.papel2, UDim2.fromOffset(0, 82), UDim2.new(1, 0, 0, 30), { TextXAlignment = CENTRO })

	local ventana = marco(caja, UDim2.fromOffset(0, 134), UDim2.new(1, 0, 0, 236))
	ventana.ClipsDescendants = true
	local tira = marco(ventana, UDim2.fromOffset(0, 8), UDim2.fromOffset((ANCHO + SEP) * (GANA + 6), 220))
	local azar = Random.new()
	for k = 1, GANA + 5 do
		-- Relleno con las mismas probabilidades; la carta ganadora ya está decidida
		local cual = if k == GANA then id else Config.sorteaClase(azar).id
		Ruleta.carta(tira, cual, UDim2.fromOffset((k - 1) * (ANCHO + SEP), 0))
	end
	local marca = marco(caja, UDim2.new(0.5, -ANCHO / 2 - 7, 0, 134), UDim2.fromOffset(ANCHO + 14, 236))
	Ui.redondo(marca, 22)
	local borde = Ui.borde(marca, C.oro, 6)

	local probs = marco(caja, UDim2.fromOffset(0, 398), UDim2.new(1, 0, 0, 64))
	Ui.lista(probs, Enum.FillDirection.Horizontal, 10, Enum.HorizontalAlignment.Center)
	for i, q in Config.Calidades do
		local f = marco(probs, UDim2.new(), UDim2.fromOffset(148, 60), C.tinta, 12)
		f.LayoutOrder = i
		marco(f, UDim2.fromOffset(12, 14), UDim2.fromOffset(14, 32), q.color, 7)
		texto(f, q.nombre, 17, C.papel2, UDim2.fromOffset(36, 7), UDim2.new(1, -40, 0, 22))
		texto(f, Config.num(q.prob) .. " %", 21, C.blanco, UDim2.fromOffset(36, 28), UDim2.new(1, -40, 0, 26), { FontFace = Ui.TITULO })
	end

	local centro = 960 / 2 - ANCHO / 2
	local x0 = centro - (ANCHO + SEP) * 1
	local x1 = centro - (ANCHO + SEP) * (GANA - 1) + azar:NextNumber(-55, 55)
	tira.Position = UDim2.fromOffset(x0, 8)
	local dura, t0, ultima = 5.2, os.clock(), 0
	while true do
		local k = math.clamp((os.clock() - t0) / dura, 0, 1)
		local x = x0 + (x1 - x0) * (1 - (1 - k) ^ 4)
		tira.Position = UDim2.fromOffset(x, 8)
		local carta = math.floor((centro + ANCHO / 2 - x) / (ANCHO + SEP))
		if carta ~= ultima then
			ultima = carta
			Ui.suena("clickfast.wav", 1.2 - k * 0.4, 0.25)
		end
		if k >= 1 then break end
		task.wait()
	end
	Ui.anima(tira, 0.3, { Position = UDim2.fromOffset(centro - (ANCHO + SEP) * (GANA - 1), 8) })

	-- Premio
	local c = Config.busca(id)
	local q = Config.busca(c.calidad)
	borde.Color = q.color
	Ui.suena("electronicpingshort.wav", 1.5, 0.5)
	task.wait(0.7)
	ventana.Visible, marca.Visible, probs.Visible = false, false, false
	fondo.BackgroundColor3 = q.color:Lerp(C.noche, 0.72)
	titulo.Text = if motivo == "repetida" then c.nombre .. ", otra vez" else "Eres " .. c.nombre
	sub.Text = `Clase {string.lower(q.nombre)}. Le toca al {Config.num(Config.probClase(c))} % de la gente`
	sub.TextColor3 = q.color:Lerp(C.blanco, 0.45)
	local grande = marco(caja, UDim2.fromOffset(90, 136), UDim2.fromOffset(280, 280), q.color, 28)
	Ui.retrato(grande, id, UDim2.new(), UDim2.fromScale(1, 1))
	local d = marco(caja, UDim2.fromOffset(400, 136), UDim2.fromOffset(470, 280), C.papel, 20)
	texto(d, "Siempre", 18, C.gris, UDim2.fromOffset(26, 22), UDim2.new(1, -52, 0, 24))
	texto(d, c.pasiva, 23, C.tinta, UDim2.fromOffset(26, 46), UDim2.new(1, -52, 0, 58), { TextYAlignment = Enum.TextYAlignment.Top, FontFace = Ui.FUERTE })
	marco(d, UDim2.fromOffset(26, 118), UDim2.new(1, -52, 0, 2), C.papel2)
	texto(d, `Habilidad, cada {c.recarga} segundos`, 18, C.gris, UDim2.fromOffset(26, 134), UDim2.new(1, -52, 0, 24))
	texto(d, c.activa, 29, C.tinta, UDim2.fromOffset(26, 158), UDim2.new(1, -52, 0, 36), { FontFace = Ui.TITULO })
	texto(d, c.texto, 20, C.tinta, UDim2.fromOffset(26, 196), UDim2.new(1, -52, 0, 64), { TextYAlignment = Enum.TextYAlignment.Top })
	if motivo == "repetida" then texto(caja, "Ya la tenías: te devolvemos una ficha", 20, C.papel, UDim2.fromOffset(0, 428), UDim2.new(1, 0, 0, 28), { TextXAlignment = CENTRO }) end
	local listo = false
	local b = Ui.boton(caja, if motivo == "primera" then "Elegir bando" else "Seguir", C.oro, UDim2.new(0.5, -130, 0, 470), UDim2.fromOffset(260, 62), function()
		if listo then return end
		listo = true
		gui:Destroy()
		fin()
	end, 25)
	pcall(function() game:GetService("GuiService").SelectedObject = if game:GetService("UserInputService").GamepadEnabled then b else nil end)
end
return Ruleta
