// Camada VERA: uma árvore (emoji) por ponto do último consolidado do VERA. O mapa baixa só os pedaços à vista (vera.pmtiles);
// a ficha da árvore vem de vera/<alimentador>.json no clique, e as fotos saem dos zips no PC do João (vera_fotos.py), pelo endereço que ele publica no ramo servidor-pc.
export const VCOR = ['#ef4444', '#fb923c', '#facc15', '#22c55e', '#94a3b8'], VNOM = ['Até 50 cm da média tensão', '51 cm a 1 m', '1 a 2 m', 'Mais de 2 m', 'Sem medida da média tensão'];
let FOTOS = 'http://127.0.0.1:8771/f/', onde = null;
const servidor = () => onde ||= fetch('https://raw.githubusercontent.com/LGRSV/argos-2.0/servidor-pc/fotos-vera.json', {cache: 'no-store'}).then(r => r.json()).then(j => j.url && fetch(j.url + '/ok', {signal: AbortSignal.timeout(8000)}).then(r => { if (r.ok) FOTOS = j.url + '/f/'; })).catch(() => {});
export function vera({map, le, E, balao, links, avisa, nf, int, d8, pinta, painel, vis, fonte}) {
  let S = null, carga = null, ja = ''; const fichas = {};
  const pega = () => S || (servidor(), carga ||= le('vera.json').then(j => { S = j; monta(); pinta(); painel(); }).catch(() => { carga = null; avisa('Não consegui carregar o VERA. Confira a internet e ligue de novo.'); }), null);
  const soma = ['+', ...[0, 1, 2, 3, 4].map(c => ['coalesce', ['get', 'c' + c], 0])];
  function monta() {
    map.addSource('verap', fonte);
    map.addLayer({id: 'vera', type: 'symbol', source: 'verap', 'source-layer': 'vr', layout: {'icon-image': 'V|e', 'icon-size': ['interpolate', ['linear'], ['zoom'], 5, ['interpolate', ['linear'], soma, 1, .42, 200, .8], 12, ['interpolate', ['linear'], soma, 1, .62, 50, .95], 16, .9, 19, 1.15], 'icon-allow-overlap': false, 'icon-padding': 0, 'symbol-sort-key': ['-', 0, soma]}}, 'aTR');
  }
  const ligadas = () => [0, 1, 2, 3, 4].filter(c => !E.off.has('vera:' + c));
  function desenha() {
    const on = !!E.vera && !!S; if (map.getLayer('vera')) map.setLayoutProperty('vera', 'visibility', on ? 'visible' : 'none'); if (!on) return;
    const L = vis(), f = ['all', ['any', ...ligadas().map(c => ['>', ['coalesce', ['get', 'c' + c], 0], 0]), false], ...(L.length ? [['in', ['get', 'a'], ['literal', L]]] : [])], k = JSON.stringify(f); if (k !== ja) { ja = k; map.setFilter('vera', f); }
  }
  const conta = als => { const n = [0, 0, 0, 0, 0]; for (const [a, v] of Object.entries(S.por_al)) if (!als || als.includes(a)) v.forEach((q, c) => { n[c] += q; }); return n; };
  function legenda() {
    if (!E.vera) return ''; if (!pega()) return '<table><tr><th>VERA</th><td>carregando…</td></tr></table>'; const R = vis(), n = conta(R.length ? R : null);
    return `<table><tr><th>🌳 VERA, árvores</th><th>${int(n.reduce((a, b) => a + b, 0))}</th></tr>${n.map((q, c) => q ? `<tr class="${E.off.has('vera:' + c) ? 'of' : ''}"><td><button data-k="vera:${c}" aria-pressed="${!E.off.has('vera:' + c)}"><span class="q" style="--c:${VCOR[c]}"></span>${VNOM[c]}</button></td><td>${int(q)}</td></tr>` : '').join('')}</table>`;
  }
  function bloco(als) {
    if (!pega()) return '<h2>VERA</h2><p>Carregando…</p>'; const n = conta(als), tot = n.reduce((a, b) => a + b, 0); if (!tot) return '<h2>🌳 VERA</h2><p>Nenhuma árvore do VERA aqui.</p>';
    return `<h2>🌳 VERA <span>${int(tot)} árvores</span></h2><div class="bar">${n.map((q, c) => q ? `<i style="--c:${VCOR[c]};flex:${q}"></i>` : '').join('')}</div><table>${n.map((q, c) => q ? `<tr><td><span class="q" style="--c:${VCOR[c]}"></span>${VNOM[c]}</td><td>${int(q)}</td><td>${nf(q / tot * 100, 0)}%</td></tr>` : '').join('')}</table>`;
  }
  const cm = v => v == null ? '' : v >= 100 ? nf(v / 100, v % 100 ? 1 : 0) + ' m' : int(v) + ' cm';
  const fotos = f => !f || !f.length ? [] : typeof f[0] === 'number' ? Array.from({length: f[2]}, (_, k) => `${S.zips[f[0]]}/${f[1]}F${k + 1}.jpg`) : f;
  function ficha(r, al) {
    const [lo, la] = [r[0] / 1e5, r[1] / 1e5], F = fotos(r[15]), L = [['Espécie', S.esp[r[3]]], ['Altura', r[4] == null ? '' : nf(r[4] / 10, r[4] % 10 ? 1 : 0) + ' m'], ['DAP', r[5] == null ? '' : nf(r[5] / 10, 1) + ' cm'], ['Até a baixa tensão', cm(r[6])], ['Até a média tensão', cm(r[7]) || 'sem medida'], ['Até a alta tensão', r[8] ? cm(r[8]) : ''], ['Poste', r[9] || ''], ['Alimentador', al === 'sem' ? 'sem alimentador' : al], ['Área', r[13] ? 'Urbana' : ''], ['Acesso', ['', 'Sim', 'Não'][r[14]] || ''], ['Visto em', r[10] ? d8(r[10]) : ''], ['Registro', S.obs[r[11]] || ''], ['Ponto', r[16] || '']].filter(x => x[1] !== '');
    balao(lo, la, `<h3>🌳 Árvore do VERA</h3><span class="onde"><span class="q" style="--c:${VCOR[r[2]]}"></span>${VNOM[r[2]]}${r[12] ? ', distâncias estimadas' : ''}</span><dl>${L.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>${F.length ? `<div class="lk">${F.map((f, k) => `<a target="_blank" rel="noopener" href="${FOTOS + f.split('/').map(encodeURIComponent).join('/')}">Foto ${k + 1}</a>`).join('')}</div>` : ''}${links(la, lo)}`);
  }
  // clique: de longe, um grupo de árvores aproxima o mapa; de perto, abre a ficha da árvore mais perto
  function clica(e, raio = 12) {
    if (!E.vera || !S || !map.getLayer('vera')) return false; const q = map.queryRenderedFeatures([[e.point.x - raio, e.point.y - raio], [e.point.x + raio, e.point.y + raio]], {layers: ['vera']}); if (!q.length) return false;
    const d = x => { const p = map.project(x.geometry.coordinates); return (p.x - e.point.x) ** 2 + (p.y - e.point.y) ** 2; }, f = q.reduce((a, b) => d(a) <= d(b) ? a : b), p = f.properties, n = [0, 1, 2, 3, 4].reduce((s, c) => s + (p['c' + c] || 0), 0), [lo, la] = f.geometry.coordinates;
    if (n > 1 && map.getZoom() < 16) { map.easeTo({center: [lo, la], zoom: Math.min(17, map.getZoom() + 2.5), duration: 500}); return true; }
    const al = p.a; (fichas[al] ||= le(`vera/${al}.json`).catch(e => { delete fichas[al]; throw e; })).then(L => { let m = null, md = 1e18; const X = lo * 1e5, Y = la * 1e5; for (const r of L) { const dd = (r[0] - X) ** 2 + (r[1] - Y) ** 2; if (dd < md) { md = dd; m = r; } } if (m) ficha(m, al); }).catch(() => avisa('Não consegui abrir a ficha desta árvore. Confira a internet.')); return true;
  }
  const dica = e => { if (!E.vera || !S || !map.getLayer('vera')) return ''; const q = map.queryRenderedFeatures([[e.point.x - 8, e.point.y - 8], [e.point.x + 8, e.point.y + 8]], {layers: ['vera']})[0]; if (!q) return ''; const p = q.properties, n = [0, 1, 2, 3, 4].reduce((s, c) => s + (p['c' + c] || 0), 0); return n > 1 ? `${int(n)} árvores do VERA\nclique para aproximar` : `Árvore do VERA\n${VNOM[[0, 1, 2, 3, 4].find(c => p['c' + c])]}`; };
  return {pega, pronta: () => !!S, desenha, legenda, bloco, clica, dica};
}
