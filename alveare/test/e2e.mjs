// Prova dell'app intera in un browser vero, con un nodo e due persone.
//   node test/e2e.mjs            (serve Playwright con Chromium)
//   SHOTS=/percorso node test/e2e.mjs   salva anche le schermate
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

import { OPERE } from '../opere.js';
import { inOrdine } from '../tempo.js';
import { VOCI } from '../guida.js';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const here = path.dirname(fileURLToPath(import.meta.url));
const SHOTS = process.env.SHOTS || '';
const PORT = 8791;
const LLM_PORT = 8792;
const KEY = 'codice-di-prova';
const DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'alveare-test-'));
const BASE = `http://localhost:${PORT}`;
const results = [];
const step = async (name, fn) => {
  try {
    await fn();
    results.push(['ok', name]);
    console.log(`ok   ${name}`);
  } catch (e) {
    results.push(['FAIL', name]);
    console.log(`FAIL ${name}\n     ${String(e.message).split('\n')[0]}`);
  }
};

// ---- finto modello sul "PC di casa" ------------------------------------
const llmCalls = [];
const fakeLlm = http.createServer((req, res) => {
  let body = '';
  req.on('data', (c) => (body += c));
  req.on('end', () => {
    llmCalls.push(JSON.parse(body));
    res.writeHead(200, { 'Content-Type': 'text/event-stream' });
    for (const piece of ['Certo! ', 'Boccioni dipinse ', 'La città che sale ', '[1].']) {
      res.write(`data: ${JSON.stringify({ choices: [{ delta: { content: piece } }] })}\n\n`);
    }
    res.end('data: [DONE]\n\n');
  });
});

let node;
function startNode() {
  return new Promise((resolve, reject) => {
    node = spawn(process.execPath, [path.join(here, '..', 'node', 'server.mjs')], {
      env: { ...process.env, PORT: String(PORT), HOST: '127.0.0.1', DATA_DIR: DATA, HIVE_KEY: KEY, LLM_URL: `http://127.0.0.1:${LLM_PORT}/v1`, LLM_MODEL: 'modello-finto' },
      stdio: ['ignore', 'pipe', 'inherit'],
    });
    node.stdout.on('data', (d) => String(d).includes('nodo acceso') && resolve());
    node.on('error', reject);
  });
}
const stopNode = () => new Promise((r) => (node.once('exit', r), node.kill()));

const api = (p, opts = {}) => fetch(BASE + p, { ...opts, headers: { 'X-Hive-Key': KEY, ...(opts.headers || {}) } });

// L'interfaccia è la scena: si torna al bar e si toccano gli oggetti.
async function toBar(page) {
  if (await page.evaluate(() => document.querySelector('.app').classList.contains('at-den'))) {
    await page.click('#den-close');
    await page.waitForTimeout(700);
  }
  if (await page.evaluate(() => document.querySelector('.app').classList.contains('talking'))) {
    await page.click('#talk-close');
    await page.waitForTimeout(700);
  }
  if ((await page.getAttribute('#face', 'data-side')) !== 'a') await turn(page, 'a');
}
async function turn(page, to) {
  await page.click(to === 'b' ? '.spot-turn' : '.spot-back');
  await page.waitForFunction((t) => document.getElementById('face').dataset.side === t && !document.getElementById('face').classList.contains('turning'), to);
}
const coins = (page) => page.evaluate(() => Number(document.getElementById('coins').textContent));
// La risposta giusta della carta sul tavolo: la scheda dell'opera dice tutto.
async function rightChoice(page) {
  const title = await page.textContent('#card-title');
  const o = OPERE.find((x) => x.titolo === title);
  const good = new Set([o.titolo, o.autore, o.movimento, o.museo, `${o.secolo} secolo`]);
  const all = await page.locator('.choice').allTextContents();
  const right = all.filter((t) => good.has(t));
  assert.equal(right.length, 1, `una sola risposta giusta tra ${all.join(' | ')}`);
  return { right: right[0], wrong: all.find((t) => !good.has(t)), all };
}
async function playHand(page, sbaglia = -1) {
  await page.click('#deck');
  for (let i = 0; i < 5; i++) {
    await page.waitForSelector('#card:not([hidden]):not(.flipped)');
    const c = await rightChoice(page);
    assert.equal(c.all.length, 4);
    await page.getByRole('button', { name: i === sbaglia ? c.wrong : c.right, exact: true }).click();
    await page.waitForSelector('#card.flipped');
    assert.equal(await page.locator('.choice.ok').count(), 1);
    assert.equal(await page.locator('.choice.no').count(), i === sbaglia ? 1 : 0);
    await page.click('#card-next');
  }
  await page.waitForSelector('#deck:not([hidden])');
}
const openYou = async (page) => (await toBar(page), page.click('.spot-panel'));
const openSources = async (page) => (await toBar(page), page.click('.spot-books'));

