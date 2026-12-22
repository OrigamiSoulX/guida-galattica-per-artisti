// Il distributore «C+bo»: dove le monete servono a qualcosa. Niente di quello che vende dà un vantaggio:
// sono piccole cose, e nessuna parte di studio dell'app sta dietro a un prezzo.
import { spendi } from './monete.js';

export const SCAFFALE = [
  { id: 'lattina', nome: 'Lattina «Niente panico»', costo: 1, testo: 'Un minuto di respiro guidato. Dentro non c\u2019è niente: è quello il punto.' },
  { id: 'biscotto', nome: 'Biscotto per Briciola', costo: 3, testo: 'Briciola fa festa. Non serve a niente, ed è per questo che vale.' },
  { id: 'cartolina', nome: 'Cartolina a sorpresa', costo: 5, testo: 'Un\u2019opera del mazzo di Zio Tris per il tuo album. Non escono doppioni.' },
];

// Compra una cosa. album = id delle cartoline che hai già · opere = id di tutte le opere · dog = 'siede' | 'dorme' | 'fuori'
// Restituisce { ok, cosa, cartolina } oppure { ok: false, errore }. Se non si può, le monete restano dove sono.
export function compra(borsa, id, { album = [], opere = [], dog = 'siede', rnd = Math.random, adesso = Date.now() } = {}) {
  const cosa = SCAFFALE.find((c) => c.id === id);
  if (!cosa) return { ok: false, errore: 'Questo il distributore non ce l\u2019ha.' };
  if (borsa.monete < cosa.costo) return { ok: false, errore: `Ti mancano ${cosa.costo - borsa.monete} monete.` };
  let cartolina = null;
  if (id === 'cartolina') {
    const mancano = opere.filter((o) => !album.includes(o));
    if (!mancano.length) return { ok: false, errore: 'L\u2019album è completo: le hai tutte.' };
    cartolina = mancano[Math.min(mancano.length - 1, Math.floor(rnd() * mancano.length))];
  }
  if (id === 'biscotto' && dog === 'fuori') return { ok: false, errore: 'Briciola è fuori a nuotare. Riprova quando torna.' };
  spendi(borsa, cosa.costo, cosa.nome, adesso);
  return { ok: true, cosa, cartolina };
}

// Il respiro della lattina: quattro giri da 14 secondi (dentro 4, fermo 4, fuori 6).
export const RESPIRO = [['Inspira', 4], ['Tieni', 4], ['Espira piano', 6]];
export const GIRI = 4;
