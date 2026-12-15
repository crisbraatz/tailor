import type { BenefitIconName } from "./home";
import type { SiteLocale } from "../lib/site";

const repository = "https://github.com/crisbraatz/tailor";
const source = `${repository}/blob/v2.0.0`;

export const externalReferences = {
  git: { label: "Git", href: "https://git-scm.com/downloads/" },
  node: { label: "Node.js LTS", href: "https://nodejs.org/en/download" },
  powershell: {
    label: "PowerShell",
    href: "https://learn.microsoft.com/powershell/",
  },
  addy: {
    label: "Addy Osmani · agent-skills",
    href: "https://github.com/addyosmani/agent-skills",
  },
  webQuality: {
    label: "Addy Osmani · web-quality-skills",
    href: "https://github.com/addyosmani/web-quality-skills",
  },
  chrome: {
    label: "Google Chrome · Modern Web Guidance",
    href: "https://github.com/GoogleChrome/modern-web-guidance",
  },
  trailOfBits: {
    label: "Trail of Bits",
    href: "https://github.com/trailofbits/skills",
  },
  owasp: {
    label: "OWASP Developer Guide",
    href: "https://devguide.owasp.org/",
  },
  anthropic: {
    label: "Anthropic",
    href: "https://github.com/anthropics/skills",
  },
  vercel: {
    label: "Vercel",
    href: "https://github.com/vercel-labs/web-interface-guidelines",
  },
  emil: {
    label: "Emil Kowalski",
    href: "https://github.com/emilkowalski/skills",
  },
  osv: { label: "OSV-Scanner", href: "https://github.com/google/osv-scanner" },
  gitleaks: { label: "Gitleaks", href: "https://github.com/gitleaks/gitleaks" },
  release: { label: "v2.0.0", href: `${repository}/releases/tag/v2.0.0` },
  changelog: {
    label: "CHANGELOG.md",
    href: `${source}/CHANGELOG.md#200--2026-12-14`,
  },
  compatibility: {
    label: "adapters/COMPATIBILITY.md",
    href: `${source}/adapters/COMPATIBILITY.md`,
  },
  preferences: {
    label: "tailor-preferences",
    href: `${source}/commands/tailor-preferences/SKILL.md`,
  },
  protocol: { label: "core/README.md", href: `${source}/core/README.md` },
  tiers: { label: "core/tiers.md", href: `${source}/core/tiers.md` },
  pipeline: { label: "core/pipeline.md", href: `${source}/core/pipeline.md` },
  feature: {
    label: "templates/project/feature.md",
    href: `${source}/templates/project/feature.md`,
  },
  state: { label: "core/state.md", href: `${source}/core/state.md` },
  resume: { label: "core/resume.md", href: `${source}/core/resume.md` },
  skills: { label: "core/skills.md", href: `${source}/core/skills.md` },
  catalog: {
    label: "core/skill-catalog.md",
    href: `${source}/core/skill-catalog.md`,
  },
  pins: { label: "vendor.lock", href: `${source}/vendor.lock` },
  mcp: { label: "core/mcp.md", href: `${source}/core/mcp.md` },
  ci: { label: "core/ci.md", href: `${source}/core/ci.md` },
  gitPolicy: { label: "core/git.md", href: `${source}/core/git.md` },
  repoGuide: {
    label: "templates/project/repository-guide.md",
    href: `${source}/templates/project/repository-guide.md`,
  },
  interventions: {
    label: "core/interventions.md",
    href: `${source}/core/interventions.md`,
  },
  migration: {
    label: "core/migrations.md",
    href: `${source}/core/migrations.md`,
  },
  security: { label: "SECURITY.md", href: `${source}/SECURITY.md` },
  community: {
    label: "core/open-source.md",
    href: `${repository}/blob/main/core/open-source.md`,
  },
} as const;

export type ExternalReference = keyof typeof externalReferences;

export const sectionIds = [
  "quickstart",
  "terminal-commands",
  "automatic-updates",
  "compatibility",
  "ai-commands",
  "preferences",
  "agent-roles",
  "acceptance",
  "project-memory",
  "skill-levels",
  "bundled-skills",
  "integrations",
  "quality-and-memory",
  "delivery",
  "troubleshooting",
  "open-source",
] as const;

type SectionId = (typeof sectionIds)[number];
type LocalizedText = readonly [
  english: string,
  portuguese: string,
  spanish: string,
];
type Definition = readonly [
  label: string | LocalizedText,
  description: LocalizedText,
  references?: readonly ExternalReference[],
];
interface Section {
  icon: BenefitIconName;
  title: LocalizedText;
  intro: LocalizedText;
  items: readonly Definition[];
  references?: readonly ExternalReference[];
  example?: LocalizedText;
}

