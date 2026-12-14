// Datos de pareja para el resumen general: quién escribe más, quién empieza y cuánto tarda cada uno en contestar.
// Datos reales y gratis del chat. Solo castellano.
import { equilibrio } from './analisisExtra';

const duracion = (min) => (min < 1 ? 'menos de 1 min' : min < 60 ? `${Math.round(min)} min` : `${(min / 60).toFixed(1).replace('.', ',')} h`);

/** Datos de la pareja ({ antes, valor, despues }), o null si el chat no es de exactamente dos personas o es muy corto. */
export function datosPareja(mensajes) {
  const validos = mensajes.filter((m) => m.autor && m.tipo !== 'system' && m.fecha);
  if (validos.length < 20) return null;
  const eq = equilibrio(validos);
  if (eq.length !== 2) return null;
  const [a, b] = eq; // a es quien más escribe
  const inicia = a.pctInicia >= b.pctInicia ? a : b;
  const datos = [
    { antes: `${a.nombre} escribe el`, valor: `${a.pctMensajes} %`, despues: 'de los mensajes' },
    { antes: `${inicia.nombre} empieza el`, valor: `${inicia.pctInicia} %`, despues: 'de las conversaciones' },
  ];
  if (a.respuestaMin != null && b.respuestaMin != null) {
    const orden = a.respuestaMin <= b.respuestaMin ? [a, b] : [b, a]; // primero quien contesta antes
    orden.forEach((x) => datos.push({ antes: `${x.nombre} contesta en`, valor: duracion(x.respuestaMin), despues: '' }));
  }
  return datos;
}
