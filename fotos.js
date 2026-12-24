/* Topovo — eigene Fotos auf der Karte (10.12.2026)
 *
 * Über „Datei öffnen“ (oder Hineinziehen) gewählte Bilder kommen hierher statt in den
 * KML-Import (kmlOeffnen trennt sie nach Kopf bzw. Endung ab). Der Ort steht im
 * Geotag: GPS-Felder im EXIF, gelesen ohne Bibliothek (fotoExif). Ohne Geotag gibt
 * es eine Meldung und das Bild wird nicht übernommen — wo sollte es auch hin.
 *
 * Auf der Karte wie die Webcams: rundes Symbol, hier mit dem Bild selbst als
 * Vorschau; ein Tipp öffnet die Sprechblase, ein Tipp aufs Bild die Großansicht.
 * Abgelegt wird je Foto eine verkleinerte Fassung (lange Seite FOTO_KANTE) und ein
 * Vorschaubild in IndexedDB (`topovo-fotos`) — nichts verlässt das Gerät. Das
 * Original nicht: Handyfotos haben 4–12 MB, nach zwanzig Stück wäre der Speicher
 * der Seite voll.
 *
 * Android: Ohne die Berechtigung ACCESS_MEDIA_LOCATION schneidet das System beim
 * Auswählen den Ort aus dem Bild (seit Android 10) — in Chrome wie in der App. Die
 * Meldung sagt das dazu, damit niemand an der Kamera zweifelt.
 */

const FOTO_DB = 'topovo-fotos';
const FOTO_KANTE = 2048;                 // px, lange Seite der abgelegten Fassung
const FOTO_MINI = 112;                   // px, Vorschau im Kartensymbol (2× für scharfe Anzeige)
const FOTO_MAX_DATEI = 60e6;             // Rohdatei; mehr hat kein Kamerabild
const FOTO_AUS_KEY = 'topovo.fotos.aus'; // ausgeblendet (localStorage, nur ein Schalter)
const FOTO_ENDUNG = /\.(jpe?g|jfif|heic|heif|avif|png|webp|tiff?)$/i;

let fotos = [];                          // { id, name, lat, lon, hoehe, richtung, zeit, angelegt, bild, mini }
let fotoGruppe = null;
const fotoMarken = new Map();            // id → { marke, url }
let fotoDbOffen = null;

/* ---------------- Erkennen ---------------- */

/** Bild nach Endung, MIME-Typ oder Kopf (JPEG, PNG, HEIC/AVIF, WebP, TIFF). */
function istFoto(datei, buf) {
  if (FOTO_ENDUNG.test(datei.name) || /^image\/(jpeg|png|heic|heif|avif|webp|tiff)$/i.test(datei.type || '')) return true;
  if (!buf || buf.byteLength < 12) return false;
  const b = new Uint8Array(buf, 0, 12);
  if (b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF) return true;                         // JPEG
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4E && b[3] === 0x47) return true;        // PNG
  const typ = String.fromCharCode(b[4], b[5], b[6], b[7]), marke = String.fromCharCode(b[8], b[9], b[10], b[11]);
  if (typ === 'ftyp' && /^(heic|heix|hevc|mif1|msf1|avif)$/.test(marke)) return true;      // HEIC/AVIF
  if (String.fromCharCode(b[0], b[1], b[2], b[3]) === 'RIFF' && marke === 'WEBP') return true;
  return false;
}

/* ---------------- EXIF lesen ---------------- */

/** Anfang des TIFF-Blocks im Bild (oder -1). JPEG über die APP1-Segmente, sonst
 *  Suche nach „Exif\0\0“ (HEIC, WebP) bzw. dem eXIf-Block (PNG). */
