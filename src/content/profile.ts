export type Contact =
  | {
      readonly id: "github" | "email";
      readonly label: string;
      readonly value: string;
      readonly href: string;
    }
  | {
      readonly id: "whatsapp";
      readonly label: string;
      readonly href: `https://wa.me/${string}`;
      readonly value?: never;
    };

export type StackCategory = {
  readonly name: string;
  readonly items: readonly string[];
};

export type SectionHeadingContent = {
  readonly label: string;
  readonly labelTone: "muted" | "orange";
  readonly lines: readonly [string, string];
};

export type BuildAgentRole = "layout" | "text" | "cards" | "image" | "palette" | "review";

export type BuildAgentDefinition = {
  readonly role: BuildAgentRole;
  readonly label: string;
  readonly desktop: number;
  readonly mobile: number;
};

export type ImageRegion = {
  readonly label: string;
  /** x, y, largura e altura em percentagem do ficheiro original. */
  readonly rect: readonly [number, number, number, number];
};

export type ImageAsset = {
  readonly src: `/projects/${string}.jpeg`;
  readonly width: number;
  readonly height: number;
  readonly regions: readonly ImageRegion[];
};

export type ProjectImage = ImageAsset & {
  readonly alt: string;
  readonly mobile?: ImageAsset;
};

export type ProductProject = {
  readonly kind: "product";
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly role: string | null;
  readonly technologies: readonly string[] | null;
  readonly tags: readonly string[];
  readonly highlight: string;
  readonly featured: boolean;
  readonly image: ProjectImage;
  readonly repositoryUrl: string | null;
  readonly liveUrl: string | null;
};

export type SecurityProject = {
  readonly kind: "security";
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly role: string;
  readonly tags: readonly string[];
  readonly image: ProjectImage;
};

export type Project = ProductProject | SecurityProject;

export type NavigationItem = {
  readonly id: "projetos" | "sobre" | "formacao" | "servicos" | "percurso" | "contacto";
  readonly label: string;
};

export type HeroDescriptionPart = {
  readonly text: string;
  readonly tone: "body" | "name" | "education";
};

export type HeroContent = {
  readonly build: {
    readonly skip: string;
    readonly labels: {
      readonly photo: string;
      readonly word: string;
      readonly eyebrow: string;
      readonly title: string;
      readonly description: string;
      readonly projects: string;
    };
  };
  readonly decorativeWord: "PORTFÓLIO";
  readonly label: string;
  readonly title: string;
  readonly description: string;
  readonly descriptionParts: readonly HeroDescriptionPart[];
  readonly projectsAction: string;
  readonly whatsappAction: string;
  readonly photo: {
    readonly src: `/${string}`;
    readonly alt: string;
    readonly initials: string;
    readonly fallbackLabel: string;
  };
};

