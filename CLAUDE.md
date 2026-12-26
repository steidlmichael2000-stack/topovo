# Topovo

Streckennummer und Kilometer eingeben, Position auf der Karte sehen.
Live unter <https://steidlmichael2000-stack.github.io/topovo/>.

## Die App hieß bis November 2026 „TrackPilot"

Umbenannt im November 2026: Beim DPMA sind „PLT TrackPilot" (PLT GmbH, Software zur Ortung und
Tourenplanung, Klassen 9/39/42) und „TRACKPILOT platinum" (Wärtsilä, Navigation und Vermessung,
Klasse 9) eingetragen, beide bis 2030 — für eine spätere Nutzung in der Firma zu nah. Als
Produktname darf „TrackPilot" nicht wieder auftauchen. Der neue Name ist ein Kunstwort (Topo =
Gelände), weil die App längst mehr ist als ein Gleiswerkzeug; Domain topovo.com gehört einem
Domainhändler, topovo.de war frei. Kontakt: kontakt.topovo@gmail.com.

Wie beim ersten Wechsel tragen die Speicher den alten Namen nur noch im Umzug: `STORE_KEYS_ALT`
(`app.js`), `KML_DBS_ALT` (`kmlUmziehen`), `HOEHEN_DB_ALT` (`hoehenUmziehen` in `hoehen.js`, kopiert
den DGM-Vorrat je Kachel nebenher) und `ALT_PRAEFIXE` (`sw.js`). Unter `/trackpilot/` bleibt eine
Weiterleitung. Den alten Namen behalten absichtlich: der Cloudflare-Worker `trackpilot-hoehen`
(Umbenennen hieße neue Adresse im Dashboard) und der lokale Ordner samt Server `trackpilot-5192`.

## Die App hieß bis September 2026 „Railnav"

Umbenannt am 15.09.2026, weil Geo++ unter <https://db.geopp.de/gnportal/> ein
kommerzielles Produkt namens **RaiLNav** vertreibt (Android-App und Web-Dienst
für das Streckennetz der DB InfraGO). Der alte Name darf nirgends wieder
auftauchen — weder als Produktname noch in Texten, Titeln oder Repo-Pfaden.

Mit umgezogen sind: Repo-Name, GitHub-Pages-Pfad (`/railnav/` → `/trackpilot/`),
`manifest.webmanifest` (`name`, `short_name`, `id`), Seitentitel, README und
alle Cache-Namen im Service Worker.

### Drei Stellen tragen den alten Namen absichtlich weiter

Nicht „aufräumen" — sie hängen an gespeicherten Nutzerdaten, und die liegen am
Origin, nicht am Pfad. Ein neuer Name würde sie verwaisen lassen:

| Stelle | Datei | Warum |
|---|---|---|
| `STORE_KEYS_ALT` (`'railnav.v3'`) | `app.js` | Einstellungen und Verlauf werden beim ersten Start übernommen und danach unter dem neuen Schlüssel gespeichert. |
| `KML_DBS_ALT` (`'railnav-kml'`) | `app.js` | Die Datenbank mit den importierten KML-Dateien. Sie heißt seit November 2026 `topovo-kml`; die alten Namen stehen nur noch im einmaligen Umzug (`kmlUmziehen`), der den Bestand herüberkopiert und die alte Datenbank danach löscht. |
| `ALT_PRAEFIXE` (`'railnav-'`) | `sw.js` | Räumt die Caches der alten Fassung weg, die sonst dauerhaft auf dem Gerät lägen. |

Diese drei Migrationspfade dürfen frühestens weg, wenn sicher ist, dass niemand
mehr eine Fassung von vor der Umbenennung installiert hat. Sie sind **nicht**
der Produktname, sondern die Schlüssel, unter denen fremde Geräte ihre eigenen
Daten liegen haben — wer sie streicht, löscht die Daten dieser Geräte mit.

## Signalfarbe

**Fest Lapis** (`#1761A3`) — der Blauton des Firmenlogos. Die Wahl unter „Ansicht“ ist seit 11.11.2026 raus
(so gewünscht: es bleibt beim Blau); `PALETTEN` hat nur noch `lapis`, gespeicherte andere Werte fallen darauf zurück.
Die Farben stehen in `PALETTEN` in `app.js`, **nicht** im Stylesheet: jede Farbe
braucht einen eigenen Ton für Hell und für Dunkel, und die Wahl muss zur
Laufzeit umschaltbar sein. `applyPalette()` setzt `--accent` und `--accent-ink`
als Inline-Wert auf `<html>` und schlägt damit beide Themenblöcke in `style.css`,
die nur noch Rückfallwerte tragen.

Der Logoton selbst steht auf dem dunklen Grund nur bei 3:1 und ist dort für
Beschriftungen zu dunkel — im Dunkelmodus läuft deshalb ein aufgehellter Ton
derselben Farbe (`#55A5E7`). `ink` ist die Schrift auf gefüllten Flächen und
wechselt je Ton zwischen Schwarz und Weiß. Wer eine Farbe ergänzt, prüft beide
Richtungen.

Bei `theme: 'auto'` hängt die Wahl am Betriebssystem — dafür liegt ein
`matchMedia`-Zuhörer in `bind()`. Ohne ihn bliebe der Ton beim Umschalten des
Geräts stehen.

`icon.svg`, die PNGs und die Kachel `.card-rail` auf MS Tools sind Lapis. Die
Icon-Adressen tragen `?v=passpunkt` (vorher `?v=topovo`, `?v=lapis`), damit installierte Apps das
alte Icon nicht aus dem Zwischenspeicher weiter zeigen — bei einem neuen Motiv
den Wert ändern, an allen Stellen: `index.html`, `impressum.html`, Manifest, `SHELL_FILES`.

## Icons