const sections: Record<SectionId, Section> = {
  quickstart: {
    icon: "launch",
    title: ["Your first project", "Seu primeiro projeto", "Tu primer proyecto"],
    intro: [
      "Open the project folder as the workspace in your AI coding tool. Invoke tailor in the agent conversation. It reports the project status and recommends the next command.",
      "Abra a pasta do projeto como workspace na sua ferramenta de IA. Invoque tailor na conversa com o agente. Ele mostra o estado do projeto e recomenda o próximo comando.",
      "Abre la carpeta del proyecto como espacio de trabajo en tu herramienta de IA. Invoca tailor en la conversación con el agente. Te muestra el estado del proyecto y recomienda el siguiente comando.",
    ],
    items: [
      [
        ["Start from an idea", "Começar com uma ideia", "Empezar con una idea"],
        [
          "In an empty project folder, run tailor-new-project. Describe who needs the software and what they need to do. After you approve the key choices, Tailor prepares the runnable scaffold. Use tailor-add-feature for the first piece of product behavior.",
          "Em uma pasta vazia, execute tailor-new-project. Explique quem precisa do software e o que essa pessoa precisa fazer. Depois que você aprovar as principais decisões, Tailor prepara a estrutura inicial executável. Use tailor-add-feature para implementar a primeira funcionalidade.",
          "En una carpeta vacía, ejecuta tailor-new-project. Explica quién necesita el software y qué necesita hacer. Cuando apruebes las decisiones principales, Tailor prepara una base ejecutable. Usa tailor-add-feature para implementar la primera funcionalidad.",
        ],
      ],
      [
        [
          "Keep working on an app",
          "Continuar um app existente",
          "Continuar una aplicación existente",
        ],
        [
          "Open the existing repository and run tailor-adopt-project. Approve the inventory of the stack, architecture and existing behavior. Tailor records that baseline in the repository while preserving the application code. Then use tailor-change-feature for an existing flow, or tailor-add-feature for a new one.",
          "Abra o repositório existente e execute tailor-adopt-project. Confirme o levantamento da stack, da arquitetura e do comportamento atual. Tailor registra essa base no repositório e preserva o código do app. Em seguida, use tailor-change-feature para um fluxo existente ou tailor-add-feature para um novo.",
          "Abre el repositorio existente y ejecuta tailor-adopt-project. Confirma el inventario de la tecnología, la arquitectura y el comportamiento actual. Tailor guarda esa base en el repositorio y conserva el código de la aplicación. Después usa tailor-change-feature para un flujo existente o tailor-add-feature para uno nuevo.",
        ],
      ],
    ],
    example: [
      "tailor-add-feature\nWhen a rooftop set sells out, let Encore fans join a waitlist and confirm their spot in line.",
      "tailor-add-feature\nQuando um show no terraço esgotar, deixe o público do Encore entrar na lista de espera e confirme a posição na fila.",
      "tailor-add-feature\nCuando se agote un concierto en la azotea, permite anotarse en la lista de espera de Encore y confirma la posición.",
    ],
  },
  "terminal-commands": {
    icon: "build",
    title: [
      "Terminal commands",
      "Comandos do terminal",
      "Comandos de terminal",
    ],
    intro: [
      "Use these commands to inspect and manage the Tailor installation on this computer.",
      "Use estes comandos para inspecionar e gerenciar a instalação do Tailor neste computador.",
      "Usa estos comandos para inspeccionar y gestionar la instalación de Tailor en este equipo.",
    ],
    items: [
      [
        "tailor install",
        [
          "Checks Git and Node.js, refreshes links for the tools it detects and adds Tailor to PATH.",
          "Verifica Git e Node.js, atualiza os links das ferramentas detectadas e adiciona Tailor ao PATH.",
          "Comprueba Git y Node.js, actualiza los enlaces de las herramientas detectadas y añade Tailor al PATH.",
        ],
      ],
      [
        "tailor version",
        [
          "Prints the installed version. Use --short for just the version or --report for a local diagnostic report.",
          "Mostra a versão instalada. Use --short para exibir só a versão ou --report para gerar um diagnóstico local.",
          "Muestra la versión instalada. Usa --short para ver solo la versión o --report para obtener un diagnóstico local.",
        ],
      ],
      [
        "tailor uninstall",
        [
          "Removes Tailor's installation, links, PATH entry, and managed MCP entries. Project repositories and your own tool configuration are preserved.",
          "Remove a instalação, os links, a entrada no PATH e as configurações MCP gerenciadas pelo Tailor. Preserva os repositórios de projeto e as configurações das ferramentas que você gerencia.",
          "Elimina la instalación, los enlaces, la entrada en PATH y las configuraciones MCP gestionadas por Tailor. Conserva los repositorios y la configuración de tus herramientas.",
        ],
      ],
    ],
  },
  "automatic-updates": {
    icon: "history",
    title: [
      "Updates and the 2.0 upgrade",
      "Atualizações e migração para 2.0",
      "Actualizaciones y migración a 2.0",
    ],
    intro: [
      "Release installs check for a newer stable tag at terminal or agent command startup, at most once every 24 hours. A command in progress uses one versioned snapshot of Tailor's instructions.",
      "Instalações de release verificam se há uma versão estável mais recente ao iniciar um comando no terminal ou no agente, no máximo a cada 24 horas. Um comando em andamento usa uma única versão das instruções do Tailor.",
      "Las instalaciones de una versión publicada comprueban si hay una etiqueta estable más reciente al iniciar un comando de terminal o del agente, como máximo cada 24 horas. Cada comando en curso usa una versión fija de las instrucciones de Tailor.",
    ],
    items: [
      [
        [
          "Upgrade from 1.x",
          "Atualizar a partir da 1.x",
          "Actualizar desde la versión 1.x",
        ],
        [
          "Run the official installer above once. The 1.x updater expects SSH-signed tags. Tailor 2.0 uses CI-verified GitHub releases with SHA256SUMS for the installer files. Existing projects keep schemaVersion 1, and optional state fields are filled in during a later command that updates project state.",
          "Execute o instalador oficial acima uma vez. O atualizador da 1.x espera tags assinadas via SSH. Tailor 2.0 usa releases do GitHub verificadas pelo CI, com SHA256SUMS para os instaladores. Projetos existentes continuam no schemaVersion 1 e recebem novos campos opcionais em um comando posterior que altere o estado do projeto.",
          "Ejecuta una vez el instalador oficial de arriba. El actualizador de 1.x espera etiquetas firmadas mediante SSH. Tailor 2.0 usa versiones de GitHub verificadas por CI, con SHA256SUMS para los instaladores. Los proyectos existentes siguen en schemaVersion 1 y reciben los campos opcionales nuevos en un comando posterior que modifique el estado del proyecto.",
        ],
      ],
      [
        [
          "After the check",
          "Depois da verificação",
          "Después de la comprobación",
        ],
        [
          "Open a new terminal after an interactive terminal update. An offline or failed check keeps the installed version, and a working-copy installation skips the check. Use tailor version to confirm what is active.",
          "Abra um novo terminal após uma atualização interativa. Sem conexão ou em caso de falha, a versão instalada segue ativa. Instalações a partir de uma cópia de trabalho pulam a verificação. Use tailor version para confirmar a versão ativa.",
          "Abre un nuevo terminal tras una actualización interactiva. Si no hay conexión o falla la comprobación, se conserva la versión instalada. Las instalaciones desde una copia de trabajo omiten la comprobación. Usa tailor version para confirmar la versión activa.",
        ],
      ],
    ],
    references: ["release", "changelog", "migration"],
  },
  compatibility: {
    icon: "layers",
    title: [
      "AI tool compatibility",
      "Compatibilidade com ferramentas de IA",
      "Compatibilidad con herramientas de IA",
    ],
    intro: [
      "One installation links Tailor to the detected adapters and exposes command skills in ~/.agents/skills/. Project bridges such as AGENTS.md tell the tool where to find the repository's instructions.",
      "Uma instalação conecta Tailor aos adaptadores detectados e disponibiliza as skills de comando em ~/.agents/skills/. Arquivos de integração como AGENTS.md indicam à ferramenta onde encontrar as instruções do repositório.",
      "Una instalación conecta Tailor con los adaptadores detectados y ofrece las skills de comandos en ~/.agents/skills/. Archivos de integración como AGENTS.md indican a la herramienta dónde están las instrucciones del repositorio.",
    ],
    items: [
      [
        ["Verified live", "Verificados em uso real", "Verificados en uso real"],
        [
          "Claude Code, Codex, Antigravity CLI, GitHub Copilot CLI, GitHub Copilot in VS Code, and OpenCode. Invoke /tailor in Claude Code, $tailor in Codex, or ask your agent to use the Tailor skill.",
          "Claude Code, Codex, Antigravity CLI, GitHub Copilot CLI, GitHub Copilot no VS Code e OpenCode. Invoque /tailor no Claude Code, $tailor no Codex ou peça ao agente para usar a skill do Tailor.",
          "Claude Code, Codex, Antigravity CLI, GitHub Copilot CLI, GitHub Copilot en VS Code y OpenCode. Invoca /tailor en Claude Code, $tailor en Codex o pide al agente que use la skill de Tailor.",
        ],
      ],
      [
        [
          "Experimental adapters",
          "Adaptadores experimentais",
          "Adaptadores experimentales",
        ],
        [
          "Cursor and Gemini CLI have dedicated adapters validated against their documentation. Live validation is open to contributors.",
          "Cursor e Gemini CLI têm adaptadores dedicados validados pela documentação. A verificação em uso real está aberta a contribuições.",
          "Cursor y Gemini CLI tienen adaptadores dedicados validados con su documentación. Los colaboradores pueden aportar pruebas de uso real.",
        ],
      ],
      [
        [
          "Agent Skills compatible",
          "Compatíveis com Agent Skills",
          "Compatibles con Agent Skills",
        ],
        [
          "Windsurf, Cline, Roo Code, Kiro, JetBrains Junie, and other tools can use the universal skills and project bridge. Model and delegation controls depend on the host.",
          "Windsurf, Cline, Roo Code, Kiro, JetBrains Junie e outras ferramentas podem usar as skills universais e a integração do projeto. Os controles de modelo e delegação dependem da ferramenta.",
          "Windsurf, Cline, Roo Code, Kiro, JetBrains Junie y otras herramientas pueden usar las skills universales y la integración del proyecto. Los controles de modelo y delegación dependen de la herramienta.",
        ],
      ],
    ],
    references: ["compatibility"],
  },
  "ai-commands": {
    icon: "conversation",
    title: ["AI commands", "Comandos no agente", "Comandos en el agente"],
    intro: [
      "Run these skills in the AI conversation with your project open. Use the command discovery or invocation syntax that your host supports.",
      "Execute estas skills na conversa com o agente, com o projeto aberto. Use a forma de invocação disponível na sua ferramenta.",
      "Ejecuta estas skills en la conversación con el agente, con el proyecto abierto. Usa la forma de invocación disponible en tu herramienta.",
    ],
    items: [
      [
        "tailor",
        [
          "Read-only project status and next step.",
          "Consulta o estado do projeto e recomenda o próximo passo.",
          "Consulta el estado del proyecto y recomienda el siguiente paso.",
        ],
      ],
      [
        "tailor-new-project",
        [
          "Interviews for the product, brand, stack and delivery, then builds a runnable scaffold with quality checks.",
          "Conduz a entrevista sobre produto, marca, stack e entrega, e prepara uma estrutura inicial executável com verificações.",
          "Entrevista sobre producto, marca, tecnología y entrega, y prepara una base ejecutable con comprobaciones.",
        ],
      ],
      [
        "tailor-adopt-project",
        [
          "Maps an existing repository and records the confirmed baseline in .tailor/.",
          "Mapeia um repositório existente e registra a base confirmada em .tailor/.",
          "Examina un repositorio existente y registra la base confirmada en .tailor/.",
        ],
      ],
      [
        "tailor-add-feature",
        [
          "Defines the new flow and acceptance criteria, then plans, implements, reviews and saves.",
          "Define o novo fluxo e os critérios de aceite, então planeja, implementa, revisa e salva.",
          "Define el flujo nuevo y los criterios de aceptación, después planifica, implementa, revisa y guarda.",
        ],
      ],
      [
        "tailor-change-feature",
        [
          "Finds the affected feature in the recent-first index, confirms the change and updates the verification evidence. Bugs begin with a failing test.",
          "Encontra a funcionalidade no índice que prioriza alterações recentes, confirma a mudança e atualiza as evidências. Correções começam com um teste que reproduz o erro.",
          "Busca la funcionalidad en el índice que prioriza los cambios recientes, confirma el cambio y actualiza las evidencias. Las correcciones empiezan con una prueba que reproduce el error.",
        ],
      ],
      [
        "tailor-remove-feature",
        [
          "Maps impact on code, data, dependencies and skills. Requires explicit approval before removal and a backup and migration guide for destructive data changes.",
          "Mapeia impactos em código, dados, dependências e skills. Exige aprovação explícita para remover e um guia de backup e migração para mudanças destrutivas de dados.",
          "Identifica el impacto en código, datos, dependencias y skills. Requiere aprobación explícita para eliminar y una guía de copia y migración para cambios destructivos de datos.",
        ],
      ],
      [
        "tailor-resume-session",
        [
          "Continues from the local checkpoint, including from another supported tool on the same computer.",
          "Retoma do checkpoint local, inclusive em outra ferramenta compatível no mesmo computador.",
          "Continúa desde el punto de control local, incluso en otra herramienta compatible del mismo equipo.",
        ],
      ],
      [
        "tailor-update-stack",
        [
          "Audits the actual stack against the LTS policy and applies approved upgrades with regression checks.",
          "Confere a stack real com a política de LTS e aplica as atualizações aprovadas com verificações de regressão.",
          "Contrasta la tecnología real con la política LTS y aplica las actualizaciones aprobadas con comprobaciones de regresión.",
        ],
      ],
      [
        "tailor-update-skills",
        [
          "Refreshes existing project technology and style skills from official sources.",
          "Atualiza as skills de tecnologia e estilo já adotadas no projeto a partir de fontes oficiais.",
          "Actualiza las skills de tecnología y estilo que el proyecto ya adoptó a partir de fuentes oficiales.",
        ],
      ],
      [
        "tailor-preferences",
        [
          "Shows or changes machine settings and, in an initialized project, repository preferences.",
          "Mostra ou altera configurações do computador e, em um projeto inicializado, preferências do repositório.",
          "Muestra o cambia opciones del equipo y, dentro de un proyecto inicializado, preferencias del repositorio.",
        ],
      ],
    ],
    references: ["protocol"],
  },
  preferences: {
    icon: "control",
    title: [
      "Machine and project preferences",
      "Preferências do computador e do projeto",
      "Preferencias del equipo y del proyecto",
    ],
    intro: [
      "Use tailor-preferences to change how Tailor communicates, which optional integrations it uses and how the open project saves finished changes.",
      "Use tailor-preferences para mudar como Tailor se comunica, quais integrações opcionais usa e como o projeto aberto salva alterações concluídas.",
      "Usa tailor-preferences para cambiar cómo se comunica Tailor, qué integraciones opcionales usa y cómo guarda cambios el proyecto abierto.",
    ],
    items: [
      [
        ["Machine", "Computador", "Equipo"],
        [
          "Choose layperson or professional explanations, enable the reusable skill catalog, or manage optional MCP integrations. Profile and catalog settings survive updates in $TAILOR_HOME/preferences.json. Tailor follows the language of the current conversation.",
          "Escolha explicações para leigos ou profissionais, ative o catálogo reutilizável de skills ou gerencie integrações MCP opcionais. O perfil e o catálogo ficam em $TAILOR_HOME/preferences.json e persistem após atualizações. Tailor segue o idioma da conversa atual.",
          "Elige explicaciones para principiantes o profesionales, activa el catálogo reutilizable de skills o gestiona integraciones MCP opcionales. El perfil y el catálogo se guardan en $TAILOR_HOME/preferences.json y persisten tras las actualizaciones. Tailor sigue el idioma de la conversación actual.",
        ],
      ],
      [
        ["Project", "Projeto", "Proyecto"],
        [
          "Choose direct saves to the detected default branch or a branch per change, and set the main README audience: end user, developer, operator, or contributor. Project settings are tracked in .tailor/state.json. The save-mode setting replaces the former tailor-save-mode skill.",
          "Escolha salvar direto na branch padrão detectada ou em uma branch por alteração e defina o público principal do README: usuário final, desenvolvedor, operador ou colaborador. As preferências do projeto são versionadas em .tailor/state.json. A configuração de salvamento substitui a antiga skill tailor-save-mode.",
          "Elige si guardar directamente en la rama predeterminada detectada o en una rama por cambio, y define la audiencia del README: usuarios finales, desarrolladores, operadores o colaboradores. Las preferencias del proyecto se versionan en .tailor/state.json. Este ajuste de guardado reemplaza la antigua skill tailor-save-mode.",
        ],
      ],
    ],
    references: ["preferences", "interventions"],
  },
  "agent-roles": {
    icon: "plan",
    title: [
      "Models, tasks and review",
      "Modelos, tarefas e revisão",
      "Modelos, tareas y revisión",
    ],
    intro: [
      "A change moves through six steps: check the project, interview, plan, implement, review, and save. Tailor uses two model tiers at the highest usable effort each host supports, avoiding ultra-extreme burn-rate families (astra, fable, carbon).",
      "Uma alteração passa por seis etapas: verificar o projeto, entrevistar, planejar, implementar, revisar e salvar. O Tailor usa dois níveis de modelo no maior esforço suportado pela ferramenta, evitando famílias de consumo extremo (astra, fable, carbon).",
      "Un cambio pasa por seis etapas: comprobar el proyecto, entrevistar, planificar, implementar, revisar y guardar. Tailor usa dos niveles de modelo al mayor esfuerzo disponible en la herramienta, evitando familias de consumo extremo (astra, fable, carbon).",
    ],
    items: [
      [
        "plan",
        [
          "Uses a senior model to turn agreed requirements into small, verifiable tasks and independently review the actual Git diff, quality checks and acceptance evidence. Heavy commands verify the active model at startup (Claude Code auto-selects opus via skill frontmatter; tailor and tailor-preferences skip the guard).",
          "Usa um modelo sênior para transformar requisitos acordados em tarefas pequenas e verificáveis e revisar de forma independente o diff real do Git, as verificações de qualidade e as evidências de aceite. Comandos pesados conferem o modelo ativo na largada (o Claude Code seleciona opus automaticamente pelo frontmatter; tailor e tailor-preferences pulam a checagem).",
          "Usa un modelo de mayor capacidad para convertir los requisitos acordados en tareas pequeñas y verificables y revisar de forma independiente el diff real de Git, las comprobaciones y las evidencias. Los comandos pesados verifican el modelo activo al inicio (Claude Code selecciona opus automáticamente vía frontmatter; tailor y tailor-preferences omiten la guarda).",
        ],
      ],
      [
        "execute",
        [
          "Implements and tests bounded tasks with focused briefings (<= 4 KB target), relevant skills, and code examples. Dependencies determine which tasks run in parallel batches, with integration checkpoints only after multi-task parallel batches.",
          "Implementa e testa tarefas acotadas com briefings enxutos (meta <= 4 KB), skills relevantes e o exemplar de código. As dependências definem os lotes paralelos, com verificação de integração apenas ao final de lotes com múltiplas tarefas.",
          "Implementa y prueba tareas acotadas con briefings compactos (meta <= 4 KB), skills pertinentes y ejemplos de código. Las dependencias determinan los lotes paralelos, con punto de integración solo tras lotes con varias tareas.",
        ],
      ],
      [
        "agent / pair / human",
        [
          "A task can be autonomous, collaborative, or owner-only. The plan declares the mode and dependencies, and Tailor identifies any expected human involvement before execution.",
          "Uma tarefa pode ser autônoma, colaborativa ou exclusiva da pessoa responsável pelo projeto. O plano declara modo e dependências, e Tailor indica antes da execução quando precisará da sua participação.",
          "Una tarea puede ser autónoma, colaborativa o exclusiva de la persona responsable. El plan declara el modo y las dependencias, y Tailor indica antes de la ejecución cuándo necesitará tu participación.",
        ],
      ],
    ],
    references: ["tiers", "pipeline"],
  },
  acceptance: {
    icon: "evidence",
    title: [
      "Acceptance criteria and evidence",
      "Critérios de aceite e evidências",
      "Criterios de aceptación y evidencias",
    ],
    intro: [
      "The interview turns intended behavior into agreed, numbered Given/When/Then criteria. Each entry in the feature's verification ledger records the check method, concrete evidence, and verdict.",
      "A entrevista transforma o comportamento esperado em critérios numerados e acordados no formato Dado/Quando/Então. Cada registro de verificação guarda o método, a evidência concreta e o resultado.",
      "La entrevista convierte el comportamiento esperado en criterios numerados y acordados con el formato Dado/Cuando/Entonces. Cada entrada del registro de verificación guarda el método, una evidencia concreta y el veredicto.",
    ],
    items: [
      [
        [
          "Automated evidence",
          "Evidência automatizada",
          "Evidencia automatizada",
        ],
        [
          "Record the exact test or command that ran and passed. A planned test or an unchecked claim leaves the criterion pending and blocks saving.",
          "Registre o teste ou comando exato que rodou e passou. Um teste só planejado ou uma afirmação sem verificação deixa o critério pendente e bloqueia o salvamento.",
          "Registra la prueba o el comando exacto que se ejecutó y pasó. Una prueba solo prevista o una afirmación sin comprobar deja el criterio pendiente e impide guardar.",
        ],
      ],
      [
        [
          "Explicit human review",
          "Revisão humana explícita",
          "Revisión humana explícita",
        ],
        [
          "Use human evidence when a criterion requires judgment, such as approving a layout. Tailor pauses when owner approval is required and saves once every agreed criterion has a passed verdict backed by evidence.",
          "Use evidência humana quando um critério exigir julgamento, como na aprovação de um layout. Tailor pausa quando precisa da sua aprovação e salva quando todos os critérios acordados passaram e têm evidências.",
          "Usa evidencia humana cuando un criterio requiera juicio, como al aprobar una composición visual. Tailor hace una pausa cuando requiere tu aprobación y guarda cuando todos los criterios acordados tienen un resultado favorable y evidencias.",
        ],
      ],
    ],
    example: [
      "Illustrative verification entry\nAC-1 · Given a full workshop, when a visitor joins the waitlist, then a confirmation appears.\nMethod: automated\nEvidence: waitlist.spec.ts — confirms enrollment for a full workshop\nVerdict: passed",
      "Exemplo de registro de verificação\nAC-1 · Dada uma oficina lotada, quando alguém entra na lista de espera, então aparece uma confirmação.\nMétodo: automatizado\nEvidência: waitlist.spec.ts — confirma a inscrição para uma oficina lotada\nResultado: aprovado",
      "Ejemplo de registro de verificación\nAC-1 · Dado un taller completo, cuando alguien se anota en la lista de espera, aparece una confirmación.\nMétodo: automatizado\nEvidencia: waitlist.spec.ts — confirma la inscripción en un taller completo\nVeredicto: aprobado",
    ],
    references: ["feature", "pipeline"],
  },
  "project-memory": {
    icon: "branch",
    title: [
      "Project memory and session resume",
      "Memória do projeto e retomada",
      "Memoria del proyecto y reanudación",
    ],
    intro: [
      "Portable project decisions live beside the code under strict token budgets. In-progress work stays local on the current machine so any compatible AI tool can resume the active task.",
      "As decisões portáteis do projeto vivem ao lado do código sob orçamentos rígidos de contexto. O trabalho em andamento fica local nesta máquina para qualquer ferramenta compatível retomar a tarefa ativa.",
      "Las decisiones portables del proyecto viven junto al código bajo presupuestos estrictos de contexto. El trabajo en curso queda en local para que cualquier herramienta compatible retome la tarea activa.",
    ],
    items: [
      [
        ".tailor/project.md",
        [
          "Tracks business goals, stack, architecture, delivery, pending work, and a 1-line most-recent-first feature index (Top 10 lookup with exact-match shortcut in tailor-change-feature). Capped at 16 KB with a rolling 20-row history; older history lives in Git.",
          "Reúne objetivos, stack, arquitetura, entrega, pendências e um índice compacto de 1 linha por funcionalidade ordenado pela mais recente (busca Top 10 com atalho exato em tailor-change-feature). Limite de 16 KB e histórico móvel das últimas 20 linhas; o restante fica no Git.",
          "Recoge objetivos, tecnología, arquitectura, entrega, pendientes y un índice de 1 línea por función ordenado de la más reciente a la anterior (búsqueda Top 10 con atajo exacto en tailor-change-feature). Límite de 16 KB e historial móvil de 20 filas; lo anterior queda en Git.",
        ],
      ],
      [
        ".tailor/features/ · decisions/ · exemplar.md",
        [
          "Feature files hold flows, acceptance criteria and verification ledgers. Architecture decision records (ADRs) explain approved technology or design choices. The exemplar points to representative project code.",
          "Os arquivos de funcionalidades contêm fluxos, critérios de aceite e registros de verificação. Registros de decisão arquitetural (ADRs) explicam escolhas de tecnologia ou design aprovadas. O exemplar aponta para código de referência do projeto.",
          "Los archivos de funciones contienen flujos, criterios de aceptación y registros de verificación. Los ADR explican las decisiones aprobadas de tecnología o diseño. El ejemplar apunta al código de referencia del proyecto.",
        ],
      ],
      [
        ".tailor/session/",
        [
          "Git ignores the session directory. The lock, interview, plan, and checkpoint (<= 8 KB, tracking activeTask) capture local progress while worker briefings stay <= 4 KB. Invoke tailor-resume-session in the same checkout on the same computer, including in another supported AI tool.",
          "O Git ignora a pasta da sessão. O lock, a entrevista, o plano e o checkpoint (<= 8 KB, registrando activeTask) salvam o progresso local enquanto briefings de execução ficam <= 4 KB. Invoque tailor-resume-session no mesmo checkout e computador, inclusive em outra ferramenta compatível.",
          "Git ignora la carpeta de sesión. El bloqueo, la entrevista, el plan y el punto de control (<= 8 KB, registrando activeTask) guardan el progreso local mientras los briefings se mantienen <= 4 KB. Invoca tailor-resume-session en el mismo checkout y equipo, incluso desde otra herramienta compatible.",
        ],
      ],
    ],
    references: ["state", "resume"],
  },
  "skill-levels": {
    icon: "layers",
    title: [
      "Skill levels and provenance",
      "Níveis de skills e procedência",
      "Niveles de skills y procedencia",
    ],
    intro: [
      "A skill is a set of instructions the agent loads for a particular job. Tailor routes guidance on demand by phase, technology, and feature so unused platforms cost zero tokens.",
      "Uma skill é um conjunto de instruções que o agente carrega para uma tarefa específica. O Tailor carrega orientações sob demanda por etapa, tecnologia e funcionalidade para que plataformas não usadas custem zero tokens.",
      "Una skill es un conjunto de instrucciones que el agente carga para una tarea concreta. Tailor selecciona guías bajo demanda por etapa, tecnología y función para que las plataformas no usadas cuesten cero tokens.",
    ],
    items: [
      [
        ["1 · Global", "1 · Global", "1 · Global"],
        [
          "Tailor-authored policies and unmodified vendored upstream guidance ship with the tool and load only when relevant. Vendored copies are pinned in vendor.lock.",
          "As políticas próprias do Tailor e as orientações de terceiros sem modificação acompanham a ferramenta e carregam só quando pertinentes. Cópias de terceiros ficam pinadas em vendor.lock.",
          "Las políticas propias de Tailor y las guías de terceros sin modificar vienen con la herramienta y se cargan solo cuando aplican. Las copias se fijan en vendor.lock.",
        ],
      ],
      [
        [
          "2 · Technology and style",
          "2 · Tecnologia e estilo",
          "2 · Tecnología y estilo",
        ],
        [
          "Scoped to the project. Sourced strictly from each technology owner’s official skill or live official documentation for the exact latest LTS/STS release (never written from model memory), vetted for security, and pinned in SOURCE.md. Multi-item approvals (2+ skills) offer condensed or one-by-one review on the spot.",
          "Com escopo de projeto. Obtidas exclusivamente da skill oficial do mantenedor ou da documentação oficial atual para a versão LTS/STS exata (nunca da memória do modelo), auditadas por segurança e pinadas em SOURCE.md. Aprovações múltiplas (2+ skills) oferecem revisão condensada ou item a item na hora.",
          "Con alcance de proyecto. Obtenidas únicamente de la skill oficial del mantenedor o de la documentación oficial vigente para la versión LTS/STS exacta (nunca de memoria del modelo), auditadas por seguridad y fijadas en SOURCE.md. Con 2+ skills se ofrece revisión condensada o una a una al instante.",
        ],
      ],
      [
        ["3 · Business", "3 · Negócio", "3 · Negocio"],
        [
          "Domain terms, rules, and entities come from the interview. They are maintained in .tailor/skills/business/ as features change.",
          "Termos, regras e entidades do domínio vêm da entrevista. Eles são mantidos em .tailor/skills/business/ à medida que as funcionalidades mudam.",
          "Los términos, reglas y entidades del dominio salen de la entrevista. Se mantienen en .tailor/skills/business/ a medida que cambian las funcionalidades.",
        ],
      ],
      [
        ["Local catalog", "Catálogo local", "Catálogo local"],
        [
          "Opt in to reuse vetted open-license technology skills across projects on the same machine. The catalog checks SHA-256 integrity and uses a 30-day freshness window. Reused entries still require project approval. Style, business, and restricted-license skills stay outside the catalog.",
          "Ative o catálogo para reutilizar skills de tecnologia avaliadas e de licença aberta em projetos do mesmo computador. O catálogo verifica a integridade SHA-256 e usa uma janela de atualização de 30 dias. Cada projeto ainda exige aprovação da skill. Skills de estilo, negócio e licença restrita ficam fora do catálogo.",
          "Activa el catálogo para reutilizar skills de tecnología revisadas y con licencia abierta en proyectos del mismo equipo. El catálogo verifica la integridad SHA-256 y usa una ventana de vigencia de 30 días. La reutilización sigue exigiendo aprobación por proyecto. Las skills de estilo, negocio y licencia restringida quedan fuera.",
        ],
      ],
    ],
    references: ["skills", "catalog"],
  },
  "bundled-skills": {
    icon: "design",
    title: [
      "Bundled skill sources",
      "Fontes das skills incluídas",
      "Fuentes de las skills incluidas",
    ],
    intro: [
      "Inspect the 9 Tailor-authored skills (skills/own/) and the unmodified upstream groups pinned in vendor.lock.",
      "Consulte as 9 skills próprias do Tailor (skills/own/) e as coleções externas sem modificação pinadas em vendor.lock.",
      "Consulta las 9 skills propias de Tailor (skills/own/) y las colecciones externas sin modificar fijadas en vendor.lock.",
    ],
    items: [
      [
        ["Engineering", "Engenharia", "Ingeniería"],
        [
          "Tailor ships its own skills for policies, design patterns, testing strategy, CLI design, data modeling/migrations, and resilience/integrations, paired with 19 curated Addy Osmani skills for interviewing, planning, implementation, review, CI/CD, and release.",
          "O Tailor traz skills próprias de políticas, padrões de projeto, estratégia de testes, design de CLI, modelagem/migrações de dados e resiliência/integrações, somadas a 19 skills curadas de Addy Osmani para entrevista, planejamento, implementação, revisão, CI/CD e lançamento.",
          "Tailor incluye skills propias de políticas, patrones de diseño, pruebas, CLI, modelado/migraciones y resiliencia/integraciones, junto con 19 skills curadas de Addy Osmani para entrevista, planificación, implementación, revisión, CI/CD y lanzamiento.",
        ],
        ["addy"],
      ],
      [
        ["Security", "Segurança", "Seguridad"],
        [
          "Tailor's secure coding skill aligns with OWASP ASVS 5.0, API Top 10, MASVS v2.1, personal data, and threat modeling. Seven Trail of Bits skills cover differential review, insecure defaults, sharp edges, supply-chain auditing, vulnerability triage, and open sourcing.",
          "A skill de código seguro do Tailor segue OWASP ASVS 5.0, API Top 10, MASVS v2.1, dados pessoais e modelagem de ameaças. Sete skills da Trail of Bits cobrem revisão diferencial, padrões inseguros, casos críticos, auditoria de cadeia de suprimentos, triagem de vulnerabilidades e abertura de código.",
          "La skill de código seguro de Tailor sigue OWASP ASVS 5.0, API Top 10, MASVS v2.1, datos personales y modelado de amenazas. Siete skills de Trail of Bits cubren revisión diferencial, valores inseguros, casos críticos, cadena de suministro, clasificación de vulnerabilidades y open sourcing.",
        ],
        ["owasp", "trailOfBits"],
      ],
      [
        [
          "Design and interaction",
          "Design e interação",
          "Diseño e interacción",
        ],
        [
          "Anthropic’s frontend-design covers visual direction, Vercel’s web-design-guidelines covers web interface checks, and 14 Emil Kowalski skills cover interaction polish, motion, gestures, mobile web, prototyping, and UI review.",
          "frontend-design da Anthropic cobre direção visual, web-design-guidelines da Vercel cobre diretrizes de interface web e 14 skills de Emil Kowalski cobrem acabamento de interação, animações, gestos, web mobile, prototipagem e revisão de UI.",
          "frontend-design de Anthropic cubre dirección visual, web-design-guidelines de Vercel cubre interfaz web y 14 skills de Emil Kowalski abarcan interacción, movimiento, gestos, web móvil, prototipado y revisión de UI.",
        ],
        ["anthropic", "vercel", "emil"],
      ],
      [
        ["Web quality", "Qualidade web", "Calidad web"],
        [
          "Addy Osmani’s web-quality skills cover WCAG 2.2 accessibility and Core Web Vitals, alongside Tailor’s platform-accessibility (WCAG2ICT) and pinned offline Google Chrome modern-web-guidance for HTML, CSS, forms, dialogs, and browser APIs.",
          "As skills web-quality de Addy Osmani cobrem acessibilidade WCAG 2.2 e Core Web Vitals, junto de platform-accessibility (WCAG2ICT) do Tailor e do guia offline pinado modern-web-guidance do Google Chrome para HTML, CSS, formulários, diálogos e APIs do navegador.",
          "Las skills web-quality de Addy Osmani cubren accesibilidad WCAG 2.2 y Core Web Vitals, junto a platform-accessibility (WCAG2ICT) de Tailor y la guía offline modern-web-guidance de Google Chrome para HTML, CSS, formularios, diálogos y APIs.",
        ],
        ["webQuality", "chrome"],
      ],
    ],
    references: ["pins"],
  },
  integrations: {
    icon: "change",
    title: [
      "Optional MCP integrations",
      "Integrações MCP opcionais",
      "Integraciones MCP opcionales",
    ],
    intro: [
      "The core workflow requires zero MCP servers. Enable integrations explicitly in tailor-preferences or when Tailor offers them on your first project.",
      "O fluxo principal não exige servidores MCP. Ative integrações explicitamente em tailor-preferences ou quando Tailor oferecer a opção no primeiro projeto.",
      "El flujo principal funciona sin servidores MCP. Activa las integraciones explícitamente en tailor-preferences o cuando Tailor las ofrezca en el primer proyecto.",
    ],
    items: [
      [
        "Chrome DevTools",
        [
          "The catalog pins chrome-devtools-mcp@1.16.0 and launches it with --no-usage-statistics. An agent can use it for browser checks in supported hosts. Projects can also use their local browser test runner.",
          "O catálogo fixa chrome-devtools-mcp@1.16.0 e o inicia com --no-usage-statistics. O agente pode usá-lo para verificações no navegador em ferramentas compatíveis. Projetos também podem usar seu próprio executor de testes de navegador.",
          "El catálogo fija chrome-devtools-mcp@1.16.0 y lo inicia con --no-usage-statistics. El agente puede usarlo para comprobaciones en el navegador con herramientas compatibles. Los proyectos también pueden usar su propio ejecutor de pruebas de navegador.",
        ],
      ],
      [
        [
          "Configuration and reload",
          "Configuração e recarga",
          "Configuración y recarga",
        ],
        [
          "Tailor writes native configuration for detected adapters and tracks the entries it manages. Existing same-name entries you manage are preserved. Start a new AI session after changing an integration.",
          "Tailor grava a configuração nativa dos adaptadores detectados e acompanha as entradas sob sua gestão. Entradas de mesmo nome que você gerencia são preservadas. Abra uma nova sessão de IA depois de mudar uma integração.",
          "Tailor escribe la configuración nativa de los adaptadores detectados y registra las entradas que gestiona. Conserva las que tú gestionas aunque tengan el mismo nombre. Abre una nueva sesión de IA tras cambiar una integración.",
        ],
      ],
    ],
    references: ["mcp"],
  },
  "quality-and-memory": {
    icon: "shield",
    title: [
      "Quality gates and trust",
      "Verificações de qualidade e confiança",
      "Controles de calidad y confianza",
    ],
    intro: [
      "A finished change has a readable diff, green project checks, and evidence for the approved behavior. Tailor uses the project's stack, tooling, and representative code to guide review.",
      "Uma mudança concluída tem um diff legível, verificações do projeto aprovadas e evidências do comportamento acordado. Tailor usa a stack, as ferramentas e o código de referência do projeto para orientar a revisão.",
      "Un cambio terminado tiene un diff legible, comprobaciones del proyecto aprobadas y evidencias del comportamiento acordado. Tailor usa la tecnología, las herramientas y el código de referencia del proyecto para guiar la revisión.",
    ],
    items: [
      [
        [
          "Build, analyze, test",
          "Compilar, analisar e testar",
          "Compilar, analizar y probar",
        ],
        [
          "The gate checks formatting, a clean locked dependency install, compilation and analyzers with warnings treated as errors, and the test suite. The project uses supported stable technologies, with LTS preferred.",
          "As verificações incluem formatação, instalação limpa de dependências com lockfile, compilação e análise com avisos tratados como erros e a suíte de testes. O projeto usa tecnologias estáveis com suporte, priorizando LTS.",
          "Los controles incluyen formato, instalación limpia de dependencias con lockfile, compilación y análisis con avisos tratados como errores, y la suite de pruebas. El proyecto usa tecnologías estables con soporte y prioriza LTS.",
        ],
      ],
      [
        ["Review the change", "Revisar a alteração", "Revisar el cambio"],
        [
          "The reviewer checks the actual Git diff, correctness, readability, accessibility and security. For projects with scanners, OSV-Scanner checks dependencies and Gitleaks scans for exposed secrets.",
          "A revisão verifica o diff real do Git, correção, legibilidade, acessibilidade e segurança. Em projetos com scanners, OSV-Scanner verifica dependências e Gitleaks busca segredos expostos.",
          "La revisión comprueba el diff real de Git, la corrección, la legibilidad, la accesibilidad y la seguridad. En proyectos con analizadores, OSV-Scanner comprueba dependencias y Gitleaks busca secretos expuestos.",
        ],
        ["osv", "gitleaks"],
      ],
      [
        [
          "Owner controls",
          "Controle com quem mantém o projeto",
          "Control de quien mantiene el proyecto",
        ],
        [
          "Tailor collects zero telemetry. Protected explicit gates — brand approval (3 lightweight logo directions before final SVGs), removals/destructive data changes, machine permissions, protected Git boundaries, and per-project Level 2 skill consent — are never skipped. You manage accounts, credentials, and production deployment in your own tools.",
          "O Tailor coleta zero telemetria. Portões protegidos — aprovação de marca (3 direções leves de logo antes dos SVGs finais), remoções e mudanças destrutivas de dados, permissões de máquina, limites protegidos de Git e consentimento de skills Nível 2 — nunca são pulados. Contas, credenciais e deploy em produção ficam sempre nas suas ferramentas.",
          "Tailor recoge cero telemetría. Las puertas protegidas — aprobación de marca (3 direcciones ligeras antes de los SVGs finales), eliminaciones y cambios destructivos de datos, permisos del equipo, límites protegidos de Git y consentimiento de skills Nivel 2 — nunca se omiten. Cuentas, credenciales y despliegue permanecen en tus herramientas.",
        ],
      ],
    ],
    references: ["pipeline", "security"],
  },
  delivery: {
    icon: "branch",
    title: [
      "Git, CI and deployment",
      "Git, CI e entrega",
      "Git, CI y despliegue",
    ],
    intro: [
      "Tailor records how the repository is managed and how the product reaches users. Repository policy controls saving and validation. Your delivery target controls the deployment workflow.",
      "Tailor registra como o repositório é gerenciado e como o produto chega às pessoas. A política do repositório orienta o salvamento e a validação. O destino do produto orienta o fluxo de publicação.",
      "Tailor registra cómo se gestiona el repositorio y cómo llega el producto a sus usuarios. La política del repositorio rige el guardado y la validación. El destino del producto determina el flujo de despliegue.",
    ],
    items: [
      [
        ["Save using Git", "Salvar com Git", "Guardar con Git"],
        [
          "Direct mode commits on the detected default branch and pushes when a remote exists. Branch mode creates tailor/<type>/<slug> from the default branch and pushes it for you to open a PR or MR. Tailor uses Conventional Commits and keeps sessions out of version control.",
          "O modo direto cria o commit na branch padrão detectada e envia se houver um remoto. O modo por branch cria tailor/<type>/<slug> a partir da branch padrão e envia para você abrir um PR ou MR. Tailor usa Conventional Commits e mantém as sessões fora do controle de versão.",
          "El modo directo crea el commit en la rama predeterminada detectada y lo sube si hay un remoto. El modo por rama crea tailor/<type>/<slug> desde la rama predeterminada y la sube para que abras un PR o MR. Tailor usa Conventional Commits y deja las sesiones fuera del control de versiones.",
        ],
      ],
      [
        [
          "Validate a clean checkout",
          "Validar um checkout limpo",
          "Validar un checkout limpio",
        ],
        [
          "New scaffolds verify a locked install and build or startup before feature work. Hosted CI repeats the local checks without deployment credentials. Actions and containers are pinned to verified commits or digests when supported.",
          "Uma estrutura inicial nova verifica a instalação com lockfile e a compilação ou inicialização antes das funcionalidades. O CI remoto repete as verificações locais sem credenciais de publicação. Actions e containers são fixados em commits ou digests verificados quando a plataforma permite.",
          "Un proyecto nuevo verifica la instalación con lockfile y la compilación o el arranque antes de añadir funcionalidades. La CI remota repite las comprobaciones locales sin credenciales de despliegue. Las acciones y los contenedores se fijan a commits o digests verificados si la plataforma lo permite.",
        ],
      ],
      [
        [
          "Prepare the release",
          "Preparar a publicação",
          "Preparar la publicación",
        ],
        [
          "Tailor prepares a gated deployment workflow, a deployment guide for the selected destination, Keep a Changelog CHANGELOG.md conventions with annotated SemVer release tags, and a provider-mapped repository protection guide (docs/repository.md) when a remote exists. You configure secrets and trigger releases.",
          "O Tailor prepara um fluxo de publicação separado, um guia para o destino escolhido, convenções Keep a Changelog em CHANGELOG.md com tags SemVer anotadas e um guia de proteção do repositório mapeado ao provedor (docs/repository.md) quando há remoto. Você configura segredos e dispara o lançamento.",
          "Tailor prepara un flujo de despliegue separado, una guía para el destino elegido, convenciones Keep a Changelog en CHANGELOG.md con etiquetas SemVer anotadas y una guía de protección del repositorio (docs/repository.md) cuando existe remoto. Tú configuras secretos y lanzas la publicación.",
        ],
      ],
    ],
    references: ["gitPolicy", "ci", "repoGuide"],
  },
  troubleshooting: {
    icon: "test",
    title: ["Troubleshooting", "Solução de problemas", "Solución de problemas"],
    intro: [
      "Start with the symptom below. If you need help, compare your installation with the compatibility matrix and include the exact error plus your local version report.",
      "Comece pelo sintoma abaixo. Se precisar de ajuda, confira a instalação na matriz de compatibilidade e inclua a mensagem de erro exata e o diagnóstico local de versão.",
      "Empieza por el síntoma de abajo. Si necesitas ayuda, contrasta tu instalación con la matriz de compatibilidad e incluye el error exacto y el diagnóstico local de versión.",
    ],
    items: [
      [
        [
          "CLI or skill missing",
          "CLI ou skill ausente",
          "Falta la CLI o la skill",
        ],
        [
          "Open a new terminal to pick up PATH changes and run tailor version --report. If you installed an AI tool afterwards, run tailor install to refresh the links and reopen the AI session.",
          "Abra um novo terminal para carregar as mudanças no PATH e execute tailor version --report. Se instalou uma ferramenta de IA depois, execute tailor install para atualizar os links e reabra a sessão de IA.",
          "Abre un terminal nuevo para cargar los cambios en PATH y ejecuta tailor version --report. Si instalaste una herramienta de IA más tarde, ejecuta tailor install para actualizar los enlaces y vuelve a abrir la sesión de IA.",
        ],
      ],
      [
        [
          "Model or session interruption",
          "Interrupção de modelo ou sessão",
          "Interrupción del modelo o de la sesión",
        ],
        [
          "When the startup guard names a different model, follow the host-specific switch instructions. For an interrupted change, reopen the same checkout on this computer and run tailor-resume-session. An active lock preserves the previous work pending your choice to resume or discard it.",
          "Quando a verificação inicial indicar outro modelo, siga as instruções de troca para sua ferramenta. Para uma mudança interrompida, reabra o mesmo checkout neste computador e execute tailor-resume-session. Um lock ativo preserva o trabalho anterior enquanto você decide retomar ou descartá-lo.",
          "Cuando la comprobación inicial indique otro modelo, sigue las instrucciones de cambio para tu herramienta. Para un cambio interrumpido, vuelve a abrir el mismo checkout en este equipo y ejecuta tailor-resume-session. El bloqueo activo conserva el trabajo anterior mientras decides si reanudarlo o descartarlo.",
        ],
      ],
      [
        [
          "A check or push fails repeatedly",
          "Uma verificação ou push falha repetidamente",
          "Una comprobación o un push falla repetidamente",
        ],
        [
          "After two unsuccessful fixes, Tailor stops with a standardized 4-part recovery summary: where it stopped, what already passed, the cause or blocker, and your recovery options. If a tool sandbox blocks Git commits or hooks, Tailor prints the exact local commands to run in your own terminal.",
          "Após duas tentativas de correção sem sucesso, o Tailor para com um resumo padronizado em 4 partes: onde parou, o que já passou, a causa ou bloqueio e as opções de recuperação. Se o sandbox da ferramenta bloquear commits ou hooks do Git, o Tailor mostra os comandos exatos para você rodar no seu terminal.",
          "Tras dos intentos fallidos, Tailor se detiene con un resumen estandarizado en 4 partes: dónde paró, qué ya pasó, la causa o bloqueo y las opciones de recuperación. Si el sandbox de la herramienta bloquea commits o hooks de Git, Tailor entrega los comandos exactos para tu terminal.",
        ],
      ],
    ],
    references: ["interventions", "resume", "compatibility"],
  },
  "open-source": {
    icon: "output",
    title: [
      "Open-source projects",
      "Projetos de código aberto",
      "Proyectos de código abierto",
    ],
    intro: [
      "Tailor is MIT-licensed. Your own project can be local, private, or public. Product availability, source visibility, and licensing are independent decisions in the project interview.",
      "Tailor usa a licença MIT. Seu próprio projeto pode ficar local, privado ou público. Disponibilidade do produto, visibilidade do código e licenciamento são decisões independentes na entrevista.",
      "Tailor tiene licencia MIT. Tu propio proyecto puede ser local, privado o público. La disponibilidad del producto, la visibilidad del código y la licencia son decisiones independientes en la entrevista.",
    ],
    items: [
      [
        ["Community files", "Arquivos da comunidade", "Archivos de comunidad"],
        [
          "For a new or adopted open-source repository, Tailor offers missing community files for your approval: a license, contributor guide, security policy, support routes and issue templates. ACCESSIBILITY.md and CODEOWNERS are optional where relevant.",
          "Para um repositório aberto novo ou adotado, Tailor oferece os arquivos de comunidade que faltam para sua aprovação: licença, guia de contribuição, política de segurança, canais de suporte e modelos de issues. ACCESSIBILITY.md e CODEOWNERS são opcionais quando fizerem sentido.",
          "Para un repositorio abierto nuevo o adoptado, Tailor ofrece los archivos de comunidad que faltan para tu aprobación: licencia, guía de contribución, política de seguridad, canales de soporte y plantillas de issues. ACCESSIBILITY.md y CODEOWNERS son opcionales cuando correspondan.",
        ],
      ],
      [
        [
          "An audience-first README",
          "README pensado para seu público",
          "README pensado para su audiencia",
        ],
        [
          "Tailor recommends a primary reader and verifies commands, links and availability claims. On adoption it preserves the existing wording and proposes changes within the agreed scope.",
          "Tailor recomenda um público principal e verifica comandos, links e afirmações sobre disponibilidade. Ao adotar um projeto, preserva o texto existente e propõe mudanças dentro do escopo acordado.",
          "Tailor recomienda una audiencia principal y comprueba los comandos, enlaces y afirmaciones de disponibilidad. Al adoptar un proyecto, conserva el texto existente y propone cambios dentro del alcance acordado.",
        ],
      ],
    ],
    references: ["community"],
  },
};