export type Profile = {
  readonly seo: { readonly siteUrl: string | null; readonly initials: string };
  readonly intro: {
    readonly label: string;
    readonly skip: string;
    readonly firstName: string;
    readonly lastName: string;
  };
  readonly buildControls: {
    readonly title: string;
    readonly agents: string;
    readonly layers: string;
    readonly roles: readonly BuildAgentDefinition[];
    readonly skipSection: string;
    readonly skipAll: string;
    readonly replay: string;
  };
  readonly locale: "pt-MZ";
  readonly name: string;
  readonly location: string;
  readonly education: string;
  readonly title: string;
  readonly hero: HeroContent;
  readonly about: {
    readonly heading: SectionHeadingContent;
    readonly description: string;
    readonly highlights: readonly { readonly title: string; readonly description: string }[];
  };
  readonly educationSection: {
    readonly heading: SectionHeadingContent;
    readonly degree: {
      readonly name: string;
      readonly period: string;
      readonly status: string;
    };
    readonly certificationsHeading: string;
    readonly specialtiesHeading: string;
    readonly specialties: readonly string[];
  };
  readonly servicesSection: {
    readonly heading: SectionHeadingContent;
    readonly servicesHeading: string;
    readonly services: readonly string[];
    readonly toolsHeading: string;
    readonly skillGroups: readonly StackCategory[];
  };
  readonly contacts: readonly Contact[];
  readonly contactSection: {
    readonly heading: SectionHeadingContent;
    readonly copyEmail: string;
    readonly emailCopied: string;
    readonly copySuccess: string;
    readonly copyFailure: string;
    readonly emailFallback: string;
    readonly form: {
      readonly nameLabel: string;
      readonly messageLabel: string;
      readonly submit: string;
      readonly hint: string;
      readonly nameRequired: string;
      readonly messageRequired: string;
      readonly nameTooLong: string;
      readonly messageTooLong: string;
      readonly nameLimit: number;
      readonly messageLimit: number;
    };
  };
  readonly footer: {
    readonly location: string;
    readonly motto: { readonly text: string; readonly lang: "en" };
  };
  readonly stack: readonly StackCategory[];
  readonly certificationsAndTraining: readonly string[];
  readonly journey: {
    readonly heading: SectionHeadingContent;
    readonly steps: readonly [string, string, string, string];
  };
  readonly projects: readonly Project[];
  readonly projectsSection: {
    readonly heading: SectionHeadingContent;
    readonly labels: {
      readonly context: string;
      readonly role: string;
      readonly tags: string;
      readonly highlight: string;
      readonly featured: string;
      readonly repository: string;
      readonly demo: string;
      readonly visualConcept: string;
      readonly webFormat: string;
      readonly mobileFormat: string;
    };
  };
  readonly navigation: readonly NavigationItem[];
  readonly ui: {
    readonly brandMark: string;
    readonly logoLabel: string;
    readonly contactsHeading: string;
    readonly navigationLabel: string;
    readonly menuLabel: string;
    readonly openMenu: string;
    readonly closeMenu: string;
    readonly skipToContent: string;
    readonly backToTop: string;
  };
};

// Única fonte de conteúdo e metadados do site.
// TODO: acrescentar métricas, datas, clientes e resultados apenas se fornecidos.
// Os campos em falta usam null e nunca devem ser apresentados no site.
// Fundo preto, texto branco/cinza e acento principal vermelho.
// Laranja pontual apenas em palavras de algumas etiquetas de secção.
// Azul apenas nos tokens --wireframe-*, durante a construção de cada secção.
// hero.decorativeWord é decorativo (aria-hidden), atrás da foto centrada.
// Uma só apresentação: o texto dos metadados deriva dos mesmos segmentos do Hero.
const heroDescription: readonly HeroDescriptionPart[] = [
  { text: "Sou o ", tone: "body" },
  { text: "Abdull Camall", tone: "name" },
  { text: ", com formação em curso em ", tone: "body" },
  { text: "Engenharia Informática e de Telecomunicações", tone: "education" },
  { text: ". Levo produtos web e mobile do design ao deploy, e testo a segurança das minhas aplicações.", tone: "body" },
];

// Manter h1 e apresentação legíveis a 360 px, sem sobrepor a foto.
// WhatsApp só como botão: o número não tem campo de texto; existe apenas no URL.
// O projeto de saúde é OneHealth. Ahifambi: contexto autorizado e papel,
// sem vulnerabilidades, resultados, endpoints ou capturas.
function siteUrl(): string | null {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  const candidate = configured || (process.env.NODE_ENV === "development" ? "http://localhost:3000" : vercel ? `https://${vercel}` : null);
  if (!candidate) return null;
  try {
    const url = new URL(candidate);
    return ["http:", "https:"].includes(url.protocol) ? url.origin : null;
  } catch {
    return null;
  }
}

const stack = [
  { name: "Web/Mobile", items: ["Next.js", "React", "React Native", "Tailwind"] },
  {
    name: "Backend",
    items: ["Node.js (Express, Fastify)", "Python", "Django REST", "PHP"],
  },
  { name: "Dados", items: ["MySQL", "PostgreSQL", "MongoDB"] },
  {
    name: "DevOps",
    items: ["Docker", "CI/CD", "Azure", "VPS", "Vercel", "Netlify", "Railway"],
  },
  { name: "Segurança", items: ["Pentest de aplicações"] },
] as const satisfies readonly StackCategory[];

