import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarCheck, ChevronLeft, ChevronRight, Clock, HeartHandshake, MapPin, PawPrint, ShieldCheck, Sparkles, Stethoscope } from 'lucide-react';
import { useApi } from '../hooks/useApi';
import type { Servicio } from '../lib/api';
import { CONTACTO, formatMoney } from '../lib/format';
import { SectionTitle, ServiceIcon } from '../components/ui';

const SLIDES = [
  { img: '/img/hero-1.webp', title: 'Cuidamos a quien más querés', text: 'Atención veterinaria cercana y profesional para perros, gatos y mascotas pequeñas.' },
  { img: '/img/hero-2.webp', title: 'Protegé su salud', text: 'Vacunas con carnet, controles de rutina y estudios por imágenes en el día.' },
  { img: '/img/hero-3.webp', title: 'Mascotas limpitas, mascotas felices', text: 'Baño, corte y peluquería con productos suaves. Buscamos y entregamos a domicilio.' },
];

function Hero() {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setIndex((i) => (i + 1) % SLIDES.length), 7000);
    return () => clearInterval(id);
  }, [index]);
  const slide = SLIDES[index];
  return (
    <section className="container-page pt-6 sm:pt-10">
      <div className="relative isolate overflow-hidden rounded-[2rem] bg-brand-900 text-white shadow-xl shadow-brand-900/20">
        {SLIDES.map((s, i) => (
          <img
            key={s.img}
            src={s.img}
            alt=""
            className={`absolute inset-0 -z-10 size-full object-cover transition-opacity duration-1000 ${i === index ? 'opacity-100' : 'opacity-0'}`}
            fetchPriority={i === 0 ? 'high' : 'low'}
          />
        ))}
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-brand-900/90 via-brand-900/60 to-brand-900/5" />
        <div className="flex min-h-[460px] flex-col justify-center px-6 py-14 sm:min-h-[520px] sm:px-12 lg:px-16">
          <p className="mb-4 inline-flex w-fit items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-bold tracking-wide backdrop-blur">
            <PawPrint className="size-3.5" /> Más de 30 años cuidando mascotas
          </p>
          <h1 key={slide.title} className="animate-fade-up max-w-xl text-4xl leading-tight font-semibold sm:text-5xl lg:text-6xl">
            {slide.title}
          </h1>
          <p key={slide.text} className="animate-fade-up mt-4 max-w-lg text-lg text-white/85">
            {slide.text}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/reservar" className="btn-primary px-6 py-3 text-base">
              <CalendarCheck className="size-5" /> Reservar turno online
            </Link>
            <Link to="/servicios" className="btn border border-white/40 bg-white/10 px-6 py-3 text-base text-white backdrop-blur hover:bg-white/20">
              Ver servicios
            </Link>
          </div>
        </div>
        <div className="absolute right-6 bottom-6 flex items-center gap-2">
          <button className="rounded-full bg-white/15 p-2 backdrop-blur hover:bg-white/25" onClick={() => setIndex((index + SLIDES.length - 1) % SLIDES.length)} aria-label="Anterior">
            <ChevronLeft className="size-5" />
          </button>
          {SLIDES.map((s, i) => (
            <button
              key={s.img}
              onClick={() => setIndex(i)}
              className={`h-2 rounded-full transition-all ${i === index ? 'w-6 bg-white' : 'w-2 bg-white/50'}`}
              aria-label={`Imagen ${i + 1}`}
              aria-current={i === index}
            />
          ))}
          <button className="rounded-full bg-white/15 p-2 backdrop-blur hover:bg-white/25" onClick={() => setIndex((index + 1) % SLIDES.length)} aria-label="Siguiente">
            <ChevronRight className="size-5" />
          </button>
        </div>
      </div>
    </section>
  );
}

const FEATURES = [
  { icon: Stethoscope, title: 'Equipo especializado', text: 'Veterinarios con experiencia en clínica, cirugía y diagnóstico por imágenes.' },
  { icon: ShieldCheck, title: 'Seguimiento real', text: 'Historial de cada mascota, carnet de vacunas y recordatorios de controles.' },
  { icon: HeartHandshake, title: 'Trato cercano', text: 'Te explicamos cada paso y te acompañamos antes y después de la consulta.' },
  { icon: Sparkles, title: 'Todo en un lugar', text: 'Consultorio, peluquería, farmacia y pet shop bajo el mismo techo.' },
];

