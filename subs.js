/* Subcontractors no CRM (so PIN do office): cadastro, mandar projeto, preco, aceite, datas e mensagens.
 * Usa os helpers do index.html ($, esc, run, toast, S, shrinkBlob, openLead, setTab). A tela do sub fica em /sub/. */
var SUBS = (function () {
  var TR = ['Electrician', 'Plumber', 'Painter', 'Countertop', 'Tile', 'Flooring', 'Drywall / Plaster', 'HVAC', 'Glass / Mirrors', 'Installer', 'Other'];
  var TP = { 'Electrician': 'Eletricista', 'Plumber': 'Encanador', 'Painter': 'Pintor', 'Countertop': 'Countertop', 'Tile': 'Azulejo / Tile', 'Flooring': 'Piso', 'Drywall / Plaster': 'Drywall / Plaster', 'HVAC': 'HVAC', 'Glass / Mirrors': 'Vidro / Espelhos', 'Installer': 'Instalador', 'Other': 'Outro' };
  var ST = { Preco: ['Esperando o preço dele', '#f8ebc4'], Enviado: ['Preço recebido, falta você aprovar', '#f6d9b0'], Aprovado: ['Esperando ele aceitar', '#f8ebc4'], Aceito: ['Aceito', '#dcefe0'], Concluido: ['Concluído', '#eee5d9'], Recusado: ['Recusado', '#f7d4cc'], Cancelado: ['Cancelado', '#eee5d9'] };
  var B = null, D = null, id = null, busy = false, want = '', edit = null, sendTo = '', imgs = {}, thr = '', pics = [], last = 0;
  function call(fn) { return run.apply(null, [fn, S.pin, S.user].concat([].slice.call(arguments, 1))); }
  function val(s) { var x = $(s); return x ? x.value.trim() : ''; }
  function money(v) { return v ? '$' + Number(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : ''; }
  function day(d) { var p = String(d || '').split('-'); return p.length === 3 ? p[1] + '/' + p[2] + '/' + p[0] : ''; }
  function dates(j) { return j.start || j.end ? [day(j.start), day(j.end)].filter(Boolean).join(' até ') : 'sem data'; }
  function trade(t) { return TP[t] || t; }
  function tag(j) { var s = ST[j.status] || [j.status, '#eee']; return '<span class="badge" style="background:' + s[1] + ';font-size:12px;color:#2a2420">' + esc(s[0]) + '</span>'; }
  function sub(sid) { var L = (D || B || { subs: [] }).subs; return L.filter(function (s) { return s.sid === sid; })[0] || {}; }
  function office() { return S.role === 'office'; }
  document.head.insertAdjacentHTML('beforeend', '<style>.sbj{border:1px solid var(--line);border-radius:8px;padding:12px 14px;margin:10px 0}.sbj p{margin:6px 0}.sbj .pr{font-size:18px;font-weight:700}.sbf{display:grid;gap:6px;max-height:300px;overflow:auto;border:1px solid var(--line);border-radius:6px;padding:8px 10px}.sbf .f{display:flex;flex-wrap:wrap;gap:4px 8px;align-items:center}.sbf .f label{display:flex;gap:8px;align-items:center;flex:1 1 220px;overflow-wrap:anywhere;min-width:0}.sbf .f input[type=text]{flex:1 1 200px;min-width:0}.sbf input[type=checkbox],.sbk input{width:18px;height:18px;flex:none}.sbk{display:flex;gap:8px;align-items:flex-start;margin:8px 0}#subsBtn i{font-style:normal;background:var(--amber);border-radius:9px;padding:0 6px;margin-left:5px;font-weight:700}@media(max-width:640px){.ptabs{overflow-x:auto}.ptabs button{white-space:nowrap;padding:11px 10px}}</style>');
  document.body.insertAdjacentHTML('beforeend', '<div id="subsPanel" class="overlay hidden"><div class="drawer"><div class="bar"><h2>Subcontractors</h2><button class="primary" data-sb="new">+ Cadastrar</button><button data-sb="close">✕</button></div><div id="subsList"></div></div></div>');

  /* ----- aviso no botao do topo ----- */
  function pending(force) {
    var b = $('#subsBtn'); if (!b) return; b.classList.toggle('hidden', !office());
    if (!office() || !force && Date.now() - last < 110000) return; last = Date.now();
    google.script.run.withSuccessHandler(function (d) { B = d; count(); }).withFailureHandler(function () { }).subBoard(S.pin, S.user);
  }
  function count() { var n = B ? B.jobs.filter(function (j) { return j.unread || j.status === 'Enviado'; }).length : 0; $('#subsBtn').innerHTML = 'Subcontractors' + (n ? '<i>' + n + '</i>' : ''); }

  /* ----- lista e cadastro ----- */
  function openList() { $('#subsPanel').classList.remove('hidden'); edit = null; $('#subsList').innerHTML = '<div class="sec muted">Carregando…</div>'; call('subBoard').then(function (d) { B = d; count(); list(); }).catch(function () { $('#subsList').innerHTML = '<div class="sec muted">Não consegui abrir os subcontractors.</div>'; }); }
  function form(s) {
    var known = !s.trade || TR.indexOf(s.trade) >= 0;
    return '<div class="sec"><h4>' + (s.sid ? 'Mudar cadastro' : 'Cadastrar subcontractor') + '</h4><div class="grid"><label>Empresa<input id="sbC" maxlength="80" value="' + esc(s.company) + '"></label><label>Nome do contato<input id="sbN" maxlength="80" value="' + esc(s.contact) + '"></label><label>Email<input id="sbE" type="email" maxlength="120" value="' + esc(s.email) + '"></label><label>Telefone<input id="sbP" type="tel" maxlength="40" value="' + esc(s.phone) + '"></label>' +
      '<label>Ofício<select id="sbT">' + TR.map(function (t) { return '<option value="' + esc(t) + '"' + (t === s.trade || t === 'Other' && !known ? ' selected' : '') + '>' + esc(trade(t)) + '</option>'; }).join('') + '</select></label><label>Idioma do portal e dos emails<select id="sbL"><option value="EN">Inglês</option><option value="PT"' + (s.lang === 'PT' ? ' selected' : '') + '>Português</option></select></label><label class="full' + (known && s.trade !== 'Other' ? ' hidden' : '') + '" id="sbOw">Qual ofício? (ele vê assim)<input id="sbO" maxlength="60" value="' + esc(known ? '' : s.trade) + '"></label></div><p class="muted">Cadastrar não manda email. Ele recebe o acesso junto com o primeiro trabalho.</p><button class="primary" data-sb="save">Salvar</button> <button data-sb="cancel">Voltar</button></div>';
  }
  function list() {
    var el = $('#subsList'); if (edit) { el.innerHTML = form(edit); return; }
    if (!B.subs.length) { el.innerHTML = '<div class="sec"><p>Nenhum subcontractor cadastrado ainda. Cadastre o primeiro e depois escolha o projeto para mandar.</p></div>'; return; }
    var G = {}; B.subs.forEach(function (s) { (G[s.trade] = G[s.trade] || []).push(s); });
    el.innerHTML = Object.keys(G).sort().map(function (t) {
      return '<div class="sec"><h4>' + esc(trade(t)) + '</h4>' + G[t].map(function (s) {
        var J = B.jobs.filter(function (j) { return j.sid === s.sid; });
        return '<div class="sbj"' + (s.on ? '' : ' style="opacity:.65"') + '><b>' + esc(s.company) + '</b>' + (s.on ? '' : ' <span class="badge">Acesso desligado</span>') + '<p class="muted">' + esc([s.contact, s.email, s.phone].filter(Boolean).join(' · ')) + '<br>Sub ID ' + esc(s.login) + ' · ' + (s.lang === 'PT' ? 'Português' : 'Inglês') + ' · ' + (s.seen ? 'última visita ' + esc(s.seen) : 'ainda não entrou') + '</p>' +
          J.map(function (j) { return '<p><button data-sb="go" data-lead="' + esc(j.lead) + '">' + esc(j.lead) + '</button> ' + esc(j.title) + ', ' + esc(j.address) + '<br>' + tag(j) + (j.price ? ' <b>' + money(j.price) + '</b>' : '') + (j.unread ? ' <span class="msgb">💬 ' + j.unread + '</span>' : '') + '</p>'; }).join('') +
          (sendTo === s.sid ? '<p><label class="muted">Qual projeto?<br><select id="sbLead" style="max-width:100%"><option value="">Escolha…</option>' + S.leads.filter(function (l) { return ['Perdido', 'Concluído'].indexOf(l.stage) < 0; }).map(function (l) { return '<option value="' + esc(l.id) + '">' + esc([l.id, l.name, l.jobType, l.address].filter(Boolean).join(' · ')) + '</option>'; }).join('') + '</select></label></p>' : '') +
          '<div class="mrow">' + (s.on && sendTo !== s.sid ? '<button class="primary" data-sb="pick" data-s="' + s.sid + '">Mandar um projeto</button>' : '') + '<button data-sb="edit" data-s="' + s.sid + '">Mudar cadastro</button><button data-sb="see" data-s="' + s.sid + '">Ver como ele vê</button><button data-sb="onoff" data-s="' + s.sid + '">' + (s.on ? 'Desligar acesso' : 'Ligar acesso') + '</button></div></div>';
      }).join('') + '</div>';
    }).join('');
  }

  /* ----- aba do lead ----- */
  function el() { return $('#tabSubs'); }
  function open(x) {
    id = x; D = null; thr = ''; pics = [];
    var tb = $('#ptabs'); tb.scrollLeft = tb.scrollWidth;
    if (!office()) { el().innerHTML = '<div class="sec"><h4>Subcontractors</h4><p>Esta parte abre só com o <b>PIN do office</b>.</p></div>'; return; }
    el().innerHTML = '<div class="sec muted">Carregando…</div>';
    call('subLead', x).then(function (d) { if (x === id) { D = d; draw(); } }).catch(function () { if (x === id) el().innerHTML = '<div class="sec muted">Não consegui abrir os subcontractors deste projeto.</div>'; });
  }
  function jobHtml(j) {
    var s = sub(j.sid), live = ['Recusado', 'Cancelado', 'Concluido'].indexOf(j.status) < 0, b = function (k, t, p) { return '<button' + (p ? ' class="primary"' : '') + ' data-sb="' + k + '" data-j="' + j.jid + '">' + t + '</button>'; };
    return '<div class="sbj" id="j-' + j.jid + '"><b>' + esc(s.company) + '</b> <span class="muted">' + esc(trade(s.trade)) + '</span> ' + tag(j) + '<p>' + esc(j.title) + '<br><span class="muted">Datas: ' + esc(dates(j)) + (j.due ? ' · responder até ' + day(j.due) : '') + (j.mailed ? ' · email enviado ' + esc(j.mailed) : ' · nenhum email enviado ainda') + '</span></p>' +
      (j.price ? '<p><span class="pr">' + money(j.price) + '</span>' + (j.priceNote ? '<br><span style="white-space:pre-wrap">' + esc(j.priceNote) + '</span>' : '') + '</p>' : '') + (j.reason ? '<p>Recado dele: ' + esc(j.reason) + '</p>' : '') +
      '<details><summary>Escopo e ' + j.files.length + (j.files.length === 1 ? ' arquivo' : ' arquivos') + '</summary><p style="white-space:pre-wrap">' + esc(j.scope) + '</p>' + j.files.map(function (f) { return '<p class="muted">📄 ' + esc(f.name) + '</p>'; }).join('') + '</details>' +
      '<div class="mrow">' + (j.status === 'Enviado' ? b('approve', 'Aprovar ' + money(j.price), 1) + b('reprice', 'Pedir outro preço') : '') + (j.status === 'Aceito' ? b('done', 'Marcar concluído', 1) : '') + (live ? b('dt', 'Mudar datas') + b('mail', j.mailed ? 'Reenviar email' : 'Enviar email', !j.mailed && j.status !== 'Enviado') + b('stop', 'Cancelar trabalho') : '') + b('talk', 'Mensagens' + (j.unread ? ' (' + j.unread + ' nova' + (j.unread > 1 ? 's' : '') + ')' : ''), j.unread) + '</div><div class="sbx"></div></div>';
  }
  function draw() {
    var on = D.subs.filter(function (s) { return s.on; }), h = '<div class="sec"><h4>Subcontractors neste projeto</h4>' + (D.jobs.length ? D.jobs.map(jobHtml).join('') : '<p class="muted">Ninguém ainda.</p>') + '</div>';
    if (!on.length) h += '<div class="sec"><p>Cadastre um subcontractor para mandar este projeto.</p><button class="primary" data-sb="list">Abrir cadastro</button></div>';
    else {
      var cats = {}; D.files.forEach(function (f, i) { (cats[f.cat] = cats[f.cat] || []).push(i); });
      h += '<div class="sec" id="sbSend"><h4>Mandar este projeto</h4><div class="grid"><label>Para quem<select id="ssS"><option value="">Escolha…</option>' + on.map(function (s) { return '<option value="' + s.sid + '"' + (s.sid === want ? ' selected' : '') + '>' + esc(trade(s.trade) + ': ' + s.company) + '</option>'; }).join('') + '</select></label><label>Título que ele vê<input id="ssT" maxlength="120" value="' + esc(D.title) + '"></label><label class="full"><span id="ssLg">Escopo do trabalho dele</span><textarea id="ssX" rows="6" maxlength="6000"></textarea></label><label>Início<input id="ssA" type="date"></label><label>Fim<input id="ssZ" type="date"></label><label>Responder até<input id="ssD" type="date"></label><label>Preço<select id="ssM"><option value="">Pedir o preço dele</option><option value="1">Já combinado</option></select></label><label id="ssPw" class="hidden">Valor combinado ($)<input id="ssP" inputmode="decimal"></label></div>' +
        '<p><b>Arquivos que ele vai ver</b></p>' + (D.files.length ? '<div class="sbf">' + Object.keys(cats).map(function (c) { return '<div class="cat">' + esc(c) + '</div>' + cats[c].map(function (i) { return '<div class="f"><label><input type="checkbox" data-ssf="' + i + '"><span>' + esc(D.files[i].name) + '</span></label></div>'; }).join(''); }).join('') + '</div>' : '<p class="muted">Este lead ainda não tem arquivos.</p>') +
        '<div class="mrow"><label class="btn">Subir arquivo só para subs<input type="file" id="ssU" accept=".pdf,image/*" multiple hidden></label></div><p class="muted">Ele vê o endereço da obra, nunca o nome ou contato do cliente. Confira se o nome não está escrito dentro dos desenhos ou no nome do arquivo. Estimates e contratos não aparecem nesta lista.</p><label class="sbk"><input type="checkbox" id="ssN" checked><span>Avisar por email agora, com o acesso ao portal</span></label><button class="primary" data-sb="send">Mandar projeto</button> <span class="muted" id="ssSt"></span></div>';
    }
    el().innerHTML = h; lang();
    if (want) { want = ''; $('#sbSend').scrollIntoView(); }
  }
  function lang() { var s = sub(val('#ssS')); if ($('#ssLg')) $('#ssLg').textContent = 'Escopo do trabalho dele' + (s.sid ? (s.lang === 'PT' ? ', em português' : ', em inglês') : ''); }
  function lock(b) { busy = b; [].forEach.call(document.querySelectorAll('[data-sb]'), function (x) { x.disabled = b; }); }
  async function act(fn, args, ok) {
    if (busy) return false; var x = id; lock(true);
    try { var d = await call.apply(null, [fn].concat(args)); if (x === id && !$('#tabSubs').classList.contains('hidden')) { keep(function () { D = d; draw(); }); } toast(d.warn || ok, !!d.warn); pending(true); return true; } catch (e) { return false; } finally { lock(false); }
  }
  /* nao perde o que ja foi escrito no formulario de envio quando outra acao redesenha a aba */
  function keep(fn) {
    var ks = ['#ssS', '#ssT', '#ssX', '#ssA', '#ssZ', '#ssD', '#ssM', '#ssP'], v = ks.map(function (k) { return $(k) && $(k).value; }), n = $('#ssN') && $('#ssN').checked, F = picked(); fn();
    ks.forEach(function (k, i) { if (v[i] != null && $(k)) $(k).value = v[i]; }); if ($('#ssN') && n != null) $('#ssN').checked = n;
    F.forEach(function (f) { D.files.forEach(function (g, i) { if (g.id === f.id) { var c = document.querySelector('[data-ssf="' + i + '"]'); c.checked = true; named(c, f.name); } }); });
    if ($('#ssPw')) $('#ssPw').classList.toggle('hidden', !val('#ssM')); lang();
  }
  function picked() { return D ? [].map.call(document.querySelectorAll('[data-ssf]:checked'), function (c) { var f = D.files[c.dataset.ssf], n = c.closest('.f').querySelector('input[type=text]'); return { id: f.id, name: n ? n.value.trim() : '' }; }) : []; }
  function named(c, v) { var r = c.closest('.f'), t = r.querySelector('input[type=text]'); if (!c.checked) { if (t) t.remove(); return; } if (!t) { t = document.createElement('input'); t.type = 'text'; t.maxLength = 90; t.setAttribute('aria-label', 'Nome do arquivo que ele vê'); r.appendChild(t); } t.value = v || D.files[c.dataset.ssf].name; }
  async function send() {
    var s = sub(val('#ssS')), st = $('#ssSt'), m = $('#ssN').checked, F = picked(), o = { sid: s.sid, title: val('#ssT'), scope: val('#ssX'), start: val('#ssA'), end: val('#ssZ'), due: val('#ssD'), agreed: !!val('#ssM'), price: val('#ssP'), files: F, notify: m };
    if (!s.sid) { st.textContent = 'Escolha para quem mandar.'; return; } if (!o.title || !o.scope) { st.textContent = 'Escreva o título e o escopo.'; return; } if (o.agreed && !o.price) { st.textContent = 'Escreva o valor combinado.'; return; }
    if (!confirm('Mandar para ' + s.company + ' com ' + (F.length ? F.length + (F.length > 1 ? ' arquivos' : ' arquivo') : 'nenhum arquivo') + '?' + (m ? ' Um email sai agora para ' + s.email + '.' : ' Nenhum email sai agora.'))) return;
    var x = id; lock(true); st.textContent = 'Mandando…';
    try { var d = await call('subSend', x, o); toast(d.warn || (m ? 'Projeto mandado e email enviado' : 'Projeto mandado, sem email'), !!d.warn); pending(true); if (x === id) { D = d; draw(); } } catch (e) { st.textContent = (e && e.message) || String(e); } finally { lock(false); }
  }
  async function upload(L) {
    var x = id, st = $('#ssSt'); lock(true);
    try { for (var i = 0; i < L.length; i++) { var f = L[i], pdf = /pdf$/i.test(f.type) || /\.pdf$/i.test(f.name); if (f.size > 20e6) throw new Error(f.name + ' passa de 20 MB'); st.textContent = 'Subindo ' + (i + 1) + ' de ' + L.length + '…'; var r = await call('subUpload', x, f.name, pdf ? 'application/pdf' : 'image/jpeg', pdf ? await b64(f) : await shrinkBlob(f, 2000)); if (x !== id) return; keep(function () { D.files.push(r); draw(); }); var c = document.querySelector('[data-ssf="' + (D.files.length - 1) + '"]'); c.checked = true; named(c); st = $('#ssSt'); } st.textContent = 'Arquivo pronto e marcado.'; } catch (e) { st.textContent = 'Não subiu: ' + ((e && e.message) || e); } finally { lock(false); }
  }
  function b64(f) { return new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(String(r.result).split(',')[1]); }; r.onerror = no; r.readAsDataURL(f); }); }

  /* ----- conversa ----- */
  function talk(j) {
    var bx = $('#j-' + j.jid + ' .sbx'); if (thr === j.jid && bx.innerHTML) { thr = ''; bx.innerHTML = ''; return; }
    [].forEach.call(document.querySelectorAll('.sbx'), function (x) { x.innerHTML = ''; }); thr = j.jid; pics = []; var s = sub(j.sid);
    bx.innerHTML = '<div class="mth" id="sbTh"><span class="muted">Carregando…</span></div>' + (s.on && j.status !== 'Cancelado' ? '<label class="muted" for="sbM">Sua resposta. Ele lê exatamente o que estiver aqui.</label><textarea id="sbM" rows="3" maxlength="3000"></textarea><div class="mrow">' + (s.lang === 'PT' ? '' : '<button data-sb="tr" data-j="' + j.jid + '">Traduzir para o inglês (opcional)</button>') + '<label class="btn">Fotos<input type="file" id="sbPh" accept="image/*" multiple hidden></label><button class="primary" data-sb="say" data-j="' + j.jid + '">Enviar</button><span class="muted" id="sbMs"></span></div>' : '');
    call('subThread', j.jid).then(function (l) { if (thr === j.jid) { thread(l, j.jid); j.unread = 0; pending(true); var b = document.querySelector('[data-sb="talk"][data-j="' + j.jid + '"]'); if (b) { b.textContent = 'Mensagens'; b.classList.remove('primary'); } } }).catch(function () { });
  }
  function thread(l, jid) {
    var th = $('#sbTh'); if (!th) return;
    th.innerHTML = l.length ? l.map(function (m) { var me = m.side === 'office', main = me ? m.text : m.tr || m.text, alt = me ? m.tr : m.tr ? m.text : ''; return '<div class="mm' + (me ? ' me' : '') + '"><small>' + esc(m.by) + ' · ' + esc(m.when) + (me ? (m.seen ? ' · ele viu' : ' · ainda não viu') : '') + '</small>' + (main ? '<div>' + esc(main) + '</div>' : '') + (alt ? '<small class="orig">' + (me ? 'Em português: ' : 'Original: ') + esc(alt) + '</small>' : '') + m.photos.map(function (k) { return '<button class="mph" data-sk="' + esc(k) + '">Abrindo foto…</button>'; }).join('') + '</div>'; }).join('') : '<span class="muted">Nenhuma mensagem ainda.</span>';
    th.scrollTop = th.scrollHeight;
    [].forEach.call(th.querySelectorAll('[data-sk]'), function (b) { var k = b.dataset.sk; (imgs[k] = imgs[k] || call('subPic', jid, k)).then(function (a) { b.innerHTML = '<img alt="Foto da mensagem" src="data:' + esc(a.mime) + ';base64,' + a.b64 + '">'; th.scrollTop = th.scrollHeight; }).catch(function () { delete imgs[k]; b.textContent = 'Foto indisponível'; }); });
  }
  async function say(j, tr) {
    var T = $('#sbM'), t = T.value.trim(), st = $('#sbMs'); if (!t && (tr || !pics.length)) { st.textContent = 'Escreva a mensagem primeiro.'; return; }
    lock(true); st.textContent = tr ? 'Traduzindo…' : 'Enviando…';
    try {
      if (tr) { T.value = await run('msgTranslate', S.pin, t); T.dataset.pt = t; st.textContent = 'Traduzido. Pode corrigir antes de enviar.'; }
      else { var b = []; for (var i = 0; i < pics.length; i++) b.push(await shrinkBlob(pics[i], 1600)); var r = await call('subReply', j.jid, { text: t, pt: T.dataset.pt || '', photos: b }); if (thr !== j.jid) return; T.value = ''; delete T.dataset.pt; pics = []; $('#sbPh').value = ''; st.textContent = ''; thread(r.list, j.jid); toast(r.warn || 'Mensagem enviada', !!r.warn); }
    } catch (e) { st.textContent = (e && e.message) || String(e); } finally { lock(false); }
  }
  async function see(sid) {
    var w = window.open('', '_blank'), u = (/heartwoodmillwork\.com$|^localhost$|^127\./.test(location.hostname) ? location.origin : 'https://app.heartwoodmillwork.com') + '/sub/?owner';
    try { var m = await call('subPreview', sid); try { localStorage.setItem('hwSubOwner', m.session); } catch (e) { } } catch (e) { if (w) w.close(); return; }
    if (w) w.location = u; else location.href = u;
  }

  document.addEventListener('click', function (e) {
    if (e.target.id === 'subsBtn' || e.target.parentNode && e.target.parentNode.id === 'subsBtn') { sendTo = ''; openList(); return; }
    if (e.target.id === 'subsPanel') { $('#subsPanel').classList.add('hidden'); return; }
    var b = e.target.closest('[data-sb]'); if (!b || busy) return; var k = b.dataset.sb, sid = b.dataset.s, j = D && b.dataset.j ? D.jobs.filter(function (x) { return x.jid === b.dataset.j; })[0] : null, s = j ? sub(j.sid) : null;
    if (k === 'close') $('#subsPanel').classList.add('hidden');
    else if (k === 'list') { sendTo = ''; openList(); }
    else if (k === 'new') { edit = { company: '', contact: '', email: '', phone: '', trade: '', lang: 'EN' }; if (!B) B = { subs: [], jobs: [] }; list(); }
    else if (k === 'edit') { edit = B.subs.filter(function (x) { return x.sid === sid; })[0]; list(); }
    else if (k === 'cancel') { edit = null; list(); }
    else if (k === 'pick') { sendTo = sid; list(); $('#sbLead').focus(); }
    else if (k === 'see') see(sid);
    else if (k === 'go') { $('#subsPanel').classList.add('hidden'); S.tab = 'subs'; openLead(b.dataset.lead); }
    else if (k === 'save' || k === 'onoff') {
      var o, on = k === 'onoff' && B.subs.filter(function (x) { return x.sid === sid; })[0];
      if (on) { if (on.on && !confirm('Desligar o acesso de ' + on.company + '? Ele deixa de entrar no portal.')) return; o = { sid: sid, on: !on.on }; }
      else { var t = val('#sbT'); if (t === 'Other') t = val('#sbO') || 'Other'; o = { sid: edit.sid, company: val('#sbC'), contact: val('#sbN'), email: val('#sbE'), phone: val('#sbP'), trade: t, lang: val('#sbL') }; }
      lock(true); call('subSave', o).then(function (d) { B = d; edit = null; list(); toast('Salvo'); if (S.tab === 'subs' && S.cur && D) keep(function () { D.subs = d.subs; draw(); }); }).catch(function () { }).finally(function () { lock(false); });
    }
    else if (k === 'send') send();
    else if (k === 'talk') talk(j);
    else if (k === 'tr' || k === 'say') say(j, k === 'tr');
    else if (k === 'approve') { if (confirm('Aprovar ' + money(j.price) + ' de ' + s.company + '? Um email sai para ele confirmar o trabalho.')) act('subJobSet', [j.jid, { act: 'approve', price: j.price, notify: true }], 'Preço aprovado'); }
    else if (k === 'reprice') { if (confirm('Pedir outro preço para ' + s.company + '? Um email sai agora. Explique o motivo nas mensagens.')) act('subJobSet', [j.jid, { act: 'reprice', notify: true }], 'Pedido enviado'); }
    else if (k === 'done') { if (confirm('Marcar como concluído?')) act('subJobSet', [j.jid, { act: 'done' }], 'Concluído'); }
    else if (k === 'mail') { if (confirm('Enviar o email para ' + s.email + '?')) act('subJobSet', [j.jid, { act: 'mail' }], 'Email enviado'); }
    else if (k === 'stop') { if (confirm('Cancelar o trabalho de ' + s.company + '? Ele deixa de ver o projeto e recebe um email avisando.')) act('subJobSet', [j.jid, { act: 'cancel', notify: true }], 'Cancelado'); }
    else if (k === 'dt') { thr = ''; $('#j-' + j.jid + ' .sbx').innerHTML = '<div class="mrow"><label class="muted">Início <input type="date" id="dtA" value="' + esc(j.start) + '"></label><label class="muted">Fim <input type="date" id="dtZ" value="' + esc(j.end) + '"></label><button class="primary" data-sb="dtok" data-j="' + j.jid + '">Salvar e avisar por email</button></div>' + (j.status === 'Aceito' ? '<p class="muted">Ele vai precisar aceitar as datas novas.</p>' : ''); }
    else if (k === 'dtok') { if (confirm('Mudar as datas e avisar ' + s.company + ' por email?')) act('subJobSet', [j.jid, { act: 'dates', start: val('#dtA'), end: val('#dtZ'), notify: true }], 'Datas mudadas'); }
  });
  document.addEventListener('change', function (e) {
    var t = e.target; if (t.id === 'sbT') $('#sbOw').classList.toggle('hidden', t.value !== 'Other');
    else if (t.id === 'sbLead' && t.value) { want = sendTo; sendTo = ''; $('#subsPanel').classList.add('hidden'); S.tab = 'subs'; openLead(t.value); }
    else if (t.id === 'ssS') lang(); else if (t.id === 'ssM') $('#ssPw').classList.toggle('hidden', !t.value);
    else if (t.id === 'ssU') { if (t.files.length) upload([].slice.call(t.files, 0, 8)); }
    else if (t.id === 'sbPh') { pics = [].slice.call(t.files, 0, 4); $('#sbMs').textContent = pics.length ? pics.length + (pics.length > 1 ? ' fotos' : ' foto') : ''; }
    else if (t.dataset && t.dataset.ssf) named(t);
  });
  return { open: open, pending: pending };
})();
