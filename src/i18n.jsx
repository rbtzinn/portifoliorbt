import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

// Textos de interface. O conteúdo dos projetos fica em data/projects.js.
const strings = {
  pt: {
    skip: 'Pular para o conteúdo',
    heroStatement: 'Faço sistemas que gente de verdade usa: transparência pública, compliance, escolas e varejo.',
    heroScroll: 'Role para ver os projetos',
    reelRole: 'Desenvolvedor full stack em Recife.',
    reelClose: 'Sistemas que gente de verdade usa.',
    reelLabel: 'Showreel: apresentação animada dos seis projetos',
    reelPause: 'Pausar vídeo',
    reelPlay: 'Tocar vídeo',
    workHint: 'Passe o mouse num projeto para ver a prévia',
    caseReel: 'Abertura animada do projeto',
    workTitle: 'Seis sistemas em uso.',
    openCase: 'Ver o case',
    heroTitleA: 'Roberto',
    heroTitleB: 'Miranda',
    navWork: 'Projetos',
    navAbout: 'Sobre',
    navContact: 'Contato',
    resume: 'Currículo',
    menuOpen: 'Abrir menu',
    menuClose: 'Fechar menu',
    processTitle: 'Do dado solto à tela.',
    processSteps: [
      { title: 'Dado solto.', text: 'Planilha exportada, texto livre, campo misturado na mesma célula. Quase todo projeto meu começa assim.' },
      { title: 'Organizado.', text: 'Separo os campos, limpo e cruzo as fontes até cada linha fazer sentido.' },
      { title: 'Na tela de quem usa.', text: 'Mapa, gráfico, filtro ou formulário: a interface que a pessoa precisa, sem ela ter que entender o código.' },
    ],
    langLabel: 'Idioma',
    heroRole: 'Desenvolvedor full stack em Recife.',
    heroNowLabel: 'Agora',
    heroNow: 'Gestor Técnico de Compliance (TI & IA) na Administração de Suape',
    heroOpenLabel: 'Aberto a',
    heroOpen: 'Vagas remotas de front-end e full stack',
    facts: [
      { k: 'Formação', v: 'Ciência da Computação, UNINASSAU (2025)' },
      { k: 'Base', v: 'Recife, PE · trabalho remoto' },
      { k: 'Idiomas', v: 'Português nativo · inglês intermediário' },
      { k: 'Foco', v: 'Interfaces acessíveis, dados públicos e sistemas sob medida' },
    ],
    aboutKicker: 'Sobre',
    aboutTitle: 'Escrevo código para quem não é da área.',
    aboutBody: [
      'Sou formado em Ciência da Computação e trabalho com React, TypeScript e Node.js. Quase tudo o que fiz foi para gente que nunca vai abrir o código: o cidadão que consulta um gasto público, a mãe que matricula o filho, o analista que precisa de um parecer em cinco minutos.',
      'Desde julho de 2026 sou Gestor Técnico de Compliance (TI & IA) na Administração de Suape. Antes, fiz o painel de transparência da EMPETUR. Por fora, atendo clientes com a leirbaG.',
    ],
    experienceKicker: 'Trajetória',
    stackKicker: 'Ferramentas',
    contactKicker: 'Contato',
    contactTitle: 'Tem um projeto ou uma vaga?',
    contactBody: 'Estou aberto a vagas remotas de front-end e full stack, e a projetos freelance.',
    copyEmail: 'Copiar e-mail',
    copied: 'E-mail copiado',
    backToDesk: 'Todos os projetos',
    caseClient: 'Cliente',
    caseYear: 'Ano',
    caseRole: 'Meu papel',
    caseStack: 'Stack',
    caseProblem: 'O problema',
    caseSolution: 'O que eu fiz',
    caseResults: 'Em números',
    caseDetails: 'Por dentro',
    caseKind: 'Tipo',
    caseScreens: 'Telas',
    nextProject: 'Próximo projeto',
    notFoundTitle: 'Essa página não existe.',
    notFoundBody: 'O link pode ter mudado. Os projetos estão todos na página inicial.',
    footer: 'Feito à mão em Recife com React e GSAP.',
  },
  en: {
    skip: 'Skip to content',
    heroStatement: 'I build systems real people use: public transparency, compliance, schools and retail.',
    heroScroll: 'Scroll to see the work',
    reelRole: 'Full stack developer in Recife, Brazil.',
    reelClose: 'Systems real people use.',
    reelLabel: 'Showreel: animated overview of the six projects',
    reelPause: 'Pause video',
    reelPlay: 'Play video',
    workHint: 'Hover a project to preview it',
    caseReel: 'Animated project opener',
    workTitle: 'Six systems in use.',
    openCase: 'Read the case study',
    heroTitleA: 'Roberto',
    heroTitleB: 'Miranda',
    navWork: 'Work',
    navAbout: 'About',
    navContact: 'Contact',
    resume: 'Résumé',
    menuOpen: 'Open menu',
    menuClose: 'Close menu',
    processTitle: 'From loose data to the screen.',
    processSteps: [
      { title: 'Loose data.', text: 'Exported spreadsheets, free text, several fields crammed into one cell. Most of my projects start here.' },
      { title: 'Sorted.', text: 'I split the fields, clean them and cross the sources until every row makes sense.' },
      { title: 'On the user’s screen.', text: 'A map, a chart, a filter or a form: the interface people need, without having to understand the code.' },
    ],
    langLabel: 'Language',
    heroRole: 'Full stack developer in Recife, Brazil.',
    heroNowLabel: 'Now',
    heroNow: 'Technical Compliance Manager (IT & AI) at the Port of Suape authority',
    heroOpenLabel: 'Open to',
    heroOpen: 'Remote front-end and full stack roles',
    facts: [
      { k: 'Education', v: 'BSc Computer Science, UNINASSAU (2025)' },
      { k: 'Based in', v: 'Recife, Brazil · remote work' },
      { k: 'Languages', v: 'Portuguese (native) · English (intermediate)' },
      { k: 'Focus', v: 'Accessible interfaces, public data and custom systems' },
    ],
    aboutKicker: 'About',
    aboutTitle: 'I write code for people who will never read it.',
    aboutBody: [
      'I have a degree in Computer Science and work with React, TypeScript and Node.js. Almost everything I have built is for people who will never open the code: a citizen checking public spending, a parent enrolling a kid, an analyst who needs a report in five minutes.',
      'Since July 2026 I have been Technical Compliance Manager (IT & AI) at the Port of Suape authority. Before that I built EMPETUR’s transparency dashboard. On the side, I take client work through leirbaG.',
    ],
    experienceKicker: 'Path',
    stackKicker: 'Tools',
    contactKicker: 'Contact',
    contactTitle: 'Got a project or a role?',
    contactBody: 'I am open to remote front-end and full stack roles, and to freelance projects.',
    copyEmail: 'Copy email',
    copied: 'Email copied',
    backToDesk: 'All projects',
    caseClient: 'Client',
    caseYear: 'Year',
    caseRole: 'My role',
    caseStack: 'Stack',
    caseProblem: 'The problem',
    caseSolution: 'What I built',
    caseResults: 'By the numbers',
    caseDetails: 'Under the hood',
    caseKind: 'Type',
    caseScreens: 'Screens',
    nextProject: 'Next project',
    notFoundTitle: 'This page does not exist.',
    notFoundBody: 'The link may have changed. Every project is on the home page.',
    footer: 'Handmade in Recife with React and GSAP.',
  },
}

const LangContext = createContext(null)
const STORAGE_KEY = 'rm-lang'

function initialLang() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (saved === 'pt' || saved === 'en') return saved
  } catch {
    // armazenamento indisponível: segue para o idioma do navegador
  }
  return navigator.language?.toLowerCase().startsWith('pt') ? 'pt' : 'en'
}

export function LangProvider({ children }) {
  const [lang, setLangState] = useState(initialLang)

  const setLang = useCallback((next) => {
    setLangState(next)
    try {
      window.localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // sem persistência, tudo bem
    }
  }, [])

  useEffect(() => {
    document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en'
  }, [lang])

  const value = useMemo(() => ({ lang, setLang, t: strings[lang] }), [lang, setLang])
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>
}

export const useLang = () => useContext(LangContext)
