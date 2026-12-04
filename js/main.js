/*
  Espaço Ohana — comportamento da página.
  O conteúdo (serviços, horários, endereço, links) vem de js/dados.js.
  Nada do que a pessoa digita é salvo ou enviado para outro lugar: o formulário
  só monta a mensagem e abre o WhatsApp.
*/
(function () {
  'use strict';

  var D = window.OHANA;
  if (!D) return;

  var doc = document;
  var raiz = doc.documentElement;
  raiz.classList.add('js');

  var $ = function (sel, ctx) { return (ctx || doc).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); };
  var SVG = 'http://www.w3.org/2000/svg';
  var DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  var DIAS_FEIRA = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];

  /* ---------- utilidades ---------- */
  function el(tag, attrs, filhos) {
    var n = doc.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'text') n.textContent = attrs[k];
      else if (k === 'class') n.className = attrs[k];
      else n.setAttribute(k, attrs[k]);
    });
    (filhos || []).forEach(function (f) { if (f) n.appendChild(f); });
    return n;
  }

  function icone(nome, classe) {
    var s = doc.createElementNS(SVG, 'svg');
    s.setAttribute('class', classe || 'ic');
    s.setAttribute('aria-hidden', 'true');
    var u = doc.createElementNS(SVG, 'use');
    u.setAttribute('href', '#i-' + nome);
    s.appendChild(u);
    return s;
  }

  function linkWhats(texto) {
    return 'https://wa.me/' + D.whatsapp.numero + '?text=' + encodeURIComponent(texto);
  }

  /* '09:00' → '9h' · '16:30' → '16h30' */
  function hora(hhmm) {
    var p = hhmm.split(':');
    return parseInt(p[0], 10) + 'h' + (p[1] === '00' ? '' : p[1]);
  }
  function minutos(hhmm) {
    var p = hhmm.split(':');
    return parseInt(p[0], 10) * 60 + parseInt(p[1], 10);
  }
  function horarioDoDia(dia) {
    for (var i = 0; i < D.horarios.length; i++) {
      if (D.horarios[i].diasSemana.indexOf(dia) > -1) return D.horarios[i];
    }
    return null;
  }

  /* Data e hora no fuso do espaço, onde quer que a pessoa esteja */
  function agoraNoEspaco() {
    var partes = new Intl.DateTimeFormat('en-US', {
      timeZone: D.fuso, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
      year: 'numeric', month: '2-digit', day: '2-digit'
    }).formatToParts(new Date());
    var v = {};
    partes.forEach(function (p) { v[p.type] = p.value; });
    return {
      dia: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(v.weekday),
      min: (parseInt(v.hour, 10) % 24) * 60 + parseInt(v.minute, 10),
      iso: v.year + '-' + v.month + '-' + v.day
    };
  }

  /* ---------- 1. Textos e links que vêm de dados.js ---------- */
  var enderecoTexto = D.endereco.linha1 + ', ' + D.endereco.linha2;
  var frasesHorario = D.horarios.filter(function (h) { return !h.fechado; }).map(function (h) {
    return h.curto + ', ' + hora(h.abre) + ' às ' + hora(h.fecha);
  }).join(' · ') + '.';

  $$('[data-d]').forEach(function (n) {
    switch (n.getAttribute('data-d')) {
      case 'endereco': n.textContent = enderecoTexto; break;
      case 'endereco-linhas':
        n.textContent = '';
        n.appendChild(doc.createTextNode(D.endereco.linha1));
        n.appendChild(doc.createElement('br'));
        n.appendChild(doc.createTextNode(D.endereco.linha2));
        break;
      case 'whatsapp': n.textContent = 'WhatsApp ' + D.whatsapp.exibicao; break;
      case 'instagram': n.textContent = D.instagram.usuario; break;
      case 'nota': n.textContent = D.google.nota; break;
      case 'avaliacoes': n.textContent = D.google.avaliacoes; break;
      case 'horarios-frase': n.textContent = frasesHorario; break;
      case 'horarios':
        D.horarios.forEach(function (h) {
          n.appendChild(el('li', {}, [
            el('span', { text: h.dias }),
            el('span', { text: h.fechado ? 'Fechado' : hora(h.abre) + ' às ' + hora(h.fecha) })
          ]));
        });
        break;
    }
  });

  var LINKS = { maps: D.links.maps, waze: D.links.waze, instagram: D.instagram.url };
  $$('[data-link]').forEach(function (a) { a.href = LINKS[a.getAttribute('data-link')]; });

  var MENSAGENS = {
    padrao: D.whatsapp.mensagemPadrao, evento: D.whatsapp.mensagemEvento,
    natal: D.whatsapp.mensagemNatal, presente: D.whatsapp.mensagemPresente, anoNovo: D.whatsapp.mensagemAnoNovo
  };
  $$('[data-wa]').forEach(function (a) { a.href = linkWhats(MENSAGENS[a.getAttribute('data-wa')]); });

  /* ---------- 2. Cartões de serviço (abas no celular, grade no computador) ---------- */
  (function servicos() {
    var abas = $('#abas-servicos');
    var grupos = $('#grupos-servicos');
    if (!abas || !grupos) return;

    var numero = 0;
    D.categorias.forEach(function (cat, i) {
      var lista = D.servicos.filter(function (s) { return s.categoria === cat.id; });

      var aba = el('button', {
        'class': 'aba', type: 'button', role: 'tab', id: 'aba-' + cat.id,
        'aria-controls': 'grupo-' + cat.id, 'aria-selected': i === 0 ? 'true' : 'false',
        tabindex: i === 0 ? '0' : '-1', text: cat.nome
      });
      abas.appendChild(aba);

      var cartoes = el('div', { 'class': 'cartoes cascata' });
      lista.forEach(function (s) {
        numero += 1;
        var agendar = el('a', { 'class': 'link-seta', href: '#agendar', 'data-servico': s.id, 'aria-label': 'Agendar este serviço: ' + s.nome }, [
          el('span', { text: 'Agendar este serviço' }), icone('seta')
        ]);
        cartoes.appendChild(el('article', { 'class': 'cartao' }, [
          el('span', { 'class': 'cartao__num', 'aria-hidden': 'true', 'data-n': (numero < 10 ? '0' : '') + numero }),
          el('span', { 'class': 'cartao__icone' }, [icone(s.icone)]),
          el('div', { 'class': 'cartao__corpo' }, [
            el('h4', { text: s.nome }),
            el('p', { text: s.descricao }),
            s.saibaMais ? el('a', { 'class': 'cartao__mais', href: s.saibaMais, 'aria-label': 'Saiba mais sobre ' + s.nome, text: 'Saiba mais' }) : null
          ]),
          el('div', { 'class': 'cartao__pe' }, [
            el('span', { 'class': 'cartao__valor', text: 'Valores pelo WhatsApp' }),
            agendar
          ])
        ]));
      });

      var titulo = el('div', { 'class': 'grupo__lado' }, [
        el('h3', { 'class': 'grupo__titulo', text: cat.nome }),
        el('p', { 'class': 'grupo__qtd', text: lista.length + (lista.length === 1 ? ' serviço' : ' serviços') })
      ]);
      grupos.appendChild(el('div', {
        'class': 'grupo' + (i === 0 ? '' : ' inativo'), id: 'grupo-' + cat.id, role: 'tabpanel',
        'aria-labelledby': 'aba-' + cat.id, 'data-qtd': String(lista.length)
      }, [titulo, cartoes]));
    });

    var botoes = $$('.aba', abas);
    function ativar(alvo, focar) {
      botoes.forEach(function (b) {
        var ativo = b === alvo;
        b.setAttribute('aria-selected', ativo ? 'true' : 'false');
        b.tabIndex = ativo ? 0 : -1;
        $('#' + b.getAttribute('aria-controls')).classList.toggle('inativo', !ativo);
      });
      if (focar) alvo.focus();
    }
    abas.addEventListener('click', function (e) {
      var b = e.target.closest('.aba');
      if (b) ativar(b);
    });
    abas.addEventListener('keydown', function (e) {
      var i = botoes.indexOf(doc.activeElement);
      if (i < 0) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); ativar(botoes[(i + 1) % botoes.length], true); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); ativar(botoes[(i - 1 + botoes.length) % botoes.length], true); }
    });
  })();

  /* ---------- 3. Lista de cuidados depois da epilação ---------- */
  (function cuidados() {
    var lista = $('#lista-cuidados');
    if (!lista) return;
    D.cuidadosPosEpilacao.forEach(function (c, i) {
      lista.appendChild(el('li', {}, [
        el('span', { 'class': 'checklist__icone' }, [icone(c.icone)]),
        el('span', { 'class': 'checklist__num', 'aria-hidden': 'true', text: (i + 1) + '.' }),
        el('span', { text: c.texto })
      ]));
    });

    var url = location.origin + location.pathname + '#cuidados-pos-epilacao';
    var titulo = 'Cuidados depois da epilação | Espaço Ohana';
    var status = $('#status-copia');
    var relogio;
    function avisar(texto) {
      status.textContent = texto;
      clearTimeout(relogio);
      relogio = setTimeout(function () { status.textContent = ''; }, 4000);
    }
    function abrirWhats() {
      var texto = 'Cuidados depois da epilação 🌸 (Espaço Ohana)\n' +
        D.cuidadosPosEpilacao.map(function (c, i) { return (i + 1) + '. ' + c.texto; }).join('\n') +
        '\n\nVeja no site: ' + url;
      window.open('https://wa.me/?text=' + encodeURIComponent(texto), '_blank', 'noopener');
    }

    $('#enviar-cuidados').addEventListener('click', function () {
      /* No celular abre o compartilhamento do aparelho; sem ele, vai direto para o WhatsApp */
      var celular = window.matchMedia('(pointer: coarse)').matches;
      if (navigator.share && celular) {
        navigator.share({ title: titulo, text: 'Cuidados depois da epilação, do Espaço Ohana 🌸', url: url })
          .catch(function (erro) { if (!erro || erro.name !== 'AbortError') abrirWhats(); });
      } else {
        abrirWhats();
      }
    });

    $('#copiar-link').addEventListener('click', function () {
      function reserva() {
        var t = el('textarea', { readonly: '', 'aria-hidden': 'true' });
        t.value = url;
        t.style.position = 'fixed';
        t.style.opacity = '0';
        doc.body.appendChild(t);
        t.select();
        var ok = false;
        try { ok = doc.execCommand('copy'); } catch (e) { ok = false; }
        doc.body.removeChild(t);
        avisar(ok ? 'Link copiado!' : 'Não deu para copiar. O link é: ' + url);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function () { avisar('Link copiado!'); }, reserva);
      } else {
        reserva();
      }
    });
  })();

  /* ---------- 4. Topo: fundo creme com blur ao rolar ---------- */
  /* Marca invisível no começo da página: avisa quando ela sai da tela, sem precisar
     medir a rolagem (medir obrigaria o navegador a recalcular a página inteira). */
  function aoSairDoComeco(altura, avisar) {
    if (!('IntersectionObserver' in window)) {
      var ultimo = null;
      var medir = function () {
        var saiu = window.scrollY > altura;
        if (saiu !== ultimo) { ultimo = saiu; avisar(saiu); }
      };
      window.addEventListener('scroll', medir, { passive: true });
      window.addEventListener('load', medir);
      return;
    }
    var marca = el('span', { 'class': 'marca', 'aria-hidden': 'true' });
    marca.style.height = altura + 'px';
    doc.body.insertBefore(marca, doc.body.firstChild);
    new IntersectionObserver(function (entradas) {
      avisar(!entradas[entradas.length - 1].isIntersecting);
    }).observe(marca);
  }

  (function topo() {
    var t = $('#topo');
    aoSairDoComeco(8, function (rolou) { t.classList.toggle('rolou', rolou); });
  })();

  /* ---------- 5. Menu do celular ---------- */
  (function menu() {
    var painel = $('#menu-mobile');
    var abrir = $('#abrir-menu');
    if (!painel || !painel.showModal) return;
    abrir.addEventListener('click', function () {
      painel.showModal();
      raiz.classList.add('sem-rolagem');
    });
    $('#fechar-menu').addEventListener('click', function () { painel.close(); });
    painel.addEventListener('close', function () { raiz.classList.remove('sem-rolagem'); });
    $$('a', painel).forEach(function (a) {
      a.addEventListener('click', function () { painel.close(); });
    });
  })();

  /* ---------- 6. Aparecer suave ao rolar ---------- */
  (function revelar() {
    var itens = $$('.rv, .cascata');
    if (!('IntersectionObserver' in window)) {
      itens.forEach(function (i) { i.classList.add('on'); });
      return;
    }
    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('on'); obs.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    itens.forEach(function (i) { obs.observe(i); });
  })();

  /* ---------- 7. Galeria com foto ampliada ---------- */
  (function galeria() {
    var caixa = $('#lightbox');
    var botoes = $$('#galeria button');
    if (!caixa || !caixa.showModal || !botoes.length) return;
    var palco = $('#lb-foto');
    var legenda = $('#lb-legenda');
    var atual = 0;

    function mostrar(i) {
      atual = (i + botoes.length) % botoes.length;
      var copia = $('picture', botoes[atual]).cloneNode(true);
      $$('source, img', copia).forEach(function (n) { n.setAttribute('sizes', '92vw'); });
      var img = $('img', copia);
      img.removeAttribute('loading');
      palco.textContent = '';
      palco.appendChild(copia);
      legenda.textContent = img.alt + ' (' + (atual + 1) + ' de ' + botoes.length + ')';
    }

    botoes.forEach(function (b, i) {
      b.addEventListener('click', function () {
        mostrar(i);
        caixa.showModal();
        raiz.classList.add('sem-rolagem');
      });
    });
    $('#lb-fechar').addEventListener('click', function () { caixa.close(); });
    $('#lb-anterior').addEventListener('click', function () { mostrar(atual - 1); });
    $('#lb-proxima').addEventListener('click', function () { mostrar(atual + 1); });
    caixa.addEventListener('click', function (e) { if (e.target === caixa) caixa.close(); });
    caixa.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); mostrar(atual - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); mostrar(atual + 1); }
    });
    caixa.addEventListener('close', function () {
      raiz.classList.remove('sem-rolagem');
      botoes[atual].focus();
    });
  })();

  /* ---------- 8. Aberto agora / Fechado agora ---------- */
  (function aberto() {
    var caixa = $('#status-aberto');
    var texto = $('#status-texto');
    if (!caixa) return;

    function atualizar() {
      var agora = agoraNoEspaco();
      var hoje = horarioDoDia(agora.dia);
      var aberto = !!hoje && !hoje.fechado && agora.min >= minutos(hoje.abre) && agora.min < minutos(hoje.fecha);
      caixa.classList.toggle('aberto', aberto);
      caixa.classList.toggle('fechado', !aberto);

      if (aberto) {
        texto.textContent = 'Aberto agora · até as ' + hora(hoje.fecha);
        return;
      }
      /* procura a próxima abertura */
      var proxima = '';
      for (var i = 0; i < 8; i++) {
        var dia = (agora.dia + i) % 7;
        var h = horarioDoDia(dia);
        if (!h || h.fechado) continue;
        if (i === 0 && agora.min >= minutos(h.abre)) continue;
        proxima = (i === 0 ? 'hoje' : i === 1 ? 'amanhã' : DIAS[dia]) + ' às ' + hora(h.abre);
        break;
      }
      texto.textContent = 'Fechado agora' + (proxima ? ' · abre ' + proxima : '');
    }
    atualizar();
    setInterval(atualizar, 60000);
  })();

  /* ---------- 9. Mapa: só carrega quando a seção aparece ---------- */
  (function mapa() {
    var caixa = $('#mapa');
    if (!caixa) return;
    var quadro = $('iframe', caixa);
    function carregar() { quadro.src = D.links.mapaEmbed; }
    /* contorno de foco quando o teclado entra no mapa */
    window.addEventListener('blur', function () { if (doc.activeElement === quadro) caixa.classList.add('foco'); });
    window.addEventListener('focus', function () { caixa.classList.remove('foco'); });
    if (!('IntersectionObserver' in window)) { carregar(); return; }
    var obs = new IntersectionObserver(function (entradas) {
      if (entradas[0].isIntersecting) { carregar(); obs.disconnect(); }
    }, { rootMargin: '300px 0px' });
    obs.observe(caixa);
  })();

  /* ---------- 10. Formulário de agendamento ---------- */
  (function agendamento() {
    var form = $('#form-agendar');
    if (!form) return;

    var chipsServicos = $('#chips-servicos');
    var chipsAreas = $('#chips-areas');
    var chipsMetodo = $('#chips-metodo');
    var extra = $('#extra-epilacao');
    var campoOutras = $('#campo-outras');
    var inputDia = $('#f-dia');
    var avisoSabado = $('#aviso-sabado');
    var obs = $('#f-obs');

    function chip(tipo, nome, valor, rotulo, marcado) {
      var input = el('input', { type: tipo, name: nome, value: valor });
      if (marcado) input.checked = true;
      return el('label', { 'class': 'chip' }, [input, el('span', { text: rotulo })]);
    }
    D.servicos.forEach(function (s) { chipsServicos.appendChild(chip('checkbox', 'servico', s.id, s.curto)); });
    D.areasEpilacao.forEach(function (a) { chipsAreas.appendChild(chip('checkbox', 'area', a, a)); });
    D.metodosEpilacao.forEach(function (m) { chipsMetodo.appendChild(chip('radio', 'metodo', m, m, m === D.metodoPadrao)); });

    inputDia.min = agoraNoEspaco().iso;

    function marcados(nome) {
      return $$('input[name="' + nome + '"]:checked', form).map(function (i) { return i.value; });
    }
    function erro(id, texto, campos) {
      $('#erro-' + id).textContent = texto || '';
      (campos || []).forEach(function (c) {
        if (texto) c.setAttribute('aria-invalid', 'true'); else c.removeAttribute('aria-invalid');
      });
    }
    function lerDia() {
      var p = inputDia.value.split('-');
      if (p.length !== 3 || !p[0]) return null;
      var d = new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10));
      return isNaN(d.getTime()) ? null : { semana: d.getDay(), texto: DIAS_FEIRA[d.getDay()] + ', ' + p[2] + '/' + p[1] };
    }

    function atualizarExtra() {
      var temEpilacao = marcados('servico').indexOf(D.servicoComAreas) > -1;
      extra.hidden = !temEpilacao;
      campoOutras.hidden = marcados('area').indexOf('Outras') < 0;
    }

    function conferirDia(obrigatorio) {
      var dia = lerDia();
      avisoSabado.textContent = '';
      if (!dia) {
        erro('dia', obrigatorio ? 'Escolha o dia que você prefere.' : '', [inputDia]);
        return !obrigatorio;
      }
      if (inputDia.value < inputDia.min) {
        erro('dia', 'Escolha um dia a partir de hoje.', [inputDia]);
        return false;
      }
      var h = horarioDoDia(dia.semana);
      if (!h || h.fechado) {
        erro('dia', 'Aos domingos o espaço não abre. Escolha outro dia.', [inputDia]);
        return false;
      }
      erro('dia', '', [inputDia]);
      if (dia.semana === 6) avisoSabado.textContent = 'Aos sábados atendemos até ' + hora(h.fecha) + '.';
      return true;
    }

    form.addEventListener('change', function (e) {
      var nome = e.target.name;
      if (nome === 'servico') { atualizarExtra(); if (marcados('servico').length) erro('servicos', ''); }
      if (nome === 'area') { atualizarExtra(); if (marcados('area').length) erro('areas', ''); }
      if (nome === 'dia') conferirDia(false);
      if (nome === 'periodo') erro('periodo', '');
      if (nome === 'primeira') erro('primeira', '');
    });
    $('#f-nome').addEventListener('input', function () {
      if (this.value.trim()) erro('nome', '', [this]);
    });
    obs.addEventListener('input', function () { $('#conta-num').textContent = obs.value.length; });

    function montarMensagem() {
      var servicos = marcados('servico').map(function (id) {
        return D.servicos.filter(function (s) { return s.id === id; })[0].curto;
      });
      var linhas = [
        'Olá, Dai! Quero agendar pelo site 🌸',
        'Nome: ' + $('#f-nome').value.trim(),
        'Serviço: ' + servicos.join(', ')
      ];
      if (marcados('servico').indexOf(D.servicoComAreas) > -1) {
        var outras = $('#f-outras').value.trim();
        var areas = marcados('area').map(function (a) {
          return a === 'Outras' && outras ? 'Outras (' + outras + ')' : a;
        });
        linhas.push('Áreas da epilação: ' + areas.join(', '));
        linhas.push('Método: ' + (marcados('metodo')[0] || D.metodoPadrao));
      }
      linhas.push('Dia preferido: ' + lerDia().texto);
      linhas.push('Período: ' + marcados('periodo')[0]);
      linhas.push('Primeira vez no Espaço Ohana: ' + marcados('primeira')[0]);
      var observacao = obs.value.trim().replace(/\s+/g, ' ');
      if (observacao) linhas.push('Observação: ' + observacao);
      return linhas.join('\n');
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var primeiroErro = null;
      function falhou(alvo) { if (!primeiroErro) primeiroErro = alvo; }

      var nome = $('#f-nome');
      if (!nome.value.trim()) { erro('nome', 'Conte para a Dai o seu nome.', [nome]); falhou(nome); } else erro('nome', '', [nome]);

      if (!marcados('servico').length) { erro('servicos', 'Marque pelo menos um serviço.'); falhou($('input', chipsServicos)); } else erro('servicos', '');

      if (!extra.hidden && !marcados('area').length) { erro('areas', 'Marque pelo menos uma área para a epilação.'); falhou($('input', chipsAreas)); } else erro('areas', '');

      if (!conferirDia(true)) falhou(inputDia);

      if (!marcados('periodo').length) { erro('periodo', 'Escolha manhã ou tarde.'); falhou($('input[name="periodo"]', form)); } else erro('periodo', '');

      if (!marcados('primeira').length) { erro('primeira', 'Marque sim ou não.'); falhou($('input[name="primeira"]', form)); } else erro('primeira', '');

      var ok = $('#form-ok');
      if (primeiroErro) {
        ok.hidden = true;
        primeiroErro.focus();
        return;
      }
      var url = linkWhats(montarMensagem());
      $('#form-ok-link').href = url;
      ok.hidden = false;
      window.open(url, '_blank', 'noopener');
    });

    /* Links "Agendar este serviço" da página inteira já marcam o serviço aqui */
    function marcarServico(id) {
      var alvo = $$('input[name="servico"]', form).filter(function (i) { return i.value === id; })[0];
      if (!alvo) return false;
      alvo.checked = true;
      atualizarExtra();
      erro('servicos', '');
      return true;
    }
    doc.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('[data-servico]') : null;
      if (a) marcarServico(a.getAttribute('data-servico'));
    });

    /* Também aceita link direto: ?servico=massagem#agendar */
    var pedido = new URLSearchParams(location.search).get('servico');
    if (pedido && marcarServico(pedido) && location.hash === '#agendar') {
      window.addEventListener('load', function () { $('#agendar').scrollIntoView(); });
    }

    /* O botão flutuante some enquanto o formulário está na tela */
    var flutuante = $('#flutuante');
    if (flutuante) {
      var formNaTela = false;
      var noComeco = true;
      var pintar = function () { flutuante.classList.toggle('some', formNaTela || noComeco); };
      pintar();
      aoSairDoComeco(320, function (saiu) { noComeco = !saiu; pintar(); });
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (entradas) {
          formNaTela = entradas[0].isIntersecting;
          pintar();
        }, { threshold: 0.05 }).observe(form);
      }
    }
  })();

  /* ---------- 11. Troca de seção com transição ---------- */
  /* Ao tocar num link do menu para uma seção distante, a tela atual sai e a nova entra
     (recurso do próprio navegador). Onde ele não existe, pelo teclado ou para quem pede
     menos movimento, vale a rolagem normal de sempre. */
  (function trocaDeSecao() {
    if (!doc.startViewTransition || !window.matchMedia) return;
    var calmo = window.matchMedia('(prefers-reduced-motion: reduce)');
    doc.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.detail === 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || calmo.matches) return;
      var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
      if (!a) return;
      var id = a.getAttribute('href').slice(1);
      var alvo = id ? doc.getElementById(id) : null;
      if (!alvo) return;
      /* perto, a rolagem suave já resolve */
      if (Math.abs(alvo.getBoundingClientRect().top) < window.innerHeight * 1.2) return;
      e.preventDefault();
      /* primeiro guarda o endereço (o navegador memoriza a posição atual para o 'voltar'), depois troca */
      history.pushState(null, '', '#' + id);
      doc.startViewTransition(function () {
        alvo.scrollIntoView({ behavior: 'instant', block: 'start' });
      });
    });
  })();
})();
