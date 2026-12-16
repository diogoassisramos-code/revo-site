/* Revo: comportamento comum a todas as páginas (LP, blog e funcionalidades).
   Menu (vidro que acompanha o fundo, mega menus, menu do celular), animação de entrada,
   escala dos mockups, formulários e calculadora. */
(function () {
  // animação de entrada (.reveal)
  var els = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  } else { els.forEach(function (el) { el.classList.add('in'); }); }

  // menu: o vidro muda de tom conforme o que está atrás ([data-nav="dark"] = texto claro)
  var nav = document.querySelector('.nav');
  if (nav) {
    var navTick = false;
    var navTheme = function () {
      navTick = false;
      var y = 44, x = window.innerWidth / 2, dark = false;
      var under = document.elementsFromPoint ? document.elementsFromPoint(x, y) : [];
      for (var k = 0; k < under.length; k++) {
        if (nav.contains(under[k]) || under[k].closest('#menu')) continue;
        dark = !!under[k].closest('[data-nav="dark"]'); break;
      }
      nav.classList.toggle('on-dark', dark);
    };
    window.addEventListener('scroll', function () { if (!navTick) { navTick = true; requestAnimationFrame(navTheme); } }, { passive: true });
    window.addEventListener('resize', navTheme);
    navTheme();
  }

  // menu: mega menus no hover (um painel de vidro que desliza e muda de tamanho)
  var drop = document.querySelector('.nav-drop');
  if (nav && drop && window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var panel = drop.querySelector('.nav-drop-panel'), items = nav.querySelectorAll('.nav-item[data-pane]'), panes = drop.querySelectorAll('.pane');
    var current = null, closeT = null;
    var show = function (item) {
      clearTimeout(closeT);
      var key = item.dataset.pane, pane = drop.querySelector('.pane[data-pane="' + key + '"]');
      if (!pane || current === key) return;
      var wasOpen = drop.classList.contains('open');
      drop.classList.toggle('instant', !wasOpen);
      items.forEach(function (it) { it.classList.toggle('active', it === item); });
      panes.forEach(function (p) { p.classList.toggle('on', p === pane); });
      var w = pane.offsetWidth, h = pane.offsetHeight;
      panel.style.width = w + 'px'; panel.style.height = h + 'px';
      var nb = nav.getBoundingClientRect(), ib = item.getBoundingClientRect();
      var left = ib.left + ib.width / 2 - w / 2 - nb.left;
      left = Math.max(16 - nb.left, Math.min(left, nb.width - (16 - nb.left) - w));
      drop.style.left = left + 'px';
      drop.style.top = (nav.querySelector('.nav-pill').getBoundingClientRect().bottom - nb.top) + 'px';
      if (!wasOpen) { void drop.offsetWidth; drop.classList.add('open'); drop.removeAttribute('inert'); requestAnimationFrame(function () { drop.classList.remove('instant'); }); }
      current = key;
    };
    var hide = function () {
      drop.classList.remove('open'); drop.setAttribute('inert', '');
      items.forEach(function (it) { it.classList.remove('active'); });
      current = null;
    };
    var later = function () { clearTimeout(closeT); closeT = setTimeout(hide, 140); };
    items.forEach(function (it) {
      it.addEventListener('mouseenter', function () { show(it); });
      it.querySelector('a').addEventListener('focus', function () { show(it); });
    });
    nav.querySelector('.nav-logo').addEventListener('mouseenter', later);
    nav.querySelectorAll('.nav-item:not([data-pane])').forEach(function (it) { it.addEventListener('mouseenter', later); });
    nav.querySelector('.nav-cta').addEventListener('mouseenter', later);
    nav.querySelector('.nav-pill').addEventListener('mouseleave', later);
    drop.addEventListener('mouseenter', function () { clearTimeout(closeT); });
    drop.addEventListener('mouseleave', later);
    drop.addEventListener('click', function (e) { if (e.target.closest('a')) hide(); });
    nav.addEventListener('focusout', function (e) { if (!nav.contains(e.relatedTarget)) hide(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && current) { hide(); } });
    window.addEventListener('scroll', function () { if (current) hide(); }, { passive: true });
  }

  // menu do celular
  var burger = document.querySelector('.nav-burger'), menu = document.getElementById('menu');
  if (burger && menu) {
    burger.addEventListener('click', function () { var open = menu.classList.toggle('open'); burger.setAttribute('aria-expanded', open); });
    menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { menu.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); }); });
  }

  // mockups de painel: escala o desenho (--w px de largura) para caber no espaço
  var fits = document.querySelectorAll('.ux-fit');
  if (fits.length) {
    var fit = function () {
      fits.forEach(function (f) {
        var w = parseFloat(getComputedStyle(f).getPropertyValue('--w')) || 680;
        if (f.clientWidth) f.style.setProperty('--s', Math.min(1, f.clientWidth / w));
      });
    };
    fit();
    if ('ResizeObserver' in window) { var ro = new ResizeObserver(fit); fits.forEach(function (f) { ro.observe(f); }); }
    window.addEventListener('resize', fit);
  }

  // mockups do Figma desenhados em tamanho real: [data-fit="largura do desenho"] (painel 1440, app 440)
  // recebe em --s a escala para caber na largura do container
  var dfits = document.querySelectorAll('[data-fit]');
  if (dfits.length) {
    var dfit = function () {
      dfits.forEach(function (el) { var w = el.clientWidth; if (w) el.style.setProperty('--s', Math.min(1, w / el.getAttribute('data-fit'))); });
    };
    dfit();
    if ('ResizeObserver' in window) { var dro = new ResizeObserver(dfit); dfits.forEach(function (el) { dro.observe(el); }); }
    window.addEventListener('resize', dfit);
  }

  // formulários (lista de espera, implantação, sugestão de integração)
  // Com form_action no _config.yml, o envio vai para lá. Sem ele, grava na planilha pelo Apps Script (data-planilha,
  // planilha_url): entra na "Leads pré lista" com a página na coluna "Página". Se a planilha falhar, abre o e-mail
  // do visitante já preenchido, para o contato não se perder.
  var porEmail = function (f) {
    var linhas = [];
    f.querySelectorAll('input, select, textarea').forEach(function (el) {
      if (!el.name || el.type === 'hidden' || el.name.charAt(0) === '_') return;
      var rot = (el.closest('label') && el.closest('label').firstChild.textContent.trim()) || el.name;
      linhas.push(rot + ': ' + el.value);
    });
    var para = f.getAttribute('data-email'), assunto = f.getAttribute('data-assunto') || 'Contato pelo site';
    window.location.href = 'mailto:' + para + '?subject=' + encodeURIComponent(assunto) + '&body=' + encodeURIComponent(linhas.join('\n'));
    f.classList.add('sent');
  };
  document.querySelectorAll('form[data-lead]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      window.dataLayer = window.dataLayer || [];
      var gravou = function () { window.dataLayer.push({ event: 'lead_form', form_id: f.getAttribute('data-lead') }); };
      if (f.getAttribute('action')) { gravou(); return; }
      e.preventDefault();
      var url = f.getAttribute('data-planilha');
      if (!url) { gravou(); porEmail(f); return; }
      if (f.classList.contains('sending')) return;
      var dados = new URLSearchParams();
      f.querySelectorAll('input, select, textarea').forEach(function (el) { if (el.name) dados.append(el.name, el.value.trim()); });
      if (dados.get('_site')) { f.classList.add('ok'); return; } // robô (campo escondido preenchido)
      dados.delete('_site');
      UTMS.forEach(function (k) { dados.append(k, utm[k] || ''); });
      f.classList.remove('sent');
      f.classList.add('sending');
      var falhou = function (motivo) {
        f.classList.remove('sending');
        if (window.console) console.error('Formulário não gravado na planilha, indo por e-mail:', motivo);
        gravou(); porEmail(f);
      };
      var ctrl = window.AbortController ? new AbortController() : null;
      var limite = setTimeout(function () { if (ctrl) ctrl.abort(); }, 20000);
      fetch(url, { method: 'POST', body: dados, signal: ctrl ? ctrl.signal : undefined })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          clearTimeout(limite);
          if (!j || j.ok !== true) { falhou(j && j.erro || 'resposta sem ok'); return; }
          f.classList.remove('sending');
          f.classList.add('ok');
          gravou();
        }, function (err) { clearTimeout(limite); falhou(err && err.message); });
    });
  });

  // lançamento: UTMs da primeira visita da sessão, para saber de onde veio cada inscrição
  var UTMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
  var utm = {};
  try {
    var q = new URLSearchParams(location.search), temUtm = false;
    UTMS.forEach(function (k) { utm[k] = q.get(k) || ''; if (utm[k]) temUtm = true; });
    if (temUtm) sessionStorage.setItem('revo_utm', JSON.stringify(utm));
    else utm = JSON.parse(sessionStorage.getItem('revo_utm') || '{}');
  } catch (err) { /* sem sessionStorage: usa só a URL atual */ }

  // lançamento: contador regressivo no hero ([data-lanc-data] com a data em ISO, do _config.yml)
  var dois = function (n) { return n < 10 ? '0' + n : String(n); };
  document.querySelectorAll('.launch[data-lanc-data]').forEach(function (box) {
    var alvo = new Date(box.getAttribute('data-lanc-data')).getTime();
    if (isNaN(alvo)) return;
    var out = {}, timer;
    box.querySelectorAll('[data-cd]').forEach(function (el) { out[el.getAttribute('data-cd')] = el; });
    var tick = function () {
      var falta = Math.max(0, alvo - Date.now()), s = Math.floor(falta / 1000);
      var v = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
      Object.keys(v).forEach(function (k) { if (out[k] && out[k].textContent !== dois(v[k])) out[k].textContent = dois(v[k]); });
      if (!falta) { box.classList.add('live'); clearInterval(timer); }
    };
    tick();
    timer = setInterval(tick, 1000);
  });

  // lançamento: popup de inscrição (<dialog id="lancamento">)
  // Abre pelos botões [data-lanc-open] e pelos links /#lancamento e /#lista-de-espera. No modo lista de espera
  // (data-modo="lista", lancamento.lista_espera no _config.yml) os links para /cadastro também abrem o popup,
  // porque o cadastro do app ainda não existe. Envia para a planilha (data-planilha,
  // App da Web do Apps Script); sem ela, abre o e-mail do visitante com os dados.
  var dlg = document.getElementById('lancamento');
  if (dlg && typeof dlg.showModal === 'function') {
    var lista = dlg.getAttribute('data-modo') === 'lista';
    var peloLink = function () { return location.hash === '#lancamento' || location.hash === '#lista-de-espera'; };
    var lf = dlg.querySelector('form'), wa = lf.querySelector('[name="whatsapp"]');
    window.dataLayer = window.dataLayer || [];
    var abrir = function (origem) {
      if (dlg.open) return;
      dlg.showModal();
      var ev = { event: 'popup_lancamento', modo: lista ? 'lista_espera' : 'lancamento' };
      if (typeof origem === 'string') ev.origem = origem;
      window.dataLayer.push(ev);
    };
    var fechar = function () { dlg.close(); };
    // origem do clique (vai para o GA4 como parâmetro "origem"): menu, rodapé ou o id da seção do botão
    var origemDe = function (el) {
      if (el.closest('header.nav')) return 'menu';
      if (el.closest('footer')) return 'rodape';
      var sec = el.closest('section[id]');
      return sec ? sec.id : 'pagina';
    };
    document.querySelectorAll('[data-lanc-open], a[href="#lancamento"], a[href="#lista-de-espera"], a[href="/#lista-de-espera"]' + (lista ? ', a[href="/cadastro"], a[href="/cadastro/"]' : '')).forEach(function (b) {
      b.addEventListener('click', function (e) { e.preventDefault(); abrir(origemDe(b)); });
    });
    dlg.querySelectorAll('[data-lanc-close]').forEach(function (b) { b.addEventListener('click', fechar); });
    // hero: e-mail da lista de espera (form[data-lanc-email]). Abre o popup com o e-mail já preenchido e o cursor no nome.
    // Vazio também abre (o popup pede o e-mail). O campo do hero não tem name: sem JavaScript, o e-mail não vai para a URL.
    document.querySelectorAll('form[data-lanc-email]').forEach(function (f) {
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!f.reportValidity()) return;
        var em = f.querySelector('input[type="email"]'), alvo = lf.querySelector('[name="email"]');
        if (em && alvo && em.value.trim()) alvo.value = em.value.trim();
        abrir('hero_email');
        var nome = lf.querySelector('[name="nome"]');
        if (nome && !nome.value) nome.focus();
      });
    });
    // clique no fundo escuro fecha (só se o clique começou e terminou fora da caixa)
    var downFora = false;
    dlg.addEventListener('mousedown', function (e) { downFora = e.target === dlg; });
    dlg.addEventListener('click', function (e) { if (downFora && e.target === dlg) fechar(); downFora = false; });
    dlg.addEventListener('close', function () {
      if (peloLink()) history.replaceState(null, '', location.pathname + location.search);
    });
    if (peloLink()) abrir('link_direto');
    window.addEventListener('hashchange', function () { if (peloLink()) abrir('link_direto'); });

    // WhatsApp: máscara (11) 91234-5678 e mínimo de 10 dígitos com DDD. Número com +DDI de fora fica livre.
    var waOk = function () {
      var d = wa.value.replace(/\D/g, ''), fora = /^\s*\+(?!\s*55)/.test(wa.value);
      wa.setCustomValidity(!wa.value || (fora ? d.length >= 8 : d.length >= 10) ? '' : 'Informe o WhatsApp com DDD.');
    };
    wa.addEventListener('input', function () {
      if (!/^\s*\+(?!\s*55)/.test(wa.value)) {
        var d = wa.value.replace(/\D/g, '');
        if (d.length > 11 && d.indexOf('55') === 0) d = d.slice(2);
        d = d.slice(0, 11);
        var f = d.length <= 2 ? (d ? '(' + d : '')
          : d.length <= 6 ? '(' + d.slice(0, 2) + ') ' + d.slice(2)
          : d.length <= 10 ? '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6)
          : '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7);
        if (f !== wa.value) wa.value = f;
      }
      waOk();
    });

    var sucesso = function (nome) {
      var n = (nome || '').trim().split(/\s+/)[0];
      dlg.querySelector('[data-lanc-nome]').textContent = n ? ', ' + n : '';
      var ini = new Date(dlg.getAttribute('data-lanc-data')), dur = parseInt(dlg.getAttribute('data-duracao'), 10) || 60;
      var ag = dlg.querySelector('[data-lanc-agenda]'); // não existe no modo lista de espera
      if (!ag) { /* sem agenda */ } else if (isNaN(ini.getTime())) { ag.hidden = true; } else {
        var z = function (d) { return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); };
        ag.href = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(dlg.getAttribute('data-titulo') || 'Lançamento Revo') +
          '&dates=' + z(ini) + '/' + z(new Date(ini.getTime() + dur * 60000)) + '&details=' + encodeURIComponent(location.origin + '/');
      }
      dlg.classList.add('ok');
      dlg.querySelector('.lanc-ok [data-lanc-close]').focus();
    };

    lf.addEventListener('submit', function (e) {
      e.preventDefault();
      waOk();
      if (!lf.reportValidity() || lf.classList.contains('sending')) return;
      lf.classList.remove('erro');
      var campos = {};
      lf.querySelectorAll('input, select').forEach(function (el) { if (el.name) campos[el.name] = el.value.trim(); });
      if (campos._site) { sucesso(campos.nome); return; } // robô (campo escondido preenchido): finge que deu certo
      delete campos._site;
      UTMS.forEach(function (k) { campos[k] = utm[k] || ''; });
      campos.pagina = location.origin + location.pathname;

      var falhou = function (motivo) {
        lf.classList.remove('sending'); lf.classList.add('erro');
        if (window.console) console.error('Inscrição no lançamento não gravada:', motivo);
      };
      var url = lf.getAttribute('data-planilha');
      if (!url) { falhou('planilha_url vazio no _config.yml'); return; }
      var corpo = new URLSearchParams();
      Object.keys(campos).forEach(function (k) { corpo.append(k, campos[k]); });
      lf.classList.add('sending');
      // O Apps Script responde {"ok":true} só depois de gravar a linha na planilha.
      // Sucesso na tela só com essa confirmação; qualquer outra resposta, erro de rede ou demora vira erro.
      var ctrl = window.AbortController ? new AbortController() : null;
      var limite = setTimeout(function () { if (ctrl) ctrl.abort(); }, 20000);
      fetch(url, { method: 'POST', body: corpo, signal: ctrl ? ctrl.signal : undefined })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          clearTimeout(limite);
          if (!j || j.ok !== true) { falhou(j && j.erro || 'resposta sem ok'); return; }
          lf.classList.remove('sending');
          window.dataLayer.push({ event: 'lead_form', form_id: 'lancamento', modo: lista ? 'lista_espera' : 'lancamento' });
          sucesso(campos.nome);
        }, function (err) { clearTimeout(limite); falhou(err && err.message); });
    });
  }

  // calculadora "A conta da escala" (LP consultores)
  document.querySelectorAll('[data-calc]').forEach(function (c) {
    var get = function (n) { var el = c.querySelector('[name="' + n + '"]'); return el ? parseFloat(el.value) || 0 : 0; };
    var put = function (n, v) { c.querySelectorAll('[data-out="' + n + '"]').forEach(function (o) { o.textContent = v; }); };
    var fmt = function (v) { return (Math.round(v * 10) / 10).toLocaleString('pt-BR'); };
    var revo = parseFloat(c.getAttribute('data-revo')) || 0; // minutos por check-in com a fila do Revo (dado real)
    var calc = function () {
      var alunos = get('alunos'), min = get('minutos'), mes = get('checkins');
      put('alunos', alunos); put('minutos', min + ' min'); put('checkins', mes + 'x');
      var horas = alunos * min * mes / 60;
      put('horas', fmt(horas)); put('dias', fmt(horas / 8));
      if (revo) { var hRevo = alunos * revo * mes / 60; put('horas-revo', fmt(hRevo)); put('horas-volta', fmt(Math.max(0, horas - hRevo))); }
    };
    c.addEventListener('input', calc);
    calc();
  });

  // home: animação da montagem do plano ([data-mp], seção "Pro consultor")
  // Roteiro (telas do Figma "Versão revisada pelo Fable"): o consultor adiciona 3 exercícios da biblioteca ao Treino A,
  // muda o descanso do supino de 60 para 90 s, vai para "Revisar e enviar" e envia; o celular ao lado recebe a
  // notificação e abre o treino. Com o painel escondido (celular, até 760px) roda só a parte do aluno.
  // Pausa fora da tela e com a aba escondida; o botão [data-mp-play] pausa e continua.
  // Com movimento reduzido nada anima: fica o estado final que já está no HTML.
  var mp = document.querySelector('[data-mp]');
  if (mp && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) {
    var q = function (s) { return mp.querySelector(s); };
    var qa = function (s) { return mp.querySelectorAll(s); };
    var dash = q('.dash'), cur = q('.mp-cur'), playBtn = q('[data-mp-play]'), desc = q('[data-pl-desc]'), descV = q('[data-pl-desc-v]');
    var NOVOS = ['puxada', 'remada', 'desenvolvimento'];
    var FONE = 7200; // parte do aluno: notificação, toque, treino aberto e pausa antes de recomeçar
    var timers = [], rodando = false, pausado = false, visivel = false, sujo = false, comPainel = null;
    var at = function (ms, fn) { timers.push(setTimeout(fn, ms)); };
    var parar = function () { timers.forEach(clearTimeout); timers = []; rodando = false; };
    var etapa = function (k, cls) { q('.pl-etapa[data-etapa="' + k + '"]').className = 'pl-etapa' + (cls ? ' ' + cls : ''); };

    var setN = function (n) { // exercícios no Treino A (o Treino B já tem 5)
      q('[data-pl-n]').textContent = n;
      q('[data-pl-ntxt]').textContent = n + ' exercícios';
      q('[data-pl-total]').textContent = '2 treinos · ' + (n + 5) + ' exercícios';
    };
    var salvar = function () {
      var b = q('[data-pl-salvo]');
      b.textContent = 'Salvando…';
      at(450, function () { b.textContent = 'Rascunho salvo às 14:33'; });
    };
    var passo = function (n, dur) { // etapas acima do palco, com a barra enchendo durante dur ms
      qa('[data-mp-step]').forEach(function (li) {
        var k = +li.getAttribute('data-mp-step'), bar = li.querySelector('b');
        bar.style.transform = ''; bar.style.transition = '';
        li.style.setProperty('--d', (dur || 0) + 'ms');
        li.classList.toggle('done', k < n);
        li.classList.toggle('on', k === n);
      });
    };
    // cursor até o centro de um elemento (coordenadas do painel em px do Figma; a ponta da seta fica em 7,4)
    var ir = function (el) {
      var d = dash.getBoundingClientRect(), r = el.getBoundingClientRect(), s = d.width / 1440 || 1;
      cur.style.setProperty('--cx', ((r.left - d.left + r.width / 2) / s - 7) + 'px');
      cur.style.setProperty('--cy', ((r.top - d.top + r.height / 2) / s - 4) + 'px');
    };
    var clicar = function (el) {
      cur.classList.remove('clk'); void cur.offsetWidth; cur.classList.add('clk');
      el.classList.add('prs');
      at(170, function () { el.classList.remove('prs'); });
    };

    // estado inicial: Treino A com 2 exercícios, supino com 60 s e o celular na tela Hoje (versão de 12 jun)
    var reset = function () {
      mp.classList.add('instant');
      mp.classList.remove('cur-on');
      mp.setAttribute('data-view', 'treino');
      mp.setAttribute('data-fone', 'hoje');
      mp.removeAttribute('data-env');
      NOVOS.forEach(function (k) {
        q('.pl-exw[data-ex="' + k + '"]').className = 'pl-exw out';
        q('.pl-li[data-lib="' + k + '"]').classList.remove('add');
      });
      q('.pl-ex[data-ex="supino"]').classList.remove('aberta');
      desc.classList.remove('foco');
      descV.textContent = '60';
      q('[data-pl-par]').textContent = '4 × 8-10 · 60 s';
      q('[data-pl-salvo]').textContent = 'Rascunho salvo às 14:32';
      setN(2);
      etapa('treino', 'on'); etapa('revisar', '');
      qa('.ios-pg-row').forEach(function (r) { r.classList.remove('novo-on'); });
      q('[data-mp-desc]').classList.remove('hl');
      cur.style.setProperty('--cx', '980px'); cur.style.setProperty('--cy', '760px');
      passo(0);
      void mp.offsetWidth;
      mp.classList.remove('instant');
    };

    var roteiroFone = function () {
      var not = q('.ios-not');
      at(0, function () { mp.setAttribute('data-fone', 'notif'); });
      at(1700, function () { not.classList.add('prs'); });
      at(1900, function () { not.classList.remove('prs'); mp.setAttribute('data-fone', 'prog'); });
      at(2600, function () { q('[data-mp-desc]').classList.add('hl'); });
      qa('.ios-pg-row[data-novo]').forEach(function (r, i) { at(2800 + i * 260, function () { r.classList.add('novo-on'); }); });
      at(5400, function () { q('[data-mp-desc]').classList.remove('hl'); });
      return FONE;
    };

    var roteiroPainel = function () {
      var lib = function (k) { return q('.pl-li[data-lib="' + k + '"] .pl-li-a'); };
      var add = function (k, n) {
        var w = q('.pl-exw[data-ex="' + k + '"]');
        clicar(lib(k));
        q('.pl-li[data-lib="' + k + '"]').classList.add('add');
        w.className = 'pl-exw flash';
        setN(n); salvar();
      };
      var chev = q('[data-pl-chev]'), revisar = q('[data-pl-revisar]'), enviar = q('[data-pl-enviar]');
      passo(1, 8800);
      at(250, function () { mp.classList.add('cur-on'); });
      at(650, function () { ir(lib('puxada')); });
      at(1500, function () { add('puxada', 3); });
      at(2200, function () { ir(lib('remada')); });
      at(3000, function () { add('remada', 4); });
      at(3700, function () { ir(lib('desenvolvimento')); });
      at(4500, function () { add('desenvolvimento', 5); });
      at(5200, function () { ir(chev); });
      at(6000, function () { clicar(chev); q('.pl-ex[data-ex="supino"]').classList.add('aberta'); });
      at(6750, function () { ir(desc); });
      at(7550, function () { clicar(desc); desc.classList.add('foco'); descV.innerHTML = '<span class="sel">60</span>'; });
      at(8000, function () { descV.textContent = '9'; });
      at(8200, function () { descV.textContent = '90'; });
      at(8650, function () { desc.classList.remove('foco'); q('[data-pl-par]').textContent = '4 × 8-10 · 90 s'; salvar(); });
      at(8900, function () { passo(2, 3700); ir(revisar); });
      at(9700, function () { clicar(revisar); });
      at(9900, function () { mp.setAttribute('data-view', 'revisar'); etapa('treino', 'done'); etapa('revisar', 'on'); });
      at(10700, function () { ir(enviar); });
      at(11900, function () { clicar(enviar); mp.setAttribute('data-env', 'enviando'); });
      at(12600, function () {
        mp.setAttribute('data-env', 'enviado');
        mp.classList.remove('cur-on');
        passo(3, FONE - 600);
        roteiroFone();
      });
      return 12600 + FONE;
    };

    var ciclo = function () {
      parar();
      rodando = true; sujo = true;
      reset();
      mp.classList.remove('fade');
      comPainel = dash.offsetWidth > 0;
      var total;
      if (comPainel) total = roteiroPainel();
      else { passo(3, 1400 + FONE - 600); at(1400, roteiroFone); total = 1400 + FONE; }
      at(total, function () { mp.classList.add('fade'); });
      at(total + 400, ciclo);
    };
    // recomeça do início; se a tela já mudou, apaga e acende de novo para não pular
    var reiniciar = function () {
      parar();
      if (!sujo) { ciclo(); return; }
      rodando = true;
      mp.classList.add('fade');
      at(400, ciclo);
    };
    var podeRodar = function () { return visivel && !pausado && !document.hidden; };
    var talvez = function () { if (podeRodar()) { if (!rodando) reiniciar(); } else if (rodando) parar(); };

    reset();
    if (playBtn) {
      playBtn.hidden = false;
      playBtn.addEventListener('click', function () {
        pausado = !pausado;
        mp.classList.toggle('pausado', pausado);
        playBtn.setAttribute('aria-label', pausado ? 'Continuar animação' : 'Pausar animação');
        playBtn.querySelector('.ti').className = 'ti ' + (pausado ? 'ti-player-play' : 'ti-player-pause');
        if (pausado) { // congela também a barra da etapa
          qa('.mp-steps li.on b').forEach(function (b) { b.style.transform = getComputedStyle(b).transform; b.style.transition = 'none'; });
        }
        talvez();
      });
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { visivel = e.isIntersecting; });
        talvez();
      }, { threshold: 0.3 }).observe(q('.mp-stage'));
    } else { visivel = true; talvez(); }
    document.addEventListener('visibilitychange', talvez);
    window.addEventListener('resize', function () { // passou do celular para o painel (ou o contrário): recomeça
      if (rodando && comPainel !== null && (dash.offsetWidth > 0) !== comPainel) reiniciar();
    });
  }

  // home: conteúdo gratuito ([data-ct]). Até o clique só aparece a capa do YouTube; no clique entra o player
  // (youtube-nocookie) no lugar dela. As aulas da lista tocam no player grande. Cada play vai para o GTM.
  var ct = document.querySelector('[data-ct]');
  if (ct) {
    var tela = ct.querySelector('[data-ct-tela]');
    var player = function (id, titulo) {
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1&rel=0&playsinline=1';
      f.title = titulo || 'Vídeo da Revo no YouTube';
      f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      f.allowFullscreen = true;
      return f;
    };
    var novaAba = function (e) { return e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button > 0; }; // deixa abrir no YouTube
    var gtm = function (id, formato, titulo) {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ event: 'conteudo_play', video_id: id, formato: formato, video_title: titulo || '' });
    };
    var tocarAula = function (id, titulo) {
      tela.innerHTML = '';
      tela.appendChild(player(id, titulo));
      gtm(id, 'aula', titulo);
    };
    var capa = tela && tela.querySelector('[data-ct-play]');
    if (capa) {
      capa.addEventListener('click', function (e) {
        if (novaAba(e)) return;
        e.preventDefault();
        var on = ct.querySelector('.ct-item.on');
        tocarAula(capa.getAttribute('data-ct-play'), on ? on.getAttribute('data-titulo') : '');
      });
    }
    ct.querySelectorAll('[data-ct-aula]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        if (!tela || novaAba(e)) return;
        e.preventDefault();
        ct.querySelectorAll('.ct-item').forEach(function (x) { x.classList.toggle('on', x === a); if (x === a) x.setAttribute('aria-current', 'true'); else x.removeAttribute('aria-current'); });
        ct.querySelector('[data-ct-tema]').textContent = 'Aula completa · ' + a.getAttribute('data-tema');
        ct.querySelector('[data-ct-titulo]').textContent = a.getAttribute('data-titulo');
        tocarAula(a.getAttribute('data-ct-aula'), a.getAttribute('data-titulo'));
        var r = tela.getBoundingClientRect();
        if (r.top < 70 || r.bottom > window.innerHeight) tela.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });
    // short sem capa vertical: o YouTube devolve uma imagem cinza de 120×90 (ou erro); troca por um quadro do vídeo
    ct.querySelectorAll('.ct-short img').forEach(function (img) {
      var trocar = function () { if (img.src.indexOf('/oardefault.jpg') > -1) img.src = img.src.replace('/oardefault.jpg', '/oar2.jpg'); };
      var conferir = function () { if (img.naturalWidth && img.naturalWidth <= 120) trocar(); };
      img.addEventListener('error', trocar);
      img.addEventListener('load', conferir);
      if (img.complete) conferir();
    });
    ct.querySelectorAll('[data-ct-short]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        if (a.classList.contains('tocando')) { e.preventDefault(); return; }
        if (novaAba(e)) return;
        e.preventDefault();
        a.classList.add('tocando');
        var th = a.querySelector('.th');
        th.innerHTML = '';
        th.appendChild(player(a.getAttribute('data-ct-short'), a.querySelector('b').textContent));
        gtm(a.getAttribute('data-ct-short'), 'short', a.querySelector('b').textContent);
      });
    });
  }
})();
