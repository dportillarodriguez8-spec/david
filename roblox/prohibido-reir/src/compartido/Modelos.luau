-- Coches hechos con piezas. Los usa el servidor para los que se conducen y el constructor para los aparcados.
local Carroceria = require(script.Parent.Carroceria)
local Modelos = {}
local v3, rgb = Vector3.new, Color3.fromRGB
local M = Enum.Material

-- pon(cframe, tamaño, color, material, forma) crea cada pieza; el frente mira a -Z y el suelo está en y = 0.
-- Las piezas marcadas "Chapa" son la carrocería sencilla: cada pantalla las cambia por la malla curva si puede.
function Modelos.coche(id: string, color: Color3, pon: (CFrame, Vector3, Color3, Enum.Material, Enum.PartType?, string?) -> any, tuneo: any?)
	local tu = tuneo or {}
	local poli = id == "patrulla" or id == "berlina" or id == "interceptor"
	local cristal, goma, llanta = rgb(34, 44, 54), rgb(28, 28, 30), rgb(182, 186, 194)
	local furgo, bajo = id == "furgoneta", id == "deportivo" or id == "disco" or id == "interceptor"
	local md = Carroceria.medidas(id)
	local largo, ancho = md.largo, md.ancho
	local alto = md.base - 1
	local sube = if id == "monstruo" then 2.4 else 0 -- carrocería sobre ruedas gigantes
	local sobra: string? = "Chapa"
	local function p(x: number, y: number, z: number, sx: number, sy: number, sz: number, c: Color3?, m: Enum.Material?, giro: CFrame?)
		return pon(CFrame.new(x, y + sube, z) * (giro or CFrame.identity), v3(sx, sy, sz), c or color, m or M.SmoothPlastic, nil, sobra)
	end
	-- La policía conserva sus colores; lo demás también se le puede tunear
	local pintura = if tu.pintura and not poli then tu.pintura else nil
	if pintura then color = pintura.color end
	local chapa = if pintura and pintura.brillo then M.Metal else M.SmoothPlastic
	local oscuro = color:Lerp(rgb(18, 19, 24), 0.45)
	local negro, cromo, blanco = rgb(26, 27, 31), rgb(196, 200, 208), rgb(236, 238, 242)
	local W, CI = Enum.PartType.Wedge, Enum.PartType.Cylinder
	local function f(x: number, y: number, z: number, sx: number, sy: number, sz: number, c: Color3, m: Enum.Material, forma: Enum.PartType, giro: CFrame?)
		return pon(CFrame.new(x, y + sube, z) * (giro or CFrame.identity), v3(sx, sy, sz), c, m, forma, sobra)
	end
	-- Bloque oscuro interior: tapa el hueco de las ruedas
	pon(CFrame.new(0, 1.55 + sube, 0), v3(ancho - 2.8, 1.3, largo - 2.6), negro, M.SmoothPlastic)
	local MEDIA = CFrame.Angles(0, math.pi, 0)
	local m2, a2 = largo / 2, ancho / 2
	local base = 1 + alto
	-- Bajos, costados y paragolpes
	p(0, 0.95, 0, ancho - 0.5, 0.6, largo - 0.6, negro, M.Plastic)
	p(0, 1 + alto * 0.42, 0, ancho, alto * 0.74, largo - 1.2, color, chapa)
	p(0, base - 0.2, 0.3, ancho - 0.35, 0.42, largo - 2, color, chapa)
	for _, s in { -1, 1 } do
		p(0, 1.35, s * (m2 - 0.35), ancho - 0.1, 0.9, 0.8, if furgo then negro else color, if furgo then M.Plastic else chapa)
		p(0, 1.02, s * (m2 - 0.2), ancho - 0.7, 0.36, 0.7, negro, M.Plastic)
		p(s * (a2 + 0.02), 1.15, 0, 0.12, 0.3, largo * 0.48, negro, M.Plastic)
		p(s * a2, 1 + alto * 0.62, 0.2, 0.08, 0.1, largo * 0.7, oscuro)
		-- Tirador, retrovisor y juntas de las puertas
		p(s * (a2 + 0.06), base - 0.42, 0.9, 0.12, 0.14, 0.7, cromo, M.Metal)
		for _, z in if furgo then { -4.4, -1.4 } else { -1.6, 1.6 } do p(s * (a2 + 0.01), 1 + alto * 0.5, z, 0.05, alto * 0.7, 0.07, negro) end
		p(s * (a2 + 0.3), base + 0.4, if furgo then -5 elseif bajo then -1.6 else -2.2, 0.6, 0.42, 0.32, color, chapa)
		p(s * (a2 + 0.3), base + 0.4, (if furgo then -5 elseif bajo then -1.6 else -2.2) + 0.18, 0.48, 0.32, 0.04, rgb(150, 170, 190), M.Glass)
	end
	-- Ruedas: paso de rueda, neumático, llanta de cinco radios y disco de freno
	for _, sx in { -1, 1 } do
		for _, sz in { -1, 1 } do
			local d = 2.6 + sube
			local ejeZ = sz * md.rueda
			local cf = CFrame.new(sx * (a2 - 0.58 + sube * 0.35), d / 2, ejeZ)
			if sube == 0 then f(sx * (a2 - 0.42), d / 2 + 0.1, ejeZ, 0.98, d + 0.55, d + 0.55, rgb(12, 12, 14), M.Plastic, CI) end
			pon(cf, v3(1.1 + sube * 0.4, d, d), goma, M.Rubber, CI, "Rueda")
			local fuera = sx * (0.5 + sube * 0.2)
			local cl = if tu.llantas then tu.llantas.color elseif sube > 0 then color else llanta
			local ml = if tu.llantas and tu.llantas.luz then M.Neon else M.Metal
			pon(cf * CFrame.new(fuera - sx * 0.02, 0, 0), v3(0.14, d * 0.68, d * 0.68), rgb(52, 54, 60), M.Metal, CI, "Rueda")
			pon(cf * CFrame.new(fuera + sx * 0.05, 0, 0), v3(0.12, d * 0.2, d * 0.2), cl, ml, CI, "Llanta")
			for r = 0, 4 do pon(cf * CFrame.new(fuera + sx * 0.03, 0, 0) * CFrame.Angles(r * math.pi * 0.4, 0, 0) * CFrame.new(0, d * 0.18, 0), v3(0.12, d * 0.32, d * 0.1), cl, ml, nil, "Llanta") end
		end
	end
	-- Morro y zaga: parrilla, ópticas, matrículas y escapes
	p(0, 1 + alto * 0.5, -m2 + 0.5, ancho * 0.42, alto * 0.3, 0.5, negro, M.DiamondPlate)
	p(0, 1 + alto * 0.5, -m2 + 0.22, 0.5, 0.3, 0.08, cromo, M.Metal)
	for _, sx in { -1, 1 } do
		p(sx * (a2 - 1), 1 + alto * 0.6, -m2 + 0.52, 1.7, 0.56, 0.4, rgb(40, 42, 48), M.Glass)
		p(sx * (a2 - 1.2), 1 + alto * 0.6, -m2 + 0.34, 0.5, 0.38, 0.12, rgb(255, 246, 222), M.Neon)
		p(sx * (a2 - 0.6), 1 + alto * 0.6, -m2 + 0.34, 0.5, 0.38, 0.12, rgb(255, 246, 222), M.Neon)
		p(sx * (a2 - 0.95), 1 + alto * 0.62, m2 - 0.48, 1.6, 0.46, 0.3, rgb(190, 34, 34), M.Neon)
		f(sx * (a2 - 1.4), 0.86, m2 - 0.05, 0.6, 0.34, 0.34, cromo, M.Metal, CI, CFrame.Angles(0, math.pi / 2, 0))
	end
	sobra = nil
	for _, s in { -1, 1 } do p(0, if s < 0 then 1.1 else 1.55, s * (m2 + 0.12), 1.9, 0.42, 0.05, blanco) end
	sobra = "Chapa"
	if furgo then
		p(0, base + 2.4, 2.4, ancho, 4.9, largo - 5, color, chapa)
		p(0, base + 4.95, 2.4, ancho - 0.5, 0.3, largo - 5.6, color, chapa)
		f(0, base + 1.5, -5.6, ancho - 0.5, 3, 2.2, cristal, M.Glass, W)
		p(0, base + 1.5, -4.2, ancho - 0.3, 3, 1, cristal, M.Glass)
		p(0, base + 3.3, -3.9, ancho - 0.1, 0.7, 2, color, chapa)
		for _, sx in { -1, 1 } do p(sx * (a2 - 0.15), base + 1.6, -3.6, 0.28, 3.2, 0.3, color, chapa) end
		p(0, base + 1.1, 2.4, ancho + 0.05, 0.5, largo - 5.2, oscuro)
		p(0, base + 2.2, m2 - 0.12, 0.08, 4.4, 0.06, negro)
		for _, sx in { -1, 1 } do p(sx * 1.6, base + 3.4, m2 - 0.1, 2, 1.3, 0.06, cristal, M.Glass) end
	else
		-- Habitáculo: lunas inclinadas, pilares y techo curvado con dos chaflanes
		local h = md.alto
		local z0, z1 = md.z0, md.z1
		local lz, cz = z1 - z0, (z0 + z1) / 2
		local da, dt = md.da, md.dt
		local yc = base + h / 2
		-- Capó con nervio y tapa del maletero
		p(0, base + 0.04, -m2 + (m2 + z0 - da) / 2 + 0.5, ancho - 1, 0.18, m2 + z0 - da - 0.6, color, chapa)
		for _, sx in { -1, 1 } do p(sx * 1.5, base + 0.12, -m2 + (m2 + z0 - da) / 2 + 0.6, 0.12, 0.12, m2 + z0 - da - 1.2, oscuro) end
		f(0, yc, z0 - da / 2, ancho - 0.9, h, da, cristal, M.Glass, W)
		if id == "disco" then
			sobra = nil
			-- Descapotable: asientos a la vista y la bola detrás
			for _, sx in { -1.6, 1.6 } do
				p(sx, base + 0.2, 0.9, 1.9, 0.5, 1.8, rgb(120, 40, 60), M.Leather)
				p(sx, base + 1, 1.9, 1.9, 1.7, 0.5, rgb(120, 40, 60), M.Leather, CFrame.Angles(0.15, 0, 0))
			end
			pon(CFrame.new(0, base + 1.6, m2 - 2), v3(2.2, 2.2, 2.2), rgb(225, 235, 250), M.Foil, Enum.PartType.Ball)
			p(0, 0.72, 0, ancho - 1, 0.12, largo - 2, rgb(255, 90, 200), M.Neon)
		else
			p(0, yc, cz, ancho - 0.8, h, lz, cristal, M.Glass)
			f(0, yc, z1 + dt / 2, ancho - 0.9, h, dt, cristal, M.Glass, W, MEDIA)
			p(0, base + h + 0.1, cz, ancho - 1, 0.24, lz + 0.3, color, chapa)
			f(0, base + h - 0.02, z0 - 0.35, ancho - 1, 0.44, 0.8, color, chapa, W)
			f(0, base + h - 0.02, z1 + 0.35, ancho - 1, 0.44, 0.8, color, chapa, W, MEDIA)
			for _, sx in { -1, 1 } do
				p(sx * (a2 - 0.42), base + h - 0.05, cz, 0.24, 0.24, lz, color, chapa)
				p(sx * (a2 - 0.4), yc, cz + 0.1, 0.14, h, 0.4, negro)
				p(sx * (a2 - 0.4), yc, z1 - 0.1, 0.16, h, 0.5, color, chapa)
				-- Montantes inclinados
				local q = math.atan2(da, h)
				p(sx * (a2 - 0.46), yc, z0 - da / 2, 0.2, math.sqrt(h * h + da * da), 0.24, color, chapa, CFrame.Angles(q, 0, 0))
				local r = math.atan2(dt, h)
				p(sx * (a2 - 0.46), yc, z1 + dt / 2, 0.2, math.sqrt(h * h + dt * dt), 0.24, color, chapa, CFrame.Angles(-r, 0, 0))
			end
			p(0, base + 0.04, (z1 + dt + m2) / 2 - 0.3, ancho - 1, 0.18, m2 - z1 - dt - 0.5, color, chapa)
		end
		if id == "deportivo" then
			sobra = "Chapa"
			for _, sx in { -0.9, 0.9 } do p(sx, base + 0.16, -m2 + 2.4, 0.7, 0.06, 3.4, blanco) end
			p(0, 0.78, -m2 + 0.1, ancho - 0.2, 0.12, 0.9, negro, M.Plastic)
		elseif id == "monstruo" then
			sobra = nil
			for _, sx in { -1.8, 0, 1.8 } do p(sx, base + h + 0.6, z0, 1, 0.7, 0.5, rgb(255, 246, 222), M.Neon) end
			for _, sx in { -1, 1 } do for _, sz in { -1, 1 } do p(sx * 1.6, -0.2, sz * md.rueda, 0.4, 2.4, 0.4, cromo, M.Metal, CFrame.Angles(0, 0, sx * 0.4)) end end
			p(0, 1.15, -m2 - 0.2, ancho - 1.2, 0.5, 0.35, cromo, M.Metal)
		end
		if poli then
			for _, sx in { -1, 1 } do p(sx * (a2 + 0.015), 1 + alto * 0.45, 0, 0.06, alto * 0.6, 5.4, blanco) end
			sobra = nil
			p(0, base + h + 0.28, cz - 0.4, 4.4, 0.18, 0.9, negro, M.Plastic)
			p(-1.2, base + h + 0.52, cz - 0.4, 1.9, 0.38, 0.8, rgb(230, 40, 48), M.Neon)
			p(1.2, base + h + 0.52, cz - 0.4, 1.9, 0.38, 0.8, rgb(40, 96, 255), M.Neon)
			f(a2 - 1, base + h + 0.9, z1 + 0.6, 2.2, 0.08, 0.08, negro, M.Metal, CI, CFrame.Angles(0, 0, math.pi / 2))
		end
	end
	sobra = nil
	local cola = base + (if furgo then 4.8 else 0.2)
	if tu.aleron then
		local a = tu.aleron
		if a.id == "a_alas" then
			for _, sx in { -1, 1 } do
				for k = 0, 2 do
					p(sx * (2.6 + k * 1.1), cola + 1.4 + k * 0.7, largo / 2 - 1.4 + k * 0.5, 0.35, 3 - k * 0.5, 1.5 - k * 0.2, a.color, M.Metal, CFrame.Angles(0.35, 0, -sx * (0.5 + k * 0.2)))
				end
			end
		else
			for n = 1, if a.id == "a_doble" then 2 else 1 do p(0, cola + 0.25 + n * 0.55, largo / 2 - 0.9, ancho + 0.4, 0.25, 1.6, a.color) end
			for _, sx in { -2.4, 2.4 } do p(sx, cola + 0.5, largo / 2 - 0.9, 0.22, if a.id == "a_doble" then 1.8 else 1.2, 0.7, rgb(38, 40, 52)) end
		end
	end
	if tu.neon then
		for _, sx in { -1, 1 } do p(sx * (ancho / 2 - 0.45), 0.66, 0, 0.3, 0.2, md.rueda * 2 - 3.2, tu.neon.color, M.Neon) end
		for _, sz in { -1, 1 } do p(0, 0.9, sz * (largo / 2 - 0.6), ancho - 1.6, 0.25, 0.35, tu.neon.color, M.Neon) end
	end
	return largo, ancho, base + sube
