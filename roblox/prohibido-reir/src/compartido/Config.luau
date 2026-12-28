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
	{ id = "pato", nombre = "Pato de goma", coste = 20, venta = 75, nivel = 1, color = Color3.fromRGB(255, 205, 40) },
	{ id = "cojin", nombre = "Cojín pedorro", coste = 45, venta = 165, nivel = 3, color = Color3.fromRGB(255, 105, 140) },
	{ id = "confeti", nombre = "Cañón de confeti", coste = 90, venta = 340, nivel = 6, color = Color3.fromRGB(60, 190, 240) },
	{ id = "caja", nombre = "Caja de música", coste = 170, venta = 640, nivel = 10, color = Color3.fromRGB(170, 110, 235) },
	{ id = "pintura", nombre = "Pintura arcoíris", coste = 320, venta = 1200, nivel = 15, color = Color3.fromRGB(70, 200, 110) },
	{ id = "bola", nombre = "Bola de discoteca", coste = 600, venta = 2300, nivel = 22, color = Color3.fromRGB(200, 215, 235) },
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
	{ id = "esposas", bando = "policia", nombre = "Esposas", texto = "Con la tecla 3, junto a un sospechoso. También detienes más deprisa", coste = 200, factor = 1.7,
		valores = { { "quita", "Detención", 0, 50, " % más rápida" } } },
	{ id = "taser", bando = "policia", nombre = "Táser", texto = "Con la tecla 2: deja quieto a un sospechoso cercano", coste = 250, factor = 1.7,
		valores = { { "alcance", "Alcance", 26, 44, " m" }, { "dura", "Parálisis", 1.8, 3.2, " s" }, { "recarga", "Recarga", 10, 6, " s" } } },
}

