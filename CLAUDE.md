# Portfólio — Roberto Miranda

Portfólio pessoal. React + Vite + React Three Fiber, CSS escrito à mão com design tokens, PT/EN.

## Comandos

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # vite build + worker de SPA fallback para Cloudflare em dist/server
npm run preview  # serve o build
```

## Arquitetura

Conceito: **mesa de trabalho em clay 3D**. Cada projeto é um objeto na mesa
(pasta + lupa, monitor, caderno, chave, bicicleta, leitor RFID) e abre uma página de case.

```
index.html                    meta tags, OG, fontes
vercel.json                   rewrite SPA (rotas /projetos/:slug)
src/main.jsx                  BrowserRouter + LangProvider
src/App.jsx                   rotas, header/footer, Lenis
src/i18n.jsx                  textos de interface PT/EN + idioma salvo (try/catch)
src/hooks.js                  Lenis, reveal GSAP, View Transitions, WebGL check
src/data/projects.js          conteúdo dos 6 cases (PT/EN), métricas, galeria
src/data/profile.js           links, experiência, stack
src/components/Desk.jsx       cena R3F da home: mesa, objetos, hover/clique (lazy)
src/components/ObjectViewer.jsx  objeto girando no topo do case (lazy)
src/components/Chrome.jsx     header, footer, LangToggle, SplitWords
src/pages/Home.jsx            hero com a mesa, números, lista, sobre, contato
src/pages/CaseStudy.jsx       página de case
src/styles/main.css           tokens + todos os estilos
public/assets/media/projects/ prints (.webp) e gallery/ (telas extras)
```

Para adicionar um projeto: um item em `data/projects.js` com `object` igual a uma
chave de `MODELS` em `Desk.jsx`, uma posição em `SPOTS` e a caixa de clique `hit`.

### Mesa 3D

- Objetos são primitivas do three/drei (RoundedBox, torus, cylinder). Nada de
  modelo ou fonte externa: telas e etiquetas são `CanvasTexture`.
- **Hover/clique ficam numa caixa invisível fixa (`hit`)**, não no objeto. O objeto
  sobe no hover; se o evento estivesse nele, ele fugia do cursor e o clique caía no vazio.
- Câmera calcula a distância pelo aspecto do canvas (`Rig`). Não anime `scale` no
  container do canvas: o R3F mede com `getBoundingClientRect` e fica com o tamanho errado.
- Mobile/touch: sem sombras dinâmicas, `ContactShadows` com `frames=1`, giro só
  horizontal com `touch-action: pan-y` para a rolagem da página continuar.
- `prefers-reduced-motion`: sem flutuação, sem parallax, sem Lenis.
- Sem WebGL: a lista "Na mesa" continua dando acesso a todos os cases.
- Acessibilidade: os chips "Na mesa" são links reais; foco/hover neles destaca o objeto.

### Movimento

Um momento autoral só, ligado ao conceito (guia da skill impeccable):

- **Hero preso na rolagem (desktop):** `.hero-wrap--scrolled` tem 230vh e o hero é
  sticky. `Home.jsx` calcula o progresso `p` (0 a 1), passa por ref para o `Rig` do
  `Desk.jsx` (câmera vai da vista em ângulo à vista de cima, com smoothstep e damp) e
  por `--p` para o CSS (nome sobe e desfoca, rodapé some). Acima de .35 a classe
  `is-scrolled` corta o clique no texto transparente. Em touch, sem WebGL ou com
  movimento reduzido o hero volta ao normal.
- **Título compartilhado ao abrir um case** (View Transitions, `useTransitionNavigate(to, source)`
  em `hooks.js`): o título clicado (linha da lista, chip "Na mesa", etiqueta do objeto 3D,
  "próximo projeto") recebe `case-title` e viaja até o h1 do case. Linha e próximo projeto
  também passam uma camada só de cor (`.work-row__bg`, `.next-project__bg`) que cresce até
  `.case-hero__bg` (`case-surface`). O texto e o objeto do topo do case viram camadas
  `case-content`/`case-object` que sobem por cima da cor no fim.
  - Nomes são postos só durante a transição e limpos em `finished` (atributo `data-vt`).
    Nome fixo no h1 duplicaria com o "próximo projeto" e a transição abortaria.
  - `flushSync` no `navigate` dentro do callback: o DOM novo precisa existir na foto.
  - A camada que viaja nunca pode carregar texto: se o fundo do case fosse o próprio
    `.case-hero`, o conteúdo inteiro viria espremido no tamanho da linha.
  - Chegando por essa transição, o case não anima as palavras do título (`isMorphing()`).
  - Sem suporte a View Transitions ou com movimento reduzido: navegação direta.
- Entrada do hero e do case: palavras do título sobem (`SplitWords`), resto em fade curto.
  Tweens `from` em elementos que o CSS também controla precisam de `clearProps`,
  senão a opacidade inline vence a variável `--p`.
- Listas entram como lista (`data-stagger`, `useStagger`): atraso total limitado.
  Não há reveal genérico em seção; o conteúdo é visível sem JS.
- Hover: o elemento fica parado e um filho se move (linha de projeto, próximo projeto).

### SplitWords

O espaço entre palavras fica **fora** do `.word` (inline-block com overflow hidden
engole espaço interno).

## Sistema de design

Tokens no `:root` de `main.css`. Não introduza valores literais de cor, tamanho
de fonte ou espaçamento.

- Paleta clay: `--clay-mint/sky/butter/coral/lilac/pink/desk` (espelhada em `CLAY` no Desk.jsx).
- Texto: `--ink` cheio em qualquer superfície. `--ink-soft` (.72) só sobre cream e
  paper (5.4:1 e 5.7:1). Sobre coral, lilac, pink e sky ele reprova AA, por isso o
  hover colorido das linhas de projeto troca o texto secundário para `--ink`.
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
- WebGL no Playwright headless: `--use-angle=swiftshader --enable-unsafe-swiftshader`.
  Imagens com `loading="lazy"` só aparecem no print depois de rolar até elas.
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
