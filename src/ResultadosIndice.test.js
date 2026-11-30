import React from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react-dom/test-utils';
import ResultadosIndice from './ResultadosIndice';

jest.mock('react-i18next', () => ({ useTranslation: () => ({ t: (k) => ({ 'app.upload.done_another': 'Subir otro chat' }[k] || k) }) }));

async function pintar(props) {
  document.body.innerHTML = '<div data-ri="resumen"></div><div data-ri="perfiles"></div><div id="raiz"></div>';
  await act(async () => { createRoot(document.getElementById('raiz')).render(<ResultadosIndice {...props} />); });
  return document.querySelector('nav.ri');
}

test('el menú de secciones solo lleva secciones: «Subir otro chat» no está arriba (apartaba del bloque de pago)', async () => {
  const nav = await pintar({ onSubirOtro: jest.fn() });
  expect([...nav.querySelectorAll('button')].map((b) => b.textContent)).toEqual(['results_nav.resumen', 'results_nav.perfiles']);
});

test('«Comparativa» sale al final del menú solo si la sección tiene contenido', async () => {
  document.body.innerHTML = '<div data-ri="resumen"></div><div data-ri="graficos"></div><div data-ri="comparativa"></div><div id="raiz"></div>';
  await act(async () => { createRoot(document.getElementById('raiz')).render(<ResultadosIndice />); });
  expect(document.querySelector('nav.ri').textContent).not.toContain('comparativa');
  document.querySelector('[data-ri="comparativa"]').innerHTML = '<div class="ax cmp">…</div>';
  await act(async () => { window.dispatchEvent(new Event('scroll')); });
  expect([...document.querySelectorAll('nav.ri button')].map((b) => b.textContent)).toEqual(['results_nav.resumen', 'results_nav.graficos', 'results_nav.comparativa']);
});
