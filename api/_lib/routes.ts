import { availability, bookingError, ESTADOS_TURNO, isIsoDate, nowInBuenosAires, addDays } from '../../shared/schedule.js';
import { googleEnabled } from './auth.js';
import { databaseUrl, one, query } from './db.js';
import {
  EMAIL_RE,
  HttpError,
  int,
  json,
  money,
  optionalText,
  readJson,
  requireAdmin,
  requireUser,
  text,
} from './http.js';

type Ctx = { request: Request; params: Record<string, string>; url: URL };
type Handler = (ctx: Ctx) => Promise<Response>;
type Route = { method: string; pattern: RegExp; keys: string[]; handler: Handler };

const routes: Route[] = [];

function route(method: string, path: string, handler: Handler) {
  const keys: string[] = [];
  const pattern = new RegExp(
    `^${path.replace(/:(\w+)/g, (_, key: string) => {
      keys.push(key);
      return '([^/]+)';
    })}/?$`,
  );
  routes.push({ method, pattern, keys, handler });
}

export async function dispatch(request: Request, path: string): Promise<Response> {
  const url = new URL(request.url);
  for (const r of routes) {
    if (r.method !== request.method) continue;
    const match = path.match(r.pattern);
    if (!match) continue;
    const params = Object.fromEntries(r.keys.map((k, i) => [k, decodeURIComponent(match[i + 1])]));
    return r.handler({ request, params, url });
  }
  throw new HttpError(404, 'No encontramos esa ruta.');
}

const ESPECIES = ['Perro', 'Gato', 'Ave', 'Conejo', 'Roedor', 'Reptil', 'Otro'];

/* ----------------------------- Público ----------------------------- */

route('GET', '/health', async () => {
  let database = false;
  if (databaseUrl()) {
    try {
      await query('select 1');
      database = true;
    } catch {
      database = false;
    }
  }
  return json({ ok: true, database, google: googleEnabled() });
});

route('GET', '/servicios', async () =>
  json(
    await query(
      `select id, slug, nombre, descripcion, detalle, duracion_min, precio::float as precio, icono, imagen, reservable
         from servicios where activo order by orden, id`,
    ),
  ),
);

route('GET', '/productos', async () =>
  json(
    await query(
      `select id, nombre, descripcion, categoria, precio::float as precio, imagen, stock > 0 as disponible
         from productos where activo order by categoria, nombre`,
    ),
  ),
);

route('GET', '/disponibilidad', async ({ url }) => {
  const fecha = url.searchParams.get('fecha');
  if (!isIsoDate(fecha)) throw new HttpError(400, 'Indicá una fecha válida.');
  const rows = await query<{ hora: string }>(
    `select to_char(hora, 'HH24:MI') as hora from turnos where fecha = $1 and estado <> 'cancelado'`,
    [fecha],
  );
  return json({ fecha, horarios: availability(fecha, rows.map((r) => r.hora)) });
});

route('POST', '/mensajes', async ({ request }) => {
  const body = await readJson(request);
  if (body.website) return json({ ok: true }, 201); // campo trampa para bots
  const nombre = text(body.nombre, 'Nombre', { max: 80 });
  const email = text(body.email, 'Email', { max: 120 }).toLowerCase();
  if (!EMAIL_RE.test(email)) throw new HttpError(400, 'El email no es válido.');
  const telefono = optionalText(body.telefono, 'Teléfono', 30);
  const asunto = text(body.asunto, 'Asunto', { max: 120 });
  const mensaje = text(body.mensaje, 'Mensaje', { max: 2000 });
  if (mensaje.length < 10) throw new HttpError(400, 'Contanos un poco más en el mensaje.');
  await query(`insert into mensajes (nombre, email, telefono, asunto, mensaje) values ($1,$2,$3,$4,$5)`, [
    nombre,
    email,
    telefono,
    asunto,
    mensaje,
  ]);
  return json({ ok: true }, 201);
});

