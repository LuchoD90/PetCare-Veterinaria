// SOLO rama preview/panel-demo: datos de ejemplo para capturas del README.
import { addDays, nowInBuenosAires, slotsForDate } from '../../shared/schedule';

const hoy = nowInBuenosAires().date;
const servicios = ['Clínica y cirugía', 'Vacunación', 'Baño y peluquería', 'Radiología y ecografía'];
const mascotas = [
  ['Luna', 'Perro', 'Ana Gómez'],
  ['Milo', 'Gato', 'Bruno Díaz'],
  ['Toby', 'Perro', 'Carla Ruiz'],
  ['Nina', 'Gato', 'Diego Pérez'],
  ['Rocco', 'Perro', 'Elena Sosa'],
  ['Kiwi', 'Ave', 'Facundo Ríos'],
];

function turno(i: number, fecha: string, hora: string, estado: string) {
  const [mascota, especie, cliente] = mascotas[i % mascotas.length];
  return { id: i + 1, fecha, hora, estado, notas: null, servicio: servicios[i % servicios.length], servicio_slug: 'x', duracion_min: 30, precio: 18000, mascota_id: i, mascota, especie, cliente, email: 'cliente@ejemplo.com', phone: null };
}

const porDia = Array.from({ length: 27 }, (_, i) => {
  const fecha = addDays(hoy, i - 13);
  const n = slotsForDate(fecha).length ? [6, 9, 7, 11, 8, 5, 10, 12, 7, 9][i % 10] : 0;
  return { fecha, turnos: i > 13 ? Math.round(n * 0.6) : n, cancelados: n ? i % 4 === 0 ? 1 : 0 : 0 };
});

export const DEMO: Record<string, unknown> = {
  '/admin/resumen': {
    hoy,
    kpis: { turnos_hoy: 9, turnos_semana: 38, por_confirmar: 6, clientes: 124, mascotas: 171, mensajes_nuevos: 3, stock_bajo: 2, facturado_mes: 1284000 },
    porDia,
    porServicio: [
      { nombre: 'Clínica y cirugía', turnos: 64 },
      { nombre: 'Vacunación', turnos: 48 },
      { nombre: 'Baño y peluquería', turnos: 41 },
      { nombre: 'Radiología y ecografía', turnos: 17 },
    ],
    porEspecie: [
      { especie: 'Perro', cantidad: 98 },
      { especie: 'Gato', cantidad: 57 },
      { especie: 'Conejo', cantidad: 8 },
      { especie: 'Ave', cantidad: 5 },
      { especie: 'Otro', cantidad: 3 },
    ],
    proximos: ['09:30', '10:00', '11:30', '12:00', '16:00'].map((h, i) => turno(i, i < 3 ? hoy : addDays(hoy, 1), h, i % 2 ? 'confirmado' : 'programado')),
  },
  '/mascotas': [
    { id: 1, nombre: 'Luna', especie: 'Perro', raza: 'Golden retriever', nacimiento: '2022-03-10', notas: null },
    { id: 2, nombre: 'Milo', especie: 'Gato', raza: 'Europeo', nacimiento: '2023-08-01', notas: null },
  ],
};