function fotoTiffStart(buf) {
  const d = new DataView(buf), n = buf.byteLength;
  if (n > 4 && d.getUint16(0) === 0xFFD8) {
    let p = 2;
    while (p + 4 <= n && d.getUint8(p) === 0xFF) {
      const m = d.getUint8(p + 1), len = d.getUint16(p + 2);
      if (m === 0xDA || m === 0xD9) break;                      // Bilddaten: kein EXIF mehr dahinter
      if (m === 0xE1 && p + 10 <= n && d.getUint32(p + 4) === 0x45786966 && d.getUint16(p + 8) === 0) return p + 10;
      p += 2 + len;
    }
    return -1;
  }
  const b = new Uint8Array(buf, 0, Math.min(n, 4e6));
  if (b[0] === 0x89 && b[1] === 0x50) {                         // PNG: Blöcke durchgehen
    let p = 8;
    while (p + 8 <= b.length) {
      const len = d.getUint32(p), typ = String.fromCharCode(b[p + 4], b[p + 5], b[p + 6], b[p + 7]);
      if (typ === 'eXIf') return p + 8;
      if (typ === 'IDAT' || typ === 'IEND') break;
      p += 12 + len;
    }
    return -1;
  }
  if (n > 12 && d.getUint32(0) === 0x52494646 && d.getUint32(8) === 0x57454250) {   // WebP: RIFF-Blöcke
    let p = 12;
    while (p + 8 <= n) {
      const typ = d.getUint32(p), len = d.getUint32(p + 4, true);
      if (typ === 0x45584946) {                                  // „EXIF“, meist roher TIFF-Block
        const q = p + 8;
        return q + 6 <= n && d.getUint32(q) === 0x45786966 ? q + 6 : q;
      }
      p += 8 + len + (len & 1);
    }
    return -1;
  }
  for (let i = 0; i + 10 < b.length; i++) {
    if (b[i] === 0x45 && b[i + 1] === 0x78 && b[i + 2] === 0x69 && b[i + 3] === 0x66 && b[i + 4] === 0 && b[i + 5] === 0) {
      const t = i + 6;
      if ((b[t] === 0x49 && b[t + 1] === 0x49) || (b[t] === 0x4D && b[t + 1] === 0x4D)) return t;
    }
  }
  return -1;
}