/* ------------------------- Cliente logueado ------------------------- */

route('GET', '/mascotas', async ({ request }) => {
  const user = await requireUser(request);
  return json(
    await query(
      `select id, nombre, especie, raza, to_char(nacimiento, 'YYYY-MM-DD') as nacimiento, notas
         from mascotas where user_id = $1 order by nombre`,
      [user.id],
    ),
  );
});

function mascotaInput(body: Record<string, unknown>) {
  const especie = text(body.especie, 'Especie', { max: 20 });
  if (!ESPECIES.includes(especie)) throw new HttpError(400, 'Elegí una especie de la lista.');
  const nacimiento = body.nacimiento ? String(body.nacimiento) : null;
  if (nacimiento && (!isIsoDate(nacimiento) || nacimiento > nowInBuenosAires().date)) {
    throw new HttpError(400, 'La fecha de nacimiento no es válida.');
  }
  return {
    nombre: text(body.nombre, 'Nombre de la mascota', { max: 60 }),
    especie,
    raza: optionalText(body.raza, 'Raza', 60),
    nacimiento,
    notas: optionalText(body.notas, 'Notas', 500),
  };
}

route('POST', '/mascotas', async ({ request }) => {
  const user = await requireUser(request);
  const m = mascotaInput(await readJson(request));
  const count = await one<{ n: number }>(`select count(*)::int as n from mascotas where user_id = $1`, [user.id]);
  if ((count?.n ?? 0) >= 20) throw new HttpError(400, 'Podés registrar hasta 20 mascotas.');
  const row = await one(
    `insert into mascotas (user_id, nombre, especie, raza, nacimiento, notas) values ($1,$2,$3,$4,$5,$6) returning id`,
    [user.id, m.nombre, m.especie, m.raza, m.nacimiento, m.notas],
  );
  return json(row, 201);
});

route('PATCH', '/mascotas/:id', async ({ request, params }) => {
  const user = await requireUser(request);
  const m = mascotaInput(await readJson(request));
  const row = await one(
    `update mascotas set nombre=$3, especie=$4, raza=$5, nacimiento=$6, notas=$7 where id=$1 and user_id=$2 returning id`,
    [int(params.id, 'Mascota'), user.id, m.nombre, m.especie, m.raza, m.nacimiento, m.notas],
  );
  if (!row) throw new HttpError(404, 'No encontramos esa mascota.');
  return json(row);
});

route('DELETE', '/mascotas/:id', async ({ request, params }) => {
  const user = await requireUser(request);
  const id = int(params.id, 'Mascota');
  const pending = await one<{ n: number }>(
    `select count(*)::int as n from turnos where mascota_id=$1 and estado in ('programado','confirmado') and fecha >= $2`,
    [id, nowInBuenosAires().date],
  );
  if ((pending?.n ?? 0) > 0) throw new HttpError(409, 'Esta mascota tiene turnos pendientes. Cancelalos primero.');
  const row = await one(`delete from mascotas where id=$1 and user_id=$2 returning id`, [id, user.id]);
  if (!row) throw new HttpError(404, 'No encontramos esa mascota.');
  return json({ ok: true });
});

const TURNO_SELECT = `
  select t.id, to_char(t.fecha, 'YYYY-MM-DD') as fecha, to_char(t.hora, 'HH24:MI') as hora, t.estado, t.notas,
         t.created_at, s.nombre as servicio, s.slug as servicio_slug, s.duracion_min, s.precio::float as precio,
         m.id as mascota_id, m.nombre as mascota, m.especie
    from turnos t
    join servicios s on s.id = t.servicio_id
    join mascotas m on m.id = t.mascota_id`;

route('GET', '/turnos', async ({ request }) => {
  const user = await requireUser(request);
  return json(await query(`${TURNO_SELECT} where t.user_id = $1 order by t.fecha desc, t.hora desc limit 200`, [user.id]));
});