const localeIndex: Record<SiteLocale, 0 | 1 | 2> = { en: 0, "pt-BR": 1, es: 2 };
const metadata = {
  en: {
    versionLabel: "Reference",
    version: "v2.0.0",
    description:
      "Technical documentation for Tailor v2.0.0. Install and upgrade, run commands, verify changes, and manage project memory, skills and CI.",
    intro:
      "Complete technical reference for Tailor. Install the CLI, run every command, and inspect how planning, verification ledgers, skills, and project memory work.",
    installation: {
      title: "Install Tailor",
      prerequisite:
        "Requires Git and Node.js LTS (22 or later) with npx. The installer checks both and asks permission before installing or updating prerequisites.",
      details:
        "Installs into ~/.tailor (%USERPROFILE%\\.tailor on Windows), links detected AI tools plus ~/.agents/skills/, and never overwrites user-owned configs. Behind a proxy, set HTTPS_PROXY (and NO_PROXY if needed) first.",
    },
    contribution: {
      heading: "Contribute to Tailor",
      body: "Report a reproducible bug, improve the docs or help verify an adapter live. Use the private vulnerability reporting route in the security policy for security issues.",
    },
  },
  "pt-BR": {
    versionLabel: "Referência",
    version: "v2.0.0",
    description:
      "Documentação técnica do Tailor v2.0.0. Instalação, atualização, comandos, verificação de alterações, memória de projeto, skills e CI.",
    intro:
      "Referência técnica completa do Tailor. Instale a CLI, explore todos os comandos e veja como funcionam planejamento, registro de evidências, skills e memória de projeto.",
    installation: {
      title: "Instale o Tailor",
      prerequisite:
        "Requer Git e Node.js LTS (22 ou posterior) com npx. O instalador verifica ambos e pede sua autorização antes de instalar ou atualizar pré-requisitos.",
      details:
        "Instala em ~/.tailor (%USERPROFILE%\\.tailor no Windows), conecta as ferramentas de IA detectadas mais ~/.agents/skills/ e nunca sobrescreve configurações suas. Atrás de proxy, defina HTTPS_PROXY (e NO_PROXY se necessário) antes.",
    },
    contribution: {
      heading: "Contribua com o Tailor",
      body: "Relate um erro reproduzível, melhore a documentação ou ajude a verificar um adaptador em uso real. Para problemas de segurança, use o canal privado indicado na política de segurança.",
    },
  },
  es: {
    versionLabel: "Referencia",
    version: "v2.0.0",
    description:
      "Documentación técnica de Tailor v2.0.0. Instalación, actualización, comandos, verificación de cambios, memoria del proyecto, skills y CI.",
    intro:
      "Referencia técnica completa de Tailor. Instala la CLI, consulta todos los comandos y revisa cómo funcionan planificación, registro de evidencias, skills y memoria del proyecto.",
    installation: {
      title: "Instala Tailor",
      prerequisite:
        "Requiere Git y Node.js LTS (22 o posterior) con npx. El instalador comprueba ambos y pide tu autorización antes de instalar o actualizar requisitos.",
      details:
        "Se instala en ~/.tailor (%USERPROFILE%\\.tailor en Windows), vincula las herramientas IA detectadas más ~/.agents/skills/ y nunca sobrescribe tus configuraciones. Con proxy, define HTTPS_PROXY (y NO_PROXY si aplica) antes.",
    },
    contribution: {
      heading: "Contribuye a Tailor",
      body: "Informa de un error reproducible, mejora la documentación o ayuda a verificar un adaptador en uso real. Para problemas de seguridad, usa el canal privado de la política de seguridad.",
    },
  },
};

export function getTechnicalContent(locale: SiteLocale) {
  const index = localeIndex[locale];
  const text = (value: LocalizedText) => value[index];
  return {
    ...metadata[locale],
    title: "Docs",
    sections: sectionIds.map((id) => {
      const { icon, title, intro, items, references, example } = sections[id];
      return {
        id,
        icon,
        title: text(title),
        intro: text(intro),
        items: items.map(([label, description, references]) => ({
          label: typeof label === "string" ? label : text(label),
          description: text(description),
          references,
        })),
        references,
        example: example && text(example),
      };
    }),
  };
}