/** GPS und Aufnahmezeit aus dem EXIF. null, wenn kein brauchbarer Ort drinsteht. */
function fotoExif(buf) {
  const t = fotoTiffStart(buf);
  if (t < 0) return null;
  const d = new DataView(buf), n = buf.byteLength;
  const kopf = d.getUint16(t);
  if (kopf !== 0x4949 && kopf !== 0x4D4D) return null;
  const le = kopf === 0x4949;
  const u16 = p => d.getUint16(p, le), u32 = p => d.getUint32(p, le);
  const GROESSE = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1, 9: 4, 10: 8 };

  /** Ein IFD als Map Tag → Werte (Zahlen bzw. Text). */
  const ifd = off => {
    const felder = new Map();
    const p0 = t + off;
    if (off <= 0 || p0 + 2 > n) return felder;
    const zahl = u16(p0);
    for (let k = 0; k < zahl && k < 400; k++) {
      const e = p0 + 2 + k * 12;
      if (e + 12 > n) break;
      const tag = u16(e), typ = u16(e + 2), anz = u32(e + 4), g = GROESSE[typ];
      if (!g || anz > 1e5) continue;
      const wo = g * anz <= 4 ? e + 8 : t + u32(e + 8);
      if (wo + g * anz > n) continue;
      if (typ === 2) {
        let s = '';
        for (let i = 0; i < anz; i++) { const c = d.getUint8(wo + i); if (!c) break; s += String.fromCharCode(c); }
        felder.set(tag, s.trim());
        continue;
      }
      const werte = [];
      for (let i = 0; i < anz && i < 8; i++) {
        const q = wo + i * g;
        werte.push(typ === 1 || typ === 7 ? d.getUint8(q) : typ === 3 ? u16(q) : typ === 4 ? u32(q) : typ === 9 ? d.getInt32(q, le)
          : typ === 5 ? (u32(q + 4) ? u32(q) / u32(q + 4) : NaN)
          : (d.getInt32(q + 4, le) ? d.getInt32(q, le) / d.getInt32(q + 4, le) : NaN));
      }
      felder.set(tag, werte);
    }
    return felder;
  };

  const null0 = ifd(u32(t + 4));
  const exif = null0.has(0x8769) ? ifd(null0.get(0x8769)[0]) : new Map();
  const gps = null0.has(0x8825) ? ifd(null0.get(0x8825)[0]) : new Map();
  const zeit = fotoZeit(exif.get(0x9003) || exif.get(0x9004) || null0.get(0x0132));

  const grad = w => Array.isArray(w) && w.length >= 1 && w.every(Number.isFinite)
    ? w[0] + (w[1] || 0) / 60 + (w[2] || 0) / 3600 : NaN;
  let lat = grad(gps.get(2)), lon = grad(gps.get(4));
  if (/^S/i.test(gps.get(1) || '')) lat = -lat;
  if (/^W/i.test(gps.get(3) || '')) lon = -lon;
  // 0/0 schreiben manche Kameras, wenn sie keinen Empfang hatten
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180 ||
      (Math.abs(lat) < 1e-6 && Math.abs(lon) < 1e-6)) return { zeit, ort: null };
  const h = gps.get(6), hoehe = h && Number.isFinite(h[0]) ? (gps.get(5) && gps.get(5)[0] === 1 ? -h[0] : h[0]) : null;
  const r = gps.get(17), richtung = r && Number.isFinite(r[0]) ? ((r[0] % 360) + 360) % 360 : null;
  return { zeit, ort: { lat, lon, hoehe, richtung } };
}

/** „2026:12:10 14:22:05“ → „2026-12-10T14:22:05“ (Ortszeit der Kamera, ohne Zone). */
function fotoZeit(s) {
  const m = /^(\d{4}):(\d\d):(\d\d)[ T](\d\d):(\d\d)(?::(\d\d))?/.exec(s || '');
  if (!m || m[1] === '0000') return null;
  return `${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6] || '00'}`;
}

function fotoZeitText(z) {
  const m = /^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)/.exec(z || '');
  return m ? `${m[3]}.${m[2]}.${m[1]}, ${m[4]}:${m[5]} Uhr` : '';
}

const FOTO_HIMMEL = ['N', 'NO', 'O', 'SO', 'S', 'SW', 'W', 'NW'];
const fotoRichtungText = r => `Blick nach ${FOTO_HIMMEL[Math.round(r / 45) % 8]} (${Math.round(r)}°)`;

/* ---------------- Verkleinern ---------------- */

/** Bild auf höchstens `kante` px lange Seite als JPEG. Drehung aus dem EXIF übernehmen
 *  die Browser beim Dekodieren selbst. Wirft, wenn der Browser das Format nicht kann (HEIC). */
async function fotoVerkleinern(blob, kante, guete) {
  let bild;
  try { bild = await createImageBitmap(blob, { imageOrientation: 'from-image' }); }
  catch {
    bild = await new Promise((ok, fehler) => {
      const img = new Image(), url = URL.createObjectURL(blob);
      img.onload = () => { URL.revokeObjectURL(url); ok(img); };
      img.onerror = () => { URL.revokeObjectURL(url); fehler(new Error('Bildformat wird hier nicht angezeigt')); };
      img.src = url;
    });
  }
  const b = bild.width || bild.naturalWidth, h = bild.height || bild.naturalHeight;
  const f = Math.min(1, kante / Math.max(b, h));
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(b * f));
  c.height = Math.max(1, Math.round(h * f));
  const ctx = c.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bild, 0, 0, c.width, c.height);
  if (bild.close) bild.close();
  return new Promise((ok, fehler) => c.toBlob(x => x ? ok(x) : fehler(new Error('Bild ließ sich nicht verkleinern')), 'image/jpeg', guete));
}

