import type { Difficulty, ExamQuestion } from "../types";
import { shuffle, uid } from "../utils";

/**
 * Banco de preguntas del MODO DEMOSTRACIÓN.
 * Cuando hay una API de IA configurada, las preguntas se generan para
 * cualquier asignatura y tema. Sin IA se usan estas preguntas reales
 * (revisadas a mano) y generadores procedurales de matemáticas.
 */

type D = 1 | 2 | 3;
type BankQ = Omit<ExamQuestion, "id"> & { d: D };

const mcq = (d: D, question: string, options: string[], correctIndex: number, explanation: string, concept?: string): BankQ => ({
  d, type: "mcq", question, options, correctIndex, explanation, concept,
});
const tf = (d: D, question: string, correctBool: boolean, explanation: string, concept?: string): BankQ => ({
  d, type: "tf", question, correctBool, explanation, concept,
});
const open = (d: D, question: string, modelAnswer: string, keywords: string[], explanation: string, concept?: string): BankQ => ({
  d, type: "open", question, modelAnswer, keywords, explanation, concept,
});

const BANK: Record<string, Record<string, BankQ[]>> = {
  "Matemáticas": {
    "Geometría": [
      mcq(1, "¿Cuánto suman los ángulos interiores de un triángulo?", ["90°", "180°", "270°", "360°"], 1, "En cualquier triángulo euclídeo los tres ángulos interiores suman 180°.", "Ángulos del triángulo"),
      mcq(1, "¿Cuál es el área de un rectángulo de 6 cm × 4 cm?", ["10 cm²", "20 cm²", "24 cm²", "48 cm²"], 2, "Área = base × altura = 6 × 4 = 24 cm².", "Área"),
      mcq(2, "En un triángulo rectángulo los catetos miden 3 y 4. ¿Cuánto mide la hipotenusa?", ["5", "6", "7", "√7"], 0, "Por Pitágoras: h² = 3² + 4² = 9 + 16 = 25, así que h = 5.", "Teorema de Pitágoras"),
      tf(1, "Un cuadrado es también un rectángulo.", true, "Un rectángulo es un cuadrilátero con cuatro ángulos rectos; el cuadrado cumple esa condición (y además tiene lados iguales).", "Cuadriláteros"),
      mcq(2, "¿Cuál es el área de un círculo de radio 3? (usa π)", ["6π", "9π", "3π", "12π"], 1, "Área = π·r² = π·3² = 9π.", "Área del círculo"),
      tf(2, "Si duplicas el radio de un círculo, su área se duplica.", false, "El área depende de r²: si r se duplica, el área se multiplica por 4.", "Área del círculo"),
      mcq(3, "¿Cuál es el volumen de una esfera de radio 3?", ["36π", "27π", "12π", "108π"], 0, "V = (4/3)·π·r³ = (4/3)·π·27 = 36π.", "Volumen"),
      open(3, "Explica qué afirma el teorema de Pitágoras y en qué tipo de triángulos se aplica.", "En un triángulo rectángulo, el cuadrado de la hipotenusa es igual a la suma de los cuadrados de los catetos: a² + b² = c².", ["rectangulo", "hipotenusa", "catetos", "cuadrado", "suma"], "Solo vale para triángulos rectángulos; c es el lado opuesto al ángulo recto.", "Teorema de Pitágoras"),
    ],
  },
  "Física y Química": {
    "Leyes de Newton": [
      mcq(1, "¿Qué ley de Newton se conoce como ley de la inercia?", ["Primera", "Segunda", "Tercera", "Ley de gravitación"], 0, "La primera ley: un cuerpo mantiene su estado de reposo o movimiento rectilíneo uniforme si la fuerza neta es cero.", "Inercia"),
      mcq(2, "Una fuerza neta de 20 N actúa sobre una masa de 4 kg. ¿Qué aceleración produce?", ["80 m/s²", "5 m/s²", "0,2 m/s²", "24 m/s²"], 1, "Segunda ley: a = F/m = 20/4 = 5 m/s².", "F = m·a"),
      tf(1, "Según la tercera ley, toda acción tiene una reacción igual y opuesta.", true, "Las fuerzas aparecen por pares: si A empuja a B, B empuja a A con la misma intensidad y sentido contrario.", "Acción y reacción"),
      tf(2, "Si un objeto se mueve a velocidad constante, la fuerza neta sobre él no puede ser cero.", false, "Al revés: velocidad constante implica aceleración nula y, por tanto, fuerza neta nula (primera ley).", "Inercia"),
      mcq(2, "¿Cuál es la unidad de fuerza en el Sistema Internacional?", ["Julio", "Vatio", "Newton", "Pascal"], 2, "1 N = 1 kg·m/s².", "Unidades"),
      mcq(3, "Un coche de 1000 kg pasa de 0 a 20 m/s en 10 s. ¿Qué fuerza neta media actúa?", ["200 N", "2000 N", "20 000 N", "500 N"], 1, "a = Δv/Δt = 20/10 = 2 m/s²; F = m·a = 1000·2 = 2000 N.", "F = m·a"),
      open(3, "¿Por qué al frenar bruscamente un autobús los pasajeros se van hacia delante?", "Por la inercia: el cuerpo de los pasajeros tiende a seguir moviéndose a la velocidad que llevaba, mientras el autobús se detiene.", ["inercia", "movimiento", "velocidad", "primera"], "Es una aplicación directa de la primera ley de Newton.", "Inercia"),
    ],
    "La materia y el átomo": [
      mcq(1, "¿Qué partícula del átomo tiene carga negativa?", ["Protón", "Neutrón", "Electrón", "Núcleo"], 2, "Los electrones tienen carga negativa; los protones, positiva; los neutrones no tienen carga.", "Partículas subatómicas"),
      mcq(2, "El número atómico (Z) indica…", ["El número de neutrones", "El número de protones", "La masa del átomo", "El número de capas"], 1, "Z = número de protones, y define de qué elemento se trata.", "Número atómico"),
      tf(1, "El agua es un compuesto formado por hidrógeno y oxígeno.", true, "Su fórmula es H₂O: dos átomos de hidrógeno y uno de oxígeno.", "Compuestos"),
      tf(2, "Los isótopos de un elemento tienen distinto número de protones.", false, "Los isótopos tienen el mismo número de protones y distinto número de neutrones.", "Isótopos"),
      mcq(2, "¿Cuál de estos cambios es químico?", ["Fundir hielo", "Disolver azúcar", "Quemar papel", "Romper un vaso"], 2, "La combustión forma sustancias nuevas (CO₂, agua, cenizas): es un cambio químico.", "Cambios físicos y químicos"),
      mcq(3, "Un átomo con Z = 11 y A = 23 tiene…", ["11 neutrones", "12 neutrones", "23 neutrones", "34 neutrones"], 1, "Neutrones = A − Z = 23 − 11 = 12 (es el sodio).", "Número másico"),
      open(2, "Explica la diferencia entre una mezcla y un compuesto.", "En una mezcla las sustancias conservan sus propiedades y se separan por métodos físicos; en un compuesto los elementos están unidos químicamente en proporción fija y solo se separan por métodos químicos.", ["mezcla", "compuesto", "fisicos", "quimic", "proporcion"], "Ejemplo: agua salada (mezcla) frente a agua H₂O (compuesto).", "Mezclas y compuestos"),
    ],
  },
  "Biología": {
    "La célula": [
      mcq(1, "¿Qué orgánulo realiza la respiración celular?", ["Ribosoma", "Mitocondria", "Aparato de Golgi", "Vacuola"], 1, "La mitocondria obtiene energía (ATP) a partir de la glucosa y el oxígeno.", "Orgánulos"),
      mcq(1, "¿Qué estructura tienen las células vegetales pero no las animales?", ["Membrana plasmática", "Núcleo", "Pared celular", "Mitocondrias"], 2, "La pared celular de celulosa (y los cloroplastos) son exclusivos de las células vegetales.", "Célula vegetal"),
      tf(1, "Las bacterias son células procariotas: no tienen núcleo definido.", true, "En las procariotas el ADN está libre en el citoplasma (nucleoide).", "Procariotas y eucariotas"),
      tf(2, "Los ribosomas fabrican lípidos.", false, "Los ribosomas sintetizan proteínas. Los lípidos se fabrican en el retículo endoplasmático liso.", "Orgánulos"),
      mcq(2, "¿Dónde se realiza la fotosíntesis?", ["Mitocondria", "Cloroplasto", "Lisosoma", "Núcleo"], 1, "El cloroplasto contiene clorofila y transforma la energía luminosa en química.", "Fotosíntesis"),
      mcq(3, "¿En qué fase de la mitosis se separan las cromátidas hermanas?", ["Profase", "Metafase", "Anafase", "Telofase"], 2, "En la anafase las cromátidas se separan hacia polos opuestos.", "Mitosis"),
      open(2, "Enuncia la teoría celular.", "Todos los seres vivos están formados por células; la célula es la unidad estructural y funcional de los seres vivos; toda célula procede de otra célula.", ["seres vivos", "celula", "unidad", "procede"], "Formulada en el siglo XIX por Schleiden, Schwann y Virchow.", "Teoría celular"),
    ],
    "Genética": [
      mcq(1, "¿Qué molécula contiene la información genética?", ["ATP", "ADN", "Glucosa", "Colesterol"], 1, "El ADN almacena la información hereditaria en su secuencia de bases.", "ADN"),
      mcq(2, "Si cruzamos Aa × Aa, ¿qué proporción de la descendencia será aa?", ["0 %", "25 %", "50 %", "75 %"], 1, "Cuadro de Punnett: AA, Aa, Aa, aa → 1 de 4 = 25 %.", "Leyes de Mendel"),
      tf(2, "Un alelo recesivo solo se manifiesta en homocigosis.", true, "Necesita estar en doble dosis (aa) para expresarse, porque el dominante lo enmascara.", "Dominancia"),
      tf(1, "Los seres humanos tenemos 23 cromosomas en cada célula del cuerpo.", false, "Tenemos 46 (23 pares) en las células somáticas; los gametos tienen 23.", "Cromosomas"),
      mcq(3, "¿Qué base nitrogenada sustituye a la timina en el ARN?", ["Adenina", "Citosina", "Guanina", "Uracilo"], 3, "En el ARN la timina se sustituye por uracilo.", "ARN"),
      open(3, "¿Qué es una mutación y por qué es importante para la evolución?", "Es un cambio en la secuencia del ADN. Genera variabilidad genética sobre la que actúa la selección natural.", ["cambio", "adn", "variabilidad", "seleccion"], "Sin mutaciones no habría nuevas variantes que seleccionar.", "Mutaciones"),
    ],
  },
  "Historia": {
    "Revolución Francesa": [
      mcq(1, "¿En qué año comenzó la Revolución Francesa?", ["1689", "1789", "1815", "1848"], 1, "Se toma como inicio la toma de la Bastilla, el 14 de julio de 1789.", "Cronología"),
      mcq(2, "¿Qué documento se aprobó en agosto de 1789?", ["La Carta Magna", "La Declaración de los Derechos del Hombre y del Ciudadano", "El Código Civil", "La Constitución de Cádiz"], 1, "La Declaración recogía la igualdad ante la ley, la libertad y la soberanía nacional.", "Derechos"),
      tf(1, "Luis XVI fue ejecutado durante la Revolución.", true, "Fue guillotinado en enero de 1793, tras proclamarse la República.", "Monarquía"),
      tf(2, "El Antiguo Régimen se basaba en la igualdad de todos ante la ley.", false, "Era una sociedad estamental: nobleza y clero tenían privilegios que el tercer estado no tenía.", "Antiguo Régimen"),
      mcq(2, "¿Cómo se llamó la etapa más radical, liderada por Robespierre?", ["El Directorio", "El Consulado", "El Terror", "La Restauración"], 2, "El Terror (1793-1794) se caracterizó por la represión masiva de los considerados enemigos de la Revolución.", "Etapas"),
      mcq(3, "¿Quién puso fin al Directorio con un golpe de Estado en 1799?", ["Danton", "Napoleón Bonaparte", "Marat", "Luis XVIII"], 1, "El golpe del 18 de brumario dio paso al Consulado de Napoleón.", "Etapas"),
      open(2, "Cita dos causas de la Revolución Francesa.", "La crisis económica y fiscal de la monarquía, el descontento del tercer estado por los privilegios, la difusión de las ideas ilustradas y las malas cosechas.", ["crisis", "privilegios", "ilustracion", "tercer estado", "hambre", "impuestos"], "Se combinan causas económicas, sociales y de ideas.", "Causas"),
    ],
    "Segunda Guerra Mundial": [
      mcq(1, "¿Qué hecho inició la Segunda Guerra Mundial en Europa?", ["El ataque a Pearl Harbor", "La invasión alemana de Polonia", "El desembarco de Normandía", "La caída del muro de Berlín"], 1, "Alemania invadió Polonia el 1 de septiembre de 1939.", "Inicio"),
      mcq(2, "¿Qué países formaban el Eje?", ["Reino Unido, Francia y URSS", "Alemania, Italia y Japón", "EE. UU., China y Japón", "Alemania, España y Portugal"], 1, "El Eje Roma-Berlín-Tokio.", "Bandos"),
      tf(1, "La guerra terminó en 1945.", true, "Alemania capituló en mayo y Japón en septiembre de 1945.", "Final"),
      tf(2, "Estados Unidos participó en la guerra desde 1939.", false, "Entró tras el ataque japonés a Pearl Harbor, en diciembre de 1941.", "Bandos"),
      mcq(3, "¿Qué conferencia de 1945 reunió a Churchill, Roosevelt y Stalin para organizar la posguerra?", ["Versalles", "Yalta", "Múnich", "Viena"], 1, "En Yalta (febrero de 1945) se acordó el reparto de zonas de influencia.", "Posguerra"),
      open(3, "¿Qué fue el Holocausto?", "El genocidio sistemático de unos seis millones de judíos, además de gitanos, discapacitados y otros grupos, llevado a cabo por la Alemania nazi.", ["genocidio", "judios", "nazi", "exterminio", "millones"], "Se realizó principalmente en campos de concentración y exterminio.", "Holocausto"),
    ],
  },
  "Lengua": {
    "Gramática y sintaxis": [
      mcq(1, "En «María come manzanas», ¿cuál es el sujeto?", ["come", "manzanas", "María", "No tiene"], 2, "El sujeto concuerda en número y persona con el verbo: María (3.ª persona singular).", "Sujeto"),
      mcq(2, "En «Le di el libro a Juan», «el libro» es…", ["Complemento indirecto", "Complemento directo", "Sujeto", "Atributo"], 1, "Se puede sustituir por «lo»: «Se lo di». Es el CD.", "Complementos"),
      tf(1, "«Rápidamente» es un adverbio.", true, "Los adverbios en -mente se forman a partir de adjetivos femeninos.", "Categorías"),
      tf(2, "Las palabras agudas que terminan en consonante distinta de n o s llevan tilde.", false, "Las agudas llevan tilde cuando terminan en vocal, n o s (canción, café). «Reloj» no lleva.", "Acentuación"),
      mcq(2, "¿Qué figura literaria hay en «tus dientes son perlas»?", ["Hipérbole", "Metáfora", "Personificación", "Anáfora"], 1, "Se identifica un término real (dientes) con uno imaginario (perlas) sin nexo comparativo.", "Figuras literarias"),
      mcq(3, "«Dijo que vendría» contiene una oración subordinada…", ["Sustantiva", "Adjetiva", "Adverbial de tiempo", "Coordinada"], 0, "«que vendría» funciona como CD del verbo «dijo» (equivale a «eso»): es sustantiva.", "Subordinadas"),
      open(2, "¿Qué diferencia hay entre una palabra llana y una esdrújula?", "La llana lleva el acento en la penúltima sílaba; la esdrújula, en la antepenúltima. Las esdrújulas siempre llevan tilde.", ["penultima", "antepenultima", "tilde", "siempre"], "Ejemplos: árbol (llana), música (esdrújula).", "Acentuación"),
    ],
  },
  "Inglés": {
    "Verb tenses": [
      mcq(1, "Choose the correct option: «She ___ to school every day.»", ["go", "goes", "going", "gone"], 1, "Present simple, 3.ª persona singular: se añade -s/-es → goes.", "Present simple"),
      mcq(2, "«I ___ TV when you called.»", ["watched", "was watching", "have watched", "watch"], 1, "Acción en progreso interrumpida por otra → past continuous.", "Past continuous"),
      tf(1, "«I have finished my homework» is in the present perfect.", true, "have/has + participio = present perfect.", "Present perfect"),
      tf(2, "«Yesterday I have seen a film» is correct.", false, "Con expresiones de tiempo terminado (yesterday) se usa el past simple: «Yesterday I saw a film».", "Present perfect vs past"),
      mcq(2, "«By the time we arrived, the film ___.»", ["started", "has started", "had started", "starts"], 2, "Acción anterior a otra en el pasado → past perfect.", "Past perfect"),
      mcq(3, "«If I ___ more time, I would travel more.»", ["have", "had", "will have", "would have"], 1, "Second conditional: if + past simple, would + infinitive.", "Conditionals"),
      open(2, "Translate: «Llevo dos años estudiando inglés».", "I have been studying English for two years.", ["have been studying", "for two years"], "Acción que empezó en el pasado y continúa → present perfect continuous + for.", "Present perfect continuous"),
    ],
  },
  "Geografía": {
    "Relieve y clima": [
      mcq(1, "¿Cuál es el río más largo de la península ibérica?", ["Ebro", "Tajo", "Duero", "Guadalquivir"], 1, "El Tajo mide unos 1007 km.", "Hidrografía"),
      mcq(1, "¿Cuál es el pico más alto de España?", ["Mulhacén", "Aneto", "Teide", "Veleta"], 2, "El Teide (Tenerife) alcanza 3715 m.", "Relieve"),
      tf(2, "El clima mediterráneo tiene veranos secos y calurosos.", true, "Sus lluvias se concentran en otoño y primavera; el verano es seco.", "Climas"),
      tf(1, "El ecuador divide la Tierra en hemisferio este y oeste.", false, "El ecuador separa norte y sur. El meridiano de Greenwich separa este y oeste.", "Coordenadas"),
      mcq(2, "¿Qué es una cordillera?", ["Una llanura elevada", "Una sucesión de montañas enlazadas", "Un valle profundo", "Una costa recortada"], 1, "Ejemplo: los Pirineos o los Andes.", "Relieve"),
      mcq(3, "¿Qué factor explica principalmente que el clima sea más frío en la montaña?", ["La latitud", "La altitud", "La longitud", "La continentalidad"], 1, "La temperatura baja aproximadamente 0,6 °C cada 100 m de altitud.", "Factores del clima"),
      open(3, "Explica qué es la continentalidad y cómo afecta a las temperaturas.", "Es la distancia al mar. Cuanto más lejos del mar, mayor amplitud térmica: veranos más calurosos e inviernos más fríos, porque el mar suaviza las temperaturas.", ["distancia", "mar", "amplitud", "termica", "suaviza"], "El agua tarda más que la tierra en calentarse y enfriarse.", "Factores del clima"),
    ],
  },
};

