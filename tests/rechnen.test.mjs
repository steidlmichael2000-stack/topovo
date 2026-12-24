/* Regressionstests für Eingabe und Dateien — Fehler der Durchsicht vom 24.12.2026, die man beim Benutzen
 * nicht sieht, weil einfach eine falsche Zahl dasteht.
 *
 *   node --test tests/
 *
 * Wie in robustheit.test.mjs laufen die Funktionen unverändert aus app.js in einer Sandbox. */

import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';

const lesen = name => readFile(new URL('../' + name, import.meta.url), 'utf8');
const app = await lesen('app.js');

/** Von `start` bis vor `ende`, dazu die Namen, die gebraucht werden. */
function aus(stuecke, namen, umgebung = {}) {
  const code = stuecke.map(([start, ende]) => {
    const i = app.indexOf(start), j = app.indexOf(ende, i + start.length);
    assert.ok(i >= 0 && j > i, `nicht gefunden: ${start}`);
    return app.slice(i, ende === '\n}\n' ? j + 3 : j);     // '\n}\n': bis zum Ende der Funktion
  }).join('\n');
  return vm.runInNewContext(`${code}\n({${namen.join(',')}})`, { console, ...umgebung });
}
const nah = (ist, soll, tol = 1e-9) => assert.ok(Math.abs(ist - soll) <= tol, `${ist} statt ${soll}`);

test('Kilometer: Schreibweisen gelesen, Unlesbares abgewiesen statt gekürzt', () => {
  const { toKm, kmTokens } = aus([['function toKm(', 'let toastTimer'], ['const kmTokens', '/* =====']], ['toKm', 'kmTokens']);
  for (const [t, soll] of [['12,5', 12.5], ['12.5', 12.5], ['14+250', 14.25], ['14+2', 14.2], ['14+250,5', 14.2505], ['12,3+45', 12.345],
    ['12,2+50', 12.25], ['12,3+5', 12.305], ['12,3+45,5', 12.3455], ['-0,4', -0.4], ['0', 0], ['12,4,', 12.4]]) nah(toKm(t), soll, 1e-9);
  for (const t of ['14+2500', '12,4-13,5', '12,4/13,5', '12,34,5', '12,3x', '12,34+5', '', 'km', '12,3+100']) assert.ok(Number.isNaN(toKm(t)), t);
  assert.deepEqual([...kmTokens('12,3 + 45 & 14+250')], ['12,3+45', '14+250']);
  assert.deepEqual([...kmTokens('12,4, 13,5')].map(toKm), [12.4, 13.5]);
});

const csv = aus([['function csvZeilen(', '/** Länge, Auf- und Abstieg'], ['function dxfVorschlag(', '/** Planwerte →']], ['csvParse'], {
  dxfSystemWaehlen: async () => 'dbref', betaLaden: async () => null, toast() {}, dxfNachGrad: (r, h) => [49 + (h % 1000) / 1e5, 11 + (r % 1000) / 1e5]
}).csvParse;
test('CSV: Spalten nach der Kopfzeile, auch wenn Name, Nr und Hochwert mit n und h anfangen', async () => {
  const zeile = '1001;4433100,12;5546123,78;312,45', punkt = async kopf => (await csv(`${kopf}\n${zeile}\n${zeile}`, 't.csv')).objekte[0];
  for (const kopf of ['Punktnummer;Rechtswert;Hochwert;Höhe', 'Name;Rechtswert;Hochwert;Höhe', 'Nr;Rechtswert;Hochwert;H', 'Punkt;Ost;Nord;Höhe',
    'Punkt;Y;X;Z', 'Punkt;X;Y;Z', 'pkt;E;N;H', 'Nr;Y_GK;X_GK;NHN', 'Nummer;East;North;Elevation']) {
    const p = await punkt(kopf), daten = Object.fromEntries(p.daten);
    assert.equal(p.name, '1001', kopf);
    assert.equal(p.hoehe, 312.45, kopf);
    assert.equal(daten.Rechtswert, '4433100,12', kopf);
    assert.equal(daten.Hochwert, '5546123,78', kopf);
  }
  const ohne = (await csv(`${zeile}\n${zeile}`, 't.csv')).objekte[0];
  assert.equal(ohne.hoehe, 312.45);
});

const { dxfLesen } = aus([['function dxfLesen(', '/** Vorschlag fürs']], ['dxfLesen']);
const dxf = ents => ['0', 'SECTION', '2', 'ENTITIES', ...ents.flat().map(String), '0', 'ENDSEC', '0', 'EOF'].join('\n');
test('DXF: Papierbereich bleibt weg, gespiegelte Objekte liegen richtig', () => {
  const { objekte } = dxfLesen(dxf([
    [0, 'LINE', 8, 'Rahmen', 67, 1, 10, 0, 20, 0, 11, 420, 21, 297],
    [0, 'POINT', 8, 'a', 10, 600000, 20, 5400000, 30, 300],
    [0, 'CIRCLE', 8, 'a', 10, -600000, 20, 5400000, 30, -300, 40, 5, 230, -1]
  ]));
  assert.equal(objekte.length, 2);
  for (const [x, y, z] of objekte[1].pts) { nah(Math.hypot(x - 600000, y - 5400000), 5, 1e-6); nah(z, 300); }
});
test('DXF: Bögen in Polylinien werden Bögen, links wie rechts herum', () => {
  // Viertelkreis R 300 von (300, 0) nach (0, 300) um den Nullpunkt, Öffnungswinkel 90°
  const b = Math.tan(Math.PI / 8);
  for (const [von, nach, bulge] of [[[300, 0], [0, 300], b], [[0, 300], [300, 0], -b]]) {
    const { objekte } = dxfLesen(dxf([[0, 'LWPOLYLINE', 8, 'a', 90, 2, 70, 0, 10, von[0], 20, von[1], 42, bulge, 10, nach[0], 20, nach[1]]]));
    const pts = objekte[0].pts;
    assert.ok(pts.length > 10);
    for (const [x, y] of pts) nah(Math.hypot(x, y), 300, 1e-6);
    for (let i = 1; i < pts.length; i++) nah(Math.hypot((pts[i][0] + pts[i - 1][0]) / 2, (pts[i][1] + pts[i - 1][1]) / 2), 300, 0.051);
  }
  const kreis = dxfLesen(dxf([[0, 'LWPOLYLINE', 8, 'a', 90, 2, 70, 1, 10, -5, 20, 0, 42, 1, 10, 5, 20, 0, 42, 1]])).objekte[0].pts;
  for (const [x, y] of kreis) nah(Math.hypot(x, y), 5, 1e-6);
  assert.deepEqual([...kreis[0]].slice(0, 2), [...kreis.at(-1)].slice(0, 2));
});

test('Flurstücksnummer liegt auch mit langen Brandenburger Koordinaten in der Mitte', () => {
  const { flurstMitte } = aus([['function laserImUmriss(', '\n}\n'], ['function flurstMitte(', '\n}\n']], ['flurstMitte']);
  for (const [e, n] of [[33368123.41, 5808456.78], [356123.41, 5645456.78]]) {
    const w = 0.7, ring = [[0, 0], [25, 0], [25, 20], [0, 20], [0, 0]].map(([x, y]) => [e + x * Math.cos(w) - y * Math.sin(w), n + x * Math.sin(w) + y * Math.cos(w)]);
    const m = flurstMitte([ring]), sx = 12.5 * Math.cos(w) - 10 * Math.sin(w), sy = 12.5 * Math.sin(w) + 10 * Math.cos(w);
    nah(Math.hypot(m[0] - e - sx, m[1] - n - sy), 0, 0.01);
  }
});
