-- Coches hechos con piezas. Los usa el servidor para los que se conducen y el constructor para los aparcados.
local Modelos = {}
local v3, rgb = Vector3.new, Color3.fromRGB
local M = Enum.Material

-- pon(cframe, tamaño, color, material, forma) crea cada pieza; el frente mira a -Z y el suelo está en y = 0.
function Modelos.coche(id: string, color: Color3, pon: (CFrame, Vector3, Color3, Enum.Material, Enum.PartType?) -> any)
	local cristal, goma, llanta = rgb(60, 78, 100), rgb(34, 35, 44), rgb(205, 210, 220)
	local furgo, bajo = id == "furgoneta", id == "deportivo" or id == "disco"
	local largo, ancho = if furgo then 17 elseif bajo then 15 else 13.5, 7
	local alto = if bajo then 1.7 else 2.2
	local function p(x: number, y: number, z: number, sx: number, sy: number, sz: number, c: Color3?, m: Enum.Material?, giro: CFrame?)
		return pon(CFrame.new(x, y, z) * (giro or CFrame.identity), v3(sx, sy, sz), c or color, m or M.SmoothPlastic)
	end
	local oscuro = color:Lerp(rgb(20, 20, 35), 0.35)
	p(0, 1 + alto / 2, 0, ancho, alto, largo)
	p(0, 1, 0, ancho + 0.2, 0.5, largo + 0.3, oscuro)
	-- Ruedas
	for _, sx in { -1, 1 } do
		for _, sz in { -1, 1 } do
			local cf = CFrame.new(sx * (ancho / 2 - 0.3), 1.25, sz * (largo / 2 - 2.6))
			pon(cf, v3(1.1, 2.5, 2.5), goma, M.SmoothPlastic, Enum.PartType.Cylinder)
			pon(cf * CFrame.new(sx * 0.3, 0, 0), v3(0.7, 1.4, 1.4), llanta, M.Metal, Enum.PartType.Cylinder)
		end
	end
	-- Faros y matrícula
	for _, sx in { -1, 1 } do
		p(sx * 2.5, 1.4 + alto / 2, -largo / 2, 1.1, 0.7, 0.2, rgb(255, 245, 205), M.Neon)
		p(sx * 2.6, 1.4 + alto / 2, largo / 2, 1.1, 0.5, 0.2, rgb(255, 70, 70), M.Neon)
	end
	p(0, 1.4, -largo / 2 - 0.1, 2.2, 0.6, 0.15, rgb(245, 245, 240))
	local base = 1 + alto
	if furgo then
		p(0, base + 2.6, 2.2, ancho, 5.2, largo - 4.6)
		p(0, base + 1.6, -5.2, ancho - 0.3, 3, 2.6, cristal, M.Glass)
		p(0, base + 3.3, -5, ancho, 0.5, 3.4)
		p(0, base + 2.6, 2.2, ancho + 0.1, 0.9, largo - 5.2, rgb(255, 112, 97))
	elseif bajo then
		p(0, base + 0.75, -1.4, ancho - 0.9, 1.5, 0.25, cristal, M.Glass, CFrame.Angles(0.5, 0, 0))
		if id == "disco" then
			p(0, base + 0.1, largo / 2 - 1.6, ancho - 0.6, 0.5, 2.6, oscuro)
			pon(CFrame.new(0, base + 1.8, largo / 2 - 1.6), v3(2.4, 2.4, 2.4), rgb(225, 235, 250), M.Foil, Enum.PartType.Ball)
			p(0, 0.75, 0, ancho - 1, 0.15, largo - 2, rgb(255, 90, 200), M.Neon)
		else
			p(0, base + 0.9, 1.6, ancho - 1, 1.6, 4.6, cristal, M.Glass)
			p(0, base + 1.75, 1.6, ancho - 1.4, 0.25, 4)
			p(0, base + 0.9, largo / 2 - 0.7, ancho, 0.25, 1.3, oscuro)
			p(0, base + 0.03, -largo / 2 + 2.6, 1.4, 0.1, 5, rgb(250, 250, 250))
		end
	else
		p(0, base + 1.2, 0.8, ancho - 0.7, 2.4, 6.6, cristal, M.Glass)
		p(0, base + 2.5, 0.8, ancho - 0.6, 0.35, 6.2)
		for _, z in { -2.4, 0.8, 4 } do p(0, base + 1.2, z, ancho - 0.6, 2.4, 0.35) end
		if id == "patrulla" then
			p(0, 1 + alto / 2, 0.6, ancho + 0.08, alto * 0.7, 5, rgb(245, 246, 250))
			p(-1.2, base + 2.95, 0.8, 1.8, 0.6, 0.9, rgb(255, 60, 70), M.Neon)
			p(1.2, base + 2.95, 0.8, 1.8, 0.6, 0.9, rgb(60, 120, 255), M.Neon)
		end
	end
	return largo, ancho, base
end
return Modelos
