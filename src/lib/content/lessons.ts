import type { Lesson, LessonCategory } from "../types";
import { daysBetween, todayKey } from "../utils";

/**
 * Lecciones de "Aprende cosas nuevas".
 * Contenido escrito y revisado (no generado al vuelo), disponible sin IA.
 * Con IA configurada se pueden generar lecciones nuevas ilimitadas.
 */

export const CATEGORIES: { id: LessonCategory; name: string; icon: string; color: string }[] = [
  { id: "ciencia", name: "Ciencia", icon: "Atom", color: "from-sky-500 to-blue-600" },
  { id: "historia", name: "Historia", icon: "Landmark", color: "from-amber-500 to-orange-600" },
  { id: "tecnologia", name: "Tecnología", icon: "Cpu", color: "from-cyan-500 to-teal-600" },
  { id: "psicologia", name: "Psicología", icon: "Brain", color: "from-pink-500 to-rose-600" },
  { id: "matematicas", name: "Matemáticas", icon: "Sigma", color: "from-indigo-500 to-blue-700" },
  { id: "economia", name: "Economía", icon: "PiggyBank", color: "from-emerald-500 to-green-600" },
  { id: "geografia", name: "Geografía", icon: "Globe2", color: "from-lime-500 to-emerald-600" },
  { id: "cultura", name: "Cultura general", icon: "BookOpen", color: "from-violet-500 to-purple-600" },
  { id: "ia", name: "Inteligencia artificial", icon: "Sparkles", color: "from-fuchsia-500 to-violet-700" },
];

