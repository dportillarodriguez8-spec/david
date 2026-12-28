-- Todo lo que se puede ajustar del juego sin tocar la lógica: clases, mercancía, precios y packs.
local Config = {}

export type Calidad = { id: string, nombre: string, prob: number, color: Color3 }
export type Mods = { velocidad: number?, mochila: number?, ganancia: number?, vision: number?, alcance: number?, recarga: number?, calma: number?, condena: number?, dobleSalto: boolean? }
export type Clase = { id: string, nombre: string, calidad: string, pasiva: string, activa: string, texto: string, recarga: number, color: Color3, mods: Mods }

-- Probabilidad de cada calidad, en tanto por ciento. Tienen que sumar 100.
Config.Calidades = {
	{ id = "comun", nombre = "Común", prob = 50, color = Color3.fromRGB(150, 160, 175) },
	{ id = "pococomun", nombre = "Poco común", prob = 26, color = Color3.fromRGB(64, 186, 106) },
	{ id = "rara", nombre = "Rara", prob = 14, color = Color3.fromRGB(56, 140, 255) },
	{ id = "epica", nombre = "Épica", prob = 7, color = Color3.fromRGB(168, 85, 247) },
	{ id = "legendaria", nombre = "Legendaria", prob = 2.5, color = Color3.fromRGB(255, 168, 28) },
	{ id = "mitica", nombre = "Mítica", prob = 0.5, color = Color3.fromRGB(255, 62, 108) },
} :: { Calidad }

Config.Clases = {
	{ id = "corredor", nombre = "Corredor", calidad = "comun", color = Color3.fromRGB(255, 112, 67), recarga = 14,
		pasiva = "Corre un poco más que nadie", activa = "Esprint", texto = "Corres un 60 % más rápido durante 4 segundos", mods = { velocidad = 2 } },
	{ id = "mudancera", nombre = "Mudancera", calidad = "comun", color = Color3.fromRGB(184, 134, 84), recarga = 18,
		pasiva = "Lleva 2 objetos más en la mochila", activa = "Muro de cajas", texto = "Levantas a tu espalda un muro que corta el paso", mods = { mochila = 2 } },
	{ id = "acrobata", nombre = "Acróbata", calidad = "pococomun", color = Color3.fromRGB(46, 196, 182), recarga = 10,
		pasiva = "Puede saltar dos veces", activa = "Gran salto", texto = "Sales volando hacia delante, hasta los tejados bajos", mods = { dobleSalto = true } },
	{ id = "charlatan", nombre = "Charlatán", calidad = "pococomun", color = Color3.fromRGB(250, 190, 50), recarga = 22,
		pasiva = "Gana un 15 % más con todo", activa = "Palabrería", texto = "Los guardias cercanos se quedan embobados 5 segundos", mods = { ganancia = 0.15 } },
	{ id = "inventora", nombre = "Inventora", calidad = "rara", color = Color3.fromRGB(80, 160, 255), recarga = 16,
		pasiva = "Su habilidad se recarga un 15 % antes", activa = "Trampolín", texto = "Colocas un trampolín que puede usar cualquiera", mods = { recarga = 0.15 } },
	{ id = "humorista", nombre = "Humorista", calidad = "rara", color = Color3.fromRGB(255, 120, 200), recarga = 20,
		pasiva = "Los guardias le ven un 25 % menos lejos", activa = "Nube de confeti", texto = "Nadie ve a través de ella y frena a tus rivales", mods = { vision = 0.25 } },
	{ id = "ilusionista", nombre = "Ilusionista", calidad = "epica", color = Color3.fromRGB(150, 90, 240), recarga = 24,
		pasiva = "Pierde las estrellas de alerta el doble de rápido", activa = "Doble", texto = "Te vuelves invisible 4 segundos y tu doble sale corriendo", mods = { calma = 1 } },
	{ id = "magnate", nombre = "Magnate", calidad = "epica", color = Color3.fromRGB(70, 190, 90), recarga = 28,
		pasiva = "Gana un 25 % más con todo", activa = "Chaleco dorado", texto = "Durante 5 segundos nadie puede detenerte ni frenarte", mods = { ganancia = 0.25 } },
	{ id = "imantada", nombre = "Imantada", calidad = "legendaria", color = Color3.fromRGB(230, 60, 60), recarga = 20,
		pasiva = "Detiene desde un 40 % más lejos y anda más rápido", activa = "Polo opuesto", texto = "De policía atraes a los sospechosos; de contrabandista empujas a la policía", mods = { alcance = 0.4, velocidad = 2 } },
	{ id = "relojera", nombre = "Relojera", calidad = "legendaria", color = Color3.fromRGB(240, 170, 60), recarga = 18,
		pasiva = "Pasa la mitad de tiempo en el calabozo", activa = "Rebobinar", texto = "Vuelves al sitio donde estabas hace 5 segundos", mods = { condena = 0.5, velocidad = 2 } },
	{ id = "sombra", nombre = "Sombra", calidad = "mitica", color = Color3.fromRGB(70, 60, 120), recarga = 9,
		pasiva = "Los guardias le ven la mitad de lejos", activa = "Paso de sombra", texto = "Apareces 45 metros más adelante en un parpadeo", mods = { vision = 0.5, velocidad = 2 } },
	{ id = "coloso", nombre = "Coloso", calidad = "mitica", color = Color3.fromRGB(255, 90, 60), recarga = 30,
		pasiva = "Lleva 4 objetos más y gana un 10 % más", activa = "Gigante", texto = "Creces 8 segundos: nadie te detiene y los guardias salen rodando", mods = { mochila = 4, ganancia = 0.1 } },
} :: { Clase }

