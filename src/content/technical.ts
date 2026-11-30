import type { SiteLocale } from "../lib/site";

interface TechnicalSection {
  id: string;
  title: string;
  intro: string;
  items: { label: string; description: string }[];
}

interface TechnicalCopy {
  title: string;
  description: string;
  intro: string;
  installation: { title: string; prerequisite: string; details: string };
  sections: TechnicalSection[];
  protocol: string;
  contribution: { heading: string; body: string };
}

export const technicalContent = {
  en: {
    title: "Docs",
    description:
      "Install Tailor, learn its terminal and AI commands, and see how agents, skills, and quality checks work.",
    intro:
      "Install Tailor and run your first command. Use this reference as you start a project, change existing software, or return to a session.",
    installation: {
      title: "Install Tailor",
      prerequisite:
        "Git is the only installer requirement. The installer checks for it and asks before installing or updating it.",
      details:
        "On macOS or Linux, run the command in your shell. On Windows, open PowerShell. The installer connects every supported AI tool it finds. If you work behind a proxy, set HTTPS_PROXY and, if needed, NO_PROXY before installing.",
    },
    protocol: "Read the Tailor protocol",
    sections: [
      {
        id: "terminal-commands",
        title: "Commands in your terminal",
        intro:
          "Run these commands in your terminal after installing Tailor. They manage the copy of Tailor on your computer.",
        items: [
          {
            label: "tailor install",
            description:
              "Connects Tailor to the supported AI tools it finds on this machine.",
          },
          {
            label: "tailor update",
            description:
              "Installs the latest signed release and connects newly detected tools.",
          },
          {
            label: "tailor uninstall",
            description:
              "Removes Tailor from this machine and leaves your projects in place.",
          },
          {
            label: "tailor version",
            description:
              "Shows the installed version. Add --report for details you can include in an issue.",
          },
        ],
      },
      {
        id: "ai-commands",
        title: "Commands in your AI tool",
        intro:
          "Send these commands in your AI conversation with the project open. Start with tailor in either a new folder or an existing repository. It examines the folder and tells you which command to use next.",
        items: [
          {
            label: "tailor",
            description: "Inspects the project and suggests the next step.",
          },
          {
            label: "tailor-new-project",
            description:
              "Starts with an empty branch. The interview covers what you’re building, the technology, architecture, and delivery, then Tailor scaffolds the project.",
          },
          {
            label: "tailor-adopt-project",
            description:
              "Maps an existing codebase and records the project decisions you confirm.",
          },
          {
            label: "tailor-add-feature",
            description: "Plans and implements new functionality.",
          },
          {
            label: "tailor-change-feature",
            description: "Changes or fixes existing functionality.",
          },
          {
            label: "tailor-remove-feature",
            description:
              "Shows the impact of a removal before carrying it out.",
          },
          {
            label: "tailor-resume-session",
            description:
              "Continues an interrupted command on the same machine, including in another supported AI tool.",
          },
          {
            label: "tailor-update-stack",
            description:
              "Explains available upgrades, applies the ones you approve, and runs the full test suite.",
          },
          {
            label: "tailor-update-skills",
            description:
              "Refreshes existing technology and style guidance from official sources.",
          },
          {
            label: "tailor-save-mode",
            description:
              "Changes whether Tailor saves directly to the main branch or creates a branch per change.",
          },
        ],
      },
      {
        id: "agent-roles",
        title: "Agent roles",
        intro:
          "Tailor gives each task to a model tier. It uses the newest model available in each tier in your AI tool.",
        items: [
          {
            label: "High tier",
            description:
              "Interviews you, plans the work, and leads the final review.",
          },
          {
            label: "Medium tier",
            description: "Implements the planned tasks and reviews code.",
          },
          {
            label: "Low tier",
            description: "Reads documentation and runs routine tool checks.",
          },
        ],
      },
      {
        id: "skill-levels",
        title: "Three skill levels",
        intro:
          "Skills are instructions the agents load for the work at hand. Tailor supplies general guidance and records technology, style, and business rules for each project.",
        items: [
          {
            label: "Global",
            description:
              "Ships with Tailor. Commands load the guidance they need for each step.",
          },
          {
            label: "Project technology and style",
            description:
              "Records guidance from technology owners or their official documentation in .tailor/skills/tech/ and .tailor/skills/style/.",
          },
          {
            label: "Project business",
            description:
              "Records the domain vocabulary and rules from your interview in .tailor/skills/business/.",
          },
        ],
      },
      {
        id: "bundled-skills",
        title: "What ships with Tailor",
        intro:
          "Tailor ships its own guidance alongside third-party skills pinned to exact commits. You can find their licenses in the repository under skills/vendor/.",
        items: [
          {
            label: "Engineering",
            description:
              "Tailor policies, design patterns, refactoring, and Addy Osmani skills for planning, testing, review, documentation, and delivery.",
          },
          {
            label: "Security",
            description:
              "OWASP-based secure coding guidance and Trail of Bits skills for security audits.",
          },
          {
            label: "Design and interaction",
            description:
              "Anthropic’s visual design guidance, Vercel’s web interface guidelines, and Emil Kowalski’s skills for interaction, motion, gestures, and prototyping.",
          },
          {
            label: "Accessibility and performance",
            description:
              "Mobile and desktop accessibility guidance, plus web accessibility and Core Web Vitals skills.",
          },
        ],
      },
      {
        id: "quality-and-memory",
        title: "Quality checks and project memory",
        intro:
          "Tailor checks each change before saving and keeps the decisions that the next session will need.",
        items: [
          {
            label: "Before saving",
            description:
              "Tailor checks formatting, treats analyzer warnings as errors, runs the full test suite, and reviews readability against the project exemplar. It reviews security and accessibility, scans dependencies with OSV-Scanner, and checks for secrets with gitleaks.",
          },
          {
            label: "Between changes",
            description:
              "The repository’s .tailor/ directory records the project decisions, skills, and delivered features. Tailor checkpoints each interview answer and task locally, so you can resume an interruption.",
          },
        ],
      },
    ],
    contribution: {
      heading: "Contribute or extend Tailor",
      body: "Tailor welcomes fixes, documentation, and adapters for more AI tools. Start with the contribution guide. Tailor is available under the MIT license, and the bundled third-party skills retain their own licenses.",
    },
  },
  "pt-BR": {
    title: "Docs",
    description:
      "Instale o Tailor, consulte os comandos do terminal e da IA e veja como funcionam os agentes, as skills e as verificações de qualidade.",
    intro:
      "Instale o Tailor e execute seu primeiro comando. Consulte esta documentação para iniciar um projeto, alterar um software existente ou retomar uma sessão.",
    installation: {
      title: "Instale o Tailor",
      prerequisite:
        "O Git é o único requisito do instalador. Ele verifica se o Git está disponível e pede autorização para instalá-lo ou atualizá-lo.",
      details:
        "No macOS ou Linux, rode o comando no shell. No Windows, abra o PowerShell. O instalador conecta todas as ferramentas de IA compatíveis que encontrar. Se você usa um proxy, configure HTTPS_PROXY e, se necessário, NO_PROXY antes de instalar.",
    },
    protocol: "Leia o protocolo do Tailor",
    sections: [
      {
        id: "terminal-commands",
        title: "Comandos no terminal",
        intro:
          "Use estes comandos no terminal depois da instalação. Eles gerenciam a cópia do Tailor no seu computador.",
        items: [
          {
            label: "tailor install",
            description:
              "Conecta o Tailor às ferramentas de IA compatíveis que encontra nesta máquina.",
          },
          {
            label: "tailor update",
            description:
              "Instala a versão assinada mais recente e conecta as ferramentas recém-detectadas.",
          },
          {
            label: "tailor uninstall",
            description:
              "Remove o Tailor desta máquina e preserva seus projetos.",
          },
          {
            label: "tailor version",
            description:
              "Mostra a versão instalada. Adicione --report para obter detalhes que você pode incluir em uma issue.",
          },
        ],
      },
      {
        id: "ai-commands",
        title: "Comandos na sua ferramenta de IA",
        intro:
          "Envie estes comandos na conversa com a IA, com o projeto aberto. Comece com tailor em uma pasta nova ou em um repositório existente. O Tailor analisa a pasta e indica qual comando usar em seguida.",
        items: [
          {
            label: "tailor",
            description: "Analisa o projeto e sugere o próximo passo.",
          },
          {
            label: "tailor-new-project",
            description:
              "Parte de uma branch vazia. A entrevista aborda o que você quer criar, as tecnologias, a arquitetura e a entrega. Em seguida, o Tailor prepara a estrutura inicial.",
          },
          {
            label: "tailor-adopt-project",
            description:
              "Mapeia o código existente e registra as decisões sobre o projeto que você confirma.",
          },
          {
            label: "tailor-add-feature",
            description: "Planeja e implementa uma nova funcionalidade.",
          },
          {
            label: "tailor-change-feature",
            description: "Altera ou corrige uma funcionalidade existente.",
          },
          {
            label: "tailor-remove-feature",
            description: "Mostra o impacto de uma remoção antes de executá-la.",
          },
          {
            label: "tailor-resume-session",
            description:
              "Retoma um comando interrompido na mesma máquina, inclusive em outra ferramenta de IA compatível.",
          },
          {
            label: "tailor-update-stack",
            description:
              "Explica as atualizações disponíveis, aplica as que você aprovar e executa todos os testes.",
          },
          {
            label: "tailor-update-skills",
            description:
              "Atualiza as orientações de tecnologia e estilo existentes com base nas fontes oficiais.",
          },
          {
            label: "tailor-save-mode",
            description:
              "Define se o Tailor salva diretamente na branch principal ou cria uma branch por mudança.",
          },
        ],
      },
      {
        id: "agent-roles",
        title: "Funções dos agentes",
        intro:
          "O Tailor atribui cada tarefa a um nível de modelo. Em cada nível, ele usa o modelo mais recente disponível na sua ferramenta de IA.",
        items: [
          {
            label: "Nível alto",
            description:
              "Conduz a entrevista, planeja o trabalho e lidera a revisão final.",
          },
          {
            label: "Nível médio",
            description: "Implementa as tarefas planejadas e revisa o código.",
          },
          {
            label: "Nível baixo",
            description: "Lê a documentação e executa verificações de rotina.",
          },
        ],
      },
      {
        id: "skill-levels",
        title: "Três níveis de skills",
        intro:
          "Skills são instruções que os agentes carregam conforme o trabalho. O Tailor oferece orientações gerais e registra as regras de tecnologia, estilo e negócio de cada projeto.",
        items: [
          {
            label: "Globais",
            description:
              "Vêm com o Tailor. Os comandos carregam as orientações que cada etapa exige.",
          },
          {
            label: "Tecnologia e estilo do projeto",
            description:
              "Registram orientações dos responsáveis pelas tecnologias ou de sua documentação oficial em .tailor/skills/tech/ e .tailor/skills/style/.",
          },
          {
            label: "Negócio do projeto",
            description:
              "Registram o vocabulário e as regras do domínio levantados na entrevista em .tailor/skills/business/.",
          },
        ],
      },
      {
        id: "bundled-skills",
        title: "O que vem com o Tailor",
        intro:
          "O Tailor inclui orientações próprias e skills de terceiros fixadas em commits específicos. As licenças estão em skills/vendor/ no repositório.",
        items: [
          {
            label: "Engenharia",
            description:
              "Políticas do Tailor, padrões de projeto, refatoração e skills do Addy Osmani para planejamento, testes, revisão, documentação e entrega.",
          },
          {
            label: "Segurança",
            description:
              "Orientações de programação segura baseadas na OWASP e skills da Trail of Bits para auditorias de segurança.",
          },
          {
            label: "Design e interação",
            description:
              "Orientações de design visual da Anthropic, diretrizes da Vercel para interfaces web e skills do Emil Kowalski para interação, movimento, gestos e protótipos.",
          },
          {
            label: "Acessibilidade e desempenho",
            description:
              "Orientações de acessibilidade em dispositivos móveis e computadores, além de skills de acessibilidade web e Core Web Vitals.",
          },
        ],
      },
      {
        id: "quality-and-memory",
        title: "Verificações de qualidade e memória do projeto",
        intro:
          "O Tailor verifica cada mudança antes de salvar e registra as decisões que a próxima sessão vai precisar.",
        items: [
          {
            label: "Antes de salvar",
            description:
              "O Tailor verifica a formatação, trata os avisos dos analisadores como erros, executa todos os testes e revisa a legibilidade com base no código de referência do projeto. Também revisa segurança e acessibilidade, analisa dependências com OSV-Scanner e procura segredos com gitleaks.",
          },
          {
            label: "Entre mudanças",
            description:
              "O diretório .tailor/ do repositório registra decisões, skills e funcionalidades entregues. O Tailor registra localmente cada resposta da entrevista e cada tarefa para que você possa retomar o trabalho após uma interrupção.",
          },
        ],
      },
    ],
    contribution: {
      heading: "Contribua ou amplie o Tailor",
      body: "O Tailor aceita correções, melhorias na documentação e adaptadores para outras ferramentas de IA. Comece pelo guia de contribuição. O Tailor usa a licença MIT, e as skills de terceiros incluídas mantêm suas próprias licenças.",
    },
  },
  es: {
    title: "Docs",
    description:
      "Instala Tailor, consulta los comandos de terminal y de IA y descubre cómo funcionan los agentes, las skills y los controles de calidad.",
    intro:
      "Instala Tailor y ejecuta tu primer comando. Consulta esta documentación para iniciar un proyecto, modificar software existente o retomar una sesión.",
    installation: {
      title: "Instala Tailor",
      prerequisite:
        "Git es el único requisito del instalador. El instalador comprueba si Git está disponible y pide permiso antes de instalarlo o actualizarlo.",
      details:
        "En macOS o Linux, ejecuta el comando en tu shell. En Windows, abre PowerShell. El instalador conecta todas las herramientas de IA compatibles que encuentra. Si usas un proxy, configura HTTPS_PROXY y, si hace falta, NO_PROXY antes de instalar.",
    },
    protocol: "Lee el protocolo de Tailor",
    sections: [
      {
        id: "terminal-commands",
        title: "Comandos en la terminal",
        intro:
          "Usa estos comandos en la terminal después de la instalación. Sirven para administrar la copia de Tailor en tu equipo.",
        items: [
          {
            label: "tailor install",
            description:
              "Conecta Tailor con las herramientas de IA compatibles que encuentra en el equipo.",
          },
          {
            label: "tailor update",
            description:
              "Instala la última versión firmada y conecta las herramientas que acaba de detectar.",
          },
          {
            label: "tailor uninstall",
            description:
              "Elimina Tailor de este equipo y conserva tus proyectos.",
          },
          {
            label: "tailor version",
            description:
              "Muestra la versión instalada. Añade --report para obtener detalles que puedes incluir en un reporte.",
          },
        ],
      },
      {
        id: "ai-commands",
        title: "Comandos en tu herramienta de IA",
        intro:
          "Envía estos comandos en la conversación con la IA, con el proyecto abierto. Empieza con tailor en una carpeta nueva o un repositorio existente. Tailor examina la carpeta y te indica qué comando usar a continuación.",
        items: [
          {
            label: "tailor",
            description: "Examina el proyecto y sugiere el siguiente paso.",
          },
          {
            label: "tailor-new-project",
            description:
              "Parte de una rama vacía. La entrevista abarca lo que quieres crear, las tecnologías, la arquitectura y la entrega. Después, Tailor prepara la estructura inicial.",
          },
          {
            label: "tailor-adopt-project",
            description:
              "Examina el código existente y registra las decisiones sobre el proyecto que confirmes.",
          },
          {
            label: "tailor-add-feature",
            description: "Planifica e implementa una funcionalidad nueva.",
          },
          {
            label: "tailor-change-feature",
            description: "Modifica o corrige una funcionalidad existente.",
          },
          {
            label: "tailor-remove-feature",
            description:
              "Muestra el impacto de eliminar una funcionalidad antes de hacerlo.",
          },
          {
            label: "tailor-resume-session",
            description:
              "Reanuda un comando interrumpido en el mismo equipo, incluso desde otra herramienta de IA compatible.",
          },
          {
            label: "tailor-update-stack",
            description:
              "Explica las actualizaciones disponibles, aplica las que apruebes y ejecuta todas las pruebas.",
          },
          {
            label: "tailor-update-skills",
            description:
              "Actualiza las pautas vigentes de tecnología y estilo a partir de fuentes oficiales.",
          },
          {
            label: "tailor-save-mode",
            description:
              "Define si Tailor guarda directamente en la rama principal o crea una rama por cambio.",
          },
        ],
      },
      {
        id: "agent-roles",
        title: "Funciones de los agentes",
        intro:
          "Tailor asigna cada tarea a un nivel de modelo. En cada nivel, usa el modelo más reciente que ofrece tu herramienta de IA.",
        items: [
          {
            label: "Nivel alto",
            description:
              "Dirige la entrevista, planifica el trabajo y lidera la revisión final.",
          },
          {
            label: "Nivel medio",
            description: "Implementa las tareas previstas y revisa el código.",
          },
          {
            label: "Nivel bajo",
            description:
              "Lee la documentación y ejecuta las comprobaciones de rutina.",
          },
        ],
      },
      {
        id: "skill-levels",
        title: "Tres niveles de skills",
        intro:
          "Las skills son instrucciones que los agentes cargan según el trabajo. Tailor ofrece pautas generales y registra las reglas de tecnología, estilo y negocio de cada proyecto.",
        items: [
          {
            label: "Globales",
            description:
              "Vienen con Tailor. Los comandos cargan las pautas que requiere cada etapa.",
          },
          {
            label: "Tecnología y estilo del proyecto",
            description:
              "Guardan pautas de los responsables de cada tecnología o de su documentación oficial en .tailor/skills/tech/ y .tailor/skills/style/.",
          },
          {
            label: "Negocio del proyecto",
            description:
              "Guardan el vocabulario y las reglas del dominio que salen de la entrevista en .tailor/skills/business/.",
          },
        ],
      },
      {
        id: "bundled-skills",
        title: "Qué incluye Tailor",
        intro:
          "Tailor incluye pautas propias y skills de terceros fijadas a commits específicos. Sus licencias están en skills/vendor/ en el repositorio.",
        items: [
          {
            label: "Ingeniería",
            description:
              "Políticas de Tailor, patrones de diseño, refactorización y skills de Addy Osmani para planificación, pruebas, revisión, documentación y entrega.",
          },
          {
            label: "Seguridad",
            description:
              "Pautas de desarrollo seguro basadas en OWASP y skills de Trail of Bits para auditorías de seguridad.",
          },
          {
            label: "Diseño e interacción",
            description:
              "Pautas de diseño visual de Anthropic, directrices de Vercel para interfaces web y skills de Emil Kowalski para interacción, movimiento, gestos y prototipos.",
          },
          {
            label: "Accesibilidad y rendimiento",
            description:
              "Pautas de accesibilidad para móviles y equipos de escritorio, además de skills de accesibilidad web y Core Web Vitals.",
          },
        ],
      },
      {
        id: "quality-and-memory",
        title: "Controles de calidad y memoria del proyecto",
        intro:
          "Tailor comprueba cada cambio antes de guardarlo y registra las decisiones que harán falta en la próxima sesión.",
        items: [
          {
            label: "Antes de guardar",
            description:
              "Tailor comprueba el formato, trata las advertencias de los analizadores como errores, ejecuta todas las pruebas y revisa la legibilidad con el código de referencia del proyecto. También revisa la seguridad y la accesibilidad, analiza las dependencias con OSV-Scanner y busca secretos con gitleaks.",
          },
          {
            label: "Entre cambios",
            description:
              "El directorio .tailor/ del repositorio guarda las decisiones, las skills y las funcionalidades entregadas. Tailor registra localmente cada respuesta de la entrevista y cada tarea para que puedas retomar el trabajo después de una interrupción.",
          },
        ],
      },
    ],
    contribution: {
      heading: "Contribuye o amplía Tailor",
      body: "Tailor acepta correcciones, mejoras de documentación y adaptadores para otras herramientas de IA. Empieza por la guía de contribución. Tailor usa la licencia MIT y las skills de terceros incluidas conservan sus propias licencias.",
    },
  },
} satisfies Record<SiteLocale, TechnicalCopy>;
