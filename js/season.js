/* Espaço Ohana | Beleza e Bem-Estar
   Decoração do site por época do ano. Roda antes de a página aparecer,
   para não "piscar" a decoração errada.

   COMO FUNCIONA (horário de Brasília):
   - Natal ........ de 20/11 até 25/12
   - Ano Novo ..... de 26/12 até 31/12
   - Normal ....... de 01/01 em diante (o resto do ano)

   PRÉVIA: para mostrar uma decoração antes da data, abra o site com
   ?tema=natal, ?tema=ano-novo ou ?tema=normal no fim do endereço.
   No esboço aparece também um seletor no rodapé da tela (TIRAR quando o site for ao ar:
   é só apagar o bloco "SELETOR DA PRÉVIA" no fim deste arquivo). */
(function () {
  'use strict';
  var html = document.documentElement;
  var NOMES = ['natal', 'ano-novo', 'normal'];
  var month, day;

  try {
    var parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', month: 'numeric', day: 'numeric' }).formatToParts(new Date());
    for (var i = 0; i < parts.length; i++) {
      if (parts[i].type === 'month') month = Number(parts[i].value);
      if (parts[i].type === 'day') day = Number(parts[i].value);
    }
  } catch (e) { /* navegador antigo: usa o relógio do aparelho */ }
  if (!month || !day) { var d = new Date(); month = d.getMonth() + 1; day = d.getDate(); }

  var season = 'normal';
  if ((month === 11 && day >= 20) || (month === 12 && day <= 25)) season = 'natal';
  else if (month === 12 && day >= 26) season = 'ano-novo';

  /* Prévia manual: só aceita os três nomes conhecidos */
  try {
    var t = new URLSearchParams(window.location.search).get('tema');
    if (NOMES.indexOf(t) !== -1) season = t;
  } catch (e) { /* sem prévia */ }

  html.setAttribute('data-season', season);

  /* ===== SELETOR DA PRÉVIA (só no esboço) ===== */
  document.addEventListener('DOMContentLoaded', function () {
    var ROTULOS = { natal: 'Natal', 'ano-novo': 'Ano Novo', normal: 'Resto do ano' };
    var barra = document.createElement('div');
    barra.className = 'previa';
    barra.setAttribute('role', 'group');
    barra.setAttribute('aria-label', 'Prévia da decoração do site');

    var titulo = document.createElement('span');
    titulo.className = 'previa__t';
    titulo.textContent = 'Ver o site no:';
    barra.appendChild(titulo);

    var botoes = [];
    NOMES.forEach(function (nome) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = ROTULOS[nome];
      b.setAttribute('aria-pressed', String(html.getAttribute('data-season') === nome));
      b.addEventListener('click', function () {
        html.setAttribute('data-season', nome);
        botoes.forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
        try {
          var u = new URL(window.location.href);
          u.searchParams.set('tema', nome);
          window.history.replaceState(null, '', u.toString());
        } catch (e) { /* sem histórico */ }
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
      botoes.push(b);
      barra.appendChild(b);
    });

    document.body.appendChild(barra);
    html.classList.add('tem-previa');
  });
})();