export const LESSONS: Lesson[] = [
  // ── CIENCIA ──
  {
    id: "ciencia-por-que-el-cielo-es-azul",
    category: "ciencia",
    title: "¿Por qué el cielo es azul?",
    hook: "La luz del Sol es blanca… y sin embargo el cielo es azul y los atardeceres rojos.",
    explanation: [
      "La luz blanca del Sol es una mezcla de todos los colores, y cada color es una onda con una longitud distinta: el rojo tiene ondas largas y el azul y el violeta, cortas.",
      "Cuando la luz atraviesa la atmósfera choca con moléculas de nitrógeno y oxígeno, mucho más pequeñas que la longitud de onda de la luz. Estas moléculas desvían (dispersan) la luz, pero no a todos los colores por igual: la dispersión es muchísimo más intensa en las ondas cortas. Es la llamada dispersión de Rayleigh.",
      "Por eso la luz azul rebota por todo el cielo y nos llega desde cualquier dirección. ¿Y el violeta, que es aún más corto? El Sol emite menos violeta, parte se absorbe en la alta atmósfera y nuestros ojos son menos sensibles a él.",
    ],
    examples: [
      "Al atardecer la luz recorre mucha más atmósfera: el azul se dispersa por el camino y nos llegan sobre todo naranjas y rojos.",
      "En la Luna, sin atmósfera, el cielo es negro incluso de día.",
      "Las nubes son blancas porque sus gotas son grandes y dispersan todos los colores por igual (dispersión de Mie).",
    ],
    curiosities: [
      "En Marte los atardeceres son azulados: el polvo marciano dispersa la luz de forma diferente.",
      "Lord Rayleigh, que explicó el fenómeno en 1871, ganó después el Nobel de Física por descubrir el argón.",
    ],
    quiz: [
      { question: "¿Qué colores se dispersan más en la atmósfera?", options: ["Los de onda larga (rojos)", "Los de onda corta (azules)", "Todos por igual", "Solo el verde"], correctIndex: 1, explanation: "La dispersión de Rayleigh es mucho mayor en longitudes de onda cortas." },
      { question: "¿Por qué los atardeceres son rojizos?", options: ["El Sol cambia de color", "La luz atraviesa más atmósfera y pierde el azul", "Hay más contaminación por la tarde", "Por el reflejo del mar"], correctIndex: 1, explanation: "Con el Sol bajo, el camino de la luz es más largo y el azul se dispersa antes de llegarnos." },
      { question: "¿De qué color es el cielo diurno en la Luna?", options: ["Azul", "Rojo", "Negro", "Blanco"], correctIndex: 2, explanation: "Sin atmósfera no hay nada que disperse la luz." },
    ],
    recommendation: "Busca qué es la dispersión de Mie y por qué el humo de una hoguera se ve azulado contra un fondo oscuro.",
    minutes: 5,
  },
  {
    id: "ciencia-vacunas",
    category: "ciencia",
    title: "Cómo entrena una vacuna a tu sistema inmune",
    hook: "Tu cuerpo aprende a combatir un enemigo… sin haberlo visto nunca de verdad.",
    explanation: [
      "El sistema inmunitario reconoce a los invasores por unas moléculas características de su superficie llamadas antígenos. La primera vez que se encuentra con un patógeno tarda días en organizar la respuesta, y mientras tanto enfermamos.",
      "Una vacuna presenta al cuerpo esos antígenos de forma segura: un virus inactivado, un fragmento de proteína o, en las vacunas de ARNm, las instrucciones para que nuestras propias células fabriquen temporalmente esa proteína.",
      "El sistema inmune reacciona, produce anticuerpos y, sobre todo, crea células de memoria (linfocitos B y T). Si más tarde llega el patógeno real, la respuesta es rápida y potente, y la infección suele frenarse antes de causar enfermedad grave.",
    ],
    examples: [
      "La vacuna del tétanos usa una toxina inactivada (toxoide).",
      "Las vacunas de ARNm contra la COVID-19 enseñan a las células a fabricar la proteína S del virus.",
      "Las dosis de recuerdo refuerzan la memoria inmunitaria cuando se debilita con el tiempo.",
    ],
    curiosities: [
      "La palabra «vacuna» viene de vacca: Edward Jenner usó en 1796 material de la viruela bovina para proteger contra la viruela humana.",
      "La viruela es la única enfermedad humana erradicada del planeta (1980), gracias a la vacunación.",
    ],
    quiz: [
      { question: "¿Qué reconoce el sistema inmunitario en un patógeno?", options: ["Su ADN completo", "Los antígenos", "Su tamaño", "Su color"], correctIndex: 1, explanation: "Los antígenos son las moléculas que identifican al invasor." },
      { question: "¿Qué deja una vacuna en el organismo que protege a largo plazo?", options: ["Virus vivos", "Células de memoria", "Antibióticos", "Glóbulos rojos"], correctIndex: 1, explanation: "Las células de memoria permiten una respuesta rápida ante el patógeno real." },
      { question: "¿Qué hace una vacuna de ARNm?", options: ["Modifica tu ADN", "Da instrucciones para fabricar una proteína del virus", "Contiene el virus completo", "Mata bacterias"], correctIndex: 1, explanation: "El ARNm se degrada en poco tiempo y no entra en el núcleo; solo sirve de receta temporal." },
    ],
    recommendation: "Investiga qué es la inmunidad de grupo y por qué protege a quienes no pueden vacunarse.",
    minutes: 6,
  },
  // ── HISTORIA ──
  {
    id: "historia-imprenta",
    category: "historia",
    title: "La imprenta: el invento que aceleró las ideas",
    hook: "Antes de 1450, copiar un libro podía llevar meses. Después, días.",
    explanation: [
      "Hacia 1450, Johannes Gutenberg combinó en Maguncia (Alemania) varias técnicas: tipos móviles de metal fundidos en serie, una tinta con base de aceite y una prensa adaptada de las que se usaban para el vino.",
      "Los tipos móviles eran letras sueltas que se componían para formar una página y luego se reutilizaban. Esto abarató enormemente los libros y permitió hacer cientos de copias idénticas.",
      "En apenas 50 años se imprimieron millones de libros en Europa. La imprenta impulsó la alfabetización, la difusión de la Reforma protestante, la ciencia moderna (los científicos podían compartir resultados exactos) y la fijación de las lenguas nacionales.",
    ],
    examples: [
      "La Biblia de Gutenberg (c. 1455) fue uno de los primeros libros impresos con tipos móviles en Europa.",
      "Las 95 tesis de Lutero (1517) se difundieron por Alemania en semanas gracias a la imprenta.",
    ],
    curiosities: [
      "En China, Bi Sheng ya había inventado tipos móviles de cerámica hacia 1040.",
      "Los libros impresos antes de 1501 se llaman incunables («en la cuna»).",
    ],
    quiz: [
      { question: "¿Quién desarrolló la imprenta de tipos móviles en Europa?", options: ["Leonardo da Vinci", "Johannes Gutenberg", "Galileo", "Martín Lutero"], correctIndex: 1, explanation: "Gutenberg, hacia 1450, en Maguncia." },
      { question: "¿Qué ventaja principal tenían los tipos móviles?", options: ["Eran de oro", "Se podían reutilizar para componer páginas distintas", "Imprimían en color", "No necesitaban tinta"], correctIndex: 1, explanation: "Las letras sueltas se recombinaban, lo que abarataba la producción." },
      { question: "¿Cómo se llaman los libros impresos antes de 1501?", options: ["Códices", "Pergaminos", "Incunables", "Manuscritos"], correctIndex: 2, explanation: "Del latín incunabula, «cuna»." },
    ],
    recommendation: "Compara la imprenta con Internet: ¿qué cambios sociales se parecen?",
    minutes: 5,
  },
  {
    id: "historia-ruta-de-la-seda",
    category: "historia",
    title: "La Ruta de la Seda",
    hook: "No era una carretera ni solo transportaba seda, pero conectó medio mundo durante 1500 años.",
    explanation: [
      "La Ruta de la Seda fue una red de caminos comerciales terrestres y marítimos que unió China con Asia Central, Persia, el mundo árabe y Europa desde el siglo II a. C. hasta el siglo XV aproximadamente.",
      "Casi nadie la recorría entera: las mercancías pasaban de mano en mano entre comerciantes de ciudades como Samarcanda o Bujará. Circulaban seda, especias, papel, porcelana, caballos, metales preciosos…",
      "Pero lo más importante fue lo que viajaba sin pagar aduana: ideas, religiones (el budismo llegó así a China), técnicas como el papel o la pólvora, y también enfermedades, como la peste negra del siglo XIV.",
    ],
    examples: [
      "El papel, inventado en China, llegó a Europa a través del mundo islámico (Samarcanda, Bagdad, al-Ándalus).",
      "Marco Polo describió en el siglo XIII su viaje hasta la corte de Kublai Kan.",
    ],
    curiosities: [
      "El nombre «Ruta de la Seda» no es antiguo: lo acuñó el geógrafo alemán Ferdinand von Richthofen en 1877.",
      "Los romanos llegaron a prohibir a los hombres vestir seda por considerarla un lujo excesivo.",
    ],
    quiz: [
      { question: "¿Qué unía la Ruta de la Seda?", options: ["América y Europa", "China con Asia Central, Oriente Medio y Europa", "África y Australia", "Solo ciudades chinas"], correctIndex: 1, explanation: "Era una red euroasiática terrestre y marítima." },
      { question: "¿Cuál de estas cosas viajó por la Ruta de la Seda?", options: ["La patata", "El papel", "El chocolate", "El tabaco"], correctIndex: 1, explanation: "Patata, chocolate y tabaco son americanos y llegaron más tarde." },
      { question: "¿Quién acuñó el nombre «Ruta de la Seda»?", options: ["Marco Polo", "Confucio", "Ferdinand von Richthofen", "Alejandro Magno"], correctIndex: 2, explanation: "Fue en 1877." },
    ],
    recommendation: "Busca en un mapa Samarcanda y Bujará, y lee sobre su arquitectura.",
    minutes: 5,
  },
  // ── TECNOLOGÍA ──
  {
    id: "tecnologia-como-funciona-internet",
    category: "tecnologia",
    title: "Cómo viaja un mensaje por Internet",
    hook: "Cuando envías una foto, en realidad viaja troceada en miles de paquetes.",
    explanation: [
      "Internet es una red de redes. Cada dispositivo conectado tiene una dirección IP, como una dirección postal. Cuando escribes una web, el sistema DNS (la «agenda» de Internet) traduce el nombre, por ejemplo wikipedia.org, a la IP del servidor.",
      "Los datos no viajan enteros: se dividen en paquetes pequeños. Cada paquete lleva la dirección de origen y destino y un número de orden. Los routers deciden en cada salto el mejor camino, y paquetes del mismo mensaje pueden ir por rutas distintas.",
      "En destino, el protocolo TCP reordena los paquetes, comprueba que no falte ninguno y pide de nuevo los perdidos. Gran parte de ese viaje intercontinental se hace por cables de fibra óptica submarinos, donde la información viaja como pulsos de luz.",
    ],
    examples: [
      "Abrir una web implica: DNS → conexión con el servidor → petición HTTP → respuesta en paquetes → el navegador la dibuja.",
      "Una videollamada usa protocolos que priorizan la velocidad sobre la perfección: si se pierde un paquete, no se espera a recuperarlo.",
    ],
    curiosities: [
      "Más del 95 % del tráfico intercontinental de datos viaja por cables bajo el mar, no por satélites.",
      "El primer mensaje enviado por ARPANET (1969) fue «LO»: el sistema se colgó al escribir «LOGIN».",
    ],
    quiz: [
      { question: "¿Qué hace el DNS?", options: ["Cifra los mensajes", "Traduce nombres de dominio a direcciones IP", "Fabrica cables", "Bloquea virus"], correctIndex: 1, explanation: "Es la agenda que convierte nombres en direcciones numéricas." },
      { question: "¿Cómo viajan los datos por Internet?", options: ["En un único bloque", "Divididos en paquetes", "Por ondas de radio siempre", "En correo postal"], correctIndex: 1, explanation: "Los paquetes pueden seguir rutas distintas y se reordenan al llegar." },
      { question: "¿Por dónde viaja la mayoría del tráfico intercontinental?", options: ["Satélites", "Cables submarinos", "Torres 5G", "Globos"], correctIndex: 1, explanation: "Los cables de fibra óptica submarinos transportan la gran mayoría." },
    ],
    recommendation: "Busca un mapa interactivo de cables submarinos y localiza los que llegan a tu país.",
    minutes: 5,
  },
  {
    id: "tecnologia-contrasenas",
    category: "tecnologia",
    title: "Por qué una contraseña larga vence a una «complicada»",
    hook: "«correcto caballo batería grapa» es más segura que «P@ssw0rd!».",
    explanation: [
      "Los atacantes no adivinan contraseñas a mano: prueban miles de millones de combinaciones por segundo con programas que conocen los trucos habituales (cambiar a por @, añadir 123 o un signo al final).",
      "La fuerza de una contraseña depende de cuántas combinaciones posibles hay, lo que se mide como entropía. Cada carácter extra multiplica las posibilidades, así que la longitud pesa más que meter símbolos.",
      "Lo más seguro: frases largas y aleatorias, una contraseña distinta para cada servicio (un gestor de contraseñas ayuda) y activar la verificación en dos pasos, que protege aunque te roben la contraseña.",
    ],
    examples: [
      "Una contraseña de 8 caracteres con símbolos puede caer en horas; una frase de 4–5 palabras aleatorias puede requerir siglos.",
      "Si reutilizas una contraseña y se filtra en una web, los atacantes la probarán en tu correo y redes sociales (credential stuffing).",
    ],
    curiosities: [
      "«123456» lleva años siendo una de las contraseñas más usadas del mundo.",
      "Las webs serias no guardan tu contraseña, sino un hash: una huella matemática de la que no se puede recuperar el original.",
    ],
    quiz: [
      { question: "¿Qué aumenta más la seguridad de una contraseña?", options: ["Cambiar letras por símbolos", "La longitud", "Usar tu fecha de nacimiento", "Ponerla en mayúsculas"], correctIndex: 1, explanation: "Cada carácter adicional multiplica las combinaciones posibles." },
      { question: "¿Por qué no hay que reutilizar contraseñas?", options: ["Porque caducan", "Porque si se filtra una, caen todas tus cuentas", "Porque lo prohíbe la ley", "No pasa nada"], correctIndex: 1, explanation: "Los atacantes prueban las contraseñas filtradas en otros servicios." },
      { question: "¿Qué protege aunque roben tu contraseña?", options: ["El antivirus", "La verificación en dos pasos", "El modo incógnito", "Borrar cookies"], correctIndex: 1, explanation: "Hace falta un segundo factor (app, llave física…)." },
    ],
    recommendation: "Activa la verificación en dos pasos en tu correo hoy mismo.",
    minutes: 4,
  },
  // ── PSICOLOGÍA ──
  {
    id: "psicologia-curva-del-olvido",
    category: "psicologia",
    title: "La curva del olvido (y cómo vencerla)",
    hook: "En 24 horas puedes olvidar más de la mitad de lo que estudiaste hoy.",
    explanation: [
      "En 1885 Hermann Ebbinghaus memorizó listas de sílabas sin sentido y midió cuánto recordaba con el tiempo. Descubrió que el olvido es muy rápido al principio y luego se frena: es la curva del olvido.",
      "Lo interesante es que cada repaso «reinicia» la curva y la hace más plana: después de repasar, olvidas más despacio. Repasar justo cuando estás a punto de olvidar es lo más eficiente.",
      "En eso se basa la repetición espaciada: repasos a intervalos crecientes (1 día, 3 días, 1 semana, 1 mes…). Si además te obligas a recordar sin mirar (recuperación activa), la memoria se fortalece mucho más que releyendo.",
    ],
    examples: [
      "Las flashcards de STUDYVERSE programan cada tarjeta según lo bien que la recordaste.",
      "Hacer un examen de práctica es más eficaz que releer los apuntes dos veces: es el efecto test.",
    ],
    curiosities: [
      "Ebbinghaus fue su propio y único sujeto experimental: memorizó miles de sílabas como «DAX» o «BOK».",
      "Dormir bien después de estudiar ayuda a consolidar los recuerdos.",
    ],
    quiz: [
      { question: "¿Cómo es el olvido según Ebbinghaus?", options: ["Lento al principio y rápido después", "Rápido al principio y más lento después", "Constante", "No existe si estudias mucho"], correctIndex: 1, explanation: "La mayor pérdida ocurre en las primeras horas." },
      { question: "¿Qué efecto tiene un repaso sobre la curva?", options: ["Ninguno", "La hace más plana", "La acelera", "Borra lo aprendido"], correctIndex: 1, explanation: "Tras cada repaso olvidamos más despacio." },
      { question: "¿Qué técnica es más eficaz?", options: ["Releer subrayando", "Intentar recordar sin mirar", "Copiar los apuntes", "Escuchar música mientras lees"], correctIndex: 1, explanation: "La recuperación activa fortalece la memoria." },
    ],
    recommendation: "Crea 10 flashcards de lo que hayas estudiado hoy y repásalas mañana.",
    minutes: 5,
  },
  {
    id: "psicologia-sesgo-de-confirmacion",
    category: "psicologia",
    title: "El sesgo de confirmación",
    hook: "Tu cerebro es un abogado defensor de lo que ya crees.",
    explanation: [
      "El sesgo de confirmación es la tendencia a buscar, interpretar y recordar la información que confirma lo que ya pensamos, y a ignorar o restar importancia a la que lo contradice.",
      "No es falta de inteligencia: es un atajo mental que ahorra esfuerzo y protege nuestra identidad. Pero nos hace sentirnos más seguros de lo que deberíamos y dificulta cambiar de opinión con buenos argumentos.",
      "Para combatirlo: busca activamente pruebas en contra de tu idea, pregúntate «¿qué me haría cambiar de opinión?» y escucha a quien piensa distinto intentando entender su mejor argumento.",
    ],
    examples: [
      "Los algoritmos de redes sociales te muestran más de lo que ya te gusta, reforzando el sesgo (burbujas de filtro).",
      "Si crees que eres malo en matemáticas, recordarás los fallos y olvidarás los aciertos.",
    ],
    curiosities: [
      "En el experimento 2-4-6 de Peter Wason (1960), casi nadie probaba ejemplos que pudieran refutar su hipótesis.",
      "Los científicos usan experimentos de control y revisión por pares precisamente para protegerse de este sesgo.",
    ],
    quiz: [
      { question: "¿Qué es el sesgo de confirmación?", options: ["Confirmar las citas médicas", "Favorecer la información que apoya lo que ya creemos", "Olvidar lo estudiado", "Cambiar de opinión a menudo"], correctIndex: 1, explanation: "Filtramos la información a favor de nuestras creencias." },
      { question: "¿Qué ayuda a reducirlo?", options: ["Leer solo fuentes afines", "Buscar pruebas en contra de nuestra idea", "Discutir más fuerte", "No informarse"], correctIndex: 1, explanation: "Intentar refutar tu propia idea es el antídoto." },
      { question: "¿Qué refuerza este sesgo en Internet?", options: ["Las burbujas de filtro", "La fibra óptica", "Los antivirus", "El modo oscuro"], correctIndex: 0, explanation: "Los algoritmos personalizan lo que vemos." },
    ],
    recommendation: "Elige una opinión tuya y busca el mejor argumento en contra que encuentres.",
    minutes: 4,
  },
  // ── MATEMÁTICAS ──
  {
    id: "matematicas-interes-compuesto",
    category: "matematicas",
    title: "La magia del crecimiento exponencial",
    hook: "Si doblas un folio 42 veces, su grosor llegaría a la Luna.",
    explanation: [
      "Crecer de forma lineal es sumar la misma cantidad cada vez: 2, 4, 6, 8… Crecer de forma exponencial es multiplicar por la misma cantidad: 2, 4, 8, 16… Al principio parecen similares, pero lo exponencial acaba disparándose.",
      "Un folio mide unos 0,1 mm. Cada doblez duplica el grosor: tras 10 dobleces mide unos 10 cm; tras 20, más de 100 m; tras 42, unos 440 000 km, más que la distancia a la Luna (384 000 km).",
      "Nuestro cerebro piensa en lineal, por eso lo exponencial nos sorprende: en epidemias, en el interés compuesto o en la potencia de los ordenadores.",
    ],
    examples: [
      "Interés compuesto: 1000 € al 7 % anual se convierten en unos 2000 € en 10 años y en unos 7600 € en 30.",
      "Regla del 72: divide 72 entre el porcentaje de crecimiento para saber cuántos años tarda algo en duplicarse (72 / 7 ≈ 10 años).",
    ],
    curiosities: [
      "Según la leyenda, el inventor del ajedrez pidió un grano de trigo en la primera casilla e ir duplicando: en total, más de 18 trillones de granos.",
      "Físicamente es casi imposible doblar un papel más de 7–8 veces; el récord está en 12, con un papel larguísimo.",
    ],
    quiz: [
      { question: "¿Cuál es una secuencia exponencial?", options: ["3, 6, 9, 12", "3, 9, 27, 81", "1, 2, 3, 4", "10, 20, 30, 40"], correctIndex: 1, explanation: "Cada término se multiplica por 3." },
      { question: "Según la regla del 72, ¿cuánto tarda en duplicarse algo que crece un 8 % al año?", options: ["8 años", "9 años", "12 años", "72 años"], correctIndex: 1, explanation: "72 / 8 = 9." },
      { question: "¿Por qué nos sorprende el crecimiento exponencial?", options: ["Porque no existe", "Porque solemos pensar de forma lineal", "Porque es lento", "Porque solo ocurre en la Luna"], correctIndex: 1, explanation: "Nuestra intuición extrapola en línea recta." },
    ],
    recommendation: "Calcula con la regla del 72 cuánto tardaría en duplicarse un ahorro al 3 %, al 6 % y al 9 %.",
    minutes: 5,
  },
  {
    id: "matematicas-probabilidad-cumpleanos",
    category: "matematicas",
    title: "La paradoja del cumpleaños",
    hook: "En una clase de 23 personas hay más de un 50 % de probabilidad de que dos cumplan años el mismo día.",
    explanation: [
      "Parece imposible: hay 365 días y solo 23 personas. El truco es que no buscamos a alguien que cumpla el mismo día que tú, sino cualquier pareja que coincida. Y con 23 personas hay 253 parejas posibles.",
      "Es más fácil calcular lo contrario: la probabilidad de que nadie coincida. La segunda persona no coincide con la primera con probabilidad 364/365; la tercera no coincide con ninguna de las dos con 363/365, y así sucesivamente.",
      "Multiplicando esas 23 fracciones sale aproximadamente 0,49. Por tanto, la probabilidad de que al menos dos coincidan es 1 − 0,49 ≈ 0,51. Con 50 personas ya supera el 97 %.",
    ],
    examples: [
      "Este razonamiento (calcular el suceso contrario) sirve para muchos problemas de «al menos uno».",
      "En informática explica las colisiones de funciones hash: el «ataque de cumpleaños».",
    ],
    curiosities: [
      "Con 70 personas, la probabilidad de coincidencia es del 99,9 %.",
      "Para tener un 50 % de que alguien cumpla años exactamente el mismo día que tú hacen falta unas 253 personas.",
    ],
    quiz: [
      { question: "¿Cuántas personas hacen falta para superar el 50 % de coincidencia?", options: ["183", "23", "100", "365"], correctIndex: 1, explanation: "Con 23 personas hay 253 parejas posibles." },
      { question: "¿Qué estrategia simplifica el cálculo?", options: ["Contar días festivos", "Calcular la probabilidad del suceso contrario", "Sumar 1/365 por persona", "Preguntar a todos"], correctIndex: 1, explanation: "P(al menos una coincidencia) = 1 − P(ninguna)." },
      { question: "¿Cuántas parejas distintas hay en un grupo de 23?", options: ["23", "46", "253", "529"], correctIndex: 2, explanation: "23·22/2 = 253." },
    ],
    recommendation: "Compruébalo: pregunta las fechas de cumpleaños en tu clase o en un grupo grande.",
    minutes: 5,
  },
  // ── ECONOMÍA ──
  {
    id: "economia-inflacion",
    category: "economia",
    title: "Qué es la inflación y por qué te afecta",
    hook: "Con 10 € hoy compras menos que hace 10 años. ¿Dónde se fue ese dinero?",
    explanation: [
      "La inflación es la subida generalizada y sostenida de los precios. No es que una cosa suba, sino que, de media, la cesta de bienes y servicios que compramos cuesta más. Se mide con el IPC (Índice de Precios de Consumo).",
      "Puede deberse a que la demanda crece más rápido que la producción, a que suben costes como la energía o a que hay demasiado dinero en circulación respecto a los bienes disponibles.",
      "Una inflación baja y estable (en torno al 2 %) se considera sana. Una inflación alta erosiona el poder adquisitivo: si tu sueldo o tus ahorros no suben al mismo ritmo, en la práctica eres más pobre.",
    ],
    examples: [
      "Si la inflación es del 5 % y tus ahorros rinden un 1 %, pierdes alrededor de un 4 % de poder de compra al año.",
      "Los bancos centrales suben los tipos de interés para frenar la inflación: encarecen el crédito y enfrían la demanda.",
    ],
    curiosities: [
      "En Zimbabue, en 2008, la inflación mensual llegó a ser de miles de millones por ciento; se imprimieron billetes de 100 billones de dólares.",
      "Lo contrario, la deflación (bajada generalizada de precios), también es peligrosa: la gente aplaza compras y la economía se frena.",
    ],
    quiz: [
      { question: "¿Qué es la inflación?", options: ["La subida del precio de un producto", "La subida generalizada y sostenida de los precios", "El aumento de los salarios", "La bajada de impuestos"], correctIndex: 1, explanation: "Se refiere al nivel general de precios." },
      { question: "¿Con qué índice se mide habitualmente?", options: ["PIB", "IPC", "IBEX", "IVA"], correctIndex: 1, explanation: "Índice de Precios de Consumo." },
      { question: "¿Qué suelen hacer los bancos centrales para frenarla?", options: ["Bajar los tipos de interés", "Subir los tipos de interés", "Imprimir más dinero", "Prohibir las compras"], correctIndex: 1, explanation: "Subir tipos encarece el crédito y reduce la demanda." },
    ],
    recommendation: "Busca el dato de inflación del último mes en tu país y compáralo con el de hace dos años.",
    minutes: 5,
  },
  {
    id: "economia-coste-de-oportunidad",
    category: "economia",
    title: "El coste de oportunidad",
    hook: "Lo que realmente te cuesta algo es aquello a lo que renuncias por elegirlo.",
    explanation: [
      "Los recursos (tiempo, dinero, energía) son limitados, así que cada elección implica renunciar a otras. El coste de oportunidad es el valor de la mejor alternativa que dejas de lado.",
      "No siempre se mide en dinero. Si pasas dos horas viendo series, el coste de oportunidad puede ser estudiar para el examen, hacer deporte o dormir.",
      "Pensar en costes de oportunidad ayuda a decidir mejor: la pregunta no es solo «¿esto es bueno?», sino «¿es lo mejor que puedo hacer con este tiempo o dinero?».",
    ],
    examples: [
      "Estudiar una carrera tiene como coste de oportunidad el sueldo que podrías ganar trabajando esos años.",
      "Un país que dedica recursos a fabricar armas renuncia a usarlos en hospitales o escuelas.",
    ],
    curiosities: [
      "El concepto lo popularizó el economista austriaco Friedrich von Wieser a finales del siglo XIX.",
      "El tiempo es el recurso con el coste de oportunidad más claro: no se puede ahorrar ni recuperar.",
    ],
    quiz: [
      { question: "¿Qué es el coste de oportunidad?", options: ["El precio de un producto en oferta", "El valor de la mejor alternativa a la que renuncias", "Un impuesto", "El coste de abrir una tienda"], correctIndex: 1, explanation: "Es lo que sacrificas al elegir." },
      { question: "Si eliges dormir en vez de estudiar, ¿cuál es el coste de oportunidad?", options: ["El sueño", "El tiempo de estudio perdido", "El precio de la cama", "Ninguno"], correctIndex: 1, explanation: "Es la alternativa a la que renuncias." },
      { question: "¿El coste de oportunidad siempre se mide en dinero?", options: ["Sí", "No", "Solo en empresas", "Solo en bancos"], correctIndex: 1, explanation: "También en tiempo, esfuerzo o bienestar." },
    ],
    recommendation: "Antes de tu próxima compra grande, escribe en qué otras cosas podrías usar ese dinero.",
    minutes: 4,
  },
  // ── GEOGRAFÍA ──
  {
    id: "geografia-mapas-mienten",
    category: "geografia",
    title: "Por qué los mapas «mienten»",
    hook: "En muchos mapas Groenlandia parece tan grande como África. En realidad África es unas 14 veces mayor.",
    explanation: [
      "La Tierra es (casi) una esfera, y es imposible representar una superficie esférica en un plano sin deformarla. Cada proyección cartográfica elige qué conservar: las formas, las áreas, las distancias o las direcciones.",
      "La proyección de Mercator (1569) conserva los ángulos, algo muy útil para navegar con brújula, pero exagera muchísimo el tamaño de las zonas cercanas a los polos.",
      "Otras proyecciones, como la de Gall-Peters, conservan las áreas pero deforman las formas. La de Robinson o la de Winkel Tripel buscan un compromiso y se usan en muchos atlas.",
    ],
    examples: [
      "En Mercator, Alaska parece tan grande como Brasil; Brasil es unas 5 veces mayor.",
      "Google Maps usa una variante de Mercator porque al hacer zoom conserva las formas de calles y edificios.",
    ],
    curiosities: [
      "La web «The True Size Of» permite arrastrar países y ver su tamaño real en distintas latitudes.",
      "Ningún mapa plano puede ser perfecto: lo demostró matemáticamente Gauss con su Teorema Egregio.",
    ],
    quiz: [
      { question: "¿Qué conserva la proyección de Mercator?", options: ["Las áreas", "Los ángulos (formas locales)", "Las distancias", "Nada"], correctIndex: 1, explanation: "Por eso era tan útil para la navegación." },
      { question: "¿Qué zonas exagera Mercator?", options: ["Las del ecuador", "Las cercanas a los polos", "Los océanos", "Las montañas"], correctIndex: 1, explanation: "La deformación crece con la latitud." },
      { question: "¿Por qué no existe un mapa plano perfecto?", options: ["Por falta de satélites", "Porque una esfera no se puede aplanar sin deformarla", "Porque los países cambian", "Por los océanos"], correctIndex: 1, explanation: "Es un resultado matemático." },
    ],
    recommendation: "Compara en un globo terráqueo el tamaño de Groenlandia y África.",
    minutes: 4,
  },
  {
    id: "geografia-placas-tectonicas",
    category: "geografia",
    title: "El suelo que se mueve: placas tectónicas",
    hook: "El océano Atlántico se ensancha unos centímetros cada año, más o menos lo que crecen tus uñas.",
    explanation: [
      "La capa externa de la Tierra, la litosfera, está dividida en grandes piezas llamadas placas tectónicas, que «flotan» sobre el manto, una capa de roca caliente que se deforma muy lentamente.",
      "Las placas pueden separarse (bordes divergentes, como la dorsal atlántica), chocar (convergentes, donde se forman cordilleras o una placa se hunde bajo otra) o deslizarse lateralmente (transformantes, como la falla de San Andrés).",
      "En los bordes de placa se concentran los terremotos y la mayoría de los volcanes. Hace unos 300 millones de años los continentes estaban unidos en un supercontinente: Pangea.",
    ],
    examples: [
      "El Himalaya sigue creciendo porque la placa india empuja contra la euroasiática.",
      "Islandia está partida por la dorsal atlántica: se puede bucear entre dos placas en la grieta de Silfra.",
    ],
    curiosities: [
      "Alfred Wegener propuso la deriva continental en 1912 y fue ridiculizado; se le dio la razón décadas después.",
      "El «Anillo de Fuego» del Pacífico concentra cerca del 75 % de los volcanes activos del planeta.",
    ],
    quiz: [
      { question: "¿Cómo se llamaba el supercontinente de hace unos 300 millones de años?", options: ["Atlántida", "Pangea", "Gondwana Sur", "Laurasia Norte"], correctIndex: 1, explanation: "Pangea significa «toda la tierra»." },
      { question: "¿Qué se forma cuando dos placas chocan?", options: ["Dorsales oceánicas", "Cordilleras o zonas de subducción", "Desiertos", "Ríos"], correctIndex: 1, explanation: "Por ejemplo, el Himalaya o los Andes." },
      { question: "¿Quién propuso la deriva continental?", options: ["Darwin", "Wegener", "Newton", "Humboldt"], correctIndex: 1, explanation: "Alfred Wegener, en 1912." },
    ],
    recommendation: "Busca un mapa de placas y localiza en qué placa vives y cuál es el borde más cercano.",
    minutes: 5,
  },
  // ── CULTURA GENERAL ──
  {
    id: "cultura-don-quijote",
    category: "cultura",
    title: "Don Quijote: la primera novela moderna",
    hook: "Un hidalgo lee tantos libros de caballerías que decide convertirse en caballero andante.",
    explanation: [
      "Miguel de Cervantes publicó la primera parte de «El ingenioso hidalgo don Quijote de la Mancha» en 1605 y la segunda en 1615. Nació como parodia de los libros de caballerías, muy populares entonces.",
      "Alonso Quijano, un hidalgo manchego, pierde el juicio de tanto leer y sale a «desfacer entuertos» con su escudero Sancho Panza, un labrador práctico. El contraste entre el idealismo de uno y el realismo del otro es el corazón de la obra.",
      "Se considera la primera novela moderna porque sus personajes evolucionan, mezcla géneros y estilos, juega con el propio acto de narrar (en la segunda parte, los personajes ¡han leído la primera!) y muestra la realidad desde múltiples puntos de vista.",
    ],
    examples: [
      "En el episodio más famoso, don Quijote ataca unos molinos de viento creyendo que son gigantes.",
      "La expresión «luchar contra molinos de viento» significa enfrentarse a enemigos imaginarios.",
    ],
    curiosities: [
      "Es una de las obras más traducidas de la historia, después de la Biblia.",
      "Cervantes perdió la movilidad de la mano izquierda en la batalla de Lepanto (1571); de ahí el apodo «el manco de Lepanto».",
    ],
    quiz: [
      { question: "¿Qué tipo de libros parodiaba el Quijote?", options: ["Novelas policíacas", "Libros de caballerías", "Poesía romántica", "Tratados científicos"], correctIndex: 1, explanation: "Eran los «superventas» de la época." },
      { question: "¿Cómo se llama el escudero de don Quijote?", options: ["Rocinante", "Dulcinea", "Sancho Panza", "Lazarillo"], correctIndex: 2, explanation: "Rocinante es el caballo y Dulcinea, la dama idealizada." },
      { question: "¿Contra qué lucha don Quijote creyendo que son gigantes?", options: ["Molinos de viento", "Ovejas", "Árboles", "Castillos"], correctIndex: 0, explanation: "Es el episodio más conocido de la novela." },
    ],
    recommendation: "Lee el capítulo VIII de la primera parte (los molinos): son solo unas páginas.",
    minutes: 5,
  },
  {
    id: "cultura-perspectiva-renacimiento",
    category: "cultura",
    title: "El truco que inventó la profundidad en la pintura",
    hook: "Hasta el siglo XV, muchos cuadros parecían planos. Entonces llegó la perspectiva lineal.",
    explanation: [
      "Hacia 1415, el arquitecto florentino Filippo Brunelleschi demostró con un experimento un método geométrico para representar el espacio tridimensional en una superficie plana: la perspectiva lineal.",
      "La idea clave es el punto de fuga: las líneas paralelas que se alejan del espectador (como los raíles de una vía) parecen converger en un punto del horizonte. Los objetos lejanos se dibujan más pequeños siguiendo reglas precisas.",
      "Leon Battista Alberti lo explicó por escrito en 1435 y pintores como Masaccio, Piero della Francesca o Leonardo lo usaron para crear escenas con una profundidad nunca vista. Arte y matemáticas se dieron la mano.",
    ],
    examples: [
      "«La Trinidad» de Masaccio (c. 1427) es uno de los primeros cuadros con perspectiva lineal rigurosa.",
      "En «La última cena» de Leonardo, todas las líneas del techo convergen en la cabeza de Jesús.",
    ],
    curiosities: [
      "Los videojuegos en 3D usan las mismas matemáticas de proyección que los pintores del Renacimiento.",
      "Algunos artistas, como Escher, usaron la perspectiva para crear construcciones imposibles.",
    ],
    quiz: [
      { question: "¿Quién demostró la perspectiva lineal hacia 1415?", options: ["Brunelleschi", "Picasso", "Velázquez", "Miguel Ángel"], correctIndex: 0, explanation: "Filippo Brunelleschi, en Florencia." },
      { question: "¿Qué es el punto de fuga?", options: ["Una salida de emergencia", "El punto donde parecen converger las paralelas que se alejan", "El centro del lienzo siempre", "Una mancha de pintura"], correctIndex: 1, explanation: "Se sitúa en la línea del horizonte." },
      { question: "¿En qué cuadro las líneas convergen en la cabeza de Jesús?", options: ["La Gioconda", "La última cena", "Las Meninas", "El Guernica"], correctIndex: 1, explanation: "Leonardo dirige así la mirada al centro." },
    ],
    recommendation: "Haz una foto de un pasillo o una calle y traza con líneas dónde está su punto de fuga.",
    minutes: 5,
  },
  // ── IA ──
  {
    id: "ia-como-aprende-una-ia",
    category: "ia",
    title: "Cómo «aprende» una inteligencia artificial",
    hook: "Una IA no se programa regla a regla: se entrena con ejemplos, como tú con ejercicios.",
    explanation: [
      "En la programación tradicional, una persona escribe reglas exactas. En el aprendizaje automático (machine learning), le damos al sistema muchos ejemplos y él ajusta millones de números internos (parámetros) para acertar cada vez más.",
      "Una red neuronal está formada por capas de «neuronas» artificiales: operaciones matemáticas sencillas conectadas entre sí. Durante el entrenamiento, el sistema hace una predicción, mide su error y ajusta ligeramente los parámetros para equivocarse menos. Repetido millones de veces, emerge un comportamiento útil.",
      "Los grandes modelos de lenguaje, como los que usan los asistentes de IA, se entrenan con enormes cantidades de texto para predecir la siguiente palabra, y después se afinan para seguir instrucciones y ser útiles y seguros.",
    ],
    examples: [
      "Un filtro antispam aprende a partir de miles de correos etiquetados como «spam» o «no spam».",
      "El profesor IA de STUDYVERSE usa un modelo de lenguaje para explicarte conceptos adaptándose a tu nivel.",
    ],
    curiosities: [
      "El término «inteligencia artificial» se acuñó en la conferencia de Dartmouth de 1956.",
      "Las IA pueden equivocarse con mucha seguridad («alucinar»): por eso conviene contrastar la información importante.",
    ],
    quiz: [
      { question: "¿En qué se diferencia el machine learning de la programación tradicional?", options: ["No usa ordenadores", "Aprende ajustando parámetros a partir de ejemplos", "Solo funciona con imágenes", "No necesita datos"], correctIndex: 1, explanation: "No se escriben todas las reglas a mano." },
      { question: "¿Qué hace un modelo durante el entrenamiento?", options: ["Memoriza todo sin errores", "Predice, mide su error y ajusta parámetros", "Copia a otros modelos", "Nada"], correctIndex: 1, explanation: "Es un ciclo de prueba y corrección." },
      { question: "¿Por qué conviene contrastar lo que dice una IA?", options: ["Porque siempre miente", "Porque puede equivocarse con seguridad", "Porque es ilegal", "No hace falta nunca"], correctIndex: 1, explanation: "Las «alucinaciones» son un riesgo real." },
    ],
    recommendation: "Pídele al Profesor IA que te explique qué es una red neuronal con un ejemplo de tu vida diaria.",
    minutes: 5,
  },
  {
    id: "ia-usar-ia-para-estudiar",
    category: "ia",
    title: "Usar la IA para aprender (y no para copiar)",
    hook: "La IA puede hacerte más listo… o más perezoso. Depende de cómo la uses.",
    explanation: [
      "Aprender requiere esfuerzo mental: recordar, conectar ideas, equivocarse y corregir. Si la IA hace ese esfuerzo por ti (te da la solución sin más), tu cerebro no aprende, igual que no ganas músculo viendo a otro levantar pesas.",
      "Usada bien, la IA es un tutor paciente disponible 24 horas: te explica algo de varias formas, te pone ejemplos, te hace preguntas y te dice por qué fallaste.",
      "Buenas peticiones: «Explícamelo como si tuviera 12 años», «Hazme 5 preguntas sobre esto y corrígeme», «Dame una pista, no la solución», «¿Qué error he cometido en este ejercicio?».",
    ],
    examples: [
      "En lugar de «resuelve este ejercicio», prueba «guíame paso a paso sin darme el resultado final».",
      "Después de leer un tema, pide a la IA que te examine: es recuperación activa.",
    ],
    curiosities: [
      "Los estudios sobre tutorías individuales (el «problema de las 2 sigmas» de Benjamin Bloom, 1984) mostraron mejoras enormes frente a la clase tradicional; la IA intenta acercar esa ventaja a todos.",
      "Explicar algo a otro (aunque sea a una IA) es una de las mejores formas de detectar lo que no entiendes: es el efecto protegido.",
    ],
    quiz: [
      { question: "¿Qué petición favorece más el aprendizaje?", options: ["Hazme los deberes", "Dame una pista, no la solución", "Escribe la redacción por mí", "Copia este texto"], correctIndex: 1, explanation: "Mantiene el esfuerzo mental en ti." },
      { question: "¿Por qué no aprendes si la IA lo resuelve todo?", options: ["Porque la IA miente", "Porque no haces el esfuerzo mental que consolida el aprendizaje", "Porque es caro", "Sí aprendes igual"], correctIndex: 1, explanation: "El esfuerzo de recuperación es lo que crea memoria." },
      { question: "¿Qué es útil pedirle a la IA después de estudiar un tema?", options: ["Que lo olvide", "Que te haga preguntas y te corrija", "Que lo resuma en una palabra", "Nada"], correctIndex: 1, explanation: "Es recuperación activa con feedback." },
    ],
    recommendation: "Abre el Profesor IA y pídele: «Hazme 3 preguntas sobre lo último que estudié y corrígeme».",
    minutes: 4,
  },
];

export function lessonsByCategory(cat: LessonCategory) {
  return LESSONS.filter((l) => l.category === cat);
}

/** Lección del día: rota por todo el catálogo según la fecha. */
export function lessonOfTheDay(day = todayKey()): Lesson {
  const idx = Math.abs(daysBetween("2024-01-01", day)) % LESSONS.length;
  return LESSONS[idx];
}

export function categoryName(id: LessonCategory) {
  return CATEGORIES.find((c) => c.id === id)?.name ?? id;
}