async function person(browser, nick, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: SHOTS ? 2 : 1, ...opts });
  const page = await ctx.newPage();
  const problems = [];
  page.on('pageerror', (e) => problems.push(`errore: ${e.message}`));
  page.on('console', (m) => m.type() === 'error' && !/401|Failed to load resource/.test(m.text()) && problems.push(`console: ${m.text()}`));
  await page.goto(BASE + '/');
  await page.waitForFunction(() => document.getElementById('status').textContent.length > 0);
  await openYou(page);
  await page.fill('#nick', nick);
  await page.dispatchEvent('#nick', 'change');
  await page.fill('#node-key', KEY);
  await page.click('#node-save');
  await page.waitForFunction(() => /Collegato/.test(document.getElementById('node-msg').textContent));
  await page.click('#sheet-you [data-close]');
  return { ctx, page, problems };
}

async function setEngine(page, value) {
  await openYou(page);
  await page.check(`input[name="engine"][value="${value}"]`);
  await page.click('#sheet-you [data-close]');
}

async function addSource(page, { title, text, origin = '', share = false }) {
  await openSources(page);
  await page.fill('#src-title', title);
  await page.fill('#src-text', text);
  await page.fill('#src-origin', origin);
  if (share) await page.check('#src-share');
  await page.click('#add-source button[type="submit"]');
  await page.waitForFunction((want) => new RegExp(want).test(document.getElementById('src-msg').textContent), share ? 'Condivisa|Non condivisa|Inviata' : 'Aggiunta');
  const msg = await page.textContent('#src-msg');
  await page.click('#sheet-sources [data-close]');
  return msg;
}

async function ask(page, question) {
  const before = await page.locator('.turn').count();
  if (!(await page.evaluate(() => document.querySelector('.app').classList.contains('talking')))) {
    await page.click('.spot-barista'); // ci si siede al banco
    await page.waitForTimeout(700);
  }
  await page.fill('#q', question);
  await page.press('#q', 'Enter');
  await page.waitForFunction((n) => document.querySelectorAll('.turn').length > n && !document.getElementById('send').disabled, before);
  const turn = page.locator('.turn').last();
  return { text: await turn.locator('.a').textContent(), cites: await turn.locator('.cite').allTextContents(), refs: await turn.locator('.ref').count(), tag: (await turn.locator('.tag').count()) ? await turn.locator('.tag').textContent() : '' };
}

const shot = async (page, name) => {
  if (!SHOTS) return;
  await page.waitForTimeout(1200); // aspetta la fine delle animazioni
  await page.screenshot({ path: path.join(SHOTS, `${name}.png`) });
};

// ---- prove -------------------------------------------------------------
await new Promise((r) => fakeLlm.listen(LLM_PORT, '127.0.0.1', r));
await startNode();
const browser = await chromium.launch();
let ada, bruno;

await step('il nodo protegge i file e chiede il codice invito', async () => {
  assert.equal((await fetch(BASE + '/node/server.mjs')).status, 404);
  assert.equal((await fetch(BASE + '/node/data/chain.jsonl')).status, 404);
  assert.equal((await fetch(BASE + '/..%2f..%2fREADME.md')).status, 404);
  assert.equal((await fetch(BASE + '/.git/config')).status, 404);
  assert.equal((await fetch(BASE + '/api/chain')).status, 401);
  assert.equal((await fetch(BASE + '/api/chain', { headers: { 'X-Hive-Key': 'sbagliato' } })).status, 401);
  const home = await fetch(BASE + '/');
  assert.match(home.headers.get('content-security-policy'), /script-src 'self'/);
  assert.equal(home.headers.get('x-frame-options'), 'DENY');
  const info = await (await fetch(BASE + '/api/info')).json();
  assert.equal(info.locked, true);
});

await step('il nodo rifiuta contributi senza firma valida o troppo grandi', async () => {
  const bad = { author: 'AAAA', nick: 'x', title: 't', text: 'x', source: '', createdAt: 1, salt: 'a'.repeat(22), sig: 'AAAA' };
  assert.equal((await api('/api/cells', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(bad) })).status, 400);
  const big = await api('/api/cells', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: 'x'.repeat(300000) }) }).catch(() => ({ status: 413 }));
  assert.equal(big.status, 413);
  assert.equal((await (await api('/api/chain')).json()).head.n, 0);
});

