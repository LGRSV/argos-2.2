// Camada Podas: a programação de poda (áreas do mapa do Thaynan) pintada pelo que as OS de poda da OS_STATUS dizem, as divisas de quadra,
// as OS de poda em aberto e o TEEP dos lotes de 2026. Tudo refeito junto com o resto do mapa (gera/podas.py).
import {planilha, baixa} from './xlsx.js?v=12221654';
export const PCOR = {exec_2026: '#22c55e', exec_2025: '#facc15', em_execucao: '#fb923c', pendentes: '#60a5fa'}, PROT = {exec_2026: 'Executado 2026', exec_2025: 'Executado 2025', em_execucao: 'Em execução', pendentes: 'Pendente'};
const ORDEM = ['exec_2026', 'exec_2025', 'em_execucao', 'pendentes'], MS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
export function podas({map, le, E, balao, links, avisa, nf, int, pinta, painel}) {
  let P = null, carga = null;
  const pega = () => P || (carga ||= le('podas.json').then(j => { P = j; monta(); pinta(); painel(); }).catch(() => { carga = null; avisa('Não consegui carregar as podas. Confira a internet e ligue de novo.'); }), null);
  const d8 = n => n ? `${String(n % 100).padStart(2, '0')}/${String(Math.floor(n / 100) % 100).padStart(2, '0')}/${Math.floor(n / 1e4)}` : '', dt = s => s ? s.slice(0, 10).split('-').reverse().join('/') : '', pct = x => nf(x * 100, 0) + '%';
  function monta() {
    const F = P.areas.map((a, i) => ({type: 'Feature', id: i, properties: {g: a.g}, geometry: {type: 'Polygon', coordinates: [a.geo]}})), Q = (P.quadras || []).map((q, i) => ({type: 'Feature', id: i, properties: {n: q.n, g: q.g}, geometry: q.geo}));
    const O = P.pontos.map(p => ({type: 'Feature', properties: {st: p[2], os: p[3], sit: p[4], cr: p[5], d: p[6], lim: p[7], al: p[8], eq: p[9]}, geometry: {type: 'Point', coordinates: [p[1], p[0]]}}));
    map.addSource('pdA', {type: 'geojson', data: {type: 'FeatureCollection', features: F}}); map.addSource('pdQ', {type: 'geojson', data: {type: 'FeatureCollection', features: Q}}); map.addSource('pdO', {type: 'geojson', data: {type: 'FeatureCollection', features: O}});
    const antes = map.getLayer('btr') ? 'btr' : undefined, cor = ['match', ['get', 'g'], ...ORDEM.flatMap(k => [k, PCOR[k]]), '#94a3b8'];
    map.addLayer({id: 'pdA', type: 'fill', source: 'pdA', paint: {'fill-color': cor, 'fill-opacity': .38}}, antes);
    map.addLayer({id: 'pdAl', type: 'line', source: 'pdA', paint: {'line-color': cor, 'line-width': ['interpolate', ['linear'], ['zoom'], 11, 1, 16, 2.4], 'line-opacity': .95}}, antes);
    map.addLayer({id: 'pdQf', type: 'fill', source: 'pdQ', minzoom: 15, paint: {'fill-color': '#000', 'fill-opacity': 0}}, antes);
    map.addLayer({id: 'pdQ', type: 'line', source: 'pdQ', minzoom: 12.5, paint: {'line-color': '#ffffff', 'line-width': ['interpolate', ['linear'], ['zoom'], 12.5, .7, 17, 2], 'line-dasharray': [3, 1.5], 'line-opacity': .8}}, antes);
    map.addLayer({id: 'pdQn', type: 'symbol', source: 'pdQ', minzoom: 15, layout: {'icon-image': ['concat', 'S|', ['get', 'n']], 'icon-allow-overlap': false, 'icon-padding': 2}}, 'aTR');
    map.addLayer({id: 'pdO', type: 'circle', source: 'pdO', minzoom: 12, paint: {'circle-radius': ['interpolate', ['linear'], ['zoom'], 12, 3.5, 17, 7], 'circle-color': ['match', ['get', 'st'], 'critico', '#ef4444', '#facc15'], 'circle-stroke-color': '#0b0e10', 'circle-stroke-width': 1.5}}, 'aTR');
  }
  const ligadas = () => ORDEM.filter(k => !E.off.has('poda:' + k));
  function desenha() {
    const on = !!E.poda && !!P; for (const i of ['pdA', 'pdAl', 'pdQf', 'pdQ', 'pdQn', 'pdO']) if (map.getLayer(i)) map.setLayoutProperty(i, 'visibility', on && (i !== 'pdO' || !E.off.has('poda:os')) ? 'visible' : 'none'); if (!on) return;
    const f = ['in', ['get', 'g'], ['literal', ligadas()]]; for (const i of ['pdA', 'pdAl']) map.setFilter(i, f);
  }
  const areasDe = c => P.areas.filter(a => !c || a.c === c), conta = L => { const n = Object.fromEntries(ORDEM.map(k => [k, 0])); for (const a of L) n[a.g]++; return n; };
  function legenda() {
    if (!E.poda) return ''; if (!pega()) return '<table><tr><th>Podas</th><td>carregando…</td></tr></table>'; const c = E.reg && E.reg.k === 'mun' && P.areas.some(a => a.c === E.reg.v) ? E.reg.v : null, n = conta(areasDe(c));
    return `<table><tr><th>Podas, áreas da programação</th><th>${int(Object.values(n).reduce((a, b) => a + b, 0))}</th></tr>${ORDEM.map(k => `<tr class="${E.off.has('poda:' + k) ? 'of' : ''}"><td><button data-k="poda:${k}" aria-pressed="${!E.off.has('poda:' + k)}"><span class="q" style="--c:${PCOR[k]}"></span>${PROT[k]}</button></td><td>${int(n[k])}</td></tr>`).join('')}<tr class="${E.off.has('poda:os') ? 'of' : ''}"><td><button data-k="poda:os" aria-pressed="${!E.off.has('poda:os')}"><span class="q" style="--c:#facc15;border-radius:50%"></span>OS de poda em aberto</button></td><td>${int(P.pontos.length)}</td></tr></table>`;
  }
  // TEEP dos lotes de 2026: entregues, pendentes (90% ou mais executado e sem TEEP) e aderência, por regional
  function teep() {
    const T = P.teep, ad = x => x.total ? nf(x.entregues / x.total * 100, 1) + '%' : '—', lin = (n, x) => `<tr><td>${n}</td><td>${int(x.total)}</td><td>${int(x.entregues)}</td><td>${int(x.pendentes)}</td><td>${ad(x)}</td></tr>`;
    return `<h2>TEEP <span>lotes de poda de 2026</span></h2><div class="kmt"><b>${ad(T.geral)}</b><span>de aderência: ${int(T.geral.entregues)} TEEP entregues em ${int(T.geral.total)} lotes</span></div><table><tr><th>Regional</th><th>Lotes</th><th>Entregues</th><th>Pendentes, acima de 89%</th><th>Aderência</th></tr>${Object.entries(T.por_regional).map(([r, x]) => lin(r, x)).join('')}${lin('Total', T.geral)}</table>${T.novos ? `<p class="mud">${int(T.novos)} lotes de poda de 2026 ainda não estão na planilha de acompanhamento.</p>` : ''}<button class="mais" data-podas-xls="1">Baixar os lotes em Excel</button>`;
  }
  function bloco(cidade, al) {
    if (!pega()) return '<h2>Podas</h2><p>Carregando…</p>'; const L = al ? P.areas.filter(a => a.als.includes(al)) : areasDe(cidade && P.areas.some(a => a.c === cidade) ? cidade : null); if (al && !L.length) return '';
    const n = conta(L), tot = L.length || 1, s = k => L.reduce((x, a) => x + (a[k] || 0), 0);
    return `<h2>Podas <span>${al ? 'áreas do alimentador' : cidade && L.length && L.every(a => a.c === cidade) ? cidade : 'Palmas, Araguaína e Gurupi'}</span></h2><div class="bar">${ORDEM.map(k => n[k] ? `<i style="--c:${PCOR[k]};flex:${n[k]}"></i>` : '').join('')}</div><table>${ORDEM.map(k => `<tr><td><span class="q" style="--c:${PCOR[k]}"></span>${PROT[k]}</td><td>${int(n[k])}</td><td>${nf(n[k] / tot * 100, 0)}%</td></tr>`).join('')}</table><table><tr><td>Podas executadas em ${P.janela_dias} dias</td><td>${int(s('ex6'))}</td></tr><tr><td>OS de poda em aberto</td><td>${int(s('ab'))}</td></tr><tr><td>Delas, emergenciais ou urgentes</td><td>${int(s('cr'))}</td></tr><tr><td>Feitas pela linha viva, em ${P.janela_dias} dias</td><td>${int(s('lv'))}</td></tr></table>${al ? '' : teep()}`;
  }
  function ficha(a, lo, la) {
    const mm = P.meses.map(m => MS[+m.slice(5) - 1]), nt = a.nae.reduce((x, m) => x + m[0], 0), per = P.meses.length ? `${MS[+P.meses[0].slice(5) - 1]} a ${MS[+P.meses.at(-1).slice(5) - 1]}/${P.meses.at(-1).slice(0, 4)}` : '';
    const os = a.os.map(o => `<li><b>${o[0]}</b> ${o[1].toLowerCase()}${o[2] ? ', ' + o[2].toLowerCase() : ''}${o[4] ? ', feita em ' + d8(o[4]) : o[3] ? ', criada em ' + d8(o[3]) : ''}</li>`).join('');
    const qd = a.ar !== undefined; balao(lo, la, `<h3><span class="q" style="--c:${PCOR[a.g]}"></span>${qd ? 'Quadra ' : ''}${a.n || 'Área'} · ${a.c}</h3><span class="onde">${PROT[a.g]}${a.ult ? ', última poda em ' + d8(a.ult) : ''}${qd && a.ar ? `<br>Área da programação ${a.ar[0]}: ${PROT[a.ar[1]].toLowerCase()}` : ''}</span><dl><dt>Executadas em 6 meses</dt><dd>${int(a.ex6)}</dd><dt>Pendentes em ${dt(P.gerado)}</dt><dd>${int(a.ab)}${a.cr ? `, ${int(a.cr)} emergenciais ou urgentes` : ''}</dd><dt>Linha viva</dt><dd>${int(a.lv)}</dd><dt>Em 2026 e em 2025</dt><dd>${int(a.e26)} e ${int(a.e25)} executadas</dd><dt>OS de poda, no total</dt><dd>${int(a.q)}</dd><dt>Alimentadores</dt><dd>${a.als.join(', ') || '—'}</dd><dt>Equipes</dt><dd>${a.eqs.join(', ') || '—'}</dd></dl><h4 class="pdh">Crítica ${per}${nt ? '' : ' · sem NAE aqui'}</h4><table class="pdt"><tr><th></th>${mm.map(m => `<th>${m}</th>`).join('')}</tr>${[['NAE', 0, 0], ['DEC (h)', 1, 3], ['FEC', 2, 3]].map(([t, i, c]) => `<tr><td>${t}</td>${a.nae.map(m => `<td>${c ? nf(m[i], m[i] ? c : 0) : int(m[i])}</td>`).join('')}</tr>`).join('')}</table>${os ? `<ul class="pdos">${os}</ul>` : ''}${links(la, lo)}`);
  }
  function clica(e) {
    if (!E.poda || !P || !map.getLayer('pdA')) return false; const r = 10, b = [[e.point.x - r, e.point.y - r], [e.point.x + r, e.point.y + r]];
    const o = map.getZoom() >= 12 && !E.off.has('poda:os') && map.queryRenderedFeatures(b, {layers: ['pdO']})[0]; if (o) { const p = o.properties, [lo, la] = o.geometry.coordinates; balao(lo, la, `<h3><span class="q" style="--c:${p.st === 'critico' ? '#ef4444' : '#facc15'}"></span>${p.os}</h3><span class="onde">OS de poda ${p.sit.toLowerCase()}${p.cr ? ', ' + p.cr.toLowerCase() : ''}</span><dl>${[['Criada em', d8(p.d)], ['Prazo', d8(p.lim)], ['Alimentador', p.al], ['Equipe', p.eq]].filter(x => x[1]).map(([a, v]) => `<dt>${a}</dt><dd>${v}</dd>`).join('')}</dl>${links(la, lo)}`); return true; }
    const k = map.getZoom() >= 15 && map.queryRenderedFeatures(e.point, {layers: ['pdQf']})[0]; if (k) { ficha(P.quadras[k.id], e.lngLat.lng, e.lngLat.lat); return true; }
    const q = map.queryRenderedFeatures(e.point, {layers: ['pdA']})[0]; if (!q) return false; ficha(P.areas[q.id], e.lngLat.lng, e.lngLat.lat); return true;
  }
  document.addEventListener('click', async e => { if (!e.target.closest || !e.target.closest('[data-podas-xls]') || !P) return; avisa('Montando o Excel', 2e4);
    baixa(await planilha([{nome: 'Lotes de poda', cols: [['Localidade', 't', 22], ['Regional', 't', 10], ['Lote', 't', 9], ['Descrição', 't', 44], ['Equipe', 't', 13], ['Data de criação', 'd', 15], ['Data de execução', 'd', 16], ['TEEP', 't', 7], ['Qtd OS', 'n', 8], ['Executadas', 'n', 11], ['% executado', 'k', 12], ['Entrega ao COCM', 't', 15], ['Na planilha de acompanhamento', 't', 28], ['Com OS na OS_STATUS', 't', 20]], linhas: P.lotes.map(x => [x.loc, x.reg, x.lote, x.tit, x.eq, x.cri, x.fim, x.teep ? 'SIM' : 'NÃO', x.q, x.ex, x.pct * 100, dt(x.ent), x.acomp ? 'Sim' : 'Não', x.sem_os ? 'Não' : 'Sim'])}]), 'ARGOS - Lotes de poda e TEEP.xlsx'); avisa(`Excel pronto: ${int(P.lotes.length)} lotes`); });
  return {pega, pronta: () => !!P, desenha, legenda, bloco, clica, cidade: c => !!(P && P.areas.some(a => a.c === c))};
}