// Regiões medidas sobre os cinco conceitos visuais fornecidos (percentagens).
const imageRegions = {
  "web": [
    {
      "label": "Fundo",
      "rect": [
        0,
        0,
        100,
        8
      ]
    },
    {
      "label": "Marca",
      "rect": [
        28,
        8,
        44,
        14
      ]
    },
    {
      "label": "Apresentação",
      "rect": [
        20,
        22,
        61,
        13
      ]
    },
    {
      "label": "Sensores",
      "rect": [
        14,
        37,
        23,
        22
      ]
    },
    {
      "label": "Telemedicina",
      "rect": [
        25,
        51,
        23,
        26
      ]
    },
    {
      "label": "Fármacos",
      "rect": [
        10,
        64,
        23,
        25
      ]
    },
    {
      "label": "Aplicação",
      "rect": [
        51,
        36,
        27,
        55
      ]
    },
    {
      "label": "Mapa",
      "rect": [
        37,
        39,
        18,
        55
      ]
    },
    {
      "label": "Gráfico",
      "rect": [
        72,
        51,
        28,
        28
      ]
    }
  ],
  "mobile": [
    {
      "label": "Fundo",
      "rect": [
        0,
        0,
        100,
        8
      ]
    },
    {
      "label": "Marca",
      "rect": [
        17,
        10,
        65,
        7
      ]
    },
    {
      "label": "Apresentação",
      "rect": [
        8,
        17,
        84,
        7
      ]
    },
    {
      "label": "Aplicação",
      "rect": [
        26,
        31,
        52,
        51
      ]
    },
    {
      "label": "Sensores",
      "rect": [
        60,
        30,
        28,
        23
      ]
    },
    {
      "label": "Telemedicina",
      "rect": [
        38,
        56,
        36,
        26
      ]
    },
    {
      "label": "Fármacos",
      "rect": [
        7,
        52,
        29,
        22
      ]
    },
    {
      "label": "Mapa",
      "rect": [
        62,
        53,
        34,
        29
      ]
    },
    {
      "label": "Rodapé",
      "rect": [
        8,
        91,
        84,
        6
      ]
    }
  ],
  "academic": [
    {
      "label": "Fundo",
      "rect": [
        0,
        0,
        100,
        7
      ]
    },
    {
      "label": "Título",
      "rect": [
        10,
        10,
        80,
        12
      ]
    },
    {
      "label": "Apresentação",
      "rect": [
        10,
        23,
        80,
        5
      ]
    },
    {
      "label": "Barra lateral",
      "rect": [
        23,
        46,
        12,
        26
      ]
    },
    {
      "label": "Cards de alunos",
      "rect": [
        34,
        44,
        31,
        13
      ]
    },
    {
      "label": "Gráficos",
      "rect": [
        34,
        56,
        36,
        13
      ]
    },
    {
      "label": "Turmas",
      "rect": [
        34,
        64,
        31,
        9
      ]
    },
    {
      "label": "Portátil",
      "rect": [
        44,
        59,
        44,
        30
      ]
    },
    {
      "label": "Escola",
      "rect": [
        15,
        72,
        25,
        14
      ]
    }
  ],
  "tourism": [
    {
      "label": "Fundo",
      "rect": [
        60,
        0,
        40,
        8
      ]
    },
    {
      "label": "Título",
      "rect": [
        10,
        12,
        80,
        11
      ]
    },
    {
      "label": "Apresentação",
      "rect": [
        10,
        28,
        50,
        9
      ]
    },
    {
      "label": "Janela",
      "rect": [
        60,
        33,
        37,
        28
      ]
    },
    {
      "label": "Quarto",
      "rect": [
        0,
        48,
        63,
        19
      ]
    },
    {
      "label": "Reservas",
      "rect": [
        15,
        64,
        43,
        8
      ]
    },
    {
      "label": "Pagamentos",
      "rect": [
        15,
        75,
        54,
        9
      ]
    },
    {
      "label": "Estadias",
      "rect": [
        15,
        86,
        54,
        9
      ]
    }
  ],
  "security": [
    {
      "label": "Fundo",
      "rect": [
        0,
        0,
        100,
        7
      ]
    },
    {
      "label": "Marca",
      "rect": [
        9,
        7,
        82,
        11
      ]
    },
    {
      "label": "Apresentação",
      "rect": [
        10,
        19,
        80,
        10
      ]
    },
    {
      "label": "Consola ilustrada",
      "rect": [
        9,
        40,
        22,
        14
      ]
    },
    {
      "label": "Mapa",
      "rect": [
        29,
        35,
        39,
        32
      ]
    },
    {
      "label": "Radar",
      "rect": [
        71,
        34,
        22,
        16
      ]
    },
    {
      "label": "Painel",
      "rect": [
        68,
        60,
        27,
        13
      ]
    },
    {
      "label": "Autocarro",
      "rect": [
        57,
        70,
        38,
        24
      ]
    },
    {
      "label": "Ilustração",
      "rect": [
        10,
        78,
        37,
        18
      ]
    }
  ]
} as const satisfies Record<string, readonly ImageRegion[]>;

