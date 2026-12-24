/* Topovo — Höhendaten-Proxy als Cloudflare Worker
 *
 * Die GeoTIFF-Kacheln der Bayerischen Vermessungsverwaltung (DGM1 und DOM20)
 * liegen auf download1.bayernwolke.de ohne CORS-Freigabe: Der Browser lädt sie
 * zwar, gibt die Bytes aber nicht an die App heraus. Dieser Worker holt sie
 * serverseitig und hängt die Freigabe für Topovo an. Die Daten stehen unter
 * CC BY 4.0; eine Anfrage oder Vereinbarung ist laut Nutzungsbedingungen nicht
 * nötig.
 *
 * Seit Oktober 2026 auch das 3D-Gebäudemodell LoD2 (CityGML, 2 × 2 km je
 * Datei). Das XML packt sich auf ein Sechzehntel; der Worker liefert es deshalb
 * gzip-gepackt aus (16,7 MB → rund 1 MB).
 *
 * Seit 13.10.2026 auch Baden-Württemberg: DGM1, DOM1 und LoD2 des LGL als
 * ZIP-Archive zu 2 × 2 km (Datenlizenz Deutschland – Namensnennung 2.0), auf
 * opengeodata.lgl-bw.de ebenfalls ohne CORS für fremde Seiten. Die App holt
 * daraus per Bytebereich nur Verzeichnis und einen Eintrag; entpackt wird im
 * Browser.
 *
 * Bewusst eng gefasst, damit kein offener Proxy daraus wird: feste Pfade,
 * Kachelnamen nur als Ziffernmuster, nur GET und HEAD, höchstens ein
 * Bytebereich. Den Höhendienst der BVV reicht er absichtlich nicht durch — der
 * lässt im Browser nur die eigenen Portale zu, und das ist eine Entscheidung
 * des Betreibers.
 *
 *   GET /dgm1/636_5528.tif       →  …bayernwolke.de/a/dgm/dgm1/636_5528.tif
 *   GET /dom20/638_5526.tif      →  …bayernwolke.de/a/dom20/DOM/32638_5526_20_DOM.tif
 *   GET /lod2/638_5532.gml       →  …bayernwolke.de/a/lod2/citygml/638_5532.gml
 *   GET /bw/dgm1/513_5402.zip    →  …lgl-bw.de/data/dgm/dgm1_32_513_5402_2_bw.zip
 *   GET /bw/dom1/513_5402.zip    →  …lgl-bw.de/data/dom1/dom1_32_513_5402_2_bw.zip
 *   GET /bw/lod2/513_5402.zip    →  …lgl-bw.de/data/lod2/LoD2_32_513_5402_2_bw.zip
 *   GET /laser/614_5478.laz      →  geodaten.bayern.de/odd_data/laser/614_5478.laz
 *   GET /sn/dgm1/410_5656.zip    →  geocloud.landesvermessung.sachsen.de/…/dgm1_33410_5656_2_sn_tiff.zip
 *   GET /sn/dom1/410_5656.zip    →  geocloud.landesvermessung.sachsen.de/…/dom1_33410_5656_2_sn_tiff.zip
 *   GET /sn/lod2/410_5656.zip    →  geocloud.landesvermessung.sachsen.de/…/lod2_33410_5656_2_sn_citygml.zip
 *
 * Seit 03.12.2026 auch Sachsen (GeoSN, dl-de/by-2-0): DGM1 und DOM1 als ZIP zu 2 × 2 km (UTM 33,
 * Südwestecke in km, gerade Zahlen), darin ein GeoTIFF 2000², Float32, LZW. Die GeoCloud schickt kein
 * CORS, kann aber Bytebereiche — wie beim LGL holt die App Verzeichnis und Eintrag in Stücken.
 *
 * Seit November 2026 auch die Laserpunkte der BVV (LAZ, 1 × 1 km, CC BY 4.0,
 * 58 MB bis 1 GB je Kachel) für die 3D-Ansicht. Ebenfalls ohne CORS.
 *
 * Seit 20.11.2026 auch Webcams von Windy für den Wetterbereich der App:
 *
 *   GET /webcams?lat=49.89&lon=10.89&km=25  →  api.windy.com/webcams/api/v3/webcams?nearby=…
 *
 * Der API-Schlüssel liegt als geheime Variable WINDY_KEY am Worker (Dashboard →
 * Settings → Variables and Secrets → Add → Type „Secret“), nie in der App — Windy
 * verbietet, ihn zu veröffentlichen. Weitergereicht werden nur Breite, Länge und
 * Umkreis, auf zwei Stellen gerundet (rund 1 km), damit Cloudflare Abfragen aus
 * derselben Gegend fünf Minuten lang aus dem Zwischenspeicher bedient. Länger
 * nicht: Die Bildadressen tragen ein Zeichen, das nach 10–15 Minuten abläuft.
 *
 * Einrichten über das Dashboard: Worker öffnen → „Edit code" → diese Datei
 * hineinkopieren → „Deploy". Die Adresse (…workers.dev) gehört danach in
 * HOEHEN.proxy in hoehen.js. Kostenloser Plan: 100.000 Abfragen am Tag,
 * darüber antwortet Cloudflare mit Fehler 1027 statt einer Rechnung.
 *
 * Lokal läuft derselbe Code mit:  node werkzeug/proxy/lokal.mjs
 */

