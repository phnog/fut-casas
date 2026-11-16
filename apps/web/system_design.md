# Sistema de Design – App de Peladas

Nov 12, 2026 · @Pedro

## Princípios

O app tem cara de estádio à noite: gramado listrado ao fundo, cartões claros por cima e dourado só onde há destaque. Quatro regras mantêm isso em toda tela nova:

1. **O gramado é o chão.** O fundo da página é sempre o verde listrado. O cabeçalho não ganha painel, borda nem fundo próprio: título e botão ficam direto sobre o gramado.
2. **Cartões claros, texto escuro.** Todo conteúdo fica em cartões creme sobre o gramado, para ler bem ao ar livre, no celular.
3. **Dourado é destaque.** A cor de ênfase marca a ação principal, o filtro ativo e o MVP. Nunca é decoração.
4. **Mobile primeiro.** Cada tela nasce em 390 px de largura. Em telas maiores o conteúdo continua numa coluna centralizada de até 720 px.

## Cores

A paleta tem três famílias: verdes do gramado, neutros dos cartões e um dourado de destaque. Use sempre o token, nunca o hex solto.

| Token | Hex | Onde usar |
| --- | --- | --- |
| `grass-900` | #0E3B24 | Fundo da página, bloco de data, avatar do MVP, pílula de gols, bolinha de jogador presente |
| `grass-700` | #0B4D2B | Ícones sobre cartão claro |
| `grass-100` | #CFE5D6 | Subtítulo, título de seção e rótulos sobre o gramado ou sobre `grass-900` |
| `paper` | #FBFAF4 | Fundo de cartões e tiles |
| `ink` | #0F1F17 | Texto principal sobre `paper` |
| `ink-muted` | #4A5A52 | Texto secundário e rótulos sobre `paper` |
| `dot-off` | #D3DBD5 | Bolinha de vaga não preenchida |
| `gold` | #F5C84B | Destaque: ação principal, filtro ativo, bola do cabeçalho, borda do bloco de data e do tile |
| `on-gold` | #1A1A10 | Texto e ícone sobre `gold` |
| `mvp-bg` | #FFF4D6 | Faixa do MVP |
| `mvp-line` | #E3C77A | Linha tracejada acima da faixa do MVP |
| `mvp-label` | #6B4A00 | Rótulo "MVP do dia" |
| `white` | #FFFFFF | Título da página, texto sobre `grass-900` |

Sobre o gramado, bordas e divisores usam branco translúcido: divisor de seção `rgba(255,255,255,0.22)`, chip de filtro inativo com fundo `rgba(255,255,255,0.08)` e borda `rgba(255,255,255,0.45)`.

Contrastes calculados (mínimo de 4,5:1 para texto):

| Texto | Fundo | Contraste |
| --- | --- | --- |
| `ink` | `paper` | 16,3:1 |
| `ink-muted` | `paper` | 7,0:1 |
| `white` | `grass-900` | 12,6:1 |
| `grass-100` | `grass-900` | 9,5:1 |
| `gold` | `grass-900` | 7,9:1 |
| `on-gold` | `gold` | 11,0:1 |
| `mvp-label` | `mvp-bg` | 7,4:1 |

O dourado é o único token pensado para troca de tema. O protótipo oferece como alternativas #7AE0A5, #8CC8FF e #FF9B71, sempre com `on-gold` por cima.

Se trocar o dourado, confira o contraste de `on-gold` sobre a nova cor antes de publicar.

## Tipografia

Duas famílias, ambas do Google Fonts: **Space Grotesk** (700) para títulos e números em destaque, e **Inter** (400 a 700) para todo o resto. Fallback: `system-ui, sans-serif`. Tamanhos em px, com altura de linha ao lado.

| Papel | Família | Tamanho / linha | Peso | Cor |
| --- | --- | --- | --- | --- |
| Título da página | Space Grotesk | 32 / 1,1 (tracking -0,5) | 700 | `white` |
| Número do tile e dia da data | Space Grotesk | 28 / 1,1 | 700 | `ink` e `white` |
| Texto de destaque do tile (nome da arena) | Space Grotesk | 18 / 1,2 | 700 | `ink` |
| Iniciais do avatar | Space Grotesk | 14 | 700 | `gold` |
| Local no cartão | Inter | 17 / 1,3 | 700 | `ink` |
| Nome do MVP | Inter | 16 | 700 | `on-gold` |
| Botão | Inter | 15 | 700 | `on-gold` |
| Chip de filtro | Inter | 14 | 600 | `white` ou `on-gold` |
| Subtítulo | Inter | 14 | 400 | `grass-100` |
| Detalhe do cartão (jogadores) | Inter | 14 | 400 | `ink-muted` |
| Pílula de gols | Inter | 13 | 600 | `white` |
| Título de seção e contador | Inter | 13 | 700 e 400 | `grass-100` |
| Rótulo de tile | Inter | 12 / 1,3 | 400 | `ink-muted` |
| Dia da semana e mês (bloco de data) | Inter | 11 | 700 | `grass-100` |
| Rótulo "MVP do dia" | Inter | 11 | 700 | `mvp-label` |

