/*
  ESPAÇO OHANA — CONTEÚDO DO SITE
  --------------------------------
  Tudo o que pode mudar fica aqui: serviços, horários, endereço, telefone e links.
  Os cartões de serviço, os horários, as opções do formulário e os links de
  WhatsApp/mapa da página são montados a partir deste arquivo (ver js/main.js).
  Para mudar algo, altere só aqui.
  Único ponto fora daqui: o bloco JSON-LD no <head> do index.html repete
  endereço, telefone e horários para o Google. Se mudar, atualize lá também.
*/
window.OHANA = {
  nome: 'Espaço Ohana | Beleza e Bem-Estar',

  whatsapp: {
    numero: '5511977881468',
    exibicao: '(11) 97788-1468',
    mensagemPadrao: 'Olá! Vim pelo site do Espaço Ohana 🌸',
    mensagemEvento: 'Olá! Vim pelo site e quero um orçamento para noiva/evento. Data: __ / Local: __ / Quantas pessoas: __',
    /* Mensagens dos botões de época (Natal e Ano Novo) */
    mensagemNatal: 'Olá! Vim pelo site e quero agendar um horário antes do Natal 🎄',
    mensagemPresente: 'Olá! Vim pelo site e quero dar um momento no Espaço Ohana de presente de Natal. Como funciona?',
    mensagemAnoNovo: 'Olá! Vim pelo site e quero agendar um horário antes da virada ✨'
  },

  instagram: {
    usuario: '@dai.espaco.ohana',
    url: 'https://www.instagram.com/dai.espaco.ohana/'
  },

  endereco: {
    linha1: 'R. Reijiro Shimura, 30 - Centro',
    linha2: 'Mairiporã - SP, 07600-195',
    lat: -23.3243308,
    lng: -46.5885803
  },

  links: {
    maps: 'https://www.google.com/maps/place/Espa%C3%A7o+Ohana+Beleza+e+Bem-Estar/@-23.3243308,-46.5885803,17z',
    waze: 'https://waze.com/ul?ll=-23.3243308,-46.5885803&navigate=yes',
    mapaEmbed: 'https://www.google.com/maps?q=Espa%C3%A7o+Ohana+Beleza+e+Bem-Estar%2C+R.+Reijiro+Shimura%2C+30+-+Centro%2C+Mairipor%C3%A3+-+SP&z=17&output=embed'
  },

  google: { nota: '5,0', avaliacoes: 45 },

  /* diasSemana: 0 = domingo ... 6 = sábado. Fuso: America/Sao_Paulo */
  fuso: 'America/Sao_Paulo',
  horarios: [
    { dias: 'Segunda a sexta', curto: 'Seg a sex', diasSemana: [1, 2, 3, 4, 5], abre: '09:00', fecha: '18:00' },
    { dias: 'Sábado', curto: 'Sáb', diasSemana: [6], abre: '09:00', fecha: '16:00' },
    { dias: 'Domingo', curto: 'Dom', diasSemana: [0], fechado: true }
  ],

  categorias: [
    { id: 'epilacao', nome: 'Epilação' },
    { id: 'massagens', nome: 'Massagens e terapias' },
    { id: 'eventos', nome: 'Noivas e eventos' }
  ],

  /*
    id        → usado nos links "Agendar este serviço" (data-servico="id") e em ?servico=id#agendar
    curto     → nome que aparece no formulário e na mensagem do WhatsApp
    icone     → nome do ícone no sprite SVG do index.html (#i-nome)
    saibaMais → âncora da seção que explica o serviço (opcional)
    Valores: ainda não são públicos. Quando a cliente passar, dá para acrescentar um campo "valor" aqui.
  */
  servicos: [
    {
      id: 'epilacao', categoria: 'epilacao', icone: 'pluma',
      nome: 'Epilação corporal e facial', curto: 'Epilação',
      descricao: 'Cera, roll-on avançado ou epilação espanhola, com técnica, higiene e muito cuidado para a sua pele.',
      saibaMais: '#epilacao'
    },
    {
      id: 'esfoliacao', categoria: 'epilacao', icone: 'brilho',
      nome: 'Esfoliação corporal com hidratação', curto: 'Esfoliação com hidratação',
      descricao: 'Renova a pele e deixa tudo macio e hidratado. Uma ótima aliada da epilação.'
    },
    {
      id: 'massagem', categoria: 'massagens', icone: 'lotus',
      nome: 'Massagem relaxante (1 hora)', curto: 'Massagem relaxante',
      descricao: 'Uma hora só sua para desacelerar, aliviar as tensões e sair mais leve.',
      saibaMais: '#massagem'
    },
    {
      id: 'ventosaterapia', categoria: 'massagens', icone: 'ventosa',
      nome: 'Ventosaterapia', curto: 'Ventosaterapia',
      descricao: 'Auxilia no alívio das tensões musculares e estimula a circulação local. Usada somente quando indicada.',
      saibaMais: '#ventosaterapia'
    },
    {
      id: 'reflexologia', categoria: 'massagens', icone: 'pe',
      nome: 'Reflexologia podal', curto: 'Reflexologia podal',
      descricao: 'Um toque cuidadoso nos pés para relaxar profundamente.'
    },
    {
      id: 'drenagem-corporal', categoria: 'massagens', icone: 'gota',
      nome: 'Drenagem linfática corporal', curto: 'Drenagem linfática corporal',
      descricao: 'Movimentos suaves e ritmados que trazem sensação de leveza.'
    },
    {
      id: 'drenagem-facial', categoria: 'massagens', icone: 'rosto',
      nome: 'Drenagem facial', curto: 'Drenagem facial',
      descricao: 'Toque suave no rosto para uma sensação de leveza e frescor.'
    },
    {
      id: 'aromaterapia', categoria: 'massagens', icone: 'frasco',
      nome: 'Aromaterapia', curto: 'Aromaterapia',
      descricao: 'Aromas que transformam sensações, junto com a sua massagem.'
    },
    {
      /* CONFIRMAR: equipe própria ou parceria; atende fora do espaço? */
      id: 'noivas', categoria: 'eventos', icone: 'alianca',
      nome: 'Maquiagem e penteado', curto: 'Maquiagem e penteado (noivas e eventos)',
      descricao: 'Para o seu grande dia, com uma equipe cuidadosa do começo ao fim.',
      saibaMais: '#eventos'
    }
  ],

  /* Aparecem no formulário quando a pessoa marca Epilação */
  servicoComAreas: 'epilacao',
  areasEpilacao: ['Axilas', 'Buço', 'Rosto', 'Braços', 'Meia perna', 'Perna inteira', 'Virilha', 'Abdômen', 'Costas', 'Outras'],
  metodosEpilacao: ['Cera', 'Roll-on', 'Epilação espanhola', 'A Dai indica'],
  metodoPadrao: 'A Dai indica',

  /* Lista do post dela, na mesma ordem. Usada na seção de cuidados e no botão de compartilhar. */
  cuidadosPosEpilacao: [
    { texto: 'Beba água.', icone: 'copo' },
    { texto: 'Hidrate a pele diariamente.', icone: 'frasco' },
    { texto: 'Faça esfoliação na frequência correta.', icone: 'brilho' },
    { texto: 'Mantenha suas sessões em dia.', icone: 'calendario' },
    { texto: 'Evite roupas muito apertadas após a depilação.', icone: 'camiseta' },
    { texto: 'Evite banho muito quente nas primeiras horas.', icone: 'chuveiro' },
    { texto: 'Use sabonete suave.', icone: 'sabonete' },
    { texto: 'Não use lâmina entre as sessões.', icone: 'proibido' },
    { texto: 'Tenha uma alimentação equilibrada.', icone: 'maca' },
    { texto: 'Use protetor solar todos os dias.', icone: 'sol' }
  ]
};
