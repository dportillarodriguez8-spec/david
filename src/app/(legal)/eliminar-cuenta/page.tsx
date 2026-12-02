import type { Metadata } from "next";
import { Contact, LegalPage } from "@/components/legal/LegalPage";

export const metadata: Metadata = { title: "Eliminar tu cuenta y tus datos" };

/** Página pública exigida por Google Play para solicitar la eliminación de la cuenta. */
export default function DeleteAccountPage() {
  return (
    <LegalPage title="Eliminar tu cuenta y tus datos">
      <p>Puedes eliminar tu cuenta de STUDYVERSE y todos sus datos en cualquier momento, sin coste.</p>

      <h2>Desde la app (inmediato)</h2>
      <ul>
        <li>Abre STUDYVERSE e inicia sesión.</li>
        <li>Ve a <strong>Perfil → Cuenta → Eliminar mi cuenta</strong>.</li>
        <li>Confirma escribiendo <strong>ELIMINAR</strong>.</li>
      </ul>
      <p>Se borran de forma definitiva tu cuenta, tu correo, tu perfil y todo tu progreso guardado en la nube (exámenes, flashcards, resúmenes, calendario, conversaciones, XP y logros), así como los datos guardados en ese dispositivo.</p>

      <h2>Si no puedes acceder a la app</h2>
      <p>Escribe desde el correo de tu cuenta a <Contact /> con el asunto «Eliminar mi cuenta». La eliminaremos junto con todos sus datos en un plazo máximo de 30 días y te confirmaremos por correo.</p>

      <h2>Si no tenías cuenta</h2>
      <p>Tus datos solo están en tu dispositivo: bórralos en <strong>Perfil → Borrar todos mis datos</strong> o desinstalando la app.</p>

      <h2>Qué no se conserva</h2>
      <p>No conservamos copia de tus datos tras la eliminación. El contenido enviado a la IA no se guarda en nuestros sistemas más allá de tu historial, que también se elimina.</p>
    </LegalPage>
  );
}
