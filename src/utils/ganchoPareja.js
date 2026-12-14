// Datos de pareja para el resumen general: quién escribe más, quién empieza y cuánto tarda cada uno en contestar.
// Datos reales y gratis del chat; los textos salen de las traducciones (resumen_pareja).
import { equilibrio } from './analisisExtra';

/** Datos de la pareja ({ clave, nombre, pct | min }), o null si el chat no es de exactamente dos personas o es muy corto. */
export function datosPareja(mensajes) {
  const validos = mensajes.filter((m) => m.autor && m.tipo !== 'system' && m.fecha);
  if (validos.length < 20) return null;
  const eq = equilibrio(validos);
  if (eq.length !== 2) return null;
  const [a, b] = eq; // a es quien más escribe
  const inicia = a.pctInicia >= b.pctInicia ? a : b;
  const datos = [
    { clave: 'escribe', nombre: a.nombre, pct: a.pctMensajes },
    { clave: 'empieza', nombre: inicia.nombre, pct: inicia.pctInicia },
  ];
  if (a.respuestaMin != null && b.respuestaMin != null) {
    const orden = a.respuestaMin <= b.respuestaMin ? [a, b] : [b, a]; // primero quien contesta antes
    orden.forEach((x) => datos.push({ clave: 'contesta', nombre: x.nombre, min: x.respuestaMin }));
  }
  return datos;
}

/** Texto del dato en el idioma de t, partido en lo que va antes y después del valor (que se pinta en negrita). */
export function textoDato(d, t, idioma) {
  const valor = d.pct != null ? t('resumen_pareja.pct', { n: d.pct })
    : d.min < 1 ? t('resumen_pareja.menos_1min')
    : d.min < 60 ? t('resumen_pareja.min', { n: Math.round(d.min) })
    : t('resumen_pareja.h', { n: (d.min / 60).toLocaleString(idioma, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) });
  const [antes, despues = ''] = t(`resumen_pareja.${d.clave}`, { nombre: d.nombre, valor: '\u0000' }).split('\u0000');
  return { antes, valor, despues };
}