-- Armas de los dos bandos: disparan pintura. "dispersion" abre el tiro y "auto" dispara mientras mantienes pulsado.
-- Las de Robux ("pase") hacen el mismo daño por segundo que las que se consiguen jugando, o menos.
Config.Armas = {
	{ id = "pistola", nombre = "Pistola", texto = "Fiable y siempre a mano", coste = 0, nivel = 1, dano = 15, cadencia = 0.3, cargador = 12, recarga = 1.4, alcance = 150, dispersion = 0.008, perdigones = 1, color = Color3.fromRGB(78, 84, 104) },
	{ id = "subfusil", nombre = "Subfusil", texto = "Muchos tiros y poca puntería", coste = 4500, nivel = 4, dano = 7, cadencia = 0.1, cargador = 30, recarga = 2, alcance = 120, dispersion = 0.035, perdigones = 1, auto = true, color = Color3.fromRGB(46, 160, 140) },
	{ id = "escopeta", nombre = "Escopeta", texto = "Tremenda de cerca, floja de lejos", coste = 9000, nivel = 8, dano = 9, cadencia = 0.95, cargador = 6, recarga = 2.4, alcance = 55, dispersion = 0.075, perdigones = 8, color = Color3.fromRGB(190, 108, 60) },
	{ id = "francotirador", nombre = "Rifle de precisión", texto = "Un tiro lento que llega muy lejos", coste = 22000, nivel = 14, dano = 58, cadencia = 1.3, cargador = 5, recarga = 2.6, alcance = 380, dispersion = 0, perdigones = 1, color = Color3.fromRGB(74, 104, 70) },
	{ id = "dobles", nombre = "Pistolas gemelas", texto = "Dos pistolas doradas a la vez", coste = 0, nivel = 1, dano = 13, cadencia = 0.19, cargador = 24, recarga = 1.8, alcance = 150, dispersion = 0.018, perdigones = 1, auto = true, color = Color3.fromRGB(255, 196, 50), pase = "dobles" },
	{ id = "bazuca", nombre = "Bazuca de confeti", texto = "Un pegote enorme cada vez", coste = 0, nivel = 1, dano = 50, cadencia = 1.3, cargador = 4, recarga = 2.8, alcance = 170, dispersion = 0.006, perdigones = 1, color = Color3.fromRGB(255, 90, 160), pase = "bazuca" },
}
-- Taller de tuneo: solo cambia el aspecto. "cromo" y "neon" son packs de Robux.
Config.Tuneo = {
	{ id = "p_coral", parte = "pintura", nombre = "Coral", coste = 600, color = Color3.fromRGB(255, 90, 95) },
	{ id = "p_azul", parte = "pintura", nombre = "Azul eléctrico", coste = 600, color = Color3.fromRGB(40, 110, 255) },
	{ id = "p_lima", parte = "pintura", nombre = "Lima", coste = 600, color = Color3.fromRGB(160, 225, 60) },
	{ id = "p_menta", parte = "pintura", nombre = "Menta", coste = 600, color = Color3.fromRGB(90, 220, 180) },
	{ id = "p_violeta", parte = "pintura", nombre = "Violeta", coste = 600, color = Color3.fromRGB(150, 80, 240) },
	{ id = "p_negro", parte = "pintura", nombre = "Negro mate", coste = 1500, color = Color3.fromRGB(38, 40, 48) },
	{ id = "p_blanco", parte = "pintura", nombre = "Blanco perla", coste = 1500, color = Color3.fromRGB(246, 244, 240) },
	{ id = "p_cromo", parte = "pintura", nombre = "Cromo", coste = 0, color = Color3.fromRGB(214, 222, 236), brillo = true, pase = "cromo" },
	{ id = "p_oro", parte = "pintura", nombre = "Oro macizo", coste = 0, color = Color3.fromRGB(255, 200, 60), brillo = true, pase = "cromo" },
	{ id = "l_negras", parte = "llantas", nombre = "Negras", coste = 900, color = Color3.fromRGB(46, 48, 60) },
	{ id = "l_rojas", parte = "llantas", nombre = "Rojas", coste = 1200, color = Color3.fromRGB(235, 60, 70) },
	{ id = "l_doradas", parte = "llantas", nombre = "Doradas", coste = 2800, color = Color3.fromRGB(255, 200, 60) },
	{ id = "l_luz", parte = "llantas", nombre = "De luz", coste = 0, color = Color3.fromRGB(90, 240, 255), luz = true, pase = "neon" },
	{ id = "a_sencillo", parte = "aleron", nombre = "Sencillo", coste = 1800, color = Color3.fromRGB(60, 64, 82) },
	{ id = "a_doble", parte = "aleron", nombre = "Doble", coste = 4500, color = Color3.fromRGB(60, 64, 82) },
	{ id = "a_alas", parte = "aleron", nombre = "Alas de dragón", coste = 0, color = Color3.fromRGB(255, 200, 60), pase = "cromo" },
	{ id = "n_rosa", parte = "neon", nombre = "Rosa", coste = 0, color = Color3.fromRGB(255, 60, 180), pase = "neon" },
	{ id = "n_azul", parte = "neon", nombre = "Azul", coste = 0, color = Color3.fromRGB(40, 140, 255), pase = "neon" },
	{ id = "n_verde", parte = "neon", nombre = "Verde", coste = 0, color = Color3.fromRGB(60, 255, 130), pase = "neon" },
	{ id = "n_naranja", parte = "neon", nombre = "Naranja", coste = 0, color = Color3.fromRGB(255, 140, 30), pase = "neon" },
}
Config.PartesTuneo = { { "pintura", "Pintura" }, { "llantas", "Llantas" }, { "aleron", "Alerón" }, { "neon", "Neón" } }

Config.VidaCoche = 180
Config.VidaNpc = 60

-- El material cambia con el nivel, y se nota en la mano.
Config.Materiales = {
	{ desde = 1, nombre = "de madera", color = Color3.fromRGB(176, 124, 78) },
	{ desde = 4, nombre = "de acero", color = Color3.fromRGB(150, 165, 185) },
	{ desde = 7, nombre = "de oro", color = Color3.fromRGB(255, 196, 50) },
	{ desde = 10, nombre = "arcoíris", color = Color3.fromRGB(255, 80, 160) },
}