/** Vorschau: quadratisch aus der Mitte. */
async function fotoMiniBauen(blob) {
  const bild = await createImageBitmap(blob);
  const s = Math.min(bild.width, bild.height);
  const c = document.createElement('canvas');
  c.width = c.height = FOTO_MINI;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bild, (bild.width - s) / 2, (bild.height - s) / 2, s, s, 0, 0, FOTO_MINI, FOTO_MINI);
  bild.close();
  return new Promise((ok, fehler) => c.toBlob(x => x ? ok(x) : fehler(new Error('Vorschau fehlgeschlagen')), 'image/jpeg', 0.8));
}

/* ---------------- Speicher ---------------- */

function fotoDb() {
  if (!fotoDbOffen) fotoDbOffen = new Promise((ok, fehler) => {
    const rq = indexedDB.open(FOTO_DB, 1);
    rq.onupgradeneeded = () => rq.result.createObjectStore('fotos', { keyPath: 'id' });
    rq.onsuccess = () => ok(rq.result);
    rq.onerror = () => fehler(rq.error || new Error('kein lokaler Speicher verfügbar'));
  });
  return fotoDbOffen;
}

async function fotoSpeicher(art, wert) {
  const db = await fotoDb();
  return new Promise((ok, fehler) => {
    const tx = db.transaction('fotos', art === 'alle' ? 'readonly' : 'readwrite');
    const st = tx.objectStore('fotos');
    const rq = art === 'alle' ? st.getAll() : art === 'weg' ? st.delete(wert) : art === 'leeren' ? st.clear() : st.put(wert);
    tx.oncomplete = () => ok(rq.result);
    tx.onerror = tx.onabort = () => fehler(tx.error);      // auch: Speicher voll
  });
}

/* ---------------- Öffnen ---------------- */

/** Aus kmlOeffnen: die Bilder unter den gewählten Dateien. Meldet, was ohne Ort blieb. */
async function fotosOeffnen(dateien) {
  const ohneOrt = [], fehler = [], neu = [];
  for (const datei of dateien) {
    try {
      if (datei.size > FOTO_MAX_DATEI) throw new Error('zu groß');
      const buf = await datei.arrayBuffer();
      const ex = fotoExif(buf);
      if (!ex || !ex.ort) { ohneOrt.push(datei.name); continue; }
      const blob = new Blob([buf], { type: datei.type || 'image/jpeg' });
      const bild = await fotoVerkleinern(blob, FOTO_KANTE, 0.86);
      const mini = await fotoMiniBauen(bild);
      // Dasselbe Bild zweimal geöffnet: ersetzen statt doppelt
      const doppelt = fotos.find(f => f.name === datei.name && f.zeit === ex.zeit &&
        Math.abs(f.lat - ex.ort.lat) < 1e-7 && Math.abs(f.lon - ex.ort.lon) < 1e-7);
      const foto = {
        id: doppelt ? doppelt.id : 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        name: datei.name, ...ex.ort, zeit: ex.zeit, angelegt: Date.now(), bild, mini
      };
      if (doppelt) { fotoMarkeWeg(doppelt.id); fotos = fotos.filter(f => f !== doppelt); }
      try { await fotoSpeicher('rein', foto); }
      catch { fehler.push(`${datei.name}: nur bis zum Neuladen da (Speicher voll oder gesperrt)`); }
      fotos.push(foto);
      neu.push(foto);
    } catch (err) {
      fehler.push(`${datei.name}: ${err && err.message || 'ließ sich nicht lesen'}`);
    }
  }

  if (neu.length) {
    fotosSichtbarSetzen(true);
    for (const f of neu) fotoMarkeSetzen(f);
    fotoListe();
    if (neu.length === 1) {
      map.setView([neu[0].lat, neu[0].lon], Math.max(map.getZoom(), 16));
    } else {
      kartePassen(L.latLngBounds(neu.map(f => [f.lat, f.lon])), { paddingTopLeft: [40, 110], paddingBottomRight: [40, 70], maxZoom: 17 });
    }
  }

  /* Meldungen: ohne Geotag zuerst, das ist der häufige Fall. Mehr als drei Namen kürzen. */
  const namen = l => l.length <= 3 ? l.join(', ') : `${l.slice(0, 2).join(', ')} und ${l.length - 2} weitere`;
  const teile = [];
  if (neu.length) teile.push(neu.length === 1 ? 'Foto auf der Karte.' : `${neu.length} Fotos auf der Karte.`);
  if (ohneOrt.length) {
    const android = /Android/i.test(navigator.userAgent)
      ? ' Android entfernt den Ort beim Auswählen oft — in der Kamera-App muss „Ort speichern“ an sein.' : '';
    teile.push(`${ohneOrt.length === 1 ? 'Kein Geotag' : `${ohneOrt.length} Fotos ohne Geotag`}: ${namen(ohneOrt)} — ` +
      `${ohneOrt.length === 1 ? 'lässt sich nicht verorten' : 'lassen sich nicht verorten'}.${android}`);
  }
  if (fehler.length) teile.push(fehler.slice(0, 2).join(' · ') + (fehler.length > 2 ? ` (+${fehler.length - 2})` : ''));
  if (teile.length) fotoMeldung(teile.join(' '), !!(ohneOrt.length || fehler.length));
}

