/**
 * Fotos de Unsplash (licencia libre de Unsplash), servidas por su CDN con el tamaño justo.
 * https://unsplash.com/license
 */
export const unsplash = (id: string, w = 1200, h?: number) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&q=75&w=${w}${h ? `&h=${h}` : ''}`;

export const PHOTOS = {
  heroAbrazo: 'photo-1765382119933-77efd0ee2921', // gato blanco y golden en una escalera
  heroConsulta: 'photo-1770836037793-95bdbf190f71', // veterinaria revisando un salchicha
  heroJuego: 'photo-1548199973-03cce0bbc87b', // dos perros corriendo
  cuidado: 'photo-1654895716780-b4664497420d', // persona abrazando a su perro
  quirofano: 'photo-1551076805-e1869033e561',
  dientes: 'photo-1553688738-a278b9f063e0',
  gatoYPerro: 'photo-1602979677071-1781b7f40023',
  cachorro: 'photo-1537151608828-ea2b11777ee8',
  gato: 'photo-1592194996308-7b43878e84a6',
} as const;
