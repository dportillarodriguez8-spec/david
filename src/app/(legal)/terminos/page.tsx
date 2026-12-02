import { withBase } from "@/lib/utils";
import type { Metadata } from "next";
import { Contact, LegalPage } from "@/components/legal/LegalPage";

export const metadata: Metadata = { title: "Términos de uso" };

export default function TermsPage() {
  return (
    <LegalPage title="Términos de uso">
      <p>Al usar STUDYVERSE aceptas estos términos. Si eres menor de 14 años, tu madre, padre o tutor debe haberlos leído y aceptado contigo.</p>

      <h2>1. El servicio</h2>
      <p>STUDYVERSE es una herramienta de apoyo al estudio: explicaciones con inteligencia artificial, exámenes de práctica, flashcards, resúmenes, lecciones y planificación. Es un complemento, no sustituye a tu profesorado ni a los materiales oficiales de tu centro.</p>

      <h2>2. Uso responsable</h2>
      <ul>
        <li>Úsala para aprender. No la uses para copiar en exámenes ni para presentar como propio trabajo que no has hecho.</li>
        <li>No subas contenido ilegal, ofensivo, que no te pertenezca o que incluya datos personales de otras personas.</li>
        <li>No intentes dañar el servicio, saltarte sus límites ni acceder a datos de otros usuarios.</li>
      </ul>

      <h2>3. Inteligencia artificial</h2>
      <p>Las respuestas, exámenes y resúmenes generados por IA pueden contener errores o imprecisiones. Revisa siempre la información importante con tus apuntes, libros o profesorado.</p>

      <h2>4. Tu contenido</h2>
      <p>Tus apuntes, tarjetas y resultados son tuyos. Solo los usamos para prestarte el servicio, como se explica en la <a href={withBase("/privacidad")}>política de privacidad</a>.</p>

      <h2>5. Cuenta</h2>
      <p>Eres responsable de mantener segura tu contraseña. Puedes eliminar tu cuenta en cualquier momento desde Perfil → Eliminar mi cuenta.</p>

      <h2>6. Disponibilidad</h2>
      <p>Intentamos que STUDYVERSE funcione siempre, pero puede haber interrupciones o cambios. Haz copias de seguridad desde tu perfil si no usas una cuenta.</p>

      <h2>7. Contacto</h2>
      <p>Para dudas sobre estos términos: <Contact />.</p>
    </LegalPage>
  );
}
