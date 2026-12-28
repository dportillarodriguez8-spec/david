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
-- La frontera está en la carretera del este. Los contrabandistas viven y compran al otro lado, y venden en la ciudad.
-- El comprador 7 es el que mejor paga: el almacén viejo, al fondo de la ciudad.
Ciudad.GRANDE = 7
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
	if b == Ciudad.GRANDE then return V(0, 0.6, 392) end
	local m = Ciudad.BARRIOS[b].comprador
	return Ciudad.manzana(m[1], m[2]) + V(0, 0.6, 0)
end

-- Altura del suelo en la calzada (0) o en acera, manzana y almacén (0,6).
function Ciudad.suelo(p: Vector3): number
	-- En la carretera larga, el arcén de hierba queda un poco más bajo
	if p.X > 352 and ((p.X < 970 and math.abs(p.Z - 64) > 22) or (p.X < 1196 and p.Z < -50)) then return 0.1 end
	if p.Z > 336 or p.X > 336 then return 0.6 end
	local x, z = (p.X + 64) % 128 - 64, (p.Z + 64) % 128 - 64
	return if math.abs(x) < 50 and math.abs(z) < 50 then 0.6 else 0
end

Ciudad.COMISARIA = V(0, 0.6, -256)
Ciudad.SALIDA_COMISARIA = V(0, 0.6, -204)
-- Puesto de la Brigada en la frontera, del lado de la ciudad
Ciudad.PUESTO_FRONTERA = V(1040, 0.6, 2)
Ciudad.CELDAS = { V(-30, 1.2, -284), V(-10, 1.2, -284), V(10, 1.2, -284), V(30, 1.2, -284) }

-- El pueblo del otro lado se dibuja con sus propias coordenadas (x a lo ancho, z hacia el fondo) y mira a la frontera.
Ciudad.SALIDA = CFrame.new(894, 0, 64) * CFrame.Angles(0, math.pi / 2, 0)
function Ciudad.gira(v: Vector3): Vector3
	return V(v.Z, v.Y, -v.X)
end
local function alli(x: number, z: number): Vector3
	return V(894 + z, 0.6, 64 - x)
end
Ciudad.ALMACEN = alli(0, 392)
Ciudad.INICIO_CONTRABANDO = alli(0, 340)
function Ciudad.enSalida(p: Vector3): boolean
	return p.X > 1200 and p.X < 1342 and math.abs(p.Z - 64) < 166
end
-- Dos guaridas en la ciudad y otra en casa
Ciudad.GUARIDAS = { V(-256, 0.6, 256), V(256, 0.6, -256), alli(0, 366) }
Ciudad.GARAJES = {
	{ id = "utilitario", x = -72, pos = alli(-72, 412) }, { id = "furgoneta", x = -94, pos = alli(-94, 412) },
	{ id = "deportivo", x = -116, pos = alli(-116, 412) }, { id = "disco", x = -138, pos = alli(-138, 412) },
}
-- Puestos del mercado: seis de mercancía al fondo y cuatro de servicios delante.
Ciudad.PUESTOS = {} :: { { que: string, x: number, z: number, pos: Vector3 } }
for _, q in {
	{ "pato", 68, 428 }, { "cojin", 85, 428 }, { "confeti", 102, 428 }, { "caja", 119, 428 }, { "pintura", 136, 428 }, { "bola", 153, 428 },
	{ "papeles", 72, 384 }, { "bomba", 97, 384 }, { "taller", 122, 384 }, { "armas", 147, 384 },
} :: { any } do
	table.insert(Ciudad.PUESTOS, { que = q[1], x = q[2], z = q[3], pos = alli(q[2], q[3]) })
end

-- Senda del contrabandista: del agujero en el seto del pueblo al campo, por fuera del muro. Solo cabe gente a pie.
Ciudad.AGUJERO = V(1192, 0.1, -76)
Ciudad.FIN_SENDA = V(952, 0.1, -60)
-- Focos que barren la senda. Servidor y clientes los calculan con el mismo reloj.
Ciudad.FOCOS = { V(1020, 0, -76), V(1125, 0, -76) }
Ciudad.RADIO_FOCO = 11
function Ciudad.foco(k: number, t: number): Vector3
	t = t % 10000
	return Ciudad.FOCOS[k] + V(math.sin(t * 0.55 + k * 2) * 42, 0, math.cos(t * 0.8 + k) * 13)
end
-- Control de carretera: registran a quien pasa por el asfalto; por el campo se esquiva.
Ciudad.CONTROL = V(694, 0, 64)

-- Taller de tuneo, en la ciudad y de camino a la frontera. Los coches entran desde la calle.
Ciudad.TUNEO = V(128, 0.6, 108)
-- Donde la policía saca su patrulla.
Ciudad.PATRULLAS = { V(40, 0.6, -212), V(1012, 0.6, -8), V(1060, 0.6, -8), V(690, 0.6, 30) }

return Ciudad
