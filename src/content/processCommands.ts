import type { SiteLocale } from "../lib/site";
import type { DemoScenario } from "./demo";
import type { ProcessExample, Step } from "./process";

type ExtraWorkflow = Exclude<DemoScenario, "scaffold" | "feature">;

interface ExtraWorkflowData {
  flows: Record<ExtraWorkflow, readonly Step[]>;
  examples: Record<ExtraWorkflow, ProcessExample>;
}

export const extraProcessWorkflows: Record<SiteLocale, ExtraWorkflowData> = {
  "pt-BR": {
    flows: {
      adopt: [
        {
          icon: "layers",
          title: "Mapeie o repositório existente",
          body: "O Tailor lê código, dependências, testes e marca atuais sem alterar nenhum arquivo da aplicação.",
          details:
            "Usa a skill audit-context-building para mapear stack real, arquitetura, funcionalidades entregues e avisos herdados de linter/compilador.",
          skills: ["global"],
        },
        {
          icon: "conversation",
          title: "Confirme cada descoberta",
          body: "O Tailor valida com você o resumo de negócio, as funcionalidades encontradas e o baseline de avisos.",
          details:
            "Uma pergunta por vez com recomendação. Nenhum código de produção é reescrito durante a adoção.",
          skills: ["global", "business"],
        },
        {
          icon: "design",
          title: "Aprove skills oficiais da stack",
          body: "O Tailor busca orientações oficiais da versão atual das tecnologias e cria as regras de negócio.",
          details:
            "Skills Nível 2 auditadas ficam em .tailor/skills/tech/ e style/ com SOURCE.md; regras do domínio vão para .tailor/skills/business/.",
          skills: ["technology", "business"],
        },
        {
          icon: "build",
          title: "Crie memória e bridges das IAs",
          body: "O repositório ganha .tailor/ e arquivos de ponte para Claude Code, Codex, Copilot e demais IAs.",
          details:
            "Grava .tailor/state.json (initialized: true), project.md, features/*.md, AGENTS.md, CLAUDE.md e .github/copilot-instructions.md.",
          skills: ["global", "business"],
        },
        {
          icon: "evidence",
          title: "Valide zero impacto e salve",
          body: "A suíte original roda intacta e a adoção fecha em um commit único, pronta para a próxima feature.",
          details:
            "A primeira tailor-add-feature após a adoção define o código exemplar (.tailor/exemplar.md) e a lista de dívida de legibilidade.",
          skills: ["technology", "business"],
        },
      ],
      change: [
        {
          icon: "history",
          title: "Identifique a funcionalidade afetada",
          body: "O Tailor consulta o índice recente-primeiro e confirma com você qual feature existente vai mudar.",
          details:
            "Lê .tailor/project.md → Features (Top 10), abre features/<slug>.md, carrega o código relacionado e cria o lock da sessão.",
          skills: ["global", "business"],
        },
        {
          icon: "conversation",
          title: "Compare hoje vs. desejado",
          body: "Descreva o ajuste ou bug. O Tailor confirma o que muda, quais telas são tocadas e os novos critérios.",
          details:
            "Registra critérios alterados ou adicionados (AC-N) e sugere pagar dívida de legibilidade ou avisos herdados apenas na área tocada.",
          skills: ["global", "business"],
        },
        {
          icon: "test",
          title: "Reproduza o bug antes de corrigir",
          body: "Em correções de erro, o primeiro passo é um teste automatizado que falha provando o problema.",
          details:
            "A camada plan define o teste de reprodução como primeira tarefa obrigatória antes de alterar qualquer regra de produção.",
          skills: ["global", "technology"],
        },
        {
          icon: "build",
          title: "Aplique a mudança e rode a regressão",
          body: "O Tailor implementa o ajuste, faz o teste novo passar e confirma que nada antigo quebrou.",
          details:
            "A camada execute aplica a mudança sob as skills do projeto e valida formatador, analisadores zero-warning e toda a suíte.",
          skills: ["technology", "business"],
        },
        {
          icon: "evidence",
          title: "Revise o diff e atualize o registro",
          body: "Uma revisão independente audita as provas e atualiza o histórico da funcionalidade antes do commit.",
          details:
            "Atualiza features/<slug>.md com data e novas evidências em ## Verification e salva como fix: ou feat: conforme o caso.",
          skills: ["global", "technology", "business"],
        },
      ],
      remove: [
        {
          icon: "layers",
          title: "Mapeie todo o impacto da remoção",
          body: "O Tailor lista cada arquivo, rota, tabela, dependência e skill ligada ao que você quer tirar.",
          details:
            "Inspeciona código, testes, lockfile, schema de dados e regras de negócio para garantir que nada órfão sobre no repositório.",
          skills: ["global", "business"],
        },
        {
          icon: "shield",
          title: "Aprove a remoção e proteja os dados",
          body: "Remoções exigem consentimento explícito e definem o que substitui menus, links e dados antigos.",
          details:
            "É um portão protegido que nunca pode ser pulado. Se houver mudança ou exclusão de dados, entrega guia de backup e migração antes de executar.",
          skills: ["global", "business"],
        },
        {
          icon: "build",
          title: "Remova código, rotas e pacotes órfãos",
          body: "O Tailor apaga os arquivos, limpa dependências sem uso e ajusta referências na navegação.",
          details:
            "Se uma tecnologia inteira deixar de ser usada, registra ADR marcando o anterior como substituído e remove a skill correspondente.",
          skills: ["technology", "business"],
        },
        {
          icon: "evidence",
          title: "Rode regressão completa e salve",
          body: "Compilação, testes, scanners e revisão independente confirmam zero referências quebradas.",
          details:
            "Remove features/<slug>.md, atualiza project.md e business skills, e salva a limpeza em commit único.",
          skills: ["global", "technology"],
        },
      ],
      resume: [
        {
          icon: "history",
          title: "Leia o checkpoint da sessão",
          body: "O Tailor lê lock.json e checkpoint.json e mostra exatamente em qual pergunta ou tarefa o trabalho parou.",
          details:
            "Funciona inclusive ao trocar de ferramenta de IA na mesma máquina (ex.: Claude Code → Codex ou Antigravity) preservando o snapshot de regras.",
          skills: ["global"],
        },
        {
          icon: "branch",
          title: "Transfira o lock sem perder progresso",
          body: "O comando atualiza a ferramenta ativa no lock mantendo intactas as respostas e tarefas já concluídas.",
          details:
            "Nunca repete perguntas já registradas em session/interview.md nem tarefas já marcadas como done em session/plan.md.",
          skills: ["global", "business"],
        },
        {
          icon: "build",
          title: "Continue da tarefa ativa",
          body: "Os executores retomam exatamente do ponto pendente com briefings compactos e dependências claras.",
          details:
            "Carrega apenas o briefing da tarefa ativa (<= 4 KB) e as skills exigidas pelo plano original.",
          skills: ["technology", "business"],
        },
        {
          icon: "evidence",
          title: "Conclua os portões e libere o lock",
          body: "Após revisão independente e salvamento, a pasta temporária da sessão é removida automaticamente.",
          details:
            "Apaga .tailor/session/ após o commit bem-sucedido, deixando o repositório limpo para o próximo comando.",
          skills: ["global", "technology"],
        },
      ],
      "update-stack": [
        {
          icon: "layers",
          title: "Audite as versões reais do projeto",
          body: "O Tailor compara linguagens, frameworks e pacotes instalados com as versões LTS e estáveis atuais.",
          details:
            "Segue estritamente a política LTS → STS estável → nunca beta, RC ou preview, incluindo runtimes do sistema.",
          skills: ["global", "technology"],
        },
        {
          icon: "conversation",
          title: "Aprove cada upgrade com clareza",
          body: "Você vê o impacto de cada atualização e decide exatamente o que quer subir agora.",
          details:
            "Mudanças com quebra de dados ou contrato recebem guia de migração antes de qualquer edição.",
          skills: ["global"],
        },
        {
          icon: "build",
          title: "Atualize um item por vez",
          body: "Cada atualização regenera o lockfile, ajusta o CI e isola qualquer incompatibilidade na hora.",
          details:
            "Executa build com warnings como erro e toda a suíte de regressão a cada atualização aprovada.",
          skills: ["technology"],
        },
        {
          icon: "evidence",
          title: "Valide segurança e registre a stack",
          body: "OSV-Scanner e testes completos confirmam estabilidade antes de atualizar project.md e salvar.",
          details:
            "Atualiza .tailor/project.md → Stack com as novas versões exatas e salva em commit build:.",
          skills: ["global", "technology"],
        },
      ],
      "update-skills": [
        {
          icon: "layers",
          title: "Verifique a origem de cada skill Nível 2",
          body: "O Tailor lê SOURCE.md de cada skill de tecnologia e estilo para checar se há revisão oficial mais nova.",
          details:
            "Nunca adiciona skills novas sem pedido e nunca altera skills globais Nível 1 (mantidas apenas por releases do Tailor).",
          skills: ["global", "technology"],
        },
        {
          icon: "shield",
          title: "Audite segurança antes de oferecer",
          body: "Cada revisão oficial passa por checagem de segurança antes de pedir sua aprovação.",
          details:
            "Inspeciona toda a pasta da skill (inclusive arquivos ocultos) para rejeitar chamadas de rede indevidas ou acesso a credenciais.",
          skills: ["global"],
        },
        {
          icon: "design",
          title: "Atualize o projeto e o catálogo local",
          body: "As skills aprovadas são pinadas em SOURCE.md e, se habilitado, salvas no catálogo local com SHA-256.",
          details:
            "O catálogo em ~/.tailor/skill-catalog/ usa escrita atômica com trava e validade de 30 dias para reuso seguro entre projetos.",
          skills: ["technology"],
        },
        {
          icon: "evidence",
          title: "Confirme analisadores e salve",
          body: "Formatador, analisadores e testes verificam que o código segue compatível antes do commit.",
          details:
            "Salva as skills atualizadas em commit chore: mantendo rastreabilidade completa de versão e licença.",
          skills: ["global", "technology"],
        },
      ],
      preferences: [
        {
          icon: "control",
          title: "Inspecione máquina e projeto",
          body: "Comando leve que mostra suas preferências atuais sem acionar o guard de modelo pesado.",
          details:
            "Lê ~/.tailor/preferences.json em qualquer pasta e, dentro de um projeto inicializado, também .tailor/state.json.",
          skills: ["global"],
        },
        {
          icon: "conversation",
          title: "Ajuste perfil, catálogo e MCP opcional",
          body: "Troque entre perfil leigo e profissional, ative o catálogo local ou habilite MCPs opt-in sem telemetria.",
          details:
            "Grava MCPs (como chrome-devtools-mcp com --no-usage-statistics) apenas em entradas gerenciadas sem sobrescrever suas configs.",
          skills: ["global"],
        },
        {
          icon: "branch",
          title: "Escolha saveMode e políticas do repositório",
          body: "Defina se os comandos salvam direto na branch principal ou abrem branches prontas para Pull Request.",
          details:
            "No modo branch (tailor/<tipo>/<slug>), gera docs/repository.md com regras recomendadas de proteção no provedor Git.",
          skills: ["global", "business"],
        },
        {
          icon: "output",
          title: "Aplique e sincronize",
          body: "Preferências da máquina ficam locais em ~/.tailor; ajustes do projeto ficam versionados em .tailor/state.json.",
          details:
            "Quando o público do README muda, oferece atualizar o README.md do projeto na mesma operação.",
          skills: ["business"],
        },
      ],
      status: [
        {
          icon: "input",
          title: "Inspecione a pasta em modo somente leitura",
          body: "Invoque tailor em qualquer diretório: ele nunca altera arquivos nem cria commits.",
          details:
            "Pula o guard de modelo pesado e lê apenas .tailor/state.json, o índice compacto de project.md e eventuais locks em session/.",
          skills: ["global"],
        },
        {
          icon: "layers",
          title: "Veja o resumo do projeto",
          body: "Receba stack, plataformas, total de features entregues, dívida pendente e estado de sessões pausadas.",
          details:
            "Adapta a profundidade ao seu perfil (linguagem simples para leigos ou panorama técnico direto para profissionais).",
          skills: ["global", "business"],
        },
        {
          icon: "output",
          title: "Siga o próximo comando recomendado",
          body: "O Tailor indica exatamente o próximo comando: criar, adotar, retomar sessão ou adicionar/alterar feature.",
          details:
            "Se houver um lock ativo em .tailor/session/lock.json, prioriza orientar tailor-resume-session para não perder trabalho.",
          skills: ["global"],
        },
      ],
    },
    examples: {
      adopt: {
        title: "Como adotar legado sem reescrever o app",
        entries: {
          input: {
            label: "Entrada",
            value:
              "Abrir o repositório legado da bilheteria do Encore e invocar tailor-adopt-project.",
          },
          evidence: {
            label: "Evidência",
            value:
              "Todos os 48 testes originais continuam passando com 0 arquivos da aplicação alterados e baseline de 14 avisos registrado.",
          },
          output: {
            label: "Saída",
            value:
              ".tailor/ inicializado, skills oficiais Nível 2 aprovadas e bridges AGENTS.md, CLAUDE.md e Copilot commitados.",
          },
        },
      },
      change: {
        title: "Como provar que o bug de fuso foi corrigido",
        entries: {
          input: {
            label: "Entrada",
            value:
              "Relatar que ofertas da lista de espera expiraram 1h antes na virada do horário de verão (AC-5).",
          },
          evidence: {
            label: "Evidência",
            value:
              "O teste “keeps exact 15m window across DST jump” falha primeiro no código antigo e passa após a correção em UTC.",
          },
          output: {
            label: "Saída",
            value:
              "Correção salva como fix:, AC-1..AC-5 verdes e waitlist.md atualizado com a nova prova.",
          },
        },
      },
      remove: {
        title: "Como remover código antigo com segurança",
        entries: {
          input: {
            label: "Entrada",
            value:
              "Solicitar a remoção do sorteio manual legado (raffle) que foi substituído pela lista de espera.",
          },
          evidence: {
            label: "Evidência",
            value:
              "Guia docs/migrations/remove-raffle.md entregue antes de apagar dados, 0 imports órfãos e suíte inteira verde.",
          },
          output: {
            label: "Saída",
            value:
              "6 arquivos e dependência órfã removidos, rota antiga redirecionada e memória do projeto limpa.",
          },
        },
      },
      resume: {
        title: "Como continuar uma entrega em outra IA",
        entries: {
          input: {
            label: "Entrada",
            value:
              "A cota do Claude Code acabou na tarefa T3; abrir o mesmo repositório no Codex e chamar tailor-resume-session.",
          },
          evidence: {
            label: "Evidência",
            value:
              "lock.json atualizado para codex, T1 e T2 preservadas e portões finais aprovados ao concluir T3.",
          },
          output: {
            label: "Saída",
            value:
              "Feature entregue sem refazer a entrevista e pasta temporária .tailor/session/ removida.",
          },
        },
      },
      "update-stack": {
        title: "Como atualizar a stack sem quebrar produção",
        entries: {
          input: {
            label: "Entrada",
            value:
              "Auditar Node.js, Astro e pacotes do Encore contra a política LTS descartando versões beta/RC.",
          },
          evidence: {
            label: "Evidência",
            value:
              "Build sem warnings, suíte completa de regressão verde e OSV-Scanner com 0 vulnerabilidades.",
          },
          output: {
            label: "Saída",
            value:
              "Lockfile, CI e .tailor/project.md atualizados em commit build: verificável.",
          },
        },
      },
      "update-skills": {
        title: "Como manter skills alinhadas à documentação oficial",
        entries: {
          input: {
            label: "Entrada",
            value:
              "Verificar revisões oficiais mais novas para TypeScript e PostgreSQL listadas em SOURCE.md.",
          },
          evidence: {
            label: "Evidência",
            value:
              "Auditoria de segurança aprovada, hash SHA-256 gravado no catálogo local e analisadores com 0 warnings.",
          },
          output: {
            label: "Saída",
            value:
              "Skills Nível 2 atualizadas com proveniência pinada, sem tocar em skills globais Nível 1.",
          },
        },
      },
      preferences: {
        title: "Como configurar máquina e projeto separadamente",
        entries: {
          input: {
            label: "Entrada",
            value:
              "Ativar modo de branches para Pull Requests no Encore e revisar catálogo local e MCP opcional.",
          },
          evidence: {
            label: "Evidência",
            value:
              "~/.tailor/preferences.json e .tailor/state.json atualizados sem sobrescrever nenhuma config sua.",
          },
          output: {
            label: "Saída",
            value:
              "saveMode: branch ativo + docs/repository.md gerado com regras de proteção da branch.",
          },
        },
      },
      status: {
        title: "Como saber o estado do projeto em segundos",
        entries: {
          input: {
            label: "Entrada",
            value:
              "Invocar tailor na raiz do Festival Encore sem alterar nenhum arquivo.",
          },
          evidence: {
            label: "Evidência",
            value:
              "Leitura somente leitura de state.json e project.md: 3 features, 0 dívida e 0 locks ativos.",
          },
          output: {
            label: "Saída",
            value:
              "Panorama claro e recomendação direta do próximo comando a executar.",
          },
        },
      },
    },
  },
  en: {
    flows: {
      adopt: [
        {
          icon: "layers",
          title: "Map the existing repository",
          body: "Tailor reads your real code, dependencies, tests, and brand without modifying a single app file.",
          details:
            "Uses audit-context-building to map actual stack, architecture, delivered features, and inherited linter/compiler warnings.",
          skills: ["global"],
        },
        {
          icon: "conversation",
          title: "Confirm each finding",
          body: "Tailor checks the business summary, discovered features, and warning baseline with you one step at a time.",
          details:
            "One question per message with recommendations. Zero production code is rewritten during adoption.",
          skills: ["global", "business"],
        },
        {
          icon: "design",
          title: "Approve official stack skills",
          body: "Tailor pulls official guidance for your current technology versions and captures domain rules.",
          details:
            "Vetted Level 2 skills live in .tailor/skills/tech/ and style/ with SOURCE.md; domain rules go to .tailor/skills/business/.",
          skills: ["technology", "business"],
        },
        {
          icon: "build",
          title: "Write memory and AI bridges",
          body: "Your repo gets .tailor/ plus bridges for Claude Code, Codex, Copilot, and Agent Skills tools.",
          details:
            "Writes .tailor/state.json (initialized: true), project.md, features/*.md, AGENTS.md, CLAUDE.md, and .github/copilot-instructions.md.",
          skills: ["global", "business"],
        },
        {
          icon: "evidence",
          title: "Verify zero impact and save",
          body: "Your original test suite runs untouched and adoption lands in one clean commit, ready for features.",
          details:
            "The first tailor-add-feature after adoption establishes .tailor/exemplar.md and the readability debt list.",
          skills: ["technology", "business"],
        },
      ],
      change: [
        {
          icon: "history",
          title: "Locate the affected feature",
          body: "Tailor checks the recent-first index and confirms which existing feature is changing.",
          details:
            "Reads .tailor/project.md → Features (Top 10), opens features/<slug>.md, inspects related code, and acquires the session lock.",
          skills: ["global", "business"],
        },
        {
          icon: "conversation",
          title: "Confirm today vs. desired",
          body: "Describe the tweak or bug. Tailor confirms what changes, touched screens, and updated criteria.",
          details:
            "Records changed or new criteria (AC-N) and suggests paying down inherited debt only in touched areas.",
          skills: ["global", "business"],
        },
        {
          icon: "test",
          title: "Reproduce bugs before fixing",
          body: "For bug fixes, the first step is an automated test that fails and proves the defect.",
          details:
            "The plan tier schedules the failing reproduction test as task 1 before touching production behavior.",
          skills: ["global", "technology"],
        },
        {
          icon: "build",
          title: "Apply the change and run regression",
          body: "Tailor implements the fix, makes the new test pass, and verifies existing behavior stays green.",
          details:
            "The execute tier applies the change under project skills and checks formatter, zero-warning analyzers, and full tests.",
          skills: ["technology", "business"],
        },
        {
          icon: "evidence",
          title: "Review diff and update records",
          body: "An independent review checks the evidence and updates the feature history before committing.",
          details:
            "Updates features/<slug>.md with change date and new ## Verification proof, committing as fix: or feat:.",
          skills: ["global", "technology", "business"],
        },
      ],
      remove: [
        {
          icon: "layers",
          title: "Map full removal impact",
          body: "Tailor lists every file, route, table, package, and skill tied to what you want removed.",
          details:
            "Audits code, tests, lockfile, data schema, and business rules so nothing orphaned lingers behind.",
          skills: ["global", "business"],
        },
        {
          icon: "shield",
          title: "Approve removal and protect data",
          body: "Removals require explicit consent and define replacements for menus, routes, and stored data.",
          details:
            "A protected gate that is never skipped. Breaking data changes always deliver a backup and migration guide first.",
          skills: ["global", "business"],
        },
        {
          icon: "build",
          title: "Delete code, routes, and orphan packages",
          body: "Tailor removes files cleanly, prunes unused packages, and updates navigation links.",
          details:
            "If an entire technology is dropped, records a superseding ADR and removes its Level 2 skill.",
          skills: ["technology", "business"],
        },
        {
          icon: "evidence",
          title: "Run full regression and save",
          body: "Build, full suite, scanners, and independent review confirm zero broken references.",
          details:
            "Deletes features/<slug>.md, updates project.md and business skills, and commits the cleanup.",
          skills: ["global", "technology"],
        },
      ],
      resume: [
        {
          icon: "history",
          title: "Read the session checkpoint",
          body: "Tailor reads lock.json and checkpoint.json and tells you the exact question or task where work stopped.",
          details:
            "Works seamlessly across compatible AI tools on the same computer (e.g., Claude Code → Codex) keeping the original rule snapshot.",
          skills: ["global"],
        },
        {
          icon: "branch",
          title: "Transfer the lock with zero rework",
          body: "Updates the active tool in lock.json while preserving all recorded answers and completed tasks.",
          details:
            "Never re-asks questions saved in session/interview.md or repeats tasks already marked done in session/plan.md.",
          skills: ["global", "business"],
        },
        {
          icon: "build",
          title: "Continue from the active task",
          body: "Workers pick up the pending task with focused briefings and explicit dependencies.",
          details:
            "Loads only the active task briefing (<= 4 KB) and the skills specified in the original plan.",
          skills: ["technology", "business"],
        },
        {
          icon: "evidence",
          title: "Finish gates and clear the lock",
          body: "After independent review and saving, the temporary session folder is deleted automatically.",
          details:
            "Removes .tailor/session/ after the commit succeeds so the repo is ready for the next command.",
          skills: ["global", "technology"],
        },
      ],
      "update-stack": [
        {
          icon: "layers",
          title: "Audit real project versions",
          body: "Tailor compares installed languages, frameworks, and packages against current LTS and stable releases.",
          details:
            "Enforces latest LTS → latest STS → never beta, RC, or preview, including OS-bundled runtimes.",
          skills: ["global", "technology"],
        },
        {
          icon: "conversation",
          title: "Approve each upgrade clearly",
          body: "Review upgrade impact and decide exactly which updates to apply right now.",
          details:
            "Any breaking data or contract change includes a migration guide before execution.",
          skills: ["global"],
        },
        {
          icon: "build",
          title: "Upgrade one item at a time",
          body: "Each upgrade refreshes the lockfile, syncs CI, and isolates any breakage immediately.",
          details:
            "Runs zero-warning build and full regression suite after every approved upgrade.",
          skills: ["technology"],
        },
        {
          icon: "evidence",
          title: "Verify scanners and update memory",
          body: "OSV-Scanner and full tests confirm stability before updating project.md and committing.",
          details:
            "Updates .tailor/project.md → Stack with exact new versions and commits as build:.",
          skills: ["global", "technology"],
        },
      ],
      "update-skills": [
        {
          icon: "layers",
          title: "Check every Level 2 SOURCE.md",
          body: "Tailor checks each project technology and style skill against its official upstream source.",
          details:
            "Never adds unrequested skills and never touches Level 1 global skills (updated only by Tailor releases).",
          skills: ["global", "technology"],
        },
        {
          icon: "shield",
          title: "Vet security before offering",
          body: "Every newer official revision passes security vetting before asking your approval.",
          details:
            "Inspects the entire skill folder (including hidden files) to reject unexpected network calls or credential access.",
          skills: ["global"],
        },
        {
          icon: "design",
          title: "Refresh project and local catalog",
          body: "Approved refreshes pin SOURCE.md and, if enabled, update the SHA-256 local catalog.",
          details:
            "~/.tailor/skill-catalog/ uses atomic locked writes and 30-day freshness checks for safe reuse across projects.",
          skills: ["technology"],
        },
        {
          icon: "evidence",
          title: "Confirm analyzers and save",
          body: "Formatter, analyzers, and tests verify full compatibility before committing.",
          details:
            "Saves refreshed skills in a chore: commit with complete version and license provenance.",
          skills: ["global", "technology"],
        },
      ],
      preferences: [
        {
          icon: "control",
          title: "Inspect machine and project settings",
          body: "A lightweight command showing your current preferences without triggering the heavy-model guard.",
          details:
            "Reads ~/.tailor/preferences.json anywhere and .tailor/state.json inside an initialized repository.",
          skills: ["global"],
        },
        {
          icon: "conversation",
          title: "Tune profile, catalog, and optional MCP",
          body: "Switch between layperson and professional profiles, toggle the local catalog, or opt into zero-telemetry MCPs.",
          details:
            "Writes optional MCPs (like chrome-devtools-mcp with --no-usage-statistics) to managed entries only without overwriting user configs.",
          skills: ["global"],
        },
        {
          icon: "branch",
          title: "Set saveMode and repo policy",
          body: "Choose direct commits on the default branch or pull-request branches per command.",
          details:
            "In branch mode (tailor/<type>/<slug>), generates docs/repository.md mapped to your Git host’s protection settings.",
          skills: ["global", "business"],
        },
        {
          icon: "output",
          title: "Apply and sync cleanly",
          body: "Machine choices stay local in ~/.tailor; project choices are versioned in .tailor/state.json.",
          details:
            "When README audience changes, optionally refreshes your project README.md in the same flow.",
          skills: ["business"],
        },
      ],
      status: [
        {
          icon: "input",
          title: "Inspect folder read-only",
          body: "Invoke tailor in any folder — it never edits files or creates commits.",
          details:
            "Skips the heavy-model guard and reads only .tailor/state.json, the compact project.md index, and any session lock.",
          skills: ["global"],
        },
        {
          icon: "layers",
          title: "Read the project overview",
          body: "See stack, platforms, delivered feature count, open debt, and paused session state at a glance.",
          details:
            "Adapts depth to your saved profile (plain business summary or concise technical status).",
          skills: ["global", "business"],
        },
        {
          icon: "output",
          title: "Follow the recommended next step",
          body: "Tailor points straight to the right next command: start, adopt, resume, or add/change a feature.",
          details:
            "If an active lock exists in .tailor/session/lock.json, highlights tailor-resume-session first so no progress is lost.",
          skills: ["global"],
        },
      ],
    },
    examples: {
      adopt: {
        title: "How to adopt a legacy repo without rewriting",
        entries: {
          input: {
            label: "Input",
            value:
              "Open Encore’s existing box-office repository and invoke tailor-adopt-project.",
          },
          evidence: {
            label: "Evidence",
            value:
              "All 48 legacy tests keep passing with 0 app files edited and warningsBaseline: 14 recorded.",
          },
          output: {
            label: "Output",
            value:
              ".tailor/ initialized, official Level 2 skills approved, and AGENTS.md, CLAUDE.md, and Copilot bridges committed.",
          },
        },
      },
      change: {
        title: "How to prove a timezone bug stays fixed",
        entries: {
          input: {
            label: "Input",
            value:
              "Report that waitlist offers expired 1 hour early during daylight saving time (AC-5).",
          },
          evidence: {
            label: "Evidence",
            value:
              "“keeps exact 15m window across DST jump” fails first on old code and passes after the UTC fix.",
          },
          output: {
            label: "Output",
            value:
              "Fix committed as fix:, AC-1..AC-5 green, and waitlist.md updated with the new proof.",
          },
        },
      },
      remove: {
        title: "How to retire legacy code safely",
        entries: {
          input: {
            label: "Input",
            value:
              "Request removal of the legacy manual ticket raffle replaced by the waitlist.",
          },
          evidence: {
            label: "Evidence",
            value:
              "docs/migrations/remove-raffle.md delivered before deleting data, 0 orphaned imports, full suite passing.",
          },
          output: {
            label: "Output",
            value:
              "6 files and orphan package removed, legacy route redirected, and project memory cleaned up.",
          },
        },
      },
      resume: {
        title: "How to continue work in another AI tool",
        entries: {
          input: {
            label: "Input",
            value:
              "Claude Code hits its limit on task T3; open the same repo in Codex and run tailor-resume-session.",
          },
          evidence: {
            label: "Evidence",
            value:
              "lock.json updated to codex, T1/T2 preserved, and all final gates pass after finishing T3.",
          },
          output: {
            label: "Output",
            value:
              "Feature shipped without redoing the interview and .tailor/session/ cleaned up.",
          },
        },
      },
      "update-stack": {
        title: "How to upgrade your stack without breaking production",
        entries: {
          input: {
            label: "Input",
            value:
              "Audit Node.js, Astro, and Encore packages against the LTS policy while skipping betas/RCs.",
          },
          evidence: {
            label: "Evidence",
            value:
              "Zero-warning build, full regression suite green, and OSV-Scanner reporting 0 vulnerabilities.",
          },
          output: {
            label: "Output",
            value:
              "Lockfile, CI, and .tailor/project.md updated in a verified build: commit.",
          },
        },
      },
      "update-skills": {
        title: "How to keep skills aligned with official docs",
        entries: {
          input: {
            label: "Input",
            value:
              "Check for newer official TypeScript and PostgreSQL skill revisions pinned in SOURCE.md.",
          },
          evidence: {
            label: "Evidence",
            value:
              "Security vetting passed, SHA-256 updated in local catalog, and analyzers clean with 0 warnings.",
          },
          output: {
            label: "Output",
            value:
              "Level 2 skills refreshed with pinned provenance; Level 1 global skills untouched.",
          },
        },
      },
      preferences: {
        title: "How to manage machine and project settings cleanly",
        entries: {
          input: {
            label: "Input",
            value:
              "Switch Encore to pull-request branches and review local catalog and optional MCP settings.",
          },
          evidence: {
            label: "Evidence",
            value:
              "~/.tailor/preferences.json and .tailor/state.json updated without overwriting user configs.",
          },
          output: {
            label: "Output",
            value:
              "saveMode: branch active + docs/repository.md generated with branch-protection guidance.",
          },
        },
      },
      status: {
        title: "How to check project status in seconds",
        entries: {
          input: {
            label: "Input",
            value:
              "Invoke tailor in Encore Festival’s root folder without modifying any file.",
          },
          evidence: {
            label: "Evidence",
            value:
              "Read-only check of state.json and project.md: 3 features, 0 debt, and 0 active locks.",
          },
          output: {
            label: "Output",
            value:
              "Clear overview plus a direct recommendation for your next command.",
          },
        },
      },
    },
  },
  es: {
    flows: {
      adopt: [
        {
          icon: "layers",
          title: "Mapea el repositorio existente",
          body: "Tailor lee código, dependencias, pruebas y marca actuales sin modificar ningún archivo de la app.",
          details:
            "Usa audit-context-building para mapear stack real, arquitectura, funciones entregadas y avisos heredados.",
          skills: ["global"],
        },
        {
          icon: "conversation",
          title: "Confirma cada hallazgo",
          body: "Tailor valida contigo el resumen de negocio, las funciones encontradas y el baseline de avisos.",
          details:
            "Una pregunta a la vez con recomendación. Cero código de producción reescrito durante la adopción.",
          skills: ["global", "business"],
        },
        {
          icon: "design",
          title: "Aprueba skills oficiales del stack",
          body: "Tailor obtiene guías oficiales de las versiones actuales y captura las reglas del dominio.",
          details:
            "Skills Nivel 2 auditadas quedan en .tailor/skills/tech/ y style/ con SOURCE.md; negocio va a .tailor/skills/business/.",
          skills: ["technology", "business"],
        },
        {
          icon: "build",
          title: "Crea memoria y puentes de IA",
          body: "El repositorio recibe .tailor/ y puentes para Claude Code, Codex, Copilot y demás herramientas.",
          details:
            "Escribe .tailor/state.json (initialized: true), project.md, features/*.md, AGENTS.md, CLAUDE.md y .github/copilot-instructions.md.",
          skills: ["global", "business"],
        },
        {
          icon: "evidence",
          title: "Valida cero impacto y guarda",
          body: "Tu suite original corre intacta y la adopción se guarda en un commit único, lista para funciones.",
          details:
            "El primer tailor-add-feature tras la adopción crea .tailor/exemplar.md y la lista de deuda de legibilidad.",
          skills: ["technology", "business"],
        },
      ],
      change: [
        {
          icon: "history",
          title: "Localiza la función afectada",
          body: "Tailor revisa el índice reciente-primero y confirma contigo qué función existente va a cambiar.",
          details:
            "Lee .tailor/project.md → Features (Top 10), abre features/<slug>.md, inspecciona el código y crea el bloqueo de sesión.",
          skills: ["global", "business"],
        },
        {
          icon: "conversation",
          title: "Confirma hoy vs. deseado",
          body: "Describe el ajuste o error. Tailor confirma qué cambia, qué pantallas se tocan y los nuevos criterios.",
          details:
            "Registra criterios modificados o nuevos (AC-N) y propone reducir deuda heredada solo en las zonas tocadas.",
          skills: ["global", "business"],
        },
        {
          icon: "test",
          title: "Reproduce el error antes de corregir",
          body: "Para fallos, el primer paso es una prueba automatizada que falla y demuestra el problema.",
          details:
            "El nivel plan define la prueba de reproducción como primera tarea antes de modificar la lógica.",
          skills: ["global", "technology"],
        },
        {
          icon: "build",
          title: "Aplica el cambio y corre regresión",
          body: "Tailor aplica la corrección, hace pasar la nueva prueba y comprueba que nada anterior se rompió.",
          details:
            "El nivel execute aplica el cambio con las skills del proyecto y valida formateador, analizadores sin avisos y toda la suite.",
          skills: ["technology", "business"],
        },
        {
          icon: "evidence",
          title: "Revisa el diff y actualiza el registro",
          body: "Una revisión independiente audita las pruebas y actualiza el historial de la función antes del commit.",
          details:
            "Actualiza features/<slug>.md con fecha y nuevas evidencias en ## Verification y guarda como fix: o feat:.",
          skills: ["global", "technology", "business"],
        },
      ],
      remove: [
        {
          icon: "layers",
          title: "Mapea todo el impacto",
          body: "Tailor enumera cada archivo, ruta, tabla, dependencia y skill ligada a lo que quieres retirar.",
          details:
            "Audita código, pruebas, lockfile, esquema de datos y reglas de negocio para no dejar restos huérfanos.",
          skills: ["global", "business"],
        },
        {
          icon: "shield",
          title: "Aprueba la eliminación y protege datos",
          body: "Las eliminaciones exigen consentimiento explícito y definen qué reemplaza menús, rutas y datos.",
          details:
            "Puerta protegida que nunca se omite. Si se eliminan datos, entrega guía de respaldo y migración antes de ejecutar.",
          skills: ["global", "business"],
        },
        {
          icon: "build",
          title: "Elimina código, rutas y paquetes sin uso",
          body: "Tailor retira archivos limpiamente, limpia el lockfile y ajusta los enlaces de navegación.",
          details:
            "Si cae una tecnología completa, crea un ADR que reemplaza al anterior y retira su skill Nivel 2.",
          skills: ["technology", "business"],
        },
        {
          icon: "evidence",
          title: "Ejecuta regresión completa y guarda",
          body: "Compilación, pruebas, escáneres y revisión independiente confirman cero referencias rotas.",
          details:
            "Elimina features/<slug>.md, actualiza project.md y skills de negocio, y guarda la limpieza en un commit.",
          skills: ["global", "technology"],
        },
      ],
      resume: [
        {
          icon: "history",
          title: "Lee el checkpoint de la sesión",
          body: "Tailor lee lock.json y checkpoint.json e indica la pregunta o tarea exacta donde se detuvo el trabajo.",
          details:
            "Funciona incluso al cambiar de herramienta IA en el mismo equipo (ej. Claude Code → Codex) conservando la instantánea de reglas.",
          skills: ["global"],
        },
        {
          icon: "branch",
          title: "Transfiere el bloqueo sin retrabajo",
          body: "Actualiza la herramienta activa en lock.json preservando todas las respuestas y tareas terminadas.",
          details:
            "Jamás repite preguntas guardadas en session/interview.md ni tareas marcadas como done en session/plan.md.",
          skills: ["global", "business"],
        },
        {
          icon: "build",
          title: "Continúa desde la tarea activa",
          body: "Los ejecutores retoman la tarea pendiente con briefings compactos y dependencias explícitas.",
          details:
            "Carga solo el briefing de la tarea activa (<= 4 KB) y las skills indicadas en el plan original.",
          skills: ["technology", "business"],
        },
        {
          icon: "evidence",
          title: "Cierra controles y libera el bloqueo",
          body: "Tras la revisión independiente y el guardado, la carpeta temporal de sesión se elimina sola.",
          details:
            "Borra .tailor/session/ tras un commit exitoso dejando el repositorio listo para el siguiente comando.",
          skills: ["global", "technology"],
        },
      ],
      "update-stack": [
        {
          icon: "layers",
          title: "Audita versiones reales del proyecto",
          body: "Tailor compara lenguajes, frameworks y paquetes instalados frente a las versiones LTS y estables vigentes.",
          details:
            "Sigue la política último LTS → último STS → nunca beta, RC ni preview, incluidos runtimes del sistema.",
          skills: ["global", "technology"],
        },
        {
          icon: "conversation",
          title: "Aprueba cada actualización con claridad",
          body: "Revisa el impacto de cada cambio y decide exactamente qué actualizar ahora.",
          details:
            "Cualquier cambio con ruptura de datos o contratos entrega guía de migración antes de ejecutarse.",
          skills: ["global"],
        },
        {
          icon: "build",
          title: "Actualiza un elemento por vez",
          body: "Cada subida renueva el lockfile, sincroniza CI y aísla cualquier fallo al instante.",
          details:
            "Ejecuta compilación sin avisos y regresión completa tras cada elemento aprobado.",
          skills: ["technology"],
        },
        {
          icon: "evidence",
          title: "Verifica escáneres y guarda el stack",
          body: "OSV-Scanner y las pruebas confirman estabilidad antes de actualizar project.md y guardar.",
          details:
            "Actualiza .tailor/project.md → Stack con las versiones exactas y guarda como commit build:.",
          skills: ["global", "technology"],
        },
      ],
      "update-skills": [
        {
          icon: "layers",
          title: "Revisa el SOURCE.md de cada skill Nivel 2",
          body: "Tailor comprueba cada skill de tecnología y estilo del proyecto frente a su fuente oficial.",
          details:
            "Nunca añade skills sin permiso ni toca las skills globales Nivel 1 (gestionadas solo por releases de Tailor).",
          skills: ["global", "technology"],
        },
        {
          icon: "shield",
          title: "Audita seguridad antes de proponer",
          body: "Cada revisión oficial más nueva pasa auditoría de seguridad antes de pedir tu aprobación.",
          details:
            "Inspecciona toda la carpeta de la skill (incluidos archivos ocultos) para rechazar red inesperada o acceso a credenciales.",
          skills: ["global"],
        },
        {
          icon: "design",
          title: "Actualiza proyecto y catálogo local",
          body: "Las actualizaciones aprobadas fijan SOURCE.md y, si está activo, refrescan el catálogo local SHA-256.",
          details:
            "~/.tailor/skill-catalog/ usa escrituras atómicas con bloqueo y frescura de 30 días para reutilizar skills entre proyectos.",
          skills: ["technology"],
        },
        {
          icon: "evidence",
          title: "Confirma analizadores y guarda",
          body: "Formateador, analizadores y pruebas validan compatibilidad total antes del commit.",
          details:
            "Guarda las skills actualizadas en un commit chore: con trazabilidad completa de versión y licencia.",
          skills: ["global", "technology"],
        },
      ],
      preferences: [
        {
          icon: "control",
          title: "Inspecciona equipo y proyecto",
          body: "Comando ligero que muestra tus preferencias actuales sin disparar el bloqueo de modelo pesado.",
          details:
            "Lee ~/.tailor/preferences.json en cualquier carpeta y .tailor/state.json dentro de un repositorio inicializado.",
          skills: ["global"],
        },
        {
          icon: "conversation",
          title: "Ajusta perfil, catálogo y MCP opcional",
          body: "Alterna entre perfil no técnico y profesional, catálogo local o MCPs opt-in sin telemetría.",
          details:
            "Escribe MCPs (como chrome-devtools-mcp con --no-usage-statistics) solo en entradas gestionadas sin tocar tus configs.",
          skills: ["global"],
        },
        {
          icon: "branch",
          title: "Define saveMode y política del repositorio",
          body: "Elige commits directos en la rama principal o ramas de Pull Request por comando.",
          details:
            "En modo branch (tailor/<tipo>/<slug>), genera docs/repository.md adaptado a la protección de tu proveedor Git.",
          skills: ["global", "business"],
        },
        {
          icon: "output",
          title: "Aplica y sincroniza",
          body: "Los ajustes del equipo quedan en ~/.tailor; los del proyecto se versionan en .tailor/state.json.",
          details:
            "Si cambia la audiencia del README, ofrece refrescar el README.md del proyecto en el mismo paso.",
          skills: ["business"],
        },
      ],
      status: [
        {
          icon: "input",
          title: "Inspecciona la carpeta en solo lectura",
          body: "Invoca tailor en cualquier directorio: nunca edita archivos ni genera commits.",
          details:
            "Omite el bloqueo de modelo pesado y lee solo .tailor/state.json, el índice compacto de project.md y bloqueos en session/.",
          skills: ["global"],
        },
        {
          icon: "layers",
          title: "Consulta el panorama del proyecto",
          body: "Ve stack, plataformas, funciones entregadas, deuda abierta y sesiones pausadas al instante.",
          details:
            "Adapta el nivel de detalle a tu perfil guardado (lenguaje sencillo o estado técnico conciso).",
          skills: ["global", "business"],
        },
        {
          icon: "output",
          title: "Sigue el comando recomendado",
          body: "Tailor señala el siguiente paso exacto: crear, adoptar, retomar sesión o añadir/cambiar función.",
          details:
            "Si existe un bloqueo en .tailor/session/lock.json, prioriza tailor-resume-session para no perder progreso.",
          skills: ["global"],
        },
      ],
    },
    examples: {
      adopt: {
        title: "Cómo adoptar un repo legado sin reescribir",
        entries: {
          input: {
            label: "Entrada",
            value:
              "Abrir el repositorio existente de taquilla de Encore e invocar tailor-adopt-project.",
          },
          evidence: {
            label: "Evidencia",
            value:
              "Las 48 pruebas originales siguen pasando con 0 archivos de la app editados y warningsBaseline: 14 registrado.",
          },
          output: {
            label: "Salida",
            value:
              ".tailor/ inicializado, skills oficiales Nivel 2 aprobadas y puentes AGENTS.md, CLAUDE.md y Copilot guardados.",
          },
        },
      },
      change: {
        title: "Cómo probar que el fallo horario queda corregido",
        entries: {
          input: {
            label: "Entrada",
            value:
              "Reportar que las ofertas caducaron 1h antes en el cambio de horario de verano (AC-5).",
          },
          evidence: {
            label: "Evidencia",
            value:
              "“keeps exact 15m window across DST jump” falla primero en el código antiguo y pasa tras la corrección UTC.",
          },
          output: {
            label: "Salida",
            value:
              "Corrección guardada como fix:, AC-1..AC-5 en verde y waitlist.md actualizado con la nueva evidencia.",
          },
        },
      },
      remove: {
        title: "Cómo retirar código antiguo con seguridad",
        entries: {
          input: {
            label: "Entrada",
            value:
              "Pedir la eliminación del sorteo manual legado (raffle) sustituido por la lista de espera.",
          },
          evidence: {
            label: "Evidencia",
            value:
              "Guía docs/migrations/remove-raffle.md entregada antes de borrar datos, 0 imports huérfanos y suite completa verde.",
          },
          output: {
            label: "Salida",
            value:
              "6 archivos y dependencia sin uso eliminados, ruta antigua redirigida y memoria del proyecto limpia.",
          },
        },
      },
      resume: {
        title: "Cómo continuar una entrega en otra IA",
        entries: {
          input: {
            label: "Entrada",
            value:
              "Se agota la cuota de Claude Code en T3; abrir el mismo repo en Codex y ejecutar tailor-resume-session.",
          },
          evidence: {
            label: "Evidencia",
            value:
              "lock.json actualizado a codex, T1 y T2 preservadas y controles finales aprobados al completar T3.",
          },
          output: {
            label: "Salida",
            value:
              "Función entregada sin repetir la entrevista y carpeta temporal .tailor/session/ eliminada.",
          },
        },
      },
      "update-stack": {
        title: "Cómo actualizar el stack sin romper producción",
        entries: {
          input: {
            label: "Entrada",
            value:
              "Auditar Node.js, Astro y paquetes de Encore según política LTS descartando betas y RCs.",
          },
          evidence: {
            label: "Evidencia",
            value:
              "Compilación sin avisos, regresión completa en verde y OSV-Scanner con 0 vulnerabilidades.",
          },
          output: {
            label: "Salida",
            value:
              "Lockfile, CI y .tailor/project.md actualizados en un commit build: verificable.",
          },
        },
      },
      "update-skills": {
        title: "Cómo mantener skills alineadas con la fuente oficial",
        entries: {
          input: {
            label: "Entrada",
            value:
              "Comprobar revisiones oficiales más nuevas de TypeScript y PostgreSQL fijadas en SOURCE.md.",
          },
          evidence: {
            label: "Evidencia",
            value:
              "Auditoría de seguridad aprobada, SHA-256 actualizado en catálogo local y analizadores con 0 avisos.",
          },
          output: {
            label: "Salida",
            value:
              "Skills Nivel 2 actualizadas con procedencia fijada; skills globales Nivel 1 intactas.",
          },
        },
      },
      preferences: {
        title: "Cómo gestionar preferencias de equipo y proyecto",
        entries: {
          input: {
            label: "Entrada",
            value:
              "Cambiar Encore a ramas de Pull Request y revisar catálogo local y MCP opcional.",
          },
          evidence: {
            label: "Evidencia",
            value:
              "~/.tailor/preferences.json y .tailor/state.json actualizados sin sobrescribir tus configuraciones.",
          },
          output: {
            label: "Salida",
            value:
              "saveMode: branch activo + docs/repository.md generado con reglas de protección de ramas.",
          },
        },
      },
      status: {
        title: "Cómo conocer el estado del proyecto en segundos",
        entries: {
          input: {
            label: "Entrada",
            value:
              "Invocar tailor en la raíz del Festival Encore sin editar ningún archivo.",
          },
          evidence: {
            label: "Evidencia",
            value:
              "Lectura en solo lectura de state.json y project.md: 3 funciones, 0 deuda y 0 bloqueos activos.",
          },
          output: {
            label: "Salida",
            value:
              "Resumen claro y recomendación directa del siguiente comando a ejecutar.",
          },
        },
      },
    },
  },
};
