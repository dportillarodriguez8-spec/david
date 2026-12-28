-- Monta el archivo final: código (rojo build) + ciudad. Uso: lune run herramientas/construir codigo.rbxl salida.rbxl
local fs = require("@lune/fs")
local roblox = require("@lune/roblox")
local process = require("@lune/process")
local luau = require("@lune/luau")
local Instance, V, CF, C3, Enum = roblox.Instance, roblox.Vector3.new, roblox.CFrame, roblox.Color3, roblox.Enum
local UDim2 = roblox.UDim2
local M = Enum.Material

local juego = roblox.deserializePlace(fs.readFile(process.args[1]))
local ws = juego:GetService("Workspace")
-- "require(script.Parent.X)" se resuelve contra la misma carpeta
local function modulo(ruta: string): any
	return luau.load(fs.readFile(ruta), {
		environment = {
			Vector3 = roblox.Vector3, CFrame = CF, Color3 = C3, Enum = Enum,
			script = { Parent = setmetatable({}, { __index = function(_, n) return ruta:gsub("%w+%.luau$", n .. ".luau") end }) },
			require = function(r) return modulo(r) end,
		},
		injectGlobals = true,
	})()
end
local Config = modulo("src/compartido/Config.luau")
local Relieve = modulo("src/compartido/Relieve.luau")
local Ciudad, Modelos = modulo("src/compartido/Ciudad.luau"), modulo("src/compartido/Modelos.luau")

-- Azar fijo: la ciudad sale siempre igual
local semilla = 20261
local function az(a: number, b: number): number
	semilla = (semilla * 16807) % 2147483647
	return a + (b - a) * semilla / 2147483647
end
local function ent(a: number, b: number): number return math.floor(az(a, b + 0.9999)) end
local function hex(h: string) return C3.fromRGB(tonumber(h:sub(1, 2), 16), tonumber(h:sub(3, 4), 16), tonumber(h:sub(5, 6), 16)) end
local function gris(v: number) return C3.fromRGB(v, v + 2, v + 7) end

local raiz = Instance.new("Folder")
raiz.Name = "Ciudad"
raiz.Parent = ws
local destino: any = raiz
local barrio = 0
local piezas = 0
local sitio = CF.new() -- giro y posición de lo que se construye con coordenadas propias (el pueblo)
local corre = 0 -- desplaza hacia el este lo que se construye: la frontera está al final de una carretera larga

-- Colores apagados, como al aire libre: sin este paso todo parece de juguete
local function real(c: any): any
	local g = c.R * 0.3 + c.G * 0.59 + c.B * 0.11
	return c:Lerp(C3.new(g, g, g), 0.1):Lerp(C3.new(0, 0, 0), 0.04)
end
-- Pieza normal. Con "vivo" lleva también el color que recupera cuando su barrio despierta.
local function pieza(cf: any, tam: any, color: any, mat: any?, vivo: any?, forma: any?, nombre: string?): any
	-- La ciudad dormida ya tiene color, solo que más apagado que cuando despierta
	if vivo and barrio > 0 and mat ~= M.Neon then color = color:Lerp(vivo, 0.6) end
	local p = Instance.new(if forma == "Cuna" then "WedgePart" else "Part")
	p.Name = nombre or "Pieza"
	p.Anchored = true
	p.Size, p.CFrame, p.Color, p.Material = tam, CF.new(corre, 0, 0) * sitio * cf, if mat == M.Neon then color else real(color), mat or M.Plaster
	if mat == M.Glass or mat == M.SmoothPlastic then p.Reflectance = 0.16 end
	if forma and forma ~= "Cuna" then p.Shape = forma end
	p.TopSurface, p.BottomSurface = Enum.SurfaceType.Smooth, Enum.SurfaceType.Smooth
	if vivo and barrio > 0 then
		p:SetAttribute("Vivo", if mat == M.Neon then vivo else real(real(vivo)))
		p:SetAttribute("Barrio", barrio)
		p:SetAttribute("Turno", math.floor(az(0.03, 0.97) * 100) / 100)
		p:AddTag("Pintable")
	end
	p.Parent = destino
	piezas += 1
	return p
end
local function caja(x: number, y: number, z: number, sx: number, sy: number, sz: number, color: any, mat: any?, vivo: any?)
	return pieza(CF.new(x, y, z), V(sx, sy, sz), color, mat, vivo)
end
local function sinTocar(p: any): any
	p.CanCollide, p.CanQuery, p.CanTouch = false, false, false
	return p
end
-- Objeto que se puede tirar o arrastrar con el coche
local function suelto(p: any): any
	p.Anchored = false
	p.CustomPhysicalProperties = roblox.PhysicalProperties.new(0.25, 0.5, 0.2)
	return p
end
local function rotulo(p: any, cara: any, texto: string, color: any)
	local g = Instance.new("SurfaceGui")
	g.Face, g.SizingMode, g.PixelsPerStud = cara, Enum.SurfaceGuiSizingMode.PixelsPerStud, 30
	g.LightInfluence = 0.6
	local t = Instance.new("TextLabel")
	t.Size, t.BackgroundTransparency, t.Text, t.TextColor3 = UDim2.fromScale(1, 1), 1, texto, color
	t.TextScaled = true
	t.FontFace = roblox.Font.new("rbxasset://fonts/families/HighwayGothic.json")
	t.Parent = g
	g.Parent = p
end

-- Coche quieto del mapa, con lo que hace falta para ponerle la carrocería curva en cada pantalla
local function coche(id: string, color: any, donde: any, tuneo: any?, vivo: any?)
	local fuera = destino
	local m = Instance.new("Model")
	m.Name = "CocheQuieto"
	m:SetAttribute("Coche", id)
	m:SetAttribute("Origen", CF.new(corre, 0, 0) * sitio * donde)
	m:AddTag("Coche")
	m.Parent = fuera
	destino = m
	Modelos.coche(id, color, function(cf, tam, c, mat, forma, nombre)
		return pieza(donde * cf, tam, c, mat, if vivo and nombre == "Chapa" and c == color then vivo else nil, forma, nombre)
	end, tuneo)
	destino = fuera
end

-- El lookAt de Lune devuelve el giro traspuesto (visto en la 0.10); este mira de verdad a "b"
local function mira(a: any, b: any): any
	local l = (b - a).Unit
	local r = l:Cross(V(0, 1, 0)).Unit
	local u = r:Cross(l)
	return CF.new(a.X, a.Y, a.Z, r.X, u.X, -l.X, r.Y, u.Y, -l.Y, r.Z, u.Z, -l.Z)
end

-- SUELO ----------------------------------------------------------------------
local ASFALTO, ACERA, BORDILLO = gris(74), C3.fromRGB(196, 184, 164), C3.fromRGB(214, 206, 190)
caja(0, -2, 0, 700, 4, 700, ASFALTO, M.Asphalt)
-- El muro que encierra la ciudad, con hueco al sur (almacén) y al este (carretera de la frontera)
for _, q in { { -349, 0, 0, 700 }, { 0, -349, 700, 0 }, { 349, -163, 0, 374 }, { 349, 227, 0, 246 }, { -256, 349, 188, 0 }, { 256, 349, 188, 0 }, { -163, 396, 0, 96 }, { 163, 396, 0, 96 }, { 0, 445, 330, 0 } } do
	local lx, lz = math.max(q[3], 4), math.max(q[4], 4)
	caja(q[1], 13, q[2], lx, 26, lz, C3.fromRGB(178, 166, 148), M.Concrete)
	caja(q[1], 26.6, q[2], lx + 2.4, 1.6, lz + 2.4, gris(112), M.Concrete)
	-- Por encima del muro no se salta
	local tope = caja(q[1], 90, q[2], lx, 126, lz, gris(200))
	tope.Transparency, tope.CanQuery, tope.CastShadow = 1, false, false
	local largo = math.max(q[3], q[4])
	for d = -largo / 2 + 12, largo / 2 - 12, 32 do
		local x, z = q[1] + (if q[3] > 0 then d else 0), q[2] + (if q[4] > 0 then d else 0)
		caja(x, 13.4, z, 6, 26.8, 6, gris(134), M.Concrete)
	end
end
-- Arboledas (el campo y los montes son terreno: ver Relieve)
local function pino(x: number, z: number)
	local h = az(9, 15)
	pieza(CF.new(x, h / 2 - 1.2, z) * CF.Angles(0, 0, math.pi / 2), V(h, 1.6, 1.6), hex("7A5538"), M.Wood, nil, Enum.PartType.Cylinder)
	-- Copa en faldas cada vez más estrechas, un poco ladeadas
	for e = 0, 5 do
		local d = (8.6 - e * 1.4) * az(0.9, 1.1)
		sinTocar(pieza(CF.new(x, h * 0.42 + e * 2.1, z) * CF.Angles(az(-0.1, 0.1), az(0, 3), math.pi / 2 + az(-0.1, 0.1)), V(1.5, d, d), hex(({ "35523A", "3F5F41", "486B47" })[e % 3 + 1]), M.LeafyGrass, nil, Enum.PartType.Cylinder))
	end
end
for n = 1, 230 do
	local a, r = az(0, math.pi * 2), az(400, 780)
	local x, z = math.cos(a) * r, math.sin(a) * r
	if n > 140 then x, z = az(370, 1400), (if n % 2 == 0 then -1 else 1) * az(200, 420) end
	-- Fuera del muro, de la carretera y del pueblo del otro lado
	if math.max(math.abs(x), math.abs(z)) > 372 and not (x > 330 and math.abs(z - 64) < (if x > 920 then 200 else 128)) and not (z > 330 and math.abs(x) < 185) then pino(x, z) end
end
-- Rayas de la calzada y pasos de cebra
local BLANCO = gris(214)
for k = 0, 5 do
	local c = (k - 2.5) * 128
	for t = -2, 2 do
		for d = -3, 3 do
			sinTocar(caja(c, 0.03, t * 128 + d * 13, 0.5, 0.08, 6, BLANCO))
			sinTocar(caja(t * 128 + d * 13, 0.03, c, 6, 0.08, 0.5, BLANCO))
		end
	end
	for j = 0, 5 do
		local z = (j - 2.5) * 128
		for r = -4, 4 do
			if j < 5 then sinTocar(caja(c + r * 2.7, 0.04, z + 17, 1.4, 0.08, 5, BLANCO)) end
			if k < 5 then sinTocar(caja(c + 17, 0.04, z + r * 2.7, 5, 0.08, 1.4, BLANCO)) end
		end
	end
