-- Forma del campo y las montañas. El servidor la vuelca al terreno de Roblox al arrancar.
-- Cada trozo: { tipo, posición, tamaño (Vector3 o radio), material }
local Relieve = {}
local V = Vector3.new

function Relieve.trozos(): { any }
	local l = {}
	local semilla = 7717
	local function az(a: number, b: number): number
		semilla = (semilla * 16807) % 2147483647
		return a + (b - a) * semilla / 2147483647
	end
	local function bola(x: number, y: number, z: number, r: number, m: string) table.insert(l, { "bola", V(x, y, z), r, m }) end
	-- Prado, a losas para no pedirle demasiado de una vez
	for x = -960, 1600, 512 do
		for z = -768, 768, 512 do table.insert(l, { "losa", V(x, -8, z), V(512, 16, 512), "Grass" }) end
	end
	-- Ondulaciones suaves con hierba más oscura
	for _ = 1, 90 do
		local x, z, r = az(-900, 1500), az(-760, 760), az(60, 130)
		if math.max(math.abs(x), math.abs(z) - 100) > 370 + r * 0.6 and not (x > 250 and math.abs(z - 64) < 130 + r * 0.6) then
			bola(x, -r + az(3, 11), z, r, if az(0, 1) > 0.5 then "LeafyGrass" else "Grass")
		end
	end
	-- Sierras: cada monte es un macizo de lomas y roca
	local function monte(x: number, z: number, r: number)
		bola(x, -r * 0.45, z, r, "Grass")
		for _ = 1, 5 do
			local a, d, q = az(0, 6.28), az(0.3, 0.62) * r, az(0.35, 0.6) * r
			bola(x + math.cos(a) * d, r * az(-0.2, 0.08), z + math.sin(a) * d, q, if az(0, 1) > 0.4 then "LeafyGrass" else "Ground")
		end
		for _ = 1, 4 do
			local a, d, q = az(0, 6.28), az(0, 0.35) * r, az(0.16, 0.34) * r
			bola(x + math.cos(a) * d, r * az(0.22, 0.42), z + math.sin(a) * d, q, if az(0, 1) > 0.35 then "Rock" else "Slate")
		end
	end
	for k = 0, 21 do
		local a = k / 22 * math.pi * 2
		local x, z = math.cos(a) * az(800, 900), math.sin(a) * az(700, 780)
		if x < 300 then monte(x, z, az(130, 230)) end
	end
	for k = 0, 9 do
		for _, s in { -1, 1 } do monte(330 + k * 125, 64 + s * az(520, 640), az(120, 210)) end
	end
	for k = -3, 3 do monte(1570 + az(0, 60), 64 + k * 150, az(130, 220)) end
	-- Rocas sueltas a los lados de la carretera
	for k = 1, 26 do
		local r = az(6, 15)
		bola(360 + k * 34, r * 0.1, 64 + (if k % 2 == 0 then -1 else 1) * az(140, 210), r, "Rock")
	end
	-- Huecos para la ciudad, la salida, la carretera, la frontera y el pueblo: ahí el suelo es de piezas
	for _, q in { { 0, 0, 688, 688 }, { 0, 392, 312, 96 }, { 664, 64, 632, 40 }, { 1082, 64, 216, 216 } } do
		table.insert(l, { "hueco", V(q[1], -2, q[2]), V(q[3], 4, q[4]), "Air" })
	end
	table.insert(l, { "pozo", V(1272, -2, 64), 68, "Air" })
	return l
end
return Relieve
