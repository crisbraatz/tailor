import type { SiteLocale } from "../lib/site";

export type BenefitIconName =
  | "conversation"
  | "shield"
  | "history"
  | "design"
  | "change"
  | "launch"
  | "control"
  | "input"
  | "evidence"
  | "output"
  | "plan"
  | "build"
  | "layers"
  | "test"
  | "branch";

interface HomeCopy {
  title: string;
  description: string;
  headline: string;
  accent: string;
  hero: string;
  demo: string;
  start: string;
  video: {
    eyebrow: string;
    title: string;
    intro: string;
    captionLabel: string;
    fallback: string;
  };
  tools: { title: string; subtitle: string; details: string };
  install: {
    title: string;
    intro: string;
    platform: string;
    detected: string;
    copy: string;
    copied: string;
    copyError: string;
    open: string;
    invoke: string;
    syntax: string;
  };
  proof: {
    title: string;
    body: string;
    source: string;
    memory: string;
    release: string;
  };
  faq: {
    title: string;
    intro: string;
    items: { question: string; answer: string }[];
  };
}

export const homeContent: Record<SiteLocale, HomeCopy> = {
  "pt-BR": {
    title: "Tailor | Sua IA para de chutar e entrega software sob medida",
    description:
      "O Tailor transforma a IA que você já usa em um fluxo de engenharia: entrevista antes do código, critérios provados por testes, skills oficiais e memória entre sessões.",
    headline: "Sua IA para de chutar.",
    accent: "E entrega software sob medida.",
    hero: "O Tailor pluga um fluxo de engenharia em Claude Code, Codex, Copilot, OpenCode e Antigravity: entrevista antes do código, execução em dois níveis, skills oficiais e cada regra provada antes do commit.",
    demo: "Experimente a demonstração",
    start: "Instalar o Tailor",
    video: {
      eyebrow: "Visão geral · 1 min",
      title: "Veja o Tailor em ação",
      intro:
        "Entrevista antes do código, execução em dois níveis, provas reais antes do commit e retomada entre ferramentas de IA — em pouco mais de um minuto.",
      captionLabel: "Português (Brasil)",
      fallback: "Seu navegador não suporta reprodução de vídeo HTML5.",
    },
    tools: {
      title: "Pluga na IA que você já usa",
      subtitle:
        "Verificado nestas 5 ferramentas + suporte experimental para Cursor, Gemini CLI e ~/.agents/skills/.",
      details: "Ver matriz de compatibilidade",
    },
    install: {
      title: "Instale e comece uma conversa",
      intro:
        "Escolha seu sistema e rode o comando. Se faltar Git ou Node.js LTS (22+), o Tailor pede sua autorização e faz a instalação. O instalador avisa se o seu sistema exigir algum passo extra.",
      platform: "Sistema operacional",
      detected: "Detectado",
      copy: "Copiar comando",
      copied: "Comando copiado",
      copyError: "Selecione e copie o comando manualmente.",
      open: "Abra sua ferramenta de IA em uma pasta vazia para um projeto novo ou no repositório que você quer evoluir.",
      invoke:
        "Na conversa da ferramenta, invoque a skill abaixo. O Tailor lê a pasta, resume o estado e indica o próximo passo.",
      syntax:
        "Use /tailor no Claude Code, $tailor no Codex ou peça ao agente para usar a skill Tailor.",
    },
    proof: {
      title: "Este site foi feito com Tailor",
      body: "Você pode ler o código e a pasta .tailor deste site. Ela reúne as funcionalidades, o guia visual, o exemplar de código e as decisões de arquitetura e publicação.",
      source: "Ver o código do site",
      memory: "Ler a memória do projeto em .tailor",
      release: "Ver lançamentos no GitHub",
    },
    faq: {
      title: "Antes de começar",
      intro:
        "As respostas diretas para quem vai começar do zero ou trazer o Tailor para um repositório em produção.",
      items: [
        {
          question:
            "Qual a diferença entre o Tailor e só mandar um prompt para a IA?",
          answer:
            "Sozinha, a IA chuta requisitos, escolhe bibliotecas desatualizadas ou betas, pula verificações e esquece tudo na sessão seguinte. O Tailor impõe um método repetível: entrevista uma pergunta por vez, registra critérios de aceite (AC-1, AC-2…), busca skills oficiais da versão estável atual, revisa o diff de forma independente e só salva quando cada critério tem prova concreta.",
        },
        {
          question: "Preciso saber programar para usar?",
          answer:
            "Não. No primeiro projeto, o Tailor pergunta seu perfil (leigo ou profissional), lembra nessa máquina e permite trocar quando quiser com tailor-preferences. Para quem não programa, cada opção e consequência vem em linguagem simples; para profissionais, a conversa vai direto a trade-offs técnicos, versões exatas e ADRs.",
        },
        {
          question: "Posso usar em um projeto que já existe?",
          answer:
            "Sim. Abra o repositório na sua ferramenta de IA e invoque tailor. O comando tailor-adopt-project mapeia a stack, a arquitetura, a marca e as funcionalidades existentes, confirma cada descoberta com você e inicializa a pasta .tailor sem reescrever sua aplicação.",
        },
        {
          question:
            "Funciona na minha ferramenta de IA — e posso trocar no meio de uma tarefa?",
          answer:
            "Sim. O instalador detecta e conecta automaticamente Claude Code, Codex, GitHub Copilot (CLI e VS Code), Antigravity CLI e OpenCode — além de adaptadores experimentais para Cursor e Gemini CLI e o padrão ~/.agents/skills/ (Windsurf, Cline, Roo Code, Kiro, Junie). Se a cota acabar ou você fechar o notebook, o checkpoint local permite retomar do ponto exato na mesma ou em outra ferramenta compatível.",
        },
        {
          question:
            "Usar o Tailor gasta muito mais tokens da minha assinatura?",
          answer:
            "Ele foi desenhado justamente para controlar o consumo: o modelo forte cuida do planejamento e da revisão independente, enquanto tarefas menores rodam na camada de execução. Além disso, as skills carregam sob demanda (plataformas não usadas custam zero tokens) e a memória segue orçamentos rígidos (project.md até 16 KB, checkpoint até 8 KB e briefings de tarefa até 4 KB).",
        },
        {
          question:
            "O Tailor mexe nas minhas senhas, configurações pessoais ou faz deploy sozinho?",
          answer:
            "Nunca. Ele não pede, digita nem armazena credenciais, não sobrescreve configurações suas em ferramentas de IA e nunca faz deploy por conta própria — em vez disso, gera CI de validação sem credenciais e um guia passo a passo de publicação. Ações de alto risco (remoções, permissões de máquina, aprovação de marca e consentimento de skills) sempre exigem sua confirmação explícita.",
        },
        {
          question: "Quanto custa, como atualiza e onde ficam meus dados?",
          answer:
            "O Tailor é gratuito, open source sob licença MIT e não coleta nenhuma telemetria — você só paga pelo plano da IA que já usa. Instalações de release verificam novas versões estáveis automaticamente no máximo uma vez a cada 24 horas sem mudar as regras no meio da sessão, e toda a memória do projeto fica versionada em .tailor dentro do seu próprio repositório Git.",
        },
      ],
    },
  },
  en: {
    title: "Tailor | Stop guessing with AI — ship software made to measure",
    description:
      "Tailor turns the AI you already use into an engineering workflow: structured interviews before code, test-backed acceptance proof, official skills, and memory across sessions.",
    headline: "Stop guessing with AI.",
    accent: "Ship software made to measure.",
    hero: "Tailor plugs an engineering workflow into Claude Code, Codex, Copilot, OpenCode, and Antigravity: interviews before code, two-tier execution, official skills, and every rule proven before saving.",
    demo: "Try the interactive demo",
    start: "Install Tailor",
    video: {
      eyebrow: "Overview · 1 min",
      title: "See Tailor in action",
      intro:
        "Interviews before code, two-tier execution, test-backed proof before every commit, and cross-tool resume — in just over a minute.",
      captionLabel: "English",
      fallback: "Your browser does not support HTML5 video playback.",
    },
    tools: {
      title: "Plugs into the AI you already use",
      subtitle:
        "Maintainer-verified on these 5 tools + experimental Cursor & Gemini CLI adapters and ~/.agents/skills/.",
      details: "See compatibility matrix",
    },
    install: {
      title: "Install Tailor and start a conversation",
      intro:
        "Choose your system and run the command. If Git or Node.js LTS (22+) is missing, Tailor asks permission and installs it. The installer tells you if your system needs an extra step.",
      platform: "Operating system",
      detected: "Detected",
      copy: "Copy command",
      copied: "Command copied",
      copyError: "Select and copy the command manually.",
      open: "Open your AI tool in an empty folder for a new project, or in a repository you want to improve.",
      invoke:
        "Invoke the skill below in the AI conversation. Tailor reads the folder, summarizes status, and recommends the next step.",
      syntax:
        "Use /tailor in Claude Code, $tailor in Codex, or ask your agent to use the Tailor skill.",
    },
    proof: {
      title: "This site was made with Tailor",
      body: "You can read the code and this site’s .tailor folder. It records the features, design guidance, code exemplar, and architecture and publishing decisions.",
      source: "Explore the website source",
      memory: "Read the .tailor project memory",
      release: "See releases on GitHub",
    },
    faq: {
      title: "Before you start",
      intro:
        "Direct answers whether you’re starting from a blank folder or bringing Tailor into a production repository.",
      items: [
        {
          question:
            "How is Tailor different from just prompting my AI directly?",
          answer:
            "Left on its own, AI guesses requirements, mixes outdated or beta packages, skips checks, and forgets everything in the next session. Tailor enforces a repeatable method: it interviews one question at a time, records acceptance criteria (AC-1, AC-2…), pulls official guidance for current stable releases, reviews the real git diff independently, and saves only after every criterion has concrete proof.",
        },
        {
          question: "Do I need to know how to code?",
          answer:
            "No. On your first project, Tailor asks for your profile (layperson or professional), remembers it on this machine, and lets you change it anytime with tailor-preferences. Non-technical users get plain-language options and business consequences; software professionals get crisp technical trade-offs, exact versions, and ADRs.",
        },
        {
          question: "Can I use it on a project I already have?",
          answer:
            "Yes. Open the repository in your AI tool and invoke tailor. The tailor-adopt-project command maps your existing stack, architecture, brand, and features, confirms each finding with you, and initializes .tailor/ without rewriting your application.",
        },
        {
          question: "Does it work with my AI tool — and can I switch mid-task?",
          answer:
            "Yes. The installer detects and links Claude Code, Codex, GitHub Copilot (CLI and VS Code), Antigravity CLI, and OpenCode — plus experimental Cursor and Gemini CLI adapters and universal ~/.agents/skills/ support (Windsurf, Cline, Roo Code, Kiro, Junie). If you hit a usage limit or close your laptop, the local checkpoint lets you resume at the exact step in the same or another compatible tool.",
        },
        {
          question: "Will Tailor burn through way more tokens on my plan?",
          answer:
            "It is built to control token spend: a planning tier handles architecture and independent review while bounded tasks run on the execution tier. Skills load on demand so unused platforms cost zero tokens, and project memory obeys strict size budgets (project.md <= 16 KB, checkpoint <= 8 KB, worker briefings <= 4 KB).",
        },
        {
          question:
            "Does Tailor touch my passwords, tool configs, or deploy on its own?",
          answer:
            "Never. It never asks for, types, or stores credentials, never overwrites user-managed AI tool configs, and never deploys automatically — instead it creates credential-free validation CI and a step-by-step deploy guide. High-risk actions (removals, machine permissions, brand approval, and Level 2 skill consent) always require explicit confirmation.",
        },
        {
          question:
            "What does it cost, how does it update, and where does my data stay?",
          answer:
            "Tailor is free, open source under the MIT license, and collects zero telemetry — you only pay for the AI tool you already use. Release installs check for stable updates at most once every 24 hours without shifting rules mid-session, and all project memory stays versioned in .tailor/ inside your own Git repository.",
        },
      ],
    },
  },
  es: {
    title: "Tailor | Tu IA deja de adivinar y entrega software a medida",
    description:
      "Tailor convierte la IA que ya usas en un flujo de ingeniería: entrevistas antes de programar, criterios probados con evidencia, skills oficiales y memoria entre sesiones.",
    headline: "Tu IA deja de adivinar.",
    accent: "Y entrega software a medida.",
    hero: "Tailor conecta un flujo de ingeniería a Claude Code, Codex, Copilot, OpenCode y Antigravity: entrevista antes del código, ejecución en dos niveles, skills oficiales y cada regla probada antes de guardar.",
    demo: "Probar la demostración",
    start: "Instalar Tailor",
    video: {
      eyebrow: "Resumen · 1 min",
      title: "Mira Tailor en acción",
      intro:
        "Entrevista antes del código, ejecución en dos niveles, evidencia real antes de cada commit y reanudación entre herramientas de IA — en poco más de un minuto.",
      captionLabel: "Español",
      fallback: "Tu navegador no admite la reproducción de video HTML5.",
    },
    tools: {
      title: "Se conecta a la IA que ya usas",
      subtitle:
        "Verificado en estas 5 herramientas + soporte experimental para Cursor, Gemini CLI y ~/.agents/skills/.",
      details: "Ver matriz de compatibilidad",
    },
    install: {
      title: "Instala Tailor y empieza una conversación",
      intro:
        "Elige tu sistema y ejecuta el comando. Si falta Git o Node.js LTS (22+), Tailor te pide permiso y lo instala. El instalador te avisa si tu sistema requiere algún paso adicional.",
      platform: "Sistema operativo",
      detected: "Detectado",
      copy: "Copiar comando",
      copied: "Comando copiado",
      copyError: "Selecciona y copia el comando manualmente.",
      open: "Abre tu herramienta de IA en una carpeta vacía para un proyecto nuevo o en el repositorio que quieras mejorar.",
      invoke:
        "Invoca la skill en la conversación. Tailor lee la carpeta, resume el estado y recomienda el siguiente paso.",
      syntax:
        "Usa /tailor en Claude Code, $tailor en Codex o pide al agente que use la skill Tailor.",
    },
    proof: {
      title: "Este sitio se hizo con Tailor",
      body: "Puedes leer el código y la carpeta .tailor de este sitio. Ahí se registran las funciones, las pautas de diseño, el código ejemplar y las decisiones de arquitectura y publicación.",
      source: "Explorar el código del sitio",
      memory: "Leer la memoria del proyecto en .tailor",
      release: "Ver lanzamientos en GitHub",
    },
    faq: {
      title: "Antes de empezar",
      intro:
        "Respuestas claras tanto si empiezas desde cero como si llevas Tailor a un repositorio en producción.",
      items: [
        {
          question:
            "¿En qué se diferencia Tailor de simplemente enviar un prompt a mi IA?",
          answer:
            "Por sí sola, la IA adivina requisitos, mezcla versiones antiguas o betas, omite comprobaciones y olvida todo en la siguiente sesión. Tailor impone un método repetible: entrevista una pregunta por vez, registra criterios de aceptación (AC-1, AC-2…), busca skills oficiales de la versión estable actual, revisa el diff de forma independiente y solo guarda cuando cada criterio tiene prueba concreta.",
        },
        {
          question: "¿Necesito saber programar para usarlo?",
          answer:
            "No. En el primer proyecto, Tailor pregunta tu perfil (no técnico o profesional), lo recuerda en ese equipo y te permite cambiarlo en cualquier momento con tailor-preferences. Sin perfil técnico explica cada opción en palabras simples; para profesionales ofrece trade-offs técnicos, versiones exactas y ADRs.",
        },
        {
          question: "¿Puedo usarlo en un proyecto que ya existe?",
          answer:
            "Sí. Abre el repositorio en tu herramienta de IA e invoca tailor. El comando tailor-adopt-project mapea tu stack, arquitectura, marca y funciones actuales, confirma cada hallazgo contigo e inicializa .tailor/ sin reescribir la aplicación.",
        },
        {
          question:
            "¿Funciona con mi herramienta de IA — y puedo cambiar en medio de una tarea?",
          answer:
            "Sí. El instalador detecta y vincula automáticamente Claude Code, Codex, GitHub Copilot (CLI y VS Code), Antigravity CLI y OpenCode — además de adaptadores experimentales para Cursor y Gemini CLI y soporte universal ~/.agents/skills/ (Windsurf, Cline, Roo Code, Kiro, Junie). Si alcanzas un límite de uso o cierras el portátil, el checkpoint local permite continuar en el punto exacto desde la misma u otra herramienta compatible.",
        },
        {
          question: "¿Tailor consume muchos más tokens de mi suscripción?",
          answer:
            "Está diseñado para controlar el consumo: el nivel de planificación se encarga de la arquitectura y la revisión independiente, mientras las tareas acotadas corren en el nivel de ejecución. Las skills se cargan bajo demanda (las plataformas no usadas cuestan cero tokens) y la memoria mantiene presupuestos estrictos (project.md hasta 16 KB, checkpoint hasta 8 KB y briefings hasta 4 KB).",
        },
        {
          question:
            "¿Tailor toca mis contraseñas, configuraciones personales o despliega solo?",
          answer:
            "Nunca. Jamás pide, escribe ni guarda credenciales, no sobrescribe configuraciones gestionadas por ti y nunca despliega por su cuenta — genera CI de validación sin credenciales y una guía paso a paso de despliegue. Las acciones de alto riesgo (eliminaciones, permisos de máquina, aprobación de marca y consentimiento de skills) siempre exigen confirmación explícita.",
        },
        {
          question:
            "¿Cuánto cuesta, cómo se actualiza y dónde quedan mis datos?",
          answer:
            "Tailor es gratuito, de código abierto bajo licencia MIT y no recoge telemetría — solo pagas el plan de la IA que ya usas. Las instalaciones de release buscan versiones estables como máximo una vez cada 24 horas sin alterar las reglas en mitad de una sesión, y toda la memoria del proyecto vive versionada en .tailor/ dentro de tu propio repositorio Git.",
        },
      ],
    },
  },
};

export type InstallCopy = HomeCopy["install"];