route('POST', '/turnos', async ({ request }) => {
  const user = await requireUser(request);
  const body = await readJson(request);
  const fecha = String(body.fecha ?? '');
  const hora = String(body.hora ?? '');
  const problem = bookingError(fecha, hora);
  if (problem) throw new HttpError(400, problem);
  const mascota = await one(`select id from mascotas where id=$1 and user_id=$2`, [int(body.mascotaId, 'Mascota'), user.id]);
  if (!mascota) throw new HttpError(400, 'Elegí una de tus mascotas.');
  const servicio = await one(`select id from servicios where id=$1 and activo and reservable`, [int(body.servicioId, 'Servicio')]);
  if (!servicio) throw new HttpError(400, 'Elegí un servicio de la lista.');
  const pending = await one<{ n: number }>(
    `select count(*)::int as n from turnos where user_id=$1 and estado in ('programado','confirmado') and fecha >= $2`,
    [user.id, nowInBuenosAires().date],
  );
  if ((pending?.n ?? 0) >= 5) throw new HttpError(400, 'Podés tener hasta 5 turnos pendientes a la vez.');
  try {
    const row = await one(
      `insert into turnos (user_id, mascota_id, servicio_id, fecha, hora, notas) values ($1,$2,$3,$4,$5,$6) returning id`,
      [user.id, mascota.id, servicio.id, fecha, hora, optionalText(body.notas, 'Notas', 500)],
    );
    return json(row, 201);
  } catch (error) {
    if ((error as { code?: string }).code === '23505') {
      throw new HttpError(409, 'Ese horario se acaba de ocupar. Elegí otro.');
    }
    throw error;
  }
});

route('POST', '/turnos/:id/cancelar', async ({ request, params }) => {
  const user = await requireUser(request);
  const row = await one(
    `update turnos set estado='cancelado', updated_at=now()
      where id=$1 and user_id=$2 and estado in ('programado','confirmado') returning id`,
    [int(params.id, 'Turno'), user.id],
  );
  if (!row) throw new HttpError(404, 'Ese turno ya no se puede cancelar.');
  return json({ ok: true });
});

route('PATCH', '/perfil', async ({ request }) => {
  const user = await requireUser(request);
  const body = await readJson(request);
  const name = text(body.name, 'Nombre', { max: 80 });
  const phone = optionalText(body.phone, 'Teléfono', 30);
  await query(`update "user" set name=$2, phone=$3, "updatedAt"=now() where id=$1`, [user.id, name, phone]);
  return json({ ok: true });
});

/* ------------------------------ Admin ------------------------------ */

route('GET', '/admin/resumen', async ({ request }) => {
  await requireAdmin(request);
  const today = nowInBuenosAires().date;
  const [kpis] = await query(
    `select
       (select count(*)::int from turnos where fecha = $1 and estado <> 'cancelado') as turnos_hoy,
       (select count(*)::int from turnos where fecha between $1 and ($1::date + 6) and estado <> 'cancelado') as turnos_semana,
       (select count(*)::int from turnos where fecha >= $1 and estado = 'programado') as por_confirmar,
       (select count(*)::int from "user" where role = 'cliente') as clientes,
       (select count(*)::int from mascotas) as mascotas,
       (select count(*)::int from mensajes where not leido) as mensajes_nuevos,
       (select count(*)::int from productos where activo and stock <= 5) as stock_bajo,
       (select coalesce(sum(s.precio),0)::float from turnos t join servicios s on s.id=t.servicio_id
         where t.estado='completado' and date_trunc('month', t.fecha) = date_trunc('month', $1::date)) as facturado_mes`,
    [today],
  );
  const porDia = await query(
    `select to_char(d, 'YYYY-MM-DD') as fecha,
            count(t.id) filter (where t.estado <> 'cancelado')::int as turnos,
            count(t.id) filter (where t.estado = 'cancelado')::int as cancelados
       from generate_series($1::date - 13, $1::date + 13, interval '1 day') d
       left join turnos t on t.fecha = d::date
      group by d order by d`,
    [today],
  );
  const porServicio = await query(
    `select s.nombre, count(t.id)::int as turnos
       from servicios s left join turnos t on t.servicio_id = s.id and t.estado <> 'cancelado' and t.fecha >= $1::date - 30
      group by s.id order by turnos desc, s.orden`,
    [today],
  );
  const porEspecie = await query(
    `select especie, count(*)::int as cantidad from mascotas group by especie order by cantidad desc`,
  );
  const proximos = await query(
    `${TURNO_SELECT.replace('m.especie', 'm.especie, u.name as cliente')} join "user" u on u.id = t.user_id
      where t.fecha >= $1 and t.estado in ('programado','confirmado') order by t.fecha, t.hora limit 8`,
    [today],
  );
  return json({ hoy: today, kpis, porDia, porServicio, porEspecie, proximos });
});