Título de seção, dia da semana, mês e o rótulo "MVP do dia" ficam em **caixa alta** com tracking de 1px. Os demais textos usam caixa normal. Nunca vá abaixo de 11 px.

## Espaçamento, raios e sombras

Todos os valores abaixo vêm da tela de peladas. Telas novas reutilizam esses números em vez de criar valores intermediários.

| Uso | Valor |
| --- | --- |
| Margem lateral da página | 16 px |
| Respiro no topo e na base da página | 16 px e 56 px |
| Largura máxima da coluna | 720 px, centralizada |
| Espaço entre blocos principais (cabeçalho, resumo, filtros, lista) | 20 px |
| Espaço entre grupos da lista (ex.: meses) | 26 px |
| Espaço entre o título de um grupo e seus cartões | 12 px |
| Espaço entre tiles | 10 px |
| Espaço entre chips de filtro | 8 px |
| Padding do cartão | 14 px |
| Padding da faixa do MVP | 12 px vertical, 14 px horizontal |
| Padding do tile | 12 px |

| Elemento | Raio |
| --- | --- |
| Cartão | 18 px |
| Tile de métrica | 16 px |
| Bloco de data | 14 px |
| Botão | 12 px |
| Chip de filtro e pílula | 999 px (totalmente arredondado) |
| Avatar | 50% |

Sombra: só os cartões da lista têm, `0 6px 18px rgba(0,0,0,0.28)`. Tiles, botões e chips não têm sombra.

Grades: o resumo é uma grade de 3 colunas iguais (`repeat(3, minmax(0, 1fr))`) mesmo no celular. A lista é uma coluna única de cartões em qualquer largura.

## Fundo e superfícies

O fundo é a assinatura do app: um gramado com listras verticais de 48 px, aplicado uma única vez, na raiz de cada tela.

```css
.tela {
  min-height: 100vh;
  background-color: #0E3B24; /* grass-900 */
  background-image: repeating-linear-gradient(
    90deg,
    rgba(255,255,255,0) 0, rgba(255,255,255,0) 48px,
    rgba(255,255,255,0.045) 48px, rgba(255,255,255,0.045) 96px
  );
}
```

Regras de uso:

- **Dois níveis de superfície, nada mais:** o gramado (fundo) e o cartão `paper` por cima. Dentro do cartão, a faixa do MVP é a única subsuperfície.
- **Não repita o padrão listrado em blocos internos.** Um painel verde-escuro com listras sobre o gramado listrado foi testado no cabeçalho e descartado: troca de cor sem necessidade e parece amador.
- **Cabeçalhos de tela ficam sem painel.** Título, ícone e ação principal ficam direto sobre o gramado.
- **Conteúdo sempre em cartão.** Texto longo ou denso não fica solto sobre as listras; só títulos, rótulos de seção e chips de filtro ficam direto sobre o fundo.
- **Em telas que rolam,** as listras rolam junto com a página. Não use `background-attachment: fixed`, que pesa em celulares.

## Componentes

Seis componentes formam a tela de peladas. Telas novas devem montar a interface com eles antes de criar qualquer coisa nova.

### Cabeçalho de tela

- Sem painel, borda ou fundo: direto sobre o gramado.
- Ícone redondo de 52 px em `gold`, com ícone `on-gold` dentro, ao lado do título (`white`, 32 px) e do subtítulo (`grass-100`, 14 px).
- Ação principal à direita. Em tela estreita ela desce para a linha de baixo (`flex-wrap`, espaço de 14 px).

### Botão primário

- Altura mínima de 48 px, padding horizontal de 18 px, raio de 12 px.
- Fundo `gold`, texto `on-gold`, Inter 15 px peso 700.
- Ícone de traço de 18 px à esquerda, espaço de 8 px até o texto. Um único botão primário por tela.

### Chip de filtro

- Altura mínima de 44 px, padding horizontal de 16 px, formato de pílula, Inter 14 px peso 600.
- Ativo: fundo e borda `gold`, texto `on-gold`. Inativo: fundo `rgba(255,255,255,0.08)`, borda `rgba(255,255,255,0.45)`, texto `white`.
- Os chips ficam numa linha com rolagem horizontal e não encolhem. Cada chip é um `<button>` com `aria-pressed`.

### Tile de métrica

- Fundo `paper`, raio 16 px, padding 12 px, espaço interno de 8 px.
- De cima para baixo: ícone de traço de 22 px em `grass-700`, valor em Space Grotesk (28 px; 18 px se for texto, como o nome de uma arena) e rótulo de 12 px em `ink-muted`.
- Borda inferior de 4 px em `gold`. Três tiles por linha, inclusive no celular; rótulo longo quebra em duas linhas.

### Título de grupo