await step('Ada: fonte privata e risposta con riferimento, senza modello', async () => {
  ada = await person(browser, 'ada');
  await setEngine(ada.page, 'none');
  await shot(ada.page, '1-vuoto');
  const msg = await addSource(ada.page, {
    title: 'Appunti sul Futurismo',
    text: 'Il Futurismo nasce nel 1909 con il manifesto di Marinetti.\n\nUmberto Boccioni dipinse La città che sale nel 1910. Il dinamismo plastico è il centro della sua ricerca.',
    origin: 'Lezione di storia dell\u2019arte',
  });
  assert.match(msg, /Resta solo su questo dispositivo/);
  const a = await ask(ada.page, 'chi dipinse la città che sale?');
  assert.match(a.text, /Boccioni/);
  assert.equal(a.refs, 1);
  assert.match(a.cites[0], /Appunti sul Futurismo/);
  assert.match(a.cites[0], /tua/);
  assert.equal((await (await api('/api/chain')).json()).head.n, 0, 'una fonte privata non deve arrivare al nodo');
  await shot(ada.page, '2-risposta');
});

await step('Ada condivide una fonte: finisce nella catena, firmata', async () => {
  const msg = await addSource(ada.page, { title: 'Scheda Barocco', text: 'Caravaggio usa il chiaroscuro e una luce radente che taglia la scena.', origin: 'Scheda scritta da me', share: true });
  assert.match(msg, /Condivisa/);
  const chain = await (await api('/api/chain')).json();
  assert.equal(chain.head.n, 1);
  const cell = Object.values(chain.cells)[0];
  assert.equal(cell.nick, 'ada');
  assert.equal(cell.title, 'Scheda Barocco');
  await ada.page.waitForFunction(() => /blocco 1/.test(document.getElementById('status').textContent));
});

await step('Bruno riceve la fonte di Ada e la trova nelle risposte', async () => {
  bruno = await person(browser, 'bruno', { colorScheme: 'dark' });
  await setEngine(bruno.page, 'none');
  await bruno.page.waitForFunction(() => /blocco 1/.test(document.getElementById('status').textContent));
  const a = await ask(bruno.page, 'come usa la luce Caravaggio?');
  assert.match(a.text, /chiaroscuro/);
  assert.match(a.cites[0], /alveare · ada/);
  const none = await ask(bruno.page, 'chi dipinse la città che sale?');
  assert.match(none.text, /Non lo trovo/, 'la fonte privata di Ada non deve essere visibile a Bruno');
});

await step('quando Bruno attinge da una fonte di Ada, Ada riceve monete; il nodo tiene solo un numero', async () => {
  const id = (await (await api('/api/chain')).json()).blocks[0].id;
  const uses = async () => (await (await api('/api/uses', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ids: [id] }) })).json()).counts[id] || 0;
  for (let i = 0; i < 40 && (await uses()) < 1; i++) await new Promise((r) => setTimeout(r, 100));
  assert.equal(await uses(), 1);
  await ask(bruno.page, 'come usa la luce Caravaggio?');
  await new Promise((r) => setTimeout(r, 400));
  assert.equal(await uses(), 1, 'la stessa persona nello stesso giorno conta una volta');
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(DATA, 'uses.json'), 'utf8')), { [id]: 1 }, 'sul disco resta solo il numero');
  const forged = await api('/api/use', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, reader: 'AAAA', day: new Date().toISOString().slice(0, 10), sig: 'AAAA' }) });
  assert.equal(forged.status, 400);
  const prima = await coins(ada.page);
  await ada.page.reload();
  await ada.page.waitForFunction((n) => Number(document.getElementById('coins').textContent) === n + 3, prima);
  await ada.page.reload();
  await ada.page.waitForFunction(() => /blocco 1/.test(document.getElementById('status').textContent));
  await ada.page.waitForTimeout(400);
  assert.equal(await coins(ada.page), prima + 3, 'le stesse volte non pagano due volte');
});

await step('contenuto ostile condiviso: resta testo, non esegue nulla', async () => {
  await addSource(ada.page, { title: '<img src=x onerror="window.__xss=1">', text: '<script>window.__xss=2</script> Il Rococò preferisce linee curve e colori chiari.', share: true });
  await bruno.page.reload();
  await bruno.page.waitForFunction(() => /blocco 2/.test(document.getElementById('status').textContent));
  const a = await ask(bruno.page, 'cosa preferisce il Rococò?');
  assert.match(a.text, /linee curve/);
  await openSources(bruno.page);
  assert.ok((await bruno.page.locator('#source-list .title').allTextContents()).some((t) => t.includes('<img src=x')));
  await bruno.page.click('#sheet-sources [data-close]');
  assert.equal(await bruno.page.evaluate(() => window.__xss), undefined);
  assert.equal(await bruno.page.locator('#thread img, #source-list img, #thread script').count(), 0);
});

