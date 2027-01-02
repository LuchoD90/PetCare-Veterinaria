import { SectionTitle } from '../../components/ui';

export function Privacidad() {
  return (
    <div className="container-page max-w-3xl pt-12">
      <SectionTitle eyebrow="Legal" title="Política de privacidad" />
      <div className="prose-sm mt-6 space-y-4 text-brand-800/80">
        <p>PetCare es un proyecto de portfolio. La veterinaria es ficticia y el sitio existe para mostrar el desarrollo de una aplicación web completa.</p>
        <p>
          Si creás una cuenta, guardamos tu nombre, tu email, tu teléfono si lo cargás, los datos de tus mascotas y los turnos que reserves. Si entrás con
          Google, recibimos tu nombre, tu email y tu foto de perfil. Los mensajes del formulario de contacto se guardan para poder responderlos.
        </p>
        <p>Usamos esos datos solo para que el sitio funcione. No los vendemos ni los compartimos con terceros con fines comerciales.</p>
        <p>Podés pedir que borremos tu cuenta y tus datos escribiendo desde la página de contacto.</p>
      </div>
    </div>
  );
}

export function Terminos() {
  return (
    <div className="container-page max-w-3xl pt-12">
      <SectionTitle eyebrow="Legal" title="Términos de uso" />
      <div className="mt-6 space-y-4 text-brand-800/80">
        <p>PetCare es un proyecto demostrativo. Los turnos reservados no corresponden a una atención veterinaria real.</p>
        <p>Usá el sitio de buena fe: no cargues datos de otras personas ni intentes vulnerar el sistema.</p>
        <p>Podemos modificar o borrar datos de prueba en cualquier momento.</p>
      </div>
    </div>
  );
}
