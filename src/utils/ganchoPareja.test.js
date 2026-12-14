import { datosPareja, textoDato } from './ganchoPareja';

const locale = (l) => JSON.parse(require('fs').readFileSync(require('path').join(__dirname, `../../public/locales/${l}/translation.json`), 'utf8')).resumen_pareja;
const tDe = (l) => (k, v = {}) => locale(l)[k.split('.')[1]].replace(/{{(\w+)}}/g, (_, x) => v[x]);

const msg = (dia, hhmm, autor) => ({ fecha: new Date(`${dia}T${hhmm}:00`), dia, autor, tipo: 'text', texto: 'hola' });

// 10 días: Lucía abre cada día y escribe 2 de cada 3 mensajes; Marcos contesta en 5 min, Lucía en 1 min.
function pareja() {
  const ms = [];
  for (let d = 1; d <= 10; d++) {
    const dia = `2025-03-${String(d).padStart(2, '0')}`;
    ms.push(msg(dia, '10:00', 'Lucía'), msg(dia, '10:05', 'Marcos'), msg(dia, '10:06', 'Lucía'));
  }
  return ms;
}

const frases = (ms, l = 'es') => datosPareja(ms).map((d) => { const x = textoDato(d, tDe(l), l); return `${x.antes}${x.valor}${x.despues}`; });

test('quién escribe más, quién empieza y cuánto tarda cada uno', () => {
  expect(frases(pareja())).toEqual([
    'Lucía escribe el 67 % de los mensajes',
    'Lucía empieza el 100 % de las conversaciones',
    'Lucía contesta en 1 min',
    'Marcos contesta en 5 min',
  ]);
});

test('si empieza más la otra persona, se nombra', () => {
  const ms = [];
  for (let d = 1; d <= 10; d++) {
    const dia = `2025-03-${String(d).padStart(2, '0')}`;
    ms.push(msg(dia, '10:00', 'Marcos'), msg(dia, '10:01', 'Lucía'), msg(dia, '10:02', 'Lucía'), msg(dia, '10:05', 'Marcos'), msg(dia, '10:06', 'Lucía'));
  }
  expect(frases(ms).slice(0, 2)).toEqual(['Lucía escribe el 60 % de los mensajes', 'Marcos empieza el 100 % de las conversaciones']);
});

test('grupos y chats cortos: nada', () => {
  const grupo = pareja().concat(pareja().map((m) => ({ ...m, autor: 'Eva' })));
  expect(datosPareja(grupo)).toBeNull();
  expect(datosPareja(pareja().slice(0, 10))).toBeNull();
});

test('los datos salen en los seis idiomas', () => {
  expect(frases(pareja(), 'en')).toEqual(['Lucía writes 67% of the messages', 'Lucía starts 100% of the conversations', 'Lucía replies in 1 min', 'Marcos replies in 5 min']);
  ['es', 'en', 'fr', 'de', 'it', 'pt'].forEach((l) => frases(pareja(), l).forEach((f) => { expect(f).not.toMatch(/undefined|{{|\u0000/); }));
  expect(textoDato({ clave: 'contesta', nombre: 'Eva', min: 0.4 }, tDe('de'), 'de').valor).toBe('unter 1 Min.');
  expect(textoDato({ clave: 'contesta', nombre: 'Eva', min: 90 }, tDe('es'), 'es').valor).toBe('1,5 h');
});