await step('risposta dal modello del PC: asciutta, con riferimento, senza i messaggi privati', async () => {
  await setEngine(bruno.page, 'auto');
  await bruno.page.waitForFunction(() => /PC di casa · modello-finto/.test(document.getElementById('status').textContent));
  for (const m of ['raga cmq boh', 'daje ok', 'tipo spiegami']) await ask(bruno.page, m);
  llmCalls.length = 0;
  const a = await ask(bruno.page, 'come usa la luce Caravaggio?');
  assert.equal(a.text, 'Boccioni dipinse La città che sale 1.', 'la formula di apertura va tolta e il riferimento diventa un bottone');
  assert.equal(a.refs, 1);
  const sent = llmCalls.at(-1);
  assert.match(sent.messages[0].content, /niente premesse/);
  assert.match(sent.messages[0].content, /Registro informale/);
  assert.match(sent.messages[0].content, /cmq/);
  assert.doesNotMatch(sent.messages[0].content, /Esempi di come scrive/);
  assert.match(sent.messages[1].content, /FONTI\n\[1\] Scheda Barocco \(alveare · ada\)/);
  await shot(bruno.page, '3-pc-scuro');
});

await step('la faccia reagisce: ascolto, cura, e si può fermare', async () => {
  const p = bruno.page;
  await p.fill('#q', 'quando');
  assert.equal(await p.getAttribute('#face', 'data-state'), 'listen');
  await p.fill('#q', 'ho l\u2019esame domani e sono in ansia');
  assert.equal(await p.getAttribute('#face', 'data-state'), 'care');
  await shot(p, '4-cura');
  await p.fill('#q', '');
  assert.equal(await p.getAttribute('#face', 'data-state'), 'idle');
  await openYou(p);
  await p.check('#still');
  assert.ok(await p.evaluate(() => document.getElementById('face').classList.contains('still')));
  await shot(p, '5-tu');
  await p.click('#sheet-you [data-close]');
});

await step('gli oggetti del bar aprono le funzioni: cronologia, archivio da scaricare', async () => {
  const p = bruno.page;
  await ask(p, 'come usa la luce Caravaggio?');
  assert.ok(await p.evaluate(() => document.querySelector('.app').classList.contains('talking')), 'dopo una domanda si è al banco');
  // il barista al banco è uno sprite: se ne vede uno solo, quello dello stato attuale
  await p.waitForTimeout(600);
  const visibili = await p.evaluate(() => [...document.querySelectorAll('.pov-pose')].filter((i) => getComputedStyle(i).opacity > 0.5).map((i) => i.dataset.pose));
  assert.equal(visibili.length, 1);
  assert.ok(await p.evaluate(() => [...document.querySelectorAll('.pov-pose')].every((i) => i.complete && i.naturalWidth === 768)));
  await shot(p, '10-al-banco');
  await toBar(p);
  const labelled = await p.evaluate(() =>
    [...document.querySelectorAll('.stage button')].filter((b) => !b.classList.contains('spot') && b.textContent.trim()).length +
    [...document.querySelectorAll('.app > :not(.stage):not(.room):not(.den):not(.hud)')].length
  );
  assert.equal(labelled, 0, 'nel bar ci sono solo la scena e i suoi oggetti');
  await p.mouse.click(8, 8); // un tocco sul vuoto fa brillare gli oggetti
  assert.ok(await p.evaluate(() => document.getElementById('face').classList.contains('hints')));
  await shot(p, '8-oggetti');
  await p.click('.spot-board');
  await p.waitForSelector('#sheet-history[open]');
  assert.ok((await p.locator('#history-list .title').allTextContents()).some((t) => t.includes('Caravaggio')));
  await p.click('#sheet-history [data-close]');
  // la Guida sul banco: spiega a cosa servono gli oggetti
  await p.click('.spot-guide');
  await p.waitForSelector('#sheet-guide[open]');
  assert.equal(await p.locator('.entry').count(), VOCI.length);
  await p.getByRole('button', { name: 'Prof. Latta' }).click();
  assert.match(await p.textContent('#guide-text'), /linea del tempo/);
  await shot(p, '7-guida');
  await p.click('#sheet-guide [data-close]');
  // la cassa: quante monete hai, come si guadagnano, e l'archivio da scaricare
  await p.click('.spot-till');
  await p.waitForSelector('#sheet-till[open]');
  assert.equal(Number(await p.textContent('#till-coins')), await coins(p));
  assert.ok((await p.locator('#till-rules li').count()) >= 10);
  assert.ok((await p.locator('#till-log li .title').allTextContents()).some((t) => /domanda al barista/.test(t)));
  await shot(p, '9-cassa');
  const [file] = await Promise.all([p.waitForEvent('download'), p.click('#till-download')]);
  assert.equal(file.suggestedFilename(), 'alveare-archivio.json');
  await p.click('#sheet-till [data-close]');
});