-- La mercancía es siempre diversión prohibida: nada que se coma, se beba o se fume.
Config.Mercancia = {
	{ id = "pato", nombre = "Pato de goma", coste = 20, venta = 45, nivel = 1, color = Color3.fromRGB(255, 205, 40) },
	{ id = "cojin", nombre = "Cojín pedorro", coste = 45, venta = 100, nivel = 3, color = Color3.fromRGB(255, 105, 140) },
	{ id = "confeti", nombre = "Cañón de confeti", coste = 90, venta = 205, nivel = 6, color = Color3.fromRGB(60, 190, 240) },
	{ id = "caja", nombre = "Caja de música", coste = 170, venta = 390, nivel = 10, color = Color3.fromRGB(170, 110, 235) },
	{ id = "pintura", nombre = "Pintura arcoíris", coste = 320, venta = 730, nivel = 15, color = Color3.fromRGB(70, 200, 110) },
	{ id = "bola", nombre = "Bola de discoteca", coste = 600, venta = 1400, nivel = 22, color = Color3.fromRGB(200, 215, 235) },
}

Config.Patines = {
	{ id = "patinete", nombre = "Patinete", coste = 1500, velocidad = 6, color = Color3.fromRGB(255, 112, 67) },
	{ id = "monopatin", nombre = "Monopatín", coste = 6000, velocidad = 9, color = Color3.fromRGB(46, 196, 182) },
	{ id = "aerotabla", nombre = "Aerotabla", coste = 25000, velocidad = 12, color = Color3.fromRGB(110, 100, 255) },
	-- La de Robux corre lo mismo que la mejor que se consigue jugando.
	{ id = "arcoiris", nombre = "Aerotabla Arcoíris", coste = 0, velocidad = 12, color = Color3.fromRGB(255, 90, 170), pase = "arcoiris" },
}

Config.Mejoras = {
	mochila = { nombre = "Mochila más grande", texto = "+1 hueco", coste = 300, factor = 2.1, max = 6 },
	zapas = { nombre = "Zapatillas nuevas", texto = "+1 de velocidad", coste = 400, factor = 2.4, max = 5 },
}

