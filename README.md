<div align="center">

<img src="public/img/icono.png" alt="PetCare" width="96" />

# PetCare · Servicios veterinarios

Sitio y sistema de turnos para una veterinaria: los clientes reservan online para sus mascotas y el equipo gestiona la agenda, el pet shop y las consultas desde un panel propio.

[![Demo en vivo](https://img.shields.io/badge/demo-petcare--veterinaria--wine.vercel.app-bf7352?style=for-the-badge)](https://petcare-veterinaria-wine.vercel.app)

![React](https://img.shields.io/badge/React_19-20232a?logo=react&logoColor=61dafb)
![TypeScript](https://img.shields.io/badge/TypeScript-3178c6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646cff?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-06b6d4?logo=tailwindcss&logoColor=white)
![Postgres](https://img.shields.io/badge/Neon_Postgres-00e599?logo=postgresql&logoColor=black)
![Better Auth](https://img.shields.io/badge/Better_Auth-000000)
![Vercel](https://img.shields.io/badge/Vercel-000000?logo=vercel&logoColor=white)

</div>

> La veterinaria es ficticia: es un proyecto de portfolio. Los turnos que se reservan en la demo no corresponden a una atención real.

## Capturas

| Inicio | Servicios |
| --- | --- |
| ![Inicio](docs/screenshots/inicio.png) | ![Servicios](docs/screenshots/servicios.png) |

| Reserva de turnos | Panel de administración |
| --- | --- |
| ![Reserva de turnos](docs/screenshots/reservar.png) | ![Panel de administración](docs/screenshots/panel-admin.png) |

## Funcionalidades

**Sitio público**
- Inicio con carrusel, servicios, pasos para reservar y horarios.
- Servicios con duración y precio de referencia, tomados de la base.
- Pet shop con filtros por categoría, búsqueda y stock.
- Formulario de contacto que guarda los mensajes para el equipo, con validación y campo trampa contra bots.
- Diseño responsive, accesible (navegación por teclado, etiquetas ARIA) y con botón de WhatsApp.

**Clientes**
- Registro e ingreso con email y contraseña o con Google.
- Alta, edición y baja de mascotas (especie, raza, nacimiento, notas).
- Reserva de turnos en cuatro pasos con disponibilidad real: solo muestra horarios libres dentro del horario de atención.
- Historial y cancelación de turnos.

**Panel de administración**
- Resumen con indicadores (turnos de hoy, por confirmar, clientes, facturado del mes), gráfico de turnos por día, servicios más pedidos y pacientes por especie.
- Agenda con filtros por fecha y estado: confirmar, marcar como atendido o cancelar.
- ABM de productos con alerta de stock bajo, edición de servicios, gestión de roles y bandeja de mensajes.

**Reglas de negocio en el servidor**
- Horario de atención: lunes a viernes de 9 a 21 y sábados de 9 a 13 y de 17 a 21, en turnos de 30 minutos y hora de Buenos Aires.
- Un turno por horario, garantizado con un índice único parcial en Postgres (sin carreras entre dos reservas simultáneas).
- Hasta 45 días de anticipación y 5 turnos pendientes por cliente.
- Cada endpoint valida los datos y los permisos; el panel solo responde a usuarios con rol admin.

## Stack

| Capa | Tecnología |
| --- | --- |
| Frontend | React 19, TypeScript, React Router 7, Tailwind CSS 4, Lucide |
| Backend | Función de Vercel en Node con la API REST y Better Auth |
| Base de datos | Postgres en Neon (integración de Vercel, con una rama de base por cada preview) |
| Autenticación | Better Auth: email y contraseña, Google OAuth, sesiones con cookie |
| Tests | Vitest (reglas de horarios y disponibilidad) |
| Deploy | Vercel, conectado a GitHub: cada push a `master` publica |

## Arquitectura

```mermaid
flowchart LR
  U[Navegador] -->|SPA React| V[Vercel CDN]
  U -->|/api/*| F[Función api/index.ts]
  F -->|/api/auth/*| BA[Better Auth]
  F --> R[Router REST]
  BA --> DB[(Neon Postgres)]
  R --> DB
  G[Google OAuth] <--> BA
```

- Toda la API vive en una sola función (`api/index.ts`); `vercel.json` reescribe `/api/*` hacia ella, lo que mantiene un único arranque en frío y entra holgado en el plan gratuito.
- `shared/schedule.ts` tiene las reglas de horarios y se usa igual en el navegador y en el servidor.
- `scripts/migrate.mjs` corre en cada build: crea o actualiza las tablas de Better Auth y de la app, carga los servicios y productos iniciales y asigna el rol admin a los emails de `ADMIN_EMAILS`. Es idempotente.

### Modelo de datos

```mermaid
erDiagram
  user ||--o{ mascotas : tiene
  user ||--o{ turnos : reserva
  mascotas ||--o{ turnos : "es atendida en"
  servicios ||--o{ turnos : "se presta en"
  user { text id PK
    text name
    text email
    text role
    text phone }
  mascotas { int id PK
    text nombre
    text especie
    text raza
    date nacimiento }
  turnos { int id PK
    date fecha
    time hora
    text estado }
  servicios { int id PK
    text slug
    int duracion_min
    numeric precio
    bool reservable }
  productos { int id PK
    text categoria
    int stock
    numeric precio }
  mensajes { int id PK
    text asunto
    bool leido }
```

## Estructura

```
api/
  index.ts            # punto de entrada de la API (Better Auth + router)
  _lib/               # auth, conexión a la base, validaciones y rutas
shared/
  schedule.ts         # horarios y disponibilidad (con tests)
scripts/
  migrate.mjs         # migración y datos iniciales
  dev-api.ts          # servidor local de la API
src/
  components/         # layout, UI, formularios, protección de rutas
  pages/              # sitio público, cuenta del cliente y panel admin
  lib/                # cliente de API, auth, formato e imágenes
```

## Cómo correrlo localmente

Requisitos: Node 22 o superior y una base Postgres (local o un proyecto gratuito de Neon).

```bash
git clone https://github.com/LuchoD90/PetCare-Veterinaria.git
cd PetCare-Veterinaria
npm install
cp .env.example .env.local   # completá las variables
npm run migrate              # crea las tablas y los datos iniciales
npm run dev:api              # API en http://localhost:3001
npm run dev                  # sitio en http://localhost:5173
```

Para que `npm run migrate` y `npm run dev:api` lean `.env.local`, cargalo en la terminal antes (`set -a; . ./.env.local; set +a`).

### Variables de entorno

| Variable | Para qué sirve |
| --- | --- |
| `DATABASE_URL` | Conexión a Postgres. En Vercel la crea la integración de Neon. |
| `BETTER_AUTH_SECRET` | Secreto para firmar las sesiones. |
| `BETTER_AUTH_URL` | URL pública del sitio en producción. |
| `ADMIN_EMAILS` | Emails, separados por coma, que entran con rol admin. |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Opcionales: activan el ingreso con Google. |

### Scripts

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Sitio con recarga en caliente |
| `npm run dev:api` | API local |
| `npm run build` | Chequeo de tipos y build de producción |
| `npm test` | Tests con Vitest |
| `npm run migrate` | Migración de la base |

## Historia del proyecto

Nació como trabajo integrador del curso Full Stack Python de Codo a Codo: un sitio en HTML, CSS y JavaScript con un backend Flask aparte ([Crud-Python](https://github.com/LuchoD90/Crud-Python)). En 2027 lo reescribí como una sola aplicación: el sitio pasó a React con TypeScript, el backend a funciones de Vercel con Postgres en Neon, y se sumaron la reserva de turnos online, el login con Google y el panel de administración.

La versión original está en la rama [`legacy/html-codo-a-codo`](https://github.com/LuchoD90/PetCare-Veterinaria/tree/legacy/html-codo-a-codo).

## Créditos

Fotos de [Unsplash](https://unsplash.com/license), usadas bajo su licencia libre.

## Autor

**Luis Dick** · [GitHub](https://github.com/LuchoD90) · [LinkedIn](https://www.linkedin.com/in/luis-dick/)
