/* Topovo — Parzellen umfärben im Hintergrund (11.12.2026)
 *
 * Läuft als Worker (app.js, ParzWms) und wird auch als gewöhnliches Skript in
 * die Seite geladen: dort stellt es parzFaerbenDaten für den Rückweg bereit,
 * wenn der Browser kein OffscreenCanvas im Worker kann.
 *
 * Warum: Bis v195 färbte die Seite jede Kachel selbst um — getImageData auf
 * einer Zeichenfläche mit willReadFrequently, die der Browser deshalb ohne
 * Grafikchip führt. 20–35 solcher Kacheln je Bild, am Rechner 4 ms je Kachel,
 * am Handy ein Vielfaches, und das mitten im Zoomen. Seit dem stufenlosen Zoom
 * (v193) stehen sie zudem dauerhaft skaliert da. Jetzt holt der Worker das Bild,
 * färbt es und schickt ein ImageBitmap; die Seite zeichnet es nur noch hin.
 *
 * Nachricht hin:  { id, url | quelle (ImageBitmap), farbe: [r,g,b], punkte, fuellungWeg }
 *                 { ab: id } bricht den Abruf dazu ab (Kachel beim Zoomen überholt)
 * Nachricht her:  { id, bild (ImageBitmap), quelle (ImageBitmap) } oder { id, fehler } */

/* Punktraster der Nutzung: in jeder Zoomstufe 2 × 2 Pixel samt Kantenglättung
 * (gemessen 11.10.2026), das kleinste andere Element hatte 13 Pixel. */
const PARZ_PUNKT_MAX = 4;

/* Gebäude des LGL: graue Fläche (128) mit dunklem Rand — Grau wird durchsichtig,
 * je dunkler, desto deckender; übrig bleibt der Umring als schwarze Linie. */
function parzFuellungWeg(d) {
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    d[i + 3] = Math.round(d[i + 3] * Math.max(0, 1 - d[i] / 128));
    d[i] = d[i + 1] = d[i + 2] = 0;
  }
}

function parzPunkteWeg(d, w, h) {
  const n = w * h, gesehen = new Uint8Array(n), stapel = new Int32Array(n), teil = new Int32Array(PARZ_PUNKT_MAX + 1);
  for (let s = 0; s < n; s++) {
    if (gesehen[s] || !d[s * 4 + 3]) continue;
    let oben = 0, anzahl = 0;
    stapel[oben++] = s;
    gesehen[s] = 1;
    while (oben) {
      const q = stapel[--oben];
      if (anzahl <= PARZ_PUNKT_MAX) teil[anzahl] = q;
      anzahl++;
      const x = q % w, y = (q - x) / w;
      for (let dy = -1; dy <= 1; dy++) {
        const yy = y + dy;
        if (yy < 0 || yy >= h) continue;
        for (let dx = -1; dx <= 1; dx++) {
          const xx = x + dx;
          if (xx < 0 || xx >= w) continue;
          const r = yy * w + xx;
          if (!gesehen[r] && d[r * 4 + 3]) { gesehen[r] = 1; stapel[oben++] = r; }
        }
      }
    }
    if (anzahl <= PARZ_PUNKT_MAX) for (let i = 0; i < anzahl; i++) d[teil[i] * 4 + 3] = 0;
  }
}

/** Schwarz-weiße Umringe in der gewählten Farbe: Linie (0) → Farbe, Weiß bleibt Weiß. */
function parzFaerbenDaten(d, w, h, farbe, punkte, fuellungWeg) {
  if (fuellungWeg) parzFuellungWeg(d);
  if (!punkte) parzPunkteWeg(d, w, h);
  const [r, g, b] = farbe;
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    const t = d[i] / 255;
    d[i] = r + (255 - r) * t;
    d[i + 1] = g + (255 - g) * t;
    d[i + 2] = b + (255 - b) * t;
  }
}

if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) {
  let flaeche = null, g = null;
  const laufend = new Map();
  self.onmessage = async e => {
    const m = e.data;
    if (m.ab) { const ab = laufend.get(m.ab); if (ab) ab.abort(); return; }
    try {
      let quelle = m.quelle;
      if (!quelle) {
        const ab = new AbortController();
        laufend.set(m.id, ab);
        const r = await fetch(m.url, { mode: 'cors', credentials: 'omit', signal: ab.signal });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        quelle = await createImageBitmap(await r.blob());
      }
      const w = quelle.width, h = quelle.height;
      if (!flaeche || flaeche.width !== w || flaeche.height !== h) {
        flaeche = new OffscreenCanvas(w, h);
        g = flaeche.getContext('2d', { willReadFrequently: true });
      }
      g.clearRect(0, 0, w, h);
      g.drawImage(quelle, 0, 0);
      const bild = g.getImageData(0, 0, w, h);
      parzFaerbenDaten(bild.data, w, h, m.farbe, m.punkte, m.fuellungWeg);
      g.putImageData(bild, 0, 0);
      const fertig = await createImageBitmap(flaeche);
      self.postMessage({ id: m.id, bild: fertig, quelle }, [fertig, quelle]);
    } catch (err) {
      self.postMessage({ id: m.id, fehler: String(err && err.message || err) });
    } finally {
      laufend.delete(m.id);
    }
  };
}