/** Toast; Fehlermeldungen bleiben länger stehen als die üblichen 2,8 s. */
function fotoMeldung(text, lang) {
  toast(text);
  if (!lang) return;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('#toast').classList.remove('show'), 7000);
}

/* ---------------- Karte ---------------- */

function fotosSichtbar() { return localStorage.getItem(FOTO_AUS_KEY) !== '1'; }

function fotosSichtbarSetzen(an) {
  try { if (an) localStorage.removeItem(FOTO_AUS_KEY); else localStorage.setItem(FOTO_AUS_KEY, '1'); } catch { /* egal */ }
  if (!fotoGruppe) return;
  if (an && !map.hasLayer(fotoGruppe)) fotoGruppe.addTo(map);
  if (!an && map.hasLayer(fotoGruppe)) map.removeLayer(fotoGruppe);
}

function fotoMarkeSetzen(f) {
  if (!fotoGruppe) return;
  fotoMarkeWeg(f.id);
  const url = URL.createObjectURL(f.mini);
  const marke = L.marker([f.lat, f.lon], {
    icon: L.divIcon({ className: 'foto-marke', html: `<img src="${url}" alt="">`, iconSize: [34, 34] }),
    title: f.name, keyboard: true, riseOnHover: true
  });
  marke.on('click', ev => {
    L.DomEvent.stopPropagation(ev);
    // Wie bei den Webcams: läuft ein Werkzeug (Messen, Laser, Route), gehört ihm der Tipp
    const ziel = tippZiel();
    if (ziel) { ziel(marke.getLatLng()); return; }
    fotoBlase(f);
  });
  fotoMarken.set(f.id, { marke, url });
  fotoGruppe.addLayer(marke);
}

function fotoMarkeWeg(id) {
  const m = fotoMarken.get(id);
  if (!m) return;
  if (fotoGruppe) fotoGruppe.removeLayer(m.marke);
  URL.revokeObjectURL(m.url);
  fotoMarken.delete(id);
}