const QUELLE = 'https://download1.bayernwolke.de/a';
const LGL = 'https://opengeodata.lgl-bw.de/data';
const LASER = 'https://geodaten.bayern.de/odd_data/laser';
const GEOSN = 'https://geocloud.landesvermessung.sachsen.de/public.php/dav/files';
const ZIELE = {
  dgm1: (e, n) => `${QUELLE}/dgm/dgm1/${e}_${n}.tif`,
  dom20: (e, n) => `${QUELLE}/dom20/DOM/32${e}_${n}_20_DOM.tif`,
  lod2: (e, n) => `${QUELLE}/lod2/citygml/${e}_${n}.gml`,
  'bw-dgm1': (e, n) => `${LGL}/dgm/dgm1_32_${e}_${n}_2_bw.zip`,
  'bw-dom1': (e, n) => `${LGL}/dom1/dom1_32_${e}_${n}_2_bw.zip`,
  'bw-lod2': (e, n) => `${LGL}/lod2/LoD2_32_${e}_${n}_2_bw.zip`,
  laser: (e, n) => `${LASER}/${e}_${n}.laz`,
  // Freigaben aus der Produktdownload-App des GeoSN (geoportal.sachsen.de, app.json)
  'sn-dgm1': (e, n) => `${GEOSN}/JCcXyifaNdLDnxZ/dgm1_33${e}_${n}_2_sn_tiff.zip`,
  'sn-dom1': (e, n) => `${GEOSN}/S6wwnFwX7882sZm/dom1_33${e}_${n}_2_sn_tiff.zip`,
  'sn-lod2': (e, n) => `${GEOSN}/AyJqXpJAZJXomCb/lod2_33${e}_${n}_2_sn_citygml.zip`
};
const PFAD = /^\/(?:(dgm1|dom20)\/(\d{3})_(\d{4})\.tif|(lod2)\/(\d{3})_(\d{4})\.gml|bw\/(dgm1|dom1|lod2)\/(\d{3})_(\d{4})\.zip|(laser)\/(\d{3})_(\d{4})\.laz|sn\/(dgm1|dom1|lod2)\/(\d{3})_(\d{4})\.zip)$/;
const BEREICH = /^bytes=(\d+-\d*|-\d+)$/;

const HERKUNFT = ['https://steidlmichael2000-stack.github.io'];

/* Begrenzung je IP-Adresse (05.11.2026). Ohne sie ließe sich das Tageskontingent
 * (100.000 Abfragen) mit einer Schleife leerziehen — und eine Laserkachel geht
 * jedes Mal ganz von der BVV durch. Gezählt wird im Speicher des Workers: Das
 * wirkt nach Einfügen im Dashboard ohne weitere Einrichtung, zählt aber je
 * Rechenzentrum und Instanz, ist also eine Bremse, keine harte Grenze. Das reicht
 * gegen ein Skript, das immer wieder dieselbe Instanz trifft. Großzügig bemessen:
 * Ein Querprofil braucht ein paar Dutzend Bytebereiche, eine Profilmappe einige
 * hundert. Ist zusätzlich die Bindung LASER_GRENZE eingerichtet (nur über wrangler,
 * siehe README), zählt Cloudflare die Laserkacheln dort gemeinsam je Standort. */