export const profile = {
  seo: {
    siteUrl: siteUrl(), // TODO: confirmar NEXT_PUBLIC_SITE_URL antes de publicar.
    initials: "AC",
  },
  buildControls: {
    title: "Construção da página",
    agents: "agentes",
    layers: "camadas",
    roles: [
      { role: "layout", label: "Layout", desktop: 4, mobile: 1 },
      { role: "text", label: "Texto", desktop: 6, mobile: 3 },
      { role: "cards", label: "Cards", desktop: 4, mobile: 1 },
      { role: "image", label: "Imagem", desktop: 3, mobile: 1 },
      { role: "palette", label: "Paleta", desktop: 2, mobile: 1 },
      { role: "review", label: "Revisão", desktop: 1, mobile: 1 },
    ],
    skipSection: "Saltar",
    skipAll: "Saltar tudo",
    replay: "Rever",
  },
  intro: {
    label: "Apresentação do portfólio",
    skip: "Saltar",
    firstName: "Abdull",
    lastName: "Camall",
  },
  locale: "pt-MZ",
  name: "Abdull Camall",
  location: "Maputo, Moçambique",
  education: "Licenciatura em Engenharia Informática e de Telecomunicações (em curso)",
  title: "Engenheiro de Software e Cibersegurança",
  hero: {
    build: {
      skip: "Saltar",
      labels: {
        photo: "Foto",
        word: "Portfólio",
        eyebrow: "Etiqueta",
        title: "Título",
        description: "Apresentação",
        projects: "Projetos",
      },
    },
    decorativeWord: "PORTFÓLIO",
    label: "ENGENHEIRO DE SOFTWARE & CIBERSEGURANÇA · MAPUTO",
    title: "Construo sistemas. Depois tento quebrá-los.",
    description: heroDescription.map((part) => part.text).join(""),
    descriptionParts: heroDescription,
    projectsAction: "Ver projetos",
    whatsappAction: "Falar no WhatsApp",
    photo: {
      src: "/foto.png",
      alt: "Retrato de Abdull Camall",
      initials: "AC",
      fallbackLabel: "Iniciais de Abdull Camall",
    },
  },
  about: {
    heading: {
      label: "Sobre",
      labelTone: "muted",
      lines: ["Do cabo de rede", "ao ecrã do utilizador."],
    },
    description:
      "Desenvolvo software de ponta a ponta, com atenção à arquitetura e à cibersegurança. Desenho como as partes do sistema se ligam, construo web, mobile e APIs, e testo a segurança das minhas aplicações.",
    highlights: [
      { title: "Desenvolvimento de software", description: "web, mobile e APIs." },
      { title: "Arquitetura", description: "dados, integrações, offline-first e deploy." },
      { title: "Cibersegurança", description: "pentest de aplicações e correção de falhas." },
    ],
  },
  educationSection: {
    heading: {
      label: "Formação",
      labelTone: "orange",
      lines: ["Aprender a base.", "Dominar a prática."],
    },
    degree: {
      name: "Licenciatura em Engenharia Informática e de Telecomunicações",
      period: "2022 a 2027",
      status: "Conclusão prevista em 2027",
    },
    certificationsHeading: "Certificações e formação",
    specialtiesHeading: "Especialidades",
    specialties: ["Desenvolvimento web e mobile", "Redes", "Cibersegurança", "DevOps"],
  },
  servicesSection: {
    heading: {
      label: "Ferramentas",
      labelTone: "orange",
      lines: ["A ferramenta certa", "para cada problema."],
    },
    servicesHeading: "Serviços",
    services: [
      "Aplicações web",
      "Apps móveis offline-first",
      "APIs e bases de dados",
      "Deploy e CI/CD",
      "Pentest de aplicações",
    ],
    toolsHeading: "Ferramentas",
    // Reagrupar a stack existente sem acrescentar tecnologias.
    skillGroups: [
      { name: "Frontend", items: [stack[0].items[0], stack[0].items[1], stack[0].items[3]] },
      { name: "Mobile", items: [stack[0].items[2]] },
      { name: "Backend", items: stack[1].items },
      { name: "Bases de dados", items: stack[2].items },
      { name: "DevOps", items: stack[3].items.slice(0, 2) },
      { name: "Cloud", items: stack[3].items.slice(2) },
    ],
  },
  contactSection: {
    heading: {
      label: "Contacto",
      labelTone: "muted",
      lines: ["Tens um desafio?", "Vamos resolvê-lo."],
    },
    copyEmail: "Copiar email",
    emailCopied: "Email copiado",
    copySuccess: "Email copiado para a área de transferência.",
    copyFailure: "Não foi possível copiar automaticamente. Seleciona e copia o email abaixo.",
    emailFallback: "Email para copiar manualmente",
    form: {
      nameLabel: "Nome",
      messageLabel: "Mensagem",
      submit: "Abrir no WhatsApp",
      hint: "O WhatsApp abre com o teu nome e a mensagem preenchidos. Revê o texto antes de enviar.",
      nameRequired: "Indica o teu nome.",
      messageRequired: "Escreve a tua mensagem.",
      nameTooLong: "O nome pode ter até 100 caracteres.",
      messageTooLong: "A mensagem pode ter até 2000 caracteres.",
      nameLimit: 100,
      messageLimit: 2000,
    },
  },
  footer: {
    location: "Maputo",
    motto: { text: "Why not me?", lang: "en" },
  },
  contacts: [
    {
      id: "github",
      label: "GitHub",
      value: "AbdullCamall-dev",
      href: "https://github.com/AbdullCamall-dev",
    },
    {
      id: "email",
      label: "Email",
      value: "abdull.camall@gmail.com",
      href: "mailto:abdull.camall@gmail.com",
    },
    {
      id: "whatsapp",
      label: "WhatsApp",
      href: "https://wa.me/258878107200",
    },
  ],
  stack,
  certificationsAndTraining: ["NSE 1", "NSE 2", "Cisco CyberOps", "CCNA 1"],
  journey: {
    heading: {
      label: "Percurso",
      labelTone: "muted",
      lines: ["Construir é metade.", "Proteger é o resto."],
    },
    steps: ["Desenhar", "Construir", "Publicar", "Atacar e corrigir"],
  },
  projects: [
    {
      kind: "product",
      id: "onehealth",
      title: "OneHealth",
      description: "Plataforma de saúde pensada para Moçambique, com venda de fármacos, telemedicina e testes com sensores. A app móvel foi construída para funcionar primeiro offline.",
      role: "Design, mobile (React Native) e todo o deploy no Azure.",
      technologies: ["React Native", "Azure"],
      tags: ["React Native", "Offline-first", "Azure"],
      highlight: "Mobile offline-first e deploy completo no Azure.",
      featured: true,
      image: {
        src: "/projects/onehealth.jpeg", width: 1344, height: 756, regions: imageRegions.web,
        alt: "Conceito visual da plataforma OneHealth",
        mobile: { src: "/projects/onehealthmobile.jpeg", width: 756, height: 1344, regions: imageRegions.mobile },
      },
      repositoryUrl: null, // TODO: fornecer o link do repositório.
      liveUrl: null, // TODO: fornecer o link público.
    },
    {
      kind: "product",
      id: "gestao-academica",
      title: "Gestão académica",
      description: "Sistema para organizar a gestão académica de uma escola do ensino primário.",
      role: null, // TODO: confirmar o papel no projeto.
      technologies: ["PHP", "XAMPP"],
      tags: ["PHP", "XAMPP"],
      highlight: "Foco no ensino primário.",
      featured: false,
      image: { src: "/projects/gestaoescolar.jpeg", width: 864, height: 1152, regions: imageRegions.academic, alt: "Conceito visual do sistema de gestão académica" },
      repositoryUrl: null, // TODO: fornecer o link do repositório.
      liveUrl: null, // TODO: fornecer o link público.
    },
    {
      kind: "product",
      id: "hotelaria-turismo",
      title: "Hotelaria e turismo",
      description: "Plataforma para criar reservas e tratar pagamentos no setor de hotelaria e turismo.",
      role: null, // TODO: confirmar o papel no projeto.
      technologies: null, // TODO: confirmar as tecnologias utilizadas.
      tags: ["Hotelaria", "Turismo", "Reservas", "Pagamentos"],
      highlight: "Reservas e pagamentos.",
      featured: false,
      image: { src: "/projects/hotelaria.jpeg", width: 864, height: 1152, regions: imageRegions.tourism, alt: "Conceito visual da plataforma de hotelaria e turismo" },
      repositoryUrl: null, // TODO: fornecer o link do repositório.
      liveUrl: null, // TODO: fornecer o link público.
    },
    {
      kind: "security",
      id: "seguranca-ahifambi",
      title: "Ahifambi",
      // Apenas o contexto autorizado e o papel, sem detalhes técnicos ou resultados.
      description: "Teste de intrusão autorizado à componente web de uma aplicação de gestão de transportes em Moçambique, para avaliar a sua segurança.",
      role: "Pentest web",
      tags: ["Pentest web"],
      image: { src: "/projects/ahifambi.jpeg", width: 864, height: 1152, regions: imageRegions.security, alt: "Conceito visual do pentest web autorizado ao Ahifambi" },
    },
  ],
  projectsSection: {
    heading: {
      label: "Projetos",
      labelTone: "orange",
      lines: ["Ideias no papel.", "Sistemas no mundo."],
    },
    labels: {
      context: "Contexto",
      role: "O meu papel",
      tags: "Tags",
      highlight: "Destaque",
      featured: "Projeto principal",
      repository: "Repositório",
      demo: "Demo",
      visualConcept: "Conceito visual",
      webFormat: "Web",
      mobileFormat: "Mobile",
    },
  },
  navigation: [
    { id: "projetos", label: "Projetos" },
    { id: "sobre", label: "Sobre" },
    { id: "formacao", label: "Formação" },
    { id: "servicos", label: "Ferramentas" },
    { id: "percurso", label: "Percurso" },
    { id: "contacto", label: "Contacto" },
  ],
  ui: {
    brandMark: ">_",
    logoLabel: "Logo",
    contactsHeading: "Contactos",
    navigationLabel: "Navegação principal",
    menuLabel: "Menu",
    openMenu: "Abrir menu",
    closeMenu: "Fechar menu",
    skipToContent: "Saltar para o conteúdo",
    backToTop: "Voltar ao início",
  },
} as const satisfies Profile;