// ── Generadores procedurales de matemáticas ────────────────────────────────
const randInt = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
const nonZero = (a: number, b: number) => {
  let n = 0;
  while (n === 0) n = randInt(a, b);
  return n;
};

function numberOptions(correct: number, spread = 5): { options: string[]; correctIndex: number } {
  const set = new Set<number>([correct]);
  while (set.size < 4) set.add(correct + nonZero(-spread, spread));
  const options = shuffle([...set]);
  return { options: options.map(String), correctIndex: options.indexOf(correct) };
}

function linearEquation(level: D): BankQ {
  const x = randInt(-9, 12);
  const a = level === 1 ? randInt(2, 6) : nonZero(-9, 9);
  const b = randInt(-15, 15);
  const c = a * x + b;
  if (level === 3) {
    // ax + b = dx + e
    let d = nonZero(-5, 5);
    while (d === a) d = nonZero(-5, 5);
    const e = a * x + b - d * x;
    const { options, correctIndex } = numberOptions(x);
    return mcq(3, `Resuelve: ${fmtLin(a, b)} = ${fmtLin(d, e)}`, options, correctIndex,
      `Pasamos las x a un lado: ${a}x − (${d}x) = ${e} − (${b}) → ${a - d}x = ${e - b} → x = ${x}.`, "Ecuaciones de primer grado");
  }
  const { options, correctIndex } = numberOptions(x);
  return mcq(level, `Resuelve: ${fmtLin(a, b)} = ${c}`, options, correctIndex,
    `Restamos ${b} en ambos lados: ${a}x = ${c - b}. Dividimos entre ${a}: x = ${x}.`, "Ecuaciones de primer grado");
}