-- Vehículos. La mercancía va en el maletero: los guardias no la ven si no te buscan ya.
Config.Vehiculos = {
	{ id = "patrulla", nombre = "Coche patrulla", bando = "policia", coste = 0, velocidad = 62, maletero = 0, color = Color3.fromRGB(30, 42, 78) },
	{ id = "berlina", nombre = "Patrulla rápida", bando = "policia", coste = 18000, velocidad = 78, maletero = 0, color = Color3.fromRGB(26, 30, 40) },
	{ id = "interceptor", nombre = "Interceptor", bando = "policia", coste = 0, velocidad = 78, maletero = 0, color = Color3.fromRGB(22, 52, 128), pase = "interceptor" },
	{ id = "utilitario", nombre = "Utilitario", coste = 0, velocidad = 48, maletero = 0, color = Color3.fromRGB(150, 34, 38) },
	{ id = "furgoneta", nombre = "Furgoneta de mudanzas", coste = 9000, velocidad = 44, maletero = 6, color = Color3.fromRGB(206, 208, 204) },
	{ id = "deportivo", nombre = "Deportivo", coste = 32000, velocidad = 78, maletero = 0, color = Color3.fromRGB(28, 62, 140) },
	{ id = "disco", nombre = "Descapotable Disco", coste = 0, velocidad = 78, maletero = 0, color = Color3.fromRGB(104, 52, 168), pase = "disco" },
	{ id = "monstruo", nombre = "Camión Monstruo", coste = 0, velocidad = 66, maletero = 5, color = Color3.fromRGB(48, 110, 62), pase = "monstruo" },
}

-- "paga" es lo que sube el precio en el almacén viejo, al fondo de la ciudad y vigilado.
Config.Frontera = { paga = 1.6, bomba = 200, papeles = 40, abierta = 45, paso = 9 }

-- Exclusivas de Robux: se compran sabiendo qué son y cada una tiene su tecla.
Config.Exclusivas = {
	{ id = "burbujas", pase = "burbujas", tecla = "T", nombre = "Mochila de burbujas", texto = "Vuelas 3 segundos entre burbujas", recarga = 25 },
	{ id = "tartas", pase = "tartas", tecla = "G", nombre = "Cañón de tartas", texto = "Frena y pringa la pantalla de los rivales que tengas delante", recarga = 16 },
	{ id = "paloma", pase = "paloma", tecla = "Y", nombre = "Paloma espía", texto = "Te enseña 8 segundos dónde están los rivales cercanos", recarga = 30 },
	{ id = "pinchos", pase = "pinchos", tecla = "H", nombre = "Tira de pinchos", texto = "La pones en el suelo y pincha las ruedas del primer rival que pase", recarga = 18 },
}

