// Consegna un file a chi usa l'app. Dove la pagina non può scaricare da sola (per esempio incorniciata
// dentro un'altra app) lo chiede a chi la ospita; altrimenti usa il normale scaricamento del browser.
const ospite = globalThis.claude && typeof globalThis.claude.use === 'function'
  ? Promise.race([globalThis.claude.use('downloads'), new Promise((r) => setTimeout(() => r(null), 5000))]).catch(() => null)
  : Promise.resolve(null);

// Restituisce true se il file è partito, false se chi usa l'app ha detto di no o non si può.
export async function scarica(nome, dati, tipo = 'application/json') {
  const o = await ospite;
  if (o) {
    try {
      await o.save({ filename: nome, data: dati });
      return true;
    } catch {
      return false;
    }
  }
  const url = URL.createObjectURL(new Blob([dati], { type: tipo }));
  const a = document.createElement('a');
  a.href = url;
  a.download = nome;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}