end

-- EDIFICIOS --------------------------------------------------------------------
local LEMAS = { "REÍR: MULTA DE 50", "SILENCIO, POR FAVOR", "TRABAJA. DUERME. REPITE.", "¿HAS BOSTEZADO HOY?", "EL GRIS TE SIENTA BIEN", "PROHIBIDO SALTAR", "DENUNCIA UNA SONRISA" }
local LOCALES = { "SEGUROS", "GRAPAS", "PAPELERÍA", "CALCETINES", "IMPRESOS", "ARCHIVO", "TORNILLOS", "SELLOS", "CORTINAS", "TRÁMITES", "PELUSAS", "TIZAS" }
local nLocal, nLema = 0, 0

local function edificio(cx: number, cz: number, ancho: number, fondo: number, sx: number, sz: number, paleta: { string })
	local pisos = ({ 2, 2, 3, 3, 4, 5, 6 })[ent(1, 7)]
	local alto = 9 + pisos * 7
	local pared = gris(ent(128, 172))
	local vivo = hex(paleta[ent(1, #paleta)])
	local remate = gris(ent(196, 216))
	local vivo2 = vivo:Lerp(C3.new(1, 1, 1), 0.72)
	local y0 = 0.6
	-- Cuerpo y zócalo
	caja(cx, y0 + alto / 2, cz, ancho, alto, fondo, pared, if ent(0, 2) == 0 then M.Brick else M.Concrete, vivo)
	caja(cx, y0 + 0.8, cz, ancho + 0.8, 1.6, fondo + 0.8, gris(104), M.Slate)
	-- Cada planta: ventanas corridas con pilares por delante
	for p = 1, pisos do
		local y = y0 + 9 + (p - 1) * 7 + 3.4
		local v = caja(cx, y, cz, ancho + 0.3, 3.4, fondo + 0.3, gris(70), M.Glass, C3.fromRGB(110, 190, 235))
		v.Reflectance = 0.12
		caja(cx, y - 2, cz, ancho + 1, 0.45, fondo + 1, remate, nil, vivo2)
	end
	local n = 4
	for e = 0, n do
		local x = cx - ancho / 2 + ancho * e / n
		local z = cz - fondo / 2 + fondo * e / n
		local h = pisos * 7
		for _, s in { -1, 1 } do
			caja(x, y0 + 9 + h / 2, cz + s * fondo / 2, 1.5, h, 0.7, pared, nil, vivo)
			if e > 0 and e < n then caja(cx + s * ancho / 2, y0 + 9 + h / 2, z, 0.7, h, 1.5, pared, nil, vivo) end
		end
	end
	-- Cornisa y azotea
	local yt = y0 + alto
	caja(cx, yt + 0.4, cz, ancho + 2, 0.8, fondo + 2, remate, nil, vivo2)
	for _, s in { -1, 1 } do
		caja(cx, yt + 1.7, cz + s * (fondo / 2 + 0.5), ancho + 2, 1.8, 0.8, pared, nil, vivo)
		caja(cx + s * (ancho / 2 + 0.5), yt + 1.7, cz, 0.8, 1.8, fondo + 0.2, pared, nil, vivo)
	end
	local ot = ent(1, 4)
	if ot == 1 then -- depósito de agua
		for _, a in { -1.6, 1.6 } do for _, b in { -1.6, 1.6 } do caja(cx + a, yt + 3, cz + b, 0.4, 5, 0.4, gris(90), M.Metal) end end
		pieza(CF.new(cx, yt + 8, cz) * CF.Angles(0, 0, math.pi / 2), V(5.5, 6, 6), gris(140), M.WoodPlanks, hex("C8874A"), Enum.PartType.Cylinder)
		pieza(CF.new(cx, yt + 11, cz) * CF.Angles(0, 0, math.pi / 2), V(0.8, 6.8, 6.8), gris(110), nil, hex("8C4A3C"), Enum.PartType.Cylinder)
	elseif ot == 2 then -- aire acondicionado y caseta
		caja(cx - 6, yt + 2, cz + 4, 5, 3, 4, gris(170), M.Metal)
		caja(cx - 6, yt + 2, cz - 3, 5, 3, 4, gris(170), M.Metal)
		caja(cx + 6, yt + 4, cz, 8, 7, 9, pared, nil, vivo2)
		sinTocar(caja(cx + 6, yt + 3, cz - 4.6, 3, 5, 0.3, gris(80), nil, vivo))
	elseif ot == 3 then -- cartel con lema
		nLema = nLema % #LEMAS + 1
		for _, a in { -8, 8 } do caja(cx + a, yt + 4.5, cz, 0.7, 8, 0.7, gris(80), M.Metal) end
		local c = caja(cx, yt + 9, cz, 24, 9, 0.9, gris(226), nil, vivo2)
		rotulo(c, Enum.NormalId.Front, LEMAS[nLema], gris(46))
		rotulo(c, Enum.NormalId.Back, LEMAS[nLema], gris(46))
	else -- huerto seco que florece
		for a = -1, 1 do
			caja(cx + a * 8, yt + 1.6, cz, 5, 1.6, 14, gris(120), M.WoodPlanks, hex("B07A4A"))
			for b = -1, 1 do sinTocar(pieza(CF.new(cx + a * 8, yt + 3.2, cz + b * 4.4), V(3.6, 3, 3.6), gris(132), M.Grass, hex(paleta[ent(1, #paleta)]), Enum.PartType.Ball)) end
		end
	end
	-- Bajos: escaparate, puerta, toldo y rótulo hacia las dos calles
	nLocal = nLocal % #LOCALES + 1
	local nombre = LOCALES[nLocal]
	for _, l in { { 0, sz }, { sx, 0 } } do
		local lado = if l[1] ~= 0 then fondo else ancho
		local base = CF.new(cx + l[1] * ancho / 2, y0, cz + l[2] * fondo / 2) * CF.Angles(0, if l[1] ~= 0 then -l[1] * math.pi / 2 else (if l[2] > 0 then math.pi else 0), 0)
		-- frente del local en -Z de "base"
		sinTocar(pieza(base * CF.new(-lado * 0.2, 3.9, -0.12), V(lado * 0.46, 5, 0.3), gris(62), M.Glass, C3.fromRGB(255, 226, 150)))
		sinTocar(pieza(base * CF.new(lado * 0.25, 3.4, -0.15), V(4.4, 6.6, 0.4), gris(84), M.Wood, vivo2))
		sinTocar(pieza(base * CF.new(lado * 0.25 + 1.4, 3.3, -0.42), V(0.3, 0.8, 0.2), gris(210), M.Metal))
		local toldo = 7
		for k = 0, toldo - 1 do
			local w = lado * 0.5 / toldo
			sinTocar(pieza(base * CF.new(-lado * 0.45 + w * (k + 0.5), 7.2, -1.8) * CF.Angles(-0.42, 0, 0), V(w, 0.25, 4), if k % 2 == 0 then gris(116) else gris(205), M.Fabric, if k % 2 == 0 then vivo else C3.fromRGB(255, 250, 240)))
		end
		local r = sinTocar(pieza(base * CF.new(lado * 0.02, 8.7, -0.35), V(lado * 0.62, 2.1, 0.5), gris(60), nil, vivo:Lerp(C3.new(0, 0, 0), 0.45)))
		rotulo(r, Enum.NormalId.Front, nombre, gris(240))
	end
	-- Escalera de incendios en el callejón: sube a los tejados
	if pisos <= 3 then
		local t = Instance.new("TrussPart")
		t.Name, t.Anchored, t.Size, t.Color, t.Material = "Escalera", true, V(2, math.ceil((alto + 2) / 2) * 2, 2), gris(120), M.Metal
		t.CFrame = CF.new(cx - sx * (ancho / 2 + 1.1), y0 + t.Size.Y / 2, cz + sz * 6)
		t.Parent = destino
		-- hueco para salir a la azotea
		caja(cx - sx * (ancho / 2 - 1.5), yt + 0.9, cz + sz * 6, 4, 0.3, 4, gris(130), M.DiamondPlate)
	end
end

local function farola(x: number, z: number, gx: number, gz: number)
	pieza(CF.new(x, 6.6, z) * CF.Angles(0, 0, math.pi / 2), V(12, 0.7, 0.7), gris(66), M.Metal, nil, Enum.PartType.Cylinder)
	caja(x + gx * 1.6, 12.6, z + gz * 1.6, 0.5 + math.abs(gx) * 3.4, 0.45, 0.5 + math.abs(gz) * 3.4, gris(66), M.Metal)
	local l = sinTocar(caja(x + gx * 3, 12.2, z + gz * 3, 1.5, 0.5, 1.5, gris(235), M.Neon, C3.fromRGB(255, 224, 150)))
	l.Name = "Bombilla"
end
local function arbol(x: number, z: number, paleta: { string })
	local h = az(5, 7)
	pieza(CF.new(x, 0.6 + h / 2, z) * CF.Angles(0, 0, math.pi / 2), V(h, 1.1, 1.1), gris(92), M.Wood, hex("8A5A3B"), Enum.PartType.Cylinder)
	local copa = hex(({ "4F7A3E", "5C8646", "6B8F45", "7A9A4C" })[ent(1, 4)])
	-- Ramas y copa de varios racimos
	for k = 1, 3 do
		local a = k * 2.1 + az(0, 1)
		pieza(CF.new(x, 0.6 + h * 0.82, z) * CF.Angles(0, a, 0) * CF.Angles(0, 0, 0.9) * CF.new(1.5, 0, 0), V(3.4, 0.45, 0.45), gris(88), M.Wood, hex("7A5538"), Enum.PartType.Cylinder)
	end
	for k = 1, 7 do
		local a, d = k * 2.4, if k == 7 then 0 else az(1.4, 2.4)
		local t = az(3.2, 4.6)
		sinTocar(pieza(CF.new(x + math.cos(a) * d, 0.6 + h + 0.6 + (k % 3) * 1.25, z + math.sin(a) * d) * CF.Angles(az(0, 3), az(0, 3), 0), V(t, t, t), gris(104 + k * 5), M.LeafyGrass, copa:Lerp(C3.new(0, 0, 0), az(0, 0.25)), Enum.PartType.Ball))
	end
	caja(x, 0.66, z, 4.4, 0.2, 4.4, gris(110), M.Ground, hex("7A5230"))
end
local function banco(x: number, z: number, giro: number)
	local b = CF.new(x, 0.6, z) * CF.Angles(0, giro, 0)
	pieza(b * CF.new(0, 1.5, 0), V(6, 0.35, 1.8), gris(136), M.WoodPlanks, hex("D98E4A"))
	pieza(b * CF.new(0, 2.7, 0.9) * CF.Angles(0.15, 0, 0), V(6, 1.6, 0.3), gris(136), M.WoodPlanks, hex("D98E4A"))
	for _, s in { -2.4, 2.4 } do pieza(b * CF.new(s, 0.75, 0), V(0.4, 1.5, 1.6), gris(70), M.Metal) end
end
local function aparcado(cf: any, paleta: { string })
	local vivo = hex(paleta[ent(1, #paleta)])
	coche(({ "utilitario", "utilitario", "furgoneta", "deportivo" })[ent(1, 4)], gris(ent(110, 185)), cf, nil, vivo)
end

-- MANZANAS ---------------------------------------------------------------------
for f = 0, 4 do
	for c = 0, 4 do
		local o = Ciudad.manzana(c, f)
		barrio = Ciudad.PLANO[f + 1][c + 1]
		local b = Ciudad.BARRIOS[barrio]
		local paleta = b and b.colores or { "FF6B6B", "FFD93D", "6BCB77", "4D96FF" }
		destino = Instance.new("Folder")
		destino.Name = "Manzana" .. c .. f
		destino.Parent = raiz
		caja(o.X, 0.3, o.Z, 100, 0.6, 100, ACERA, M.Pavement)
		for _, s in { -1, 1 } do
			caja(o.X, 0.36, o.Z + s * 50, 100.8, 0.72, 0.8, BORDILLO, M.Concrete)
			caja(o.X + s * 50, 0.36, o.Z, 0.8, 0.72, 100.8, BORDILLO, M.Concrete)
		end
		local taller = c == 3 and f == 3
		for _, s in { -1, 1 } do
			farola(o.X + s * 47.5, o.Z + 24, s, 0)
			arbol(o.X + s * 46, o.Z - 20, paleta)
			-- Delante del taller, la entrada queda libre para los coches
			if not (taller and s < 0) then
				farola(o.X - 24, o.Z + s * 47.5, 0, s)
				arbol(o.X + 20, o.Z + s * 46, paleta)
				banco(o.X, o.Z + s * 45.6, if s > 0 then 0 else math.pi)
			end
		end
		local comisaria = c == 2 and f == 0
		local guarida = (c == 0 and f == 4) or (c == 4 and f == 0)
		if not (c == 2 and f == 2) and not comisaria and not taller then
			for _, sx in { -1, 1 } do
				for _, sz in { -1, 1 } do
					if not (guarida) then edificio(o.X + sx * 24.5, o.Z + sz * 24.5, 35, 35, sx, sz, paleta) end
				end
			end
			if not guarida and ent(0, 9) < 8 then
				aparcado(CF.new(o.X + ent(-20, 20), 0, o.Z + 57) * CF.Angles(0, math.pi / 2, 0), paleta)
				aparcado(CF.new(o.X - 57, 0, o.Z + ent(-20, 20)), paleta)
			end
		end
		if taller then
			-- Taller de tuneo: tres plazas abiertas a la calle que lleva a la frontera
			local N, R, A = C3.fromRGB(104, 92, 168), C3.fromRGB(255, 60, 180), C3.fromRGB(60, 220, 255)
			local q = Ciudad.TUNEO
			caja(o.X, 0.7, o.Z - 14, 84, 0.3, 68, gris(70), M.Asphalt)
			caja(q.X, 10, q.Z + 22, 74, 20, 2, N, M.Brick)
			for _, sx in { -1, 1 } do caja(q.X + sx * 37, 10, q.Z + 1, 2, 20, 44, N, M.Brick) end
			for _, sx in { -11, 11 } do caja(q.X + sx, 9, q.Z + 6, 1.2, 18, 32, gris(60), M.Metal) end
			caja(q.X, 20.6, q.Z + 1, 78, 1.6, 48, C3.fromRGB(74, 66, 124), M.Metal)
			caja(q.X, 17.6, q.Z - 21, 74, 4.4, 1.6, N, M.Metal)
			for _, y in { 15.2, 20.2 } do sinTocar(caja(q.X, y, q.Z - 22, 74, 0.4, 0.4, if y > 16 then R else A, M.Neon)) end
			for _, sx in { -1, 1 } do sinTocar(caja(q.X + sx * 37, 8, q.Z - 21.4, 0.5, 15, 0.5, R, M.Neon)) end
			for k = -1, 1 do
				local x = q.X + k * 22
				local col = ({ hex("FF6B6B"), hex("FFD166"), hex("5AD2F0") })[k + 2]
				-- Plataforma redonda con aro de luz, y focos
				pieza(CF.new(x, 0.95, q.Z) * CF.Angles(0, 0, math.pi / 2), V(0.3, 20, 20), gris(52), M.DiamondPlate, nil, Enum.PartType.Cylinder)
				for n = 0, 15 do
					local a = n / 16 * math.pi * 2
					sinTocar(pieza(CF.new(x + math.cos(a) * 9.7, 1.12, q.Z + math.sin(a) * 9.7) * CF.Angles(0, -a, 0), V(0.4, 0.14, 3.6), col, M.Neon))
				end
				local foco = sinTocar(caja(x, 19.4, q.Z, 12, 0.4, 2, C3.fromRGB(250, 246, 255), M.Neon))
				local luz = Instance.new("PointLight")
				luz.Range, luz.Brightness, luz.Color = 34, 1.6, C3.fromRGB(255, 236, 250)
				luz.Parent = foco
				-- Estantería con botes de pintura, ruedas y alerones colgados
				caja(x, 5, q.Z + 19, 16, 0.5, 3, gris(120), M.Metal)
				caja(x, 9, q.Z + 19, 16, 0.5, 3, gris(120), M.Metal)
				for n = 0, 5 do
					pieza(CF.new(x - 6 + n * 2.4, 6.3, q.Z + 19) * CF.Angles(0, 0, math.pi / 2), V(2, 1.7, 1.7), hex(({ "FF5A5F", "FFC432", "46C86E", "3CBEF0", "AA6EEB", "F4F1E8" })[n + 1]), M.Metal, nil, Enum.PartType.Cylinder)
				end
				for n = 0, 3 do pieza(CF.new(x - 5 + n * 3.4, 10.8, q.Z + 19) * CF.Angles(0, math.pi / 2, 0), V(1.2, 3, 3), gris(36), nil, nil, Enum.PartType.Cylinder) end
				caja(x, 14, q.Z + 20.4, 12, 0.4, 2.4, col)
			end
			local c1 = caja(q.X, 26, q.Z - 20, 56, 8, 1.4, C3.fromRGB(28, 26, 46))
			rotulo(c1, Enum.NormalId.Front, "TALLER DE TUNEO", C3.fromRGB(255, 120, 210))
			for _, y in { 21.8, 30.2 } do sinTocar(caja(q.X, y, q.Z - 20.8, 57, 0.4, 0.4, A, M.Neon)) end
			-- Un coche de muestra en la acera
			coche("deportivo", hex("AA6EEB"), CF.new(o.X, 0.7, o.Z + 34) * CF.Angles(0, 1.2, 0), { neon = { color = R }, llantas = { color = A, luz = true }, aleron = { id = "a_doble", color = R } })
			for _, sx in { -36, 36 } do arbol(o.X + sx, o.Z + 32, paleta) end
		end
		if guarida then
			-- Nave abierta por dos lados, con el tejado a la vista
			local P = hex("FF8FAB")
			for _, sx in { -1, 1 } do for _, sz in { -1, 1 } do caja(o.X + sx * 21, 9.6, o.Z + sz * 21, 2.4, 18, 2.4, gris(110), M.Brick, P) end end
			caja(o.X, 9.6, o.Z - 21, 40, 18, 1.4, gris(142), M.Brick, P)
			caja(o.X - 21, 9.6, o.Z, 1.4, 18, 40, gris(142), M.Brick, P)
			caja(o.X, 18.9, o.Z, 47, 1.2, 47, gris(96), M.Metal, hex("4D96FF"))
			for k = -2, 2 do caja(o.X + k * 9, 20.4, o.Z, 1, 2, 47, gris(120), M.Metal, hex("4D96FF")) end
			local cartel = caja(o.X, 16.2, o.Z + 22.4, 30, 4, 0.8, gris(60), nil, hex("B23A6B"))
			rotulo(cartel, Enum.NormalId.Back, "LAVANDERÍA SIN ESPUMA", gris(240))
			for k = -1, 1 do
				caja(o.X + k * 9, 4, o.Z - 17.5, 7, 6.8, 5, gris(205), M.Metal)
				pieza(CF.new(o.X + k * 9, 4, o.Z - 14.9) * CF.Angles(0, math.pi / 2, 0), V(0.4, 4.6, 4.6), gris(70), M.Glass, C3.fromRGB(110, 210, 240), Enum.PartType.Cylinder)
			end
			local circulo = sinTocar(pieza(CF.new(o.X, 0.68, o.Z) * CF.Angles(0, 0, math.pi / 2), V(0.16, 30, 30), C3.fromRGB(70, 214, 150), M.Neon, nil, Enum.PartType.Cylinder, "Guarida"))
			circulo.Transparency = 0.55
			-- Alrededor, un aparcamiento con cajas
			for k = 1, 9 do
				local a = k * 0.7
				caja(o.X + math.cos(a) * 34, 2.1, o.Z + math.sin(a) * 34, 3.4, 3, 3.4, gris(124), M.WoodPlanks, hex("C98B52"))
			end
			aparcado(CF.new(o.X + 34, 0.6, o.Z - 30), paleta)
			aparcado(CF.new(o.X - 34, 0.6, o.Z + 30) * CF.Angles(0, 0.4, 0), paleta)
		elseif comisaria then
			local A, B = gris(138), hex("4D7BE0")
			caja(o.X, 14.6, o.Z - 20, 84, 28, 1.5, A, M.Concrete, B)
			for _, s in { -1, 1 } do caja(o.X + s * 42, 14.6, o.Z - 4, 1.5, 28, 33, A, M.Concrete, B) end
			-- Calabozos: fondo, techo y rejas
			caja(o.X, 0.9, o.Z - 28, 84, 0.6, 17, gris(96), M.Concrete)
			caja(o.X, 14.6, o.Z - 36.6, 84, 28, 1.5, gris(110), M.Concrete, B)
			for k = -2, 2 do caja(o.X + k * 20, 7, o.Z - 28, 1, 13, 17, gris(120), M.Concrete) end
			for _, s in { -1, 1 } do caja(o.X + s * 42, 14.6, o.Z - 28, 1.5, 28, 18, A, M.Concrete, B) end
			caja(o.X, 14, o.Z - 28, 84, 1, 17, gris(100), M.Concrete)
			-- Vestíbulo con techo y columnas, abierto a la calle
			caja(o.X, 28.9, o.Z - 12, 90, 1.4, 54, gris(200), M.Concrete, hex("DCE7FF"))
			for k = -3, 3 do pieza(CF.new(o.X + k * 12.5, 14.6, o.Z + 13) * CF.Angles(0, 0, math.pi / 2), V(28, 3, 3), gris(206), M.Marble, nil, Enum.PartType.Cylinder) end
			caja(o.X, 32.5, o.Z + 13, 60, 6, 1.6, gris(56), nil, hex("22346E"))
			local cartel = caja(o.X, 32.5, o.Z + 14, 58, 5, 0.6, gris(48), nil, hex("22346E"))
			rotulo(cartel, Enum.NormalId.Back, "BRIGADA CONTRA LA RISA", gris(244))
			caja(o.X, 3, o.Z - 14, 18, 4.8, 3, gris(120), M.Wood, hex("9C6B44"))
			for k = 0, 2 do caja(o.X, 0.75 + k * 0.01, o.Z + 18 + k * 3, 70 - k * 4, 0.4, 3, gris(190), M.Concrete) end
			for _, s in { -1, 1 } do
				caja(o.X + s * 34, 12, o.Z + 30, 0.7, 23, 0.7, gris(180), M.Metal)
				sinTocar(caja(o.X + s * 34 + 4.5, 20.5, o.Z + 30, 8, 5.4, 0.25, gris(150), M.Fabric, B))
				coche("patrulla", C3.fromRGB(30, 42, 78), CF.new(o.X + s * 22, 0.6, o.Z + 36) * CF.Angles(0, s * 1.2, 0))
			end
		elseif c == 2 and f == 2 then
			-- Plaza: estatua de un bostezo, fuente seca y césped
			destino.Name = "Plaza"
			barrio = 6
			for _, q in { { -1, -1 }, { 1, -1 }, { -1, 1 }, { 1, 1 } } do
				caja(o.X + q[1] * 25, 0.75, o.Z + q[2] * 25, 30, 0.4, 30, gris(128), M.Grass, hex("7BC86C"))
				arbol(o.X + q[1] * 18, o.Z + q[2] * 18, paleta)
				arbol(o.X + q[1] * 32, o.Z + q[2] * 30, paleta)
				banco(o.X + q[1] * 9, o.Z + q[2] * 12, if q[2] > 0 then 0 else math.pi)
			end
			pieza(CF.new(o.X, 1.2, o.Z) * CF.Angles(0, 0, math.pi / 2), V(1.6, 22, 22), gris(176), M.Marble, nil, Enum.PartType.Cylinder)
			pieza(CF.new(o.X, 2.1, o.Z) * CF.Angles(0, 0, math.pi / 2), V(0.4, 19, 19), gris(96), M.Glass, hex("5AD2F0"), Enum.PartType.Cylinder)
			pieza(CF.new(o.X, 4.6, o.Z) * CF.Angles(0, 0, math.pi / 2), V(6, 7, 7), gris(168), M.Marble, nil, Enum.PartType.Cylinder)
			local E, EV = gris(150), hex("FFD166")
			caja(o.X, 12, o.Z, 6, 9, 4, E, M.Marble, EV)
			pieza(CF.new(o.X, 20, o.Z), V(7.5, 7.5, 7.5), E, M.Marble, EV, Enum.PartType.Ball)
			pieza(CF.new(o.X, 19.4, o.Z + 3.1), V(3.2, 3.8, 1.8), gris(50), nil, hex("D1495B"), Enum.PartType.Ball)
			for _, s in { -1, 1 } do
				caja(o.X + s * 1.5, 21.6, o.Z + 3.3, 1.5, 0.35, 0.6, gris(50))
				pieza(CF.new(o.X + s * 4.6, 16, o.Z) * CF.Angles(0, 0, s * 2.5), V(2, 8, 2.2), E, M.Marble, EV)
			end
			local pl = caja(o.X, 4.4, o.Z + 3.6, 5.6, 1.8, 0.4, gris(60), M.Metal)
			rotulo(pl, Enum.NormalId.Back, "AL GRAN BOSTEZO", gris(236))
		end
	end
end
barrio = 0

-- ALMACÉN ---------------------------------------------------------------------
destino = Instance.new("Folder")
destino.Name = "Almacen"
destino.Parent = raiz
local MADERA = C3.fromRGB(150, 122, 98)
local CHAPA = C3.fromRGB(150, 158, 170)
local CONT = { "FF6B6B", "4D96FF", "FFD166", "2EC4B6", "C77DFF" }
local function nave(nombre: string, chapa: any, tejado: any)
	-- Nave abierta hacia la ciudad: tres paredes de chapa y techo a dos aguas
	for _, s in { -1, 1 } do
		caja(s * 49, 11, 397, 2, 21, 84, chapa, M.CorrodedMetal)
		for z = 358, 436, 13 do caja(s * 47.6, 11, z, 1, 21, 1.2, gris(96), M.Metal) end
		pieza(CF.new(s * 25, 26, 397) * CF.Angles(0, 0, -s * 0.19), V(52, 1.2, 88), tejado, M.Metal)
		caja(s * 25, 23.6, 355, 48, 4, 1.4, chapa, M.Metal)
		caja(s * 34, 12, 355, 30, 20, 1.4, chapa, M.Metal)
	end
	caja(0, 13, 439, 100, 26, 2, chapa, M.Metal)
	for x = -36, 36, 24 do caja(x, 21.6, 397, 1, 1, 84, gris(84), M.Metal) end
	for x = -24, 24, 24 do for z = 372, 424, 26 do sinTocar(caja(x, 21, z, 9, 0.4, 1.6, C3.fromRGB(255, 236, 190), M.Neon)) end end
	local letrero = caja(0, 28.6, 351.6, 52, 6.4, 1.2, C3.fromRGB(44, 38, 66))
	rotulo(letrero, Enum.NormalId.Front, nombre, C3.fromRGB(255, 226, 150))
	for k, q in { { -38, 376, 0 }, { -38, 376, 1 }, { -38, 408, 0 }, { 38, 380, 0 }, { 38, 412, 0 }, { 38, 412, 1 } } do
		local col = hex(CONT[k % #CONT + 1])
		caja(q[1], 5.1 + q[3] * 9, q[2], 11, 9, 26, col, M.CorrodedMetal)
		for z = -5, 5 do caja(q[1], 5.1 + q[3] * 9, q[2] + z * 2.4, 11.4, 8.4, 0.7, col:Lerp(C3.new(0, 0, 0), 0.12), M.Metal) end
	end
	for k = 1, 14 do
		local a, b2 = az(-26, 26), az(414, 434)
		local t = az(2.6, 4.4)
		pieza(CF.new(a, 0.6 + t / 2, b2) * CF.Angles(0, az(0, 1.5), 0), V(t, t, t), if k % 3 == 0 then hex("D9A45B") else hex("B98249"), M.WoodPlanks)
	end
end
-- El almacén viejo, al fondo de la ciudad: aquí está quien mejor paga
caja(0, 0.1, 390, 324, 1, 108, C3.fromRGB(150, 142, 130), M.Concrete)
nave("ALMACÉN DE GRAPAS", CHAPA, hex("B5533C"))
for k, q in { { -78, 372, 0 }, { -78, 372, 1 }, { -100, 372, 0 }, { -132, 404, 0 }, { -110, 404, 0 }, { -110, 404, 1 }, { 80, 408, 0 }, { 80, 408, 1 }, { 104, 408, 0 }, { 140, 380, 0 } } do
	local col = hex(CONT[k % #CONT + 1])
	caja(q[1], 5.1 + q[3] * 9, q[2], 11, 9, 26, col, M.CorrodedMetal)
	for z = -5, 5 do caja(q[1], 5.1 + q[3] * 9, q[2] + z * 2.4, 11.4, 8.4, 0.7, col:Lerp(C3.new(0, 0, 0), 0.12), M.Metal) end
end
for k = 0, 2 do coche(if k == 1 then "furgoneta" else "utilitario", hex(CONT[k + 1]), CF.new(70 + k * 14, 0.6, 364) * CF.Angles(0, 0.3, 0)) end

-- EL PUEBLO DEL OTRO LADO -----------------------------------------------------------
destino = Instance.new("Folder")
destino.Name = "Pueblo"
destino.Parent = raiz
-- Suelo, calle de entrada y setos, en coordenadas del mundo
caja(1213, 0.1, 64, 34, 1, 328, C3.fromRGB(196, 164, 122), M.Pavement)
for z = -88, 216, 16 do sinTocar(caja(1213, 0.63, z, 0.6, 0.08, 7, C3.fromRGB(255, 244, 214))) end
local function seto(x: number, z: number, lx: number, lz: number)
	local largo = math.max(lx, lz)
	local n = math.max(1, math.floor(largo / 12))
	for k = 0, n - 1 do
		local d = -largo / 2 + largo / n * (k + 0.5)
		caja(x + (if lx > lz then d else 0), 4.8, z + (if lz >= lx then d else 0), if lx > lz then largo / n else lx, 9.6 + (k % 2) * 0.8, if lz >= lx then largo / n else lz, hex(if k % 2 == 0 then "4E9A4A" else "5DAE55"), M.LeafyGrass)
	end
	local tope = caja(x, 84, z, lx, 150, lz, gris(200))
	tope.Transparency, tope.CanQuery, tope.CastShadow = 1, false, false
end
seto(1270, -101, 148, 4)
seto(1270, 229, 148, 4)
seto(1343, 64, 4, 334)
seto(1197, 202, 4, 52)
seto(1197, -92, 4, 18)
seto(1197, -60, 4, 20)
-- El agujero: arco de ramas y postes que no dejan pasar coches
for k = 0, 2 do caja(1197, 2, -80.5 + k * 4.5, 0.8, 4, 0.8, hex("8A6242"), M.Wood) end
caja(1197, 11.5, -76, 4.4, 6, 15, hex("4E9A4A"), M.LeafyGrass)
-- Senda por fuera del muro, con sitios donde esconderse
seto(1067, -103, 256, 4)
seto(939, -76, 4, 56)
sinTocar(caja(1072, 0.06, -76, 244, 0.12, 9, hex("A8834F"), M.Ground))
for k = 0, 13 do
	local x, z = 960 + k * 17, if k % 2 == 0 then -92 else -59
	if k % 3 == 0 then
		caja(x, 2.6, z, 6, 5, 5, hex("C98B52"), M.WoodPlanks)
		caja(x + 3, 1.6, z + 4.6, 3.4, 3.2, 3.4, hex("B9783F"), M.WoodPlanks)
	elseif k % 3 == 1 then
		pieza(CF.new(x, 1.6, z) * CF.Angles(0.3, k, 0.2), V(8, 6, 6), gris(150), M.Slate)
	else
		for a = 0, 2 do sinTocar(pieza(CF.new(x + a * 2.6 - 2.6, 1.8, z + (a % 2) * 2), V(5, 4.6, 5), hex(if a == 1 then "5DAE55" else "3F8241"), M.LeafyGrass, nil, Enum.PartType.Ball)) end
	end
end
-- Torres de los focos
for _, c in Ciudad.FOCOS do
	for _, a in { -2.4, 2.4 } do for _, b in { -2.4, 2.4 } do caja(c.X + a, 14, -43 + b, 0.8, 28, 0.8, gris(84), M.Metal) end end
	caja(c.X, 28.4, -43, 8, 1, 8, gris(110), M.Metal)
	pieza(CF.new(c.X, 30.4, -44) * CF.Angles(0.7, 0, 0), V(3, 3, 4), hex("33519E"), M.Metal)
end
-- Casas de colores alrededor: aquí nunca se prohibió nada
local function casa(cf: any, k: number)
	local col = hex(CONT[k % #CONT + 1])
	local h = 11 + (k * 5 % 3) * 4
	pieza(cf * CF.new(0, h / 2, 0), V(18, h, 14), col:Lerp(C3.new(1, 1, 1), 0.22), M.Plaster)
	for _, s in { -1, 1 } do pieza(cf * CF.new(s * 5, h + 3, 0) * CF.Angles(0, -s * math.pi / 2, 0), V(16, 6, 10), hex(if k % 2 == 0 then "D1495B" else "C8693A"), M.ClayRoofTiles, nil, "Cuna") end
	for p = 0, math.floor(h / 6) - 1 do
		for _, s in { -5.4, 0, 5.4 } do
			pieza(cf * CF.new(s, 4.6 + p * 5.4, -7.1), V(3, 3.2, 0.3), C3.fromRGB(255, 236, 170), M.Neon)
			pieza(cf * CF.new(s, 2.6 + p * 5.4, -7.5), V(3.8, 0.8, 1), hex(CONT[(k + p + 2) % #CONT + 1]), M.WoodPlanks)
		end
	end
end
for k = 0, 12 do
	local z = -88 + k * 25.4
	casa(mira(V(1355, 0.2, z), V(0, 0.2, z)), k)
end
for k = 0, 5 do
	local x = 1210 + k * 25
	casa(mira(V(x, 0.2, -113), V(x, 0.2, 0)), k + 3)
	casa(mira(V(x, 0.2, 241), V(x, 0.2, 0)), k + 1)
end
-- Guirnaldas de lado a lado de la calle
for f = 0, 6 do
	local z = -72 + f * 45
	for k = 0, 10 do
		local u = k / 10
		sinTocar(pieza(CF.new(1200 + u * 28, 17 - math.sin(u * math.pi) * 3.4, z), V(1.1, 1.1, 1.1), hex(({ "FFCD28", "FF698C", "3CBEF0", "AA6EEB", "46C86E" })[(k + f) % 5 + 1]), M.Neon, nil, Enum.PartType.Ball))
	end
	for _, x in { 1199.6, 1228.4 } do caja(x, 9, z, 0.7, 17, 0.7, hex("8A6242"), M.Wood) end
end
sitio = Ciudad.SALIDA
caja(0, 0.1, 390, 324, 1, 108, C3.fromRGB(206, 178, 138), M.Pavement)
nave("COSAS SIN IMPORTANCIA", hex("E9A23B"), hex("2A9D8F"))
local circulo = sinTocar(pieza(CF.new(0, 0.68, 366) * CF.Angles(0, 0, math.pi / 2), V(0.16, 30, 30), C3.fromRGB(70, 214, 150), M.Neon, nil, Enum.PartType.Cylinder, "Guarida"))
circulo.Transparency = 0.55
-- Puesto de la proveedora
caja(0, 2.3, 399, 14, 3.4, 3, C3.fromRGB(196, 140, 84), M.WoodPlanks)
for _, s in { -1, 1 } do caja(s * 7.4, 6.4, 400, 0.6, 12, 0.6, C3.fromRGB(120, 84, 56), M.Wood) end
for k = -3, 3 do pieza(CF.new(k * 2.3, 12.4, 398.4) * CF.Angles(0.22, 0, 0), V(2.3, 0.3, 9), if k % 2 == 0 then hex("FF5A5F") else C3.fromRGB(255, 246, 232), M.Fabric) end
local GOZO = { "FFCD28", "FF698C", "3CBEF0", "AA6EEB", "46C86E", "C8D7EB" }
for k = 1, 6 do pieza(CF.new(-7.6 + k * 2.2, 4.9, 399), V(1.6, 1.6, 1.6), hex(GOZO[k]), nil, nil, Enum.PartType.Ball) end
local lona = caja(0, 15.4, 397, 15, 4.4, 0.5, MADERA:Lerp(C3.new(0, 0, 0), 0.6))
rotulo(lona, Enum.NormalId.Front, "PATOS, CONFETI Y BUEN HUMOR", C3.fromRGB(255, 226, 150))

-- GARAJES -----------------------------------------------------------------------
-- Cuatro plazas abiertas con el coche dentro; al sacarlo aparece delante, listo para salir
caja(-105, 0.7, 372, 100, 0.3, 40, gris(92), M.Asphalt)
caja(-105, 9, 435, 92, 17, 2, hex("5C6B8A"), M.Brick)
caja(-105, 18.4, 413, 96, 1.6, 48, hex("37435E"), M.Metal)
caja(-105, 15.6, 390, 92, 5, 2, hex("5C6B8A"), M.Brick)
for k = 0, 4 do caja(-61 - k * 22, 9, 413, 2, 17, 45, hex("5C6B8A"), M.Brick) end
for k, g in Ciudad.GARAJES do
	local c = Config.busca(g.id)
	caja(g.x, 0.75, 412, 19, 0.3, 42, c.color:Lerp(C3.new(1, 1, 1), 0.55), M.Concrete)
	for n = 0, 3 do caja(g.x, 13.6 + n * 0.55, 392 + n * 0.5, 19.4, 0.5, 0.6, gris(196 - n * 10), M.Metal) end
	coche(g.id, c.color, CF.new(g.x, 0.9, 413))
	sinTocar(caja(g.x, 17.3, 408, 10, 0.4, 1.6, C3.fromRGB(255, 240, 205), M.Neon))
	-- Herramientas y ruedas en la pared
	pieza(CF.new(g.x - 6, 6, 433.4) * CF.Angles(0, math.pi / 2, 0), V(1, 4, 4), gris(40), nil, nil, Enum.PartType.Cylinder)
	caja(g.x + 4, 3, 432, 8, 4.4, 3, if k % 2 == 0 then hex("E63946") else hex("2A9D8F"), M.Metal)
	for l = -1, 1, 2 do sinTocar(caja(g.x + l * 8, 0.88, 372, 0.6, 0.1, 30, C3.fromRGB(255, 214, 90))) end
end
local garaje = caja(-105, 23.4, 389, 60, 7, 1.4, C3.fromRGB(255, 196, 50))
rotulo(garaje, Enum.NormalId.Front, "GARAJES", C3.fromRGB(30, 32, 48))
-- MERCADO ------------------------------------------------------------------------
local BLANCA = C3.fromRGB(255, 248, 236)
caja(110, 0.7, 406, 100, 0.3, 72, hex("B9A58F"), M.Cobblestone)
local function producto(que: string, cf: any, color: any)
	local B, L = Enum.PartType.Ball, Enum.PartType.Cylinder
	if que == "pato" then
		pieza(cf * CF.new(0, 1.4, 0), V(3.2, 2.8, 3.6), color, nil, nil, B)
		pieza(cf * CF.new(0, 3.3, -0.9), V(2, 2, 2), color, nil, nil, B)
		pieza(cf * CF.new(0, 3.1, -2), V(1.1, 0.4, 0.9), hex("FF8A2A"))
		for _, l in { -0.45, 0.45 } do pieza(cf * CF.new(l, 3.6, -1.75), V(0.3, 0.4, 0.2), gris(30)) end
	elseif que == "cojin" then
		pieza(cf * CF.new(0, 0.9, 0) * CF.Angles(0, 0, math.pi / 2), V(1.6, 4, 4), color, M.Rubber, nil, L)
		pieza(cf * CF.new(0, 0.9, -2.4), V(1.2, 0.8, 1.6), color:Lerp(C3.new(0, 0, 0), 0.2), M.Rubber)
	elseif que == "confeti" then
		pieza(cf * CF.new(0, 2, 0) * CF.Angles(0, 0, 0.9), V(5, 2, 2), color, nil, nil, L)
		for k = 1, 9 do pieza(cf * CF.new(1.6 + az(0, 2.6), 3.4 + az(0, 2), az(-1.6, 1.6)) * CF.Angles(az(0, 3), az(0, 3), 0), V(0.5, 0.1, 0.5), hex(GOZO[k % 6 + 1])) end
	elseif que == "caja" then
		pieza(cf * CF.new(0, 1.2, 0), V(3.6, 2.4, 2.8), color, M.Wood)
		pieza(cf * CF.new(0, 3.2, 1.3) * CF.Angles(-0.35, 0, 0), V(3.6, 2.4, 0.3), color:Lerp(C3.new(1, 1, 1), 0.3), M.Wood)
		pieza(cf * CF.new(0, 3.2, 0), V(0.5, 1.8, 0.5), BLANCA)
		pieza(cf * CF.new(2.2, 1.4, 0), V(1, 0.4, 0.4), hex("FFC432"), M.Metal)
	elseif que == "pintura" then
		for k = 0, 2 do
			pieza(cf * CF.new((k - 1) * 2.3, 1.1, 0) * CF.Angles(0, 0, math.pi / 2), V(2.2, 2, 2), gris(200), M.Metal, nil, L)
			pieza(cf * CF.new((k - 1) * 2.3, 2.3, 0) * CF.Angles(0, 0, math.pi / 2), V(0.2, 1.8, 1.8), hex(GOZO[k * 2 + 1]), nil, nil, L)
		end
	elseif que == "bola" then
		pieza(cf * CF.new(0, 2.4, 0), V(4, 4, 4), color, M.Foil, nil, B)
		pieza(cf * CF.new(0, 0.2, 0), V(2, 0.4, 2), gris(50))
	elseif que == "papeles" then
		for k = 0, 3 do pieza(cf * CF.new((k - 1.5) * 1.5, 0.2 + k * 0.05, 0) * CF.Angles(0, k * 0.4, 0), V(1.8, 0.3, 2.4), if k % 2 == 0 then BLANCA else hex("7FB2E5")) end
		pieza(cf * CF.new(3, 0.9, 0) * CF.Angles(0, 0, math.pi / 2), V(1.6, 0.9, 0.9), hex("B23A48"), nil, nil, L)
	elseif que == "armas" then
		for k, id in { "subfusil", "escopeta", "pistola" } do
			Modelos.arma(id, Config.busca(id).color, function(c2, tam, col, mat, forma) return pieza(cf * CF.new(0, 0.3, -1.3 + k * 0.9) * CF.Angles(0, math.pi / 2, math.pi / 2) * c2, tam, col, mat, nil, forma) end)
		end
	elseif que == "bomba" then
		for k = -1, 1 do
			pieza(cf * CF.new(k * 2.4, 1, 0), V(2, 2, 2), hex(GOZO[k + 2]), nil, nil, B)
			pieza(cf * CF.new(k * 2.4, 2.3, 0), V(0.25, 0.9, 0.25), gris(60))
		end
	else
		pieza(cf * CF.new(-1.6, 0.5, 0) * CF.Angles(0, 0.4, 0), V(4, 0.6, 0.9), gris(170), M.Metal)
		pieza(cf * CF.new(1.8, 1, 0), V(2.6, 2, 1.8), hex("E63946"), M.Metal)
	end
end
for _, p in Ciudad.PUESTOS do
	local m = Config.busca(p.que)
	local color = m and m.color or hex("2EC4B6")
	local b = CF.new(p.x, 0.6, p.z)
	if p.que == "armas" then color = C3.fromRGB(90, 100, 130) end
	pieza(b * CF.new(0, 1.9, 0), V(12, 3.6, 4), hex("A9743F"), M.WoodPlanks)
	pieza(b * CF.new(0, 3.9, 0), V(13, 0.4, 5), hex("D9A066"), M.WoodPlanks)
	for _, sx in { -1, 1 } do for _, sz in { -2.4, 7 } do pieza(b * CF.new(sx * 6.2, 5.6, sz), V(0.6, 11.4, 0.6), hex("7A5538"), M.Wood) end end
	for k = -3, 3 do pieza(b * CF.new(k * 1.9, 11.6, 1.6) * CF.Angles(-0.16, 0, 0), V(1.9, 0.4, 12), if k % 2 == 0 then color else BLANCA, M.Fabric) end
	pieza(b * CF.new(0, 4.6, 7.2), V(12.4, 8, 0.4), color:Lerp(C3.fromRGB(60, 44, 40), 0.55), M.WoodPlanks)
	producto(p.que, b * CF.new(0, 4.1, 0), color)
end
-- Guirnaldas de luces sobre el mercado y los garajes
for f = 0, 2 do
	for k = 0, 24 do
		local u = k / 24
		sinTocar(pieza(CF.new(62 + u * 96, 17.5 - math.sin(u * math.pi * 3) ^ 2 * 2.4, 362 + f * 24), V(0.9, 0.9, 0.9), hex(GOZO[k % 6 + 1]), M.Neon, nil, Enum.PartType.Ball))
	end
	for _, x in { 61, 159 } do caja(x, 9.4, 362 + f * 24, 0.8, 17.6, 0.8, gris(70), M.Metal) end
end
local mercado = caja(110, 23.4, 361.4, 60, 7, 1.4, C3.fromRGB(255, 90, 95))
rotulo(mercado, Enum.NormalId.Front, "MERCADO", BLANCA)
for _, x in { 82, 138 } do caja(x, 10.4, 362, 1.4, 20, 1.4, gris(70), M.Metal) end

-- CARRETERA Y FRONTERA --------------------------------------------------------------
sitio = CF.new()
destino = Instance.new("Folder")
destino.Name = "Frontera"
destino.Parent = raiz
local LEJOS = Ciudad.FRONTERA.X - 470
local F = V(470, 0.6, 64)
corre = LEJOS
local frontera = destino
local AMARILLO, ROJO = C3.fromRGB(255, 200, 40), hex("E63946")
caja(462, -0.4, 64, 226, 2, 224, gris(96), M.Asphalt)
-- Muros del recinto, con su remate de alambrada
for _, q in { { 463, -48, 226, 0 }, { 463, 176, 226, 0 }, { 576, -4, 0, 88 }, { 576, 132, 0, 88 } } do
	local lx, lz = math.max(q[3], 3), math.max(q[4], 3)
	caja(q[1], 9, q[2], lx, 18, lz, gris(150), M.Concrete)
	caja(q[1], 18.4, q[2], lx + 1.6, 1, lz + 1.6, gris(112), M.Concrete)
	local tope = caja(q[1], 85, q[2], lx, 134, lz, gris(200))
	tope.Transparency, tope.CanQuery, tope.CastShadow = 1, false, false
	local largo = math.max(q[3], q[4])
	for d = -largo / 2 + 2, largo / 2 - 2, 12 do
		caja(q[1] + (if q[3] > 0 then d else 0), 20.8, q[2] + (if q[4] > 0 then d else 0), 0.4, 4.4, 0.4, gris(70), M.Metal)
	end
	for e = 0, 2 do sinTocar(caja(q[1], 20 + e * 1.3, q[2], if q[3] > 0 then lx else 0.15, 0.15, if q[4] > 0 then lz else 0.15, gris(90), M.Metal)) end
end
-- Carriles: líneas, isletas con bolardos, cabina, semáforo y barrera propia
for m = 0, 6 do
	local z = 64 + (m - 3) * 20
	for _, s in { -1, 1 } do
		for d = 0, 3 do sinTocar(caja(F.X + s * (40 + d * 15), 0.64, z, 9, 0.08, 0.6, BLANCO)) end
	end
	caja(F.X, 0.95, z, 46, 0.9, 5, gris(196), M.Concrete)
	for _, s in { -1, 1 } do
		for n = 0, 2 do pieza(CF.new(F.X + s * 24.4, 1.5 + n * 1.1, z) * CF.Angles(0, 0, math.pi / 2), V(1.1, 2, 2), if n % 2 == 0 then AMARILLO else gris(34), nil, nil, Enum.PartType.Cylinder) end
		pieza(CF.new(F.X + s * 14, 11, z), V(1.6, 20, 1.6), gris(224), M.Metal)
	end
	if m < 6 then
		caja(F.X - 4, 3, z, 9, 3.4, 4.6, hex("33519E"))
		caja(F.X - 4, 6.2, z, 8.6, 3, 4.2, hex("9CC7E8"), M.Glass).Transparency = 0.35
		caja(F.X - 4, 8.2, z, 10, 0.9, 5.6, gris(236))
		caja(F.X - 4, 4.8, z + 2.5, 5, 0.3, 1.4, gris(230), M.Metal)
	end
end
for k = 1, Ciudad.CARRILES do
	local z = Ciudad.carrilZ(k)
	destino = Instance.new("Folder")
	destino.Name = "Carril" .. k
	destino.Parent = frontera
	for n = 0, 6 do pieza(CF.new(F.X, 4.4, z - 6.4 + n * 2.1), V(0.9, 0.9, 2.1), if n % 2 == 0 then ROJO else BLANCA, nil, nil, nil, "Barrera") end
	local muro = pieza(CF.new(F.X, 9.6, z), V(1, 18, 15), gris(240), nil, nil, nil, "Muro")
	muro.Transparency, muro.CastShadow, muro.CanQuery = 1, false, false
	for _, l in { -1, 1 } do sinTocar(pieza(CF.new(F.X + l * 17.4, 18.2, z), V(0.5, 3, 3), C3.fromRGB(255, 70, 70), M.Neon, nil, nil, "Luz")) end
	destino = frontera
	caja(F.X, 2.6, z - 7.2, 1.8, 3.4, 1.4, AMARILLO, M.Metal)
	sinTocar(caja(F.X - 9, 0.65, z, 1.4, 0.1, 14, BLANCO))
	local num = caja(F.X - 17, 18.2, z - 4.4, 0.6, 3.4, 3.6, gris(40))
	rotulo(num, Enum.NormalId.Left, tostring(k), gris(245))
	rotulo(caja(F.X + 17, 18.2, z + 4.4, 0.6, 3.4, 3.6, gris(40)), Enum.NormalId.Right, tostring(k), gris(245))
	for _, x in { -44, 44 } do for q = 0, 3 do sinTocar(caja(F.X + x, 0.66, z - 6 + q * 4, 1.6, 0.14, 2, AMARILLO)) end end
end
-- Marquesina que cubre los seis carriles
caja(F.X, 22, 64, 38, 2, 132, gris(238), M.Metal)
caja(F.X, 20.7, 64, 36, 0.6, 130, hex("33519E"), M.Metal)
for k = -5, 5 do for _, x in { -9, 9 } do sinTocar(caja(F.X + x, 20.3, 64 + k * 11.6, 1.6, 0.3, 7, C3.fromRGB(240, 248, 255), M.Neon)) end end
local arco = caja(F.X - 19.4, 25.4, 64, 1.2, 8, 112, hex("22346E"), M.Metal)
rotulo(arco, Enum.NormalId.Left, "FRONTERA", C3.fromRGB(255, 214, 90))
local arco2 = caja(F.X + 19.4, 25.4, 64, 1.2, 8, 112, hex("22346E"), M.Metal)
rotulo(arco2, Enum.NormalId.Right, "ALTO: PROHIBIDO METER ALEGRÍA", gris(226))
-- Dos edificios cierran la línea: aduana al norte e inspección al sur
for _, s in { -1, 1 } do
	local z = 64 + s * 88
	caja(F.X, 11, z, 40, 21, 46, gris(214), M.Concrete)
	caja(F.X, 22.2, z, 43, 1.6, 48.4, hex("33519E"), M.Metal)
	for p = 0, 1 do
		caja(F.X, 7 + p * 9, z, 40.6, 4.4, 42, hex("5F88B4"), M.Glass)
		for d = -3, 3 do caja(F.X, 7 + p * 9, z + d * 6.6, 41.4, 5, 0.8, gris(236)) end
	end
	local c = caja(F.X - 20.8, 19, z, 0.8, 4, 34, hex("22346E"))
	rotulo(c, Enum.NormalId.Left, if s < 0 then "ADUANA" else "INSPECCIÓN DE MALETEROS", gris(244))
	for _, a in { -6, 6 } do pieza(CF.new(F.X + a, 25, z + a), V(5, 4, 5), gris(170), M.Metal) end
	caja(F.X + 8, 33, z, 0.6, 20, 0.6, gris(90), M.Metal)
	sinTocar(pieza(CF.new(F.X + 8, 43.4, z), V(1.2, 1.2, 1.2), C3.fromRGB(255, 70, 70), M.Neon, nil, Enum.PartType.Ball))
end
-- Aparcamiento de la Brigada: diez plazas, cuatro libres para los jugadores
local function plaza(x: number, z: number, lado: number, color: any)
	sinTocar(caja(x - 6, 0.66, z, 0.5, 0.1, 19, color))
	sinTocar(caja(x + 6, 0.66, z, 0.5, 0.1, 19, color))
	sinTocar(caja(x, 0.66, z + lado * 9.5, 12, 0.1, 0.5, color))
	caja(x, 0.95, z + lado * 8, 7, 0.7, 1, AMARILLO, M.Concrete)
end
caja(404, 0.55, -30, 92, 0.2, 32, gris(78), M.Asphalt)
for k = 0, 6 do
	local x = 368 + k * 12
	plaza(x, -34, -1, C3.fromRGB(120, 170, 255))
	if k % 2 == 0 then
		coche("patrulla", C3.fromRGB(30, 42, 78), CF.new(x, 0.65, -34) * CF.Angles(0, math.pi, 0))
	end
end
caja(404, 13.6, -36, 90, 0.8, 20, hex("33519E"), M.Metal)
for k = 0, 3 do caja(362 + k * 28, 7, -45, 1, 13, 1, gris(220), M.Metal) end
for k = 0, 3 do caja(362 + k * 28, 13, -36, 0.6, 0.8, 20, gris(220), M.Metal) end
local bri = caja(404, 15.8, -26.4, 56, 4, 0.8, hex("22346E"))
rotulo(bri, Enum.NormalId.Back, "APARCAMIENTO DE LA BRIGADA", gris(244))
-- Al sur, zona de espera con furgonetas y equipajes en revisión
for k = 0, 6 do
	local x = 368 + k * 12
	plaza(x, 160, 1, BLANCO)
	if k == 1 or k == 3 or k == 4 then
		coche(if k == 3 then "utilitario" else "furgoneta", hex(CONT[k + 1]), CF.new(x, 0.6, 160))
	end
end
for k = 0, 2 do
	caja(436, 2.4, 128 + k * 5, 12, 0.6, 3, gris(200), M.Metal)
	for _, a in { -5, 5 } do caja(436 + a, 1.3, 128 + k * 5, 0.5, 2, 2.4, gris(90), M.Metal) end
	for n = 0, 2 do caja(432 + n * 4, 3.7, 128 + k * 5, 2.6, 2, 1.6, hex(GOZO[(k + n * 2) % 6 + 1]), M.Fabric) end
end
-- Torres de vigilancia con foco y mástiles con bandera
for _, q in { { 362, 164 }, { 362, 6 }, { 562, -36 }, { 562, 164 } } do
	for _, a in { -3, 3 } do for _, b in { -3, 3 } do caja(q[1] + a, 14, q[2] + b, 0.9, 27, 0.9, gris(84), M.Metal) end end
	for h = 6, 22, 8 do caja(q[1], h, q[2], 7, 0.5, 7, gris(84), M.DiamondPlate) end
	caja(q[1], 28, q[2], 10, 1, 10, gris(120), M.Metal)
	caja(q[1], 30, q[2], 9.4, 3, 9.4, hex("33519E"))
	caja(q[1], 33.4, q[2], 9, 3.8, 9, hex("9CC7E8"), M.Glass).Transparency = 0.35
	caja(q[1], 36, q[2], 12, 1.2, 12, gris(70), M.Metal)
	sinTocar(pieza(CF.new(q[1], 38, q[2]), V(3, 3, 3), C3.fromRGB(255, 248, 214), M.Neon, nil, Enum.PartType.Ball))
end
for k = -2, 2 do
	caja(532, 13, 64 + k * 7 - 82, 0.5, 25, 0.5, gris(210), M.Metal)
	sinTocar(caja(532, 22.6, 64 + k * 7 - 79.4, 0.2, 4, 5, hex(GOZO[k + 3]), M.Fabric))
end
for _, z in { 0, 128 } do for x = 376, 436, 30 do farola(x, z, 0, if z == 0 then 1 else -1) end end
for _, z in { 0, 128 } do for x = 510, 560, 25 do farola(x, z, 0, if z == 0 then 1 else -1) end end
corre = 0
-- Puerta de la ciudad hacia la frontera
for _, s in { -1, 1 } do caja(349, 14, 64 + s * 42, 9, 28, 6, gris(118), M.Concrete) end
local puerta = caja(349, 24, 64, 8, 6, 80, gris(70), M.Concrete)
rotulo(puerta, Enum.NormalId.Left, "A LA FRONTERA", C3.fromRGB(255, 214, 90))
rotulo(puerta, Enum.NormalId.Right, "CIUDAD GRIS", gris(226))

-- CARRETERA LARGA ----------------------------------------------------------------
destino = Instance.new("Folder")
destino.Name = "Carretera"
destino.Parent = raiz
local X0, X1 = Ciudad.CARRETERA[1], Ciudad.CARRETERA[2]
local XM, XL = (X0 + X1) / 2, X1 - X0
-- Suelo firme e invisible bajo la hierba del terreno
local firme = caja(XM, -1.1, 64, XL, 2.2, 228, C3.fromRGB(128, 160, 92), M.Grass)
firme.Transparency, firme.CastShadow = 1, false
caja(XM, -0.4, 64, XL, 2, 44, gris(80), M.Asphalt)
for _, s in { -1, 1 } do
	caja(XM, 0.42, 64 + s * 24, XL, 0.4, 4, C3.fromRGB(160, 146, 120), M.Ground)
	sinTocar(caja(XM, 0.62, 64 + s * 20.6, XL, 0.08, 0.6, BLANCO))
	sinTocar(caja(XM, 0.62, 64 + s * 0.7, XL, 0.08, 0.45, C3.fromRGB(255, 200, 40)))
	for x = X0 + 10, X1 - 8, 18 do sinTocar(caja(x, 0.62, 64 + s * 10.6, 8, 0.08, 0.5, BLANCO)) end
	-- Quitamiedos a tramos: por los huecos se sale al campo con el coche
	for t = 0, 5 do
		local x = X0 + 52 + t * 102
		caja(x, 2.7, 64 + s * 27, 64, 1, 0.5, gris(196), M.Metal)
		for d = -4, 4 do caja(x + d * 7.6, 1.5, 64 + s * 27.4, 0.5, 2.6, 0.5, gris(130), M.Metal) end
	end
	-- Límite del campo: valla de madera y pared invisible
	for x = X0 + 6, X1 - (if s < 0 then 42 else 4), 12 do
		caja(x, 2.4, 64 + s * 112, 0.8, 5, 0.8, hex("8A6242"), M.Wood)
		for h = 0, 1 do caja(x + 6, 2.2 + h * 1.6, 64 + s * 112, 12, 0.5, 0.3, hex("A9794F"), M.Wood) end
	end
	-- Al norte queda abierto el final, donde sale la senda
	local corta = if s < 0 then 32 else 0
	local tope = caja(XM - corta / 2, 80, 64 + s * 113, XL - corta, 160, 2, gris(200))
	tope.Transparency, tope.CanQuery, tope.CastShadow = 1, false, false
	for x = X0 + 40, X1 - 20, 62 do farola(x, 64 + s * 25, 0, -s) end
end
-- Carteles gigantes
for k, t in { "¿SEGURO QUE QUIERES IRTE?", "SONREÍR CANSA", "ÚLTIMA OPORTUNIDAD PARA ABURRIRTE", "LA FRONTERA MUERDE" } do
	local x, s = X0 + 80 + (k - 1) * 150, if k % 2 == 0 then -1 else 1
	local b = CF.new(x, 0, 64 + s * 46) * CF.Angles(0, if s > 0 then 0.5 else math.pi - 0.5, 0)
	for _, a in { -9, 9 } do pieza(b * CF.new(a, 7, 0.8), V(1, 14, 1), gris(80), M.Metal) end
	local c = pieza(b * CF.new(0, 16, 0), V(34, 11, 1), if k % 2 == 0 then hex("33519E") else hex("F4F1E8"))
	rotulo(c, Enum.NormalId.Front, t, if k % 2 == 0 then gris(245) else gris(40))
	pieza(b * CF.new(0, 16, 0.6), V(35.4, 12.4, 0.6), gris(70), M.Metal)
end
-- Gasolinera a mitad de camino: sitio para emboscadas
local gx, gz = X0 + 215, 116
caja(gx, 0.3, gz, 104, 0.6, 56, gris(120), M.Concrete)
caja(gx - 14, 17, gz - 4, 54, 2, 30, hex("E63946"), M.Metal)
caja(gx - 14, 15.8, gz - 4, 52, 0.5, 28, gris(240), M.Metal)
for _, a in { -1, 1 } do for _, b in { -1, 1 } do caja(gx - 14 + a * 22, 8, gz - 4 + b * 10, 1.4, 16, 1.4, gris(230), M.Metal) end end
for k = -1, 1 do
	caja(gx - 14 + k * 15, 0.9, gz - 4, 7, 0.8, 12, gris(200), M.Concrete)
	for _, b in { -3, 3 } do
		caja(gx - 14 + k * 15, 4.2, gz - 4 + b, 3, 6, 2.4, if k == 0 then hex("FFD166") else hex("4D96FF"))
		caja(gx - 14 + k * 15, 5.4, gz - 4 + b, 3.1, 1.6, 1.6, gris(40), M.Glass)
	end
end
caja(gx + 34, 7, gz + 8, 30, 13, 28, gris(224), M.Concrete)
caja(gx + 34, 13.8, gz + 8, 32, 1.4, 30, hex("E63946"), M.Metal)
caja(gx + 30, 5.4, gz - 6.2, 18, 6, 0.4, hex("9CC7E8"), M.Glass)
local gas = caja(gx + 34, 17, gz - 5, 26, 4.6, 0.8, hex("E63946"))
rotulo(gas, Enum.NormalId.Front, "GASOLINA SOSA", gris(246))
-- Control de la policía antes de la frontera, con conos y parapetos
local cx = Ciudad.FRONTERA.X - 396
for _, s in { -1, 1 } do
	for k = 0, 3 do suelto(pieza(CF.new(cx - 26 + k * 9, 1.72, 64 + s * (7 + k * 0.8)) * CF.Angles(0, 0, math.pi / 2), V(2.2, 1.5, 1.5), hex("FF7A2F"), M.Rubber, nil, Enum.PartType.Cylinder)) end
	caja(cx, 2.4, 64 + s * 16, 2.4, 3.6, 9, gris(206), M.Concrete)
	for n = -1, 1 do caja(cx - 1.3, 2.8, 64 + s * 16 + n * 3, 0.2, 1, 1.6, ROJO) end
	coche("patrulla", C3.fromRGB(30, 42, 78), CF.new(cx + 12, 0.3, 64 + s * 38) * CF.Angles(0, s * 0.9, 0))
	sinTocar(caja(cx - 1, 6, 64 + s * 21.6, 0.8, 10, 0.8, gris(80), M.Metal))
	sinTocar(pieza(CF.new(cx - 1, 11.6, 64 + s * 21.6), V(1.8, 1.8, 1.8), if s > 0 then C3.fromRGB(60, 120, 255) else C3.fromRGB(255, 60, 70), M.Neon, nil, Enum.PartType.Ball))
end
-- Campo: balas de paja, rampas para saltar, granero y rocas donde cubrirse
for k = 1, 22 do
	local s = if k % 2 == 0 then -1 else 1
	local x, z = X0 + 30 + k * 26, 64 + s * az(52, 98)
	if not (s > 0 and math.abs(x - gx) < 62) and math.abs(x - cx - 12) > 24 then
		if k % 3 == 0 then
			local t = az(6, 11)
			pieza(CF.new(x, t * 0.22, z) * CF.Angles(az(0, 1), az(0, 6), az(0, 1)), V(t, t * 0.8, t * 0.9), gris(ent(130, 160)), M.Slate)
		else
			pieza(CF.new(x, 2.6, z) * CF.Angles(0, az(0, 3), 0), V(6, 5, 5), hex("C9A75C"), M.Fabric, nil, Enum.PartType.Cylinder)
			if k % 4 == 1 then pieza(CF.new(x + 6, 2.6, z + 3) * CF.Angles(0, az(0, 3), 0), V(6, 5, 5), hex("BF9C52"), M.Fabric, nil, Enum.PartType.Cylinder) end
		end
	end
end
for k, q in { { X0 + 120, 22, 1 }, { X0 + 420, 108, -1 }, { X0 + 520, 18, 1 } } do
	-- La cuña sube hacia su cara trasera (+Z)
	pieza(CF.new(q[1], 2.6, q[2]) * CF.Angles(0, if q[3] > 0 then math.pi / 2 else -math.pi / 2, 0), V(14, 5, 22), hex(CONT[k]), M.WoodPlanks, nil, "Cuna")
end
local bx, bz = X0 + 330, 6
caja(bx, 9, bz, 40, 18, 26, hex("B5533C"), M.WoodPlanks)
for _, s in { -1, 1 } do pieza(CF.new(bx, 22, bz + s * 7.4) * CF.Angles(s * 0.62, 0, 0), V(44, 1.2, 19), gris(88), M.Metal) end
for _, s in { -1, 1 } do pieza(CF.new(bx + s * 19.4, 22, bz), V(1, 8, 12), hex("B5533C"), M.WoodPlanks) end
caja(bx, 6, bz + 13.2, 14, 11, 0.5, hex("F4F1E8"), M.WoodPlanks)
pieza(CF.new(bx + 32, 13, bz) * CF.Angles(0, 0, math.pi / 2), V(26, 12, 12), gris(190), M.Metal, nil, Enum.PartType.Cylinder)
pieza(CF.new(bx + 32, 26, bz), V(12, 12, 12), hex("4D96FF"), M.Metal, nil, Enum.PartType.Ball)

local luz = juego:GetService("Lighting")
pcall(function() luz.LightingStyle = Enum.LightingStyle.Realistic end)
pcall(function() luz.PrioritizeLightingQuality = true end)
local suelo = ws:FindFirstChildOfClass("Terrain") or Instance.new("Terrain")
suelo.Parent = ws
local hierba = pcall(function() suelo.Decoration = true end)
print("luz realista", pcall(function() return luz.LightingStyle end), "hierba", hierba)

fs.writeFile(process.args[2], roblox.serializePlace(juego))
print("piezas", piezas)

-- Copia ligera para poder mirar la ciudad sin Studio
if process.args[3] then
	local serde = require("@lune/serde")
	local l = {}
	for _, p in raiz:GetDescendants() do
		if p:HasTag("Coche") then
			-- En las fotos los coches van ya con la carrocería curva
			local vol, ref = 0, nil
			for _, h in p:GetChildren() do
				local v = h.Size.X * h.Size.Y * h.Size.Z
				if h.Name == "Chapa" and v > vol then vol, ref = v, h end
			end
			local vivo = ref:GetAttribute("Vivo")
			table.insert(l, { "Malla", p:GetAttribute("Coche"), { p:GetAttribute("Origen"):GetComponents() }, {}, ref.Color:ToHex(), "", 0, if vivo then vivo:ToHex() else "", ref:GetAttribute("Barrio") or 0, ref:GetAttribute("Turno") or 0, {} })
		elseif p:IsA("BasePart") and p.Name ~= "Chapa" and p.Name ~= "Rueda" and p.Name ~= "Llanta" then
			local vivo = p:GetAttribute("Vivo")
			local texto = {}
			for _, g in p:GetChildren() do
				if g.ClassName == "SurfaceGui" then
					local t = g:FindFirstChildOfClass("TextLabel")
					table.insert(texto, { g.Face.Name, t.Text, t.TextColor3:ToHex() })
				end
			end
			table.insert(l, { p.ClassName, if p.ClassName == "Part" then p.Shape.Name else "", { p.CFrame:GetComponents() }, { p.Size.X, p.Size.Y, p.Size.Z }, p.Color:ToHex(), p.Material.Name, p.Transparency, if vivo then vivo:ToHex() else "", p:GetAttribute("Barrio") or 0, p:GetAttribute("Turno") or 0, texto })
		end
	end
	-- El terreno, para las fotos
	for _, q in Relieve.trozos() do
		if q[1] ~= "hueco" and q[1] ~= "pozo" then
			local bola = q[1] == "bola"
			table.insert(l, { "Part", if bola then "Ball" else "Block", { q[2].X, q[2].Y - (if bola then 0 else 0.02), q[2].Z, 1, 0, 0, 0, 1, 0, 0, 0, 1 }, if bola then { q[3] * 2, q[3] * 2, q[3] * 2 } else { q[3].X, q[3].Y, q[3].Z }, ({ Grass = "78a04a", LeafyGrass = "648c42", Ground = "77684c", Rock = "7d7a74", Slate = "6c6e72" } :: any)[q[4]], q[4], 0, "", 0, 0, {} })
		end
	end
	fs.writeFile(process.args[3], serde.encode("json", l))
end
