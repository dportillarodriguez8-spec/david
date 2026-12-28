# Prohibido Reír

Juego de Roblox: una ciudad donde la diversión está prohibida. Contrabandistas contra policía, con coches, armas de pintura, frontera y taller de tuneo.

- `ProhibidoReir.rbxl`: el juego entero. Es lo único que necesitas abrir.
- `src/`: el código. `herramientas/construir.luau`: genera el mapa.

## 1. Pruébalo

1. En un ordenador con Windows o Mac, instala Roblox Studio desde create.roblox.com con tu cuenta.
2. Haz doble clic en `ProhibidoReir.rbxl` y pulsa **Play** (F5).
3. Para probar los dos bandos a la vez, en la pestaña **Test** elige 2 jugadores y arranca un servidor local.

## 2. Súbelo en privado

1. **File > Publish to Roblox**. Ponle nombre y descripción. Responde lo que pregunte; de momento no lo abras al público (en Creator Hub, **Manage Audience**, la opción **Playtest**). Ahí puedes invitar a amigos a probarlo.
2. En los ajustes de la experiencia (**Experience Settings > Security**) activa:
   - **Allow Mesh / Image APIs**. Sin esto los coches salen con la carrocería sencilla de bloques. Roblox pide tener la identidad verificada.
   - **Enable Studio Access to API Services**, solo mientras pruebas el guardado desde Studio. Apágalo al abrir el juego al público.
3. Vuelve a publicar con **File > Publish to Roblox**. Hazlo siempre desde Studio.

## 3. Crea los packs de Robux

En create.roblox.com abre tu juego y entra en **Monetization**. Copia nombre, texto y precio de estas tablas. Cada pack creado tiene un número (ID).

**Pases (Passes)**

| Nombre | Descripción | Robux | Clave |
|---|---|---|---|
| Pack de bienvenida | 3.000 monedas y el Patinete | 79 | `inicio` |
| VIP Colorín | +20 % de monedas siempre, estela y nombre dorado | 299 | `vip` |
| Mochila XXL | +4 huecos para siempre | 149 | `mochilaxxl` |
| Aerotabla Arcoíris | Desde el nivel 1 y con estela de colores | 399 | `arcoiris` |
| Mochila de burbujas | Habilidad exclusiva: vuelas 3 segundos | 249 | `burbujas` |
| Cañón de tartas | Herramienta exclusiva: pringa y frena a tus rivales | 199 | `tartas` |
| Paloma espía | Habilidad exclusiva: ves a los rivales cercanos | 149 | `paloma` |
| Descapotable Disco | Coche exclusivo con bola de discoteca | 449 | `disco` |
| Tira de pinchos | Ponla en el suelo y pincha las ruedas de tus rivales | 149 | `pinchos` |
| Pack Neón | Luces bajo el coche en 4 colores y llantas de luz | 129 | `neon` |
| Pack Cromo | Pintura de cromo y de oro, y alas de dragón | 149 | `cromo` |
| Camión Monstruo | Ruedas gigantes y 5 huecos de maletero | 299 | `monstruo` |
| Interceptor | El deportivo de la policía | 249 | `interceptor` |
| Pistolas gemelas | Dos pistolas doradas a la vez | 199 | `dobles` |
| Bazuca de confeti | Un pegote enorme cada vez | 249 | `bazuca` |

**Productos (Developer Products)**

| Nombre | Descripción | Robux | Clave |
|---|---|---|---|
| Puñado de monedas | 1.000 monedas | 49 | `monedas1` |
| Maletín de monedas | 6.000 monedas | 199 | `monedas2` |
| Camión de monedas | 20.000 monedas | 499 | `monedas3` |
| Tren de monedas | 50.000 monedas | 999 | `monedas4` |
| Doble de monedas | 30 minutos de juego | 99 | `doble` |

Después, en Studio, abre **ReplicatedStorage > Compartido > Config**, busca `PEGA AQUÍ LOS NÚMEROS` y cambia el 0 de cada clave por su ID. Publica otra vez. Los que sigan en 0 salen como "Próximamente".

La etiqueta de rebaja se calcula sola con los precios reales: compara cada pack con comprar esas monedas usando el "Puñado de monedas". Si cambias un precio, cambia el porcentaje.

## 4. Ábrelo a todo el mundo

1. Al publicar, Studio pregunta si hay contenido con restricción de edad. Lo que hay en el juego, para que respondas con la verdad:
   - **Violencia leve**: armas que disparan pintura, táser y esposas. Sin sangre ni muertes explícitas.
   - **Compras con Robux**. Ningún pack de pago da un premio al azar: la clase solo se vuelve a tirar con fichas que se ganan jugando.
   - Sin drogas, alcohol ni apuestas.
2. Sube un icono de 512 × 512 y una miniatura de 1920 × 1080.
3. En **Manage Audience** pasa de Playtest a **Public**. Roblox pide que la cuenta tenga al menos 2 días y la edad comprobada.

Así lo ven los jugadores de 16 años o más en la mayoría de regiones. Para que entren también los menores de 16, Roblox pide además verificar la identidad, la verificación en dos pasos, el cuestionario completo (**Publish settings > Content ratings**), una tasa reembolsable de 1.000 Robux o Premium/Plus durante 2 meses seguidos, y una evaluación con jugadores reales.

## Cómo se juega

**Contrabandista.** Apareces en el pueblo, al otro lado de la frontera. Compra en el mercado, mete la carga en la ciudad, véndela y guarda el dinero en una guarida. Se entra de tres formas:

- **Papeles falsos** en la barrera: cuantos más bultos, más fácil que te pillen.
- **Bomba de confeti**: abre los seis carriles, con toda la policía detrás.
- **Agujero del seto**: a pie, esquivando guardias y dos focos.

En la carretera hay un control que se evita por el campo. En la ciudad, los vecinos se chivan, las patrullas te persiguen en coche desde 2 luces de alerta y los guardias disparan pintura desde 3. El almacén viejo paga un 60 % más y los pedidos urgentes, el doble. Desde las guaridas de la ciudad hay taxi de vuelta.

**Policía.** Eliges puesto: la frontera o la ciudad. Apareces en el tuyo. De vez en cuando se salta la barrera un coche cargado: pararlo da el triple.

La dificultad se ajusta en **Config**: `Guardias`, `Patrullas`, `ProbControl` y `ProbChivato`.

## Controles

| | Teclado | Mando |
|---|---|---|
| Disparar | Clic izquierdo | R2 |
| Arma, táser, esposas | 1, 2, 3 | L2 |
| Recargar | X | |
| Habilidad de clase | F | B |
| Sacar coche | B | |
| Tira de pinchos (pack) | H | R3 |

En móvil todo tiene su botón en pantalla.
