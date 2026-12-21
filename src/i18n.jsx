import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

// Textos de interface. O conteúdo dos projetos fica em data/projects.js.
const strings = {
  pt: {
    skip: 'Pular para o conteúdo',
    navWork: 'Projetos',
    navAbout: 'Sobre',
    navContact: 'Contato',
    resume: 'Currículo',
    langLabel: 'Idioma',
    heroRole: 'Desenvolvedor full stack em Recife.',
    heroTitleA: 'Roberto',
    heroTitleB: 'Miranda',
    heroLead: 'Tudo nesta mesa é um projeto que está no ar. Escolha um objeto para abrir o case.',
    heroHintDesktop: 'Clique num objeto ou role para ver a mesa de cima',
    heroNowLabel: 'Agora',
    heroNow: 'Gestor Técnico de Compliance (TI & IA) na Administração de Suape',
    heroOpenLabel: 'Aberto a',
    heroOpen: 'Vagas remotas de front-end e full stack',
    stats: [
      { value: 6, suffix: '', label: 'projetos em uso' },
      { value: 15, suffix: '', label: 'fontes públicas no Diligência 360' },
      { value: 185, suffix: '', label: 'municípios no painel da EMPETUR' },
      { value: 300, suffix: '+', label: 'inscritos no Rolê de Bike' },
    ],
    facts: [
      { k: 'Formação', v: 'Ciência da Computação, UNINASSAU (2025)' },
      { k: 'Base', v: 'Recife, PE · trabalho remoto' },
      { k: 'Idiomas', v: 'Português nativo · inglês intermediário' },
      { k: 'Foco', v: 'Interfaces acessíveis, dados públicos e sistemas sob medida' },
    ],
    caseDrag: 'Arraste para girar o objeto',
    heroHintTouch: 'Arraste para girar · toque num objeto',
    deskLabel: 'Mesa 3D com seis objetos, um para cada projeto',
    onTheDesk: 'Na mesa',
    loadingDesk: 'Arrumando a mesa…',
    workKicker: 'Projetos',
    workTitle: 'Seis objetos, seis sistemas em uso.',
    openCase: 'Abrir case',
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
    backToDesk: 'Voltar para a mesa',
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
    notFoundTitle: 'Esse objeto não está na mesa.',
    notFoundBody: 'A página que você procurou não existe.',
    footer: 'Feito à mão em Recife com React, Three.js e GSAP.',
    noWebgl: 'Seu navegador não mostra 3D, então aqui está a mesa em lista.',
  },
  en: {
    skip: 'Skip to content',
    navWork: 'Work',
    navAbout: 'About',
    navContact: 'Contact',
    resume: 'Résumé',
    langLabel: 'Language',
    heroRole: 'Full stack developer in Recife, Brazil.',
    heroTitleA: 'Roberto',
    heroTitleB: 'Miranda',
    heroLead: 'Everything on this desk is a project that is live. Pick an object to open its case study.',
    heroHintDesktop: 'Click an object, or scroll to see the desk from above',
    heroNowLabel: 'Now',
    heroNow: 'Technical Compliance Manager (IT & AI) at the Port of Suape authority',
    heroOpenLabel: 'Open to',
    heroOpen: 'Remote front-end and full stack roles',
    stats: [
      { value: 6, suffix: '', label: 'projects in use' },
      { value: 15, suffix: '', label: 'public sources in Diligência 360' },
      { value: 185, suffix: '', label: 'municipalities on the EMPETUR map' },
      { value: 300, suffix: '+', label: 'sign-ups on Rolê de Bike' },
    ],
    facts: [
      { k: 'Education', v: 'BSc Computer Science, UNINASSAU (2025)' },
      { k: 'Based in', v: 'Recife, Brazil · remote work' },
      { k: 'Languages', v: 'Portuguese (native) · English (intermediate)' },
      { k: 'Focus', v: 'Accessible interfaces, public data and custom systems' },
    ],
    caseDrag: 'Drag to rotate the object',
    heroHintTouch: 'Drag to rotate · tap an object',
    deskLabel: '3D desk with six objects, one per project',
    onTheDesk: 'On the desk',
    loadingDesk: 'Setting up the desk…',
    workKicker: 'Work',
    workTitle: 'Six objects, six systems in use.',
    openCase: 'Open case study',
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
    backToDesk: 'Back to the desk',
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
    notFoundTitle: 'That object is not on the desk.',
    notFoundBody: 'The page you were looking for does not exist.',
    footer: 'Handmade in Recife with React, Three.js and GSAP.',
    noWebgl: 'Your browser can’t show 3D, so here is the desk as a list.',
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