await step('la sala gira a 360 gradi: dal banco ai tavoli di fronte, e di nuovo il banco', async () => {
  const p = bruno.page;
  await toBar(p);
  const pezzi = await p.evaluate(() => [...document.querySelectorAll('.ly img')].map((i) => i.complete && i.naturalWidth > 0));
  assert.ok(pezzi.length >= 90 && pezzi.every(Boolean), 'tutti i pezzi sono caricati');
  // un solo barista visibile nella stanza (le pose si danno il cambio in dissolvenza: si aspetta che finisca)
  await p.waitForFunction(() => { const v = [...document.querySelectorAll('.posa')].map((i) => Number(getComputedStyle(i).opacity)); return v.filter((o) => o === 1).length === 1 && v.filter((o) => o === 0).length === v.length - 1; });
  // si trascina di lato, e il trascinamento non apre niente
  const fermo = (l) => p.waitForFunction((t) => document.getElementById('face').dataset.side === t && !document.getElementById('face').classList.contains('turning'), l);
  const trascina = async (dx, meta) => {
    const x = dx < 0 ? 330 : 60;
    await p.mouse.move(x, 560);
    await p.mouse.down();
    await p.mouse.move(x + dx, 566, { steps: 10 });
    if (meta) await meta();
    await p.mouse.up();
  };
  for (const [l, zona, altra] of [['d', 'den', 'barista'], ['b', 'den', 'dolphin'], ['c', 'barista', 'den'], ['a', 'barista', 'books']]) {
    await trascina(-170, async () => {
      assert.ok(await p.evaluate(() => document.getElementById('face').classList.contains('turning')));
      assert.notEqual(await p.evaluate(() => document.querySelector('.s-ampolla').style.transform), '');
      await shot(p, `13-giro-${l}`);
    });
    await fermo(l);
    // girando, ognuno si volta: il barista di schiena dai tavoli, Zio Tris di schiena dal banco
    const visti = await p.evaluate(() => { const c = (s) => getComputedStyle(document.querySelector(s)).display !== 'none'; const f = (s) => [...document.querySelectorAll(`${s} .vista:not(.via) img`)].map((i) => i.src.split('/').pop().replace('.webp', '')); return { faccia: c('.s-barista-idle'), schiena: c('.s-barista-schiena'), tris: f('.s-b-losco'), cassa: f('.s-cassa') }; });
    assert.deepEqual(visti, { d: { faccia: false, schiena: true, tris: ['b-losco-lato'], cassa: ['cassa'] }, b: { faccia: false, schiena: true, tris: ['b-losco'], cassa: ['cassa-schiena'] }, c: { faccia: true, schiena: false, tris: ['b-losco-lato'], cassa: ['cassa-schiena'] }, a: { faccia: true, schiena: false, tris: ['b-losco-schiena'], cassa: ['cassa'] } }[l], `da ${l}`);
    assert.equal(await p.locator(`.spot-${zona}`).isVisible(), true);
    assert.equal(await p.locator(`.spot-${altra}`).isVisible(), true, `da ${l} si tocca anche ${altra}`);
    if (l === 'b') assert.equal(await p.locator('.spot-barista').isVisible(), false, 'quello che non si vede non si tocca');
    await shot(p, `14-lato-${l}`);
  }
  assert.equal(await p.evaluate(() => document.querySelector('.s-ampolla').style.transform), '', 'tornata al suo posto, la stanza è il disegno originale');
  await trascina(170);
  await fermo('c');
  assert.equal(await p.locator('dialog[open]').count(), 0);
  assert.equal(await p.evaluate(() => document.querySelector('.app').className.trim()), 'app');
  await p.waitForTimeout(450); // il tocco subito dopo un trascinamento viene ignorato apposta
  await p.click('.spot-back'); // la freccia al neon riporta al banco
  await fermo('a');
  await p.keyboard.press('ArrowRight');
  await fermo('d');
  // anche di lato gli oggetti funzionano, e lo zoom parte da loro
  await p.waitForTimeout(450);
  await p.locator('.spot-panel').click();
  await p.waitForSelector('#sheet-you[open]');
  assert.equal(await p.evaluate(() => document.getElementById('face').dataset.zoom), 'qui');
  await p.click('#sheet-you [data-close]');
  await p.click('.spot-turn');
  await fermo('b');
});

