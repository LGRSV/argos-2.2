/* Fluxograma: entrada com login e senha e comentário em qualquer parte da página (caixa, seta ou título).
   O login é o mesmo do Escopo: as funções do banco recebem p_pagina 'escopo'. Cada parte tem um identificador fixo (data-c, nas setas
   também data-h); o comentário fica preso a ele, com 'fluxo:' na frente. Login e senha ficam só nesta aba e somem ao fechar.
   Banco: argos_comentarios_lista, argos_comenta e argos_comentario_resolve. */
(function () {
  'use strict';
  const API = 'https://uabpevnjfcwidbjscowq.supabase.co/rest/v1/rpc/', CHAVE = 'sb_publishable_SHH7EV0MT5grOTdCFM-V-w_FqPrtzPh';
  const PAG = 'escopo', PRE = 'fluxo:', GUARDA = 'argos21-fluxo', NS = 'http://www.w3.org/2000/svg', H = document.documentElement, ERRO_LOGIN = 'Login ou senha errados.';
  const $ = i => document.getElementById(i), esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const quando = t => { const d = new Date(t); return isNaN(d) ? '' : d.toLocaleString('pt-BR', {day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'}); };
  const data = (a, b) => new Date(a.criado_em) - new Date(b.criado_em);
  let sess = null, lista = [], modo = false, alvo = null, resp = null, ver = 'parte', filtro = 'aberto', entrou = false, apaga = 0;
  const depois = [];

  const css = document.createElement('style');
  css.textContent = `
#cm-entra{display:none;position:fixed;inset:0;z-index:40;place-items:center;padding:16px;background:var(--bg);overflow:auto}html.fechado #cm-entra{display:grid}
#cm-entra form{width:min(420px,100%);background:var(--p);border:2px solid var(--ln);border-radius:16px;padding:26px 24px;display:grid;gap:14px}
#cm-entra h1{font-size:28px;margin:0;letter-spacing:-.01em}#cm-entra p{margin:0}#cm-entra label{display:grid;gap:6px;font-weight:600}
#cm-entra input,#cm-esc{font:inherit;color:var(--fg);background:#0b0d0e;border:2px solid var(--ln);border-radius:10px;padding:10px 12px;min-height:48px;width:100%}
#cm-entra input:focus,#cm-esc:focus{outline:none;border-color:var(--ac)}
#cm-entra form>button,#cm-novo>button{font:inherit;font-weight:700;color:#14181b;background:var(--ac);border:0;border-radius:12px;min-height:48px;padding:8px 22px;cursor:pointer}
#cm-entra button:disabled,#cm-pn button:disabled{opacity:.5;cursor:default}.cm-av{min-height:1.4em;margin:0;color:#fca5a5;font-weight:600}#cm-novo .cm-av:empty{display:none}
#cm-barra{display:none;position:sticky;top:0;z-index:20;flex-wrap:wrap;gap:8px;align-items:center;justify-content:flex-end;padding:10px 24px;background:#111314f2;border-bottom:1px solid var(--ln)}html.dentro #cm-barra{display:flex}
#cm-barra button,#cm-pn header button,.cm-ac button,.cm-fil button{font:inherit;font-weight:600;color:var(--fg);background:var(--p);border:2px solid var(--ln);border-radius:12px;min-height:44px;padding:6px 14px;cursor:pointer}
#cm-barra button:hover,#cm-pn header button:hover,.cm-ac button:hover,.cm-fil button:hover{border-color:var(--ac)}
#cm-bc[aria-pressed=true],.cm-fil button[aria-pressed=true]{background:var(--ac);border-color:var(--ac);color:#14181b}
#cm-bt i{font-style:normal;background:#fde047;color:#111;border-radius:10px;padding:0 7px;margin-left:6px}#cm-quem{color:var(--mu)}
#cm-dica{flex-basis:100%;margin:0;text-align:right;color:#fde047;font-weight:600}
main [data-c],main [data-h]{scroll-margin-top:96px}
.comentando main [data-c]:not(path):hover,.comentando main [data-h]:not(path):hover{outline:3px dashed #fde047;outline-offset:3px;cursor:pointer}
.comentando .hit{pointer-events:stroke;cursor:pointer}.comentando .hit:hover+path{stroke:#fde047;stroke-width:5}
.selo{position:absolute;top:-12px;right:-10px;z-index:3;min-width:26px;height:26px;padding:0 7px;border-radius:13px;background:#fde047;color:#111;font:700 14px/26px system-ui,sans-serif;font-style:normal;text-align:center;cursor:pointer;box-shadow:0 0 0 3px var(--bg)}
h2>.selo,h3>.selo,h4>.selo{position:relative;top:-2px;right:auto;display:inline-block;margin-left:10px;vertical-align:middle}.sd>.selo{top:-3px;right:auto;left:58px}
.selo-s{pointer-events:all;cursor:pointer}.selo-s circle{fill:#fde047;stroke:#111314;stroke-width:3}.selo-s text{fill:#111;font:700 13px system-ui,sans-serif;text-anchor:middle}
.marcada{outline:3px solid #fde047!important;outline-offset:4px}path.marcada{stroke:#fde047!important;stroke-width:5!important;opacity:1!important}
@keyframes cm-acende{0%,100%{box-shadow:0 0 0 0 #fde04700}50%{box-shadow:0 0 0 14px #fde04777}}.acesa{animation:cm-acende .9s ease 3}path.acesa{stroke:#fde047!important;stroke-width:8!important;opacity:1!important}
#cm-pn{position:fixed;top:0;right:0;bottom:0;z-index:30;width:min(440px,100vw);display:flex;flex-direction:column;background:#14181b;border-left:2px solid var(--ac);box-shadow:-14px 0 30px #0009}#cm-pn[hidden]{display:none}
#cm-pn.esq{right:auto;left:0;border-left:0;border-right:2px solid var(--ac);box-shadow:14px 0 30px #0009}
#cm-pn header{display:flex;gap:10px;align-items:flex-start;padding:14px 18px 12px;border-bottom:1px solid var(--ln)}#cm-tit{font-size:19px;line-height:1.3;margin:6px 0 0;flex:1;overflow-wrap:anywhere}
#cm-x{width:44px;padding:0!important;font-size:24px!important;line-height:1}#cm-corpo{flex:1;overflow:auto;padding:12px 18px}
#cm-novo{display:grid;gap:8px;padding:12px 18px 16px;border-top:1px solid var(--ln)}#cm-novo[hidden]{display:none}#cm-esc{min-height:84px;resize:vertical}
#cm-resp{margin:0;color:var(--mu)}#cm-resp[hidden]{display:none}#cm-resp button{font:inherit;font-weight:600;color:var(--ac);background:none;border:0;cursor:pointer;padding:0 4px}
.cm-t{background:var(--p);border:2px solid var(--ln);border-radius:14px;padding:10px 14px;margin:0 0 12px}.cm-t.res{opacity:.75}.cm-ok{color:var(--ok);font-weight:700;margin:0 0 4px}
.cm-i p{margin:0}.cm-q time{color:var(--mu);font-size:15px;margin-left:6px}.cm-txt{white-space:pre-wrap;margin:2px 0 8px!important;overflow-wrap:anywhere}
.cm-i.rp{margin-left:14px;padding-left:12px;border-left:3px solid var(--ln)}.cm-ac{display:flex;gap:8px;flex-wrap:wrap}.cm-ac button{min-height:40px;padding:4px 12px}
.cm-fil{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 12px}.cm-vz{color:var(--mu)}.cm-nota{color:#fde047;font-weight:600}
.cm-li{display:block;width:100%;text-align:left;font:inherit;color:inherit;background:var(--p);border:2px solid var(--ln);border-radius:14px;padding:10px 14px;margin:0 0 10px;cursor:pointer}.cm-li:hover{border-color:var(--ac)}
.cm-li u{display:block;text-decoration:none;color:var(--ac);font-weight:600;font-size:15px;margin-bottom:4px;overflow-wrap:anywhere}.cm-li span{display:block}.cm-li time{color:var(--mu)}.cm-li .cm-txt{color:var(--mu)}.cm-li small{color:var(--mu);font-size:15px}
@media(max-width:760px){#cm-pn,#cm-pn.esq{top:auto;left:0;right:0;width:100%;height:62vh;height:62dvh;border:0;border-top:2px solid var(--ac);box-shadow:0 -14px 30px #0009}#cm-barra{padding:8px 12px}#cm-quem{display:none}#cm-dica{text-align:left}}`;
  document.head.append(css);

  // tela de entrada, barra de cima e painel da conversa
  const en = document.createElement('div'); en.id = 'cm-entra';
  en.innerHTML = `<form autocomplete="on"><h1>Fluxograma do ARGOS</h1><p>Entre com o mesmo login e senha do Escopo.</p>
    <label>Login<input name="u" autocomplete="username" required></label><label>Senha<input name="s" type="password" autocomplete="current-password" required></label>
    <p class="cm-av" role="alert"></p><button>Entrar</button></form>`;
  const ba = document.createElement('div'); ba.id = 'cm-barra';
  ba.innerHTML = `<button id="cm-bc" aria-pressed="false">Comentar</button><button id="cm-bt">Ver todos</button><span id="cm-quem"></span><button id="cm-sair">Sair</button>
    <p id="cm-dica" hidden>Clique numa caixa, numa seta ou num título para comentar.</p>`;
  const pn = document.createElement('aside'); pn.id = 'cm-pn'; pn.hidden = true; pn.setAttribute('aria-label', 'Comentários');
  pn.innerHTML = `<header><h2 id="cm-tit"></h2><button id="cm-x" aria-label="Fechar">×</button></header><div id="cm-corpo"></div>
    <form id="cm-novo"><p id="cm-resp" hidden></p><textarea id="cm-esc" placeholder="Escreva seu comentário" aria-label="Seu comentário"></textarea><p class="cm-av" role="alert"></p><button>Enviar</button></form>`;
  document.body.prepend(en, ba); document.body.append(pn);
  const fe = en.querySelector('form'), avE = en.querySelector('.cm-av'), fn = $('cm-novo'), avN = fn.querySelector('.cm-av'), tx = $('cm-esc');

  async function rpc(f, corpo) {
    let r, t;
    try { r = await fetch(API + f, {method: 'POST', headers: {apikey: CHAVE, 'Content-Type': 'application/json'}, body: JSON.stringify(corpo)}); t = await r.text(); }
    catch (e) { throw new Error('Sem conexão com o servidor. Tente de novo.'); }
    if (!r.ok) { let m = t; try { m = JSON.parse(t).message || t; } catch (e) {} throw new Error(String(m).includes('login inválido') ? ERRO_LOGIN : 'O servidor não aceitou agora. Tente de novo.'); }
    return t ? JSON.parse(t) : null;
  }
  async function chama(f, x) {
    try { return await rpc(f, {p_login: sess.u, p_senha: sess.s, p_pagina: PAG, ...x}); }
    catch (e) { if (e.message === ERRO_LOGIN) sai(ERRO_LOGIN); throw e; }
  }
  const so = l => (Array.isArray(l) ? l : []).filter(c => String(c.alvo || '').startsWith(PRE));      // a lista é a do Escopo inteiro: aqui só o que é do fluxograma
  const guarda = v => { try { v ? sessionStorage.setItem(GUARDA, JSON.stringify(v)) : sessionStorage.removeItem(GUARDA); } catch (e) {} };

  // entrar: a página só aparece depois que a lista de comentários responde sem erro
  async function entra(u, s, guardado) {
    const b = fe.querySelector('button'); b.disabled = true; avE.textContent = guardado ? 'Entrando…' : 'Conferindo…';
    try { lista = so(await rpc('argos_comentarios_lista', {p_login: u, p_senha: s, p_pagina: PAG})); }
    catch (e) { avE.textContent = e.message; b.disabled = false; if (guardado && e.message === ERRO_LOGIN) guarda(null); return; }
    b.disabled = false; sess = {u, s}; guarda(sess); fe.reset(); avE.textContent = ''; $('cm-quem').textContent = u;
    H.classList.remove('fechado'); H.classList.add('dentro');
    if (!entrou) { entrou = true; depois.splice(0).forEach(f => f()); } else dispatchEvent(new Event('resize'));
    selos();
  }
  fe.onsubmit = e => { e.preventDefault(); const u = fe.u.value.trim(); if (u && fe.s.value) entra(u, fe.s.value); };
  function sai(msg) {
    sess = null; lista = []; guarda(null); tx.value = ''; modoC(false); fecha(); const dg = $('dg'); if (dg && dg.open) dg.close();
    H.classList.add('fechado'); H.classList.remove('dentro'); avE.textContent = msg || ''; selos();
  }
  async function carrega() {
    if (!sess) return;
    try { lista = so(await chama('argos_comentarios_lista', {})); } catch (e) { return; }
    selos(); if (!pn.hidden) desenha();
  }

  // modo comentário: clicar numa parte abre a conversa dela
  function modoC(on) { modo = on; H.classList.toggle('comentando', on); $('cm-bc').setAttribute('aria-pressed', String(on)); $('cm-dica').hidden = !on; ajusta(); }
  const acha = c => c ? document.querySelector(`main [data-c="${CSS.escape(c)}"]`) : null;
  const rotulo = c => { const e = acha(c); return (e && e.dataset.rot) || (lista.find(x => x.alvo === PRE + c) || {}).alvo_rotulo || c; };
  const ajusta = () => { pn.style.top = innerWidth > 760 ? ba.offsetHeight + 'px' : ''; };      // no computador o painel começa embaixo da barra
  function lado(e) { const r = e && e.getBoundingClientRect(); pn.classList.toggle('esq', !!r && innerWidth > 760 && r.left + r.width / 2 > innerWidth / 2); }      // o painel abre do lado contrário da parte, para ela continuar à vista
  function marca() { for (const x of document.querySelectorAll('.marcada')) x.classList.remove('marcada'); const e = !pn.hidden && ver === 'parte' && acha(alvo); if (e) e.classList.add('marcada'); }
  function abreParte(c) { if (c !== alvo) tx.value = ''; alvo = c; resp = null; ver = 'parte'; avN.textContent = ''; desenha(); $('cm-corpo').scrollTop = 0; pn.hidden = false; ajusta(); lado(acha(c)); marca(); const e_ = acha(c); if (e_ && innerWidth <= 760) { const r = e_.getBoundingClientRect(); if (r.bottom > innerHeight * .36) scrollBy({top: r.top - 70, behavior: 'smooth'}); } }
  function fecha() { pn.hidden = true; alvo = null; resp = null; marca(); }
  function vai(c) {      // da lista geral até a parte: leva, acende e abre a conversa
    const e = acha(c); abreParte(c); if (!e) return;
    e.scrollIntoView({behavior: 'smooth', block: innerWidth <= 760 ? 'start' : 'center'});
    e.classList.remove('acesa'); void e.getBoundingClientRect(); e.classList.add('acesa'); clearTimeout(apaga); apaga = setTimeout(() => e.classList.remove('acesa'), 3200);
  }

  const item = (x, rp) => `<div class="cm-i${rp ? ' rp' : ''}"><p class="cm-q"><b>${esc(x.nome || x.login)}</b><time datetime="${esc(x.criado_em)}">${quando(x.criado_em)}</time></p><p class="cm-txt">${esc(x.texto)}</p></div>`;
  const fio = c => `<div class="cm-t${c.resolvido ? ' res' : ''}">${c.resolvido ? '<p class="cm-ok">Resolvido</p>' : ''}${item(c)}${lista.filter(x => x.resposta_de === c.id).sort(data).map(x => item(x, 1)).join('')}`
    + `<div class="cm-ac"><button data-resp="${esc(c.id)}">Responder</button><button data-res="${esc(c.id)}">${c.resolvido ? 'Reabrir' : 'Resolver'}</button></div></div>`;
  function desenha() {
    const corpo = $('cm-corpo'), raiz = lista.filter(x => !x.resposta_de), ab = raiz.filter(x => !x.resolvido), rs = raiz.filter(x => x.resolvido);
    if (ver === 'lista') {
      const L = (filtro === 'aberto' ? ab : rs).slice().sort((a, b) => data(b, a));
      $('cm-tit').textContent = 'Todos os comentários'; fn.hidden = true;
      corpo.innerHTML = `<div class="cm-fil" role="group" aria-label="Mostrar"><button data-f="aberto" aria-pressed="${filtro === 'aberto'}">Abertos (${ab.length})</button><button data-f="resolvido" aria-pressed="${filtro === 'resolvido'}">Resolvidos (${rs.length})</button></div>`
        + (L.length ? L.map(x => { const c = x.alvo.slice(PRE.length), n = lista.filter(y => y.resposta_de === x.id).length;
          return `<button class="cm-li" data-ir="${esc(c)}"><u>${esc(rotulo(c))}</u><span><b>${esc(x.nome || x.login)}</b> <time>${quando(x.criado_em)}</time></span><span class="cm-txt">${esc(x.texto)}</span>${n ? `<small>${n} ${n > 1 ? 'respostas' : 'resposta'}</small>` : ''}</button>`; }).join('')
          : `<p class="cm-vz">${filtro === 'aberto' ? 'Nenhum comentário aberto.' : 'Nenhum comentário resolvido.'}</p>`);
      return;
    }
    const R = raiz.filter(x => x.alvo === PRE + alvo).sort((a, b) => a.resolvido - b.resolvido || data(a, b)), q = resp != null && lista.find(x => x.id === resp);
    $('cm-tit').textContent = rotulo(alvo); fn.hidden = false;
    corpo.innerHTML = (acha(alvo) ? '' : document.querySelector(`[data-c="${CSS.escape(alvo)}"]`) ? '<p class="cm-nota">Esta parte não aparece nesta tela agora.</p>' : '<p class="cm-nota">Esta parte mudou ou saiu da página. Os comentários dela continuam aqui.</p>') + (R.length ? R.map(fio).join('') : '<p class="cm-vz">Nenhum comentário aqui ainda. Escreva o primeiro.</p>');
    $('cm-resp').hidden = !q; $('cm-resp').innerHTML = q ? `Respondendo a <b>${esc(q.nome || q.login)}</b> <button type="button" data-cancela>Cancelar</button>` : '';
  }

  // selo: quantos comentários abertos tem cada parte. Nas setas, uma bolinha no meio da linha
  function selos() {
    for (const x of document.querySelectorAll('.selo,.selo-s')) x.remove();
    const n = new Map(); let tot = 0;
    if (sess) for (const x of lista) if (!x.resposta_de && !x.resolvido) { const c = x.alvo.slice(PRE.length); n.set(c, (n.get(c) || 0) + 1); tot++; }
    for (const [c, k] of n) {
      const e = acha(c); if (!e) continue; const tit = k + (k > 1 ? ' comentários abertos' : ' comentário aberto');
      if (e instanceof SVGPathElement) { const L = e.getTotalLength(); if (!L) continue; const p = e.getPointAtLength(L / 2), g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'selo-s'); g.dataset.cm = c; g.innerHTML = `<title>${tit}</title><circle cx="${p.x}" cy="${p.y}" r="13"/><text x="${p.x}" y="${p.y + 4.5}">${k}</text>`; e.ownerSVGElement.append(g); }
      else { const i = document.createElement('i'); i.className = 'selo'; i.dataset.cm = c; i.title = tit; i.textContent = k; e.append(i); }
    }
    $('cm-bt').innerHTML = 'Ver todos' + (tot ? `<i>${tot}</i>` : '');
    marca();
  }

  $('cm-bc').onclick = () => modoC(!modo);
  $('cm-bt').onclick = () => { ver = 'lista'; desenha(); $('cm-corpo').scrollTop = 0; pn.hidden = false; ajusta(); lado(null); marca(); };
  $('cm-sair').onclick = () => sai('');
  $('cm-x').onclick = fecha;
  $('cm-corpo').onclick = async e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.f) { filtro = b.dataset.f; return desenha(); }
    if (b.dataset.ir != null) return vai(b.dataset.ir);
    const id = b.dataset.resp ?? b.dataset.res, c = lista.find(x => String(x.id) === id); if (!c) return;
    if (b.dataset.resp != null) { resp = c.id; desenha(); return tx.focus(); }
    b.disabled = true;
    try { await chama('argos_comentario_resolve', {p_id: c.id, p_resolvido: !c.resolvido}); await carrega(); } catch (x) { avN.textContent = x.message; b.disabled = false; }
  };
  $('cm-resp').onclick = e => { if (e.target.closest('[data-cancela]')) { resp = null; desenha(); } };
  let enviando = false;
  fn.onsubmit = async e => {
    e.preventDefault(); if (enviando) return; const t = tx.value.trim(); if (!alvo) return; if (!t) { avN.textContent = 'Escreva o comentário.'; return tx.focus(); } const b = fn.querySelector('button'), pra = alvo; enviando = true; b.disabled = true; avN.textContent = '';
    try { await chama('argos_comenta', {p_alvo: PRE + pra, p_alvo_rotulo: rotulo(pra), p_texto: t, p_resposta_de: resp}); if (alvo === pra) tx.value = ''; resp = null; const n = lista.length; await carrega(); if (lista.length <= n) avN.textContent = 'Comentário gravado. A lista não atualizou: recarregue a página.'; }
    catch (x) { avN.textContent = x.message; }
    b.disabled = false; enviando = false;
  };
  tx.onkeydown = e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) fn.requestSubmit(); };
  // no modo comentário o clique numa parte não abre o passo a passo: abre a conversa. O selo abre a conversa sempre
  document.addEventListener('click', e => {
    if (!sess || !e.target.closest) return;
    const s = e.target.closest('.selo,.selo-s');
    if (s) { e.preventDefault(); e.stopPropagation(); return abreParte(s.dataset.cm); }
    if (!modo || !e.target.closest('main')) return;
    const p = e.target.closest('[data-c],[data-h]'); if (!p) return;
    e.preventDefault(); e.stopPropagation(); abreParte(p.dataset.c || p.dataset.h);
  }, true);
  document.addEventListener('keydown', e => {
    if (!sess || document.querySelector('dialog[open]')) return;
    if (e.key === 'Escape') { if (!pn.hidden) fecha(); else if (modo) modoC(false); return; }
    const p = e.target; if (modo && e.key === 'Enter' && p.dataset && p.dataset.c && p.closest('main')) { e.preventDefault(); e.stopPropagation(); abreParte(p.dataset.c); }
  }, true);
  addEventListener('resize', ajusta);
  setInterval(() => { if (sess && !document.hidden) carrega(); }, 60000);      // comentário de outra pessoa aparece em até 1 minuto

  window.CM = {selos, depois: f => entrou ? f() : depois.push(f)};
  const g = (() => { try { return JSON.parse(sessionStorage.getItem(GUARDA)); } catch (e) { return null; } })();
  if (g && g.u && g.s) { fe.u.value = g.u; entra(g.u, g.s, true); }
})();
