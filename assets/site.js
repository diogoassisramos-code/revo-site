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

  // demonstração animada da home (.dash-stage[data-demo], seção "Pro consultor")
  // Roteiro: Resumo > abre o primeiro aluno > monta o treino > escreve a instrução > envia;
  // o celular recebe a notificação e o toque abre o treino. Com o painel escondido (celular), roda só a parte do app.
  // Cada passo faz uma coisa e devolve quantos ms esperar até o próximo: para mudar o ritmo, mude esses números.
  // Textos em _data/demo.yml; estados (.dm-*) no site.css. Só roda com a seção na tela, e não roda com
  // "reduzir movimento" (fica a tela parada).
  var demo = document.querySelector('[data-demo]');
  if (demo && 'IntersectionObserver' in window && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) {
    var dash = demo.querySelector('.dash'), tela = demo.querySelector('.ios'), fone = demo.querySelector('.phone-home');
    var dm = function (k) { return demo.querySelector('[data-dm="' + k + '"]'); };
    var cur = dm('cur'), builder = dm('builder'), nota = dm('nota'), envia = dm('send'), push = dm('push'), toque = dm('tap');
    var linha = dash.querySelector('.dk-list .dk-row'), url = dash.querySelector('.dash-bar .url'), url0 = url.lastChild.nodeValue;
    var menu = dash.querySelectorAll('.dk-nav .dk-item'), abas = tela.querySelectorAll('.ios-tab > span');
    var escolhidos = builder.querySelectorAll('[data-dm-row]');
    var vez = 0, rodando = false, naTela = false;

    // item ativo do menu lateral ou da barra de abas (o ícone ativo é o arquivo -on.svg)
    var ativa = function (itens, i) {
      for (var k = 0; k < itens.length; k++) {
        var img = itens[k].querySelector('img'), src = img.getAttribute('src').replace(/(-on)?\.svg$/, k === i ? '-on.svg' : '.svg');
        itens[k].classList.toggle('on', k === i);
        if (img.getAttribute('src') !== src) img.setAttribute('src', src);
      }
    };
    [menu[1], abas[1]].forEach(function (el) { new Image().src = el.querySelector('img').getAttribute('src').replace('.svg', '-on.svg'); });

    // leva o cursor até um ponto do elemento (ax e ay de 0 a 1), em px do desenho de 1440
    var vai = function (el, ax, ay, ms) {
      var d = dash.getBoundingClientRect(), r = el.getBoundingClientRect(), s = d.width / 1440;
      cur.style.setProperty('--t', ms + 'ms');
      cur.style.setProperty('--x', ((r.left - d.left + r.width * ax) / s).toFixed(1) + 'px');
      cur.style.setProperty('--y', ((r.top - d.top + r.height * ay) / s).toFixed(1) + 'px');
      return ms + 60;
    };
    var clica = function () {
      cur.classList.remove('rp'); void cur.offsetWidth; cur.classList.add('dn', 'rp');
      setTimeout(function () { cur.classList.remove('dn'); }, 150);
    };
    // totais do treino conforme os exercícios entram
    var conta = function () {
      var on = builder.querySelectorAll('.dm-row.on'), series = 0;
      for (var k = 0; k < on.length; k++) series += +on[k].getAttribute('data-s');
      dm('ne').textContent = on.length; dm('ns').textContent = series;
      dm('badge').textContent = on.length + (on.length === 1 ? ' exercício' : ' exercícios');
      builder.classList.toggle('tem', on.length > 0);
    };
    // escreve a instrução letra a letra
    var digita = function (id) {
      var txt = nota.getAttribute('data-text'), out = nota.querySelector('.tx'), t = 0;
      for (var n = 1; n <= txt.length; n++) {
        t += 24 + (n * 37) % 26 + (txt.charAt(n - 1) === ' ' ? 24 : 0);
        (function (n, t) { setTimeout(function () { if (id === vez) out.textContent = txt.slice(0, n); }, t); })(n, t);
      }
      return t + 500;
    };
    // volta as telas ao começo (Resumo e Hoje)...
    var volta = function () {
      demo.removeAttribute('data-dm-view'); ativa(menu, 0); url.lastChild.nodeValue = url0;
      tela.classList.remove('dm-open'); ativa(abas, 0);
      fone.classList.remove('dm-foco', 'dm-buzz'); push.classList.remove('on', 'dn'); toque.classList.remove('on', 'dn');
      cur.classList.remove('on'); linha.classList.remove('dm-hov');
    };
    // ...e desmonta o treino com a tela já escondida, para não aparecer desmontando
    var limpa = function () {
      var on = builder.querySelectorAll('.dm-ex.on, .dm-row.on');
      for (var k = 0; k < on.length; k++) on[k].classList.remove('on');
      nota.classList.remove('foco'); nota.querySelector('.tx').textContent = ''; envia.classList.remove('ok', 'dn');
      cur.style.setProperty('--t', '0s'); cur.style.removeProperty('--x'); cur.style.removeProperty('--y');
      conta();
    };

    var roteiro = function (id) {
      var p = [], soApp = getComputedStyle(dash).display === 'none';
      p.push(function () { return soApp ? 1800 : 1400; });
      if (!soApp) {
        // painel: abre o aluno
        p.push(function () { cur.classList.add('on'); return vai(linha, .6, .5, 950); });
        p.push(function () { linha.classList.add('dm-hov'); return 380; });
        p.push(function () { clica(); return 240; });
        p.push(function () {
          demo.setAttribute('data-dm-view', 'treino'); ativa(menu, 1); url.lastChild.nodeValue = cur.getAttribute('data-url');
          linha.classList.remove('dm-hov');
          return 1000;
        });
        // escolhe os exercícios na biblioteca
        Array.prototype.forEach.call(escolhidos, function (row, k) {
          var ex = builder.querySelector('[data-dm-lib="' + row.getAttribute('data-dm-row') + '"]');
          p.push(function () { return vai(ex.querySelector('.dm-add'), .5, .5, k ? 480 : 700); });
          p.push(function () { clica(); ex.classList.add('on'); row.classList.add('on'); conta(); return 340; });
        });
        // escreve a instrução e envia
        p.push(function () { return vai(nota, .1, .45, 700); });
        p.push(function () { clica(); nota.classList.add('foco'); return 320; });
        p.push(function () { return digita(id); });
        p.push(function () { return vai(envia, .5, .55, 800); });
        p.push(function () { clica(); envia.classList.add('dn'); return 170; });
        p.push(function () { envia.classList.remove('dn'); envia.classList.add('ok'); return 650; });
        p.push(function () { cur.classList.remove('on'); return 150; });
      }
      // celular: chega a notificação, o toque abre o treino
      p.push(function () { push.classList.add('on'); fone.classList.add('dm-foco', 'dm-buzz'); return 1900; });
      p.push(function () { toque.classList.add('on'); return 420; });
      p.push(function () { toque.classList.add('dn'); push.classList.add('dn'); return 200; });
      p.push(function () {
        toque.classList.remove('on', 'dn'); push.classList.remove('on', 'dn');
        tela.classList.add('dm-open'); ativa(abas, 1);
        return 4600;
      });
      // recomeça
      p.push(function () { volta(); return 650; });
      p.push(function () { limpa(); return 500; });
      return p;
    };
    var toca = function () {
      if (rodando) return;
      rodando = true;
      var id = ++vez, passos = roteiro(id), i = 0;
      var prox = function () {
        if (id !== vez) return;
        if (i === passos.length) { passos = roteiro(id); i = 0; }
        setTimeout(prox, passos[i++]());
      };
      prox();
    };
    var para = function () {
      if (!rodando) return;
      rodando = false; vez++;
      volta(); limpa();
    };
    // começa com a seção bem à mostra e para (voltando ao começo) quando ela sai da tela ou a aba fica em segundo plano
    new IntersectionObserver(function (es) {
      var e = es[es.length - 1];
      naTela = e.intersectionRatio >= .5 || e.intersectionRect.height >= window.innerHeight * .6;
      if (naTela) toca(); else if (!e.isIntersecting) para();
    }, { threshold: [0, .25, .5, .75] }).observe(demo);
    document.addEventListener('visibilitychange', function () { if (document.hidden) para(); else if (naTela) toca(); });
  }

  // formulários (lista de espera, implantação, sugestão de integração)
  // Com form_action no _config.yml, o envio vai para lá. Sem ele, abre o e-mail já preenchido.
  document.querySelectorAll('form[data-lead]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ event: 'lead_form', form_id: f.getAttribute('data-lead') });
      if (f.getAttribute('action')) return;
      e.preventDefault();
      var linhas = [];
      f.querySelectorAll('input, select, textarea').forEach(function (el) {
        if (!el.name || el.type === 'hidden' || el.name.charAt(0) === '_') return;
        var rot = (el.closest('label') && el.closest('label').firstChild.textContent.trim()) || el.name;
        linhas.push(rot + ': ' + el.value);
      });
      var para = f.getAttribute('data-email'), assunto = f.getAttribute('data-assunto') || 'Contato pelo site';
      window.location.href = 'mailto:' + para + '?subject=' + encodeURIComponent(assunto) + '&body=' + encodeURIComponent(linhas.join('\n'));
      f.classList.add('sent');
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
  // Abre pelos botões [data-lanc-open] e pelo link /#lancamento. Envia para a planilha (data-planilha,
  // App da Web do Apps Script); sem ela, abre o e-mail do visitante com os dados.
  var dlg = document.getElementById('lancamento');
  if (dlg && typeof dlg.showModal === 'function') {
    var lf = dlg.querySelector('form'), wa = lf.querySelector('[name="whatsapp"]');
    window.dataLayer = window.dataLayer || [];
    var abrir = function () {
      if (dlg.open) return;
      dlg.showModal();
      window.dataLayer.push({ event: 'popup_lancamento' });
    };
    var fechar = function () { dlg.close(); };
    document.querySelectorAll('[data-lanc-open], a[href="#lancamento"]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.preventDefault(); abrir(); });
    });
    dlg.querySelectorAll('[data-lanc-close]').forEach(function (b) { b.addEventListener('click', fechar); });
    // clique no fundo escuro fecha (só se o clique começou e terminou fora da caixa)
    var downFora = false;
    dlg.addEventListener('mousedown', function (e) { downFora = e.target === dlg; });
    dlg.addEventListener('click', function (e) { if (downFora && e.target === dlg) fechar(); downFora = false; });
    dlg.addEventListener('close', function () {
      if (location.hash === '#lancamento') history.replaceState(null, '', location.pathname + location.search);
    });
    if (location.hash === '#lancamento') abrir();
    window.addEventListener('hashchange', function () { if (location.hash === '#lancamento') abrir(); });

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
      var ag = dlg.querySelector('[data-lanc-agenda]');
      if (isNaN(ini.getTime())) { ag.hidden = true; } else {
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
          window.dataLayer.push({ event: 'lead_form', form_id: 'lancamento' });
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
})();
