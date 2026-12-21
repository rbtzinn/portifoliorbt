# Portfólio — Roberto Miranda

Portfólio pessoal. React + Vite + GSAP + Remotion (Player), CSS escrito à mão com design tokens, PT/EN.

## Comandos

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # vite build + worker de SPA fallback para Cloudflare em dist/server
npm run preview  # serve o build
```

## Arquitetura

Home editorial com motion graphics feitos em Remotion: texto à esquerda e showreel ao
lado no topo; lista tipográfica de projetos com uma tela fixa que toca o clipe do projeto
em foco; abertura animada no topo de cada case.
(Versões descartadas: mesa 3D em clay, pouco intuitiva; painéis empilhando na rolagem,
"cara de IA" na opinião do dono.)

```
index.html                    meta tags, OG, fontes
vercel.json                   rewrite SPA (rotas /projetos/:slug)
src/main.jsx                  BrowserRouter + LangProvider
src/App.jsx                   rotas, header/footer, Lenis
src/i18n.jsx                  textos de interface PT/EN + idioma salvo (try/catch)
src/hooks.js                  Lenis, stagger de listas, View Transitions com título compartilhado
src/data/projects.js          conteúdo dos 6 cases (PT/EN), métricas, galeria
src/data/profile.js           links, experiência, stack
src/components/Chrome.jsx     header, footer, LangToggle, SplitWords
src/components/Icon.jsx       ícones SVG
src/components/Reel.jsx       invólucro lazy do vídeo (Remotion vem em chunk separado)
src/components/ReelPlayer.jsx Player/Thumbnail do Remotion, play só visível, botão de pausa
src/remotion/scenes.jsx       composições: Showreel, ProjectClip (hover), CaseIntro (case)
src/pages/Home.jsx            hero + showreel, lista com prévia, sobre, contato
src/pages/CaseStudy.jsx       página de case
src/styles/main.css           tokens + todos os estilos
public/assets/media/projects/ prints (.webp) e gallery/ (telas extras)
```

Para adicionar um projeto: um item em `data/projects.js` (cor em `color`, ao menos 2
métricas, `gallery` opcional). Painel, índice e case saem sozinhos.

### Motion graphics (Remotion)

- Rodam ao vivo com `@remotion/player` (nada de MP4 exportado): troca PT/EN pelo
  `inputProps`. 1920×1080, 30 fps. Cenas em `src/remotion/scenes.jsx`:
  `ProjectScene` (cor do projeto, título em tipografia cinética, resumo, número que conta,
  print subindo numa janela de navegador ou três celulares) é reaproveitada no
  `Showreel` (abertura + 6 projetos + fecho, ~24 s), no `ProjectClip` (prévia) e no `CaseIntro`.
- Páginas não importam `scenes.jsx`: passam `kind` (`showreel`/`clip`/`case`) para
  `<Reel>`, e o `ReelPlayer` resolve composição e duração. Assim o Remotion fica num
  chunk lazy (~124 KB gzip) e o texto aparece antes.
- `ReelPlayer`: toca só com 25% visível (IntersectionObserver), pausa fora; movimento
  reduzido mostra `<Thumbnail>` parado; o showreel tem botão de pausar (WCAG 2.2.2);
  `restartKey` reinicia o clipe quando o projeto em foco muda.
- Licença Remotion: gratuita para pessoa física (é o caso); `acknowledgeRemotionLicense`
  só cala o aviso do console. Se virar produto de empresa com 4+ pessoas, precisa licença.
- Lista: com mouse e ≥1100px (`(hover: hover) and (pointer: fine)`) é a lista tipográfica
  com a tela fixa (`.work-preview`, sticky) que toca o clipe do item em hover/foco.
  Tablet e celular usam cartões (`.work-cards`, 2 colunas até 700px, depois 1) com o clipe,
  tipo, resumo e "Ver o case". Não use só largura para decidir: tablet largo não tem hover.
- Hero só ocupa 88svh com o vídeo ao lado (≥1100px); abaixo disso começa logo após o header
  (o vazio enorme no tablet em retrato vinha do `min-height` com `align-content: end`).

### Movimento

Um momento autoral só, ligado ao conceito (guia da skill impeccable):

- **Motion graphics** (acima): o momento autoral do site.
- **Título compartilhado ao abrir um case** (View Transitions, `useTransitionNavigate(to, source)`
  em `hooks.js`): o título clicado (lista de projetos, "próximo projeto") recebe
  `case-title` e viaja até o h1 do case. O próximo projeto também passa uma camada só
  de cor (`.next-project__bg`) que cresce até `.case-hero__bg` (`case-surface`). O texto do topo do case vira a camada `case-content`, que sobe por
  cima da cor no fim.
  - Nomes são postos só durante a transição e limpos em `finished` (atributo `data-vt`).
    Nome fixo no h1 duplicaria com o "próximo projeto" e a transição abortaria.
  - `flushSync` no `navigate` dentro do callback: o DOM novo precisa existir na foto.
  - A camada que viaja nunca pode carregar texto: se o fundo do case fosse o próprio
    `.case-hero`, o conteúdo inteiro viria espremido no tamanho da linha.
  - Chegando por essa transição, o case não anima as palavras do título (`isMorphing()`).
  - Sem suporte a View Transitions ou com movimento reduzido: navegação direta.
- Entrada do hero e do case: palavras do título sobem (`SplitWords`), resto em fade curto.
  Tweens `from` em elementos que o CSS também controla precisam de `clearProps`,
  senão o estilo inline fica valendo depois da animação.
- Listas entram como lista (`data-stagger`, `useStagger`): atraso total limitado.
  Não há reveal genérico em seção; o conteúdo é visível sem JS.
- Hover: o elemento fica parado e um filho se move (título da lista, próximo projeto).

### Navbar em pílula (`Header` em Chrome.jsx)

- `data-mode`: `full` (topo, barra inteira), `compact` (rolou >80px: RM + Currículo),
  `open` (hover com mouse ou foco de teclado visível). Sem botão de menu (pedido do dono):
  no toque, o primeiro toque na pílula fechada abre em vez de navegar (`tapToOpen`).
- Botões magnéticos não valem dentro do header: o `overflow: hidden` cortaria o botão.
- Largura não anima para `auto`: o Header mede `--w-compact` e `--w-open` em px (PAD/GAP
  no JS precisam bater com o CSS do `.site-header`). Mudou padding ou gap? Ajuste os dois.
- ≤760px: `.header-tools` vira `display: contents`, menus e idioma descem para a 2ª linha.
  ≤360px o PT/EN sai do header; ele também fica no rodapé.

### Outras animações da home

- **Processo** ("Do dado solto à tela"): seção alta com conteúdo sticky; timeline GSAP com
  `scrub: 1` move 24 blocos (soltos, tabela, gráfico). Primeiro foi feito com Remotion +
  `seekTo` por rolagem e ficou travado: não volte para isso. Movimento reduzido: sem
  sticky, estado final, passos em lista.
- **Trajetória** (`Journey`): linha do tempo; o trilho se desenha com a rolagem e cada cargo
  acende ao passar de 62% da tela. A coluna de ferramentas saiu (a faixa já mostra a stack).
- **Faixa de ferramentas** (`StackMarquee`): só anda com a rolagem (scrub), nunca sozinha,
  então não precisa de botão de pausa. `aria-hidden`: a lista real está em "Ferramentas".
- **Texto do Sobre** (`RevealText`): palavras vão de .18 a 1 de opacidade com a rolagem.
- **Botões magnéticos** (`useMagnetic`): só com mouse e sem movimento reduzido. O `:active`
  dos botões usa `scale`, não `transform`, porque o GSAP escreve o `transform` inline.

### SplitWords

O espaço entre palavras fica **fora** do `.word` (inline-block com overflow hidden
engole espaço interno).

## Sistema de design

Tokens no `:root` de `main.css`. Não introduza valores literais de cor, tamanho
de fonte ou espaçamento.

- Cor por projeto: `--clay-mint/sky/butter/coral/lilac/pink` (`color` em projects.js → `--tone`).
- Botão sobre cor de projeto é `--ink`: amarelo some no case amarelo.
- Texto: `--ink` cheio em qualquer superfície. `--ink-soft` (.72) só sobre cream e
  paper (5.4:1 e 5.7:1). Sobre coral, lilac, pink e sky ele reprova AA: no topo dos
  cases e dentro dos vídeos todo texto vai em `--ink`.
- Sobre `--ink` (contato, footer) o texto claro vai com alpha ≥ .72.
- Foco: anel duplo (outline ink + halo paper). Em `.contact` e `footer` inverte.
- Sombras: `--shadow-1/2/3`, suaves e com deslocamento. Nada de sombra dura
  (`4px 4px 0`) nem vidro com blur no header.
- Sem rótulo pequeno acima de título (eyebrow) e sem numeração decorativa 01/02.
- Mono (`--font-mono`) só para datas. Rótulos de dados em sans 550–650.
- Ícones em `components/Icon.jsx` (SVG, traço 1.75). Não use setas unicode.
- `--label-xs` (.7rem) é piso para mono em caixa alta.

## Fontes

`index.html` carrega três famílias do Google Fonts, com escopo apertado de propósito:

- **Bricolage Grotesque** com range variável `wght@400..800`. Precisa ser range: o CSS
  usa pesos como 550 e 650, e com lista discreta mais `font-synthesis: none` o navegador
  cai no peso mais próximo e o design se perde.
- **Newsreader só no eixo itálico** (`ital,opsz,wght@1,...`). O romano nunca é usado.
- **IBM Plex Mono só 500 e 600**. São os únicos pesos no CSS.

Ao adicionar peso ou estilo no CSS, ajuste a URL — senão ele silenciosamente não carrega.

## Imagens

Prints de projeto em WebP, no máximo 1600px de largura. O OG é JPEG 1200×630 (WebP não
é confiável em todo unfurler). Antes da conversão o `public/` tinha 7.4MB; hoje tem 780KB.

## Verificação

Mudou cor, tamanho de fonte ou layout? Vale medir em vez de olhar:

- Contraste real: amostre o pixel do fundo com Playwright e compare com a cor computada.
  `backgroundColor` **não serve**: `.hero` tem fundo em gradiente e o header é translúcido.
- Ao medir, ignore texto passando sob o header fixo (`top < 104px`).
- Transições: desacelere com CDP `Animation.setPlaybackRate` (0.1) e tire prints em
  sequência; no tempo normal o headless é lento demais para pegar o meio.
- Imagens com `loading="lazy"` só aparecem no print depois de rolar até elas.
- Overflow: compare `scrollWidth` com `clientWidth` de 320px a 2560px.
- As fontes do Google podem estar bloqueadas no ambiente; para medir com a tipografia
  real, baixe os woff2 e injete via `page.route`.

## Skills

### impeccable

Instalada de [`pbakaus/impeccable`](https://github.com/pbakaus/impeccable) em
`.claude/skills/impeccable/` (`npx skills add pbakaus/impeccable --skill impeccable -a claude-code`).
Guia de design e movimento; `reference/craft-floor.md` e `reference/animate.md` foram
aplicados no redesign. O launcher `scripts/impeccable` baixa e executa um binário
externo: não foi rodado; as regras foram aplicadas lendo os guias.

### caveman

Instalada de [`JuliusBrussee/caveman`](https://github.com/JuliusBrussee/caveman) (MIT),
em `.agents/skills/caveman/` com symlink em `.claude/skills/`.

Modo de comunicação comprimido: corta ~65% dos tokens de saída falando telegráfico,
preservando exato código, caminhos, comandos e mensagens de erro. Ativa com "caveman
mode", "talk like caveman", "be brief" ou `/caveman`.
Intensidades: `lite`, `full` (padrão), `ultra`, e as variantes `wenyan-*`.
Desliga com `/caveman off` ou "normal mode".

```bash
npx skills add JuliusBrussee/caveman   # reinstalar
```

O instalador puxa o pacote inteiro (21 skills: `cavecrew`, `caveman-compress`,
`safe-refactor`, etc.). Só a `caveman` foi mantida — as outras não foram pedidas e cada
skill roda com permissão total do agente. `skills-lock.json` reflete só o que ficou.