end
-- Cuánto refleja cada material de la carrocería.
function Modelos.brillo(m: Enum.Material): number
	return if m == M.SmoothPlastic then 0.12 elseif m == M.Glass then 0.2 elseif m == M.Metal then 0.1 else 0
end
-- Armas de mano: el cañón mira a -Z y la empuñadura está en el origen.
function Modelos.arma(id: string, color: Color3, pon: (CFrame, Vector3, Color3, Enum.Material, Enum.PartType?) -> any)
	local negro, metal = rgb(38, 40, 52), rgb(150, 158, 175)
	local C, B = Enum.PartType.Cylinder, Enum.PartType.Ball
	local function p(x: number, y: number, z: number, sx: number, sy: number, sz: number, c: Color3, m: Enum.Material?) pon(CFrame.new(x, y, z), v3(sx, sy, sz), c, m or M.SmoothPlastic) end
	local function tubo(x: number, y: number, z: number, largo: number, d: number, c: Color3, m: Enum.Material?) pon(CFrame.new(x, y, z) * CFrame.Angles(0, math.pi / 2, 0), v3(largo, d, d), c, m or M.Metal, C) end
	if id == "pistola" or id == "dobles" then
		for _, x in if id == "dobles" then { 0, -2.4 } else { 0 } do
			p(x, 0, 0, 0.34, 0.9, 0.42, negro)
			p(x, 0.55, -0.5, 0.4, 0.42, 1.7, color, M.Metal)
			tubo(x, 0.58, -1.45, 0.35, 0.26, metal)
			p(x, 0.82, 0.2, 0.12, 0.14, 0.14, negro)
			p(x, 0.55, -1.2, 0.44, 0.16, 0.2, rgb(255, 112, 97))
		end
	elseif id == "subfusil" then
		p(0, 0, 0, 0.36, 0.95, 0.46, negro)
		p(0, 0.62, -0.5, 0.5, 0.62, 2.4, color)
		tubo(0, 0.66, -2.1, 1, 0.26, metal)
		p(0, -0.15, -0.95, 0.34, 1.4, 0.5, negro)
		p(0, 0.5, 1.2, 0.3, 0.7, 1.1, negro)
		p(0, 1.02, -0.6, 0.18, 0.2, 1, rgb(255, 210, 80))
	elseif id == "escopeta" then
		p(0, 0, 0.05, 0.36, 0.9, 0.5, color, M.Wood)
		p(0, 0.5, -0.3, 0.46, 0.52, 1.5, negro)
		tubo(0.13, 0.62, -2.2, 2.8, 0.3, metal)
		tubo(-0.13, 0.62, -2.2, 2.8, 0.3, metal)
		p(0, 0.34, -1.7, 0.56, 0.36, 1.2, color, M.Wood)
		p(0, 0.34, 1.2, 0.4, 0.8, 1.7, color, M.Wood)
	elseif id == "francotirador" then
		p(0, 0, 0, 0.34, 0.9, 0.46, negro)
		p(0, 0.55, -0.4, 0.46, 0.55, 2.6, color)
		tubo(0, 0.62, -3, 3, 0.24, metal)
		tubo(0, 0.62, -4.5, 0.5, 0.42, negro)
		p(0, 0.4, 1.6, 0.4, 0.8, 1.6, color)
		tubo(0, 1.12, -0.4, 1.5, 0.42, negro)
		tubo(0, 1.12, -1.16, 0.08, 0.36, rgb(120, 210, 255), M.Neon)
		for _, x in { -0.35, 0.35 } do p(x, 0.05, -2.5, 0.12, 0.9, 0.12, negro) end
	elseif id == "bazuca" then
		p(0, 0, 0, 0.36, 0.95, 0.46, negro)
		tubo(0, 0.95, -0.4, 4.6, 1.1, color, M.SmoothPlastic)
		tubo(0, 0.95, -2.8, 0.5, 1.4, rgb(255, 214, 80), M.SmoothPlastic)
		tubo(0, 0.95, 1.9, 0.4, 1.3, negro, M.SmoothPlastic)
		for k, c in { rgb(70, 190, 240), rgb(110, 214, 120), rgb(190, 110, 240) } do tubo(0, 0.95, -1.9 + k * 0.8, 0.25, 1.16, c, M.SmoothPlastic) end
	elseif id == "taser" then
		p(0, 0, 0, 0.36, 0.9, 0.44, negro)
		p(0, 0.55, -0.45, 0.46, 0.5, 1.5, rgb(255, 210, 40))
		p(0, 0.55, -1.25, 0.4, 0.36, 0.16, negro)
		for _, x in { -0.12, 0.12 } do p(x, 0.55, -1.38, 0.08, 0.08, 0.16, rgb(120, 220, 255), M.Neon) end
	else -- esposas
		for _, x in { -0.55, 0.55 } do
			for k = 0, 7 do
				local a = k / 8 * math.pi * 2
				pon(CFrame.new(x + math.cos(a) * 0.42, 0.3 + math.sin(a) * 0.42, -0.6) * CFrame.Angles(0, 0, a), v3(0.14, 0.36, 0.14), metal, M.Metal)
			end
		end
		pon(CFrame.new(0, 0.3, -0.6), v3(0.24, 0.12, 0.12), metal, M.Metal, B)
	end
end

-- Patines y tablas, para enseñarlos en la tienda.
function Modelos.patin(id: string, color: Color3, pon: (CFrame, Vector3, Color3, Enum.Material, Enum.PartType?) -> any)
	pon(CFrame.new(0, 0.6, 0), v3(1.5, 0.22, 3.6), color, M.SmoothPlastic)
	if id == "patinete" or id == "monopatin" then
		for _, z in { -1.3, 1.3 } do
			for _, x in { -0.55, 0.55 } do pon(CFrame.new(x, 0.3, z), v3(0.25, 0.5, 0.5), rgb(35, 37, 50), M.SmoothPlastic, Enum.PartType.Cylinder) end
		end
		if id == "patinete" then
			pon(CFrame.new(0, 1.9, -1.6), v3(0.16, 2.6, 0.16), rgb(70, 74, 90), M.Metal)
			pon(CFrame.new(0, 3.2, -1.6), v3(1.6, 0.18, 0.18), rgb(40, 42, 55), M.Metal)
		end
	else
		pon(CFrame.new(0, 0.44, 0), v3(1.1, 0.12, 3.1), if id == "arcoiris" then rgb(255, 230, 80) else rgb(140, 230, 255), M.Neon)
	end
end

return Modelos
