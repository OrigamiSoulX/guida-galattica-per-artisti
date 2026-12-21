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
  if (await page.evaluate(() => document.querySelector('.app').classList.contains('talking'))) {
    await page.click('#talk-close');
    await page.waitForTimeout(700);
  }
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
    [...document.querySelectorAll('.app > :not(.stage):not(.room)')].length
  );
  assert.equal(labelled, 0, 'nel bar ci sono solo la scena e i suoi oggetti');
  await p.mouse.click(8, 8); // un tocco sul vuoto fa brillare gli oggetti
  assert.ok(await p.evaluate(() => document.getElementById('face').classList.contains('hints')));
  await shot(p, '8-oggetti');
  await p.click('.spot-board');
  await p.waitForSelector('#sheet-history[open]');
  assert.ok((await p.locator('#history-list .title').allTextContents()).some((t) => t.includes('Caravaggio')));
  await p.click('#sheet-history [data-close]');
  const [file] = await Promise.all([p.waitForEvent('download'), p.click('.spot-till')]);
  assert.equal(file.suggestedFilename(), 'alveare-archivio.json');
});

await step('il delfino racconta curiosità e, se resti fermo, i contorni si accendono', async () => {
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
  await shot(p, '12-contorni');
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
  assert.doesNotMatch(onDisk, /Barocco|ada|Caravaggio/);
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