-- Herramientas que suben de nivel, del 1 al 10. "de" y "a" son el valor en el nivel 1 y en el 10.
Config.NivelMaxHerramienta = 10
Config.Herramientas = {
	{ id = "canicas", bando = "contrabando", tecla = "R", nombre = "Canicas", texto = "Las sueltas detrás y quien te persigue resbala", coste = 150, factor = 1.75,
		valores = { { "radio", "Radio", 7, 16, " m" }, { "dura", "Resbalón", 1.2, 3, " s" }, { "recarga", "Recarga", 16, 8, " s" } } },
	{ id = "carton", bando = "contrabando", tecla = "Q", nombre = "Caja de cartón", texto = "Te escondes dentro: si no te mueves, los guardias no te ven", coste = 150, factor = 1.75,
		valores = { { "dura", "Duración", 5, 14, " s" }, { "recarga", "Recarga", 22, 12, " s" } } },
	{ id = "lima", bando = "contrabando", nombre = "Lima", texto = "Sales antes del calabozo", coste = 200, factor = 1.7,
		valores = { { "quita", "Condena", 0, 60, " % menos" } } },
	{ id = "papeles", bando = "contrabando", nombre = "Imprenta", texto = "Tus papeles falsos cuelan mejor en la frontera", coste = 200, factor = 1.7,
		valores = { { "cuela", "Colar", 60, 96, " %" } } },
	{ id = "red", bando = "policia", tecla = "R", nombre = "Lanzarredes", texto = "Frena al sospechoso que tengas delante", coste = 150, factor = 1.75,
		valores = { { "alcance", "Alcance", 40, 85, " m" }, { "dura", "Frenazo", 1.6, 3.4, " s" }, { "recarga", "Recarga", 10, 5, " s" } } },
	{ id = "escaner", bando = "policia", tecla = "Q", nombre = "Escáner", texto = "Marca a quien lleve mercancía escondida", coste = 150, factor = 1.75,
		valores = { { "radio", "Radio", 60, 150, " m" }, { "dura", "Marca", 5, 14, " s" }, { "recarga", "Recarga", 15, 9, " s" } } },
	{ id = "esposas", bando = "policia", nombre = "Esposas", texto = "Detienes más deprisa", coste = 200, factor = 1.7,
		valores = { { "quita", "Detención", 0, 50, " % más rápida" } } },
}
-- El material cambia con el nivel, y se nota en la mano.
Config.Materiales = {
	{ desde = 1, nombre = "de madera", color = Color3.fromRGB(176, 124, 78) },
	{ desde = 4, nombre = "de acero", color = Color3.fromRGB(150, 165, 185) },
	{ desde = 7, nombre = "de oro", color = Color3.fromRGB(255, 196, 50) },
	{ desde = 10, nombre = "arcoíris", color = Color3.fromRGB(255, 80, 160) },
}

-- Vehículos. La mercancía va en el maletero: los guardias no la ven si no te buscan ya.
Config.Vehiculos = {
	{ id = "patrulla", nombre = "Coche patrulla", bando = "policia", coste = 0, velocidad = 62, maletero = 0, color = Color3.fromRGB(44, 62, 120) },
	{ id = "utilitario", nombre = "Utilitario", coste = 3000, velocidad = 48, maletero = 0, color = Color3.fromRGB(255, 112, 97) },
	{ id = "furgoneta", nombre = "Furgoneta de mudanzas", coste = 9000, velocidad = 44, maletero = 6, color = Color3.fromRGB(240, 235, 220) },
	{ id = "deportivo", nombre = "Deportivo", coste = 32000, velocidad = 78, maletero = 0, color = Color3.fromRGB(255, 190, 30) },
	{ id = "disco", nombre = "Descapotable Disco", coste = 0, velocidad = 78, maletero = 0, color = Color3.fromRGB(170, 80, 240), pase = "disco" },
}

-- Frontera con El Otro Lado, donde pagan mucho más.
Config.Frontera = { paga = 2.2, bomba = 250, papeles = 120, abierta = 45, paso = 9 }

