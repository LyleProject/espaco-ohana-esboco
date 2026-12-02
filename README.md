# Espaço Ohana | Beleza e Bem-Estar — esboço do site

Esboço para aprovação da cliente. Site estático (HTML, CSS e JavaScript puro), sem etapa de build.

## Como alterar o conteúdo

Serviços, horários, endereço, telefone e links ficam em **`js/dados.js`**.
Os cartões de serviço, os horários, as opções do formulário e os links de WhatsApp e mapa
são montados a partir desse arquivo. Para mudar algo, altere só lá.

Único ponto repetido: o bloco JSON-LD no `<head>` do `index.html` (endereço, telefone e horários para o Google).

## Estrutura

- `index.html` — a página
- `css/style.css` — visual
- `js/dados.js` — conteúdo
- `js/main.js` — comportamento (formulário → WhatsApp, galeria, menu, mapa)
- `img/` — fotos em WebP e JPG, em dois tamanhos
- `fonts/` — Allura, Cormorant Garamond e Jost (Google Fonts, licença OFL)

## Links diretos para o agendamento

`?servico=ID#agendar` abre o formulário com o serviço já marcado. IDs: `epilacao`, `esfoliacao`,
`massagem`, `ventosaterapia`, `reflexologia`, `drenagem-corporal`, `drenagem-facial`, `aromaterapia`, `noivas`.

## Antes de ir ao ar de verdade

- Tirar `<meta name="robots" content="noindex">` do `index.html`.
- Trocar o logo em texto pelo arquivo original da cliente.
- Resolver os pontos marcados com `CONFIRMAR` no `index.html` e no `js/dados.js`.
