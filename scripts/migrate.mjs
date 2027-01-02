/**
 * Prepara la base de Neon en cada build de Vercel (o a mano con `npm run migrate`).
 * 1. Crea/actualiza las tablas de Better Auth (usuarios, sesiones, cuentas).
 * 2. Crea las tablas de PetCare si no existen y carga los datos iniciales.
 * Es idempotente: se puede correr todas las veces que haga falta.
 */
import pg from 'pg';
import { getMigrations } from 'better-auth/db/migration';

const url = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL ?? process.env.POSTGRES_URL;
if (!url) {
  console.log('[migrate] Sin DATABASE_URL: se omite la migración.');
  process.exit(0);
}

const pool = new pg.Pool({ connectionString: url, max: 1 });

// Debe coincidir con api/_lib/auth.ts (campos extra del usuario).
const authOptions = {
  database: pool,
  emailAndPassword: { enabled: true },
  user: {
    additionalFields: {
      role: { type: 'string', required: false, defaultValue: 'cliente', input: false },
      phone: { type: 'string', required: false, input: true },
    },
  },
};

const SCHEMA = `
create table if not exists servicios (
  id serial primary key,
  slug text unique not null,
  nombre text not null,
  descripcion text not null,
  detalle text,
  duracion_min int not null default 30,
  precio numeric(12,2) not null default 0,
  icono text not null default 'stethoscope',
  imagen text,
  activo boolean not null default true,
  orden int not null default 0
);

alter table servicios add column if not exists reservable boolean not null default true;

create table if not exists mascotas (
  id serial primary key,
  user_id text not null references "user"(id) on delete cascade,
  nombre text not null,
  especie text not null,
  raza text,
  nacimiento date,
  notas text,
  created_at timestamptz not null default now()
);
create index if not exists mascotas_user_idx on mascotas(user_id);

create table if not exists turnos (
  id serial primary key,
  user_id text not null references "user"(id) on delete cascade,
  mascota_id int not null references mascotas(id) on delete cascade,
  servicio_id int not null references servicios(id),
  fecha date not null,
  hora time not null,
  estado text not null default 'programado'
    check (estado in ('programado','confirmado','completado','cancelado')),
  notas text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists turnos_horario_unico on turnos(fecha, hora) where estado <> 'cancelado';
create index if not exists turnos_user_idx on turnos(user_id);

create table if not exists productos (
  id serial primary key,
  nombre text not null,
  descripcion text,
  categoria text not null,
  proveedor text,
  stock int not null default 0 check (stock >= 0),
  precio numeric(12,2) not null default 0,
  imagen text,
  activo boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists mensajes (
  id serial primary key,
  nombre text not null,
  email text not null,
  telefono text,
  asunto text not null,
  mensaje text not null,
  leido boolean not null default false,
  created_at timestamptz not null default now()
);
`;

const SERVICIOS = [
  ['consulta-clinica', 'Clínica y cirugía', 'Consultas clínicas, pequeñas cirugías, internación corta y seguimiento personalizado.', 'Atención de profesionales especializados en todas las áreas de la medicina veterinaria. Incluye revisión general, diagnóstico y plan de tratamiento.', 30, 18000, 'stethoscope', 'https://images.unsplash.com/photo-1770836037949-c5e8db65aa86?auto=format&fit=crop&q=75&w=900&h=600', 1],
  ['vacunacion', 'Vacunación', 'Plan de vacunas con carnet y recordatorios. Asesoramos sobre requisitos para viajes.', 'Vacunas obligatorias y opcionales para perros y gatos, con carnet de vacunación y seguimiento del calendario.', 30, 15000, 'syringe', 'https://images.unsplash.com/photo-1770836037275-38b44e4b101f?auto=format&fit=crop&q=75&w=900&h=600', 2],
  ['bano-peluqueria', 'Baño y peluquería', 'Baño, corte, peinado y corte de uñas. Buscamos y entregamos a domicilio.', 'Productos hipoalergénicos, secado con cuidado y corte según la raza. Consultá por el servicio de traslado.', 60, 22000, 'bath', 'https://images.unsplash.com/photo-1719464454959-9cf304ef4774?auto=format&fit=crop&q=75&w=900&h=600', 3],
  ['radiologia-ecografia', 'Radiología y ecografía', 'Estudios por imágenes en el día para diagnosticar con precisión.', 'Radiografía digital y ecografía abdominal con informe del especialista.', 30, 35000, 'scan', 'https://images.unsplash.com/photo-1770836037183-e0b4471fe2c0?auto=format&fit=crop&q=75&w=900&h=600', 4],
  ['farmacia', 'Farmacia veterinaria', 'Medicamentos y productos para el cuidado integral de tu mascota.', 'Te ayudamos con la receta y las dosis. Retirá en el local o consultá por envíos.', 30, 0, 'pill', 'https://images.unsplash.com/photo-1602052577122-f73b9710adba?auto=format&fit=crop&q=75&w=900&h=600', 5],
  ['pet-shop', 'Pet shop', 'Alimentos, juguetes y accesorios nacionales e importados.', 'Alimento balanceado para todas las etapas y razas, camas, cuchas, rascadores y más.', 30, 0, 'shopping-bag', 'https://images.unsplash.com/photo-1591946614720-90a587da4a36?auto=format&fit=crop&q=75&w=900&h=600', 6],
];