- Em linha: título em caixa alta (`grass-100`, 13 px, peso 700), linha de 1 px `rgba(255,255,255,0.22)` ocupando o espaço livre e contador à direita ("3 peladas").

### Cartão de pelada

O cartão tem duas partes: informações da pelada em cima e a faixa do MVP embaixo.

- **Parte de cima:** bloco de data à esquerda, com 62 px de largura, fundo `grass-900`, borda superior de 4 px em `gold`, dia da semana e mês em `grass-100` e dia em Space Grotesk 28 px. À direita, o local (ícone de pino + nome, Inter 17 px peso 700) e, abaixo, o número de jogadores (ícone + texto) com uma fileira de 16 bolinhas de 9 px, uma por vaga: `grass-900` se preenchida, `dot-off` se vazia.
- **Faixa do MVP:** fundo `mvp-bg`, linha tracejada de 2 px em `mvp-line` no topo. À esquerda, avatar de 38 px em `grass-900` com as iniciais em `gold` e um anel de 3 px em `gold`, seguido do rótulo "MVP do dia" e do nome. À direita, a pílula de gols em `grass-900`, com bola `gold` e texto `white`. Em tela estreita a pílula desce para a linha de baixo.

## Ícones, acessibilidade e responsividade

### Ícones

- SVG inline de traço, em grade de 24, com `stroke-width` 2 (2,6 no "+" do botão), pontas e junções arredondadas e sem preenchimento.
- Tamanhos: 16 px dentro de pílulas, 18 px ao lado de texto, 22 px nos tiles e 30 px na bola do cabeçalho.
- A cor vem do token (`currentColor` quando herda do texto). Nunca use emoji como ícone.

### Acessibilidade

- Texto com contraste mínimo de 4,5:1, conferido na tabela de cores.
- Alvo de toque de no mínimo 44 px de altura (botão 48 px, chip 44 px).
- Tudo que é clicável é `<button>` ou `<a href>` de verdade, com foco visível. Nunca `onClick` em `<div>` ou `<span>`.
- Ícone decorativo leva `aria-hidden="true"`. Botão só com ícone leva `aria-label`.
- A cor não é o único sinal: as bolinhas de jogadores sempre vêm acompanhadas do número escrito, e o filtro ativo também expõe `aria-pressed`.
- `lang="pt-BR"` na raiz da página.

### Responsividade

- Largura de projeto: 390 px. Acima disso, coluna centralizada de até 720 px.
- A página nunca rola na horizontal. Só a linha de chips rola, dentro do seu próprio contêiner.
- Elementos que não cabem quebram de linha (cabeçalho, faixa do MVP). Filhos flex que contêm texto levam `min-width: 0` e `overflow-wrap: anywhere` para nomes longos não estourarem o cartão.
- Alturas se ajustam ao conteúdo; use `min-height`, não altura fixa.

## Faça, não faça e tokens

| Faça | Não faça |
| --- | --- |
| Usar o gramado listrado como fundo de toda tela | Criar fundo de outra cor ou outro padrão em uma tela nova |
| Deixar o cabeçalho direto sobre o gramado | Colocar o cabeçalho num painel com listras ou cor diferente |
| Colocar conteúdo em cartões `paper` | Escrever parágrafos soltos sobre as listras |
| Reservar o dourado para a ação principal, o filtro ativo e o MVP | Usar dourado como enfeite ou em vários elementos concorrentes |
| Usar os tokens e os valores de espaçamento deste documento | Inventar um verde, um raio ou um espaçamento novo |
| Manter um único botão primário por tela | Ter dois botões dourados lado a lado |
| Usar ícones de traço no mesmo estilo | Misturar emoji ou ícones preenchidos |

Tokens prontos para copiar:

```css
:root {
  /* cores */
  --grass-900: #0E3B24;
  --grass-700: #0B4D2B;
  --grass-100: #CFE5D6;
  --paper: #FBFAF4;
  --ink: #0F1F17;
  --ink-muted: #4A5A52;
  --dot-off: #D3DBD5;
  --gold: #F5C84B;
  --on-gold: #1A1A10;
  --mvp-bg: #FFF4D6;
  --mvp-line: #E3C77A;
  --mvp-label: #6B4A00;
  --white: #FFFFFF;
  --line-on-grass: rgba(255,255,255,0.22);
  --chip-bg: rgba(255,255,255,0.08);
  --chip-border: rgba(255,255,255,0.45);

  /* tipografia */
  --font-display: 'Space Grotesk', system-ui, sans-serif;
  --font-body: 'Inter', system-ui, sans-serif;

  /* raios */
  --radius-card: 18px;
  --radius-tile: 16px;
  --radius-date: 14px;
  --radius-button: 12px;
  --radius-pill: 999px;

  /* sombra */
  --shadow-card: 0 6px 18px rgba(0,0,0,0.28);

  /* layout */
  --page-gutter: 16px;
  --column-max: 720px;
  --touch-min: 44px;
}
```

Sempre que um valor novo for necessário, adicione-o aqui primeiro e depois use o token na tela.
