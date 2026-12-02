import { withBase } from "@/lib/utils";
import type { Metadata } from "next";
import { Contact, LegalPage } from "@/components/legal/LegalPage";
import { aiInfo } from "@/lib/ai/server";

export const metadata: Metadata = { title: "Política de privacidad" };

export default function PrivacyPage() {
  const provider = aiInfo().provider ?? "nuestro proveedor de inteligencia artificial";
  return (
    <LegalPage title="Política de privacidad">
      <p>En STUDYVERSE nos tomamos en serio tu privacidad, y más aún porque muchas personas que la usan son estudiantes menores de edad. Aquí explicamos qué datos se tratan, para qué y qué control tienes sobre ellos.</p>

      <h2>1. Responsable</h2>
      <p>El responsable del tratamiento es el titular de STUDYVERSE. Puedes contactar para cualquier cuestión de privacidad en: <Contact />.</p>

      <h2>2. Qué datos tratamos</h2>
      <ul>
        <li><strong>Datos de perfil:</strong> nombre o apodo, avatar, curso, asignaturas, objetivos y preferencias. No pedimos fecha de nacimiento, dirección ni teléfono.</li>
        <li><strong>Datos de estudio:</strong> exámenes y resultados, flashcards, resúmenes, eventos del calendario, conversaciones con el Profesor IA, lecciones completadas, XP y estadísticas.</li>
        <li><strong>Cuenta (solo si decides crearla):</strong> correo electrónico y contraseña (la contraseña se guarda cifrada por nuestro proveedor de autenticación; nunca la vemos).</li>
        <li><strong>Contenido que envías a la IA:</strong> preguntas, apuntes, PDF e imágenes que adjuntas al usar las funciones de IA.</li>
      </ul>
      <p>No usamos publicidad, no vendemos datos, no hacemos seguimiento entre sitios web ni usamos herramientas de analítica de terceros.</p>

      <h2>3. Dónde se guardan</h2>
      <ul>
        <li><strong>Sin cuenta:</strong> todo se guarda únicamente en tu dispositivo (almacenamiento local del navegador o de la app). No sale de él salvo el contenido que envías a la IA.</li>
        <li><strong>Con cuenta:</strong> tus datos de estudio se sincronizan en nuestra base de datos alojada en Supabase, protegida para que solo tú puedas acceder a tus datos.</li>
      </ul>

      <h2>4. Inteligencia artificial</h2>
      <p>Cuando usas el Profesor IA, el generador de exámenes, el resumidor, la creación de flashcards o las lecciones generadas, el contenido necesario se envía a <strong>{provider}</strong> únicamente para generar la respuesta. Ese proveedor trata los datos según sus propias condiciones de uso de la API. No incluimos tu correo electrónico en esas peticiones. Te recomendamos no incluir datos personales sensibles en tus preguntas o apuntes. Las respuestas de la IA pueden contener errores: contrasta la información importante.</p>

      <h2>5. Para qué los usamos y base legal</h2>
      <ul>
        <li>Prestarte el servicio (explicaciones, exámenes, seguimiento de tu progreso): ejecución del servicio que solicitas.</li>
        <li>Sincronizar tu progreso entre dispositivos si creas una cuenta: tu consentimiento, que puedes retirar eliminando la cuenta.</li>
        <li>Seguridad y prevención de abusos (por ejemplo, limitar el número de peticiones): interés legítimo.</li>
      </ul>

      <h2>6. Menores de edad</h2>
      <p>STUDYVERSE está pensada para estudiantes. Si tienes <strong>menos de 14 años</strong> (o la edad mínima que establezca la ley de tu país), necesitas el permiso de tu madre, padre o tutor legal para usar la app y, en especial, para crear una cuenta. Si un padre, madre o tutor cree que un menor nos ha facilitado datos sin su permiso, puede escribirnos y los eliminaremos.</p>

      <h2>7. Cuánto tiempo los conservamos</h2>
      <p>Los datos locales permanecen en tu dispositivo hasta que los borras (Perfil → Borrar todos mis datos) o desinstalas la app. Los datos de una cuenta se conservan mientras la cuenta exista y se eliminan definitivamente al eliminarla.</p>

      <h2>8. Tus derechos</h2>
      <p>Puedes acceder, rectificar, exportar (Perfil → Exportar copia de seguridad), limitar u oponerte al tratamiento de tus datos, y eliminarlos (ver <a href={withBase("/eliminar-cuenta")}>Eliminar cuenta</a>). Para cualquier solicitud escribe a <Contact />. También puedes reclamar ante la autoridad de protección de datos (en España, la AEPD: aepd.es).</p>

      <h2>9. Proveedores</h2>
      <ul>
        <li><strong>{provider}</strong> — procesamiento de las funciones de inteligencia artificial.</li>
        <li><strong>Supabase</strong> — autenticación y base de datos (solo con cuenta).</li>
        <li><strong>Proveedor de alojamiento web</strong> (por ejemplo, Vercel) — servir la aplicación.</li>
      </ul>

      <h2>10. Cambios</h2>
      <p>Si cambiamos esta política, actualizaremos la fecha de arriba y, si el cambio es importante, te avisaremos dentro de la app.</p>
    </LegalPage>
  );
}
