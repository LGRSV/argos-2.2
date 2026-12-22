// Camada VERA: os pontos de vegetação do último consolidado do VERA, com o ícone de árvore na cor da distância até a média tensão.
// De longe, mancha de calor; de perto, uma árvore por ponto. O recorte é o mesmo do mapa: alimentadores abertos ou a região escolhida.
export const VCOR = ['#ef4444', '#fb923c', '#facc15', '#22c55e', '#94a3b8'], VNOM = ['Até 50 cm da média tensão', '51 cm a 1 m', '1 a 2 m', 'Mais de 2 m', 'Sem medida da média tensão'];
export function vera({map, le, E, balao, links, avisa, nf, int, d8, pinta, painel, vis}) {
  let J = null, carga = null, ja = '';
  const pega = () => J || (carga ||= le('vera.json').then(j => { J = j; monta(); pinta(); painel(); }).catch(() => { carga = null; avisa('Não consegui carregar o VERA. Confira a internet e ligue de novo.'); }), null);
  function monta() {
    map.addSource('vera', {type: 'geojson', data: {type: 'FeatureCollection', features: J.L.map((r, i) => ({type: 'Feature', id: i, properties: {c: r[2], a: r[11]}, geometry: {type: 'Point', coordinates: [r[0] / 1e5, r[1] / 1e5]}}))}, tolerance: .6, buffer: 32});
    map.addLayer({id: 'verah', type: 'heatmap', source: 'vera', maxzoom: 13.5, paint: {'heatmap-weight': ['match', ['get', 'c'], 0, 1, 1, .75, 2, .5, 3, .25, .2], 'heatmap-intensity': ['interpolate', ['linear'], ['zoom'], 5, .6, 13, 2], 'heatmap-radius': ['interpolate', ['linear'], ['zoom'], 5, 4, 10, 12, 13, 18], 'heatmap-opacity': ['interpolate', ['linear'], ['zoom'], 11.5, .85, 13.5, 0], 'heatmap-color': ['interpolate', ['linear'], ['heatmap-density'], 0, 'rgba(0,0,0,0)', .2, '#14532d', .45, '#22c55e', .7, '#facc15', .9, '#fb923c', 1, '#ef4444']}}, 'aTR');
    map.addLayer({id: 'vera', type: 'symbol', source: 'vera', minzoom: 12, layout: {'icon-image': ['concat', 'V|', ['to-string', ['get', 'c']]], 'icon-size': ['interpolate', ['linear'], ['zoom'], 12, .55, 15, .85, 18, 1.1], 'icon-allow-overlap': false, 'icon-padding': 0, 'symbol-sort-key': ['get', 'c']}}, 'aTR');
  }
  // quais pontos entram: classe ligada na legenda e alimentador no recorte do mapa (todos, quando nada está escolhido)
  const recorte = () => { const L = vis(); if (!L.length) return null; const s = new Set(L); return new Set(J.als.map((a, i) => s.has(a) ? i : -1).filter(i => i >= 0)); };
  const ligadas = () => [0, 1, 2, 3, 4].filter(c => !E.off.has('vera:' + c));
  function desenha() {
    const on = !!E.vera && !!J; for (const i of ['vera', 'verah']) if (map.getLayer(i)) map.setLayoutProperty(i, 'visibility', on ? 'visible' : 'none'); if (!on) return;
    const R = recorte(), f = ['all', ['in', ['get', 'c'], ['literal', ligadas()]], ...(R ? [['in', ['get', 'a'], ['literal', [...R]]]] : [])], k = JSON.stringify(f); if (k !== ja) { ja = k; for (const i of ['vera', 'verah']) map.setFilter(i, f); }
  }
  const conta = als => { const s = als && new Set(als), n = [0, 0, 0, 0, 0], ix = s && new Set(J.als.map((a, i) => s.has(a) ? i : -1).filter(i => i >= 0)); for (const r of J.L) if (!ix || ix.has(r[11])) n[r[2]]++; return n; };
  function legenda() {
    if (!E.vera) return ''; if (!pega()) return '<table><tr><th>VERA</th><td>carregando…</td></tr></table>'; const R = vis(), n = conta(R.length ? R : null);
    return `<table><tr><th>VERA, árvores</th><th>${int(n.reduce((a, b) => a + b, 0))}</th></tr>${n.map((q, c) => q ? `<tr class="${E.off.has('vera:' + c) ? 'of' : ''}"><td><button data-k="vera:${c}" aria-pressed="${!E.off.has('vera:' + c)}"><span class="q" style="--c:${VCOR[c]}"></span>${VNOM[c]}</button></td><td>${int(q)}</td></tr>` : '').join('')}</table><p class="lei">${J.fonte.replace(/\.csv$/i, '')}</p>`;
  }
  // bloco do painel: as árvores do alimentador ou da região, por distância e por espécie
  function bloco(als) {
    if (!pega()) return '<h2>VERA</h2><p>Carregando…</p>'; const s = als && new Set(als), ix = s && new Set(J.als.map((a, i) => s.has(a) ? i : -1).filter(i => i >= 0)), n = [0, 0, 0, 0, 0], esp = new Map(); let tot = 0;
    for (const r of J.L) if (!ix || ix.has(r[11])) { n[r[2]]++; tot++; if (r[3] !== J.esp.indexOf('Outros')) esp.set(r[3], (esp.get(r[3]) || 0) + 1); }
    if (!tot) return '<h2>VERA</h2><p>Nenhuma árvore do VERA aqui.</p>'; const top = [...esp].sort((a, b) => b[1] - a[1]).slice(0, 5);
    return `<h2>VERA <span>${int(tot)} árvores</span></h2><div class="bar">${n.map((q, c) => q ? `<i style="--c:${VCOR[c]};flex:${q}"></i>` : '').join('')}</div><table>${n.map((q, c) => q ? `<tr><td><span class="q" style="--c:${VCOR[c]}"></span>${VNOM[c]}</td><td>${int(q)}</td><td>${nf(q / tot * 100, 0)}%</td></tr>` : '').join('')}</table>${top.length ? `<table><tr><th>Espécies mais vistas</th><th></th></tr>${top.map(([e, q]) => `<tr><td>${J.esp[e]}</td><td>${int(q)}</td></tr>`).join('')}</table>` : ''}`;
  }
  const cm = v => v == null ? '' : v >= 100 ? nf(v / 100, v % 100 ? 1 : 0) + ' m' : int(v) + ' cm';
  function ficha(i) {
    const r = J.L[i], [lo, la] = [r[0] / 1e5, r[1] / 1e5], L = [['Espécie', J.esp[r[3]]], ['Altura', r[4] == null ? '' : nf(r[4] / 10, r[4] % 10 ? 1 : 0) + ' m'], ['DAP', r[5] == null ? '' : nf(r[5] / 10, 1) + ' cm'], ['Até a baixa tensão', cm(r[6])], ['Até a média tensão', cm(r[7]) || 'sem medida'], ['Até a alta tensão', r[8] ? cm(r[8]) : ''], ['Poste', r[9] || ''], ['Alimentador', J.als[r[11]] || 'sem alimentador'], ['Área', r[14] ? 'Urbana' : ''], ['Acesso', ['', 'Sim', 'Não'][r[15]] || ''], ['Visto em', r[10] ? d8(r[10]) : ''], ['Registro', J.obs[r[12]] || '']].filter(x => x[1] !== '');
    balao(lo, la, `<h3><span class="q" style="--c:${VCOR[r[2]]}"></span>Árvore do VERA</h3><span class="onde">${VNOM[r[2]]}${r[13] ? ', distâncias estimadas' : ''}</span><dl>${L.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>${links(la, lo)}`);
  }
  // clique: a árvore mais perto do ponto, se houver uma à vista
  function clica(e, raio = 12) { if (!E.vera || !J || !map.getLayer('vera') || map.getZoom() < 12) return false; const q = map.queryRenderedFeatures([[e.point.x - raio, e.point.y - raio], [e.point.x + raio, e.point.y + raio]], {layers: ['vera']}); if (!q.length) return false; const f = q.reduce((a, b) => { const d = x => { const p = map.project(x.geometry.coordinates); return (p.x - e.point.x) ** 2 + (p.y - e.point.y) ** 2; }; return d(a) <= d(b) ? a : b; }); ficha(f.id); return true; }
  const dica = e => { if (!E.vera || !J || !map.getLayer('vera') || map.getZoom() < 12) return ''; const q = map.queryRenderedFeatures([[e.point.x - 8, e.point.y - 8], [e.point.x + 8, e.point.y + 8]], {layers: ['vera']})[0]; if (!q) return ''; const r = J.L[q.id]; return `${J.esp[r[3]]}${r[4] != null ? ', ' + nf(r[4] / 10, 0) + ' m' : ''}\n${VNOM[r[2]]}`; };
  return {pega, pronta: () => !!J, desenha, legenda, bloco, clica, dica};
}
