-- Plano de la ciudad. Lo usan el constructor del mapa, el servidor y el cliente.
local Ciudad = {}

Ciudad.PASO = 128 -- distancia entre cruces
Ciudad.MANZANA = 100
Ciudad.LADO = 5 -- manzanas por lado

local V = Vector3.new
function Ciudad.manzana(c: number, f: number): Vector3
	return V((c - 2) * 128, 0, (f - 2) * 128)
end
function Ciudad.cruce(i: number, j: number): Vector3
	return V((i - 2.5) * 128, 0, (j - 2.5) * 128)
end

-- Barrio de cada manzana; 0 es la plaza.
Ciudad.PLANO = {
	{ 1, 1, 2, 3, 3 },
	{ 1, 2, 2, 3, 3 },
	{ 4, 4, 0, 5, 5 },
	{ 4, 6, 6, 5, 5 },
	{ 4, 6, 6, 6, 5 },
}
Ciudad.BARRIOS = {
	{ nombre = "Alto Bostezo", comprador = { 0, 1 }, colores = { "FF6B6B", "FF9F68", "FFD166", "F78FB3" } },
	{ nombre = "Las Oficinas", comprador = { 1, 1 }, colores = { "4D96FF", "6BCBFF", "9B8CFF", "5AD2D2" } },
	{ nombre = "Barrio Siesta", comprador = { 4, 1 }, colores = { "FFD93D", "6BCB77", "FF8FAB", "FFB347" } },
	{ nombre = "Villa Silencio", comprador = { 0, 3 }, colores = { "2EC4B6", "80ED99", "57CC99", "F9C74F" } },
	{ nombre = "Fábricas Mudas", comprador = { 4, 3 }, colores = { "F3722C", "F94144", "F8961E", "43AA8B" } },
	{ nombre = "El Murmullo", comprador = { 1, 3 }, colores = { "C77DFF", "FF70A6", "70D6FF", "E9FF70" } },
}
function Ciudad.barrioEn(p: Vector3): number
	local c, f = math.round(p.X / 128) + 3, math.round(p.Z / 128) + 3
	local fila = Ciudad.PLANO[f]
	return fila and fila[c] or 0
end
-- La frontera está en la carretera del este; al otro lado hay un comprador más, el número 7.
Ciudad.OTRO_LADO = 7
-- Una carretera larga (de x = 350 a 970) lleva hasta la frontera.
Ciudad.CARRETERA = { 350, 970 }
-- Recinto de la frontera: explanada a los dos lados y seis carriles con su cabina y su barrera.
Ciudad.FRONTERA = V(1090, 0.6, 64)
Ciudad.CARRILES = 6
function Ciudad.carrilZ(k: number): number
	return 64 + (k - 3.5) * 20
end
-- Carril más cercano, o nada si no está junto a las barreras.
function Ciudad.carril(p: Vector3): number?
	if math.abs(p.X - 1090) > 32 or math.abs(p.Z - 64) > 66 then return nil end
	return math.clamp(math.round((p.Z - 64) / 20 + 3.5), 1, 6)
end
function Ciudad.comprador(b: number): Vector3
	if b == Ciudad.OTRO_LADO then return V(1270, 0.6, 64) end
	local m = Ciudad.BARRIOS[b].comprador
	return Ciudad.manzana(m[1], m[2]) + V(0, 0.6, 0)
end

-- Altura del suelo en la calzada (0) o en acera, manzana y almacén (0,6).
function Ciudad.suelo(p: Vector3): number
	-- En la carretera larga, el arcén de hierba queda un poco más bajo
	if p.X > 352 and p.X < 970 and math.abs(p.Z - 64) > 22 then return 0.2 end
	if p.Z > 336 or p.X > 336 then return 0.6 end
	local x, z = (p.X + 64) % 128 - 64, (p.Z + 64) % 128 - 64
	return if math.abs(x) < 50 and math.abs(z) < 50 then 0.6 else 0
end

Ciudad.ALMACEN = V(0, 0.6, 392)
Ciudad.COMISARIA = V(0, 0.6, -256)
Ciudad.SALIDA_COMISARIA = V(0, 0.6, -204)
Ciudad.CELDAS = { V(-30, 1.2, -284), V(-10, 1.2, -284), V(10, 1.2, -284), V(30, 1.2, -284) }
Ciudad.GUARIDAS = { V(-256, 0.6, 256), V(256, 0.6, -256) }
-- Zona de salida: almacén en el centro, garajes a un lado y mercado al otro.
Ciudad.INICIO_CONTRABANDO = V(0, 0.6, 343)
function Ciudad.enSalida(p: Vector3): boolean
	return p.Z > 336 and p.Z < 444 and math.abs(p.X) < 164
end
Ciudad.GARAJES = {
	{ id = "utilitario", pos = V(-72, 0.6, 412) }, { id = "furgoneta", pos = V(-94, 0.6, 412) },
	{ id = "deportivo", pos = V(-116, 0.6, 412) }, { id = "disco", pos = V(-138, 0.6, 412) },
}
-- Puestos del mercado: seis de mercancía al fondo y cuatro de servicios delante.
Ciudad.PUESTOS = {
	{ que = "pato", pos = V(68, 0.6, 428) }, { que = "cojin", pos = V(85, 0.6, 428) }, { que = "confeti", pos = V(102, 0.6, 428) },
	{ que = "caja", pos = V(119, 0.6, 428) }, { que = "pintura", pos = V(136, 0.6, 428) }, { que = "bola", pos = V(153, 0.6, 428) },
	{ que = "papeles", pos = V(72, 0.6, 384) }, { que = "bomba", pos = V(97, 0.6, 384) }, { que = "taller", pos = V(122, 0.6, 384) }, { que = "armas", pos = V(147, 0.6, 384) },
}
-- Taller de tuneo, en la ciudad y de camino a la frontera. Los coches entran desde la calle.
Ciudad.TUNEO = V(128, 0.6, 108)
-- Donde la policía saca su patrulla.
Ciudad.PATRULLAS = { V(40, 0.6, -212), V(1012, 0.6, -8), V(1060, 0.6, -8), V(690, 0.6, 30) }

return Ciudad