-- PACKS DE ROBUX. Créalos en create.roblox.com (tu juego > Monetización) y pega aquí cada número en "id".
-- Mientras "id" sea 0, el pack sale como "Próximamente" y no se puede comprar.
-- "robux" es solo el precio que te sugiero al crearlo: en el juego se enseña el precio real de Roblox.
-- Ninguno da fichas ni tiradas de clase: Roblox trata el azar de pago aparte, con normas propias.
-- PEGA AQUÍ LOS NÚMEROS DE TUS PACKS. Con 0 sale "Próximamente" y nadie puede comprarlo.
Config.Ids = {
	-- Pases (Passes)
	inicio = 0, -- Pack de bienvenida
	vip = 0, -- VIP Colorín
	mochilaxxl = 0, -- Mochila XXL
	arcoiris = 0, -- Aerotabla Arcoíris
	burbujas = 0, -- Mochila de burbujas
	tartas = 0, -- Cañón de tartas
	paloma = 0, -- Paloma espía
	disco = 0, -- Descapotable Disco
	pinchos = 0, -- Tira de pinchos
	neon = 0, -- Pack Neón
	cromo = 0, -- Pack Cromo
	monstruo = 0, -- Camión Monstruo
	interceptor = 0, -- Interceptor
	dobles = 0, -- Pistolas gemelas
	bazuca = 0, -- Bazuca de confeti
	-- Productos (Developer Products)
	monedas1 = 0, -- Puñado de monedas
	monedas2 = 0, -- Maletín de monedas
	monedas3 = 0, -- Camión de monedas
	monedas4 = 0, -- Tren de monedas
	doble = 0, -- Doble de monedas
}
Config.Packs = {
	{ clave = "inicio", tipo = "pase", id = Config.Ids.inicio, robux = 79, nombre = "Pack de bienvenida", texto = "3.000 monedas y el Patinete", vale = 4500, color = Color3.fromRGB(255, 90, 95) },
	{ clave = "vip", tipo = "pase", id = Config.Ids.vip, robux = 299, nombre = "VIP Colorín", texto = "+20 % de monedas siempre, estela y nombre dorado", color = Color3.fromRGB(255, 180, 40) },
	{ clave = "mochilaxxl", tipo = "pase", id = Config.Ids.mochilaxxl, robux = 149, nombre = "Mochila XXL", texto = "+4 huecos para siempre", color = Color3.fromRGB(46, 180, 165) },
	{ clave = "arcoiris", tipo = "pase", id = Config.Ids.arcoiris, robux = 399, nombre = "Aerotabla Arcoíris", texto = "Desde el nivel 1 y con estela de colores", color = Color3.fromRGB(235, 80, 160) },
	{ clave = "burbujas", tipo = "pase", id = Config.Ids.burbujas, robux = 249, nombre = "Mochila de burbujas", texto = "Habilidad exclusiva: vuelas 3 segundos", color = Color3.fromRGB(80, 190, 235) },
	{ clave = "tartas", tipo = "pase", id = Config.Ids.tartas, robux = 199, nombre = "Cañón de tartas", texto = "Herramienta exclusiva: pringa y frena a tus rivales", color = Color3.fromRGB(255, 130, 160) },
	{ clave = "paloma", tipo = "pase", id = Config.Ids.paloma, robux = 149, nombre = "Paloma espía", texto = "Habilidad exclusiva: ves a los rivales cercanos", color = Color3.fromRGB(120, 130, 150) },
	{ clave = "disco", tipo = "pase", id = Config.Ids.disco, robux = 449, nombre = "Descapotable Disco", texto = "Coche exclusivo con bola de discoteca", color = Color3.fromRGB(170, 80, 240) },
	{ clave = "pinchos", tipo = "pase", id = Config.Ids.pinchos, robux = 149, nombre = "Tira de pinchos", texto = "Ponla en el suelo y pincha las ruedas de tus rivales", color = Color3.fromRGB(120, 130, 150) },
	{ clave = "neon", tipo = "pase", id = Config.Ids.neon, robux = 129, nombre = "Pack Neón", texto = "Luces bajo el coche en 4 colores y llantas de luz", color = Color3.fromRGB(255, 60, 180) },
	{ clave = "cromo", tipo = "pase", id = Config.Ids.cromo, robux = 149, nombre = "Pack Cromo", texto = "Pintura de cromo y de oro, y alas de dragón", color = Color3.fromRGB(214, 222, 236) },
	{ clave = "monstruo", tipo = "pase", id = Config.Ids.monstruo, robux = 299, nombre = "Camión Monstruo", texto = "Ruedas gigantes y 5 huecos de maletero", color = Color3.fromRGB(80, 210, 90) },
	{ clave = "interceptor", tipo = "pase", id = Config.Ids.interceptor, robux = 249, nombre = "Interceptor", texto = "El deportivo de la policía", color = Color3.fromRGB(30, 90, 220) },
	{ clave = "dobles", tipo = "pase", id = Config.Ids.dobles, robux = 199, nombre = "Pistolas gemelas", texto = "Dos pistolas doradas a la vez", color = Color3.fromRGB(255, 196, 50) },
	{ clave = "bazuca", tipo = "pase", id = Config.Ids.bazuca, robux = 249, nombre = "Bazuca de confeti", texto = "Un pegote enorme cada vez", color = Color3.fromRGB(255, 90, 160) },
	{ clave = "monedas1", tipo = "producto", id = Config.Ids.monedas1, robux = 49, nombre = "Puñado de monedas", texto = "1.000 monedas", monedas = 1000, color = Color3.fromRGB(70, 140, 255) },
	{ clave = "monedas2", tipo = "producto", id = Config.Ids.monedas2, robux = 199, nombre = "Maletín de monedas", texto = "6.000 monedas", monedas = 6000, color = Color3.fromRGB(70, 140, 255) },
	{ clave = "monedas3", tipo = "producto", id = Config.Ids.monedas3, robux = 499, nombre = "Camión de monedas", texto = "20.000 monedas", monedas = 20000, color = Color3.fromRGB(70, 140, 255) },
	{ clave = "monedas4", tipo = "producto", id = Config.Ids.monedas4, robux = 999, nombre = "Tren de monedas", texto = "50.000 monedas", monedas = 50000, color = Color3.fromRGB(70, 140, 255) },
	{ clave = "doble", tipo = "producto", id = Config.Ids.doble, robux = 99, nombre = "Doble de monedas", texto = "30 minutos de juego", minutos = 30, color = Color3.fromRGB(150, 95, 240) },
}