function fmtLin(a: number, b: number) {
  const ax = a === 1 ? "x" : a === -1 ? "−x" : `${a}x`;
  if (b === 0) return ax;
  return `${ax} ${b > 0 ? "+" : "−"} ${Math.abs(b)}`;
}

function quadratic(): BankQ {
  const r1 = randInt(-6, 6);
  let r2 = randInt(-6, 6);
  if (r2 === r1) r2 += 1;
  const b = -(r1 + r2);
  const c = r1 * r2;
  const eq = `x² ${b >= 0 ? "+" : "−"} ${Math.abs(b)}x ${c >= 0 ? "+" : "−"} ${Math.abs(c)} = 0`;
  const correct = `x = ${Math.min(r1, r2)} y x = ${Math.max(r1, r2)}`;
  const wrong = [
    `x = ${-Math.max(r1, r2)} y x = ${-Math.min(r1, r2)}`,
    `x = ${Math.min(r1, r2) - 1} y x = ${Math.max(r1, r2) + 1}`,
    `x = ${r1 * 2} y x = ${r2}`,
  ].filter((w) => w !== correct);
  const opts = shuffle([correct, ...wrong.slice(0, 3)]);
  return mcq(3, `Resuelve la ecuación de segundo grado: ${eq}`, opts, opts.indexOf(correct),
    `Buscamos dos números que sumen ${-b} y multipliquen ${c}: ${r1} y ${r2}. Factorizando: (x ${r1 >= 0 ? "−" : "+"} ${Math.abs(r1)})(x ${r2 >= 0 ? "−" : "+"} ${Math.abs(r2)}) = 0.`, "Ecuaciones de segundo grado");
}

