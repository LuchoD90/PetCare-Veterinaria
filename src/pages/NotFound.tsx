import { Link } from 'react-router-dom';
import { PawPrint } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="container-page grid min-h-[60vh] place-items-center text-center">
      <div>
        <PawPrint className="mx-auto size-12 text-brand-300" />
        <h1 className="mt-4 text-4xl font-semibold text-brand-900">Esta página se escapó</h1>
        <p className="mt-2 text-brand-800/70">No encontramos lo que buscabas.</p>
        <Link to="/" className="btn-primary mt-6">
          Volver al inicio
        </Link>
      </div>
    </div>
  );
}
