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

Regra do site: **o que recebe atenção abre na largura, o resto cede espaço.** Vale para a
navbar, o nome do topo, as colunas de projeto, os cargos da trajetória e o "próximo projeto".
Pergunte se um elemento novo pode seguir essa regra antes de inventar outro gesto.

Versões descartadas pelo dono: mesa 3D em clay (pouco intuitiva), painéis empilhando na
rolagem ("cara de IA"), e a home bege com serifa itálica e texto à esquerda + cartão à
direita repetido em todas as seções.

```
index.html                    meta tags, OG
src/main.jsx                  fontes locais (@fontsource), BrowserRouter + LangProvider
src/App.jsx                   rotas, header/footer, Lenis, botões magnéticos
src/i18n.jsx                  textos de interface PT/EN + idioma salvo (try/catch)
src/hooks.js                  Lenis, stagger, View Transitions, magnéticos
src/data/projects.js          conteúdo dos 6 cases (PT/EN), métricas, galeria
src/data/profile.js           links, experiência
src/components/NameStage.jsx  nome gigante que abre espaço para os projetos
src/components/Chrome.jsx     header, footer, LangToggle, SplitWords
src/components/Reel*.jsx      Remotion em chunk separado (lazy)
src/remotion/scenes.jsx       Tour: passeio de câmera pela tela do sistema, sem texto
src/pages/Home.jsx            Hero, Work, Process, StackMarquee, About + Journey, Contact
src/pages/CaseStudy.jsx       página de case
src/styles/main.css           tokens + todos os estilos
```

Para adicionar um projeto: um item em `data/projects.js` (cor em `color`, ao menos 1
métrica, `gallery` opcional). Com mais de 6, revise as frações das colunas (7 + 5 = 12) no CSS.

### Nome gigante (`NameStage`)

- ROBERTO e MIRANDA têm 7 letras. As letras são posicionadas por transform; a largura vem do
  eixo `wdth` (50 a 150) da Anybody, medida uma vez por letra em 5 pontos e interpolada.
  A cada quadro uma busca binária acha a largura que faz a linha fechar na tela.
- Uma linha abre a janela do projeto enquanto a outra fecha. Mouse perto alarga a letra.
- Tela em pé ou <760px (`STACKED`, a mesma query no JS e no CSS): a janela abre entre as linhas.
- Tem botão de pausar (WCAG 2.2.2); movimento reduzido mostra duas janelas abertas e paradas.
- A medida usa um elemento com `transition: none !important`: a regra global de movimento
  reduzido liga transição de 0.01ms em tudo e a leitura voltava errada.

### Projetos (`Work`)

- Mouse e ≥1000px: seis colunas, `flex-grow` 7 na aberta e 1 nas outras. O miolo nasce na
  largura final (7/12 do container), então a coluna só o descobre, sem reflow.
- A coluna sob o mouse é calculada pela posição final (`pick`), não por `mouseenter`: com as
  colunas em movimento o hover caía na vizinha.
- Toque ou tela menor: faixas que abrem na altura com botão (`aria-expanded`), e o link do
  case dentro. Ao terminar de abrir, `ScrollTrigger.refresh()`.
- O `Tour` toca uma vez (5 s) e para; por isso não precisa de botão de pausa.

### Transição para o case

View Transitions em `useTransitionNavigate(to, source)`: o título clicado vira `case-title` e
a cor da coluna (`.work-bg`, `.next-project__bg`) vira `case-surface`, até o topo do case.
Vale nos quatro caminhos: faixa da home, janela do nome (só a cor), "próximo projeto" e a volta
em "Todos os projetos" (`source.back`: a home abre rolada na faixa do projeto, já aberta). O
botão voltar do navegador não passa por aqui e troca de página direto.
Ao testar, confira o destino do título (keyframe final dentro da tela), não só se o grupo
existe: o ScrollTrigger devolvia a rolagem antiga e o título voava para fora (por isso o
`refreshInit` em `hooks.js`).
Nomes só existem durante a transição (`data-vt`). A camada de cor nunca carrega texto.
O `font-stretch` do título de origem deve ser igual ao do `.case-title` (62%), senão a
passagem mostra duas formas sobrepostas.

### Navbar em pílula (`Header`)

- `full` no topo, `compact` rolando (RM + Currículo), `open` no hover ou foco. Sem botão de
  menu (pedido do dono): no toque, o primeiro toque na pílula abre.
- `--w-compact` e `--w-open` são medidos no JS com PAD/GAP: mudou no CSS, mude lá.

### Rolagem

- `Process`: 24 blocos em fração do palco, timeline GSAP com `scrub: 1`. Não volte a tocar
  Remotion por `seekTo` na rolagem: ficou travado. A moldura em `layoutFor` precisa bater
  com `.process-window`.
- `Journey`: trilho que enche, braço que sai até o cargo, título que alarga.
- `StackMarquee` só anda com a rolagem. `RevealText` acende as palavras.
- Movimento reduzido: tudo parado, completo e legível.

### SplitWords

O espaço entre palavras fica **fora** do `.word` (inline-block com overflow hidden
engole espaço interno).

## Sistema de design

Tokens no `:root` de `main.css`.

- Cores chapadas por seção: topo `--sun`, processo `--blue`, contato coral, resto branco.
  Uma cor por projeto (`tone--*` define `--tone`). Texto sobre cor é sempre `--ink`;
  sobre `--blue` e `--ink` é branco. `--ink-soft` só sobre branco e `--mist`.
- Sem sombra em conteúdo (só a navbar flutua), sem cartão arredondado, sem bege, sem serifa.
- Sem rótulo pequeno acima de título, sem numeração decorativa, sem caixa alta em rótulo.
- **Anybody** (`--font-display`): só títulos e números, peso 800, sempre com `font-stretch`.
  **Instrument Sans** (`--font-text`): o resto. As duas são locais; nada de Google Fonts.

## Imagens

Prints de projeto em WebP, no máximo 1600px de largura. O OG é JPEG 1200×630 (WebP não
é confiável em todo unfurler). Antes da conversão o `public/` tinha 7.4MB; hoje tem 780KB.

## Verificação

Mudou cor, tamanho de fonte ou layout? Vale medir em vez de olhar:

- Contraste real: amostre o pixel do fundo com Playwright e compare com a cor computada.
- Ao medir, ignore texto passando sob o header fixo (`top < 104px`).
- Transições: desacelere com CDP `Animation.setPlaybackRate` (0.1) e tire prints em
  sequência; no tempo normal o headless é lento demais para pegar o meio.
- Imagens com `loading="lazy"` só aparecem no print depois de rolar até elas.
- Overflow: compare `scrollWidth` com `clientWidth` de 320px a 2560px.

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