function percentQ(level: D): BankQ {
  if (level === 1) {
    const p = [10, 20, 25, 50, 75][randInt(0, 4)];
    const n = randInt(2, 20) * 20;
    const { options, correctIndex } = numberOptions((p * n) / 100, 10);
    return mcq(1, `¿Cuánto es el ${p} % de ${n}?`, options, correctIndex, `${p} % de ${n} = ${n} × ${p}/100 = ${(p * n) / 100}.`, "Porcentajes");
  }
  if (level === 2) {
    const price = randInt(4, 30) * 10;
    const d = [10, 15, 20, 25, 30][randInt(0, 4)];
    const final = price * (1 - d / 100);
    const { options, correctIndex } = numberOptions(final, 12);
    return mcq(2, `Un abrigo cuesta ${price} €. Tiene un descuento del ${d} %. ¿Cuál es el precio final?`, options, correctIndex,
      `Precio final = ${price} × (1 − ${d}/100) = ${price} × ${(1 - d / 100).toFixed(2)} = ${final} €.`, "Descuentos");
  }
  const unit = randInt(2, 9);
  const a = randInt(2, 6);
  const n = a * randInt(2, 4);
  const { options, correctIndex } = numberOptions(unit * n, 8);
  return mcq(3, `Si ${a} cuadernos cuestan ${unit * a} €, ¿cuánto cuestan ${n} cuadernos?`, options, correctIndex,
    `Precio unitario = ${unit * a} / ${a} = ${unit} €. Entonces ${n} cuadernos = ${n} × ${unit} = ${unit * n} €.`, "Proporcionalidad");
}

