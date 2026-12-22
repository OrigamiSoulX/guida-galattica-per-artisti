// Rimpicciolisce una foto prima di tenerla o di spedirla: lato lungo e peso massimi.
// Restituisce l'immagine come testo (data:image/…), pronta per l'archivio o per il nodo.
export async function rimpicciolisci(file, { lato = 1280, peso = 400000 } = {}) {
  const img = await createImageBitmap(file).catch(() => null);
  if (!img) throw new Error('Questo file non è un\u2019immagine che il browser sa leggere.');
  let l = lato;
  let q = 0.8;
  for (let giro = 0; giro < 8; giro++) {
    const k = Math.min(1, l / Math.max(img.width, img.height));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(img.width * k));
    c.height = Math.max(1, Math.round(img.height * k));
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    let u = c.toDataURL('image/webp', q);
    if (!u.startsWith('data:image/webp')) u = c.toDataURL('image/jpeg', q); // dove il webp non c'è
    if (u.length <= peso) return u;
    l = Math.round(l * 0.8);
    q = Math.max(0.5, q - 0.07);
  }
  throw new Error('Non riesco a rendere questa foto abbastanza leggera.');
}