await step('si tocca la sagoma, non il rettangolo: il personaggio si illumina, il vuoto accanto no', async () => {
  const p = bruno.page;
  await toBar(p);
  const r = await p.evaluate(() => {
    const b = document.querySelector('.spot-barista').getBoundingClientRect();
    const sotto = (fx, fy) => document.elementFromPoint(b.x + b.width * fx, b.y + b.height * fy)?.className || '';
    return { petto: sotto(0.5, 0.6), angolo: sotto(0.03, 0.03) };
  });
  assert.match(r.petto, /spot-barista/);
  assert.doesNotMatch(r.angolo, /spot-barista/);
  const luce = () => p.evaluate(() => getComputedStyle(document.querySelector('.s-barista-idle')).filter);
  assert.equal(await luce(), 'none');
  await p.hover('.spot-barista');
  await p.waitForTimeout(400);
  assert.match(await luce(), /brightness\(1\.\d+\)/);
  await p.mouse.move(4, 4);
  await p.waitForTimeout(400);
  assert.equal(await luce(), 'none');
  assert.equal(await p.locator('.stage svg').count(), 0, 'nessun contorno disegnato');
});

await step('la bisca di Zio Tris: cinque opere da riconoscere, monete solo se le sai', async () => {
  const p = bruno.page;
  await toBar(p);
  await turn(p, 'b');
  const prima = await coins(p);
  await p.click('.spot-den');
  await p.waitForFunction(() => document.querySelector('.app').classList.contains('at-den'));
  assert.match(await p.textContent('#den-say'), /Tris|nipote/);
  await shot(p, '15-bisca');
  // una mano intera, tutta giusta: 5 carte da 2 monete, più 5 per la mano perfetta
  await p.click('#deck');
  await p.waitForSelector('#card:not([hidden])');
  await p.waitForFunction(() => document.getElementById('card-img').naturalWidth > 0);
  assert.match(await p.getAttribute('#card-img', 'src'), /assets\/opere\/Q\d+\.webp/);
  await shot(p, '16-carta');
  const c = await rightChoice(p);
  await p.getByRole('button', { name: c.right, exact: true }).click();
  await p.waitForSelector('#card.flipped');
  await shot(p, '17-girata');
  await p.click('#card-next');
  for (let i = 1; i < 5; i++) {
    await p.waitForSelector('#card:not([hidden]):not(.flipped)');
    await p.getByRole('button', { name: (await rightChoice(p)).right, exact: true }).click();
    await p.waitForSelector('#card.flipped');
    await p.click('#card-next');
  }
  await p.waitForSelector('#deck:not([hidden])');
  assert.match(await p.textContent('#den-say'), /Cinque su cinque/);
  assert.equal(await coins(p), prima + 15);
  // una mano con un errore: niente premio per la mano, e la carta sbagliata non paga
  const dopo = await coins(p);
  await playHand(p, 2);
  assert.match(await p.textContent('#den-say'), /4 su 5/);
  assert.ok((await coins(p)) - dopo <= 8, 'quattro carte al massimo, niente premio');
  await p.click('#den-close');
  await p.waitForFunction(() => !document.querySelector('.app').classList.contains('at-den'));
});

await step('la linea del tempo del Prof. Latta: si costruisce una fila e si conferma col pulsante rosso', async () => {
  const p = bruno.page;
  const prima = await coins(p);
  await p.waitForTimeout(600);
  await p.click('.spot-quiz');
  await p.waitForFunction(() => document.querySelector('.app').classList.contains('at-den'));
  assert.match(await p.textContent('#den-say'), /antica|vecchia/);
  assert.equal(await p.locator('#deck').isVisible(), false, 'qui non ci sono carte');
  const mano = async () => {
    await p.waitForSelector('#tempo-mano .tile');
    const srcs = await p.locator('#tempo-mano .tile img').evaluateAll((l) => l.map((i) => i.getAttribute('src')));
    return srcs.map((s) => OPERE.find((o) => s.includes(`/${o.id}.`)));
  };
  const tocca = (dove, o) => p.locator(`${dove} .tile:has(img[src*="${o.id}."])`).click();
  let opere = await mano();
  assert.equal(opere.length, 5);
  assert.equal(await p.isDisabled('#buzz'), true, 'il pulsante si accende solo a fila completa');
  await shot(p, '18-tempo');
  const giusta = inOrdine(opere);
  await tocca('#tempo-mano', giusta[2]);
  await tocca('#tempo-fila', giusta[2]); // si può cambiare idea
  assert.equal(await p.locator('#tempo-fila .tile').count(), 0);
  for (const o of giusta) await tocca('#tempo-mano', o);
  await shot(p, '18-tempo-fila');
  await p.click('#buzz');
  assert.match(await p.textContent('#den-say'), /perfetta/);
  assert.equal(await p.locator('#tempo-fila .tile.ok').count(), 5);
  assert.equal(await coins(p), prima + 5 + 5);
  await p.click('#buzz'); // lo stesso pulsante dà altre cinque opere
  opere = inOrdine(await mano());
  for (const o of [opere[1], opere[0], opere[2], opere[3], opere[4]]) await tocca('#tempo-mano', o);
  await p.click('#buzz');
  assert.equal(await p.locator('#tempo-fila .tile.no').count(), 2);
  assert.equal(await coins(p), prima + 10 + 3);
  assert.equal(await p.locator('#tempo-mano .tile').count(), 5, 'sotto compare l\u2019ordine vero');
  await tocca('#tempo-mano', opere[0]);
  assert.ok((await p.textContent('#den-say')).includes(opere[0].autore), 'toccando un\u2019opera il robot la spiega');
  await shot(p, '18-tempo-esito');
  await p.click('#den-close');
  await p.waitForFunction(() => !document.querySelector('.app').classList.contains('at-den'));
});

