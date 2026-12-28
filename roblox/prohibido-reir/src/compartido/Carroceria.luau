-- Carrocerías curvas: se modelan por secciones a lo largo del coche y salen como mallas suaves.
-- Solo geometría, sin tocar instancias. Morro a -Z, ruedas apoyadas en y = 0.
local Carroceria = {}
local V = Vector3.new
export type Capa = { v: { Vector3 }, n: { Vector3 }, t: { number } }

-- Une puntos clave con una curva suave
local function curva(claves: { { number } }, z: number): number
	if z <= claves[1][1] then return claves[1][2] end
	for i = 2, #claves do
		local a, b = claves[i - 1], claves[i]
		if z <= b[1] then
			local t = (z - a[1]) / (b[1] - a[1])
			t = t * t * (3 - 2 * t)
			return a[2] + (b[2] - a[2]) * t
		end
	end
	return claves[#claves][2]
end

-- Malla a partir de una rejilla de puntos [sección][punto]. "clase" dice a qué capa va cada cara.
local function rejilla(capas: { [string]: Capa }, g: { { Vector3 } }, clase: (number, number, Vector3) -> string?)
	local ns, np = #g, #g[1]
	local nor: { { Vector3 } } = {}
	for i = 1, ns do
		nor[i] = table.create(np, Vector3.zero)
	end
	local caras = {}
	for i = 1, ns - 1 do
		for k = 1, np - 1 do
			local a, b, c, d = g[i][k], g[i + 1][k], g[i + 1][k + 1], g[i][k + 1]
			-- Las secciones van de abajo a la derecha, por arriba, hasta abajo a la izquierda
			local n = (d - b):Cross(c - a)
			for _, q in { { i, k }, { i + 1, k }, { i + 1, k + 1 }, { i, k + 1 } } do nor[q[1]][q[2]] += n end
			table.insert(caras, { i, k })
		end
	end
	local puestos: { [string]: { [number]: number } } = {}
	for _, q in caras do
		local i, k = q[1], q[2]
		local centro = (g[i][k] + g[i + 1][k + 1]) / 2
		local cual = clase(i, k, centro)
		if cual then
			local capa = capas[cual] or { v = {}, n = {}, t = {} }
			capas[cual] = capa
			local ya = puestos[cual] or {}
			puestos[cual] = ya
			local function id(x: number, y: number): number
				local llave = x * 1000 + y
				if not ya[llave] then
					table.insert(capa.v, g[x][y])
					local n = nor[x][y]
					table.insert(capa.n, if n.Magnitude > 1e-6 then n.Unit else V(0, 1, 0))
					ya[llave] = #capa.v
				end
				return ya[llave]
			end
			local a, b, c, d = id(i, k), id(i + 1, k), id(i + 1, k + 1), id(i, k + 1)
			for _, t in { a, c, b, a, d, c } do table.insert(capa.t, t) end
		end
	end
end

-- Elipsoide para faros, pilotos, parrilla y retrovisores
local function bola(capas: { [string]: Capa }, cual: string, c: Vector3, r: Vector3)
	local g = {}
	for i = 0, 10 do
		local a = i / 10 * math.pi
		local fila = {}
		for k = 0, 16 do
			local b = k / 16 * math.pi * 2
			-- Esquinas algo cuadradas: óptica, no pelota
			local function s(x: number): number return math.sign(x) * math.abs(x) ^ 0.75 end
			table.insert(fila, c + V(s(math.cos(b) * math.sin(a)) * r.X, s(math.sin(b) * math.sin(a)) * r.Y, -math.cos(a) * r.Z))
		end
		g[i + 1] = fila
	end
	rejilla(capas, g, function() return cual end)
end

export type Medidas = { largo: number, ancho: number, base: number, z0: number, z1: number, da: number, dt: number, alto: number, rueda: number, ruedaY: number, arco: number }
-- Medidas de cada modelo; las usa también la versión hecha con piezas.
function Carroceria.medidas(id: string): Medidas
	local furgo, bajo = id == "furgoneta", id == "deportivo" or id == "disco" or id == "interceptor"
	if furgo then return { largo = 17, ancho = 6.8, base = 3.2, z0 = -4.6, z1 = 8, da = 2.4, dt = 0.2, alto = 4.7, rueda = 5.7, ruedaY = 1.3, arco = 1.5 } end
	if bajo then return { largo = 15.8, ancho = 6.6, base = 2.95, z0 = -0.8, z1 = 2.2, da = 2.9, dt = 3.1, alto = 1.5, rueda = 4.95, ruedaY = 1.3, arco = 1.46 } end
	local m: Medidas = { largo = 15, ancho = 6.4, base = 3, z0 = -1.6, z1 = 2.9, da = 2.4, dt = 2, alto = 1.95, rueda = 4.6, ruedaY = 1.3, arco = 1.48 }
	if id == "monstruo" then m.ruedaY, m.arco = 0.1, 2.55 end
	return m
end

function Carroceria.crea(id: string): { [string]: Capa }
	local capas: { [string]: Capa } = {}
	local m = Carroceria.medidas(id)
	local furgo, bajo = id == "furgoneta", id == "deportivo" or id == "disco" or id == "interceptor"
	local poli = id == "patrulla" or id == "berlina" or id == "interceptor"
	local L, A, B = m.largo / 2, m.ancho / 2, m.base

	-- Línea superior, línea inferior y planta
	local arriba
	if furgo then
		arriba = { { -L, 2.75 }, { -L + 1.5, 3.25 }, { -L + 1.9, 3.4 }, { -L + 4.3, B + m.alto - 0.12 }, { -L + 6, B + m.alto }, { L - 0.8, B + m.alto }, { L, B + m.alto - 0.25 } }
	elseif bajo then
		arriba = { { -L, 1.8 }, { -L + 1, 2.2 }, { -L + 2.6, 2.86 }, { m.z0 - m.da, B }, { m.z1, B + 0.05 }, { L - 1.6, B + 0.2 }, { L, B + 0.02 } }
	else
		arriba = { { -L, 2.4 }, { -L + 1.5, 2.92 }, { m.z0 - m.da, B }, { m.z1 + m.dt, B + 0.08 }, { L - 0.9, B }, { L, B - 0.3 } }
	end
	local abajo = { { -L, 1 }, { -L + 1.6, 0.78 }, { L - 1.8, 0.78 }, { L, 1.05 } }
	local planta = { { -L, A * 0.88 }, { -L + 1.8, A * 0.985 }, { -1, A * 0.985 }, { L - 3, A }, { L, A * 0.88 } }

	-- Secciones: más juntas en las puntas, en los pasos de rueda y en las juntas de las puertas
	local zs = {}
	for k = 0, 28 do table.insert(zs, -L + 0.9 + (m.largo - 1.8) * k / 28) end
	for k = 0, 6 do
		local e = 0.9 * (1 - math.sin(k / 7 * math.pi / 2))
		table.insert(zs, -L + e * 0.999)
		table.insert(zs, L - e * 0.999)
	end
	for _, s in { -1, 1 } do
		for k = 0, 12 do table.insert(zs, s * m.rueda - math.cos(k / 12 * math.pi) * m.arco) end
		table.insert(zs, s * m.rueda - m.arco - 0.03)
		table.insert(zs, s * m.rueda + m.arco + 0.03)
	end
	local juntas: { number } = if furgo then {} elseif bajo then { -2.6, 1.9 } else { -2.5, 0.35, 2.75 }
	for _, z in juntas do
		table.insert(zs, z - 0.035)
		table.insert(zs, z + 0.035)
	end
	table.sort(zs)

	local LADO, HOMBRO, TECHO = if furgo then 12 else 7, 5, 4
	local radio = if furgo then 0.7 else 0.5
	local function seccion(z: number): { Vector3 }
		-- Redondeo de las puntas
		local d = math.max(0, 1 - (L - math.abs(z)) / 0.9)
		local cae = 1 - math.sqrt(math.max(0, 1 - d * d))
		local w = curva(planta, z) - cae * 0.75
		local yt = curva(arriba, z) - cae * 0.5
		local y0 = curva(abajo, z) + cae * 0.35
		for _, s in { -1, 1 } do
			local dz = z - s * m.rueda
			if math.abs(dz) <= m.arco + 0.001 then y0 = math.max(y0, m.ruedaY + math.sqrt(math.max(0, m.arco * m.arco - dz * dz))) end
		end
		local r = math.min(radio, (yt - y0) * 0.6)
		local mitad = {}
		for k = 0, LADO do
			local t = k / LADO
			local y = y0 + (yt - r - y0) * t
			-- Costado: abombado, con una arruga a media altura y aletas ensanchadas sobre las ruedas
			local u = (y - 0.8) / (yt - 0.8)
			local x = w * (0.945 + 0.055 * math.sin(math.clamp(u, 0, 1) * math.pi * 0.8)) + 0.07 * math.exp(-((u - 0.68) / 0.09) ^ 2)
			if furgo then x = w * (1 - 0.07 * math.clamp((y - 3.4) / 4.6, 0, 1) ^ 1.6) end
			-- Labio alrededor de cada paso de rueda
			for _, s in { -1, 1 } do
				local d2 = math.sqrt((z - s * m.rueda) ^ 2 + (math.max(y, m.ruedaY) - m.ruedaY) ^ 2) - m.arco
				x += 0.13 * math.exp(-(d2 / 0.42) ^ 2)
			end
			table.insert(mitad, V(x, y, z))
		end
		local xh = mitad[#mitad].X
		for k = 1, HOMBRO do
			local a = k / HOMBRO * math.pi / 2
			table.insert(mitad, V(xh - r + r * math.cos(a), yt - r + r * math.sin(a), z))
		end
		local xt = mitad[#mitad].X
		for k = 1, TECHO do
			local t = k / TECHO
			-- Nervios del capó: el centro sube y deja un pliegue
			table.insert(mitad, V(xt * (1 - t), yt + 0.1 * math.sin(t * math.pi / 2) + (if furgo then 0 else 0.05 * math.exp(-((t - 0.45) / 0.12) ^ 2)), z))
		end
		local fila = table.clone(mitad)
		for k = #mitad - 1, 1, -1 do table.insert(fila, V(-mitad[k].X, mitad[k].Y, z)) end
		return fila
	end
	local g = {}
	for i, z in zs do g[i] = seccion(z) end
	local N = #g[1]
	-- Tapas de morro y zaga, hacia el centro
	local function tapa(fila: { Vector3 }, dz: number, k: number): { Vector3 }
		local c = V(0, (fila[1].Y + fila[math.ceil(N / 2)].Y) / 2, fila[1].Z)
		local f = {}
		for i, p in fila do f[i] = c + (p - c) * k + V(0, 0, dz) end
		return f
	end
	local a, b = g[1], g[#g]
	table.insert(g, 1, tapa(a, -0.05, 0.7))
	table.insert(g, 1, tapa(a, -0.08, 0.001))
	table.insert(g, tapa(b, 0.05, 0.7))
	table.insert(g, tapa(b, 0.08, 0.001))
	rejilla(capas, g, function(_, k, c)
		local j = if k > N / 2 then N - k else k -- cara contada desde abajo
		local lado, techo = j <= LADO, j > LADO + HOMBRO
		if j <= LADO + 1 then
			for _, z in juntas do
				if math.abs(c.Z - z) < 0.034 then return "negro" end
			end
		end
		if furgo then
			if (techo or j > LADO + 2) and c.Z > -L + 2 and c.Z < -L + 4.1 then return "cristal" end
			if lado and j >= 7 and j <= 11 and c.Z > -L + 4.6 and c.Z < -L + 6.8 then return "cristal" end
			if techo or not lado then return "chapa" end
			return if j == 1 then "negro" else "chapa"
		end
		if lado and j == 1 and math.abs(c.Z) < m.rueda - m.arco then return "negro" end
		if poli and lado and j >= 2 and j <= 6 and c.Z > juntas[1] and c.Z < juntas[#juntas] then return "blanco" end
		if id == "deportivo" and techo and j == LADO + HOMBRO + 3 then return "blanco" end
		return "chapa"
	end)

	-- Habitáculo: lunas, montantes y techo de una sola superficie
	if not furgo then
		local zA, zB = m.z0 - m.da - 0.1, m.z1 + m.dt + 0.1
		local z2 = {}
		for k = 0, 34 do table.insert(z2, zA + (zB - zA) * k / 34) end
		local pilar = (m.z0 + m.z1) / 2 + 0.1
		if not bajo then
			table.insert(z2, pilar - 0.16)
			table.insert(z2, pilar + 0.16)
		end
		for _, z in { m.z0 + 0.1, m.z1 + 0.1 } do table.insert(z2, z) end
		table.sort(z2)
		local sube, baja = m.da + 1, m.dt + 1.1
		local function techo(z: number): number
			local t = math.clamp((z - zA) / sube, 0, 1)
			local u = math.clamp((zB - z) / baja, 0, 1)
			return m.alto * (1 - (1 - t) ^ 2.1) * (1 - (1 - u) ^ 2.1)
		end
		local h = {}
		local LUNA, ARCO, ALTO = 5, 4, 4
		for i, z in z2 do
			local H = techo(z) + 0.02
			local f = H / m.alto
			local extremo = math.min(1, math.min(z - zA, zB - z) / 1.6)
			local wb = A * (0.8 + 0.08 * math.sin(extremo * math.pi / 2))
			local wr = wb - A * 0.2 * f
			local r = math.min(0.42, H * 0.55)
			local suelo = curva(arriba, z) - 0.06
			local mitad = {}
			for k = 0, LUNA do
				local t = k / LUNA
				table.insert(mitad, V(wb + (wr - wb) * t ^ 1.25, suelo + (H - r) * t, z))
			end
			for k = 1, ARCO do
				local q = k / ARCO * math.pi / 2
				table.insert(mitad, V(wr - r + r * math.cos(q), suelo + H - r + r * math.sin(q), z))
			end
			for k = 1, ALTO do
				local t = k / ALTO
				table.insert(mitad, V((wr - r) * (1 - t), suelo + H + 0.14 * f * math.sin(t * math.pi / 2), z))
			end
			local fila = table.clone(mitad)
			for k = #mitad - 1, 1, -1 do table.insert(fila, V(-mitad[k].X, mitad[k].Y, z)) end
			h[i] = fila
		end
		local M = #h[1]
		rejilla(capas, h, function(_, k, c)
			local j = if k > M / 2 then M - k else k
			if id == "disco" then return if c.Z < m.z0 - 0.5 then (if j > LUNA and j <= LUNA + ARCO then "negro" else "cristal") else nil end
			if j <= LUNA then
				if j == 1 then return if bajo then "negro" else "cromo" end
				if not bajo and math.abs(c.Z - pilar) < 0.16 then return "negro" end
				if c.Z > zB - (if bajo then 2 else 1.5) then return "chapa" end
				return "cristal"
			elseif j <= LUNA + ARCO then
				return "chapa"
			end
			return if c.Z > m.z0 + 0.1 and c.Z < m.z1 + 0.1 then "chapa" else "cristal"
		end)
	end

	-- Ópticas: cristal, dos proyectores y una ceja de luz diurna
	local yf = if bajo then 1.78 elseif furgo then 2.35 else 2.16
	for _, s in { -1, 1 } do
		local xf = s * A * 0.63
		bola(capas, "foco", V(xf, yf, -L + 0.52), V(if bajo then 0.86 else 0.76, if bajo then 0.2 else 0.3, 0.64))
		for _, q in { -0.26, 0.26 } do bola(capas, "faro", V(xf + q, yf + 0.02, -L + 0.26 + math.abs(xf + q) * 0.05), V(0.13, if bajo then 0.1 else 0.14, 0.42)) end
		bola(capas, "faro", V(xf, yf - (if bajo then 0.15 else 0.22), -L + 0.36), V(0.62, 0.035, 0.52))
		-- Antinieblas y toma de aire del paragolpes
		bola(capas, "negro", V(s * A * 0.68, 1.28, -L + 0.46), V(0.55, 0.15, 0.56))
		bola(capas, "faro", V(s * A * 0.72, 1.28, -L + 0.34), V(0.11, 0.08, 0.52))
		if furgo then
			bola(capas, "piloto", V(s * A * 0.9, 3.6, L - 0.3), V(0.2, 0.95, 0.42))
		else
			bola(capas, "piloto", V(s * A * 0.6, if bajo then 2.4 else 2.36, L - 0.44), V(0.95, if bajo then 0.13 else 0.2, 0.6))
			bola(capas, "foco", V(s * A * 0.36, if bajo then 2.4 else 2.36, L - 0.36), V(0.2, 0.1, 0.5))
			bola(capas, "cromo", V(s * A * 0.56, 0.98, L - 0.2), V(0.34, 0.13, 0.4))
			bola(capas, "negro", V(s * A * 0.56, 0.98, L - 0.12), V(0.25, 0.08, 0.36))
		end
		local ze = if furgo then -L + 3.3 else m.z0 - m.da * 0.55
		bola(capas, "chapa", V(s * (A + 0.32), B + (if furgo then 0.75 else 0.28), ze), V(0.36, if furgo then 0.5 else 0.24, 0.22))
		bola(capas, "negro", V(s * (A - 0.05), B + (if furgo then 0.55 else 0.12), ze + 0.04), V(0.32, 0.07, 0.1))
		-- Tiradores
		for _, z in if furgo then { -L + 6.2 } elseif bajo then { 1.1 } else { -0.15, 2.2 } do
			bola(capas, if bajo then "chapa" else "cromo", V(s * (A + 0.02), B - 0.55, z), V(0.1, 0.06, 0.32))
		end
	end
	-- Parrilla con lamas, escudo y difusor trasero
	local yp, rp = if bajo then 1.36 else 1.68, if bajo then 0.2 else 0.32
	bola(capas, if bajo then "negro" else "cromo", V(0, yp, -L + 0.24), V(A * 0.5, rp, 0.4))
	bola(capas, "negro", V(0, yp, -L + 0.2), V(A * 0.46, rp - 0.05, 0.42))
	for k = -1, 1 do bola(capas, "cromo", V(0, yp + k * rp * 0.42, -L + 0.18), V(A * (0.42 - math.abs(k) * 0.05), 0.022, 0.43)) end
	bola(capas, "cromo", V(0, yp + rp + 0.16, -L + 0.2), V(0.13, 0.13, 0.36))
	bola(capas, "negro", V(0, 1.1, L - 0.35), V(A * 0.72, 0.17, 0.5))
	return capas
end

-- Rueda de radio 1 y ancho 1, con el eje en X y la cara vista hacia +X.
function Carroceria.rueda(): { [string]: Capa }
	local capas: { [string]: Capa } = {}
	local GIROS = 40
	local function torno(cual: string, perfil: { { number } })
		local g = {}
		for i = 0, GIROS do
			local a = i / GIROS * math.pi * 2
			local fila = {}
			for k, p in perfil do fila[k] = V(p[1], p[2] * math.cos(a), p[2] * math.sin(a)) end
			g[i + 1] = fila
		end
		rejilla(capas, g, function() return cual end)
	end
	-- El perfil va de la cara interior a la exterior por fuera
	torno("goma", { { -0.36, 0.66 }, { -0.46, 0.72 }, { -0.5, 0.84 }, { -0.46, 0.95 }, { -0.38, 0.99 }, { -0.2, 1 }, { -0.19, 0.975 }, { -0.16, 0.975 }, { -0.15, 1 }, { 0.15, 1 }, { 0.16, 0.975 }, { 0.19, 0.975 }, { 0.2, 1 }, { 0.38, 0.99 }, { 0.46, 0.95 }, { 0.5, 0.84 }, { 0.46, 0.72 }, { 0.38, 0.67 } })
	torno("disco", { { -0.3, 0.68 }, { 0.02, 0.62 }, { 0.05, 0.02 } })
	torno("disco", { { 0.05, 0.46 }, { 0.1, 0.44 }, { 0.1, 0.2 } })
	torno("llanta", { { 0.02, 0.63 }, { 0.36, 0.66 }, { 0.44, 0.69 }, { 0.45, 0.665 }, { 0.38, 0.63 }, { 0.1, 0.6 } })
	torno("llanta", { { 0.1, 0.2 }, { 0.34, 0.17 }, { 0.4, 0.12 }, { 0.41, 0.01 } })
	-- Cinco pares de radios, más finos y salientes hacia fuera
	for r = 0, 4 do
		for _, lado in { -1, 1 } do
			local g = {}
			for i = 0, 6 do
				local t = i / 6
				local radio = 0.1 + 0.55 * t
				local a = r * math.pi * 0.4 + lado * (0.2 - 0.06 * t)
				local w = 0.055 - 0.014 * t
				local x = 0.36 + 0.05 * math.sin(t * math.pi)
				local dir, tang = V(0, math.cos(a), math.sin(a)), V(0, -math.sin(a), math.cos(a))
				local c = dir * radio
				g[i + 1] = { c - tang * w * 1.4 + V(0.2, 0, 0), c - tang * w + V(x, 0, 0), c + V(x + 0.02, 0, 0), c + tang * w + V(x, 0, 0), c + tang * w * 1.4 + V(0.2, 0, 0) }
			end
			rejilla(capas, g, function() return "llanta" end)
		end
	end
	return capas
end
-- Sitio de cada rueda: x, y, z, radio, ancho
function Carroceria.ruedas(id: string): { { number } }
	local m = Carroceria.medidas(id)
	local sube = if id == "monstruo" then 2.4 else 0
	local d = 2.6 + sube
	local l = {}
	for _, sz in { -1, 1 } do
		for _, sx in { -1, 1 } do table.insert(l, { sx * (m.ancho / 2 - 0.58 + sube * 0.35), d / 2, sz * m.rueda, d / 2, 1.05 + sube * 0.4 }) end
	end
	return l
end
return Carroceria