export default function Home() {
  const { data: servicios } = useApi<Servicio[]>('/servicios');
  return (
    <>
      <Hero />

      <section className="container-page mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map((f) => (
          <div key={f.title} className="card p-6">
            <div className="mb-4 grid size-11 place-items-center rounded-2xl bg-brand-100 text-brand-600">
              <f.icon className="size-5" />
            </div>
            <h3 className="font-sans text-base font-extrabold text-brand-900">{f.title}</h3>
            <p className="mt-1.5 text-sm text-brand-800/70">{f.text}</p>
          </div>
        ))}
      </section>

      <section className="container-page mt-24">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <SectionTitle eyebrow="Servicios" title="Lo que hacemos por tu mascota">
            Desde la consulta de rutina hasta el baño del sábado. Reservá online en menos de un minuto.
          </SectionTitle>
          <Link to="/servicios" className="btn-secondary shrink-0">
            Todos los servicios <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {(servicios ?? []).map((s) => (
            <Link key={s.id} to={`/reservar?servicio=${s.slug}`} className="group card overflow-hidden transition hover:-translate-y-1 hover:shadow-lg">
              <div className="aspect-[16/10] overflow-hidden bg-brand-100">
                {s.imagen && <img src={s.imagen} alt="" loading="lazy" className="size-full object-cover transition duration-500 group-hover:scale-105" />}
              </div>
              <div className="p-5">
                <div className="flex items-center gap-2 text-brand-600">
                  <ServiceIcon name={s.icono} />
                  <h3 className="font-sans text-lg font-extrabold text-brand-900">{s.nombre}</h3>
                </div>
                <p className="mt-2 text-sm text-brand-800/70">{s.descripcion}</p>
                <p className="mt-4 flex items-center justify-between text-sm">
                  <span className="font-bold text-brand-700">{s.precio > 0 ? `Desde ${formatMoney(s.precio)}` : 'Consultá en el local'}</span>
                  <span className="inline-flex items-center gap-1 font-bold text-brand-500 group-hover:gap-2">
                    Reservar <ArrowRight className="size-4 transition-all" />
                  </span>
                </p>
              </div>
            </Link>
          ))}
          {!servicios && Array.from({ length: 6 }, (_, i) => <div key={i} className="card h-80 animate-pulse bg-brand-100/60" />)}
        </div>
      </section>

      <section className="container-page mt-24 grid items-center gap-10 lg:grid-cols-2">
        <div className="relative">
          <img src="/img/care-dog.webp" alt="Veterinaria sosteniendo un cachorro" loading="lazy" className="aspect-[4/3] w-full rounded-[2rem] object-cover shadow-lg" />
          <div className="absolute -bottom-6 left-6 rounded-2xl bg-white p-4 shadow-lg sm:left-auto sm:-right-6">
            <p className="font-display text-3xl font-semibold text-brand-600">+30</p>
            <p className="text-xs font-bold text-brand-800/70">años de experiencia</p>
          </div>
        </div>
        <div>
          <SectionTitle eyebrow="Turnos online" title="Reservá en tres pasos">
            Creá tu cuenta, cargá a tu mascota y elegí el día y la hora que te queden cómodos. Te mostramos solo los horarios libres.
          </SectionTitle>
          <ol className="mt-8 space-y-5">
            {[
              ['Creá tu cuenta', 'Con tu email o con Google, en segundos.'],
              ['Sumá a tu mascota', 'Nombre, especie y raza para que llegue todo listo a la consulta.'],
              ['Elegí servicio y horario', 'Ves la disponibilidad real y podés cancelar desde tu cuenta.'],
            ].map(([title, text], i) => (
              <li key={title} className="flex gap-4">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-500 font-display font-semibold text-white">{i + 1}</span>
                <div>
                  <p className="font-extrabold text-brand-900">{title}</p>
                  <p className="text-sm text-brand-800/70">{text}</p>
                </div>
              </li>
            ))}
          </ol>
          <Link to="/reservar" className="btn-primary mt-8 px-6 py-3">
            <CalendarCheck className="size-5" /> Reservar ahora
          </Link>
        </div>
      </section>

      <section className="container-page mt-24">
        <div className="grid gap-6 rounded-[2rem] bg-brand-100 p-8 sm:p-12 lg:grid-cols-3">
          <div className="lg:col-span-1">
            <p className="eyebrow mb-2">Visitanos</p>
            <h2 className="text-3xl font-semibold text-brand-900">Te esperamos</h2>
            <p className="mt-3 flex gap-2 text-brand-800/80">
              <MapPin className="mt-1 size-4 shrink-0" /> {CONTACTO.direccion}
            </p>
            <ul className="mt-4 space-y-1.5 text-sm text-brand-800/80">
              {CONTACTO.horarios.map((h) => (
                <li key={h} className="flex gap-2">
                  <Clock className="mt-0.5 size-4 shrink-0" /> {h}
                </li>
              ))}
            </ul>
            <Link to="/contacto" className="btn-secondary mt-6">
              Escribinos
            </Link>
          </div>
          <iframe
            title="Mapa de PetCare"
            src={CONTACTO.mapa}
            className="h-72 w-full rounded-3xl border-0 lg:col-span-2 lg:h-full"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </section>
    </>
  );
}