route('GET', '/admin/turnos', async ({ request, url }) => {
  await requireAdmin(request);
  const desde = url.searchParams.get('desde');
  const hasta = url.searchParams.get('hasta');
  const estado = url.searchParams.get('estado');
  const filters: string[] = [];
  const params: unknown[] = [];
  if (isIsoDate(desde)) filters.push(`t.fecha >= $${params.push(desde)}`);
  if (isIsoDate(hasta)) filters.push(`t.fecha <= $${params.push(hasta)}`);
  if (estado && (ESTADOS_TURNO as readonly string[]).includes(estado)) filters.push(`t.estado = $${params.push(estado)}`);
  const where = filters.length ? `where ${filters.join(' and ')}` : '';
  return json(
    await query(
      `${TURNO_SELECT.replace('m.especie', 'm.especie, u.name as cliente, u.email, u.phone')}
        join "user" u on u.id = t.user_id ${where} order by t.fecha, t.hora limit 500`,
      params,
    ),
  );
});

route('PATCH', '/admin/turnos/:id', async ({ request, params }) => {
  await requireAdmin(request);
  const body = await readJson(request);
  const estado = String(body.estado ?? '');
  if (!(ESTADOS_TURNO as readonly string[]).includes(estado)) throw new HttpError(400, 'Estado no válido.');
  const row = await one(
    `update turnos set estado=$2, notas=coalesce($3, notas), updated_at=now() where id=$1 returning id`,
    [int(params.id, 'Turno'), estado, optionalText(body.notas, 'Notas', 500)],
  );
  if (!row) throw new HttpError(404, 'No encontramos ese turno.');
  return json(row);
});

route('GET', '/admin/productos', async ({ request }) => {
  await requireAdmin(request);
  return json(
    await query(
      `select id, nombre, descripcion, categoria, proveedor, stock, precio::float as precio, imagen, activo
         from productos order by categoria, nombre`,
    ),
  );
});

function productoInput(body: Record<string, unknown>) {
  const imagen = optionalText(body.imagen, 'Imagen', 300);
  if (imagen && !/^(https:\/\/|\/)/.test(imagen)) throw new HttpError(400, 'La imagen tiene que ser una URL https o una ruta del sitio.');
  return [
    text(body.nombre, 'Nombre', { max: 80 }),
    optionalText(body.descripcion, 'Descripción', 300),
    text(body.categoria, 'Categoría', { max: 40 }),
    optionalText(body.proveedor, 'Proveedor', 60),
    int(body.stock, 'Stock', { min: 0, max: 100000 }),
    money(body.precio, 'Precio'),
    imagen,
    body.activo !== false,
  ];
}

route('POST', '/admin/productos', async ({ request }) => {
  await requireAdmin(request);
  const values = productoInput(await readJson(request));
  const row = await one(
    `insert into productos (nombre, descripcion, categoria, proveedor, stock, precio, imagen, activo)
     values ($1,$2,$3,$4,$5,$6,$7,$8) returning id`,
    values,
  );
  return json(row, 201);
});