Seit Dezember 2026 **Motiv M4** aus `../_design/topovo-icons/v3/` (dort alle Entwürfe, `alle.html`/`gross.html`): drei
Geländestufen in Lapis, getrennt durch schmale **durchsichtige Fugen**, darüber ein **Passpunkt** (zwei weiße Viertel) mit kräftigem weichem Schatten (S6)
statt der Ortsmarke — die sah dem Nutzer zu sehr nach Maps aus. Gewünscht war etwas Durchsichtiges wie das ChatGPT-Icon im
Dock; verworfen nach drei Runden: freigestellte Marke ohne Kachel, ausgestanzte Marken, Passpunkt mit Ring (zu nah am
BMW-Logo), Glaskachel. Davor (November 2026) gefüllt mit weißer Ortsmarke (Motiv D aus `v2/`), angelehnt an Noteshelf 3,
Proton VPN und Bitwarden. `icon.svg` ist die Vorlage, `node werkzeug/icons-bauen.mjs` rastert daraus die PNGs in
`icons/` (kopfloser Firefox, eigenes Profil; ersetzt das Windows-Skript `make-icons.ps1`). Für
maskable und iOS (180) nimmt das Werkzeug die randlose Fassung (clipPath ohne rx) und füllt die Fugen über
`<!--GRUND-->` dunkel (#0a2f55) — Android und iOS füllten Durchsichtiges sonst weiß bzw. schwarz.

Die Kachel auf der Übersichtsseite (`start/index.html`, `.card-rail`) bleibt eine **Strichfassung**
desselben Motivs (Kämme + Marke), weil dort alle Kacheln Strich-Symbole im MESSWERK-Stil tragen.
Wer das Motiv ändert, zieht beide nach.

## Dunkle Karte, Straßen und Ortsnamen: OpenFreeMap über MapLibre

OpenFreeMap gibt es nur als Vektorkarte. MapLibre GL (`vendor/maplibre/`) zeichnet sie in
`#glKarte` **hinter** der Leaflet-Karte und folgt ihr nur (`glNachziehen` in `app.js`). Nicht
als Leaflet-Ebene einbauen: leaflet-rotate dreht die Kachelebene per CSS, eine gedrehte
bildschirmgroße Fläche hätte leere Ecken.

MapLibre zeichnet zweierlei (`glStil`): die dunkle Karte als fertigen Stil, oder ein Bild
(Luftbild, DOP20, Relief) mit **Straßen und Ortsnamen** als Vektoren darüber. Im zweiten Fall
zeichnet MapLibre auch das Bild, und die Leaflet-Grundkarte ist aus (`grundAnwenden`) — nur so
liegen die Straßen zwischen Bild und Bahn-Layer. Die Bilddienste stehen dafür zweimal im Code:
als Leaflet-Ebene in `initMap` und in `GL_BILDER`. Wer einen Dienst ändert, ändert beide.
Ausnahme DOP20 und Relief (Dienste in `LAND_WMS`; DOP20 seit 02.11.2026 alle 16 Länder, Relief
Bayern + BW): Beide Wege holen ihre Kacheln aus `dopKachel(art, …)` — Leaflet über `DopWms` (Canvas,
Option `art`), MapLibre über das Protokoll `land://{art}/{z}/{x}/{y}` (`addProtocol` in `glLaden`).
Je Kachel entscheidet `dopWahl` an `laender-grenzen.json` (VG250 des BKG, 100 m vereinfacht,
Delta-kodiert; neu: `node werkzeug/laender-grenzen-bauen.mjs`): ganz in einem Land durchgereicht,
im 300-m-Saum je Bildpunkt per `dopMaske`, (fast) weiße Bildpunkte von einem anderen Land,
1–2-px-Lücken auf der Grenze aus den Nachbarn (`dopLueckenFuellen`), außerhalb aller Länder
durchsichtig (dann PNG). Ein ausfallender Dienst lässt nur seinen Teil leer. Weit draußen fragen
Länder mit Maßstabsgrenze größer ab (`LAND_MASSSTAB_MAX`: BY, TH, MV; bis 4096 px, darüber vier
Teile der nächsten Stufe in `dopLandPixel` — M-V auf Stufe 6). Die Quellenangabe des DOP20
setzt `dopQuelleErneuern` nach den Ländern im Ausschnitt. SH gibt CORS nur für https frei —
unter localhost fehlt es, auf github.io nicht. **Sachsen-Anhalt kommt seit 30.11.2026 über den Worker**
(`/dop-st`, nur BBOX/Größe/Format, Dienst und Layer fest): Das Geodatenportal schickt bei jeder Anfrage mit
Origin zwei `Access-Control-Allow-Origin`-Zeilen (`*` und die Herkunft), das lehnt jeder Browser ab.
Repariert das Land das, kann `LAND_WMS.dop.st` wieder direkt gehen. Nicht auf „PNG obendrauf" zurückbauen: Das
LGL-Relief reicht deckend über die Grenze und hat Löcher (Ulm-Wiblingen).
Parzellen sind eine `ParzGruppe` aus drei `ParzWms` (BVV; LGL-Flurstücke; LGL-Gebäude mit
`fuellungWeg` und 1024er-Kacheln, weil der Dienst je Abfrage ~2,3 s braucht), je mit `bounds` des Landes.
Straßen und Ortsnamen kamen bis 30.09.2026 als Rasterkacheln von Esri: auf dem Land ab
Zoomstufe 16 leer und auf dem Handy unscharf. Nicht zurückbauen.
**Weit draußen** (02.11.2026): `str-fern` zeigt Autobahnen ab GL-Stufe 4 (bis 8, dann `str-gross`);
`glGrenzen` (mit `prefs.ort`, unter den Straßen) Staaten/Länder ab 0, Regierungsbezirke (admin_level 5)
ab GL 9 — früher haben die OpenFreeMap-Kacheln sie nicht. `land-namen` (place class state) GL 4–8.
In Dunkel ersetzen sie deren eigene Grenzen (`glDunkelErsetzt`, source-layer boundary).
**Kein Esri mehr** (seit 02.11.2026): Das World-Imagery-Luftbild (`sat`) ist raus — Esri verlangt
API-Schlüssel oder ArcGIS-Konto, der Abruf ohne war nur geduldet. Der Knopf „Luftbild“ ist jetzt
`data-base="dop"`; ein gespeichertes `prefs.base = 'sat'` wird in `setBase` zu `'dop'`.
Über der dunklen Karte ersetzen unsere Straßen und Namen deren eigene (`glDunkelErsetzt`,
Bahnlinien `railway…` bleiben). Dafür wird der dunkle Stil einmal als JSON geholt; bis er da
ist, steht die dunkle Karte unverändert.

- Beide Karten liegen nachgemessen auf 0,000 px übereinander — verschoben, gezoomt, gedreht,
  mitten in der Zweifinger-Geste und nach animiertem Zoom. Wer an `glLage` oder den Ereignissen
  dreht, misst das nach (Punkte mit `map.project` ungerundet gegen `gl.project`).
  `map.getCenter()` taugt dafür nicht: Nach `setView` meldet es die gewünschte Mitte, gezeichnet
  ist die auf ganze Pixel gerundete (0,47 px daneben).
- MapLibre wird erst geladen, wenn die Wahl es braucht (`glGebraucht`): rund 1,2 MB. Scheitert das nicht an WebGL
  (`glKaputtNetz`: Netz, lokaler Server kurz weg), versucht `kachelnNeu` es wieder; die Meldung kommt nur einmal (03.12.2026 —
  vorher fehlten Straßen und Ortsnamen bis zum Neuladen).
- **Update nur bewusst:** Version aus der npm-Registry holen, gegen `dist.integrity` (SHA-512)
  prüfen, keine Version nehmen, die erst ein paar Tage alt ist. Am 30.09.2026 so mit 6.10.0
  gemacht. Kopiert werden `maplibre-gl.mjs`, `maplibre-gl-shared.mjs`, `maplibre-gl-worker.mjs`,
  `maplibre-gl.css` und `LICENSE.txt`.
- Der Worker startet als eigene Datei vom selben Ort. Die CSP bleibt dadurch bei
  `script-src 'self'` und `worker-src 'self'` — nicht auf `blob:` oder `unsafe-eval` lockern.
- Im Service Worker: Stil (`/styles/…`) und Kachelbeschreibung (`/planet`) von OpenFreeMap
  „erst Netz", weil sie auf den wöchentlich neuen Datenstand zeigen; Kacheln, Schriften und
  Symbole „erst Cache".

## Tschechien (`cz`, 20.11.2026)

Tschechien läuft als 17. „Land“ durch dieselbe Mechanik: Grenze aus RÚIAN (ČÚZK, Ebene Stat) in
`laender-grenzen.json` (`werkzeug/laender-grenzen-bauen.mjs` holt sie mit), `LAND_WMS.dop.cz` (Ortofoto,
zeichnet in jedem Maßstab), `LAND_WMS.relief.cz` (Schummerung DMR 5G), Parzellen als vierte `ParzWms`
(Katastrální mapa, Ebene `KN`, 1024er-Kacheln wegen des eingestempelten „© ČÚZK“). Alle Dienste mit CORS.
- **Relief CZ als PNG mit Durchsicht:** als JPEG füllt der ImageServer außerhalb schwarz und übergeht
  `BGCOLOR` — `dopUrl` nimmt ein `&FORMAT=` aus dem Dienst, `dopPixel`/`dopLandPixel` legen auf Weiß.
- **Höhe am Punkt** (`hoeheMitLand`): in Tschechien (`inTschechien`, nach der Grenze — der grobe
  Bayern-Rahmen reicht bis Cheb) per `identify` auf dem DMR 5G, angezeigt als „m Bpv · DMR 5G“, sonst
  DGM1.
- **Profil, Höhenfarben, PDF** (20.11.2026): Art `dgm1-cz` am Ende der Kette `dgm1 → dgm1-bw → dgm1-nw → dgm1-cz`
  (`hoehen.js`). Der ImageServer gibt je Kilometer per `exportImage` ein GeoTIFF **schon in UTM 32** heraus
  (Float32, LZW, 128er-Blöcke, Ecke auf dem km, 3,4 MB, ~1,8 s) — liest sich wie die BVV-Kacheln. `offen` = ohne
  Worker, `nurGanz` = keine Teilabfrage (erzeugt, nicht abgelegt). Höhen **Bpv**: `hoehenSystem`/`gelaendeName`
  benennen das in Leiste und PDF. DOM und LoD2 gibt es für Tschechien nicht.
- Profil ohne Gebäude/Oberfläche-Knöpfe, wo es kein LoD2 bzw. DOM gibt (NRW, Tschechien; `profGebKnopf`/`profDomKnopf`).
- Offen: Laserpunkte (DMR 5G/DMP 1G als LAZ in ZIP unter `openzu.cuzk.gov.cz/opendata/…/epsg-5514/`,
  kein CORS, nur S-JTSK/Krovak), Festpunkte (KN-WMS hat Ebenen `bp…`).

## Österreich (`at`, 30.11.2026): Luftbild und Relief

18. „Land“: `LAND_WMS.dop.at` ist kein WMS, sondern das Orthofoto von basemap.at als Kacheln
(`…/bmaporthofoto30cm/normal/google3857/{z}/{y}/{x}.jpeg`, **y vor x**, CORS *, bis Zoomstufe 19, CC BY 4.0
„basemap.at“). `dopUrl` setzt bei `{z}` nur ein (`dopXyz`), `dopBild` nimmt ein 404 eines Kacheldienstes als
weiße Kachel (außerhalb Österreichs gibt basemap.at 404). Das Bild reicht über die Grenze nach Bayern — die
Maske schneidet. Grenze aus OSM (Relation 16239, über polygons.openstreetmap.fr) in `laender-grenzen-bauen.mjs`.
`dopWahl`/`dopQuelleErneuern` überspringen Länder, die in einer (alten, zwischengespeicherten) Grenzdatei fehlen.
Quellenangabe heißt „Luftbild“ statt „DOP20“, sobald CZ oder AT im Bild ist.
**Relief** (`LAND_WMS.relief.at`, `bmapgelaende/grau`): nur bis Stufe 17 (`LAND_XYZ_MAX`), darüber schneidet
`dopLandBlob` aus Stufe 17 und vergrößert. Die Schummerung ist so hell, dass über 80 % der Bildpunkte als „leer“
galten (an der Grenze kam fleckig das BVV-Relief durch) — `LAND_TON` (0,86) dunkelt sie ab. Beide Dienste
liefern über die Grenze hinaus echte Bilder: `LAND_NUR_INNEN` lässt `at` nur in der eigenen Maske zählen.
Noch nicht: Profil/Höhe (Länder-DGM 1 m nur als Download), Kataster.

## Webcams im Wetterbereich (`webcams…`, 20.11.2026)

Kameras von Windy.com (API v3, kostenloser Zugang) unter den Wetterwerten, geholt mit `wetterHolen` an derselben
Stelle, über den Worker: `GET /webcams?lat&lon&km` in `werkzeug/proxy/worker.js`, Schlüssel als **Secret
`WINDY_KEY`** am Worker — nie in die App (Windy verbietet das Veröffentlichen). Der Worker rundet auf 2 Stellen
und lässt Cloudflare 5 min zwischenspeichern; die Antwort geht unverändert durch, gelesen wird sie vorsichtig in
`webcamsLesen` (Form hier ändern, nicht im Worker — der muss sonst neu ins Dashboard).
Pflichten aus Windys Bedingungen: jedes Bild verlinkt zur Kamera bei Windy, darunter „Webcams provided by
windy.com — add a webcam“, Bilder nie größer als geliefert (Vorschau 400 × 224, gezeigt 176 × 99), nichts
weitergeben oder ablegen (der Service Worker lässt Windy durch), Bildadressen laufen nach 10–15 min ab. Die
Bezahlstufe (9.990 €/Jahr) kommt nicht in Frage.
**Als Kartenauflage** `cam` (Knopf `#camBtn` neben Regenradar, in `AUFLAGEN`): ab Zoomstufe `CAM_AB` (9) fragt
`camNachladen` bei `moveend` um die Kartenmitte (Umkreis halbe Diagonale, höchstens 50 km; Windy gibt je Abfrage die
30 nächsten), Symbole bleiben stehen und sammeln sich beim Verschieben; abgedeckte Ansichten fragen nicht neu.
`camSichtbar` zeigt je 40 × 40 px höchstens ein Symbol (30.11.2026, weit draußen lagen sie als Stapel über den Ortsnamen).
`camBlase` holt die Bildadresse neu, wenn die Abfrage älter als `CAM_FRISCH_MS` ist. Windy-Vermerk als Attribution
der Gruppe. Sprechblasen halten seit 20.11.2026 links `seitenBreite()` frei (vorher öffneten sie am Desktop unter der Leiste).
**Player in der App** (`camSpielerAuf`, `#camSpieler`): Tipp auf Bild oder „Zeitraffer ansehen“ bettet `player.day`
von webcams.windy.com ein (CSP `frame-src https://webcams.windy.com`). `urls.detail` führte nur auf Windys Wetterkarte.
In der Android-App (01.12.2026 am Xiaomi geprüft): Der Player lädt im iframe, aber Windys Blättern im eigenen Rahmen
(Zeitraffer 24 h → 30 Tage) und Vollbild öffneten Firefox. Ab APK 1.6 lässt `shouldOverrideUrlLoading` Unterrahmen-Navigation
zu `*.windy.com` im iframe, und `onShowCustomView`/`onHideCustomView` geben echtes Vollbild (Systemleisten aus, Querformat wie bei
Video-Playern — hochkant legte Windy das Bild oben an —, ringsum gleicher Rand nach Leisten, Kameraloch und Eckenradius;
Zurück beendet es und stellt die Drehung zurück). Das Windy-Logo (target=_blank, Hauptrahmen) geht absichtlich nach außen.
Windys Symbole im Player lassen sich nicht anpassen (fremder Ursprung). Das × im Kopf steht in der Flex-Zeile
(`.cam-spieler-kopf .bb-close` statisch) — absolut lief der lange Titel 26 px darunter.

## Eigene Fotos mit Geotag (`fotos.js`, 10.12.2026)

**Seit 11.12.2026 ausgeschaltet** (`FOTOS_AN = false` in app.js, auf Wunsch „vorerst weglassen“): kein Öffnen, kein
Hineinziehen, `#fotoList` und `#fotoFine` hidden, `accept` ohne Bildtypen. Zum Einschalten alle drei Stellen zurück.

Bilder über „Datei öffnen“ oder Hineinziehen: `kmlOeffnen` trennt sie ab (Endung, MIME, sonst Kopf über `istFoto`) und
gibt sie an `fotosOeffnen`. `fotoExif` liest GPS, Höhe, Blickrichtung und Aufnahmezeit ohne Bibliothek (JPEG-APP1,
PNG eXIf, WebP-EXIF-Block, sonst Suche nach „Exif\0\0“ für HEIC). Ohne Ort (auch 0/0) kein Import, Meldung mit den
Dateinamen. Abgelegt in IndexedDB `topovo-fotos` je Foto eine Fassung mit 2048 px langer Seite und ein 112-px-Quadrat
fürs Symbol — nicht das Original. Symbol = das Bild selbst (`.foto-marke`), Blase wie Webcams (Bildfeld fest 240 × 180,
sonst passt das Einpassen nicht), Tipp aufs Bild → `#fotoGross`. In der Dateiliste eine Zeile `#fotoList` für alle
Fotos. **Android:** Ohne `ACCESS_MEDIA_LOCATION` schneidet das System den Ort beim Auswählen heraus — in Chrome nicht
zu ändern, in der APK erst mit Berechtigung + `MediaStore.setRequireOriginal` (nicht gebaut). Ein HEIC, das der Browser
nicht dekodiert (Firefox, Chrome am PC), scheitert beim Verkleinern mit Meldung.

## Ausschnitt und Menü merken (`sicht…`, 20.11.2026)

Nach dem Wechsel zu einer anderen App kam man oft in eine neu geladene Seite zurück (ganz Deutschland). Jetzt:
Ausschnitt samt Drehung immer in `localStorage` (`topovo.sicht`, bei `moveend`, `visibilitychange`, `pagehide`);
offenes Menü und Abschnitt nur bei Rückkehr innerhalb `SICHT_ZURUECK_MS` (30 min, `sichtMenueWieder`) — sonst
startet das Menü wie bisher zu. Mit einem Link (`#r=…`) gewinnt die Suche.

## Abstecken, Parzellenfarbe, Regenradar (Oktober 2026)

- **Abstecken** (`ab…` in `app.js`): Die Zeile oben zeigt beim Standort **kein** KML-Objekt
  mehr von selbst — das war ausdrücklich nicht gewünscht. Ansteuern nur über das Fähnchen bzw. die
  Sprechblase. Eigene Leiste `#ziel` über `#bottom`; `updateBH` zählt beide, gerundet wird erst die
  Summe (einzeln gerundet lag der Standortknopf 1 px unter dem ©-Kasten). Pfeil nach Karte über
  `map.project` (ungerundet) plus Kartendrehung, nach Kompass über `peilung` minus Gerätekurs.
  Antippen des Pfeils schaltet um.
- **Parzellen** (`ParzWms`): immer `…_umr_schwarz` holen und auf Canvas umfärben, Gelb ist
  bitgleich zum Dienst. `farbe` muss in `options` deklariert bleiben, sonst hängt Leaflet es als
  WMS-Parameter an. `tile.complete` wird von Hand gesetzt, sonst räumt `_abortLoading` beim Zoomen
  auch fertige Canvas-Kacheln weg. Farbwahl: lange drücken oder Rechtsklick auf *Parzellen*.
  Das Punktraster der Nutzung (2 × 2 px) filtert `parzPunkteWeg` heraus; `punkte` steht deshalb wie
  `farbe` in `options`.
  **Seit 11.12.2026 färbt `parz-werk.js`** (Worker, holt und färbt, schickt ImageBitmap; dieselbe Datei steht als Skript
  vor app.js und liefert dort `parzFaerbenDaten` für den Rückweg ohne OffscreenCanvas). Auf dem Hauptfaden war es zu träge
  (am Rechner 4 ms je Kachel, Kachel ohne Grafikchip). Ergebnis bitgleich zum alten Weg, auch nach dem Umfärben.
- **Regenradar** (`radar…` in `app.js`, `radar-werk.js`): seit 13.10.2026 **Zahlen statt Bilder** —
  WCS-GeoTIFF (Float32, mm je 5 min, × 12 = mm/h) statt WMS-Kacheln, damit der Zeitregler gleitet
  wie in WarnWetter: Der Worker schätzt je Paar, wohin der Regen zieht, der Shader (`RADAR_FS`)
  schiebt beide Bilder zur Zwischenzeit, mischt und färbt erst dann ein. Nicht auf Überblenden
  zurückbauen — WarnWetter verschiebt (Video vom 11.10.2026, scharfe Kanten, keine Doppelkontur).
  - Zeitachse zuerst, dann die Ebene; Zeitpunkte immer mit `TIME`. Vorhersagen ohne Cache holen und
    nach einer neuen Messung verwerfen (`radarAchseNeu`, im Worker `stand`).
  - **Vorhersagen immer mit `subset=REFERENCE_TIME(…)`** (`radarUrl`). Ohne nimmt der WCS je nach
    Ausschnitt einen anderen Lauf — am 13.10.2026 sprang das Band nach dem Verschieben 22 km.
    Prüfung 4 in `radar-pruefen.mjs`.
  - Die Zeichenfläche (`RadarSchicht`) liegt in der **tilePane** und sortiert sich per z-index wie die
    Kachelebenen (`ordneAuflagen`); die Lage rechnet sie wie `GridLayer._setZoomTransform`. Gemessen
    0 px Versatz nach Schieben und Zoomen, < 0,6 px gedreht.
  - Ausschnitt 2 × die Sicht, mindestens 250 km, höchstens 400 Zellen (`scalesize`); das Raster des
    Dienstes weicht vom angefragten Rahmen ab — **immer die Lage aus dem TIFF nehmen**.
  - Bewegungsschätzung **ohne Strafe für weite Wege**: schon 0,0002 je Zelle und d² verfälschte eine
    Verschiebung von (4, −3) zu (3,74, −2,64). Nach Änderungen `node werkzeug/radar-pruefen.mjs`.
  - **Aussehen gewählt am 13.10.2026:** DWD-Farben, Fläche 45 % (`RADAR_FLAECHE`), an **jeder**
    der 15 Stufengrenzen eine Linie (Farbe der höheren Stufe, × `RADAR_LINIE_TON`, auf
    `RADAR_GRUND_DUNKEL` unverdunkelt). Verworfen: eigene Blaupalette, Linien nur an Hauptstufen.
    `setBase` zeichnet das Radar neu, weil der Linienton am Grund hängt.
  - Braucht WebGL2 (wie MapLibre). `maps.dwd.de` bleibt aus dem Service Worker draußen,
    `radar-werk.js` steht in `SHELL_FILES`.
  - Beim Prüfen im Testbrowser: Ist das Fenster verdeckt, läuft kein `requestAnimationFrame` —
    Abspielen dann mit untergeschobenem rAF testen, Bilder per `readPixels` direkt nach
    `radarZeichnenJetzt()`.

## Messmenü und Querprofil (Oktober 2026)

Messknopf → Menü mit drei Abläufen: *Profil* (`prof…`, Höhen aus `hoehen.js`), *Polygon aus
Punkten* und *Live* (beide `mess…`, unterschieden durch `messArt`). Der Nutzer wollte das Menü
ausdrücklich so — getrennte Abläufe statt eines Modus mit allem; die sonstige Vorliebe für Gesten
statt Knöpfen tritt hier zurück. Messen und Fläche rechnen auf dem Ellipsoid (`ellipsoidAbstand`,
`utm32Hin`), nicht mit `haversine` — die Kugel ist Ost-West 0,31 % zu kurz. Einzelheiten und
Messwerte stehen in der README, hier nur, was beim Weiterbauen nicht übersehen werden darf:

- **Die Kacheln kommen über den Worker `trackpilot-hoehen`** (Cloudflare, Code in
  `werkzeug/proxy/worker.js`, Adresse in `HOEHEN.proxy`). Der Server der BVV gibt kein CORS frei.
  Der Worker ist **nicht** an Git gebunden: Eine Änderung an `worker.js` wirkt erst, wenn sie im
  Dashboard unter *Edit code* eingefügt und bereitgestellt ist. Der Editor dort lief in Brave erst
  ohne Shields.
- **Teilabfragen im Worker mit `cache: 'no-store'`.** Sonst holt Cloudflare beim ersten Bereich die
  ganze DOM-Kachel (bis 64 MB) in seinen Zwischenspeicher: 4,8 s statt 0,19 s.
- **Den Worker nicht in `TILE_HOSTS` von `sw.js` aufnehmen.** Teilantworten (206) kann Cache Storage
  nicht ablegen, und die DGM-Kacheln liegen bewusst in IndexedDB (`topovo-hoehen`, Stores
  `dateien` und `genutzt`): Der Service Worker löscht beim Aktivieren die Caches alter Versionen, der
  Offline-Vorrat wäre bei jedem Deploy weg.
- **Auch auf localhost nimmt die App den Worker auf Cloudflare.** Die CSP lässt nur `https` zu;
  `werkzeug/proxy/lokal.mjs` ist nur zum Prüfen des Workers selbst.
- **Den Höhendienst der BVV nicht einbauen.** Er lässt im Browser nur die eigenen Portale zu (den
  über den Worker zu umgehen widerspräche dem Betreiber), und er liegt ½ m versetzt gegenüber
  GeoTIFF und XYZ. In `werkzeug/hoehen-pruefen.mjs` dient er nur als Gegenprobe.
- **Nach Änderungen an `hoehen.js`:** `node werkzeug/hoehen-pruefen.mjs` — UTM gegen proj4, DGM1
  gegen die XYZ-Fassung, Höhendienst, Kachelgrenze, DOM. Alles muss „ok" melden.
- Die DGM1-Dateien sind nicht einheitlich gebaut (TIFF-Verzeichnis mal am Anfang, mal am Ende).
  Wer den Leser vereinfacht, prüft mindestens 636_5528 und 778_5292.
- **Baden-Württemberg** (seit 13.10.2026): Art `dgm1-bw` springt über `HOEHEN_ARTEN.dgm1.weiter` ein,
  wo Bayern NaN liefert; Bayern hat Vorrang. Daten als ZIP des LGL über den Worker (`/bw/…`), App liest
  Verzeichnis + einen Eintrag per Range und entpackt mit `DecompressionStream`.
  **NRW** (20.11.2026, `dgm1-nw`): GeoTIFF direkt von opengeodata.nrw.de (CORS *, Range geht, Aufbau wie BVV). Das
  Jahr steht im Dateinamen → `dgm-nw-jahre.json` (ein Zeichen je km, `node werkzeug/dgm-nw-jahre-bauen.mjs`, neu bauen,
  wenn NRW neu befliegt — eine falsche Adresse kommt als 404 ohne CORS, also als Netzfehler). Arten mit `adresse`
  (async, null = keine Kachel) statt Worker-Pfad. Wer neue Länder anhängt:
  eigene Art mit `land`, Rahmen in `HOEHEN_RAHMEN`, Quellenvermerk in `PROF_QUELLEN` und `pdfFuss`.
  `hoehenProfil` liefert `quellen` (`['by']`, `['bw']` oder beide) — Leiste und PDF richten den Vermerk
  danach. Das LGL verlangt das Jahr des Datenbezugs in Klammern.
  DOM1 (`dom1-bw`, hinter `dom20.weiter`) ist GeoTIFF mit **Prädiktor 3** (`blockEntpacken`), LoD2 BW in
  1-km-Dateien (`gebaeudeKachel(e, n, 'bw')`, `gebKachelnFuer` liefert `[e, n, land]`). `lglDatei` gibt
  `{ daten, stand }` — stand = Befliegung aus der CSV, nicht das Jahr im Dateinamen; `hoehenProfil`
  liefert sie als `staende`, die Leiste zeigt sie über `domName`. Gebäude-Land im PDF über die
  ALKIS-Kennung (`DEBW…`). Das nDOM1 des LGL ist keine Gegenprobe für das DOM1 (passt nicht zu DOM − DGM).
- **Bayerische Randkacheln sind beschnitten** (573_5361: 875 px, 125 m eingerückt). Der Leser rechnet mit
  `kopf.dl`/`kopf.dr`; die Raster-Lage ist für DGM1 und DOM20 fest (links 0, oben npx − 1).
- **Höhe am Punkt** (`hoehenPunkt`, in der App `hoeheZeile`/`hoeheFuellen`): vom DGM nur Kopf und
  Streifen per Range (`teil`), rund 25 kB. Die Teilkachel liegt im Speicher unter `dgm1-teil/…`, nicht
  im Vorrat; liegt die ganze Datei schon da, wird die genommen. Die Prüfung dafür läuft in
  `hoehen-pruefen.mjs` vor allen anderen — danach läge die ganze Kachel im Speicher.

## Profil am Gleis (Oktober 2026)

Oranger Knopf in der Ergebnisleiste → `gpStart`; Zustand `profGleis`, sonst dieselbe Profil-Engine
(`profRechnen`, `profLeiste`, `profBildSetzen`). Quer: zwei Punkte aus `gleisLage` und `gleisRichtung`;
längs: rund 200 Lagen als Linienzug, `g.kms` gehört zu `profDgm.ecken`.

- **`gleisLage` muss dieselbe Lage liefern wie das Suchergebnis** (Steinpaar A ≤ km < B, Gleisweg aus
  den Kacheln, sonst Sehne — wie `gleisGenau`), nur ohne das Einrasten an Steinen. Wer an
  `resolvePoint`, `gleisGenau` oder `kmEntlangGleis` dreht, prüft beide Richtungen mit dem Rundlauf
  aus der README (Abschnitte *Profil am Gleis* und *Zwei Gleise, zwei Steinreihen*).

## Gebäude (LoD2) und PDF (Oktober 2026)

- **LoD2 kommt über den Worker** (`/lod2/{O}_{N}.gml`, 2-km-Kacheln mit geraden Kilometern), gzip-gepackt
  über `Content-Encoding` im Worker. Auch diese Änderung wirkt erst nach Einfügen im Dashboard.
- `gebaeude.js` hängt an `hoehen.js` (`HOEHEN`, `vorratLesen`/`vorratSchreiben`, `utm32Hin`); Vorrat unter
  `lod2/{O}_{N}` als JSON. Nach Änderungen `node werkzeug/gebaeude-pruefen.mjs` — Vergleich mit dem DOM20
  in der Dachmitte, nicht an Firsten (die rundet das DOM ab).
- `pdf.js` ist ein eigener PDF-Schreiber (Helvetica, WinAnsi, JPEG). Zeichen außerhalb von WinAnsi
  werden zu „?" — „Δ" deshalb im PDF ausgeschrieben. Nach Änderungen `node werkzeug/pdf-pruefen.mjs`.
- Diagramm und PDF teilen sich `profHoehenfenster`, `profZSpanne`, `profAchse` und `profPfad` (der liefert
  `d` fürs SVG und `punkte` fürs PDF). Wer den Maßstab ändert, ändert ihn an einer Stelle.
- Das PDF-Luftbild ist ein GetMap am DOP20-WMS der BVV bzw. — liegt das Gelände nur in BW — des LGL
  (`PDF_DOP.by`/`.bw`, beide mit CORS) — nicht über den Worker. `pdfKarte` gibt das Land zurück.
- **Eine PDF-Seite zeichnet `pdfSchnittSeite` aus einem Schnappschuss (`profSchnitt()`), nicht aus den
  `prof…`-Variablen.** Die Profilmappe (`mappe…`) baut solche Schnitte selbst aus ihrer km-Liste;
  wer der Seite etwas hinzufügt, nimmt es aus `z` — auch `profAchse(L, z)` —, sonst zeigt eine
  Mappenseite die Werte des gerade offenen Profils.
- Das freie Profil hat genau zwei Punkte (`PROF_PUNKTE_MAX`), A und B werden gezogen. Ausdrücklich so
  gewünscht: ein versehentlicher Tipp setzte sonst einen Punkt C.
- Wetter (`wetterHolen`): Open-Meteo mit `elevation` aus dem DGM1 — ohne sie wäre es der Druck auf der
  Modellhöhe, nicht auf dem Gelände.
- DB_REF (`dbrefGk`): nach Änderungen `node werkzeug/dbref-pruefen.mjs`. Die Genauigkeitsangaben im PDF
  (`pdfGenauigkeit`) stammen aus Produktseiten und Metadaten der BVV — keine erfundenen Zahlen
  nachtragen; für das DOM20 nennt die BVV ausdrücklich keine.

## Kilometrierung nach DB InfraGO (Oktober 2026)

`infrago.js` ist die **erste** Quelle für km ↔ Lage; die OSM-Steine (alles darunter) sind nur noch
der Rückfall für Strecken und Kilometer, die InfraGO nicht kennt. Eingehängt an genau fünf Stellen:
`resolvePoint` und `gleisLage` (km → Lage), `kmAnStelle` und `liveKmRechnen` (Lage → km),
`ortSuchen` (Betriebsstellen). Dazu zeichnet `ifgZeichnen` statt der Steine Linie und Kilometer.

- Daten unter `infrago/`, erzeugt mit `python werkzeug/infrago-bauen.py <GeoPackage>` aus den
  Infrastrukturdaten der Mobilithek (CC BY 4.0, Quellenvermerk „DB InfraGO" — steht in ©-Kasten,
  Hinweisen und Kartenattribution). Liegen im Repo, kein Abruf bei DB. Nach jedem Neubau
  `node werkzeug/infrago-pruefen.mjs` (alles „ok") und `VERSION` in `sw.js` hochzählen.
- **Beide Richtungen rechnen mit denselben Längen** (`ifgLaengen`, `ifgAbstand`) und am selben Gleis
  (Achse/Richtungsgleis vor Gegengleis, `IFG_GLEIS_M`). Wer daran dreht, prüft den Rundlauf —
  gemessen schlechtester Fall 0,5 mm. Das Gegengleis ist an einigen Stellen anders kilometriert
  (1902 km 5,8: 1153 m), deshalb nicht „das nächste Gleis" nehmen.
- Index in 0,1-Grad-Zellen, je Kante jede Zelle ihres Rechtecks. Stichproben entlang der Kante ließen
  Zellen aus, und zwei Rundläufe fanden ihre Strecke nicht mehr.
- `IFG_ERR` (2,5 / 6,3 m) stammt aus der Messung an 6271 OSM-Bahnübergängen — keine Zahlen erfinden;
  bei neuem Datenstand die Messung wiederholen, nicht die Konstante raten.
- Fehlgeschlagene Abrufe pausieren `IFG_PAUSE_MS`: Die Live-Anzeige ruft im Sekundentakt.
- **Auflage DB-Netz** seit November 2026 nur Anlagen: Bahnübergänge, Brücken (Signatur mit Geländern),
  Tunnel (gestrichelt, Portale), Betriebsstellen — Strecken und Kilometer aller Strecken hat der Nutzer
  nie gebraucht. Signaturen rechnet `ifgSignatur` in Bildpunkten bei jedem Zeichnen. **`ifgPane` muss in
  `map._rotatePane` liegen** — direkt in der mapPane lag sie unter den Kacheln, bis dahin war von den
  Linien nie etwas zu sehen.
- **Auflage DB-Netz** (`ifgAuflage…` in `app.js`, Daten `infrago/o/`): Knopf `#ifgBtn` wie `#parzBtn` —
  Tippen schaltet, lang/Rechtsklick öffnet `#ifgWahl` (Inhalt aus `IFG_INHALT`, gespeichert in
  `prefs.ifgInhalt`, fehlender Schlüssel = an). Beide Auswahlen klappen **unter** der Reihe
  Straßen/Ortsnamen auf, nicht dazwischen. Linien auf Canvas in `ifgPane` (z 390, unter Steinen und
  Pin). Streckenlinien nicht antippbar (kurzer Tipp liest nichts ab), Anlagen schon. Schilder ohne
  Überlappung (`gesetzt`, `frei`) — nachgemessen mit `getBoundingClientRect`, 0 an fünf Stellen.
- Der Pin zeigt mit `rotate(-45deg)` nach unten, Anker (13, 31) = Spitze. Mit +45° lag sie 18 px
  links und 11 px über der Stelle.

## Steinliste und Gleisweg (Oktober 2026)

- **`e.alle` für die Karte, `e.sorted` für jede Rechnung.** `e.sorted` = `inselnWeg(steineVereinen(e.alle))`:
  Doppelsteine (zwei Schilder am selben Querschnitt) vereint, vertippte Inseln heraus. Beide
  Richtungen müssen dieselbe Liste nehmen — wer irgendwo zum Rechnen `e.alle` nimmt, bricht den
  Rundlauf. `netzSteine` (Kacheln, Live-Anzeige) läuft durch dieselben beiden Schritte.
- **`kanteVerbinden` nicht wegnehmen.** Ohne die Verbindung zweier Punkte auf derselben Kante läuft der
  Weg übers Kantenende; das betraf rund jedes fünfte Nachbarpaar (384 → 542 von 714 mit Gleisweg).
- `wegSuchen` probiert erst die Gleise der eigenen Strecke, dann alle; `wegAusWegen` fällt bei einem
  Umweg über 1,3 × Kilometerdifferenz auf `paarUmGleis` zurück (Steine an verschiedenen Gleisen).
- Vergleichsmessungen mit festem Laden machen (`probe` alle 4 km), nicht mit `coverage`: Die API gibt
  je Abfrage höchstens 200 Steine, und je nach Reihenfolge fehlen sonst einzelne — zwei Läufe sind dann
  nicht vergleichbar. Alt gegen neu lässt sich auf der Live-Seite gegen localhost messen.
- **Die Sprungreihe wird nicht neu gezeichnet** (`#profRahmen` mit `data-ansicht`, nur `#profOben`
  und `#profUnten` wechseln). Sonst verliert ein schneller zweiter Tipp seinen Klick.
- Pfeiltasten: `profTaste` hängt in der Einfangphase, damit Leaflet die Karte nicht verschiebt.
- Ein neues Ergebnis (`renderBottom`) beendet ein offenes Profil.
- Freies Profil: `profVersatz` und `profLinie()` — gerechnet wird immer auf `profLinie()`, nicht auf
  `profPunkte`.

## Koordinatensuche (`projLesen`, Oktober 2026)

Die Suchzeile nimmt Rechts-/Hochwert in UTM 32 und Gauß-Krüger, erkannt an der
Stellenzahl. GK wird immer als DB_REF gerechnet (`gkZurueck`/`tmZurueck`) und steht als
**eine** Zeile da: Als DHDN gelesen lägen dieselben Zahlen in BY/BW höchstens 0,48 m
daneben — die erst gebaute Wahl zwischen DB_REF und DHDN hat der Nutzer am 15.10.2026
zugunsten einer Zeile verworfen. Geografische Grad zeigt die Zeile nicht als Beispiel:
Die gibt dort niemand ein. Nach Änderungen `node werkzeug/dbref-pruefen.mjs` (prüft auch
den Rückweg).

**DXF-Import mit DHDN** (12.11.2026): über BeTA2007 (`dhdnBetaZurueck`, Gitter `beta2007.bin` = PROJ-data
`de_adv_BETA2007.tif` als zwei Float32-Ebenen, in `SHELL_FILES`). Geprüft in `dbref-pruefen.mjs` gegen PROJ (0,6 mm).
Die Koordinatensuche bleibt bei DB_REF (eine Zeile, siehe oben).
**DWG** (12.11.2026): `dwg-werk.js` wandelt im Gerät mit LibreDWG (GPLv3 wie Topovo, `vendor/libredwg/`, gebaut mit
`werkzeug/libredwg-bauen.sh`, Emscripten 6.0.13) nach DXF, dann `dxfParse`. Modul ~8,5 MB, erst beim ersten DWG geladen.
**`-sSTACK_SIZE=8MB` nicht wegnehmen** (sonst DXF ohne Werte). Nach Neubau `DWG_MODUL` in `dwg-werk.js` hochzählen.
DXF/DWG zeigen nur Geometrie (so gewünscht): keine Texte, keine Namen; Attribute stehen in den Daten.

## Tour (`tour.js`, Oktober 2026)

Das ? im ©-Kasten startet sie; beim ersten Start einmal angeboten (`prefs.tourAngeboten`). Die
Tour führt vor, indem sie dieselben Funktionen aufruft wie die Knöpfe: `search`, `merkPunkt`,
`messMenueAuf`, `profStart`/`profGeaendert`/`profEnde`, `gpStart`, `openSheet`/`closeSheet`, `suchAuf`,
`closeSuggest`, `laserEnde` und die Variablen `view`, `profDgm`, `profLaedt`, `profFehler`, `laserAn`,
`laserStelle`. **Wer davon etwas
umbenennt oder neue Funktionen einbaut, zieht die Schritte in `TOUR_SCHRITTE` nach** — sonst
erklärt die Tour eine App, die es so nicht mehr gibt.

- Das ? macht den ©-Kasten 21 px breiter; die Grenze für die Ecken-Anordnung (1010 px) hängt daran.
- **Werkzeug-Touren** (`HILFE` in `tour.js`, Knopf `hilfeKnopf` in `app.js`): das ? links neben dem ×
  in den Leisten von Profil, Profilmappe, Polygon, Live, Abstecken, Route und Laserpunkte (Abstecken ist seit
  v191 nicht mehr zu erreichen — `HILFE.abstecken` bleibt, die Haupttour nennt es nicht mehr). Die Schritte zielen auf
  Elemente der Leisten (`#profBild`, `.prof-ebenen`, `#profWeite`, `#mappeText`, `.ab-richtung` …).
  Wer eine Leiste umbaut, zieht `HILFE` nach — Schritte ohne Ziel fallen still heraus, ein
  umbenanntes Element fehlt dann in der Erklärung, ohne dass es auffällt.
- Das ? braucht 32 px im Kopf der Leiste. Am Gleis heißt das Profil deshalb nur noch „Profil" (Quer
  oder Längs sagt der Umschalter); mit „Querprofil" rutschte das Teilen-Zeichen auf 375 px in eine
  zweite Zeile.
- Beim Prüfen im Testbrowser: Ohne Bildanforderung friert er die 0,25-s-Übergänge von Loch und
  Blase ein, `getBoundingClientRect` meldet dann Zwischenstände. Die gesetzten Werte in `style`
  vergleichen oder vorher einen Screenshot auslösen.

## GPX-Import (12.11.2026, so gewünscht für Wanderrouten)

GPX läuft durch den KML-Import (`kmlOeffnen`): `istGpx` (Endung oder `<gpx` im Kopf) → `gpxParse`, das dasselbe liefert
wie `kmlParse` — Wegpunkte als Punkte mit Höhe (ordner „Wegpunkte“), je Track-Segment und Route eine Linie („Tracks“,
„Routen“) mit Länge (Ellipsoid) und Auf-/Abstieg (5-m-Schwelle gegen GNSS-Rauschen) im Text. Damit gelten Liste, Farbe,
Abstecken, Laserviewer (Linien auf dem Laserboden) unverändert. Datei-Auswahl, Ziehen und Tour nennen GPX mit.
Höhe 0 gilt als keine (Tourenportale wie oberstdorf.de/tramino schreiben überall 0). Tracks **ohne** Höhen bekommen Auf-/Abstieg
aus dem DGM1 an jedem Trackpunkt (`gpxHoehenNachtragen`, nach dem Import im Hintergrund, 2-m-Schwelle, Text „(Gelände, DGM1)“,
Datei danach neu abgelegt) — so gewünscht. Rubihorn (1119 Punkte): 16,6 km, ↑ 1.328 m, in 4,5 s. Linienfarbe aus der
Erweiterung `gpx_style` (`<line><color>`) als `stil.color`. `akte.gpx` (mit abgelegt) macht ihre Linien im Laserviewer zum
**Band** (`o.band`, Breite `max(2, seite/350)` m) — die 1-px-Linie war am Handy kaum zu sehen.

## Festpunkte BW (`fp…`, Oktober 2026)

Auflage `fp` (in `AUFLAGEN`), Knopf `#fpBtn` wie DB-Netz über `auswahlKnopfBinden`, Arten in
`FP_ARTEN`, gewählt in `prefs.fpInhalt`. Daten aus der OGC API des LGL (Beta) mit
`crs=EPSG:25832` — die Koordinaten im Popup sind die gespeicherten, nicht zurückgerechnet. Ebene
`fpPane` in `map._norotatePane` (sonst über den Sprechblasen). Ein Tipp beim Messen fängt den Punkt
(`tippZiel`). Abstecken auf Festpunkte gibt es noch nicht — `abZielSetzen` erwartet KML-Objekte.
Bayern: WMS-Bild der BVV (`fpByLayer`, `fpBayernSetzen`) plus GetFeatureInfo beim Tippen
(`fpBayernAntippen` in `onMapClick`). Nicht auf „Punkte per GetFeatureInfo sammeln und selbst zeichnen"
umbauen — das lieferte je nach Zellgröße verschieden viele Punkte (README).

## Menü (Einstellungen), Oktober 2026

- **Hinweise seit 02.12.2026 kurz** (so gewünscht): oben „Topovo vNNN“ (`#appVersion`, `versionZeigen` liest
  `VERSION` aus sw.js, offline aus dem Shell-Cache — keine zweite Stelle zum Hochzählen), Impressum, Quellcode;
  dann nur Bedienung (Verweis auf Tour und die `?` der Leisten), Mehrere Achspunkte, Genauigkeit. Quellen und
  Lizenzen eingeklappt (`.hw-quellen`). Keine Funktionsbeschreibungen mehr dort — die stehen in den Leisten-Hilfen.
- Reihenfolge: Karte, Wetter, KML, Eigener WMS-Layer, Hinweise. **Seit 30.11.2026 kein Abschnitt „Ansicht“
  mehr:** Automatisch/Hell/Dunkel stehen als „Erscheinungsbild“ (`#themaZeile`) unten in „Karte“, vor der
  Erklärung — der eigene Abschnitt belegte für drei Knöpfe einen Platz in der Symbolspalte. Ein gemerkter
  Abschnitt `ansicht` wird in `sichtMenueWieder` zu `karte`. Alle Knöpfe im Menü sind `.seg-btn` — die großen `.btn` gibt es
  nicht mehr; Regler zeigen ihren Wert (`.slider-val`).
- **Bei offenem Menü treten die Leisten unten zurück** (`body.menue-offen`, `openSheet`/`closeSheet`,
  `updateBH` rechnet sie dann nicht mit). Standort-, Mess- und Absteckknopf schließen das Menü.
- Der Standortknopf ist aktiv in der Signalfarbe; der Standort auf der Karte (`.me-dot`, Kreis, Lot)
  bleibt **blau** — die Signalfarbe trägt schon der gefundene Punkt.

## Desktop-Anordnung ab 1010 px (November 2026)

Ab 1010 px Fensterbreite (Desktop, Tablet quer; nur nach Breite, nicht nach Maus oder Finger):
Symbolspalte `#schiene` ganz links (wie BayernAtlas, 64 px), daneben `.ui` als feste Leiste aus Glas (320 px)
(Glas als `.ui::before` — auf `.ui` selbst würde es die festen Anwendungen an der Leiste statt am
Fenster ausrichten). In der Leiste: Suche, Ergebnis und der über die Spalte gewählte Menüabschnitt
(`schieneWaehlen`, `#sheet[data-nur]`). Anwendungen (Profil, Polygon, Live, Mappe, Abstecken,
Live-Zeile) stehen unten mittig über der Karte, gestapelt von `updateBH` über `--unten`, zwischen Leiste
und Werkzeugleiste. Das **Regenradar oben mittig** (03.11.2026, so gewünscht: kam unten den Werkzeugen in
die Quere); `kartePassen` hält oben seinen Platz frei.
`#bottom[data-art="werkzeug"]` unterscheidet Werkzeug von Ergebnis — wer eine neue Leiste in
`#bottom` schreibt, setzt oder löscht das. Standort, Abstecken, Nord oben rechts;
`#werkzeuge` unten rechts ist seit 06.11.2026 nur noch der **runde Messknopf** (`#werkzeugMessBtn`, 42 px =
`--werkzeug-b`), Polygon und Abstand klappen **nach oben** aus (`#werkzeugMessMenue`), als Pillen aus Glas (Name + Symbol,
rechts bündig, Symbol über der Knopfmitte) — ein eckiger Block „passte gar nicht“, getrennte Namensschilder neben
runden Knöpfen sahen auch nicht gut aus; Messknopf und Messmenü
des Handys sind aus. **Profil und Mappe** stehen als Felder in der Spalte (`#profilSchieneBtn`,
`#mappeSchieneBtn`, `schieneWerkzeug`), ihre ganze Bedienung in der Leiste unter der Suche
(`#bottom[data-art="profil"]`, wie die Route; rollt, wenn sie nicht passt). Steht sie dort, ist ihr Feld gefüllt
(`.gewaehlt`, `werkzeugInLeiste`), liegt ein Menüabschnitt darüber oder ist die Leiste zu, nur getönt — ein Tipp
holt sie dann nach vorn, sonst beendet er das Werkzeug. Zugeklappt ist die Bedienung weg (nicht unten mittig);
`profStart`/`mappeStart` klappen die Leiste auf. Die Tour zeigt am Desktop auf `#profilSchieneBtn`.

**Abstand mit der Maus** (06.11.2026, nach Zeiger `(pointer: fine)` = `MAUS`, nicht nach Breite): Die Linie läuft vom
Start zum Mauszeiger (`messMaus`, Stelle im Kartenbild aus `mousemove`), nicht zur Kartenmitte; `#mitteKreuz` folgt
dem Zeiger unsichtbar (`.maus`) und trägt nur die Zahl, „Mitte“ fehlt. `HILFE.live` hat dafür eigene Schritte. Beim **Polygon** ebenso: gestrichelt vom letzten Punkt zum Zeiger, daneben
die Länge dieses Abschnitts; bei geschlossener Fläche nichts.
Ebenso ohne „lang drücken“ am Rechner: der Street-View-Hinweis ist ganz raus, die Tour sagt dort „Rechtsklick“.

Der Griff `#leisteGriff` mittig an der Kante oder ein Tipp aufs gewählte Symbol klappt die Leiste zu (`leisteZu`, `body.leiste-zu`), jedes Symbol
und jedes neue Ergebnis (`renderBottom`, `showStatus`, `showError`, `showPicker`, `openSheet`) wieder auf.
Glasstufen: Werkzeuge über der Karte `--glass`, Leiste `--glass-dicht`, Spalte `--schiene-grund` — drei
Stufen, damit sich die Flächen voneinander abheben (so gewünscht). Kein Plus/Minus zum Zoomen,
ebenfalls ausdrücklich gewünscht.

**Kopfzeile oben links** (`.marke`, November 2026, wie BayernAtlas/Apple Karten): App-Icon 52 × 52 über
der Spalte (links 6, Mitte 32, Ecken 12 px wie die Knöpfe), daneben „Topovo“ als **Umriss** aus Comfortaa 700
(SIL OFL, mit Unterschneidung, per Kontur etwas kräftiger) — keine Schriftdatei; als HTML-Text hing die Lage
an der Systemschrift (Firefox 3 px tiefer als Chromium). Icon und Name sind ein Zeichen: 16 px Abstand, Name
bündig mit der Außenkante des Suchfelds (74), optisch mittig (Mitte zwischen Versal- und Kleinbuchstabenmitte
auf 32). Darunter 16 px, dann Suche und Spaltenknöpfe (alle 52 × 52) ab `--marke-h` 74. Zugeklappt bleibt der
Name stehen, mit Hof in `--bg`. Nachgemessen per Bildschirmfoto im kopflosen Firefox.

**Tablet hochkant** (600–1009 px breit, hochkant, 30.11.2026): wie Handy quer — Knopfsäule ins Eck, Leisten
mittig höchstens 520 px (vorher 640 px, „Google Maps“ allein fast 400 px breit), Messmenü über der Leiste.
**Profil am Handy quer** (30.11.2026): `#profOben` als Raster, Diagramm links, Regler rechts, Sprungreihe darunter;
Diagramm höchstens `PROF_PLOT_MAX_QUER` (110 px, `profPlotMax`) — sonst rollte die Leiste und deckte die Stelle zu.
**Handy quer** (unter 1010 px breit, höchstens 500 px hoch, 05.11.2026): Knopfsäule ins Eck unten rechts
(`--saeule`, `--grund` wie ab 1010 px), Leisten beidseits um die Säule schmaler, Messmenü über der Leiste.
Vorher rutschte die Säule über einer offenen Leiste unter die Suchzeile. Der Block steht am Ende von
`style.css`, damit er die Breiten der einzelnen Leisten überstimmt.

Die Grenze steht zweimal: in `style.css` („Desktop und Tablet quer“) und als `SEITENLEISTE` in
`app.js`. **Ausschnitte nur über `kartePassen` (statt `map.fitBounds`) und `sichtSetzen` (statt
`setView`/`panTo`) setzen**, sonst landet das Gezeigte unter Leiste oder Anwendungen.

## Aussehen: Apple-Rundung, Glas, Knöpfe ohne Rahmen (November 2026)

Aus einem Vergleich von sechs Stilen (`../_design/stilvergleich/`, außerhalb des Repos) gewählt:
MESSWERK bleibt, aber gerundet und mit Glas. Alles hängt an Tokens oben in `style.css`.

- Rundung `--r` 20 px (Flächen), `--r-knopf` 12 px, `--r-klein` 7 px.
- Glas `--glass` (dunkel .62, hell .5) mit `--blur`, **überall gleich** — Menü, Suche, Radar,
  Leisten. Ein dichteres Menü hat der Nutzer abgelehnt. Hell war .74 zu deckend („das Durchsichtige
  hat es nicht ins Helle geschafft").
- Knöpfe ohne Rahmen: `border: 1px solid transparent` statt weg, damit die Maße pixelgleich
  bleiben. Gewählt = „Ton in Ton“ (seit 11.11.2026, aus fünf Entwürfen gewählt): Fläche `--accent-flaeche`
  (getönt), Rand `--accent-ring`, Schrift `--accent`; die Sammelregel am Ende von `style.css` — wer einen neuen
  gewählten Knopf baut, hängt ihn dort an. Voll gefüllt und Verlauf wirkten im Dunkeln billig; Kartenknöpfe an = getöntes Glas (`color-mix`), nicht
  gefüllt (gefüllt sah „komisch" aus).
- Regler mit rundem weißem Knauf (`--knauf`), kein blauer Klotz. `--warn` kräftiger (#ff9f0a / #d96400).
- Höhenprofil: Fläche mit Verlauf `#profVerlauf` (oben kräftig, unten durchsichtig) — ausdrücklich
  gewünscht, nur in der App, im PDF darf es anders sein. Zeigerschild ohne schwarze Kontur.
- Aufklapp-Animationen (`von-oben`, `von-unten`, `vom-knopf`, `einblenden`, Kurve `--auf`) nur mit
  transform/opacity, sonst stimmen die Höhen in `updateBH` nicht. Die Tour misst nach `animationend`.

**Lesbarkeit und kleine Bewegungen** (24.12.2026, an der Probe `../_design/topovo-bewegung.html` gewählt):

- `data-lesen` auf `<html>` (`lesenSetzen`, app.js) sagt, wo Oberfläche und Kartengrund nicht zusammenpassen:
  `nacht-karte`, `nacht-bild`, `tag-dunkel`, `tag-bild` (`bild` = Luftbild und Relief). Dann bekommen die Glasflächen
  über der Karte (Liste in `style.css`, „Lesbarkeit“ — **neue schwebende Flächen dort eintragen**) hellere bzw.
  dunklere Töne für `--accent`, `--warn`, `--ok`, `--bad`, `--muted`, und das Glas dimmt bzw. hellt auf, was darunter
  liegt (`brightness` in `--blur`) — es wird nicht dichter. Vorher stand Nebentext auf der hellen Karte bei 1,8 : 1,
  jetzt über 4,5. Karte selbst und Laseransicht behalten die normalen Töne. Flächen und Linien nehmen `--accent-ton`
  und `--warn-ton` (immer der normale Ton), nur Schrift und Symbole `--accent`/`--warn`.
- Drücken: `button:active` verkleinert über die Eigenschaft `scale` (nicht `transform`), runde Knöpfe stärker, Zeilen
  und Ziehgriffe gar nicht. Kein `scale` beim Darüberfahren.
- Zu geht es in 0,14 s (`display … allow-discrete`, ältere Browser sofort). `hidden` steht dabei schon, das Fenster
  liegt solange `absolute` an seinem Platz. Wer eine Leiste schließt **und** leert, nimmt `leisteLeeren`; das Menü
  klappt seine Abschnitte erst nach dem Ausblenden zu (`sheetZuklappen`). Ab 1010 px wechselt die Leiste links sofort.
- Menüabschnitte klappen am Handy in der Höhe auf (`::details-content`), Regler und × des Menüknopfs blenden
  ineinander, Quer | Längs gleitet (`.gleitet`, `gpArtSeit`), gesetzter Punkt setzt auf, Sprechblase wächst aus der Spitze.
  `prefers-reduced-motion` schaltet alles ab.

**Feinschliff nach „unslop“** (02.12.2026, v175): Schriftgewichte nur 400/500/600 (600 für kleine Schrift direkt auf
Karte/Luftbild und seltene Betonung), keine Großbuchstaben-Labels mit Sperrung mehr (normale Schreibweise, etwas größer),
`--gap` 12 statt 10 px. Glas, Rundung und Knöpfe ohne Rahmen bleiben (der Skill würde Glas streichen — bewusst nicht).
**Runde Kartenknöpfe am Handy** (unter 1010 px): Laser-, Mess- und Standortknopf in derselben Farbe (`--muted`) und
Strichstärke 1,9; Laser-Symbol per `translate(0 -1.85)` mittig, Lineal neu (auch `#werkzeugMessBtn`). Läuft Messen,
Profil, Mappe oder die Laserauswahl, sind **alle** Kreise der Säule weg (`body.kreise-mess`/`.kreise-laser` aus
`syncButtons`), beendet wird über das × der Leiste. **Nord oben rechts unter der Suchzeile** (wie Apple/Google Maps),
weg bei offenen Vorschlägen, Radar, Routenkopf oder Menü. Verworfen: Nord unten links über dem ©-Kasten, ©-Pille mittig
mit Nord auf der Grundlinie, der aktive Knopf auf die Grundlinie gerutscht.

**Symbole auf Knöpfen** (11.11.2026, so gewünscht): `data-ik="name"` am Knopf, das Symbol kommt als
`::before`-Maske in `currentColor` aus den Regeln `[data-ik="…"]` am Ende von `style.css` (Strich 24er-Raster,
erzeugt aus SVG-Pfaden). Als Pseudo-Element bleibt es stehen, wenn JS den Text per `textContent` tauscht.
`.ik-nur` = nur Symbol (Profil Zurück/Leeren, mit `aria-label`/`title`), `.seg-ik-oben` = Symbol über dem Wort
(Laser-Auswahl, vier schmale Knöpfe). Auch die Tafel der 3D-Ansicht (`laser.js`) trägt sie, samt Symbolen an den
Abschnittsköpfen; der PW-Viewer bekommt Symbole und Verlauf erst mit `topovo-holen.sh` (er lädt `topovo/style.css`). Grundkarte und Auflagen stehen dafür in zwei gleichen Spalten
(`.seg-zwei`); die drei Striche „Auswahl per langem Druck“ stehen hinter dem Wort. Hinweistexte in den Leisten
nur noch knapp (Zustand), die Bedienung erklärt das ? (`HILFE` in `tour.js`).

**Stand 03.11.2026:** Desktop durchgeklickt (Suche, Leiste zu/auf, alle Abschnitte, Grundkarten, Hell,
Profil, Mappe, Polygon, Live, Radar, Route, Tour mit allen 11 Zielen, KML-Import mit sieben Dateien des
Nutzers, ~890 Objekte, und Abstecken mit vorgetäuschtem Standort). KML-Namen brechen zweizeilig nach
„_“/„-“/„.“ um (`<wbr>` in der Liste), am Desktop stand sonst nur „AP_PS-Punk…“. Der Nutzer will Schalter als Knopf in der Symbolspalte, keine Pfeile an Leisten
(der Pfeil an der Werkzeugleiste wurde verworfen), und kein Plus/Minus.

## November 2026, Rückmeldungen vom Handy

- **KML-Farbe „wie Datei"** (`kmlDateiFarben`): erscheint, wenn die Datei eigene Farben trägt; setzt
  `farbeFest: false`.
- **Profilpunkte ohne `autoPan`** (auch Polygon): Leaflet schob die Karte, solange der Finger am Rand
  unter Leiste oder Suchzeile stand — der Punkt landete Kilometer weiter.
- **Ladebalken im Profil**: `HOEHEN.fortschritt` in `hoehen.js` meldet Kacheln und Bytes (gelesen in
  Stücken, `hoehenKoerper`); `profLadeBeginnen`/`profLadeEnde` in `app.js`.
- **× in der Suchzeile** räumt Ergebnis und Strecke weg (außer bei offenem Werkzeug). Hervorgehoben wird
  eine Strecke nur, solange `view.hervor` steht (nur Strecke gesucht).
- **Regenradar**: Ein DWD-Server liefert seit 28.10.2026 eine alte Zeitachse. `radarRefHolen` nimmt nur
  eine Messung ≤ 30 min alt, sonst neu fragen; je Bild bis `RADAR_VERSUCHE` (6).
- **Modell hinter dem Radar** (`modell…`, `MODELL_*`): ICON-EU `dwd__Icon-eu_reg00625_fd_sl_TOTPREC01H`,
  stündlich bis 48 h, in Grad als Float64 geholt (`modellUrl`), im Worker bilinear aufs Raster des
  Radarsatzes gerechnet und durch 12 geteilt (`modellUmrechnen`) — deshalb erst laden, wenn `satz.geo`
  steht. Bilder liegen mit im Satz (`satz.modell` merkt, welche), Paare über `radarPaar` (t0/t1), Bewegung
  nur bei 5 min Abstand. Regler: Positionen −60…120 = Minuten, dahinter `MODELL_BREITE` Einheiten
  (`radarPosZuVersatz`). Abspielen wartet nur auf die drei Radarstunden (`radarSatzFertig` ohne Modell, seit 11.12.2026);
  das Modell lädt erst, wenn jedes Radarbild unterwegs ist, höchstens `MODELL_GLEICHZEITIG` zugleich, Abbruch nach
  `MODELL_WARTEN` — der DWD brauchte für Modellstunden 8–50 s und belegte sonst alle sechs Verbindungen. Ein verworfener
  Satz bricht seine Abrufe ab (`satz.abbruch`). Leiste seit 11.12.2026 dreizeilig im Raster: Regler und Skala gleich breit.
  Der DWD-GeoServer hat keinen Niederschlag aus ICON-D2 (nur ICON-EU, 6,5 km) — darum gröber als WarnWetter.
- Gleisweg und Streckenlinie werden nicht mehr gezeichnet (die Reste davon sind seit 24.12.2026 entfernt).
- **Radarleiste, Aussehen (01.11.2026 abgestimmt):** Abspielknopf rund und in `--accent` gefüllt. Zeitspur
  ein Verlauf mit harten Stufen (`--spur`) in drei Grautönen — Messung, Radarvorhersage, Modell; **kein
  Orange** (abgelehnt). Darunter Marken −1 h / jetzt / +2 h / Ende (`radarMarken`). Legende in den **vollen**
  DWD-Farben; eine Fassung in den blassen Kartenfarben (45 % auf dem Kartenton) gefiel schlechter.
  Mehrere Hintergründe nebeneinander nicht mit Prozent in `background-position` setzen — die rechnet vom
  Rest (Fläche − Bild), die Teile saßen versetzt.
- **DB-Netz** zeigt nur noch Anlagen; Signaturen siehe Abschnitt InfraGO. Lag bis dahin unter den Kacheln.
- **Firefox:** Schieberegler haben dort gut 130 px Mindestbreite — `input[type="range"] { min-width: 0 }`
  steht global, sonst drückt ein Regler in einer Flex-Zeile seine Nachbarn hinaus (die Prozentzahl lag
  unter dem Griff der Leiste). Der Nutzer arbeitet am Rechner mit Firefox (seit 01.11.2026 das deb-Paket
  von Mozilla, kein Flatpak mehr — das Flatpak-Dateiportal konnte keine Dateien aus dem rclone-Laufwerk
  „Google Drive“ lesen). Prüfen ohne seinen Firefox anzufassen: `firefox --headless --no-remote --profile
  <leerer Ordner> --remote-debugging-port 9333` und über WebDriver BiDi (`ws://127.0.0.1:9333/session`,
  `session.new`, `browsingContext.navigate`, `script.evaluate`) messen; danach Prozess beenden, Profil löschen.

## Route mit dem Auto (`route…`, November 2026)

Auto-Symbol in der Ergebnisleiste und „Route mit dem Auto" in den Sprechblasen → `routeOeffnen`. Gerechnet
von Valhalla beim FOSSGIS (`ROUTE_DIENST`, höchstens eine Anfrage je Sekunde, `ROUTE_ABSTAND_MS`); der
Service Worker lässt den Dienst durch. Start: Standort, Tipp auf die Karte, Ziehen oder eine Adresse im
Startfeld (`routeSuchen` über `searchOrt`, Treffer in `#routeVorschlag`). Den Standort nimmt das Fadenkreuz
rechts im Feld (`#routeOrt`) oder „Mein Standort" oben in der Liste bei leerem Feld — einen eigenen Knopf
„Vom Standort" fand der Nutzer nicht elegant. Die Routenleiste hat keinen Google-Maps-Knopf (der Nutzer: den wählt man vor der
Route); in der Ergebnisleiste heißt er nur „Google Maps" („In Google Maps öffnen" brach neben den Symbolen
dreizeilig um). Info und Teilen stehen klein im Kopf neben dem × (`.bb-eck`), unten nur
Google Maps, Route, Profil — so bleibt die Ergebnisleiste auf 375 px bei 136 px.
Aufgebaut wie die Route in Google Maps (Bildschirmfoto des Nutzers, 03.11.2026): oben `#routeKopf` mit Start
(Feld) und Ziel (Punkt an der Strecke), am Handy **statt** der Suchzeile; unten `#bottom` mit
`data-art="route"` (nicht `werkzeug`) als „Mit dem Auto" mit Dauer, Länge, Hinweisen. Ab 1010 px stehen beide
in der Leiste unter der Suche. `routeKopfZeichnen` baut den Kopf nicht neu, solange im Feld getippt wird.
`kartePassen` hält am Handy oben den Kopf und unten `--bh` frei.
**Stopps, Reihenfolge, Google Maps** (03.12.2026, v176, so gewünscht): `routeStopps` (bis `ROUTE_STOPPS_MAX` 5, je
`{ lage, text, name }`) stehen in Fahrtreihenfolge zwischen den Enden; `routeRueck` dreht die Fahrt (Strecke → Ort im
Feld), `routeStart` bleibt immer der Ort im Feld. Valhalla bekommt `routePunkte()`, `routeErg` merkt `rueck`,
`gleisEnde` und `ankunft` (Map Stopp → Sekunden ab Start, aus `legs`, in der Stoppzeile als `.rk-eta`). Einen
Tauschknopf gibt es **nicht** (⇅ auf Wunsch wieder entfernt): Die Zeilen werden überall gezogen, auch im Feld und mit
der Maus (`routeZiehenBinden`, ab 8 px senkrecht, `routeZieht` sperrt das Neuzeichnen), `routeReihenfolge` lässt Ort
und Strecke die Enden bleiben. „In Google Maps navigieren“ (`routeGoogleUrl`, Maps URLs ohne Schlüssel) übergibt
Zufahrt als Endpunkt, Stopps als `waypoints`, ohne `origin` bei „Mein Standort“ — Datenschutz in `impressum.html` nennt
das. „ohne Verkehr, real oft länger“ steht rechts neben den Kilometern (`.route-verkehr`).

## Service Worker: nichts vor dem Ausliefern abwarten (November 2026)

Kacheln und Dateien gehen sofort an die Seite; abgelegt wird nebenher (`nebenbeiAblegen`,
`event.waitUntil`, mit `res.clone()` vor dem Ausliefern). Aufgeräumt wird höchstens alle 20 s je Vorrat
(`trimSelten`). Vorher wartete jede Kachel auf `cache.put` plus `cache.keys()` über 600 Einträge —
gemessen 0,8–1,8 s statt 0,3–0,45 s je neuer Ansicht, in Firefox schlimmer („hängt, dann auf einmal da“).
`vendor/` kommt „erst Cache“ (MapLibre 1,1 MB wurde vorher bei jedem Start neu geholt), Stil und
`/planet` von OpenFreeMap aus dem Vorrat und nebenher erneuert (`vorratDannNetz`).

## Kacheln nach Netzfehler neu holen (`kachelnNeu`, 04.11.2026)

Leaflet und MapLibre fragen eine fehlgeschlagene Kachel **nie von selbst** neu an. Nach dem
Wiederöffnen der App mit noch schlafendem Netz blieb so das Luftbild leer, bis man die Grundkarte
wechselte (nachgestellt: 17 von 17 Kacheln „errored“). Jetzt: ein Init-Hook an `L.GridLayer` merkt
`tileerror` (`_fehler`), MapLibre-Fehler je Quelle in `glFehlerQuellen`; `kachelnNeu` zeichnet
Leaflet-Ebenen neu (`redraw`) und setzt bei MapLibre die Adressen neu (`setTiles` bzw. `setUrl`) —
bei `online`, bei `visibilitychange` und sonst mit Pause 3–30 s. Gilt für alle Ebenen. `dopBild`
wiederholt Netzfehler zusätzlich zweimal. Nicht entfernen: der Fehler zeigt sich nur am Handy.

## Laserpunkte in 3D (`laser…`, November 2026)

Eigener Einstieg (seit 04.11.2026, so gewünscht — nicht im Messmenü): am Handy der runde Knopf `#mapLaserBtn` über dem Messen (Abstecken und Nord eine Stufe höher), am Desktop das Feld „Laser“ `#laserSchieneBtn` in der Symbolspalte unter „Profil“ (Spalte: Suche, Karte, Profil, Mappe, Laser, Wetter, KML, Layer, unten Hinweise; „Ansicht“ seit 30.11.2026 in „Karte“) (`laserStart`, `laserLeiste` in `app.js`), entpackt in `laser-werk.js`,
angezeigt in `laser.js` (Modul, three.js aus `vendor/three/`, laz-perf aus `vendor/copc/`). Einzelheiten
und Messwerte in der README (*Laserpunkte in 3D*).

- **NRW** (18.11.2026): `LASER_LAENDER` in `app.js` (by, nw) trägt je Land Adresse, Quellenvermerk, Klassen, Boden.
  NRW-Kacheln (LAZ 1.2, Format 1, wie die BVV) und das LoD2 (1 km, `gebaeudeKachel(e, n, 'nw')`) kommen **direkt** von
  opengeodata.nrw.de (CORS *, mit Content-Length), Luftbild/Kataster aus den NRW-WMS. Die **Klassen bedeuten dort etwas
  anderes** (20 = letzte Echos ohne Boden, 26 aufgefüllter Boden, 18 Rauschen, keine Gebäudeklasse): `KLASSEN_NW` in
  `laser.js`, Boden `[2, 9, 26]` geht als `boden` an laser-werk.js, laser.js (`info.boden`) und regen.js. Bäume in NRW aus
  (`baumKlassen: []`), Rauschen startet aus. Land je Kachel nach `laender-grenzen.json` (`laserLandVon`) — NRW schickt für
  Kacheln außerhalb ein 404 **ohne** CORS-Kopf, der Browser sähe nur einen Netzfehler. Neues Land: Eintrag in
  `LASER_LAENDER`, Klassen nach der Produktbeschreibung prüfen, nicht raten.
- **Sammelrunde v187** (04.12.2026, 16 Wünsche, so gewünscht):
  - Suchleiste: feine Linie zwischen Strecke und Kilometer (`.field + .field::before`) statt Schatten.
  - Grundkarte als runde Vorschauen (`#grundWahl`, `grundVorschau` über `stilVorschau` wie `kartenstilAuf`), nur
    was es an der Mitte gibt; Relief behält den langen Druck. Menüreihenfolge: … Lokale Dateien, Schnellzugriff,
    Eigener Layer, Erscheinungsbild, Hinweise. „KML“ heißt jetzt „Lokale Dateien“ (Leiste: „Dateien“).
  - „Keine Strecke in Reichweite“ verschwindet nach `MELDUNG_KURZ_MS` (5 s), auch im Live-Modus (`liveGrundZeigen`).
  - Gewählte Anlage: die Signatur selbst leuchtet (`anlageMarke`, `.anlage-marke`), kein Pin; Art-Abzeichen in
    festen Farben (`.tag.art-*`), Felder als `dl.bb-felder`; ±6 m und Art in `.bb-tags`, damit nichts allein umbricht.
    Brücken wachsen ab Zoom 17 auf ihre wahre Länge (`ifgMeterJePixel`, mindestens 14 px). EBR steht bei InfraGO nur
    als Freitext in „Bezeichnung“ — kein eigenes Feld.
  - Wechsel in der Leiste auf eine andere Rubrik beendet Profil und Mappe (`schieneWaehlen`).
  - Laser-Auswahl: Ecken ziehen ändert die Größe (`laserGriffe`, `laserEckeZiehen`; Rechteck mind. 5 m, Rahmen in
    Reglerschritten). Limitbox: gezogen wird relativ zum Greifpunkt (`boxAchsT`, `t0`).
- **Limitbox mit 3D-Pfeilen** (v188, 04.12.2026, so gewünscht: „statisch an der Box“): Seiten- und Höhengriffe sind
  three.js-Pfeile (`pfeileSetzen`, `pfeilGruppe` mit `scale.z = 1/ueber`), die aus der Mitte jeder Fläche nach außen
  zeigen, auf dem Schirm `PFEIL_PX` lang, weiß mit dunklem Rand, gezogen blau. Drehen: waagrechter Ring um den
  Fuß des Hochpfeils (`ringGriff`, Treffer über abgetastete Ringlinie `ringPx`, Drehebene = Deckfläche).
  Verschieben bleibt das Kreuz in der Mitte (HTML). Knopf heißt „Pfeile“. Abgelehnt: runde Knöpfe um die Pfeile
  und im Bild auseinandergeschobene Symbole (v187) — wirkten losgelöst von der Box.
  - Route: leere Stopps löschbar, kein „auf die Karte tippen“ unten mehr.
  - Dunkle Karte: Hintergrund `DUNKEL_GRUND` (#050505), keine weißen Flächen beim Laden.
  - Höhen-Tooltip nennt nur das Land des Punkts (`dgmLand`, `DGM_LAENDER`).
  - CSV-Import (`csvParse`): Kopf und Trenner erkannt, Dezimalkomma, R/H nach Plausibilität; GK fragt das System
    (DHDN Zone 4 vorgewählt), UTM ohne Frage; Ordner nach Code-Spalte. Android „Öffnen mit“ für CSV braucht noch
    eine neue APK.
- **Schnellzugriff** (v183, 03.12.2026, so gewünscht): Einstellungen, letzter Abschnitt `data-sec="schnell"`. `SCHNELL` in
  app.js (loc, mess, laser = feste Knöpfe aus index.html; radar, cam, ifg, stil = `.mapkreis` aus `schnellBauen`),
  `prefs.schnell` von unten nach oben, höchstens 5. Platz per `--platz` (`body :is(...)`, sonst gewann die spätere
  `.maplaser`-Regel). Liste wie Kontrollzentrum: oben gewählt (oben = oben), nur − nimmt heraus, Ziehen sortiert
  (Fingerbindung an `#schnellListe`, nicht an die umgehängte Zeile; der Griff ist ein wirkungsloser Knopf, weil
  Android Tipps aufs nächste antippbare Element rückt). Bei offenem Menü treten verdeckte Knöpfe zurück
  (`schnellMenuePruefen`, ResizeObserver). Kartenstil: `kartenstilAuf` mit runden Vorschauen, nur Karten, die es an
  der Mitte gibt (Landesgrenzen). Radar-Symbol: Regenwolke.
- **Überlagerungen** (v182, 03.12.2026): Webcam-Tipp geht wie alle Marken an `tippZiel()` (Laser, Messen, Profil,
  Route); Player schließt die Blase, Hintergrund 55 % + Unschärfe. `toast()` setzt sich unter Radar/Routenkopf.
  `blasenRand()` für alle Sprechblasen (unten am Handy `--bh`, am Desktop `untenBelegt()`). Nordpfeil am Handy
  bei offenem Radar unter der Leiste (`--radar-unten` per ResizeObserver), quer im Eck. Laserpunkte schließen das
  Radar (`laserRadarVorher`) und öffnen es beim Beenden wieder.
- **Kachelnähte** (v178, Mi 9T Pro, Pixeldichte 2,75): bei krummer Dichte ragt jede Kachel 0,5 px über (`_initTile`-Patch
  in app.js) und bekommt `mix-blend-mode: normal` — mit Leaflets `plus-lighter` wurde der Überlapp zur hellen Linie.
- **Brandenburg** (03.12.2026, v177): `LASER_LAENDER.bb`, je km eine ZIP der LGB (`als_33368-5808.zip`, CORS *, Range,
  Content-Length, dl-de/by-2-0), darin zuerst das LAZ deflate-gepackt (LAS 1.4, Format 6, 100–130 MB) — `lazStrom` in
  laser-werk.js entpackt im Strom (DecompressionStream, endet nach csz) beim Ansehen und beim Speichern. **UTM 33**: intern
  mit Zonenziffer vor dem Rechtswert (33 368 000, `LASER_ZONE`, `lzHin`/`lzZurueck`, `kopfFuer` im Worker) — Kachelnamen
  `33368_5808` kollidieren so nie mit NRW, die km-Rechnung bleibt, die Rückrechnung erkennt die Zone an der Zahl. Luftbild,
  Kataster, Export bekommen den Rechtswert ohne Ziffer und EPSG:25833 (`laserBbox`, `zielPunkt` 'utm33', `LAS_CRS.utm33`);
  DB_REF/DHDN auch GK5 (geprüft gegen PROJ 0,4/0,6 mm). Klassen nicht veröffentlicht — ausgezählt (`KLASSEN_BB`): 0 erste
  Echos/Bewuchs, 1 niedrig, 2 Boden, 20 letzte Echos über Boden; keine Gebäudeklasse → keine Bäume, LoD2 nicht angeschlossen.
  Der LGB-Server ist langsam (0,2–1,5 MB/s gemessen); die Android-Nativ-Stufe greift bei ZIP nicht.
- **Rheinland-Pfalz** (25.12.2026, v202): `LASER_LAENDER.rp`, LAZ je km direkt von geobasis-rlp.de (CORS *, UTM 32, Median
  206 MB, bis 1,2 GB, Server 0,4–1,6 MB/s). Klassen ausgezählt: nur 2 Boden, 20 Objekte. Flurstücke als Geometrie über
  denselben WFS-Aufbau wie NRW (`flurstueckeWfs`), LoD2 2 km ungepackt (bis 197 MB). Grenzt an NRW: Dieselbe Kachel gibt es
  in beiden Ländern mit eigener Datei — es zählt das Land in der Mitte der Wahl (`laserMitteLand`, `laserLandFuer`: Größe, Adresse,
  Speichern), `vorratPruefen` im Worker wirft die andere. Export kennt GK2 (westlich 7,5° O, EPSG 5682/5676). Laden der
  Gebäude zeigt MB (`gebLadeStand`). Presets ohne Gebäudeklasse bzw. Bäume haben eigene Vorschaubilder (`stilBild`).
- **Baden-Württemberg als Ersatz** (03.12.2026, so gewünscht): `LASER_LAENDER.bw.ersatz` = [DGM-Art, DOM-Art];
  `laserLaden` zweigt zu `laserErsatzLaden` ab, `laserErsatzDaten` erzeugt die Wolke ohne Worker aus `hoehenWerte`
  (Abstand ≥ 0,5 m, höchstens `LASER_MAX_PUNKTE`, Boden 2 + Oberfläche 20 wo DOM > DGM + 1 m, Normalen aus der
  Rasterneigung, Bodenraster `gitter` direkt aus dem DGM). Kein Export, kein Speichern (laserErsatzKachel,
  Größe −3). `laserGebaeude` rechnet für BW mit 1-km-Kacheln (war 2 km wie Bayern — nie benutzt, lieferte 0).
- **Sachsen als Ersatz** (03.12.2026, so gewünscht; Laserpunkte hat der GeoSN 2026 zurückgezogen): `LASER_LAENDER.sn`,
  Zone 33 wie BB, Höhenarten `dgm1-sn`/`dom1-sn` in hoehen.js — ZIP je 2 × 2 km aus der GeoCloud über den Worker
  (`/sn/dgm1|dom1/410_5656.zip`, gerade km), darin GeoTIFF 2000² Float32 LZW EPSG:25833, 13–15 MB je Archiv,
  Verzeichnis und Eintrag in Range-Stücken wie beim LGL (`snDatei`). `pixel: 2000`, `zone: 33` (kein Rahmenfilter,
  `tiffKopf` prüft EPSG:25833), Kachelnummer in 2-km-Schritten. `laserErsatzDaten` zieht die Zonenziffer ab. Kein
  Kataster. **LoD2 Sachsen** (v180): Worker `/sn/lod2/…`, `gebaeudeKachel(e, n, 'sn')` liest das CityGML (70 MB entpackt
  in Dresden) im Strom (`zipEintrag(…, true)`); kein HoeheGrund/keine Adressen. `laserGebaeude` rechnet für Zone 33 die
  Zonenziffer ab und auf Kopien wieder drauf. Meldung „keine Bodenpunkte“ unter Achsen/Straßen/Flurstücken nur noch, wenn
  die Linie wirklich durch den Ausschnitt läuft (`aufBodenDrin`) — vorher reichte, dass ihr Rechteck ihn streifte. Bei der Ersatzwolke fehlt der Knopf „Offline speichern“ (stand vorher als „Gespeichert“ da).
  Lokal testen: CSP lässt nur 'self' — Testserver, der App und Worker unter einer Herkunft ausliefert (`/hoehen/…`).
- **Kataster als Linien** (03.12.2026, NRW + Brandenburg, `LASER_FLURSTUECKE` → `info.flurstuecke`): ALKIS vereinfacht —
  NRW-WFS (GML), Brandenburg OGC API (GeoJSON) —, jede Grenze einmal per `aufBoden` auf den Laserboden, Nummern
  (`katNamenSetzen`, nur nah, nach den Straßennamen). „Verdecken“ (langer Druck auf Kataster, gemerkt als `katVerdeckt`)
  nimmt `katLinMatV` (GEB_FS gegen die Tiefe der Punkte wie die Höhenlinien). Bayern hat nur die Parzellarkarte als Bild —
  dort färbt sie weiter die Punkte. `aufBoden` endet am Umriss der Auswahl (`imUmriss`), nicht erst am Quadrat — vorher liefen
  Achsen, Straßen, KML-Linien über den Kreis hinaus. Abschnitt der Tafel heißt „Infrastruktur und Kataster“, die Knöpfe
  tragen Symbole in ihrer Linienfarbe (`.lz-feld.lz-ik`).
- **Kacheln der BVV sind keine COPC** (LAS 1.2, Format 1, Fluglinien-Reihenfolge): jeder Ausschnitt
  lädt die ganzen Kacheln. Nicht versuchen, per Bytebereich nur Teile zu holen — durch den Worker
  kommen weder Größe noch Bereiche an (der BVV-Server gzippt, sobald Cloudflare gzip anbietet;
  `Accept-Encoding: identity` im Worker half nicht). `ohneLaenge` in `laser-werk.js` ist deshalb
  der Normalfall, nicht der Rückfall.
- **Kacheln im Arbeitsspeicher** (`vorrat` im Worker, `LASER_VORRAT`), weg mit `laserEnde`. Nicht in
  IndexedDB oder Cache Storage legen; `sw.js` lässt `.laz` durch, der Worker schickt `no-store`.
- **Offline speichern** (11.11.2026, v120, so gewünscht): nur auf Knopfdruck, ins **Origin Private File System**,
  Ordner `laser`, je Kachel das LAZ unverändert (`speichern` in `laser-werk.js`, eigener Worker
  `laserSpeicherWerk`, schreibt per `createSyncAccessHandle` Stück für Stück erst in `<kachel>.teil`, geprüft mit
  `dateiVollstaendig`, dann `move`). Lesen: Kacheln mit `geraet: true` im Auftrag holt `kachelnHolen` per
  `vomGeraet` vor dem Netz — das Flag setzt nur app.js, der PW-Viewer (`wolke-werk.js`) bleibt unberührt.
  Liste, Löschen, Speicherstand (`navigator.storage.estimate/persist`) in app.js (`laserGeraet…`), Abschnitt
  „Auf dem Gerät“ in der Leiste; Raster: orange in `--warn` gefüllt und umrandet, „gespeichert“; gewählt dazu Rand in der Signalfarbe. Zum Speichern bis
  `LASER_SPEICHERN_MAX` Kacheln wählbar, „In 3D ansehen“ bleibt bei `LASER_KACHELN_MAX` (4). `laserEnde` beendet
  ein laufendes Speichern; liegengebliebene `.teil` räumt `laserGeraetLesen` weg. `mitWiederholung` nimmt seit
  v120 eine Funktion `holen` statt der Ladeparameter. Steht im Datenschutz (`impressum.html`, Speicher auf dem Gerät).
  **Entpackt speichern** (11.11.2026, so gewünscht, Knopf unter „Auf dem Gerät“): je Kachel zusätzlich `<kachel>.pts`
  (Format in `laser-werk.js` bei `entpacktSpeichern`, 15 Byte je Punkt wie der Arbeitsspeicher-Vorrat `entpackt`).
  `ausschneiden` öffnet sie für Kacheln mit `geraet` vor allem anderen (`entpacktOeffnen`): am PC ganz in `entpackt`,
  am Handy (`entpacktMax` 0) in Stücken gelesen. Das LAZ bleibt (Export). Ändert sich das Format, `PTS_FASSUNG`
  hochzählen — alte Dateien gelten dann als nicht da. Löschen einer Kachel nimmt beide Dateien.
  Beim Lesen der `.pts` meldet der Worker `lesen` mit `datei: true` (Leiste: „Entpackt vom Gerät lesen“), `zeiten.ausDatei`/`kacheln`
  steuern „Lesen“ statt „Entpacken“ unter Ausschnitt — vorher stand dort „Entpacken“, und der Nutzer hielt es für einen Fehler.
- **Abbrechen** über `{ art: 'abbrechen' }`: die Entpackschleife gibt alle 2^20 Punkte den Faden frei
  (`setTimeout`), sonst käme die Nachricht nicht an.
- **CSP:** `script-src` trägt `'wasm-unsafe-eval'` — nur dafür (laz-perf). Nicht auf `unsafe-eval`
  ausweiten.
- `laser.js`, `laser-werk.js` und `vendor/three|copc` stehen bewusst **nicht** in `SHELL_FILES`:
  ohne Netz gibt es keine Laserkacheln. `vendor/` legt der Service Worker beim ersten Gebrauch ab.
- Der Rahmen wird über die Pointer-Ereignisse des Pfads gezogen (`laserZiehenBinden`), Lage über
  `map.mouseEventToLatLng` (samt Drehung). Ein Tipp direkt nach dem Ziehen setzt nicht neu
  (`laserGezogen`).
- Bedienung der Ansicht am Handy wie im PW-Viewer: Darstellung links oben, × rechts oben, Messen
  links unten (Distanz, Fläche, Höhe, Löschen), Startansicht rechts unten. **Ab 1010 px wie Topovo**:
  Symbolspalte (Zurück, Darstellung, Messen, Ansicht) und Glasleiste links (`anordnen` hängt Tafel,
  Messwahl und Messleiste dorthin um), Tipp aufs gewählte Symbol klappt zu, die Wolke rückt per
  `setViewOffset` in die freie Fläche. Kein Vollbildknopf (so gewünscht). „Normalen“ ist
  graue Schummerung, nicht die Richtung als Farbe (die war fast überall lila, so verworfen).
  Hintergrund „Verlauf | Schwarz | Weiß“ wie im PW-Viewer („Wie die App“ war unklar); der Verlauf ist
  **immer dunkel**, auch im hellen Modus (hell sah flau aus); `.laser-ansicht` setzt dafür die dunklen
  Glas- und Schrift-Tokens selbst, Messlinien fest in #ff9f0a. Kleine Löcher zwischen Punkten füllt `EDL_FS`. Die Pflichtangabe steht oben mittig (`.lz-fuss`), Bedienung, Kachel, Zeiten in der Tafel (`.lz-info`).
- Lokal: `laser-probe/` (in `.gitignore`) wird vor dem Worker gefragt.
- **Neuere Kacheln sind LAS 1.4, Format 6** (Alpen, Oberfranken, Oberpfalz, Nürnberg …, oft 300 MB bis
  1,9 GB). Punktzahl dort aus dem 64-Bit-Feld (`kopf.anzahl`), nicht aus `getCount()` (liefert 0). Die
  Probekacheln in `laser-probe/` sind LAS 1.2 — wer am Leser dreht, prüft auch eine 1.4-Kachel.
- **Über Cloudflare kamen Kacheln ab einigen hundert MB still abgeschnitten an** (05.11.2026, README).
  `vollstaendig` prüft gegen die Chunk-Tabelle; nicht entfernen, sonst entpackt laz-perf eine halbe Datei.
- **Begrenzung je IP** im Worker (`GRENZEN`, im Speicher, optional Bindung `LASER_GRENZE`): Wer der App
  neue Abrufe über den Worker gibt, prüft, dass ein normaler Gebrauch (Profilmappe!) unter 3000 je 10 min bleibt.
- **Kamera Perspektive | Orthografisch** (wie PW-Viewer): zwei Kameras, `kamera` ist die aktive,
  `steuerung.object` wird umgehängt. Orthografisch braucht eigene Punktgröße (`orthoSkala`) und lineare
  Tiefe in `EDL_FS` (`ortho`-Uniform) — wer an Shader oder Kamera dreht, prüft beide.
- Nach Code-Durchsicht (04.11.2026) behoben: Leiste beim Laden nicht neu bauen (`laserFortschritt`,
  sonst geht „Abbrechen“ verloren), Tipp nur mit einem Finger, `forceContextLoss` beim Schließen,
  Kachel erst nach Kopfprüfung in den Vorrat, `Content-Encoding` → ohne Länge, WebGL2-Prüfung.
- **Netzabbruch:** `mitWiederholung` in `laser-werk.js` wiederholt nur Netzfehler (TypeError), 2…15 s
  oder beim `online`-Ereignis, bis `NETZ_VERSUCHE`; die Kachel lädt von vorn. Unten in der Ansicht
  stehen die Zeiten je Schritt (`zeiten`), um „lädt ewig“ zuordnen zu können.
- **EDL liest mit `texelFetch` an ganzen Bildpunkten** (`EDL_FS`), das Ziel genau so groß wie die
  Zeichenfläche (`getDrawingBufferSize`). Über Bildkoordinaten 0…1 lagen am Handy bei hoher Stärke
  Linien fest im Bild (drehten nicht mit) — nicht auf Flugstreifen schieben, das war es nicht. Dazu
  Float-Tiefe, Nah/Fern eng um die Wolke (`tiefeAnpassen`) und 5 cm `schwelle`.
- **Messen wie Potree im PW-Viewer:** Höhe = Δh zweier Punkte (waagerecht oben, senkrecht am tieferen, Neigung in %),
  Distanz = Linienzug mit Abschnitten und Σ, Fläche mit Seitenlängen; Punkte lassen sich ziehen
  (`messpunktAn`, Einfangphase an der Wurzel vor OrbitControls). Weil das Ziehen jeden Tipp auf einen
  Messpunkt abfängt, schließt `zugEnde` die Fläche (Zug ohne Weg auf dem ersten Punkt) — die Prüfung in
  `messTipp` kam nie zum Zug (bis 05.11.2026). Kleine Schilder, die ein großes (Fläche, Σ, Δh)
  berühren, blendet `bild` aus. Messfarbe `--warn` wie in der App. Regler „Schatten“ (nicht „Licht“), Intensität per Histogrammausgleich (`iRang`).
- **Standort, Luftbild, Gebäude** (05.11.2026, v103): `laserAnsicht` bekommt `utm`,
  `luftbild` (`laserLuftbildUrl`, DOP20 BVV direkt in EPSG:25832, CORS auch für localhost) und `gebaeude`
  (`laserGebaeude` → `gebaeudeKachel`) aus `app.js`. Standort: eigenes `watchPosition` im Viewer (Knopf über
  der Startansicht bzw. „Standort“ in der Spalte), Höhe = Median der Bodenpunkte (2, 9, 23, 24) im Umkreis
  1 m aus `bodenGitter`, ohne Boden dort ausgeglichene Ebene (`ebeneDurch`, 2…32 m, Punkte auf ≥ 3 Seiten) —
  die GNSS-Höhe wird nicht benutzt; geprüft gegen DGM1 (376,00 / 375,99; in fünf Häusern 0,03–0,40 m).
  Die Kamera gleitet nach (`fahrtSchritt`), wenn der Standort in den 15-%-Rand läuft, nicht beim Bedienen
  und 4 s danach (`bedient`).
  Luftbild: höchstens 3000 px je Seite, je Punkt der Bildpunkt darunter, unverändert als sRGB in `farben`.
  Gebäude: nur Dachflächen gelesen, Wände unter Dachkanten, die kein zweites Dach teilt, bis `gr`; nur
  Gebäude mit Mitte im Ausschnitt. Gezeichnet **nach** dem EDL-Bild halb durchsichtig (`GEB_FS`), verdeckt
  von Hand gegen die Tiefe der Punkte mit 0,3 m Spielraum (sonst zersieben die Dachpunkte das Dach).
  Quellenangabe oben setzt `quellenNeu` nach dem, was geladen ist.
- **Auflagen** (05.11.2026): Streckenachsen der DB InfraGO (`laserAchsen`, alle Abschnitte jeder Strecke, die
  den Rahmen berührt — parallele mit), sichtbare KML-Objekte (`laserKml`, ohne KML-Höhen) und die gesuchte
  Stelle (`laserZiel`, Knopf „3D“ `#laser3dBtn` in der Ergebnisleiste → `laserAufErgebnis`, „In 3D“ im gesetzten
  Punkt; beide über `laserAufStelle`, wo es Laserpunkte gibt). Seit 24.12.2026 öffnet das nur die Tafel mit dem Kreis
  um die Stelle, geladen wird erst mit „In 3D ansehen“ (so gewünscht) — `laserLaden()` dort nicht wieder anhängen.
  Der Radius lässt sich auch an vier Griffen am Kreis ziehen (`laserEckeZiehen`, wie Rechteck und Rahmen).
  **Polygon** (v200): jede Ecke ist ein Griff; ab der dritten Ecke ist `laserUmriss` eine Kopie von `laserEntwurf`
  (`laserPolygonOffen`), 3D geht dann ohne Schließen. Beim Zeichnen ist die Fläche nicht ziehbar, Tipps darin setzen Ecken.
  **Auswahl außerhalb des Bilds** (`laserWeg`, bei `moveend`): statt „In 3D ansehen“ steht „Zur Auswahl“ / „Hier neu wählen“,
  bei Kacheln, die nur zum Teil weit weg liegen, „Nur die hier“.
  `laser.js` legt alles alle 1 m (Ausschnitt > 300 m: 2 m) per `bodenHoehe` auf den Laserboden, ohne
  Tiefentest (sichtbar unter Bäumen); ohne Boden im Umkreis von 32 m setzt die Linie aus. Schalter unter
  „Auflagen“ in der Tafel. Kleine Schilder, die ein großes berühren, treten über alle Gruppen zurück (`bild`).
- **Gipfel** (11.11.2026, so gewünscht): auf der Karte Auflage `gipfel` (`#gipfelBtn` unter Straßen/Ortsnamen, `glGipfel`,
  Ebene `mountain_peak` der OpenFreeMap-Kacheln, nur peak/volcano, Dreieck aus `glGipfelBild` über `styleimagemissing`;
  `glVektorAn()` fasst str/ort/gipfel zusammen). Im Viewer `laserGipfel` (über `ofmImRechteck`, Stufe 14) als `info.gipfel`:
  Schalter „Gipfel“ unter Auflagen nur, wenn im Ausschnitt welche liegen; Schild Name + Höhe (OSM `ele`, sonst Laserboden)
  mit Dreieck darunter, kein „Boden“. Ist die gesuchte Stelle ein Gipfel (≤ 40 m), wird ihr Schild zum roten Gipfelschild.
- **Mehrere Kacheln gleichzeitig entpacken** (11.11.2026, nur PC): `LASER_PARALLEL` (höchstens 4, ein Kern frei; Handy 1)
  → `entpackenParallel` in laser-werk.js startet je Kachel einen Hilfs-Worker (dieselbe Datei, Aufträge `teilEntpacken` +
  `teilDaten` mit Kopie des LAZ), Felder kommen übertragen zurück. Scheitert einer, entpackt der Haupt-Worker die Kachel
  selbst. Gilt nur für Kacheln, die in `entpacktMax` passen (vorher reserviert). Gemessen 613+614_5478: 22,1 → 12,2 s.
  **Überlappend** (seit dem Abend des 11.11.): `entpackPool` statt `entpackenParallel`; `kachelnHolen` ruft `jeKachel` nach
  jeder geladenen Kachel, `ausschneiden` gibt sie dort gleich in den Pool (Platz über `reservieren`), während die nächste lädt.
  Der Pool meldet erst nach `alleGeladen()`, beendet wird er im äußeren `finally` (`pool.ende()`).
  Beim Abbrechen erfüllt `stopp` **auch die laufenden** Versprechen mit null — sonst hing der Worker nach einem Abbruch im
  Entpacken für immer (abbruch blieb gesetzt, jeder neue Auftrag wurde still verworfen). Geprüft: Abbruch beim Laden, beim
  Entpacken, danach Neuladen.
  **Handy überlappend** (11.11.2026): ohne entpackten Vorrat schneidet `ausschneiden` jede Kachel gleich nach ihrem Download
  (`einreihen` → `kette`, über `jeKachel`), im selben Worker abwechselnd, ohne zweite LAZ-Kopie. Ausdünnung dann **je Kachel**
  (`schrittFuer`: Budget nach Flächenanteil am Ausschnitt, Punktzahl aus dem eigenen Kopf) — bei verschiedener Dichte zweier
  Kacheln ein Dichtesprung an der Grenze. Während des Ladens schweigt das Schneiden (`stillLesen`) und gibt den Faden öfter frei
  (`LESEN_TAKT`). Endet das Laden mit Fehler/Abbruch, beendet `vorbei` die laufenden Schnitte, bevor der Fehler hinausgeht.
  Nicht mit Höhengrenze (dort passt sich der Schritt beim Lesen an). Die Schneideschleife ist dafür `schneiden(q, t, von)`.
  Paralleler **Download** bringt nichts (gemessen: 1 Verbindung 10,5 MB/s, 2: 8,9, 3: 11,3 — die Leitung ist voll).
- **In Stücken auf allen Kernen** (12.11.2026, v138, **nur Android-App**): Auftrag `stuecke` (app.js `laserStuecke()`, Hilfs-Worker
  = Kerne − 1, höchstens 7; im Browser und im PW-Viewer 0 → alles wie vorher). `chunkTabelle` liest die Chunk-Tabelle der LAZ
  (LASzip-Arithmetikdecoder nachgebaut, laz-perf gibt sie nicht heraus; Probe: Ende der Stücke = Tabellenanfang), je 4 Stücke
  (200 000 Punkte) entpackt ein Hilfs-Worker (`stueckPool`, Auftrag `'stuecke'`) mit `ChunkDecoder` und schickt nur Punkte im
  Rechteck zurück; `stueckeSchneiden` gibt sie in Dateireihenfolge an `nimm` — Ergebnis bitgleich zum Durchgang (geprüft 1.2 und
  1.4, überlappend, Polygon, Höhengrenze). Am PC (2 Kerne) 11,9 → 5,2 s je Kachel. **Nach `ChunkDecoder.open` sind die
  Heap-Sichten abgelöst** (Speicher wächst) — `gruppeEntpacken` holt sie neu. Der Vergleichsschalter ist seit 17.11.2026 weg (entschieden für „Nativ“).
  Am Xiaomi (8 Kerne) gemessen: Entpacken 12,2 → 2,6 s (1.2) und 15,7 → 3,4 s (1.4).
- **Stufe 2 „Nativ“** (12.11.2026, v140, APK 1.4, so gewünscht; seit 17.11.2026 (v142) in der App **immer an**, ohne Schalter —
  der Nutzer fand es am Handy spürbar schneller, gemessen ist es dort nicht): app.js hängt bei „Nativ“ `?nativ=1` an die Kachel-Adresse der Weiterleitung; die App (`Nativ.java`,
  `shouldInterceptRequest` für Seite/Worker und `ServiceWorkerClient`) holt die Kachel selbst, reicht sie durch und schreibt eine
  Kopie in `cache/laser/` (bis 2 GB, älteste zuerst weg). Dann fragt `nativSchneiden` in laser-werk.js `…/_nativ/schneiden?kachel=…&X0=…`;
  `libtopovo.so` (`android/nativ/laser_nativ.cpp` + laz-perf 3.4.0 C++) entpackt auf allen Kernen und gibt die Punkte im Rechteck
  binär zurück (Kopf „TPN1“, je Punkt 15 Byte). Ohne Kopie/Bibliothek/bei Fehler vor dem ersten Punkt: Rückfall auf „Alle Kerne“.
  `sw.js` lässt `/_nativ/` durch. Geprüft am PC: nativ bytegleich zu WASM (1.2 und 1.4), pro Kern 1,2–1,5 × schneller; Lesen der
  Antwort in der Seite bitgleich (Punkte, Raster, Normalen), Rückfall bei 404. Offen am Gerät: ob die WebView die Abrufe aus dem
  Worker wirklich an `shouldInterceptRequest` gibt, und die Zeiten.
  **01.12.2026 am Xiaomi gemessen** (614_5478, 10,4 Mio. Punkte, ganze Kachel): Ja, die Abrufe kommen an; die App behält ihre
  Kopie, ein zweites Laden braucht 0,4 s statt 6–26 s Download. Entpacken nativ 1,5 s, aber die 156,8 MB Antwort kamen nur mit
  27 MB/s in 2,4-KB-Häppchen: `Schnitt extends InputStream` überschrieb `available()` nicht (immer 0). Ab APK 1.6 reicht es an
  die Datei durch → 0,8 s statt 5,8 s. Damit je Kachel gesamt Nativ 4,8–5,3 s gegen Alle Kerne 8,6–8,8 s (Lesen 3,1–3,8 gegen
  2,4–2,6 s, der Rest ist `nimm` in JS), Renderer-Spitze ~0,5–0,6 statt ~0,9 GB. 9 Kacheln: 113 s (fast nur Download), App
  632 MB, Renderer 739 MB, kein Low-Memory-Kill, Ansicht flüssig. Wer neue `InputStream`-Antworten baut: `available()` mitgeben.
- **Normalen auf allen Kernen** (12.11.2026, überall, nicht nur App): `normalenParallel` teilt die Fläche in Streifen von
  Gitterzeilen mit gleich vielen Punkten, Hilfs-Worker (Auftrag `'normalenTeil'`) bekommen ihren Streifen plus eine Zeile Rand.
  Bitgleich zu `normalenRechnen` (Nachbarn je Zelle in Index-Reihenfolge, Gitterlage vom Ganzen) — den ruft der PW-Viewer
  weiter direkt. Ab `NORMALEN_PARALLEL_AB` Punkten, sonst und bei Fehlern wie bisher allein. PC: 2,5 → 1,7 s.
- **Darstellung „Gelände“** (11.11.2026, so gewünscht): Bodenraster aus **allen** Bodenpunkten, gefüllt in `nimm` vor der
  Ausdünnung (`gitterAnlegen`/`gitterFertig` in laser-werk.js; `LASER_GITTER` Handy 1 Mio., PC 4 Mio. Zellen → 0,5/1/2 m).
  Lücken über eine Pyramide bilinear gefüllt, ohne Bodenpunkt im Umkreis ~32 m bleibt es leer (art 2). In laser.js
  instanziert gezeichnet (`GEL_VS`/`GEL_FS`, Kachel `GEL_P` 64, Höhe aus RG32F-Textur), Farbe nach der Färbung der Punkte,
  Bodenpunkte dann aus (`bodenAus`), Antippen/Messen trifft die Fläche (`gelaendeAn`, Strahl in halben Zellen). Der Regen
  baut weiter sein eigenes Raster. PW-Viewer schickt kein `gitterZellen` → kein Umschalter.
- **Limitbox** (11.11.2026, „Box mit Griffen“ gewählt statt Höhenscheibe): Abschnitt „Limitbox“ in der Tafel, Aus | Innen |
  Außen, Griffe ein/aus, Neu setzen. Quader um die Hochachse drehbar (`box` in laser.js), ausgeblendet im Shader
  (`boxModus`, `boxMitte`, `boxHalb`, `boxRot` — Punkte und Gelände teilen die Uniforms), `boxZeigt` für Antippen/Messen.
  Griffe: Seiten weiß (Achse zum Sehstrahl, Gegenseite bleibt), Mitte blau (waagerecht verschieben), Drehgriff blau außen
  an der Ostseite. Ziehen in der Einfangphase an der Wurzel **vor** den Messpunkten (`stopImmediatePropagation`). Wird
  nicht gemerkt. Auflagen: einfache Materialien über sechs Schnittebenen (`boxEbenen`, Weltkoordinaten mit Überhöhung,
  `renderer.localClippingEnabled`, gesetzt in `boxKlippen` vor dem Zeichnen; außen = Normalen nach außen + `clipIntersection`),
  LoD2 und Höhenlinien über dieselben Uniforms in `GEB_FS`, Schilder der Auflagen über `boxZeigt`. Den Export schneidet sie nicht.
  **Dichter laden** (11.11.2026, bei „Innen“): laser.js schickt Box-Ecken (UTM32), Höhengrenze (NHN) und Kamera über
  `info.dichter` an `laserLaden(auswahl)` — Kacheln aus `laserUmrissKacheln`, Bereich = Quadrat um die Box, Umriss wie beim
  Polygon. Der Worker nimmt `zGrenze` und dünnt dann **beim Lesen** aus (`verdichten`: über max jeden zweiten weg, Schritt × 2),
  weil die Flächenschätzung die Säule über/unter der Box mitzählt. Die alte Ansicht bleibt bis zur neuen und wird ohne
  Zurücknehmen der Wache ersetzt (`laserTausch`); „Ganzer Ausschnitt“ (`info.ganz`) lädt ohne auswahl. Probekachel 613_5478:
  jeder 7. → alle 1,49 Mio. in der Box, 3,6 s.
- **KML-Höhen mit DB_REF-Aufschlag** (11.11.2026, Kempten 53,7 m, 5904 50,3 m zu hoch): Das Vermessungsprogramm nimmt die
  NHN-Höhe als Bessel-Ellipsoidhöhe und rechnet DB_REF → WGS84. `dbrefEllAufschlag` (app.js) gibt den Aufschlag je Punkt,
  `kmlBauen` zieht ihn je Datei ab, wenn der Median Höhe − Aufschlag − Laserboden innerhalb ±3 m liegt (Hinweis im Viewer).
  Echte ETRS89-Ellipsoidhöhen (+ Geoid ~48 m) erkennt das nicht.
- **Vorhang** (v203, 26.12.2026, nach einem Reel): Senkrechter Regler im Bild (`.vorhang` in style.css), nichts davon wird gemerkt.
  „Boden freilegen“ (`vorhangSetzen` in laser.js, Knopf unter Punkte): links alles, rechts nur der Boden — Punkte über `vorhang` in
  `PUNKT_VS`, Gebäude und Bäume über `vorhangPx` in `GEB_FS`. Alle `GEB_FS`-Materialien brauchen `vorhangPx` ausdrücklich (sie teilen
  sich ein Programm, sonst gilt der Wert des zuletzt gezeichneten). Ist über dem Boden nichts an (Relief, Neigung), zeigt er links
  trotzdem alles (`vorhangAlle`), Bewuchs grün. Solange er an ist, wirft nur das Gelände Schlagschatten.
  „Vergleich“ (`vergleichUmschalten` in app.js, Menü Karte): zweite `DopWms`-Ebene über der Grundkarte, per clip-path beschnitten;
  Straßen und Namen (MapLibre) gibt es dabei nur links.
- **Schlagschatten und Preset Relief** (v201, 25.12.2026): `SONNE_GLSL` + `schattenRechnen()` in laser.js. Ein Durchgang über das
  Bodenraster je Sonnenstand (20–70 ms bei 1,4 Mio. Zellen am PC), Textur mit Schattentiefe am Boden und Obergrenze des Schattens —
  damit gilt sie auch für Punkte, Bäume und Häuser. Werfer: Boden und was zu sehen ist; Leitungen/Einzelpunkte nicht.
  Schalter „Schlagschatten“ mit Sonnenrichtung und -höhe unter Licht. Nur mit Bodenraster (nicht PW-Viewer).
  Vorschaubilder der Presets: `icons/presets/*.webp` (276 × 162, Kacheln 613/614_5478), feste Bilder.
- **Preset Realismus** (30.11.2026, so gewünscht): Schatten 35 %, Kanten 15 %, Verdeckung an (vorher alles aus — wirkte flach).
  Mit Dach „Luftbild“ sind die Wände deckend (Putzton) und die Gebäude gehen **vor** `EDL_FS` ins Bild der Punkte
  (`gebZielMat`, Define `IM_ZIEL` ohne Sampler `tiefe` — sonst Rückkopplung mit dem eigenen Ziel), damit Kanten und
  Verdeckung auch an ihnen wirken; auf dem Schirm dann nur noch ihre Tiefe (Auflagen hinter Häusern), Kantenlinien weg.
- **Bäume mit LDBV** (30.11.2026, so gewünscht — die erkannten waren viel zu viele): in Bayern holt `laserBaumpunkte` (app.js)
  aus der Vektor-Webkarte des LDBV (`LDBV_VEKTOR`, Stufe 15, CC BY 4.0, CORS *) die Einzelbäume (`Vegetationspunkt`, klasse
  „Baum“, `hoehe`) und die Waldflächen (`Vegetationsflaeche` Laub-/Nadelholz). `baeumeFinden(amtlich)`: außerhalb des Waldes
  nur LDBV-Bäume (Krone aus dem Kronenmodell, ohne hohen Laser dort weggelassen), im Wald weiter die Erkennung — das LDBV
  führt Einzelbäume erst ab etwa 5,5 m und nie im Wald. Scheitert der Abruf, alles erkannt wie vorher. NRW: nur Erkennung.
  614_5478: 4754 → 4341 Bäume (598 amtliche), der Rest steht im Wald.
- **Punktzahl** („… Punkte · jeder n.“) steht immer unter der Quellenangabe (`.lz-fuss-punkte`). **Punktgröße** bis 4 m;
  gemerkt als `groesseRel` (Verhältnis zum Punktabstand), nicht in Metern — sonst blieb sie bei vier Kacheln zu klein.
- Namensnennung CC BY 4.0: `LASER_QUELLE` (unten in der Ansicht, mit „ausgeschnitten und
  ausgedünnt") und `LASER_ATTR` (Kartenattribution, solange Laserpunkte offen ist).
- **Tafel, Effekte, Straßen, Export getrennt** (06.11.2026): Tafel oben fest „Punktgröße“, darunter
  `<details class="sheet-sec">` (Färbung, Effekte, Klassen, Auflagen, Ansicht, Ausschnitt) — so gewünscht,
  sie wurde zu lang. Effekte frei kombinierbar: Schatten/Kanten (Regler), *Verdeckung* (SSAO im `EDL_FS`,
  Uniform `verdeckung`), *Kugeln* (Define `KUGELN`, schreibt `gl_FragDepth` — nur dann, sonst ist die frühe
  Tiefenprüfung weg), *Höhenlinien* als echte Linien (`hoehenlinienBauen`: Bodenraster 1/2 m, Lücken gefüllt,
  geglättet, Marching Squares, verdeckt über `GEB_FS`); Punkte einfärben fand der Nutzer schlechter.
  „Neigung“ ist eine Färbung. Zwei-Spalten-Raster: `breitSetzen` zählt nur sichtbare Knöpfe
  (`:nth-child` zählte ausgeblendete mit). Klassenliste heißt `.lz-klassenliste` — nicht über `.lz-klassen`
  greifen, das trifft auch Effekte/Auflagen. *Straßen* (Auflage): `laserStrassen` in `app.js` liest die
  OpenFreeMap-Vektorkacheln (Stufe 14, `mvtLesen`, Ebenen transportation/transportation_name, ohne Tunnel),
  drei Stufen in Gelb (`STR_FARBEN`), Namen höchstens 40. Export „Boden + Rest“: `lasBauen` mit `getrennt`
  schreibt in einem Durchgang zwei LAS (`_boden`, `_rest`) — für ReCap (je Datei ein Scan, in Civil ausblendbar).
- **07.11.2026 (v118):** Einstellungen der Ansicht in localStorage (`topovo-laser-einst`, PW-Viewer eigener Schlüssel;
  `einstStand`/`einstAnwenden`, gespeichert in `schliessen` und bei `visibilitychange`). Zurück-Geste: Wache im Verlauf
  (`wacheAuffuellen` in app.js, Karte 1 Eintrag, 3D-Ansicht 2; aufgefüllt nur bei `pointerup`/`keydown`, weil Chrome
  Einträge ohne Nutzerzutun überspringt) — `updateHash` muss `history.state` behalten. Größe 1000 m = ganze Kachel
  (`laserGanzeKachel`, `laserBereich` rastet ein). Quellenzeile am Handy kurz (`info.quelleKurz`, Tipp klappt auf).
  Dächer im Luftbild (`DACHBILD`-Define nur am Flächenmaterial der Gebäude — ein zweiter Sampler in GEB_FS ohne Wert
  läge auf derselben Einheit wie `tiefe`). KML-Punkte auf eigener Höhe (`hoehe` aus `kmlGeo`, z = 0 gilt als keine).
- **Ansicht als PDF** (30.11.2026, `ansichtPdf` in laser.js, Festpunktübersicht A4 quer mit KML-Nummern und Legende): am
  Desktop im Export. **Am Handy** (01.12.2026 so gewünscht) hängt `anordnen()` denselben `.lz-pdf-teil` als eigenen Abschnitt
  `details[data-abschnitt="pdf"]` ans Ende der Tafel (Einstellungsknopf) — der übrige Export bleibt am Desktop. Fertig geht das
  PDF dort über `navigator.share` (in der App die Brücke) in den Teilen-Dialog, scheitert das, als Download. Am Xiaomi geprüft.
  Der PW-Viewer hat kein `PdfDokument`, dort fehlt der Teil samt Abschnitt.
- **Der PW-Viewer zeigt seine Drohnenwolken mit demselben `laser.js`** (seit 06.11.2026, Kopie in
  `../pw-viewer/topovo/`, geholt mit `pw-viewer/werkzeug/topovo-holen.sh`; dort `wolke.html` und
  `topovo/wolke-werk.js`, der `laser-werk.js` per `importScripts` lädt und dessen `onmessage` ersetzt).
  Deshalb ist in `laser.js` alles Topovo-Eigene nur da, wenn `info` es mitbringt (`luftbild`, `gebaeude`,
  `achsen`, `kml`, `exportieren`, `utm`); dazu `info.titel`, `unterzeile`, `datenName`, `zurueck` und
  `d.rgb` (Färbung „Farbe“). Normalen darf der PW-Viewer nachreichen (`d.normalen` null, `info.normalen`
  als Promise). Wer `laser.js`/`laser-werk.js` ändert, holt die Kopie neu und prüft `wolke.html`.

- **Regen** (`regen.js`, 06.11.2026, v110; Vorbild: Video von „CutSheetRX“). Ab 1010 px Feld „Regen“ in der Spalte,
  am Handy runder Knopf `.lz-regen-knopf` über dem Messen mit eigener Tafel `.lz-regen-tafel` — `anordnen` hängt
  denselben Abschnitt `[data-bereich="regen"]` um; beim Start klappt die Tafel am Handy zu, der Knopf leuchtet.
  Am Handy stehen Knöpfe und Kennzahlen (`.lz-regen-knoepfe`, `.lz-regen-werte`) unten in `.lz-regen-leiste`
  zwischen Messen und Startansicht (v111, Bildschirmfoto des Nutzers) — da, solange die Tafel offen ist oder ein Regen
  läuft/steht; Tipp auf die Kennzahlen klappt sie auf die Zeit zusammen (Pfeil `.lz-klapp` neben der Zeit, v112 —
  ohne ihn fand der Nutzer das Klappen nicht); beim Messen tritt die Leiste zurück (CSS).
  **Regen-Modus** (`regenModus`, v113, so gewünscht): beginnt beim Öffnen (Knopf/Abschnitt, `regenOeffnen`) und
  zeigt dann gleich das Geländemodell; die Leiste unten bleibt bis „Beenden“ stehen (verschwand sie mit der Tafel,
  fand man den Start nicht wieder). Bei offener Regen-Tafel ist der Einstellungsknopf oben links weg (`einst.hidden`).
  v114: Hinweise (`.lz-tipp`) stehen bei sichtbarer Regenleiste oben (lagen über den Kennzahlen); Regler in den
  Tafeln mit `touch-action: pan-y` — die Überhöhung verstellte sich am Handy beim Rollen der Tafel „von selbst“
  (vermutete Ursache, am Gerät nicht nachgestellt).
  v115, Regen-Modus am Handy (`.regen-modus`, so gewünscht): Startansicht, Messen, Einstellungen weg (offene Messung
  wird beendet), Leiste unten volle Breite; Regen-Knopf oben links, Standort unter dem ×, Tafel klappt von oben auf
  (`.regen-tafel-offen`: Kennzahlen unten und Standort dann aus). Keine Meldung „Bewuchs ausgeblendet“ mehr.
  Am Handy bleibt das Luftbild fürs Gelände auf 1536 px verkleinert. Am Xiaomi am 01.12.2026 geprüft: `EXT_color_buffer_float` da (Mali-G925), 86 Bilder/s im Regen, Bedienung mit dem Finger
  (Start, Klappen, Pause, Von vorn, Überhöhung beim Rollen, Beenden) in Ordnung; iPhone offen. Auf 586_5491 „Tiefste Stelle“ 425 cm (wie
  die 3,46 m auf 614_5478) mit dem Rechenfehler bis v196 gemessen, siehe „Durchsicht 24.12.2026“. Höhenraster aus den Bodenpunkten (0,5 m, höchstens 500 Zellen je Seite), Lücken gefüllt, einmal
  geglättet. **Kreis/Polygon** (v178, Nutzer bemerkte Quadrat-Gelände um den Kreis): `regenAnlegen({ umriss })`
  setzt die Maske (`bereichSetzen`, Ecken als `{x, y}`!); außerhalb kein Regen, Wasser dort wird null (= abgeflossen),
  Gelände wird außerhalb nicht gezeichnet (vorher regnete es aufs ganze Quadrat aus aufgefülltem Gelände). Gebäude als Hindernis aus den **LoD2-Grundrissen** (Dachringe gerastert, bis zum First) — so vom
  Nutzer gewünscht: Die Dachpunkte (Klasse 6) haben Lücken, durch die Wasser ins Haus lief; sie sind nur der
  Rückfall ohne LoD2. Schalter „Als Hindernis | Weglassen“ baut das Raster neu (`lod2Holen` holt das LoD2 einmal
  für Auflage und Regen). „Zeigen: Geländemodell“ zeigt genau dieses Raster als graue Schummerung in der Szene der
  Punkte (Punkte aus): Boden gemessen hell, aufgefüllt (Lücken ab 2 Zellen) dunkler, Gebäude rötlich — nicht
  bläulich, Blau ist dem Wasser vorbehalten. Trockene Ecken der Wasserfläche liegen auf dem niedrigsten nassen
  Nachbarn, sonst zog sich Wasser an jeder Hauswand hoch. Röhrenmodell (Mei et al. 2007) auf der Grafikkarte, zwei
  Durchgänge je Schritt, Reibung nach Manning (n 0,05) — ohne sie war in 10 min der halbe Regen weg. Am Rand
  fließt Wasser ab („Abgeflossen“ = gefallen − steht − versickert; mit dichtem Rand bleibt die Masse auf 0,0 m³).
  Schritte je Bild regelt `bild()` nach der Bildrate (`TEMPO_RAFFUNG`), Kennzahlen höchstens 1 × je s
  (`readRenderTargetPixels`, bremst). Überhöhung streckt alle Szenen in z (`ueber`); `punktAn`, Schilder,
  Messkugeln und `tiefeAnpassen` rechnen sie ein — gemessen wird weiter in echten Metern. Beim ersten Start
  werden alle Klassen außer Boden und Gebäude ausgeblendet (im Wald sah man sonst kein Wasser).
  Es regnet immer auf den ganzen Ausschnitt („Regnet auf | Gemessene Fläche“ am 06.11.2026 auf Wunsch entfernt). Braucht `EXT_color_buffer_float`.
  Der PW-Viewer zeigt „Regen“ nicht (keine Bodenklasse); `topovo-holen.sh` kopiert `regen.js` nicht mit.
  **Bedienung:** Start/Pause, Von vorn, Beenden als Symbole (so gewünscht). „Beenden“ (`regenBeenden`) stellt die
  Ansicht wie vor dem Regen her: Wasser weg, Punkte, Überhöhung 1 ×, genau die beim Start ausgeblendeten Klassen
  (`regenBewuchsAus`) wieder an. Zurücksetzen über `regenZuruecksetzen()`, nicht `regenNeu.click()` — auf einen
  gesperrten Knopf wirkt click() nicht.
  **Zeigen: Punkte | Gelände | Luftbild** — „Luftbild“ legt das DOP20 als Textur aufs Geländemodell (`luftbildSetzen`
  in regen.js, unverändert sRGB wie die Punktfarben, leicht geschummert). Dafür behält `luftbildHolen` am Rechner
  (`desktop.matches`) das Canvas als `luftbildFlaeche` (bis 3000 px, ~36 MB); am Handy wird es wie bisher gleich frei.
  **KOSTRA-DWD-2020** (`laserKostra`/`laea3035` in `app.js`, als `info.kostra`): Jährlichkeit Frei | 1 | 10 | 30 | 100 a,
  Start 100 a / 60 min (Nutzer: „gleich das HQ100“ — gemeint ist T = 100 a beim Starkregen). Mit Jährlichkeit läuft
  der Dauer-Regler über die 13 Dauerstufen 15 min…24 h, Regen = Hn / D als Blockregen. Daten: `kostra/` aus
  `python3 werkzeug/kostra-bauen.py` (ASCII-Raster Hn des DWD-Open-Data-Servers, 5 km, EPSG:3035, Blöcke 10 × 10
  Zellen, Uint16 Hn × 10, 4,7 MB, ~23 kB je Abruf) — der DWD gibt KOSTRA nur zum Herunterladen, ohne CORS, und
  nicht über maps.dwd.de. Geprüft: EPSG-Beispiel 50° N 5° O auf den mm; Gollhofen Rasterfeld 172146 D60 T100
  45,5 mm wie in der CSV des DWD (15 min, 100 a: 32,0 mm = 128 mm/h). Quellenvermerk steht unter den Knöpfen.

## Android-App (`android/`, 12.11.2026)

Randloser WebView um die Live-Seite, damit die Karte unter der Statusleiste läuft (als PWA lässt Android das nicht zu).
Einzelheiten in `android/README.md`. Für die Seite heißt das: **Ränder nur über `--sa-oben`/`--sa-unten`**, nie direkt
`env(safe-area-inset-*)` — die App setzt die Variablen (`androidRaender`). Downloads per `a[download]` mit blob: und
`navigator.share` laufen in der App über die Brücke in `app.js` (Block `window.TopovoAndroid` oben); wer neue Downloads
baut, nimmt diesen Weg (Link mit `download` klicken), sonst kommt in der App nichts an. Signierschlüssel liegt außerhalb
des Repos (`~/.local/share/topovo-android/`).
**30.11.2026 am Xiaomi gemessen (Drehen mit KML):** 500 KML-Symbole drehten mit 4 Bilder/s (ohne KML 50), weil
leaflet-rotate jeden Marker je Schritt neu setzt und `translate3d` jedes zur eigenen Grafikebene macht. Jetzt: `kmlIconPane`
positioniert 2D (Hülle um `L.DomUtil.setPosition` in initMap), und während einer Drehung folgt die ganze Ebene als Block
(`kmlDrehBinden`, Ähnlichkeitsabbildung aus zwei Bezugspunkten, auch bei Schieben/Zoomen in derselben Geste), am Ende einmal
neu gesetzt — 25–31 Bilder/s. **Ende ohne CSS-Übergang** (`.ohne-uebergang`): Beim Loslassen rastet Leaflet den Zoom
animiert ein; das Aufheben des Blocks wirkte sofort, die Symbole glitten aber hinterher (11 px Sprung, vom Nutzer „schon
immer“ gesehen). Bildgenau gemessen mit Referenznadeln (Werkzeug im Scratchpad, Touch über CDP `Input.dispatchTouchEvent`):
Drehen+Zoomen+Schieben mit Zittern ≤ 1,3 px in der Geste, ≤ 1,1 px beim Loslassen, Linien ≤ 1 px. **KML-Linien nicht auf Canvas umstellen:**
schneller (40 statt 19), aber mitten in der Geste weit neben den Punkten; SVG bleibt genau. **Schwarze Ecken** (30.11.2026): Während
einer Drehung rechnet MapLibre auf einem Quadrat in Diagonalgröße (`glDrehFlaeche`, Pixeldichte so gesenkt, dass die Zahl der
Bildpunkte gleich bleibt, 400 ms nach dem letzten Schritt zurück); Leaflet-Ebenen laden alle 300 ms nach (`gitterNachladen`).
Am Xiaomi am 01.12.2026 nachgemessen (Zweifinger-Drehung über CDP, Zeitreihe): an geladenen Stellen keine Ecken; an frischen
Stellen ~1 s ein Dreieck im Grundton, nach 2,4 s gefüllt — Ladezeit des Luftbilds, nicht die Fläche. **CDP-Gesten in einer
Sitzung** ausführen: Ein touchStart ohne touchEnd derselben Verbindung bleibt hängen, danach nimmt der WebView keine Finger mehr an
(Seite neu laden hilft). Kompass: Nach dem Kaltstart hat die Seite bis zum ersten Tipp keinen Fokus und Chromium liefert keine
Sensorwerte — egal, weil Abstecken den Kompass aus einem Tipp startet.
**Finger liegen lassen** (02.12.2026, vom Nutzer gefunden: „drehen, rauszoomen, halten — zuckt“). Fünf Teile:
(1) **Doppelter Zweifinger-Zoom:** Leaflets eigener TouchZoom blieb neben leaflet-rotates TouchGestures eingeschaltet
(gleicher Handlername, beide Init-Hooks laufen) und rechnete die Mitte ohne Drehung; beim Loslassen zwei `zoomanim` auf
verschiedene Mitten. `leafletZweifingerZoomAus` schaltet ihn ab. (2) **Totzone** `FINGER_TOTZONE` 1,5 px je Finger im
Gestenhandler — Zittern bewegt die Karte nicht. (3) `kachelStufeHysterese` (Leaflet, `KACHEL_HYST` 0,2) und
(4) `glStufeHysterese` (MapLibre: je Quelle `roundZoom` so, dass die letzte Stufe bleibt; hängt an `style.tileManagers` und
`update` von MapLibre 6.10) gegen Stufenkippen bei langsamer echter Bewegung an einer Grenze. (5) Zeitgesteuerte Enden
(`glDrehFlaeche`, KML-Block) warten, solange `fingerDreht()`. Gemessen mit Touch-Ereignissen per `new Touch`/`TouchEvent`:
Halten mit 0,7 px Zittern 0 Stufenwechsel, 0 Namenwechsel (vorher 25–30 bzw. 35). **Nicht ändern lohnt:** Beim Einrasten
liegen Luftbild und Bahn-Layer im Mittel 2–5 px auseinander; eine nachgerechnete CSS-Bahn statt `easeTo` war nicht messbar
besser (Zeitversatz CSS/MapLibre, nicht die Bahn). Bekannt, nicht angefasst: Ein dritter Finger mitten in der Drehung beendet
die Geste (leaflet-rotate), danach drehen die zwei übrigen nicht weiter.
**Stufenlos zoomen** (06.12.2026, v193, „springt beim kleinen Zoom“): `zoomSnap: 0` in `initMap` — vorher rastete Leaflet
jeden Zoom auf ganze Stufen ein (am Xiaomi gemessen bis 0,45 Stufen Sprung beim Loslassen, jetzt 0). Dazu setzt
`kachelStufeHysterese` `_setZoomTransform` der Kachelebenen ungerundet und direkt per Style (leaflet-rotate rundet in
`L.DomUtil.setTransform`) — sonst lagen Kacheln und MapLibre bei Zwischenstufen bis 0,5 px auseinander, jetzt 0,000.
Leaflet-Kacheln sind zwischen den Stufen vergrößert (etwas weicher), MapLibre nicht. Nicht auf `zoomSnap` zurückbauen.
**Wischen direkt nach dem Zoom** (06.12.2026, „erst ein kurzer Freeze“): leaflet-rotate beendete jede Zweifingergeste mit
der 0,25-s-Zoomanimation (seit zoomSnap 0 auf dieselbe Stufe); solange `leaflet-zoom-anim` am Pane hängt, nimmt Leaflets
Draggable keinen Finger an — am Xiaomi ging ein Wisch, der binnen 0,25 s begann, ganz verloren. `G._onTouchEnd` in
`drehSchwelleEinbauen` setzt den Stand jetzt sofort (`_move`, `zoom`, `_moveEnd`); nur an der Zoomgrenze bleibt die Animation.
Bleibt ein Finger liegen, startet es mit ihm das Ziehen (`_draggable._onDown`) — vorher stand die Karte bis zum neuen
Aufsetzen. Gemessen: Karte folgt im selben Bild, Finger am Ende 0,5 px neben seinem Punkt. **CDP-Falle:** `touchEnd` hebt
die genannten Punkte ab, nicht die übrigen.
**Zoomgrenzen fest 3–22** (02.12.2026): `maxZoom: 22, minZoom: 3` in den Kartenoptionen (unter 3 lag MapLibre bis 136 px daneben). Vorher kam die Grenze nur aus den Kachelebenen;
ohne Bahn-Layer (Grund aus MapLibre) war sie unendlich, die Maßstabspille lief beim Reinzoomen endlos weiter, das Bild nicht.
**KML weit draußen** (30.11.2026, so gewünscht): je Datei `akte.ansicht` 'weg' (nicht im Bild, nicht in der Karte) |
'sammel' (kleiner als `KML_SAMMEL_PX`, ein Symbol `.kml-sammel` mit Anzahl, Tipp zoomt hin) | 'voll' (`kmlAnsichtAkte`, bei
zoomend/moveend). Vorher hingen in Kempten alle 66 Würzburger Punkte in der Karte und wurden bei jedem Schritt neu gesetzt.
**17.11.2026 am Gerät gefunden:** (1) Viele KML/DXF-Punkte als einzelne Symbole ließen den WebView abstürzen (SIGSEGV in
`drawVk`, Vulkan) — ab `KML_PUNKTE_DICHT` zeigt `kmlPunkteSichtbar` nur die im Bild, je Feld einen, höchstens 500. (2) Die
CSP verbietet `fetch('blob:…')`; die Brücke merkt sich Blobs deshalb in `URL.createObjectURL` (Android-Block in app.js).
Prüfen per USB: `adb reverse tcp:5190 tcp:5190`, Seite über CDP `Page.navigate` umstellen (ein `location.href` aus der Seite
öffnet den externen Browser), vorher `Network.clearBrowserCache`.

## Durchsicht 24.12.2026 — was seitdem anders ist

- **Regenformel** (`regen.js`, `FLUSS_FS`): Antrieb mit der Wassertiefe statt der Zellgröße, gedeckelt bei `TIEFE_MAX`.
  Wasser steht jetzt tiefer und läuft langsamer ab. Zeitschritt und Deckel hängen zusammen, nicht einzeln ändern.
- **`tests/rechnen.test.mjs`** prüft die Umrechnungen (Kilometerschreibweise, CSV-Kopf, DXF …) ohne Browser.
- **Netz weg heißt nicht „gibt es nicht“:** Streckennetz-Kacheln und InfraGO versuchen es nach `IFG_PAUSE_MS` erneut, nichts
  merkt sich einen Netzfehler für die ganze Sitzung.
- **Überholte Antworten** werden verworfen (`streckeLauf` für die Suche). `DopWms`/`ParzWms` brechen Kacheln ab, die beim
  Zoomen niemand mehr braucht (`_ab`), der Worker `parz-werk.js` bekommt dafür `{ab:id}`.
- **Radar-Abspielen** überspringt Zeitpunkte, die der DWD endgültig nicht hergibt (`radarAufgegeben`, `radarWeiterAb`).
- **Eigener Layer** mit unbekanntem Platzhalter wird abgelehnt (`kachelVorlage`); vorher startete die App danach nicht mehr.
- **Laserpunkte:** Stirbt der Worker, kommt eine Meldung (`laserWerk.onerror`). Topovo und PW-Viewer haben eigene Schlüssel
  für die Einstellungen (`EINST_SCHLUESSEL` in `laser.js`), weil beide auf derselben Herkunft liegen.
- **Proxy** (`werkzeug/proxy/worker.js`, `dopSt`): Fehlerantworten nicht mehr 24 h im Cache. Wirkt erst, wenn der Code im
  Cloudflare-Dashboard eingefügt ist.
- **Android 1.9:** Zufallswort für die Brücke, siehe `android/README.md`. `app.js` läuft mit alter und neuer APK.

## Beim Deployen

**Seit 01.11.2026 erst lokal:** Änderungen nicht gleich pushen. Der Nutzer sieht sie in seinem Firefox
unter <http://localhost:5192/trackpilot/> (Server: `trackpilot-5192` aus `../.claude/launch.json`, muss
laufen) und gibt den Push frei. Erst dann `VERSION` hochzählen, committen, pushen.

`VERSION` in `sw.js` hochzählen. Der Worker arbeitet zwar „erst Netz, dann
Cache", aber die Kachel- und Netzdaten-Caches hängen an der Version.

Seit v38 installiert der Worker nur, wenn **jede** Datei aus `SHELL_FILES` geladen
werden kann (sonst bleibt der alte im Dienst). Steht dort eine Datei, die es nicht
gibt, kommt nie wieder ein Update an — beim Ändern der Liste jede Datei prüfen.

Unter Node 18 laden `radar-pruefen.mjs` (radar-werk.js als ESM) und Prüfung 8 in `hoehen-pruefen.mjs`
(`deflate-raw`) nicht — dafür Node ≥ 22 nehmen. Weicht Berchtesgaden in `hoehen-pruefen.mjs` ab, meldet
die Prüfung HINWEIS: Die BVV hat dort XYZ und Höhendienst am 29.10.2026 erneuert, das TIFF noch nicht.

Vorher `node --test tests/` (`robustheit`: Service Worker, WMS, KMZ, von Codex übernommen; `rechnen`:
Umrechnungen) und nach Änderungen an `hoehen.js` `node werkzeug/hoehen-pruefen.mjs`,
an `radar-werk.js` `node werkzeug/radar-pruefen.mjs`.
