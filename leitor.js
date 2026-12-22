// Lê o que chega com as obras, sem biblioteca: Excel, CSV, KMZ, KML, GeoJSON e células coladas do Excel.
// Devolve listas: {arq, cols, L: [{d: {coluna: valor}, g: [formas], nome, cor}]}. Forma: {t: 'P' ponto, 'L' linha, 'A' área, c: [[lo, la], ...]}
const el = (n, t) => [...n.getElementsByTagNameNS('*', t)], xml = t => new DOMParser().parseFromString(t.replace(/^\ufeff/, ''), 'text/xml'), txt = n => n ? n.textContent.trim() : '';
export const sa = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z0-9]+/g, ' ').trim();
const semExt = n => n.replace(/\.[^.]+$/, '').trim(), dd = n => String(n).padStart(2, '0');
async function unzip(buf) {
  const d = new DataView(buf), M = new Map(), T = new TextDecoder(); let p = buf.byteLength - 22; while (p >= 0 && d.getUint32(p, true) !== 0x06054b50) p--; if (p < 0) throw new Error('arquivo incompleto');
  for (let q = d.getUint16(p + 10, true), o = d.getUint32(p + 16, true); q--;) { const m = d.getUint16(o + 10, true), z = d.getUint32(o + 20, true), n = d.getUint16(o + 28, true), a = d.getUint32(o + 42, true), b = new Uint8Array(buf, a + 30 + d.getUint16(a + 26, true) + d.getUint16(a + 28, true), z); M.set(T.decode(new Uint8Array(buf, o + 46, n)), () => m ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer() : b); o += 46 + n + d.getUint16(o + 30, true) + d.getUint16(o + 32, true); }
  return {tem: n => M.has(n), nomes: [...M.keys()], le: async n => M.has(n) ? T.decode(await M.get(n)()) : '', bytes: async n => new Uint8Array(await M.get(n)()).slice().buffer};
}
// ---------------------------------------------------------------- tabela
const DATA = n => { const t = new Date(Date.UTC(1899, 11, 30) + Math.floor(n) * 864e5); return `${dd(t.getUTCDate())}/${dd(t.getUTCMonth() + 1)}/${t.getUTCFullYear()}`; };
async function xlsx(Z, arq) {
  const rel = Object.fromEntries(el(xml(await Z.le('xl/_rels/workbook.xml.rels')), 'Relationship').map(r => [r.getAttribute('Id'), 'xl/' + r.getAttribute('Target').replace(/^\/?(xl\/)?/, '')])), st = xml(await Z.le('xl/styles.xml') || '<a/>'), fm = Object.fromEntries(el(st, 'numFmt').map(f => [f.getAttribute('numFmtId'), f.getAttribute('formatCode')])), xf = el(st, 'cellXfs')[0];
  const data = xf ? [...xf.children].map(x => { const i = +x.getAttribute('numFmtId'), f = (fm[i] || '').replace(/"[^"]*"|\[[^\]]*\]|\\./g, ''); return i >= 14 && i <= 22 || /[dy]/i.test(f) && !/[#0]/.test(f); }) : [], ss = el(xml(await Z.le('xl/sharedStrings.xml') || '<a/>'), 'si').map(s => el(s, 't').filter(t => t.parentNode.localName !== 'rPh').map(t => t.textContent).join('')), O = [];
  for (const s of el(xml(await Z.le('xl/workbook.xml')), 'sheet')) {
    if (/hidden/i.test(s.getAttribute('state') || '')) continue; const f = rel[s.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id') || s.getAttribute('r:id')]; if (!f || !Z.tem(f)) continue; const G = [];
    for (const r of el(xml(await Z.le(f)), 'row')) { const L = []; let k = 0; for (const c of r.children) { const ref = (c.getAttribute('r') || '').replace(/\d+/, ''); if (ref) k = [...ref].reduce((a, x) => a * 26 + x.charCodeAt(0) - 64, 0) - 1; const t = c.getAttribute('t'), v = txt(el(c, 'v')[0]); L[k++] = t === 's' ? ss[+v] : t === 'inlineStr' ? el(c, 't').map(txt).join('') : t === 'str' ? v : t === 'b' ? +v ? 'Sim' : 'Não' : t === 'e' || v === '' ? '' : data[+c.getAttribute('s') || 0] && +v > 20000 && +v < 80000 ? DATA(+v) : +v; } G.push(Array.from(L, x => x ?? '')); }
    const T = tabela(G, arq); if (T) O.push({...T, aba: s.getAttribute('name')});
  }
  return O;
}
function csv(t) {
  const c1 = t.split('\n', 5).join('\n'), sep = ['\t', ';', '|', ','].map(s => [s, c1.split(s).length]).sort((a, b) => b[1] - a[1])[0][0], G = [[]]; let v = '', q = false;
  for (let i = 0; i < t.length; i++) { const x = t[i]; if (q) { if (x !== '"') v += x; else if (t[i + 1] === '"') { v += '"'; i++; } else q = false; } else if (x === '"' && !v) q = true; else if (x === sep) { G.at(-1).push(v); v = ''; } else if (x === '\n') { G.at(-1).push(v); v = ''; G.push([]); } else if (x !== '\r') v += x; }
  G.at(-1).push(v); return G.map(l => l.map(x => x.trim()));
}
// que cabeçalho é este: diz para que serve a coluna. p: começo (i), fim (f) ou nada
const CONTA = /\b(QTD|QTDE|QUANT|QUANTIDADE|NUMERO DE|N DE|NO DE|TOTAL|SOMA|VALOR|CUSTO|DATA|KM|PRAZO|TIPO|STATUS|SITUACAO)\b/;
export function papel(c) {
  const s = sa(c), p = /\b(FIM|FINAL|TERMINO|DESTINO|ATE|2)\b/.test(s) ? 'f' : /\b(INICIO|INICIAL|INI|ORIGEM|DE|1)\b/.test(s) ? 'i' : '', L = (k, q = p) => ({k, p: q});
  if (/\bLAT(ITUDE)?\b/.test(s) && /\bLON(G|GITUDE)?\b|\bLNG\b/.test(s)) return L('co'); if (/\bLAT(ITUDE)?\b/.test(s)) return L('la'); if (/\bLON(G|GITUDE)?\b|\bLNG\b/.test(s)) return L('lo'); if (/^((COORD\w*|UTM|PONTO) )*(X|E|LESTE|EASTING|ESTE)( (UTM|INICIO|INICIAL|FIM|FINAL|[12]))*$/.test(s)) return L('x'); if (/^((COORD\w*|UTM|PONTO) )*(Y|N|NORTE|NORTHING)( (UTM|INICIO|INICIAL|FIM|FINAL|[12]))*$/.test(s)) return L('y'); if (/^(FUSO|ZONA|ZONE)\b/.test(s)) return L('z', '');
  if (/\bCOORD|\bGPS\b|GEOLOC|LOCALIZACAO|GOOGLE|\bMAPS?\b/.test(s)) return L('co'); if (/MUNICIPIO|^CIDADE|LOCALIDADE/.test(s)) return L('mun', ''); if (/ALIMENTADOR|^AL$|CIRCUITO/.test(s)) return L('al', ''); if (/^POLO\b/.test(s)) return L('polo', ''); if (/^REGIONAL\b/.test(s)) return L('reg', '');
  if (CONTA.test(s)) return null; if (/^(ATIVO|EQUIPAMENTO|TRAFO|TRANSFORMADOR|RELIGADOR|CHAVE|FUSIVEL|INSTALACAO|DISPOSITIVO)\b|\bATIVO\b/.test(s)) return L('at'); if (/^(POSTE|ESTRUTURA|PG)\b/.test(s)) return L('po'); if (/^(UC|CDC|UNIDADE CONSUMIDORA)\b/.test(s)) return L('uc'); return null;
}
function tabela(G, arq) {
  let h = -1, m = 1; G.slice(0, 30).forEach((l, i) => { const t = l.filter(x => typeof x === 'string' && /[A-Za-zÀ-ú]/.test(x)), n = new Set(t.map(sa)).size + 5 * t.filter(papel).length; if (t.length > 1 && G.slice(i + 1, i + 4).some(x => x.filter(y => y !== '').length > 1) && n > m) { m = n; h = i; } }); if (h < 0) return null;
  const us = new Map(), cols = []; G[h].forEach((c, j) => { let n = String(c).replace(/\s+/g, ' ').trim(); if (!n && G.slice(h + 1).some(l => l[j] !== undefined && l[j] !== '')) n = 'Coluna ' + (j + 1); if (!n) return; const q = us.get(n) || 0; us.set(n, q + 1); cols.push([j, q ? `${n} ${q + 1}` : n]); });
  const L = G.slice(h + 1).filter(l => l.filter(x => x !== '' && x !== undefined).length > 1 && !/^(TOTAL|SOMA|SUBTOTAL)\b/.test(sa(l.find(x => x !== '' && x !== undefined)))).map(l => ({d: Object.fromEntries(cols.map(([j, n]) => [n, l[j] ?? '']).filter(x => x[1] !== '')), g: []})); return L.length ? {arq, cols: cols.map(c => c[1]), L} : null;
}
// ---------------------------------------------------------------- mapa: KML, KMZ e GeoJSON
const par = s => s.trim().split(/\s+/).map(p => p.split(',').map(Number)).filter(p => p.length > 1 && p.every((x, i) => i > 1 || isFinite(x))).map(p => [+p[0].toFixed(6), +p[1].toFixed(6)]);
function kml(t, arq) {
  const D = xml(t), cor = c => /^[0-9a-f]{8}$/i.test(c) ? '#' + c.slice(6, 8) + c.slice(4, 6) + c.slice(2, 4) : '', EST = {}, L = [], cols = new Set();
  for (const s of el(D, 'Style')) EST['#' + s.getAttribute('id')] = cor(txt(el(el(s, 'LineStyle')[0] || s, 'color')[0]) || txt(el(s, 'color')[0])); for (const s of el(D, 'StyleMap')) EST['#' + s.getAttribute('id')] = EST[txt(el(s, 'styleUrl')[0])] || '';
  for (const p of el(D, 'Placemark')) {
    const g = [...el(p, 'Point').map(x => ({t: 'P', c: par(txt(el(x, 'coordinates')[0]))})), ...el(p, 'LineString').map(x => ({t: 'L', c: par(txt(el(x, 'coordinates')[0]))})), ...el(p, 'Polygon').map(x => ({t: 'A', c: par(txt(el(x, 'coordinates')[0]))})), ...el(p, 'Track').map(x => ({t: 'L', c: el(x, 'coord').map(c => txt(c).split(/\s+/).map(Number).slice(0, 2))}))].filter(x => x.c.length > (x.t === 'P' ? 0 : 1)); if (!g.length) continue;
    const d = {}, filho = n => txt([...p.children].find(c => c.localName === n)), ds = filho('description'); for (const x of [...el(p, 'Data').map(x => [x.getAttribute('name'), txt(el(x, 'value')[0])]), ...el(p, 'SimpleData').map(x => [x.getAttribute('name'), txt(x)])]) if (x[0] && x[1]) d[x[0]] = x[1];
    if (/<t[dr]/i.test(ds)) for (const r of new DOMParser().parseFromString(ds, 'text/html').querySelectorAll('tr')) { const c = [...r.children].map(txt); if (c.length === 2 && c[0] && c[1] && c[0].length < 60) d[c[0].replace(/:$/, '')] = c[1]; } else { const s = ds.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, ' ').trim(); let k = 0; for (const l of s.split(/\n+/)) { const m = l.match(/^\s*([^:]{2,40}):\s*(\S.*)$/); if (m && !/^https?$/i.test(m[1])) { d[m[1].trim()] = m[2].trim(); k++; } } if (!k && s) d['Descrição'] = s.slice(0, 600); }
    const pasta = []; for (let n = p.parentNode; n && n.localName !== 'kml'; n = n.parentNode) if (n.localName === 'Folder') { const x = txt([...n.children].find(c => c.localName === 'name')); if (x) pasta.unshift(x); } const e = [...p.children].find(c => c.localName === 'Style');
    Object.keys(d).forEach(c => cols.add(c)); L.push({nome: filho('name'), pasta, cor: (e && cor(txt(el(el(e, 'LineStyle')[0] || e, 'color')[0]))) || EST[filho('styleUrl')] || '', d, g});
  }
  return L.length ? [{arq, geo: true, cols: [...cols], L}] : [];
}
function geojson(t, arq) {
  const J = JSON.parse(t), F = J.type === 'FeatureCollection' ? J.features : J.type === 'Feature' ? [J] : []; const f1 = g => ({Point: () => [{t: 'P', c: [g.coordinates]}], MultiPoint: () => g.coordinates.map(c => ({t: 'P', c: [c]})), LineString: () => [{t: 'L', c: g.coordinates}], MultiLineString: () => g.coordinates.map(c => ({t: 'L', c})), Polygon: () => [{t: 'A', c: g.coordinates[0]}], MultiPolygon: () => g.coordinates.map(c => ({t: 'A', c: c[0]})), GeometryCollection: () => g.geometries.flatMap(f1)}[g.type] || (() => []))();
  const L = F.filter(f => f.geometry).map(f => ({nome: String((f.properties || {}).name || (f.properties || {}).nome || ''), pasta: [], cor: '', d: Object.fromEntries(Object.entries(f.properties || {}).filter(x => x[1] != null && typeof x[1] !== 'object')), g: f1(f.geometry).map(x => ({t: x.t, c: x.c.map(c => c.slice(0, 2))}))})); return L.length ? [{arq, geo: true, cols: [...new Set(L.flatMap(x => Object.keys(x.d)))], L}] : [];
}
// ---------------------------------------------------------------- porta de entrada
export const colado = t => { const T = tabela(csv(t), 'colado'); return T ? [T] : []; };
export async function arquivo(f) {
  const n = f.name, x = n.toLowerCase().split('.').pop(), buf = await f.arrayBuffer(), b = new Uint8Array(buf, 0, Math.min(4, buf.byteLength)), nome = semExt(n), tx = () => { try { return new TextDecoder('utf-8', {fatal: true}).decode(buf); } catch { return new TextDecoder('windows-1252').decode(buf); } };
  if (b[0] === 0xD0 && b[1] === 0xCF) throw new Error(x === 'xls' ? 'é Excel antigo (.xls): salve como .xlsx' : 'está protegido: abra no Excel, copie as células e cole aqui com Ctrl + V');
  if (b[0] === 0x50 && b[1] === 0x4B) { const Z = await unzip(buf); if (Z.tem('xl/workbook.xml')) return xlsx(Z, nome); if (Z.tem('xl/workbook.bin')) throw new Error('é .xlsb: salve como .xlsx'); const O = []; for (const k of Z.nomes) if (/\.kml$/i.test(k)) O.push(...kml(await Z.le(k), Z.nomes.filter(q => /\.kml$/i.test(q)).length > 1 ? semExt(k.split('/').pop()) : nome)); else if (/\.(kmz|xlsx|csv)$/i.test(k) && !/^__MACOSX/.test(k)) O.push(...await arquivo(new File([await Z.bytes(k)], k.split('/').pop()))); return O; }
  const t = tx(); if (/<kml|<Placemark/i.test(t.slice(0, 4000))) return kml(t, nome); if (/^\s*\{/.test(t)) return geojson(t, nome); const T = tabela(csv(t), nome); return T ? [T] : [];
}