Config.Misiones = {
	{ id = "vender", texto = "Vende %d objetos", meta = 15 },
	{ id = "guardar", texto = "Guarda %d monedas en la guarida", meta = 1500 },
	{ id = "fugas", texto = "Despista a la policía %d veces", meta = 3 },
	{ id = "arrestos", texto = "Haz %d detenciones como policía", meta = 4 },
	{ id = "habilidad", texto = "Usa tu habilidad %d veces", meta = 10 },
	{ id = "frontera", texto = "Mete mercancía en la ciudad %d veces", meta = 2 },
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
Config.Guardias = 13
Config.Vecinos = 12
-- Persecuciones: coches de la Brigada que salen a por ti con 2 luces de alerta o más
Config.Patrullas = 8
Config.ProbControl = 0.55 -- de que te registren en el control de la carretera si pasas por el asfalto
Config.ProbChivato = 0.3 -- de que un vecino avise si te ve pasar con el saco
Config.PagaUrgente = 2
Config.Mulas = 5

local porId: { [string]: any } = {}
for _, lista in { Config.Calidades :: any, Config.Clases, Config.Mercancia, Config.Patines, Config.Herramientas, Config.Vehiculos, Config.Exclusivas, Config.Armas, Config.Tuneo } do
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
-- Rebaja de verdad: cuánto ahorras frente a comprar las mismas monedas con el pack más pequeño.
-- "vale" es lo que cuesta en monedas todo lo que trae el pack. Devuelve el tanto por ciento, o 0.
function Config.rebaja(pack: any, precio: number?, precioBase: number?): number
	local base = nil
	for _, p in Config.Packs :: any do
		if p.clave == "monedas1" then base = p end
	end
	local monedas = pack.vale or pack.monedas
	if not monedas or pack == base then return 0 end
	local suelto = monedas / base.monedas * (precioBase or base.robux)
	return math.max(0, math.floor((1 - (precio or pack.robux) / suelto) * 100))
end
-- Cada nivel de un arma suma un 6 % de daño.
function Config.danoArma(id: string, nivel: number): number
	return porId[id].dano * (1 + 0.06 * (math.clamp(nivel, 1, Config.NivelMaxHerramienta) - 1))
end
function Config.costeArma(id: string, nivel: number): number
	return math.floor((300 + porId[id].coste * 0.12) * 1.55 ^ (nivel - 1) / 10 + 0.5) * 10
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