function fotoBlase(f) {
  const url = URL.createObjectURL(f.bild);
  const unter = [fotoZeitText(f.zeit), Number.isFinite(f.richtung) ? fotoRichtungText(f.richtung) : ''].filter(Boolean).join(' · ');
  const inhalt = `<b>${esc(f.name)}</b>` +
    `<a class="foto-pop-bild" href="#" data-fotogross title="Groß ansehen"><img src="${url}" alt="${esc(f.name)}"></a>` +
    (unter ? `<span>${esc(unter)}</span>` : '') +
    `<span>${fmtCoord(f.lat, f.lon)}${Number.isFinite(f.hoehe) ? ` · ${nfM.format(f.hoehe)} m (GPS)` : ''}</span>` +
    mapsKnopf(f.lat, f.lon) +
    `<button type="button" class="kml-km" data-fotokm data-ik="stein">Kilometer bestimmen</button>` +
    routeKnopf(f.lat, f.lon, f.name) +
    `<a href="#" class="foto-weg" data-fotoweg>Foto entfernen</a>`;
  const blase = L.popup({ className: 'kml-pop', maxWidth: 280, ...blasenRand() })
    .setLatLng([f.lat, f.lon]).setContent(inhalt).openOn(map);
  blase.once('remove', () => URL.revokeObjectURL(url));
  const el = blase.getElement();
  if (!el) return;
  // Das Bild lädt erst nach dem Öffnen — danach Größe und Lage der Blase nachziehen
  const img = el.querySelector('img');
  if (img) img.addEventListener('load', () => { if (blase.isOpen()) { blase._updateLayout(); blase._updatePosition(); blase._adjustPan && blase._adjustPan(); } });
  el.querySelector('[data-fotogross]').addEventListener('click', ev => { ev.preventDefault(); fotoGross(f); });
  el.querySelector('[data-fotoweg]').addEventListener('click', ev => { ev.preventDefault(); fotoEntfernen(f); });
  const knopf = el.querySelector('[data-fotokm]');
  let kmWo = [f.lat, f.lon];
  knopf.addEventListener('click', () => { map.closePopup(); kmAnStelle(kmWo[0], kmWo[1], PUNKT_TOL); });
  // Wie in den KML-Blasen: liegt eine Strecke nah, steht ihr Kilometer gleich im Knopf
  kmlKmFinden({ art: 'p', koord: [f.lat, f.lon] }, [f.lat, f.lon]).then(t => {
    if (!t || !knopf.isConnected) return;
    kmWo = t.wo;
    knopf.textContent = kmlKmText(t);
    knopf.title = `${Math.round(t.dist)} m neben der Strecke — Tipp zeigt den Punkt an der Strecke`;
    if (blase.isOpen()) { blase._updateLayout(); blase._updatePosition(); }
  }).catch(() => {});
}

/* Großansicht: über allem wie der Webcam-Player, das Bild ganz (contain) */
let fotoGrossUrl = null;
function fotoGross(f) {
  fotoGrossZu();
  fotoGrossUrl = URL.createObjectURL(f.bild);
  $('#fotoGrossTitel').textContent = f.name;
  $('#fotoGrossInfo').textContent = [fotoZeitText(f.zeit), Number.isFinite(f.richtung) ? fotoRichtungText(f.richtung) : ''].filter(Boolean).join(' · ');
  $('#fotoGrossBild').src = fotoGrossUrl;
  map.closePopup();
  $('#fotoGross').hidden = false;
  $('#fotoGrossZu').focus();
}

function fotoGrossZu() {
  const box = $('#fotoGross');
  if (!box || box.hidden) return;
  box.hidden = true;
  $('#fotoGrossBild').removeAttribute('src');
  if (fotoGrossUrl) { URL.revokeObjectURL(fotoGrossUrl); fotoGrossUrl = null; }
}

async function fotoEntfernen(f) {
  if (!confirm(`${f.name} von der Karte nehmen? Das Bild auf dem Gerät bleibt erhalten.`)) return;
  map.closePopup();
  fotoMarkeWeg(f.id);
  fotos = fotos.filter(x => x.id !== f.id);
  fotoListe();
  try { await fotoSpeicher('weg', f.id); } catch { /* dann ist es nach dem Neuladen wieder da */ }
}