const GRENZEN = {
  laser: { anzahl: 30, sekunden: 3600 },      // ganze Kacheln, 60 MB bis 1 GB
  sonst: { anzahl: 3000, sekunden: 600 }      // Bytebereiche, LoD2, BW-Archive
};
const zaehler = new Map();                    // `${gruppe}|${ip}` → { bis, n }

function zuViel(gruppe, ip, jetzt) {
  const g = GRENZEN[gruppe], schluessel = `${gruppe}|${ip}`;
  let z = zaehler.get(schluessel);
  if (!z || z.bis <= jetzt) {
    // Abgelaufene ab und zu wegräumen, damit die Liste nicht wächst
    if (zaehler.size > 5000) for (const [k, w] of zaehler) if (w.bis <= jetzt) zaehler.delete(k);
    z = { bis: jetzt + g.sekunden * 1000, n: 0 };
    zaehler.set(schluessel, z);
  }
  z.n++;
  return z.n > g.anzahl ? Math.ceil((z.bis - jetzt) / 1000) : 0;
}
const WINDY = 'https://api.windy.com/webcams/api/v3/webcams';
const WEBCAM_KM_MAX = 50;

/** Webcams um einen Punkt, als JSON von Windy unverändert durchgereicht. */
async function webcams(url, env, cors) {
  const json = (status, text) => new Response(text, { status, headers: { ...cors, 'Content-Type': 'application/json; charset=utf-8' } });
  if (!env || !env.WINDY_KEY) return json(503, '{"fehler":"WINDY_KEY fehlt am Worker"}');
  const lat = Number(url.searchParams.get('lat')), lon = Number(url.searchParams.get('lon'));
  const km = Math.round(Number(url.searchParams.get('km') || 25));
  if (!(lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180) || !(km >= 1 && km <= WEBCAM_KM_MAX)) {
    return json(400, '{"fehler":"lat, lon oder km ungültig"}');
  }
  const ziel = `${WINDY}?nearby=${lat.toFixed(2)},${lon.toFixed(2)},${km}&include=images,location,urls,player&limit=30&lang=de`;
  const quelle = await fetch(ziel, {
    headers: { 'x-windy-api-key': env.WINDY_KEY },
    cf: { cacheTtl: 300, cacheEverything: true }
  });
  return new Response(quelle.body, { status: quelle.status, headers: {
    ...cors, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=300' } });
}

/* Seit 30.11.2026 das DOP20 Sachsen-Anhalt: Das Geodatenportal schickt bei jeder Anfrage mit
 * Origin zwei Access-Control-Allow-Origin-Zeilen („*“ und die Herkunft) — das lehnt jeder
 * Browser ab, auch unter https. Der Worker holt das Bild ohne Origin und hängt eine Zeile an.
 * Eng gefasst: fester Dienst und fester Layer, von der Anfrage nur BBOX (EPSG:3857), Größe, Format.
 *
 *   GET /dop-st?BBOX=x0,y0,x1,y1&WIDTH=256&HEIGHT=256&FORMAT=image/jpeg */
const DOP_ST = 'https://www.geodatenportal.sachsen-anhalt.de/wss/service/ST_LVermGeo_DOP_WMS_OpenData/guest' +
  '?SERVICE=WMS&REQUEST=GetMap&VERSION=1.3.0&STYLES=&CRS=EPSG:3857&LAYERS=lsa_lvermgeo_dop20_2';
const ZAHL = /^-?\d+(\.\d+)?$/;

async function dopSt(url, cors) {
  const q = url.searchParams, bbox = (q.get('BBOX') || '').split(',');
  const w = Number(q.get('WIDTH')), h = Number(q.get('HEIGHT')), format = q.get('FORMAT') || 'image/jpeg';
  if (bbox.length !== 4 || !bbox.every(v => ZAHL.test(v)) || !(w >= 1 && w <= 4096) || !(h >= 1 && h <= 4096)
      || (format !== 'image/jpeg' && format !== 'image/png')) {
    return new Response('BBOX, WIDTH, HEIGHT oder FORMAT ungültig', { status: 400, headers: cors });
  }
  const ziel = `${DOP_ST}&BBOX=${bbox.join(',')}&WIDTH=${w}&HEIGHT=${h}&FORMAT=${format}`;
  /* Das Portal antwortet bei derselben Kachel mal mit dem Bild, mal mit Status 200 und einer XML-Fehlermeldung.
   * Bis v196 legte Cloudflare auch die für einen Tag ab, und die Wiederholungen der App (dopBild) bekamen sie immer
   * wieder. Deshalb ohne Zwischenspeicher am Rand, und nur ein Bild darf der Browser behalten. */
  const quelle = await fetch(ziel);
  const typ = quelle.headers.get('Content-Type') || '', bild = quelle.ok && /^image\//i.test(typ);
  return new Response(quelle.body, { status: quelle.status, headers: {
    ...cors, 'Content-Type': typ || 'application/octet-stream', 'Cache-Control': bild ? 'public, max-age=86400' : 'no-store' } });
}

const LOKAL = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

const DURCHREICHEN = ['Content-Type', 'Content-Length', 'Content-Range', 'Accept-Ranges', 'ETag', 'Last-Modified'];

export default {
  async fetch(request, env) {
    /* Fremde Seiten bekommen nichts. Ohne Origin — im Adressfeld geöffnet oder
     * von der Kommandozeile — kommt die Datei trotzdem: Sie ist ohnehin
     * öffentlich, und so lässt sich der Worker von Hand prüfen. */
    const herkunft = request.headers.get('Origin');
    if (herkunft && !HERKUNFT.includes(herkunft) && !LOKAL.test(herkunft)) {
      return new Response('Herkunft nicht freigegeben', { status: 403 });
    }
    /* Vary immer, auch ohne Origin: Sonst nähme der Browser eine im Adressfeld
     * geholte Kachel (ohne CORS-Kopf) eine Woche lang auch für die App. */
    const cors = herkunft ? {
      'Access-Control-Allow-Origin': herkunft,
      // Content-Range braucht die App, um Teilantworten zu erkennen
      'Access-Control-Expose-Headers': 'Content-Length, Content-Range, ETag',
      'Vary': 'Origin'
    } : { 'Vary': 'Origin' };

    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: { ...cors, 'Access-Control-Allow-Methods': 'GET, HEAD',
          'Access-Control-Allow-Headers': 'Range', 'Access-Control-Max-Age': '86400' }
      });
    }
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response(null, { status: 405, headers: { ...cors, Allow: 'GET, HEAD, OPTIONS' } });
    }

    const adresse = new URL(request.url);
    if (adresse.pathname === '/webcams') {
      if (request.method !== 'GET') return new Response(null, { status: 405, headers: { ...cors, Allow: 'GET, OPTIONS' } });
      const warte = zuViel('sonst', request.headers.get('CF-Connecting-IP') || 'lokal', Date.now());
      if (warte) return new Response('Zu viele Abfragen — bitte später noch einmal.', { status: 429, headers: { ...cors, 'Retry-After': String(warte) } });
      return webcams(adresse, env, cors);
    }
    if (adresse.pathname === '/dop-st') {
      if (request.method !== 'GET') return new Response(null, { status: 405, headers: { ...cors, Allow: 'GET, OPTIONS' } });
      const warte = zuViel('sonst', request.headers.get('CF-Connecting-IP') || 'lokal', Date.now());
      if (warte) return new Response('Zu viele Abfragen — bitte später noch einmal.', { status: 429, headers: { ...cors, 'Retry-After': String(warte) } });
      return dopSt(adresse, cors);
    }

    const t = PFAD.exec(adresse.pathname);
    if (!t) return new Response('Unbekannter Pfad', { status: 404, headers: cors });
    // [Pfad, Art, Ost, Nord]
    const treffer = t[1] ? t : t[4] ? [t[0], t[4], t[5], t[6]] : t[10] ? [t[0], t[10], t[11], t[12]]
      : t[13] ? [t[0], `sn-${t[13]}`, t[14], t[15]] : [t[0], `bw-${t[7]}`, t[8], t[9]];
    const lod2 = treffer[1] === 'lod2';

    /* Nur GET zählt: Die App fragt vor dem Laden mit HEAD nach der Größe */
    if (request.method === 'GET') {
      const ip = request.headers.get('CF-Connecting-IP') || 'lokal';
      const gruppe = treffer[1] === 'laser' ? 'laser' : 'sonst';
      let warte = zuViel(gruppe, ip, Date.now());
      if (!warte && gruppe === 'laser' && env && env.LASER_GRENZE) {
        const { success } = await env.LASER_GRENZE.limit({ key: ip });
        if (!success) warte = 60;
      }
      if (warte) {
        return new Response('Zu viele Abfragen — bitte später noch einmal.', {
          status: 429, headers: { ...cors, 'Retry-After': String(warte), 'Content-Type': 'text/plain; charset=utf-8' }
        });
      }
    }

    const kopf = new Headers();
    const bereich = request.headers.get('Range');
    if (bereich) {
      if (!BEREICH.test(bereich)) return new Response(null, { status: 416, headers: cors });
      kopf.set('Range', bereich);
    }
    /* geodaten.bayern.de packt die LAZ-Dateien unterwegs noch einmal mit gzip,
     * sobald der Abrufer es anbietet — und Cloudflare bietet es immer an. Dann
     * fehlt Content-Length, und Bytebereiche gehen nicht (am 04.11.2026 so
     * gesehen). LAZ ist schon gepackt; also ungepackt verlangen. Geholfen hat es
     * nicht — Cloudflare bietet gzip trotzdem an, die Größe fehlt weiter. Die App
     * kommt ohne aus (ohneLaenge in laser-werk.js); die Zeile schadet nicht. */
    if (treffer[1] === 'laser') kopf.set('Accept-Encoding', 'identity');

    /* Teilabfragen am Zwischenspeicher von Cloudflare vorbei: Bei einem
     * Fehltreffer holt Cloudflare sonst erst die ganze Datei — beim DOM20 bis
     * 64 MB — und liefert den Bereich danach. Am 10.10.2026 gemessen: erster
     * Bereich aus einer neuen Kachel 4,8 s über den Worker, 0,19 s direkt vom
     * Server. Ganze DGM-Kacheln dürfen in den Zwischenspeicher. */
    const quelle = await fetch(ZIELE[treffer[1]](treffer[2], treffer[3]),
      bereich ? { method: request.method, headers: kopf, cache: 'no-store' } : { method: request.method, headers: kopf });
    const antwort = new Headers(cors);
    for (const k of DURCHREICHEN) {
      const wert = quelle.headers.get(k);
      if (wert) antwort.set(k, wert);
    }
    /* Eine Kachel ändert sich nur mit einer neuen Befliegung oder Auswertung.
     * Fehlt sie (außerhalb Bayerns), bleibt die Fehlerseite des Servers
     * draußen — die App braucht nur den Status. */
    if (!quelle.ok) {
      antwort.delete('Content-Type');
      antwort.delete('Content-Length');
      return new Response(null, { status: quelle.status, headers: antwort });
    }
    /* Laserkacheln (60 MB bis 1 GB) nie im Browser ablegen — der Zwischenspeicher
     * läge auf dem Gerät. Die App hält sie nur im Arbeitsspeicher. */
    antwort.set('Cache-Control', treffer[1] === 'laser' ? 'no-store' : 'public, max-age=604800');
    /* LoD2 gepackt: Mit Content-Encoding gzip packt die Laufzeit des Workers den
     * Körper selbst (encodeBody „automatic"); die Länge ist dann eine andere. */
    if (lod2 && !bereich && /gzip/.test(request.headers.get('Accept-Encoding') || '')) {
      antwort.set('Content-Type', 'application/xml; charset=utf-8');
      antwort.set('Content-Encoding', 'gzip');
      antwort.delete('Content-Length');
    }
    /* Laserkacheln gepackt durchreichen, wie sie kommen. Ohne Content-Encoding in der
     * Antwort entpackt die Laufzeit den gzip-Strom der BVV im Worker — bei der
     * 713-MB-Kachel 650_5254 endete das zweimal still nach 540 bzw. 214 MB, direkt
     * kam sie ganz (05.11.2026). Mit der Kopfzeile reicht Cloudflare die Bytes
     * unverändert weiter, und der Browser entpackt selbst. */
    const packung = quelle.headers.get('Content-Encoding');
    if (treffer[1] === 'laser' && packung && !bereich) {
      antwort.set('Content-Encoding', packung);
      antwort.delete('Content-Length');
    }
    return new Response(request.method === 'HEAD' ? null : quelle.body, { status: quelle.status, headers: antwort });
  }
};
