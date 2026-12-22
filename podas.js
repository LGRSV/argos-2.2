// Camada Podas: as quadras de Palmas, Araguaína e Gurupi pintadas pela situação da poda, com a divisa de cada quadra e os indicadores
// da página Podas do ARGOS 2.0 (os mesmos dados: OS de poda dos últimos 6 meses, pendentes, emergenciais e NAE dos alimentadores).
export const PCOR = {executado: '#22c55e', pendente: '#facc15', critico: '#ef4444', sem: '#94a3b8'}, PROT = {executado: 'Podada nos últimos 6 meses', pendente: 'Poda pendente', critico: 'Pendente emergencial ou urgente', sem: 'Sem poda recente'};
const ORDEM = ['critico', 'pendente', 'executado', 'sem'], OP = {executado: .42, pendente: .5, critico: .58, sem: .2};
export function podas({map, le, E, balao, links, avisa, nf, int, pinta, painel}) {
  let P = null, carga = null; const A = [];
  const pega = () => P || (carga ||= le('podas.json').then(j => { P = j; monta(); pinta(); painel(); }).catch(() => { carga = null; avisa('Não consegui carregar as podas. Confira a internet e ligue de novo.'); }), null);
  const dt = s => s ? s.slice(0, 10).split('-').reverse().join('/') : '';
  function monta() {
    const F = [], Q = [], O = [];
    for (const [c, L] of Object.entries(P.cidades)) for (const a of L) { A.push([c, a]); F.push({type: 'Feature', id: A.length - 1, properties: {st: a.st}, geometry: a.geo}); }
    for (const L of Object.values(P.quadras || {})) for (const q of L) Q.push({type: 'Feature', properties: {n: q.n}, geometry: q.geo});
    for (const L of Object.values(P.pontos || {})) for (const p of L) if (p[2] !== 'executado') O.push({type: 'Feature', properties: {st: p[2], os: p[3], pr: p[5] || '', d: p[6] || '', at: p[7] || '', tp: p[8] || '', al: p[9] || '', pz: p[11] || ''}, geometry: {type: 'Point', coordinates: [p[1], p[0]]}});
    map.addSource('pdA', {type: 'geojson', data: {type: 'FeatureCollection', features: F}}); map.addSource('pdQ', {type: 'geojson', data: {type: 'FeatureCollection', features: Q}}); map.addSource('pdO', {type: 'geojson', data: {type: 'FeatureCollection', features: O}});
    const antes = map.getLayer('btr') ? 'btr' : undefined;
    map.addLayer({id: 'pdA', type: 'fill', source: 'pdA', paint: {'fill-color': ['match', ['get', 'st'], 'executado', PCOR.executado, 'pendente', PCOR.pendente, 'critico', PCOR.critico, PCOR.sem], 'fill-opacity': ['match', ['get', 'st'], 'executado', OP.executado, 'pendente', OP.pendente, 'critico', OP.critico, OP.sem]}}, antes);
    map.addLayer({id: 'pdAl', type: 'line', source: 'pdA', paint: {'line-color': ['match', ['get', 'st'], 'executado', PCOR.executado, 'pendente', PCOR.pendente, 'critico', PCOR.critico, '#cbd5e1'], 'line-width': ['interpolate', ['linear'], ['zoom'], 11, .6, 16, 1.6], 'line-opacity': .9}}, antes);
    map.addLayer({id: 'pdQ', type: 'line', source: 'pdQ', minzoom: 12.5, paint: {'line-color': '#ffffff', 'line-width': ['interpolate', ['linear'], ['zoom'], 12.5, .8, 17, 2.2], 'line-dasharray': [3, 1.5], 'line-opacity': .85}}, antes);
    map.addLayer({id: 'pdQn', type: 'symbol', source: 'pdQ', minzoom: 15, layout: {'icon-image': ['concat', 'S|', ['get', 'n']], 'icon-allow-overlap': false, 'icon-padding': 2}}, 'aTR');
    map.addLayer({id: 'pdO', type: 'circle', source: 'pdO', minzoom: 12, paint: {'circle-radius': ['interpolate', ['linear'], ['zoom'], 12, 3.5, 17, 7], 'circle-color': ['match', ['get', 'st'], 'critico', PCOR.critico, PCOR.pendente], 'circle-stroke-color': '#0b0e10', 'circle-stroke-width': 1.5}}, 'aTR');
  }
  const ligadas = () => ORDEM.filter(k => !E.off.has('poda:' + k));
  function desenha() { const on = !!E.poda && !!P; for (const i of ['pdA', 'pdAl', 'pdQ', 'pdQn', 'pdO']) if (map.getLayer(i)) map.setLayoutProperty(i, 'visibility', on ? 'visible' : 'none'); if (!on) return; const f = ['in', ['get', 'st'], ['literal', ligadas()]]; for (const i of ['pdA', 'pdAl', 'pdO']) map.setFilter(i, f); }
  const cidades = c => c ? (P.cidades[c] ? [c] : []) : Object.keys(P.cidades), conta = (cs, al) => { const n = {executado: 0, pendente: 0, critico: 0, sem: 0}; for (const c of cs) for (const a of P.cidades[c]) if (!al || (a.als || []).includes(al)) n[a.st]++; return n; };
  function legenda() {
    if (!E.poda) return ''; if (!pega()) return '<table><tr><th>Podas</th><td>carregando…</td></tr></table>'; const n = conta(cidades(E.reg && E.reg.k === 'mun' ? E.reg.v : null));
    return `<table><tr><th>Podas, quadras</th><th>${int(Object.values(n).reduce((a, b) => a + b, 0))}</th></tr>${ORDEM.map(k => `<tr class="${E.off.has('poda:' + k) ? 'of' : ''}"><td><button data-k="poda:${k}" aria-pressed="${!E.off.has('poda:' + k)}"><span class="q" style="--c:${PCOR[k]}"></span>${PROT[k]}</button></td><td>${int(n[k])}</td></tr>`).join('')}</table><p class="lei">Palmas, Araguaína e Gurupi · OS até ${dt(P.gerado)}</p>`;
  }
  // bloco do painel: a cidade escolhida (ou as três), ou as quadras de um alimentador
  function bloco(cidade, al) {
    if (!pega()) return '<h2>Podas</h2><p>Carregando…</p>'; const cs = cidades(cidade); if (!cs.length && !al) return '';
    const n = conta(cs.length ? cs : Object.keys(P.cidades), al), tot = Object.values(n).reduce((a, b) => a + b, 0); if (!tot) return al ? '' : '<h2>Podas</h2><p>Sem quadras com poda aqui.</p>';
    const L = (cs.length ? cs : Object.keys(P.cidades)).flatMap(c => P.cidades[c].filter(a => !al || (a.als || []).includes(al)).map(a => [c, a])), pend = L.reduce((s, [, a]) => s + (a.pend || 0), 0), crit = L.reduce((s, [, a]) => s + (a.crit || 0), 0), ex = L.reduce((s, [, a]) => s + (a.exec6m || 0), 0);
    const altos = cs.length === 1 && !al ? Object.entries((P.nae_alim || {})[cs[0]] || {}).filter(([, [q]]) => q >= (P.nae_alim_min || 5)).sort((a, b) => b[1][0] / b[1][1] - a[1][0] / a[1][1]) : [], corte = cs.length === 1 && P.corte_nae100km ? P.corte_nae100km[cs[0]] : null;
    return `<h2>Podas <span>${al ? 'quadras do alimentador' : cs.length === 1 ? cs[0] : 'Palmas, Araguaína e Gurupi'}</span></h2><div class="bar">${ORDEM.map(k => n[k] ? `<i style="--c:${PCOR[k]};flex:${n[k]}"></i>` : '').join('')}</div><table>${ORDEM.map(k => `<tr><td><span class="q" style="--c:${PCOR[k]}"></span>${PROT[k]}</td><td>${int(n[k])}</td><td>${nf(n[k] / tot * 100, 0)}%</td></tr>`).join('')}</table><table><tr><td>OS de poda feitas em ${P.janela_dias || 182} dias</td><td>${int(ex)}</td></tr><tr><td>OS de poda pendentes</td><td>${int(pend)}</td></tr><tr><td>Delas, emergenciais ou urgentes</td><td>${int(crit)}</td></tr></table>${altos.length ? `<table><tr><th>Alimentadores com NAE alta</th><th>por 100 km</th></tr>${altos.slice(0, 8).map(([a, [q, k]]) => `<tr><td><button class="lk2" data-al="${a}">${a}</button></td><td>${nf(q / k * 100, 1)}</td></tr>`).join('')}</table>${corte != null ? `<p class="lei">Corte de ${cs[0]}: ${nf(corte, 1)} NAE por 100 km, com pelo menos ${P.nae_alim_min || 5} ocorrências.</p>` : ''}` : ''}<p class="lei">Dados da página Podas do ARGOS 2.0, OS até ${dt(P.gerado)}.</p>`;
  }
  function ficha([c, a], lo, la) {
    const os = (a.os || []).map(o => `<li><b>${o[0]}</b> ${o[1].toLowerCase()}${o[2] ? ', ' + o[2].toLowerCase() : ''}${o[3] ? ', ' + dt(o[3]) : ''}</li>`).join('');
    balao(lo, la, `<h3><span class="q" style="--c:${PCOR[a.st]}"></span>${a.nome || 'Quadra'} · ${c}</h3><span class="onde">${PROT[a.st]}${a.motivo ? ': ' + a.motivo : ''}</span><dl><dt>Podas feitas em 6 meses</dt><dd>${int(a.exec6m || 0)}</dd><dt>Última poda</dt><dd>${dt(a.ult) || 'nenhuma registrada'}</dd><dt>Pendentes</dt><dd>${int(a.pend || 0)}${a.crit ? `, ${int(a.crit)} emergenciais ou urgentes` : ''}</dd><dt>OS de poda, no total</dt><dd>${int(a.total || 0)}</dd><dt>Alimentadores</dt><dd>${(a.als || []).map(x => (a.nae_alto || []).includes(x) ? `${x} <em>NAE alta</em>` : x).join(', ') || '—'}</dd></dl>${os ? `<ul class="pdos">${os}</ul>` : ''}${links(la, lo)}`);
  }
  // clique: a OS em aberto mais perto; senão, a quadra embaixo do ponto
  function clica(e) {
    if (!E.poda || !P || !map.getLayer('pdA')) return false; const r = 10, b = [[e.point.x - r, e.point.y - r], [e.point.x + r, e.point.y + r]];
    const o = map.getZoom() >= 12 && map.queryRenderedFeatures(b, {layers: ['pdO']})[0]; if (o) { const p = o.properties, [lo, la] = o.geometry.coordinates; balao(lo, la, `<h3><span class="q" style="--c:${PCOR[p.st]}"></span>${p.os}</h3><span class="onde">OS de poda ${p.st === 'critico' ? 'emergencial ou urgente' : 'pendente'}</span><dl>${[['Prioridade', p.pr.toLowerCase()], ['Criada em', dt(p.d)], ['Prazo', dt(p.pz)], ['Onde', [p.tp, p.at].filter(Boolean).join(' ')], ['Alimentador', p.al]].filter(x => x[1]).map(([a, v]) => `<dt>${a}</dt><dd>${v}</dd>`).join('')}</dl>${links(la, lo)}`); return true; }
    const q = map.queryRenderedFeatures(e.point, {layers: ['pdA']})[0]; if (!q) return false; ficha(A[q.id], e.lngLat.lng, e.lngLat.lat); return true;
  }
  return {pega, pronta: () => !!P, desenha, legenda, bloco, clica, cidade: c => !!(P && P.cidades[c])};
}