await step('il globo delle idee: il barista dice che non è creativo e dà un metodo, non un\u2019idea', async () => {
  const p = bruno.page;
  const prima = await coins(p);
  const calls = llmCalls.length;
  await p.waitForTimeout(600);
  await p.click('.spot-spark');
  await p.waitForFunction(() => document.querySelector('.app').classList.contains('talking'));
  assert.match(await p.locator('.turn .a').last().textContent(), /non sono creativo/);
  const say = async (t) => {
    const n = await p.locator('.turn').count();
    await p.fill('#q', t);
    await p.press('#q', 'Enter');
    await p.waitForFunction((k) => document.querySelectorAll('.turn').length > k, n);
    return p.locator('.turn .a').last().textContent();
  };
  const metodo = await say('una scultura per il cortile dell\u2019accademia');
  assert.match(metodo, /SCAMPER|vincolo|Binomio|rovescio|getto|sguardo|cappelli/i);
  await shot(p, '19-idee');
  let ultimo = metodo;
  for (let i = 0; i < 8 && !/tirato fuori tu/.test(ultimo); i++) ultimo = await say(`risposta numero ${i}: la faccio di sale`);
  assert.match(ultimo, /tirato fuori tu/);
  assert.match(ultimo, /la faccio di sale/, 'alla fine tornano le parole della persona, non idee del barista');
  assert.equal(await coins(p), prima + 3);
  assert.equal(llmCalls.length, calls, 'il metodo non passa dal modello');
  assert.equal(await p.getAttribute('#q', 'placeholder'), 'Chiedi');
  const onesto = await ask(p, 'ma tu sei creativo?');
  assert.match(onesto.text, /non sono creativo/);
});

await step('Briciola: un tocco e nuota nello spazio, poi torna; con le animazioni ferme resta dentro', async () => {
  const p = bruno.page;
  const stato = () => p.evaluate(() => document.querySelector('.stage').dataset.dog);
  const visibile = (s) => p.evaluate((q) => getComputedStyle(document.querySelector(q)).visibility, s);
  const tocca = () => p.evaluate(() => document.querySelector('.spot-dog').click());
  // animazioni ferme (scelte prima in «Tu»): il tocco lo fa solo sedere o dormire
  assert.equal(await stato(), 'siede');
  await tocca();
  assert.equal(await stato(), 'dorme');
  assert.equal(await visibile('.s-b-cane-dorme'), 'visible');
  await tocca();
  await openYou(p);
  await p.uncheck('#still');
  await p.click('#sheet-you [data-close]');
  assert.equal(await stato(), 'siede');
  await tocca();
  await p.waitForFunction(() => document.querySelector('.stage').dataset.dog === 'fuori', null, { timeout: 4000 });
  assert.equal(await visibile('.swim'), 'visible');
  assert.equal(await visibile('.s-b-cane'), 'hidden'); // è uno solo
  assert.equal(await visibile('.s-b-cane-dorme'), 'hidden');
  assert.equal(await p.evaluate(() => document.querySelector('.spot-dog').disabled), true);
  await p.waitForFunction(() => document.querySelector('.stage').dataset.dog !== 'fuori', null, { timeout: 20000 });
  assert.equal(await visibile('.swim'), 'hidden');
});

await step('il delfino racconta curiosità e, se resti fermo, gli oggetti si illuminano', async () => {
  const p = bruno.page;
  await toBar(p);
  await p.click('.spot-dolphin');
  const first = await p.textContent('#curio-text');
  assert.ok(first.length > 30);
  await shot(p, '11-delfino');
  await p.click('.spot-dolphin');
  assert.notEqual(await p.textContent('#curio-text'), first);
  await p.mouse.click(8, 8);
  assert.equal(await p.locator('#curio').isVisible(), false);
  await p.waitForFunction(() => document.getElementById('face').classList.contains('hints'), null, { timeout: 12000 });
  await shot(p, '12-luci');
});