const PRODUCTOS = [
  ['Alimento balanceado perro adulto 15 kg', 'Fórmula completa para perros adultos de razas medianas y grandes.', 'Alimentos', 'Nutrican', 24, 48500, '/img/prod-alimento.webp'],
  ['Alimento gato castrado 7,5 kg', 'Control de peso y cuidado urinario para gatos castrados.', 'Alimentos', 'Felinia', 18, 39900, '/img/prod-alimento.webp'],
  ['Snacks dentales x 7', 'Ayudan a reducir el sarro y refrescan el aliento.', 'Alimentos', 'Nutrican', 40, 6200, '/img/prod-alimento.webp'],
  ['Pipeta antipulgas perros 10-20 kg', 'Protección contra pulgas y garrapatas por 30 días.', 'Farmacia', 'VetLab', 30, 9800, '/img/prod-medicina.webp'],
  ['Antiparasitario interno comprimidos', 'Dosis según peso. Consultá al veterinario antes de usar.', 'Farmacia', 'VetLab', 4, 7400, '/img/prod-medicina.webp'],
  ['Shampoo hipoalergénico 500 ml', 'Limpieza suave para pieles sensibles.', 'Higiene', 'PetSpa', 15, 8900, '/img/prod-medicina.webp'],
  ['Pelota de goma resistente', 'Para perros que muerden fuerte. Rebote irregular.', 'Juguetes', 'Dogfun', 50, 4500, '/img/prod-juguete.webp'],
  ['Caña con plumas para gatos', 'Estimula el juego y el ejercicio.', 'Juguetes', 'Catplay', 3, 3900, '/img/prod-juguete.webp'],
  ['Hueso de nylon sabor carne', 'Juguete masticable de larga duración.', 'Juguetes', 'Dogfun', 22, 5600, '/img/prod-juguete.webp'],
  ['Cama acolchada mediana', 'Tela lavable y base antideslizante.', 'Accesorios', 'Descanso Pet', 8, 32000, '/img/prod-accesorio.webp'],
  ['Rascador con torre 90 cm', 'Dos plataformas, cueva y postes de sisal.', 'Accesorios', 'Catplay', 5, 54000, '/img/prod-accesorio.webp'],
  ['Collar regulable con chapita', 'Incluye chapita grabable con el nombre.', 'Accesorios', 'Descanso Pet', 35, 7200, '/img/prod-accesorio.webp'],
];

async function main() {
  const { runMigrations, toBeCreated, toBeAdded } = await getMigrations(authOptions);
  if (toBeCreated.length || toBeAdded.length) {
    console.log('[migrate] Better Auth:', toBeCreated.map((t) => t.table), toBeAdded.map((t) => t.table));
    await runMigrations();
  }
  const client = await pool.connect();
  try {
    await client.query(SCHEMA);

    for (const s of SERVICIOS) {
      await client.query(
        `insert into servicios (slug, nombre, descripcion, detalle, duracion_min, precio, icono, imagen, orden)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9) on conflict (slug) do update set imagen = excluded.imagen`,
        s,
      );
    }
    await client.query(`update servicios set reservable = false where slug in ('farmacia', 'pet-shop')`);
    const { rows } = await client.query('select count(*)::int as n from productos');
    if (rows[0].n === 0) {
      for (const p of PRODUCTOS) {
        await client.query(
          `insert into productos (nombre, descripcion, categoria, proveedor, stock, precio, imagen) values ($1,$2,$3,$4,$5,$6,$7)`,
          p,
        );
      }
    }

    const admins = (process.env.ADMIN_EMAILS ?? '')
      .split(',')
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);
    if (admins.length) {
      await client.query(`update "user" set role = 'admin' where lower(email) = any($1::text[])`, [admins]);
    }
    console.log('[migrate] Base lista.');
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((error) => {
  console.error('[migrate] Error:', error);
  process.exit(1);
});