/* ---------------- Liste unter „Lokale Dateien“ ----------------
 * Eine Zeile für alle Fotos, im Aufbau wie eine KML-Datei: Auge, Zoomen, Entfernen. */
function fotoListe() {
  const box = $('#fotoList');
  if (!box) return;
  if (!fotos.length) { box.innerHTML = ''; return; }
  const an = fotosSichtbar();
  const unter = [an ? null : 'ausgeblendet', fotos.length === 1 ? '1 Bild' : `${nfM.format(fotos.length)} Bilder`].filter(Boolean).join(' · ');
  box.innerHTML = `<div class="kml-zeile"><div class="kml-item">
      <span class="kml-dot foto-dot" aria-hidden="true"><img src="" alt=""></span>
      <button class="kml-tog${an ? ' is-on' : ''}" type="button" data-ftog aria-pressed="${an}"
              title="${an ? 'Tippen zum Ausblenden' : 'Tippen zum Einblenden'}">
        <span class="kml-txt"><span class="kml-nm">Eigene Fotos</span><small>${esc(unter)}</small></span>
        <span class="kml-auge" data-ik="${an ? 'auge' : 'auge-zu'}" aria-hidden="true"></span>
      </button>
      <button class="kml-ic" type="button" data-fzoom aria-label="Auf die Fotos zoomen">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4H4v5M15 4h5v5M15 20h5v-5M9 20H4v-5"/></svg>
      </button>
      <button class="kml-ic del" type="button" data-fdel aria-label="Alle Fotos entfernen">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
      </button>
    </div></div>`;
  // Das neueste Foto als Symbol der Zeile
  const neuestes = fotos[fotos.length - 1], m = fotoMarken.get(neuestes.id);
  if (m) box.querySelector('.foto-dot img').src = m.url;
  box.querySelector('[data-ftog]').addEventListener('click', () => { fotosSichtbarSetzen(!fotosSichtbar()); fotoListe(); });
  box.querySelector('[data-fzoom]').addEventListener('click', () => {
    if (!fotosSichtbar()) { fotosSichtbarSetzen(true); fotoListe(); }
    if (!SEITENLEISTE.matches) closeSheet();
    if (fotos.length === 1) map.setView([fotos[0].lat, fotos[0].lon], Math.max(map.getZoom(), 16));
    else kartePassen(L.latLngBounds(fotos.map(f => [f.lat, f.lon])), { paddingTopLeft: [40, 110], paddingBottomRight: [40, 70], maxZoom: 17 });
  });
  box.querySelector('[data-fdel]').addEventListener('click', async () => {
    if (!confirm(`Alle ${fotos.length === 1 ? '' : fotos.length + ' '}Fotos von der Karte nehmen? Die Bilder auf dem Gerät bleiben erhalten.`)) return;
    map.closePopup();
    for (const f of fotos) fotoMarkeWeg(f.id);
    fotos = [];
    fotoListe();
    try { await fotoSpeicher('leeren'); } catch { /* egal */ }
  });
}

/* ---------------- Start ---------------- */

async function fotoBoot() {
  fotoGruppe = L.layerGroup();
  if (fotosSichtbar()) fotoGruppe.addTo(map);
  const zu = $('#fotoGrossZu');
  if (zu) zu.addEventListener('click', fotoGrossZu);
  const box = $('#fotoGross');
  if (box) box.addEventListener('click', ev => { if (ev.target === box) fotoGrossZu(); });
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape') fotoGrossZu(); });
  try { fotos = ((await fotoSpeicher('alle')) || []).sort((a, b) => (a.angelegt || 0) - (b.angelegt || 0)); }
  catch { return; }        // privater Modus oder gesperrter Speicher
  for (const f of fotos) fotoMarkeSetzen(f);
  fotoListe();
}
