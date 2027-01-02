import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, CalendarCheck, HeartPulse, Microscope, Users } from 'lucide-react';
import { SectionTitle } from '../components/ui';
import { PHOTOS, unsplash } from '../lib/images';

const FOTOS = [
  { src: unsplash(PHOTOS.dientes, 1200, 900), alt: 'Control dental de un paciente' },
  { src: unsplash(PHOTOS.quirofano, 1200, 900), alt: 'Quirófano equipado' },
  { src: unsplash(PHOTOS.gatoYPerro, 1200, 900), alt: 'Un gato y un perro descansando juntos' },
  { src: unsplash(PHOTOS.cachorro, 1200, 900), alt: 'Cachorro mirando a cámara' },
];

const VALORES = [
  { icon: HeartPulse, title: 'Vocación', text: 'Tratamos a cada paciente como parte de nuestra familia.' },
  { icon: Microscope, title: 'Tecnología', text: 'Quirófano y consultorio equipados para diagnósticos precisos.' },
  { icon: Users, title: 'Equipo', text: 'Especialistas que trabajan juntos en cada caso.' },
  { icon: Award, title: 'Experiencia', text: 'Más de 30 años en clínica y cirugía de pequeños animales.' },
];

export default function Nosotros() {
  const [active, setActive] = useState(0);
  return (
    <div className="container-page pt-12">
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <div>
          <SectionTitle eyebrow="Nosotros" title="Bienvenidos a PetCare" />
          <div className="mt-6 space-y-4 text-brand-800/80">
            <p>
              Somos un equipo de profesionales con más de 30 años de experiencia en la atención clínica y quirúrgica de pequeños animales. Nuestra vocación nos
              impulsa a brindar un seguimiento médico personalizado a cada mascota que confía en nosotros.
            </p>
            <p>
              Contamos con especialistas y equipamiento de vanguardia: quirófano, consultorios y sala de estudios preparados para atender todas las necesidades
              de tu mascota.
            </p>
            <p>
              PetCare es un lugar donde resolvemos todo lo necesario para el bienestar de nuestros amigos peludos: consultas, cirugías, vacunación, peluquería y
              un pet shop completo.
            </p>
          </div>
          <Link to="/reservar" className="btn-primary mt-8">
            <CalendarCheck className="size-4" /> Reservar un turno
          </Link>
        </div>
        <div>
          <div className="overflow-hidden rounded-[2rem] shadow-lg">
            <img src={FOTOS[active].src} alt={FOTOS[active].alt} className="aspect-[4/3] w-full object-cover" />
          </div>
          <div className="mt-3 grid grid-cols-4 gap-3">
            {FOTOS.map((f, i) => (
              <button
                key={f.src}
                onClick={() => setActive(i)}
                className={`overflow-hidden rounded-2xl ring-2 transition ${i === active ? 'ring-brand-500' : 'ring-transparent opacity-70 hover:opacity-100'}`}
                aria-label={`Ver foto: ${f.alt}`}
              >
                <img src={f.src} alt="" className="aspect-[4/3] w-full object-cover" loading="lazy" />
              </button>
            ))}
          </div>
        </div>
      </div>

      <section className="mt-20 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {VALORES.map((v) => (
          <div key={v.title} className="card p-6 text-center">
            <div className="mx-auto mb-4 grid size-12 place-items-center rounded-full bg-brand-100 text-brand-600">
              <v.icon className="size-6" />
            </div>
            <h3 className="font-sans font-extrabold text-brand-900">{v.title}</h3>
            <p className="mt-1 text-sm text-brand-800/70">{v.text}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