await step('Ada ritira la fonte: sparisce dal nodo e da Bruno, la catena resta valida', async () => {
  await openSources(ada.page);
  await shot(ada.page, '6-fonti');
  const row = ada.page.locator('#source-list li', { hasText: 'Scheda Barocco' });
  await row.getByRole('button', { name: 'Ritira' }).click();
  await ada.page.waitForFunction(() => /Ritirata/.test(document.getElementById('src-msg').textContent));
  await ada.page.click('#sheet-sources [data-close]');
  const chain = await (await api('/api/chain')).json();
  assert.equal(chain.head.n, 3);
  assert.equal(chain.blocks[2].type, 'del');
  assert.equal(Object.values(chain.cells).some((c) => c.title === 'Scheda Barocco'), false);
  const onDisk = fs.readFileSync(path.join(DATA, 'chain.jsonl'), 'utf8');
  // nella catena restano solo impronte e firme: niente testo, titoli o nomi (le impronte sono esadecimali: «ada» da solo può capitarci per caso)
  assert.doesNotMatch(onDisk, /Barocco|Caravaggio|chiaroscuro|"ada"|"nick"|"title"|"text"/);
  assert.equal(fs.readdirSync(path.join(DATA, 'cells')).length, 1);
  await bruno.page.reload();
  await bruno.page.waitForFunction(() => /blocco 3/.test(document.getElementById('status').textContent));
  await setEngine(bruno.page, 'none');
  const a = await ask(bruno.page, 'come usa la luce Caravaggio?');
  assert.match(a.text, /Non lo trovo/);
});

await step('chi non è l\u2019autore non può ritirare un contributo', async () => {
  const chain = await (await api('/api/chain')).json();
  const id = chain.blocks[1].id;
  const res = await api('/api/delete', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, author: 'AAAA', at: Date.now(), sig: 'AAAA' }) });
  assert.equal(res.status, 404);
  assert.equal((await (await api('/api/chain')).json()).head.n, 3);
});

await step('le monete: una conoscenza caricata paga una volta, e il conto resta sul dispositivo', async () => {
  const lunga = 'Il Barocco nasce a Roma all\u2019inizio del Seicento. ' + 'Bernini scolpisce il marmo come se fosse carne e stoffa, e mette la luce vera dentro la scena. '.repeat(3);
  const prima = await coins(ada.page);
  await addSource(ada.page, { title: 'Appunti sul Barocco', text: lunga });
  assert.equal(await coins(ada.page), prima + 5);
  await addSource(ada.page, { title: 'Appunti sul Barocco, di nuovo', text: lunga });
  assert.equal(await coins(ada.page), prima + 5, 'lo stesso testo non paga due volte');
  await addSource(ada.page, { title: 'Corta', text: 'Due parole.' });
  assert.equal(await coins(ada.page), prima + 5, 'una fonte quasi vuota non paga');
  const ritirata = (await (await api('/api/chain')).json()).blocks[0].id;
  assert.equal(ritirata in JSON.parse(fs.readFileSync(path.join(DATA, 'uses.json'), 'utf8')), false, 'ritirata la fonte, sparisce anche il suo contatore');
  const borsa = await ada.page.evaluate(() => new Promise((res) => {
    const r = indexedDB.open('alveare');
    r.onsuccess = () => (r.result.transaction('kv').objectStore('kv').get('borsa').onsuccess = (e) => res(e.target.result));
  }));
  assert.equal(borsa.monete, await coins(ada.page), 'il conto è salvato sul dispositivo');
});

await step('una catena manomessa viene scoperta dal telefono', async () => {
  await stopNode();
  const file = path.join(DATA, 'chain.jsonl');
  const lines = fs.readFileSync(file, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
  lines[1].id = 'f'.repeat(64); // qualcuno riscrive un blocco sul nodo
  fs.writeFileSync(file, lines.map((l) => JSON.stringify(l)).join('\n') + '\n');
  await startNode();
  const carla = await person(browser, 'carla').catch((e) => e);
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.goto(BASE + '/');
  await page.waitForTimeout(500);
  await page.click('.spot-panel');
  await page.fill('#node-key', KEY);
  await page.click('#node-save');
  await page.waitForFunction(() => /Catena non valida al blocco 2/.test(document.getElementById('node-msg').textContent));
  assert.match(await page.textContent('#status'), /catena non valida/);
  await ctx.close();
  if (carla && carla.ctx) await carla.ctx.close();
});

await step('nessun errore nella pagina e nessuna violazione delle regole di sicurezza', async () => {
  assert.deepEqual(ada.problems, []);
  assert.deepEqual(bruno.problems, []);
});

await browser.close();
await stopNode();
fakeLlm.close();
fs.rmSync(DATA, { recursive: true, force: true });
const failed = results.filter(([s]) => s === 'FAIL').length;
console.log(`\n${results.length - failed} su ${results.length} prove passate`);
process.exit(failed ? 1 : 0);