route('PATCH', '/admin/productos/:id', async ({ request, params }) => {
  await requireAdmin(request);
  const values = productoInput(await readJson(request));
  const row = await one(
    `update productos set nombre=$2, descripcion=$3, categoria=$4, proveedor=$5, stock=$6, precio=$7, imagen=$8, activo=$9
      where id=$1 returning id`,
    [int(params.id, 'Producto'), ...values],
  );
  if (!row) throw new HttpError(404, 'No encontramos ese producto.');
  return json(row);
});

route('DELETE', '/admin/productos/:id', async ({ request, params }) => {
  await requireAdmin(request);
  const row = await one(`delete from productos where id=$1 returning id`, [int(params.id, 'Producto')]);
  if (!row) throw new HttpError(404, 'No encontramos ese producto.');
  return json({ ok: true });
});

route('GET', '/admin/servicios', async ({ request }) => {
  await requireAdmin(request);
  return json(
    await query(
      `select id, slug, nombre, descripcion, duracion_min, precio::float as precio, activo from servicios order by orden, id`,
    ),
  );
});

route('PATCH', '/admin/servicios/:id', async ({ request, params }) => {
  await requireAdmin(request);
  const body = await readJson(request);
  const row = await one(
    `update servicios set descripcion=$2, duracion_min=$3, precio=$4, activo=$5 where id=$1 returning id`,
    [
      int(params.id, 'Servicio'),
      text(body.descripcion, 'Descripción', { max: 300 }),
      int(body.duracion_min, 'Duración', { min: 15, max: 240 }),
      money(body.precio, 'Precio'),
      body.activo !== false,
    ],
  );
  if (!row) throw new HttpError(404, 'No encontramos ese servicio.');
  return json(row);
});

route('GET', '/admin/usuarios', async ({ request }) => {
  await requireAdmin(request);
  return json(
    await query(
      `select u.id, u.name, u.email, u.phone, u.role, u."createdAt" as created_at,
              (select count(*)::int from mascotas m where m.user_id = u.id) as mascotas,
              (select count(*)::int from turnos t where t.user_id = u.id) as turnos
         from "user" u order by u."createdAt" desc limit 500`,
    ),
  );
});

route('PATCH', '/admin/usuarios/:id', async ({ request, params }) => {
  const admin = await requireAdmin(request);
  const body = await readJson(request);
  const role = String(body.role ?? '');
  if (!['admin', 'cliente'].includes(role)) throw new HttpError(400, 'Rol no válido.');
  if (params.id === admin.id && role !== 'admin') throw new HttpError(400, 'No podés quitarte el rol de admin a vos mismo.');
  const row = await one(`update "user" set role=$2, "updatedAt"=now() where id=$1 returning id`, [params.id, role]);
  if (!row) throw new HttpError(404, 'No encontramos ese usuario.');
  return json(row);
});

route('GET', '/admin/mensajes', async ({ request }) => {
  await requireAdmin(request);
  return json(
    await query(`select id, nombre, email, telefono, asunto, mensaje, leido, created_at from mensajes order by created_at desc limit 300`),
  );
});

route('PATCH', '/admin/mensajes/:id', async ({ request, params }) => {
  await requireAdmin(request);
  const body = await readJson(request);
  const row = await one(`update mensajes set leido=$2 where id=$1 returning id`, [int(params.id, 'Mensaje'), body.leido !== false]);
  if (!row) throw new HttpError(404, 'No encontramos ese mensaje.');
  return json(row);
});

route('DELETE', '/admin/mensajes/:id', async ({ request, params }) => {
  await requireAdmin(request);
  const row = await one(`delete from mensajes where id=$1 returning id`, [int(params.id, 'Mensaje')]);
  if (!row) throw new HttpError(404, 'No encontramos ese mensaje.');
  return json({ ok: true });
});

export const _internal = { addDays };