const PROCEDURAL: Record<string, (d: D) => BankQ> = {
  "Ecuaciones": (d) => (d === 3 && Math.random() < 0.5 ? quadratic() : linearEquation(d)),
  "Porcentajes y proporciones": (d) => percentQ(d),
};

// ── API pública ────────────────────────────────────────────────────────────
export function bankSubjects(): { subject: string; topics: string[] }[] {
  const subjects = Object.keys(BANK);
  return subjects.map((s) => ({
    subject: s,
    topics: [...(s === "Matemáticas" ? Object.keys(PROCEDURAL) : []), ...Object.keys(BANK[s])],
  }));
}

const diffToD: Record<Difficulty, D> = { facil: 1, media: 2, dificil: 3 };

/** Genera un examen del banco demo. Devuelve null si la asignatura/tema no existe. */
export function generateBankExam(subject: string, topic: string, difficulty: Difficulty, count: number, types: ExamQuestion["type"][]): ExamQuestion[] | null {
  const level = diffToD[difficulty];
  const gen = subject === "Matemáticas" ? PROCEDURAL[topic] : undefined;
  if (gen) {
    return Array.from({ length: count }, () => {
      const q = gen(Math.random() < 0.7 ? level : (Math.max(1, level - 1) as D));
      return { ...stripD(q), id: uid("q") };
    });
  }
  const pool = BANK[subject]?.[topic];
  if (!pool) return null;
  const allowed = pool.filter((q) => types.includes(q.type));
  const source = allowed.length ? allowed : pool;
  // Prioriza la dificultad elegida y completa con el resto
  const ordered = [
    ...shuffle(source.filter((q) => q.d === level)),
    ...shuffle(source.filter((q) => q.d !== level)).sort((a, b) => Math.abs(a.d - level) - Math.abs(b.d - level)),
  ];
  return ordered.slice(0, count).map((q) => ({ ...stripD(q), id: uid("q") }));
}

function stripD(q: BankQ): Omit<ExamQuestion, "id"> {
  const { d: _d, ...rest } = q;
  void _d;
  return rest;
}

/** Corrección local aproximada de preguntas abiertas por palabras clave. */
export function gradeOpenLocally(answer: string, keywords: string[] = [], modelAnswer = ""): { verdict: "correct" | "partial" | "incorrect"; feedback: string } {
  const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const a = norm(answer);
  if (a.trim().length < 3) return { verdict: "incorrect", feedback: "No has escrito una respuesta." };
  const hits = keywords.filter((k) => a.includes(norm(k)));
  const ratio = keywords.length ? hits.length / keywords.length : 0;
  const missing = keywords.filter((k) => !hits.includes(k));
  const verdict = ratio >= 0.6 ? "correct" : ratio >= 0.3 ? "partial" : "incorrect";
  const feedback =
    verdict === "correct"
      ? `Bien: mencionas las ideas clave (${hits.join(", ")}).`
      : `Tu respuesta incluye ${hits.length} de ${keywords.length} ideas clave.${missing.length ? ` Te faltó hablar de: ${missing.join(", ")}.` : ""} Respuesta modelo: ${modelAnswer}`;
  return { verdict, feedback };
}