-- Exclusivas de Robux: se compran sabiendo qué son y cada una tiene su tecla.
Config.Exclusivas = {
	{ id = "burbujas", pase = "burbujas", tecla = "T", nombre = "Mochila de burbujas", texto = "Vuelas 3 segundos entre burbujas", recarga = 25 },
	{ id = "tartas", pase = "tartas", tecla = "G", nombre = "Cañón de tartas", texto = "Frena y pringa la pantalla de los rivales que tengas delante", recarga = 16 },
	{ id = "paloma", pase = "paloma", tecla = "Y", nombre = "Paloma espía", texto = "Te enseña 8 segundos dónde están los rivales cercanos", recarga = 30 },
}

-- PACKS DE ROBUX. Créalos en create.roblox.com (tu juego > Monetización) y pega aquí cada número en "id".
-- Mientras "id" sea 0, el pack sale como "Próximamente" y no se puede comprar.
-- "robux" es solo el precio que te sugiero al crearlo: en el juego se enseña el precio real de Roblox.
-- Ninguno da fichas ni tiradas de clase: Roblox trata el azar de pago aparte, con normas propias.
Config.Packs = {
	{ clave = "inicio", tipo = "pase", id = 0, robux = 79, nombre = "Pack de inicio", texto = "3.000 monedas y el Patinete", color = Color3.fromRGB(255, 90, 95) },
	{ clave = "vip", tipo = "pase", id = 0, robux = 299, nombre = "VIP Colorín", texto = "+20 % de monedas siempre, estela y nombre dorado", color = Color3.fromRGB(255, 180, 40) },
	{ clave = "mochilaxxl", tipo = "pase", id = 0, robux = 149, nombre = "Mochila XXL", texto = "+4 huecos para siempre", color = Color3.fromRGB(46, 180, 165) },
	{ clave = "arcoiris", tipo = "pase", id = 0, robux = 399, nombre = "Aerotabla Arcoíris", texto = "Desde el nivel 1 y con estela de colores", color = Color3.fromRGB(235, 80, 160) },
	{ clave = "burbujas", tipo = "pase", id = 0, robux = 249, nombre = "Mochila de burbujas", texto = "Habilidad exclusiva: vuelas 3 segundos", color = Color3.fromRGB(80, 190, 235) },
	{ clave = "tartas", tipo = "pase", id = 0, robux = 199, nombre = "Cañón de tartas", texto = "Herramienta exclusiva: pringa y frena a tus rivales", color = Color3.fromRGB(255, 130, 160) },
	{ clave = "paloma", tipo = "pase", id = 0, robux = 149, nombre = "Paloma espía", texto = "Habilidad exclusiva: ves a los rivales cercanos", color = Color3.fromRGB(120, 130, 150) },
	{ clave = "disco", tipo = "pase", id = 0, robux = 449, nombre = "Descapotable Disco", texto = "Coche exclusivo con bola de discoteca", color = Color3.fromRGB(170, 80, 240) },
	{ clave = "monedas1", tipo = "producto", id = 0, robux = 49, nombre = "Puñado de monedas", texto = "1.000 monedas", monedas = 1000, color = Color3.fromRGB(70, 140, 255) },
	{ clave = "monedas2", tipo = "producto", id = 0, robux = 199, nombre = "Maletín de monedas", texto = "6.000 monedas", monedas = 6000, color = Color3.fromRGB(70, 140, 255) },
	{ clave = "monedas3", tipo = "producto", id = 0, robux = 499, nombre = "Camión de monedas", texto = "20.000 monedas", monedas = 20000, color = Color3.fromRGB(70, 140, 255) },
	{ clave = "doble", tipo = "producto", id = 0, robux = 99, nombre = "Doble de monedas", texto = "30 minutos de juego", minutos = 30, color = Color3.fromRGB(150, 95, 240) },
}

