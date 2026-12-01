// El bloque de pago (análisis IA) va justo después de los perfiles: lo gratis nuevo («momentos») va detrás.
// Con «momentos» delante, el bloque de pago entraba en pantalla al 83 % en vez de al 96 % (Analytics, nov-2026).
import fs from 'fs';
import path from 'path';
import { SECCIONES } from './ResultadosIndice';

const app = fs.readFileSync(path.join(__dirname, 'App.js'), 'utf8');
const pos = (s) => app.indexOf(`data-ri="${s}"`);

test('en la página, el análisis IA va tras los perfiles y antes de «momentos»', () => {
  expect(pos('perfiles')).toBeGreaterThan(-1);
  expect(pos('psicologico')).toBeGreaterThan(pos('perfiles'));
  expect(pos('momentos')).toBeGreaterThan(pos('psicologico'));
  expect(pos('libro')).toBeGreaterThan(pos('momentos'));
});

test('en resultados solo se anuncia el cuadro, no la tarjeta del libro', () => {
  expect(app).not.toContain('<LibroCard');
  expect(app).toContain('<CuadroCard');
});

test('el índice de secciones ya no tiene «Libro»', () => {
  expect(SECCIONES).not.toContain('libro');
});

test('el índice de secciones sigue el mismo orden', () => {
  expect(SECCIONES.indexOf('psicologico')).toBe(SECCIONES.indexOf('perfiles') + 1);
  expect(SECCIONES.indexOf('momentos')).toBe(SECCIONES.indexOf('psicologico') + 1);
});