Config.Misiones = {
	{ id = "vender", texto = "Vende %d objetos", meta = 15 },
	{ id = "guardar", texto = "Guarda %d monedas en la guarida", meta = 1500 },
	{ id = "fugas", texto = "Despista a la policía %d veces", meta = 3 },
	{ id = "arrestos", texto = "Haz %d detenciones como policía", meta = 4 },
	{ id = "habilidad", texto = "Usa tu habilidad %d veces", meta = 10 },
	{ id = "frontera", texto = "Cruza la frontera %d veces con mercancía", meta = 2 },
	{ id = "demanda", texto = "Vende %d objetos de los que más piden", meta = 6 },
}
Config.PremioMision = { monedas = 400, fichas = 1 }
-- Premio por entrar cada día seguido; al séptimo vuelve a empezar.
Config.Diario = {
	{ monedas = 200, fichas = 0 }, { monedas = 300, fichas = 1 }, { monedas = 450, fichas = 0 }, { monedas = 600, fichas = 1 },
	{ monedas = 800, fichas = 1 }, { monedas = 1000, fichas = 1 }, { monedas = 1500, fichas = 3 },
}

Config.MonedasIniciales = 100
Config.FichasTirada = 3
Config.FichasRepetida = 1
Config.MochilaBase = 4
Config.VelocidadBase = 18
Config.TiempoCaptura = 1.2
Config.RadioCaptura = 9
Config.Condena = 16
Config.DuracionFiesta = 90
Config.VentasPorBarrio = 40
Config.Guardias = 9
Config.Mulas = 5

local porId: { [string]: any } = {}
for _, lista in { Config.Calidades :: any, Config.Clases, Config.Mercancia, Config.Patines, Config.Herramientas, Config.Vehiculos, Config.Exclusivas } do
	for _, x in lista do
		assert(not porId[x.id], "id repetido: " .. x.id)
		porId[x.id] = x
	end
end
function Config.busca(id: any): any
	return if type(id) == "string" then porId[id] else nil
end

function Config.clasesDe(calidad: string): { Clase }
	local r = {}
	for _, c in Config.Clases do
		if c.calidad == calidad then table.insert(r, c) end
	end
	return r
end

-- Primero sale la calidad y luego una de sus clases a partes iguales.
function Config.sorteaClase(azar: Random): Clase
	local n, suma = azar:NextNumber(0, 100), 0
	local elegida = Config.Calidades[1]
	for _, q in Config.Calidades do
		suma += q.prob
		if n < suma then
			elegida = q
			break
		end
	end
	local clases = Config.clasesDe(elegida.id)
	return clases[azar:NextInteger(1, #clases)]
end

function Config.probClase(clase: Clase): number
	return porId[clase.calidad].prob / #Config.clasesDe(clase.calidad)
end

function Config.xpNivel(nivel: number): number
	return math.floor(60 * nivel ^ 1.35)
end
function Config.costeMejora(id: string, nivel: number): number
	local m = (Config.Mejoras :: any)[id]
	return math.floor(m.coste * m.factor ^ nivel / 10) * 10
end

function Config.valor(id: string, cual: string, nivel: number): number
	for _, v in porId[id].valores :: any do
		if v[1] == cual then return v[3] + (v[4] - v[3]) * (nivel - 1) / (Config.NivelMaxHerramienta - 1) end
	end
	return 0
end
-- Probabilidad de colar en la frontera: papeles, bultos y si ya te buscan. Se enseña antes de intentarlo.
function Config.cuela(nivel: number, bultos: number, alerta: number): number
	return math.floor(math.clamp(Config.valor("papeles", "cuela", nivel) - bultos * 1.5 - math.floor(alerta) * 15, 5, 96))
end
function Config.costeHerramienta(id: string, nivel: number): number
	local h = porId[id]
	return math.floor(h.coste * h.factor ^ (nivel - 1) / 10) * 10
end
function Config.material(nivel: number): any
	local r = Config.Materiales[1]
	for _, m in Config.Materiales do
		if nivel >= m.desde then r = m end
	end
	return r
end

-- 12345 -> 12.345 ; 0.25 -> 0,25
function Config.num(n: number): string
	if n ~= math.floor(n) then
		return (string.gsub(string.gsub(string.format("%.2f", n), "0+$", ""), "%.", ","))
	end
	local s = tostring(math.floor(n))
	local r = string.gsub(string.reverse(s), "(%d%d%d)", "%1.")
	return (string.gsub(string.reverse(r), "^%.", ""))
end

return Config
