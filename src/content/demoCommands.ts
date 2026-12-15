import type { SiteLocale } from "../lib/site";
import type { DemoScenario, DemoScenarioCopy } from "./demo";

type ExtraDemoScenario = Exclude<DemoScenario, "scaffold" | "feature">;

type LocalizedExtras = Record<ExtraDemoScenario, DemoScenarioCopy>;

export const extraDemoScenarios: Record<SiteLocale, LocalizedExtras> = {
  "pt-BR": {
    change: {
      command: "tailor-change-feature",
      group: "features",
      menuLabel: "Alterar funcionalidade — bug de fuso na fila",
      summary:
        "Localiza waitlist no índice Top 10, reproduz o bug com teste falhando primeiro, corrige em UTC e atualiza evidências.",
      window: "Festival Encore · tailor-change-feature",
      request:
        "/tailor-change-feature Na troca de horário de verão, ofertas da lista de espera expiraram 1 hora antes do prazo.",
      confirmation: {
        id: "confirmation",
        title: "Resumo da alteração",
        text: "Identifiquei a funcionalidade afetada (waitlist) e o comportamento esperado. Primeiro reproduzirei o erro com um teste falhando antes de corrigir. Confirme para executar.",
      },
      questions: [
        {
          text: "Consultei o índice de funcionalidades e encontrei waitlist (.tailor/features/waitlist.md). É essa funcionalidade que vamos corrigir?",
          choices: [
            {
              label: "Sim, waitlist (Recomendado)",
              decision:
                "Confirmada a funcionalidade waitlist; regras existentes e AC-1..AC-4 carregados.",
              result: {
                stage: "plan",
                text: "Escopo · Atualizar somente o cálculo de expiração de waitlist preservando AC-1..AC-4.",
              },
            },
            {
              label: "Sim + ajustar texto do contador",
              decision:
                "Confirmada waitlist com correção de fuso e ajuste no rótulo de contagem regressiva.",
              result: {
                stage: "implementation",
                text: "UI · Exibir tempo restante no fuso local do participante com referência explícita em minutos.",
              },
            },
          ],
        },
        {
          text: "Como devemos tratar ofertas que já estejam abertas durante a transição do horário de verão?",
          choices: [
            {
              label: "Calcular tudo em UTC (Recomendado)",
              decision:
                "Armazenar e comparar expires_at exclusivamente em UTC para eliminar saltos de horário de verão.",
              result: {
                stage: "plan",
                text: "AC-5 · Ofertas criadas antes da virada do horário de verão mantêm exatamente 15 minutos reais.",
              },
            },
            {
              label: "Estender ofertas na transição +15 min",
              decision:
                "Calcular em UTC e conceder tolerância única de 15 minutos para ofertas emitidas na hora da virada.",
              result: {
                stage: "plan",
                text: "AC-5 · Ofertas abertas na hora da virada ganham tolerância de 15 minutos sem expirar antes.",
              },
            },
          ],
        },
      ],
      plan: {
        id: "plan",
        details: [
          "T1 · Escrever teste de regressão que simula a virada do horário de verão e falha no código atual.",
          "T2 · Migrar comparação de expiração para relógio monotônico/UTC e validar AC-1..AC-5.",
        ],
        title: "Plano",
        text: "Bugs sempre começam por um teste que reproduz a falha. O plano cria o teste de fuso primeiro (T1), aplica a correção em UTC (T2) e reexecuta toda a regressão.",
      },
      stages: [
        {
          id: "checks",
          details: [
            "waitlist.expiry.test.ts · keeps exact 15m window across DST jump → FALHOU (expirou após -45m).",
          ],
          title: "Bug reproduzido em teste",
          text: "O novo teste automatizado reproduziu o bug exatamente como relatado na virada do horário de verão.",
        },
        {
          id: "implementation",
          title: "Correção aplicada",
          text: "O cálculo de expiração passou a persistir e comparar timestamps em UTC, mantendo a formatação local apenas na exibição ao usuário.",
        },
        {
          id: "review",
          details: [
            "Revisão independente (plan) · git diff mínimo, sem dívida de legibilidade.",
            "AC-5 · keeps exact 15m window across DST jump → aprovado.",
            "Regressão · AC-1..AC-4 continuam passando com 0 warnings.",
          ],
          title: "Revisão independente",
          text: "A camada de planejamento auditou o diff real e confirmou o novo teste AC-5 junto da regressão completa.",
        },
        {
          id: "save",
          details: [
            ".tailor/features/waitlist.md · Adicionado AC-5, evidência do teste e data da correção.",
            ".tailor/project.md · Histórico atualizado; .tailor/session/ removida.",
          ],
          title: "Salvamento",
          text: "Registro da funcionalidade atualizado e correção salva como commit fix: na branch configurada.",
        },
      ],
      saved: "Correção verificada e salva",
      output: "fix: expire waitlist offers in UTC without DST drift",
      evidence: {
        title: "Como o Tailor garante que o bug não volta",
        expectation: "Regressão protegida",
        criterion: "Ofertas mantêm a janela exata na virada de fuso (AC-5).",
        method: "Teste de reprodução antes da correção",
        proof: "keeps exact 15m window across DST jump",
        verdict: "Registro atualizado",
        result: "Aprovado · waitlist.md atualizado com evidência",
      },
    },
    remove: {
      command: "tailor-remove-feature",
      group: "features",
      menuLabel: "Remover funcionalidade — sorteio legado",
      summary:
        "Mapeia todo o impacto, entrega guia de backup/migração antes de apagar dados, remove código e limpa dependências.",
      window: "Festival Encore · tailor-remove-feature",
      request:
        "/tailor-remove-feature A fila de espera substituiu o sorteio manual antigo de ingressos (raffle). Quero removê-lo com segurança.",
      confirmation: {
        id: "confirmation",
        title: "Aprovação explícita de remoção",
        text: "Remoções exigem consentimento protegido. Mapeei 6 arquivos, 1 tabela (raffle_entries), 1 dependência exclusiva e 1 regra na skill de negócio. Confirme para gerar o guia de backup e remover.",
      },
      questions: [
        {
          text: "A tabela raffle_entries tem histórico de sorteios passados. O que devemos fazer com esses dados em produção?",
          choices: [
            {
              label: "Arquivar + guia de backup (Recomendado)",
              decision:
                "Entregar guia de dump/snapshot antes de executar e manter exportação de auditoria antes de remover a tabela.",
              result: {
                stage: "delivery",
                text: "Backup e migração · Guia docs/migrations/remove-raffle.md entregue antes de qualquer alteração destrutiva.",
              },
            },
            {
              label: "Manter tabela somente leitura",
              decision:
                "Remover rotas e código do sorteio preservando a tabela raffle_entries intacta para auditoria.",
              result: {
                stage: "delivery",
                text: "Preservação de dados · Código removido sem DROP TABLE; guia documenta limpeza futura opcional.",
              },
            },
          ],
        },
        {
          text: "O link “Sorteio” aparece no menu de shows esgotados. O que deve entrar no lugar dele?",
          choices: [
            {
              label: "Redirecionar para Lista de espera (Recomendado)",
              decision:
                "Substituir o botão de sorteio pelo acesso direto à lista de espera e redirecionar /raffle para /waitlist.",
              result: {
                stage: "implementation",
                text: "Navegação · Link legado redireciona 301 para /waitlist; zero links quebrados.",
              },
            },
            {
              label: "Remover item do menu",
              decision:
                "Retirar completamente o item da navegação e retornar 410 Gone na rota antiga.",
              result: {
                stage: "implementation",
                text: "Navegação · Item removido do menu e rota /raffle responde 410 Gone.",
              },
            },
          ],
        },
      ],
      plan: {
        id: "plan",
        details: [
          "T1 · Entregar guia de backup/migração antes de tocar no schema.",
          "T2 · Remover módulos, rotas, testes antigos e pacote órfão do sorteio.",
          "T3 · Atualizar skill de negócio, rodar regressão completa e OSV-Scanner.",
        ],
        title: "Plano de remoção limpa",
        text: "Primeiro o Tailor gera o guia de backup/migração, depois remove código, rotas e dependência órfã, e roda a suíte inteira para garantir zero referências quebradas.",
      },
      stages: [
        {
          id: "delivery",
          title: "Guia de backup entregue",
          text: "Antes de apagar qualquer recurso, o Tailor gerou o passo a passo de snapshot e rollback para o ambiente de produção.",
        },
        {
          id: "implementation",
          title: "Código e dependência removidos",
          text: "Os 6 arquivos de raffle, a dependência exclusiva do lockfile e a regra antiga na skill de negócio foram removidos sem deixar código morto.",
        },
        {
          id: "review",
          details: [
            "Build e analisadores · 0 imports órfãos, 0 warnings.",
            "Testes · Toda a suíte do Encore passou após a remoção.",
            "Scanners · OSV-Scanner e Gitleaks limpos no novo lockfile.",
          ],
          title: "Regressão e revisão",
          text: "Revisão independente confirmou zero referências órfãs, links intactos e documentação atualizada.",
        },
        {
          id: "save",
          details: [
            ".tailor/features/raffle.md · Removido e registrado no histórico de project.md.",
            ".tailor/skills/business/ · Glossário limpo sem termos do sorteio legado.",
          ],
          title: "Salvamento",
          text: "Memória do projeto atualizada e remoção registrada em commit limpo.",
        },
      ],
      saved: "Funcionalidade removida com segurança",
      output: "refactor: remove legacy ticket raffle",
      evidence: {
        title: "Remoção sem surpresas em produção",
        expectation: "Proteção de dados e links",
        criterion: "Zero código morto, backup documentado e rotas tratadas.",
        method: "Análise de impacto + suíte de regressão",
        proof: "docs/migrations/remove-raffle.md + 0 warnings",
        verdict: "Portão protegido",
        result: "Aprovado · consentimento explícito registrado",
      },
    },
    adopt: {
      command: "tailor-adopt-project",
      group: "lifecycle",
      menuLabel: "Adotar projeto existente — bilheteria legada",
      summary:
        "Mapeia stack, arquitetura, features e avisos herdados de um repositório real e cria .tailor/ sem reescrever o app.",
      window: "Bilheteria legada Encore · tailor-adopt-project",
      request:
        "/tailor-adopt-project Quero trazer nosso repositório legado da bilheteria do Encore para o Tailor sem reescrever a aplicação.",
      confirmation: {
        id: "confirmation",
        title: "Mapa confirmado do projeto",
        text: "Mapeamento concluído sem alterar o código da aplicação. Confirme para gravar .tailor/, aprovar as skills oficiais Nível 2 e criar os bridges das ferramentas de IA.",
      },
      questions: [
        {
          text: "Inspecionei o repositório: API Node.js + Express + PostgreSQL, 4 módulos (ingressos, check-in, relatórios, estornos) e 14 avisos de linter herdados. Esse mapa representa o sistema hoje?",
          choices: [
            {
              label: "Sim, mapa exato (Recomendado)",
              decision:
                "Confirmados stack, 4 funcionalidades existentes e baseline de 14 warnings herdados sem reescrita.",
              result: {
                stage: "implementation",
                text: ".tailor/project.md · Stack, arquitetura e 4 funcionalidades documentadas a partir do código real.",
              },
            },
            {
              label: "Sim, mas estornos está desativado",
              decision:
                "Confirmado o mapa marcando o módulo de estornos como desativado para remoção futura.",
              result: {
                stage: "implementation",
                text: ".tailor/project.md · 3 funcionalidades ativas + estornos marcado como legado pendente.",
              },
            },
          ],
        },
        {
          text: "Como devemos lidar com os 14 avisos de linter que o repositório já tem hoje?",
          choices: [
            {
              label: "Registrar baseline e zerar aos poucos (Recomendado)",
              decision:
                "Registrar baseline=14 em state.json: código novo tem zero warnings e dívida antiga é paga nas áreas tocadas.",
              result: {
                stage: "plan",
                text: "Pending · warningsBaseline: 14 registrado; zero regressão permitida em novas entregas.",
              },
            },
            {
              label: "Exigir zero warnings só após primeira feature",
              decision:
                "Manter baseline registrado e definir o exemplar de legibilidade na primeira feature adicionada com o Tailor.",
              result: {
                stage: "plan",
                text: "Exemplar · A primeira tailor-add-feature definirá .tailor/exemplar.md e a lista de dívida de legibilidade.",
              },
            },
          ],
        },
      ],
      plan: {
        id: "plan",
        details: [
          "Sem scaffolding e sem reescrever o app existente.",
          "Criar .tailor/state.json, project.md, features/*.md, skills Nível 2 oficiais (SOURCE.md) e skills de negócio.",
          "Gerar bridges AGENTS.md, CLAUDE.md e .github/copilot-instructions.md.",
        ],
        title: "Plano de adoção",
        text: "O Tailor inicializa toda a memória e os bridges no repositório legado preservando 100% do código de produção intacto.",
      },
      stages: [
        {
          id: "skills",
          details: [
            ".tailor/skills/tech/ · Skills oficiais Node.js LTS e PostgreSQL auditadas e aprovadas.",
            ".tailor/skills/business/ · Glossário de bilheteria e regras de check-in extraídos do código.",
          ],
          title: "Skills oficiais e de negócio",
          text: "As skills de tecnologia foram obtidas das fontes oficiais (com SOURCE.md) e as regras do negócio foram consolidadas em .tailor/skills/business/.",
        },
        {
          id: "implementation",
          title: "Memória e bridges criados",
          text: "Gravados .tailor/project.md, state.json (initialized: true), especificações iniciais das features e os bridges para todas as ferramentas de IA.",
        },
        {
          id: "checks",
          details: [
            "Suite existente · Todos os 48 testes legados continuam passando.",
            "Código de produção · 0 arquivos da aplicação alterados.",
          ],
          title: "Validação sem impacto",
          text: "A suíte original rodou intacta confirmando que a adoção não quebrou nada no repositório existente.",
        },
        {
          id: "save",
          details: [
            "Próximo passo · A primeira tailor-add-feature criará o exemplar de código do projeto.",
          ],
          title: "Salvamento",
          text: "Adoção salva em commit único. A partir de agora, qualquer IA abre o repositório já conhecendo todo o contexto.",
        },
      ],
      saved: "Projeto existente adotado",
      output: "chore: adopt Encore box office under Tailor",
      evidence: {
        title: "Adoção de legado sem reescrever nada",
        expectation: "Preservar o app em produção",
        criterion:
          "Memória .tailor/ e bridges criados com 0 linhas de app reescritas.",
        method: "Auditoria de código + suíte existente",
        proof: "48 legacy tests passed · warningsBaseline: 14",
        verdict: "Repositório pronto",
        result: "Aprovado · pronto para add/change-feature",
      },
    },
    resume: {
      command: "tailor-resume-session",
      group: "maintenance",
      menuLabel: "Retomar sessão — continuar em outra IA",
      summary:
        "Lê lock.json e checkpoint.json de uma sessão parada no Claude Code e continua exatamente na tarefa T3 no Codex.",
      window: "Festival Encore · tailor-resume-session",
      request:
        "/tailor-resume-session A cota do Claude Code acabou no meio da lista de espera. Continue aqui no Codex de onde parou.",
      confirmation: {
        id: "confirmation",
        title: "Sessão localizada no checkpoint",
        text: "Li .tailor/session/lock.json e checkpoint.json: tailor-add-feature (waitlist) parou na tarefa T3 com T1 e T2 já concluídas. Confirme para transferir o lock e continuar.",
      },
      questions: [
        {
          text: "Encontrei trabalho salvo na tarefa T3 (worker de ofertas). Como prefere retomar no Codex?",
          choices: [
            {
              label: "Retomar exatamente de T3 (Recomendado)",
              decision:
                "Atualizar lock.json de claude-code para codex e retomar T3 preservando todo o trabalho já concluído em T1 e T2.",
              result: {
                stage: "checkpoint",
                text: "Lock transferido · tool: claude-code → codex; T1 e T2 mantidas como concluídas.",
              },
            },
            {
              label: "Conferir diff de T1/T2 antes de T3",
              decision:
                "Exibir resumo do git diff atual de T1 e T2 antes de concluir T3 e seguir para os portões.",
              result: {
                stage: "checkpoint",
                text: "Auditoria pré-retomada · Diff local de T1/T2 validado sem conflitos antes de T3.",
              },
            },
          ],
        },
      ],
      plan: {
        id: "plan",
        details: [
          "T1 [concluída] · Contrato da fila (preservado).",
          "T2 [concluída] · Tela da fila (preservada).",
          "T3 [retomando] · Finalizar worker de ofertas, rodar portões e revisão independente.",
        ],
        title: "Plano recuperado",
        text: "Nenhum passo é repetido: o Tailor recarrega apenas o briefing da tarefa ativa (<= 4 KB) e as decisões já aprovadas.",
      },
      stages: [
        {
          id: "checkpoint",
          title: "Lock atualizado entre ferramentas",
          text: "O checkpoint manteve o snapshot de regras da sessão original, garantindo comportamento idêntico mesmo trocando de IA.",
        },
        {
          id: "implementation",
          title: "Tarefa T3 concluída",
          text: "O worker de ofertas foi finalizado respeitando o contrato T1 e integrado com a tela entregue em T2.",
        },
        {
          id: "review",
          details: [
            "Portões · Formatador, build sem warnings, testes AC-1..AC-4 e revisão do git diff aprovados.",
          ],
          title: "Portões e revisão final",
          text: "Todos os critérios de aceite passaram com evidências completas antes do commit.",
        },
        {
          id: "save",
          details: [
            ".tailor/session/ · Pasta temporária e lock removidos após o commit bem-sucedido.",
          ],
          title: "Salvamento e limpeza do lock",
          text: "Entrega finalizada, memória atualizada e sessão encerrada sem perder nenhum minuto do trabalho anterior.",
        },
      ],
      saved: "Sessão retomada e concluída",
      output: "feat: add a waitlist for sold-out sets",
      evidence: {
        title: "Continuidade sem perda entre ferramentas",
        expectation: "Zero retrabalho ao trocar de IA",
        criterion: "Retoma em T3 sem refazer entrevista nem T1/T2.",
        method: "Checkpoint estruturado <= 8 KB",
        proof: ".tailor/session/checkpoint.json · lock claude-code → codex",
        verdict: "Retomada íntegra",
        result: "Aprovado · entrega concluída e lock liberado",
      },
    },
    "update-stack": {
      command: "tailor-update-stack",
      group: "maintenance",
      menuLabel: "Atualizar stack — política LTS com regressão",
      summary:
        "Audita versões reais contra a política LTS, descarta betas/RCs, atualiza só o aprovado e roda toda a regressão.",
      window: "Festival Encore · tailor-update-stack",
      request:
        "/tailor-update-stack Verifique se há atualizações seguras para a stack do Encore seguindo a política LTS.",
      confirmation: {
        id: "confirmation",
        title: "Plano de atualização aprovado",
        text: "Atualizaremos um item por vez, travando o lockfile e validando build, suíte completa e OSV-Scanner a cada passo. Confirme para executar.",
      },
      questions: [
        {
          text: "Auditei o repositório: há atualização estável para Astro e patch de segurança em Node.js LTS (ignorei um beta/RC). O que você aprova atualizar agora?",
          choices: [
            {
              label: "Atualizar Node LTS e Astro estável (Recomendado)",
              decision:
                "Atualizar Node.js para o patch LTS atual e Astro para a última estável, mantendo fora qualquer RC/beta.",
              result: {
                stage: "implementation",
                text: "Upgrades · Node.js LTS e Astro estável atualizados um por vez com lockfile regenerado.",
              },
            },
            {
              label: "Só patches de segurança agora",
              decision:
                "Aplicar somente patches de segurança de baixo risco e deixar minor upgrades para a próxima janela.",
              result: {
                stage: "implementation",
                text: "Upgrades · Apenas patches de segurança aplicados no lockfile.",
              },
            },
          ],
        },
      ],
      plan: {
        id: "plan",
        details: [
          "Política · LTS primeiro → STS estável → nunca beta, RC ou preview.",
          "Ordem · Atualizar 1 tecnologia por vez, rodar build sem warnings, testes completos e OSV-Scanner.",
        ],
        title: "Plano de upgrade controlado",
        text: "Cada atualização é isolada para identificar qualquer quebra na hora e manter o projeto sempre verde.",
      },
      stages: [
        {
          id: "implementation",
          title: "Dependências atualizadas",
          text: "Versões atualizadas e pinadas no lockfile e nos arquivos de CI com paridade total.",
        },
        {
          id: "checks",
          details: [
            "Build e analisadores · 0 warnings com as novas versões.",
            "Testes · 100% da suíte de regressão passou.",
            "OSV-Scanner · 0 vulnerabilidades conhecidas restantes.",
          ],
          title: "Regressão e auditoria",
          text: "A suíte completa, os analisadores e o scanner de vulnerabilidades confirmaram zero regressões.",
        },
        {
          id: "save",
          details: [
            ".tailor/project.md · Seção Stack atualizada com novas versões exatas e registro em History.",
          ],
          title: "Salvamento",
          text: "Versões atualizadas registradas na memória do projeto e salvas como commit build:.",
        },
      ],
      saved: "Stack atualizada e verificada",
      output: "build: upgrade Node.js LTS and Astro stable",
      evidence: {
        title: "Upgrade sem surpresas nem pacotes beta",
        expectation: "Apenas versões LTS/estáveis aprovadas",
        criterion: "Build zero warnings, regressão verde e OSV-Scanner limpo.",
        method: "Upgrade incremental + auditoria de lockfile",
        proof: "osv-scanner: 0 vulnerabilities · full test suite passed",
        verdict: "Atualização segura",
        result: "Aprovado · stack e CI sincronizados",
      },
    },
    "update-skills": {
      command: "tailor-update-skills",
      group: "maintenance",
      menuLabel: "Atualizar skills — fontes oficiais Nível 2",
      summary:
        "Consulta as fontes oficiais listadas em SOURCE.md, audita segurança e refresca apenas as skills Nível 2 do projeto.",
      window: "Festival Encore · tailor-update-skills",
      request:
        "/tailor-update-skills Confira se as skills de tecnologia e estilo do Encore têm versões mais recentes nas fontes oficiais.",
      confirmation: {
        id: "confirmation",
        title: "Atualizações de skills auditadas",
        text: "Verifiquei cada SOURCE.md das skills Nível 2 (sem adicionar novas skills nem tocar em Nível 1). Confirme para aplicar as atualizações auditadas.",
      },
      questions: [
        {
          text: "Encontrei revisão oficial mais recente para as skills de TypeScript e PostgreSQL (ambas passaram na auditoria de segurança). Deseja atualizar e salvar no catálogo local SHA-256?",
          choices: [
            {
              label: "Atualizar + salvar no catálogo local (Recomendado)",
              decision:
                "Atualizar TypeScript e PostgreSQL em .tailor/skills/ e atualizar a cópia verificada por SHA-256 no catálogo local.",
              result: {
                stage: "skills",
                text: "Catálogo local · ~/.tailor/skill-catalog/ atualizado com escrita atômica e hash SHA-256.",
              },
            },
            {
              label: "Atualizar apenas neste repositório",
              decision:
                "Atualizar somente .tailor/skills/ deste projeto sem gravar no catálogo local da máquina.",
              result: {
                stage: "skills",
                text: "Escopo local · Apenas .tailor/skills/ do Encore atualizado; máquina intacta.",
              },
            },
          ],
        },
      ],
      plan: {
        id: "plan",
        details: [
          "Escopo estrito · Somente skills Nível 2 já presentes no projeto; nunca altera Nível 1 global.",
          "Auditoria · Verificação de arquivos ocultos, ausência de chamadas de rede ou acesso a credenciais.",
        ],
        title: "Plano de atualização de skills",
        text: "O Tailor atualiza somente skills oficiais aprovadas, fixa commit/versão em SOURCE.md e confirma se os analisadores continuam verdes.",
      },
      stages: [
        {
          id: "skills",
          title: "Skills Nível 2 refrescadas",
          text: "Documentação, idioms.md e SOURCE.md atualizados com o commit e versão exatos da fonte oficial.",
        },
        {
          id: "checks",
          details: [
            "Analisadores · Novas regras de estilo verificadas contra o código atual com 0 warnings.",
          ],
          title: "Compatibilidade verificada",
          text: "Formatador, analisadores e testes confirmaram que o projeto está em conformidade com as orientações atualizadas.",
        },
        {
          id: "save",
          details: [
            ".tailor/skills/tech/ e style/ · SOURCE.md pinado com data e revisão atuais.",
          ],
          title: "Salvamento",
          text: "Skills atualizadas salvas em commit chore: com rastreabilidade completa.",
        },
      ],
      saved: "Skills oficiais atualizadas",
      output: "chore: refresh Encore Level 2 skills from official sources",
      evidence: {
        title: "Orientação sempre fiel ao mantenedor oficial",
        expectation: "Proveniência auditada",
        criterion:
          "Apenas fontes oficiais pinadas em SOURCE.md, sem tocar em Nível 1.",
        method: "Auditoria de segurança + verificação SHA-256",
        proof: "SOURCE.md pinned · OWASP skill vetting passed",
        verdict: "Skills atualizadas",
        result: "Aprovado · pronto para os próximos comandos",
      },
    },
    preferences: {
      command: "tailor-preferences",
      group: "maintenance",
      menuLabel: "Preferências — perfil, branch, catálogo e MCP",
      summary:
        "Ajusta preferências da máquina (perfil, catálogo local, MCP opcional sem telemetria) e do projeto (saveMode e README).",
      window: "Festival Encore · tailor-preferences",
      request:
        "/tailor-preferences Quero ativar o modo de salvamento por branch para abrir PRs e conferir minhas preferências de máquina.",
      confirmation: {
        id: "confirmation",
        title: "Resumo das preferências",
        text: "Comando leve (sem guard de modelo pesado). Confirme para gravar as preferências da máquina e atualizar o projeto Encore.",
      },
      questions: [
        {
          text: "Nas preferências da máquina (~/.tailor/preferences.json): quer manter o catálogo local de skills e habilitar o MCP opcional chrome-devtools-mcp (telemetria desativada)?",
          choices: [
            {
              label: "Catálogo ativo + MCP opcional (Recomendado)",
              decision:
                "Manter skillCatalog: true e configurar chrome-devtools-mcp com --no-usage-statistics sem sobrescrever configs suas.",
              result: {
                stage: "implementation",
                text: "Máquina · ~/.tailor/preferences.json atualizado; MCP gravado apenas em entradas gerenciadas pelo Tailor.",
              },
            },
            {
              label: "100% offline (sem MCP)",
              decision:
                "Manter skillCatalog: true e rodar 100% offline sem nenhum servidor MCP configurado.",
              result: {
                stage: "implementation",
                text: "Máquina · Modo 100% offline mantido; zero entradas MCP adicionadas.",
              },
            },
          ],
        },
        {
          text: "Neste projeto, ao trocar saveMode de main para branch, quer gerar também o guia de proteção de branch (docs/repository.md)?",
          choices: [
            {
              label: "Sim, branch + docs/repository.md (Recomendado)",
              decision:
                "Definir saveMode: branch (tailor/<tipo>/<slug>) e gerar docs/repository.md mapeado para GitHub.",
              result: {
                stage: "delivery",
                text: "Governança · docs/repository.md criado com regras recomendadas de proteção da branch principal.",
              },
            },
            {
              label: "Só trocar saveMode para branch",
              decision:
                "Atualizar .tailor/state.json para saveMode: branch sem criar o guia adicional.",
              result: {
                stage: "delivery",
                text: "Configuração · state.json atualizado para criar branches tailor/<tipo>/<slug> a cada comando.",
              },
            },
          ],
        },
      ],
      plan: {
        id: "plan",
        details: [
          "Preferências da máquina · Gravadas em ~/.tailor/preferences.json (nunca commitadas no projeto).",
          "Preferências do projeto · saveMode e política de repositório atualizados em .tailor/state.json.",
        ],
        title: "Ajuste direto",
        text: "Preferências são aplicadas de forma atômica sem sobrescrever configurações que você mantém fora do Tailor.",
      },
      stages: [
        {
          id: "implementation",
          title: "Preferências da máquina salvas",
          text: "Perfil e catálogo local salvos na máquina para não perguntar novamente em cada novo repositório.",
        },
        {
          id: "delivery",
          title: "Política do projeto atualizada",
          text: "Os próximos comandos do Encore agora abrem uma branch tailor/<tipo>/<slug> pronta para Pull Request.",
        },
        {
          id: "save",
          details: [
            ".tailor/state.json · saveMode: branch gravado e sincronizado.",
          ],
          title: "Salvamento",
          text: "Preferências do projeto salvas em commit limpo.",
        },
      ],
      saved: "Preferências atualizadas",
      output: "chore: switch Encore save mode to pull-request branches",
      evidence: {
        title: "Controle fino sem mexer nas suas configs",
        expectation: "Preferências separadas por escopo",
        criterion: "Máquina em ~/.tailor e projeto em .tailor/state.json.",
        method: "Escrita isolada sem sobrescrever arquivos do usuário",
        proof: "saveMode: branch · zero user configs overwritten",
        verdict: "Configuração aplicada",
        result: "Aprovado · próximo comando abre branch de PR",
      },
    },
    status: {
      command: "tailor",
      group: "maintenance",
      menuLabel: "Status rápido — diagnóstico somente leitura",
      summary:
        "Comando read-only que lê .tailor/, resume stack, features entregues, dívida pendente e recomenda o próximo passo.",
      window: "Festival Encore · tailor (somente leitura)",
      request: "/tailor",
      confirmation: {
        id: "confirmation",
        title: "Diagnóstico pronto",
        text: "Leitura somente leitura concluída (nenhum arquivo alterado, sem guard de modelo pesado). Confirme para abrir o panorama completo e a recomendação.",
      },
      questions: [
        {
          text: "Encontrei o projeto Festival Encore inicializado (.tailor/state.json). Quer ver o resumo executivo ou detalhar pendências e próximos comandos?",
          choices: [
            {
              label: "Resumo completo + recomendação (Recomendado)",
              decision:
                "Exibir stack, contagem de features, dívida técnica, estado de sessão e próximo comando sugerido.",
              result: {
                stage: "review",
                text: "Panorama · Stack TypeScript/Astro/PostgreSQL · 3 features entregues · 0 dívida · 0 sessão travada.",
              },
            },
            {
              label: "Checar se há sessão pausada ou avisos",
              decision:
                "Verificar .tailor/session/ e .tailor/project.md → Pending antes de iniciar novo trabalho.",
              result: {
                stage: "review",
                text: "Saúde · Nenhum lock ativo em .tailor/session/; warningsBaseline: null; readabilityDebt: 0.",
              },
            },
          ],
        },
      ],
      plan: {
        id: "plan",
        details: [
          "Modo somente leitura · Nenhum arquivo modificado, nenhum lock criado, nenhum commit gerado.",
          "Budget · Lê apenas state.json e o índice compacto de project.md (<= 16 KB).",
        ],
        title: "Leitura rápida de contexto",
        text: "O comando base tailor existe para orientar sua próxima ação em segundos consumindo o mínimo de contexto.",
      },
      stages: [
        {
          id: "review",
          details: [
            "Features recentes · 1. waitlist (verificada) · 2. schedule · 3. passes.",
            "Recomendação · Use tailor-add-feature para nova função ou tailor-change-feature para ajustar uma existente.",
          ],
          title: "Panorama do Festival Encore",
          text: "O repositório está saudável, sem sessões interrompidas e sem dívida aberta. Próximo passo sugerido: evoluir uma funcionalidade existente ou criar a próxima.",
        },
      ],
      saved: "Diagnóstico concluído (somente leitura)",
      output:
        "Próximo comando sugerido: tailor-add-feature ou tailor-change-feature",
      evidence: {
        title: "Orientação instantânea sem alterar um arquivo",
        expectation: "Inspeção segura e leve",
        criterion: "Resumo claro de stack, features, dívida e sessões ativas.",
        method: "Leitura direta de .tailor/state.json e project.md",
        proof: "0 files modified · read-only status overview",
        verdict: "Pronto para agir",
        result: "Concluído · próximo comando recomendado",
      },
    },
  },
  en: {
    change: {
      command: "tailor-change-feature",
      group: "features",
      menuLabel: "Change a feature — DST expiry bug fix",
      summary:
        "Finds waitlist via the Top 10 index, reproduces the bug with a failing test first, fixes it in UTC, and updates proof.",
      window: "Encore Festival · tailor-change-feature",
      request:
        "/tailor-change-feature During daylight saving time, waitlist offers expired 1 hour early.",
      confirmation: {
        id: "confirmation",
        title: "Change summary",
        text: "Identified the affected feature (waitlist) and desired fix. Tailor starts with a failing test that reproduces the DST bug before changing code. Confirm to proceed.",
      },
      questions: [
        {
          text: "I checked the recent-first feature index and found waitlist (.tailor/features/waitlist.md). Is that the feature we’re fixing?",
          choices: [
            {
              label: "Yes, waitlist (Recommended)",
              decision:
                "Confirmed waitlist feature; existing rules and AC-1..AC-4 loaded.",
              result: {
                stage: "plan",
                text: "Scope · Fix waitlist expiry math only while preserving AC-1..AC-4.",
              },
            },
            {
              label: "Yes + clarify countdown label",
              decision:
                "Confirmed waitlist with UTC fix plus explicit remaining-minutes label in the UI.",
              result: {
                stage: "implementation",
                text: "UI · Show remaining claim time in local timezone with explicit minute countdown.",
              },
            },
          ],
        },
        {
          text: "How should we handle offers already active across the daylight-saving transition?",
          choices: [
            {
              label: "Compute in UTC (Recommended)",
              decision:
                "Store and compare expires_at strictly in UTC so DST jumps never shorten an offer.",
              result: {
                stage: "plan",
                text: "AC-5 · Offers created before a DST jump keep the exact 15 real minutes.",
              },
            },
            {
              label: "Add +15 min transition grace",
              decision:
                "Compute in UTC and grant a one-time 15-minute grace window for offers issued during the shift.",
              result: {
                stage: "plan",
                text: "AC-5 · Offers active during the DST shift get a 15-minute grace window without early expiry.",
              },
            },
          ],
        },
      ],
      plan: {
        id: "plan",
        details: [
          "T1 · Write a regression test simulating the DST transition that fails on current code.",
          "T2 · Switch expiry comparison to UTC and verify AC-1..AC-5.",
        ],
        title: "Plan",
        text: "Bugs always start with a failing reproduction test (T1), followed by the UTC fix (T2) and full regression checks.",
      },
      stages: [
        {
          id: "checks",
          details: [
            "waitlist.expiry.test.ts · keeps exact 15m window across DST jump → FAILED (expired after -45m).",
          ],
          title: "Bug reproduced in test",
          text: "The new automated test reproduces the exact daylight-saving early expiry before any code change.",
        },
        {
          id: "implementation",
          title: "Fix implemented",
          text: "Offer expiry now persists and compares timestamps strictly in UTC while formatting locally only in the UI.",
        },
        {
          id: "review",
          details: [
            "Independent plan-tier review · Minimal git diff, zero readability debt.",
            "AC-5 · keeps exact 15m window across DST jump → passed.",
            "Regression · AC-1..AC-4 continue passing with 0 warnings.",
          ],
          title: "Independent review",
          text: "The planning tier audited the real git diff and verified AC-5 alongside the full regression suite.",
        },
        {
          id: "save",
          details: [
            ".tailor/features/waitlist.md · Added AC-5, test proof, and change date.",
            ".tailor/project.md · History updated; .tailor/session/ deleted.",
          ],
          title: "Save",
          text: "Feature record updated and fix committed cleanly on the configured branch.",
        },
      ],
      saved: "Fix verified and saved",
      output: "fix: expire waitlist offers in UTC without DST drift",
      evidence: {
        title: "How Tailor ensures bugs stay fixed",
        expectation: "Protected regression",
        criterion:
          "Offers keep their exact window across timezone shifts (AC-5).",
        method: "Failing reproduction test before fix",
        proof: "keeps exact 15m window across DST jump",
        verdict: "Updated ledger",
        result: "Passed · waitlist.md updated with proof",
      },
    },
    remove: {
      command: "tailor-remove-feature",
      group: "features",
      menuLabel: "Remove a feature — legacy ticket raffle",
      summary:
        "Maps full impact, delivers a backup/migration guide before touching data, removes dead code, and cleans dependencies.",
      window: "Encore Festival · tailor-remove-feature",
      request:
        "/tailor-remove-feature The waitlist replaced our old manual ticket raffle. Remove it cleanly.",
      confirmation: {
        id: "confirmation",
        title: "Explicit removal approval",
        text: "Removals are a protected gate. Impact mapped: 6 files, 1 table (raffle_entries), 1 exclusive package, and 1 business rule. Confirm to generate the backup guide and remove.",
      },
      questions: [
        {
          text: "The raffle_entries table holds past draw history. What should happen to production data?",
          choices: [
            {
              label: "Archive + backup guide (Recommended)",
              decision:
                "Deliver a snapshot/export guide before execution and archive historical rows before dropping the table.",
              result: {
                stage: "delivery",
                text: "Backup & migration · Delivered docs/migrations/remove-raffle.md prior to any destructive change.",
              },
            },
            {
              label: "Keep table read-only",
              decision:
                "Remove raffle routes and code while keeping raffle_entries untouched for audit.",
              result: {
                stage: "delivery",
                text: "Data preserved · Code removed with no DROP TABLE; optional cleanup guide documented.",
              },
            },
          ],
        },
        {
          text: "The “Raffle” link appears on sold-out shows. What should replace it?",
          choices: [
            {
              label: "Redirect to Waitlist (Recommended)",
              decision:
                "Replace the button with Waitlist and add a 301 redirect from /raffle to /waitlist.",
              result: {
                stage: "implementation",
                text: "Navigation · Legacy route redirects 301 to /waitlist; zero broken links.",
              },
            },
            {
              label: "Remove menu item",
              decision:
                "Remove the link cleanly and respond 410 Gone on /raffle.",
              result: {
                stage: "implementation",
                text: "Navigation · Menu entry removed and /raffle returns 410 Gone.",
              },
            },
          ],
        },
      ],
      plan: {
        id: "plan",
        details: [
          "T1 · Deliver backup and migration guide before touching schema.",
          "T2 · Remove raffle modules, routes, old tests, and unused package.",
          "T3 · Clean business skill, run full regression, and scan lockfile.",
        ],
        title: "Clean removal plan",
        text: "Tailor writes the backup guide first, removes every code and package trace, and runs the full regression suite.",
      },
      stages: [
        {
          id: "delivery",
          title: "Backup guide delivered",
          text: "Step-by-step production snapshot and rollback instructions written before any deletion runs.",
        },
        {
          id: "implementation",
          title: "Code & dependency removed",
          text: "All 6 raffle files, the orphaned dependency from the lockfile, and legacy business terms were removed cleanly.",
        },
        {
          id: "review",
          details: [
            "Build & analyzers · 0 orphaned imports, 0 warnings.",
            "Tests · Full Encore suite passed after removal.",
            "Scanners · OSV-Scanner and Gitleaks clean.",
          ],
          title: "Regression & review",
          text: "Independent review verified zero dead code, zero broken routes, and clean project memory.",
        },
        {
          id: "save",
          details: [
            ".tailor/features/raffle.md · Removed and logged in project.md History.",
            ".tailor/skills/business/ · Glossary updated with no legacy raffle terms.",
          ],
          title: "Save",
          text: "Project memory updated and removal saved as a clean refactor commit.",
        },
      ],
      saved: "Feature removed safely",
      output: "refactor: remove legacy ticket raffle",
      evidence: {
        title: "Removals without production surprises",
        expectation: "Protected data & routes",
        criterion: "Zero dead code, documented backup, and clean redirects.",
        method: "Impact analysis + full regression",
        proof: "docs/migrations/remove-raffle.md + 0 warnings",
        verdict: "Protected gate",
        result: "Passed · explicit consent recorded",
      },
    },
    adopt: {
      command: "tailor-adopt-project",
      group: "lifecycle",
      menuLabel: "Adopt an existing repo — legacy box office",
      summary:
        "Maps real stack, architecture, features, and inherited warnings and initializes .tailor/ without rewriting your app.",
      window: "Encore Legacy Box Office · tailor-adopt-project",
      request:
        "/tailor-adopt-project Bring our existing Encore box-office repository under Tailor without rewriting the app.",
      confirmation: {
        id: "confirmation",
        title: "Confirmed codebase map",
        text: "Mapping complete with zero edits to application code. Confirm to initialize .tailor/, approve official Level 2 skills, and generate AI tool bridges.",
      },
      questions: [
        {
          text: "I scanned the repo: Node.js + Express + PostgreSQL API, 4 modules (tickets, check-in, reports, refunds), and 14 inherited linter warnings. Does that match reality?",
          choices: [
            {
              label: "Yes, exact match (Recommended)",
              decision:
                "Confirmed stack, 4 existing features, and inherited baseline of 14 warnings with zero rewrite.",
              result: {
                stage: "implementation",
                text: ".tailor/project.md · Stack, architecture, and 4 features mapped from real code.",
              },
            },
            {
              label: "Yes, but refunds is retired",
              decision:
                "Confirmed map marking refunds as retired legacy pending removal.",
              result: {
                stage: "implementation",
                text: ".tailor/project.md · 3 active features + refunds flagged as pending legacy.",
              },
            },
          ],
        },
        {
          text: "How should we handle the 14 existing linter warnings?",
          choices: [
            {
              label: "Record baseline & pay down gradually (Recommended)",
              decision:
                "Store warningsBaseline: 14 in state.json — new code has zero warnings and touched areas pay down debt.",
              result: {
                stage: "plan",
                text: "Pending · warningsBaseline: 14 recorded; zero regressions allowed on new work.",
              },
            },
            {
              label: "Set exemplar on first new feature",
              decision:
                "Keep baseline recorded and let the first tailor-add-feature establish .tailor/exemplar.md.",
              result: {
                stage: "plan",
                text: "Exemplar · First tailor-add-feature will establish .tailor/exemplar.md and readability debt list.",
              },
            },
          ],
        },
      ],
      plan: {
        id: "plan",
        details: [
          "No scaffolding and zero rewrites of existing app files.",
          "Create .tailor/state.json, project.md, features/*.md, official Level 2 skills (SOURCE.md), and business skills.",
          "Write AGENTS.md, CLAUDE.md, and .github/copilot-instructions.md bridges.",
        ],
        title: "Adoption plan",
        text: "Tailor initializes project memory and AI tool bridges while keeping 100% of your production code untouched.",
      },
      stages: [
        {
          id: "skills",
          details: [
            ".tailor/skills/tech/ · Official Node.js LTS and PostgreSQL skills vetted and approved.",
            ".tailor/skills/business/ · Box-office glossary and check-in rules extracted from code.",
          ],
          title: "Official & business skills",
          text: "Technology skills come from official sources (with SOURCE.md) and domain rules live in .tailor/skills/business/.",
        },
        {
          id: "implementation",
          title: "Memory & bridges written",
          text: "Created .tailor/project.md, state.json (initialized: true), feature specs, and bridges for all AI tools.",
        },
        {
          id: "checks",
          details: [
            "Existing suite · All 48 legacy tests continue passing.",
            "Production code · 0 application files modified.",
          ],
          title: "Zero-impact verification",
          text: "The original test suite passed untouched, confirming safe adoption.",
        },
        {
          id: "save",
          details: [
            "Next step · The first tailor-add-feature creates the project’s code exemplar.",
          ],
          title: "Save",
          text: "Adoption committed cleanly. Every AI tool opening this repo now shares the same verified context.",
        },
      ],
      saved: "Existing project adopted",
      output: "chore: adopt Encore box office under Tailor",
      evidence: {
        title: "Brownfield adoption without rewriting",
        expectation: "Keep production untouched",
        criterion:
          ".tailor/ memory and bridges created with 0 app lines rewritten.",
        method: "Codebase audit + existing suite",
        proof: "48 legacy tests passed · warningsBaseline: 14",
        verdict: "Ready for Tailor",
        result: "Passed · ready for add/change-feature",
      },
    },
    resume: {
      command: "tailor-resume-session",
      group: "maintenance",
      menuLabel: "Resume a session — switch AI tools mid-task",
      summary:
        "Reads lock.json and checkpoint.json from an interrupted Claude Code run and finishes task T3 in Codex.",
      window: "Encore Festival · tailor-resume-session",
      request:
        "/tailor-resume-session Claude Code hit its usage limit mid-waitlist. Pick up right where it stopped here in Codex.",
      confirmation: {
        id: "confirmation",
        title: "Interrupted session found",
        text: "Read .tailor/session/lock.json and checkpoint.json: tailor-add-feature (waitlist) stopped on task T3 with T1 and T2 already complete. Confirm to transfer the lock and continue.",
      },
      questions: [
        {
          text: "Found saved progress at task T3 (offer worker). How do you want to resume in Codex?",
          choices: [
            {
              label: "Resume right at T3 (Recommended)",
              decision:
                "Update lock.json from claude-code to codex and resume T3 while keeping T1 and T2 intact.",
              result: {
                stage: "checkpoint",
                text: "Lock transferred · tool: claude-code → codex; T1 and T2 preserved as done.",
              },
            },
            {
              label: "Inspect T1/T2 diff before T3",
              decision:
                "Review the local git diff from T1 and T2 before finishing T3 and running quality gates.",
              result: {
                stage: "checkpoint",
                text: "Pre-resume check · Local T1/T2 diff verified clean before starting T3.",
              },
            },
          ],
        },
      ],
      plan: {
        id: "plan",
        details: [
          "T1 [done] · Queue contract (preserved).",
          "T2 [done] · Waitlist UI (preserved).",
          "T3 [resuming] · Finish offer worker, run quality gates and independent review.",
        ],
        title: "Recovered plan",
        text: "Zero repeated work: Tailor reloads only the active task briefing (<= 4 KB) and previously confirmed decisions.",
      },
      stages: [
        {
          id: "checkpoint",
          title: "Cross-tool lock updated",
          text: "The checkpoint kept the original session’s rule snapshot so behavior stays consistent across AI tools.",
        },
        {
          id: "implementation",
          title: "Task T3 completed",
          text: "The offer worker was finished against the T1 contract and verified alongside the T2 screen.",
        },
        {
          id: "review",
          details: [
            "Gates · Formatter, zero-warning build, AC-1..AC-4 tests, and real git diff review passed.",
          ],
          title: "Final gates & review",
          text: "Every acceptance criterion passed with concrete proof before saving.",
        },
        {
          id: "save",
          details: [
            ".tailor/session/ · Temporary folder and lock deleted after the commit succeeded.",
          ],
          title: "Save & release lock",
          text: "Work saved, project memory updated, and temporary session closed cleanly.",
        },
      ],
      saved: "Session resumed and completed",
      output: "feat: add a waitlist for sold-out sets",
      evidence: {
        title: "Zero lost work across AI tools",
        expectation: "No repeated interview or tasks",
        criterion: "Resumes at T3 preserving completed T1/T2 work.",
        method: "Structured checkpoint <= 8 KB",
        proof: ".tailor/session/checkpoint.json · lock claude-code → codex",
        verdict: "Clean handoff",
        result: "Passed · feature saved and lock released",
      },
    },
    "update-stack": {
      command: "tailor-update-stack",
      group: "maintenance",
      menuLabel: "Update stack — LTS policy with regression",
      summary:
        "Audits real versions against the LTS policy, skips betas/RCs, upgrades approved items one by one, and runs full regression.",
      window: "Encore Festival · tailor-update-stack",
      request:
        "/tailor-update-stack Check for safe stack upgrades in Encore following the LTS policy.",
      confirmation: {
        id: "confirmation",
        title: "Approved upgrade plan",
        text: "Tailor upgrades one item at a time, refreshes the lockfile, and validates build, full test suite, and OSV-Scanner at each step. Confirm to run.",
      },
      questions: [
        {
          text: "Audited the repo: stable Astro update and Node.js LTS security patch available (skipped an RC/beta). What do you approve upgrading?",
          choices: [
            {
              label: "Upgrade Node LTS & Astro stable (Recommended)",
              decision:
                "Upgrade Node.js to the latest LTS patch and Astro to latest stable, keeping all betas/RCs out.",
              result: {
                stage: "implementation",
                text: "Upgrades · Node.js LTS and Astro stable upgraded one at a time with locked dependencies.",
              },
            },
            {
              label: "Security patches only",
              decision:
                "Apply low-risk security patches only and defer minor framework bumps.",
              result: {
                stage: "implementation",
                text: "Upgrades · Security patches applied and pinned in lockfile.",
              },
            },
          ],
        },
      ],
      plan: {
        id: "plan",
        details: [
          "Policy · Latest LTS → latest STS → never beta, RC, or preview.",
          "Order · Upgrade 1 technology at a time, verify zero-warning build, full suite, and OSV-Scanner.",
        ],
        title: "Controlled upgrade plan",
        text: "Each upgrade is isolated so any breaking change surfaces immediately while keeping the build green.",
      },
      stages: [
        {
          id: "implementation",
          title: "Dependencies upgraded",
          text: "Versions pinned in the lockfile and CI workflows with full local/CI parity.",
        },
        {
          id: "checks",
          details: [
            "Build & analyzers · 0 warnings on the upgraded versions.",
            "Tests · 100% of the regression suite passed.",
            "OSV-Scanner · 0 known vulnerabilities remaining.",
          ],
          title: "Regression & security audit",
          text: "Full tests, analyzers, and OSV-Scanner confirmed zero regressions.",
        },
        {
          id: "save",
          details: [
            ".tailor/project.md · Stack section updated with exact versions and History entry.",
          ],
          title: "Save",
          text: "Updated versions recorded in project memory and saved as a build: commit.",
        },
      ],
      saved: "Stack upgraded and verified",
      output: "build: upgrade Node.js LTS and Astro stable",
      evidence: {
        title: "Upgrades without betas or breakage",
        expectation: "Approved LTS/stable releases only",
        criterion: "Zero-warning build, green regression, clean OSV-Scanner.",
        method: "Incremental upgrade + lockfile scan",
        proof: "osv-scanner: 0 vulnerabilities · full test suite passed",
        verdict: "Safe upgrade",
        result: "Passed · stack and CI in sync",
      },
    },
    "update-skills": {
      command: "tailor-update-skills",
      group: "maintenance",
      menuLabel: "Update skills — official Level 2 refresh",
      summary:
        "Checks official sources pinned in SOURCE.md, vets security, and refreshes project Level 2 skills without touching Level 1.",
      window: "Encore Festival · tailor-update-skills",
      request:
        "/tailor-update-skills Check if Encore’s technology and style skills have newer official revisions.",
      confirmation: {
        id: "confirmation",
        title: "Vetted skill updates ready",
        text: "Checked every Level 2 SOURCE.md (never adding unrequested skills or touching Level 1 global skills). Confirm to apply the vetted refreshes.",
      },
      questions: [
        {
          text: "Found newer official revisions for TypeScript and PostgreSQL skills (both passed security vetting). Refresh them and update your local SHA-256 catalog?",
          choices: [
            {
              label: "Refresh + update local catalog (Recommended)",
              decision:
                "Refresh TypeScript and PostgreSQL in .tailor/skills/ and update the SHA-256 verified local catalog.",
              result: {
                stage: "skills",
                text: "Local catalog · ~/.tailor/skill-catalog/ updated atomically with SHA-256 verification.",
              },
            },
            {
              label: "Refresh this repository only",
              decision:
                "Refresh .tailor/skills/ in Encore only without modifying the machine-local catalog.",
              result: {
                stage: "skills",
                text: "Repo-only · Encore .tailor/skills/ updated; machine catalog untouched.",
              },
            },
          ],
        },
      ],
      plan: {
        id: "plan",
        details: [
          "Strict scope · Existing Level 2 project skills only; never modifies Level 1 global skills.",
          "Vetting · Checked hidden files, zero network calls, and zero credential access.",
        ],
        title: "Skill refresh plan",
        text: "Tailor updates only approved official skills, pins exact commit/version in SOURCE.md, and verifies analyzers still pass.",
      },
      stages: [
        {
          id: "skills",
          title: "Level 2 skills refreshed",
          text: "Guidance, idioms.md, and SOURCE.md updated with exact upstream commits and versions.",
        },
        {
          id: "checks",
          details: [
            "Analyzers · Updated style guidance verified against codebase with 0 warnings.",
          ],
          title: "Compliance verified",
          text: "Formatter, analyzers, and tests confirmed the repository matches the refreshed guidance.",
        },
        {
          id: "save",
          details: [
            ".tailor/skills/tech/ & style/ · SOURCE.md pinned with current date and revision.",
          ],
          title: "Save",
          text: "Refreshed skills committed with full provenance.",
        },
      ],
      saved: "Official skills refreshed",
      output: "chore: refresh Encore Level 2 skills from official sources",
      evidence: {
        title: "Always aligned with technology owners",
        expectation: "Audited provenance",
        criterion: "Official sources pinned in SOURCE.md; Level 1 untouched.",
        method: "Security vetting + SHA-256 verification",
        proof: "SOURCE.md pinned · OWASP skill vetting passed",
        verdict: "Skills current",
        result: "Passed · ready for upcoming features",
      },
    },
    preferences: {
      command: "tailor-preferences",
      group: "maintenance",
      menuLabel: "Preferences — profile, branch mode & MCP",
      summary:
        "Updates machine preferences (profile, local catalog, optional zero-telemetry MCP) and project saveMode.",
      window: "Encore Festival · tailor-preferences",
      request:
        "/tailor-preferences Switch Encore to pull-request branch saves and review my machine preferences.",
      confirmation: {
        id: "confirmation",
        title: "Preferences summary",
        text: "Lightweight command (skips the heavy-model startup guard). Confirm to save machine and Encore project preferences.",
      },
      questions: [
        {
          text: "Machine preferences (~/.tailor/preferences.json): keep the local skill catalog enabled and opt into pinned chrome-devtools-mcp (telemetry off)?",
          choices: [
            {
              label: "Catalog on + opt-in MCP (Recommended)",
              decision:
                "Keep skillCatalog: true and write chrome-devtools-mcp (--no-usage-statistics) to managed entries only.",
              result: {
                stage: "implementation",
                text: "Machine · ~/.tailor/preferences.json updated; user-managed tool configs untouched.",
              },
            },
            {
              label: "100% offline (no MCP)",
              decision:
                "Keep skillCatalog: true and run 100% offline with zero MCP servers.",
              result: {
                stage: "implementation",
                text: "Machine · 100% offline mode kept; zero MCP entries added.",
              },
            },
          ],
        },
        {
          text: "When switching Encore’s saveMode from main to branch, should Tailor also generate docs/repository.md with branch protection guidance?",
          choices: [
            {
              label: "Yes, branch + docs/repository.md (Recommended)",
              decision:
                "Set saveMode: branch (tailor/<type>/<slug>) and generate GitHub-mapped docs/repository.md.",
              result: {
                stage: "delivery",
                text: "Governance · docs/repository.md generated with recommended branch-protection rules.",
              },
            },
            {
              label: "Switch saveMode to branch only",
              decision:
                "Update .tailor/state.json to saveMode: branch without generating the guide.",
              result: {
                stage: "delivery",
                text: "Config · state.json set to open tailor/<type>/<slug> branches per command.",
              },
            },
          ],
        },
      ],
      plan: {
        id: "plan",
        details: [
          "Machine preferences · Stored in ~/.tailor/preferences.json (never committed).",
          "Project preferences · saveMode and repo policy updated in .tailor/state.json.",
        ],
        title: "Direct update",
        text: "Preferences apply cleanly without ever overwriting user-owned AI tool configurations.",
      },
      stages: [
        {
          id: "implementation",
          title: "Machine preferences saved",
          text: "Profile and catalog preferences stored once on this machine so future projects never re-ask.",
        },
        {
          id: "delivery",
          title: "Project policy updated",
          text: "Future Encore commands now commit to tailor/<type>/<slug> branches ready for pull requests.",
        },
        {
          id: "save",
          details: [
            ".tailor/state.json · saveMode: branch recorded and synced.",
          ],
          title: "Save",
          text: "Project preferences committed cleanly.",
        },
      ],
      saved: "Preferences updated",
      output: "chore: switch Encore save mode to pull-request branches",
      evidence: {
        title: "Fine control without touching user configs",
        expectation: "Scoped preferences",
        criterion:
          "Machine settings in ~/.tailor and project settings in state.json.",
        method: "Managed-only config writes",
        proof: "saveMode: branch · zero user configs overwritten",
        verdict: "Preferences applied",
        result: "Passed · next command opens a PR branch",
      },
    },
    status: {
      command: "tailor",
      group: "maintenance",
      menuLabel: "Quick status — read-only project overview",
      summary:
        "Read-only entry command that reads .tailor/, summarizes stack, features, debt, and sessions, and recommends the next step.",
      window: "Encore Festival · tailor (read-only)",
      request: "/tailor",
      confirmation: {
        id: "confirmation",
        title: "Status check ready",
        text: "Read-only inspection complete (no files changed, skips heavy-model guard). Confirm to view the overview and recommended next step.",
      },
      questions: [
        {
          text: "Found initialized Encore Festival project (.tailor/state.json). Want the full overview or a focused check on pending debt and locks?",
          choices: [
            {
              label: "Full overview + next step (Recommended)",
              decision:
                "Show stack, delivered feature count, open debt, session state, and recommended next command.",
              result: {
                stage: "review",
                text: "Overview · TypeScript/Astro/PostgreSQL · 3 features delivered · 0 debt · 0 active locks.",
              },
            },
            {
              label: "Check paused sessions & debt",
              decision:
                "Inspect .tailor/session/ and .tailor/project.md → Pending before starting new work.",
              result: {
                stage: "review",
                text: "Health · No active lock in .tailor/session/; warningsBaseline: null; readabilityDebt: 0.",
              },
            },
          ],
        },
      ],
      plan: {
        id: "plan",
        details: [
          "Read-only mode · Zero files modified, zero locks acquired, zero commits.",
          "Budget · Reads only state.json and the compact project.md index (<= 16 KB).",
        ],
        title: "Fast context scan",
        text: "The bare tailor command orients your next move in seconds using minimal context.",
      },
      stages: [
        {
          id: "review",
          details: [
            "Recent features · 1. waitlist (verified) · 2. schedule · 3. passes.",
            "Recommendation · Run tailor-add-feature for something new or tailor-change-feature to adjust existing behavior.",
          ],
          title: "Encore Festival overview",
          text: "The repository is clean with no interrupted sessions and zero open debt. Recommended next step: add or refine a feature.",
        },
      ],
      saved: "Status check complete (read-only)",
      output:
        "Recommended next command: tailor-add-feature or tailor-change-feature",
      evidence: {
        title: "Instant orientation without editing a file",
        expectation: "Safe lightweight inspection",
        criterion:
          "Clear summary of stack, features, debt, and active sessions.",
        method: "Direct read of .tailor/state.json & project.md",
        proof: "0 files modified · read-only status overview",
        verdict: "Ready to act",
        result: "Done · next command recommended",
      },
    },
  },
  es: {
    change: {
      command: "tailor-change-feature",
      group: "features",
      menuLabel: "Cambiar función — error de zona horaria",
      summary:
        "Ubica waitlist en el índice Top 10, reproduce el error con una prueba fallida primero, corrige en UTC y actualiza evidencias.",
      window: "Festival Encore · tailor-change-feature",
      request:
        "/tailor-change-feature Con el cambio de horario de verano, las ofertas de la lista de espera caducaron 1 hora antes.",
      confirmation: {
        id: "confirmation",
        title: "Resumen del cambio",
        text: "Identifiqué la función afectada (waitlist) y el ajuste esperado. Primero reproduciré el error con una prueba fallida antes de corregir. Confirma para continuar.",
      },
      questions: [
        {
          text: "Consulté el índice reciente-primero y encontré waitlist (.tailor/features/waitlist.md). ¿Es la función que vamos a corregir?",
          choices: [
            {
              label: "Sí, waitlist (Recomendado)",
              decision:
                "Función waitlist confirmada; reglas existentes y AC-1..AC-4 cargados.",
              result: {
                stage: "plan",
                text: "Alcance · Corregir solo el cálculo de expiración en waitlist preservando AC-1..AC-4.",
              },
            },
            {
              label: "Sí + aclarar el contador",
              decision:
                "Confirmada waitlist con corrección UTC y texto explícito de minutos restantes en la interfaz.",
              result: {
                stage: "implementation",
                text: "UI · Mostrar tiempo restante en zona horaria local con contador claro en minutos.",
              },
            },
          ],
        },
        {
          text: "¿Cómo tratamos las ofertas ya abiertas durante la transición del cambio de hora?",
          choices: [
            {
              label: "Calcular todo en UTC (Recomendado)",
              decision:
                "Guardar y comparar expires_at siempre en UTC para eliminar saltos de horario de verano.",
              result: {
                stage: "plan",
                text: "AC-5 · Las ofertas creadas antes del salto horario conservan exactamente 15 minutos reales.",
              },
            },
            {
              label: "Añadir +15 min de margen en el salto",
              decision:
                "Calcular en UTC y conceder un margen único de 15 minutos durante la hora del cambio.",
              result: {
                stage: "plan",
                text: "AC-5 · Las ofertas activas durante el cambio de hora obtienen 15 minutos adicionales.",
              },
            },
          ],
        },
      ],
      plan: {
        id: "plan",
        details: [
          "T1 · Escribir prueba de regresión que simula el cambio horario y falla en el código actual.",
          "T2 · Pasar la comparación de expiración a UTC y validar AC-1..AC-5.",
        ],
        title: "Plan",
        text: "Todo error empieza por una prueba que lo reproduce (T1), seguida de la corrección en UTC (T2) y la regresión completa.",
      },
      stages: [
        {
          id: "checks",
          details: [
            "waitlist.expiry.test.ts · keeps exact 15m window across DST jump → FALLÓ (caducó en -45m).",
          ],
          title: "Error reproducido en prueba",
          text: "La nueva prueba automatizada reprodujo exactamente la caducidad prematura antes de editar el código.",
        },
        {
          id: "implementation",
          title: "Corrección aplicada",
          text: "La expiración ahora guarda y compara marcas temporales en UTC, aplicando zona horaria local solo en pantalla.",
        },
        {
          id: "review",
          details: [
            "Revisión independiente (plan) · git diff mínimo, cero deuda de legibilidad.",
            "AC-5 · keeps exact 15m window across DST jump → aprobado.",
            "Regresión · AC-1..AC-4 siguen pasando con 0 avisos.",
          ],
          title: "Revisión independiente",
          text: "El nivel plan auditó el diff real y verificó AC-5 junto con toda la regresión.",
        },
        {
          id: "save",
          details: [
            ".tailor/features/waitlist.md · Añadido AC-5, evidencia de prueba y fecha del cambio.",
            ".tailor/project.md · Historial actualizado; .tailor/session/ eliminada.",
          ],
          title: "Guardado",
          text: "Registro de la función actualizado y corrección guardada como commit fix:.",
        },
      ],
      saved: "Corrección verificada y guardada",
      output: "fix: expire waitlist offers in UTC without DST drift",
      evidence: {
        title: "Cómo garantiza Tailor que el fallo no vuelve",
        expectation: "Regresión protegida",
        criterion:
          "Las ofertas mantienen su ventana exacta ante cambios horarios (AC-5).",
        method: "Prueba fallida antes de corregir",
        proof: "keeps exact 15m window across DST jump",
        verdict: "Registro actualizado",
        result: "Aprobado · waitlist.md actualizado con prueba",
      },
    },
    remove: {
      command: "tailor-remove-feature",
      group: "features",
      menuLabel: "Eliminar función — sorteo legado",
      summary:
        "Analiza todo el impacto, entrega guía de respaldo/migración antes de borrar datos y elimina código y dependencias.",
      window: "Festival Encore · tailor-remove-feature",
      request:
        "/tailor-remove-feature La lista de espera sustituyó el sorteo manual anterior (raffle). Elimínalo con seguridad.",
      confirmation: {
        id: "confirmation",
        title: "Aprobación explícita de eliminación",
        text: "Las eliminaciones son una puerta protegida. Impacto: 6 archivos, 1 tabla (raffle_entries), 1 dependencia exclusiva y 1 regla de negocio. Confirma para generar la guía de respaldo y eliminar.",
      },
      questions: [
        {
          text: "La tabla raffle_entries guarda historial de sorteos anteriores. ¿Qué hacemos con esos datos en producción?",
          choices: [
            {
              label: "Archivar + guía de respaldo (Recomendado)",
              decision:
                "Entregar guía de respaldo antes de ejecutar y archivar filas históricas antes de eliminar la tabla.",
              result: {
                stage: "delivery",
                text: "Respaldo y migración · Guía docs/migrations/remove-raffle.md entregada antes de cualquier borrado.",
              },
            },
            {
              label: "Mantener tabla en solo lectura",
              decision:
                "Eliminar rutas y código del sorteo manteniendo raffle_entries intacta para auditoría.",
              result: {
                stage: "delivery",
                text: "Datos preservados · Código eliminado sin DROP TABLE; limpieza futura documentada.",
              },
            },
          ],
        },
        {
          text: "El enlace “Sorteo” aparece en conciertos agotados. ¿Qué debería sustituirlo?",
          choices: [
            {
              label: "Redirigir a Lista de espera (Recomendado)",
              decision:
                "Sustituir el botón por Lista de espera y añadir redirección 301 de /raffle a /waitlist.",
              result: {
                stage: "implementation",
                text: "Navegación · La ruta antigua redirige 301 a /waitlist; cero enlaces rotos.",
              },
            },
            {
              label: "Quitar del menú",
              decision:
                "Retirar el enlace de navegación y responder 410 Gone en /raffle.",
              result: {
                stage: "implementation",
                text: "Navegación · Elemento eliminado y /raffle devuelve 410 Gone.",
              },
            },
          ],
        },
      ],
      plan: {
        id: "plan",
        details: [
          "T1 · Entregar guía de respaldo y migración antes de tocar el esquema.",
          "T2 · Eliminar módulos, rutas, pruebas antiguas y paquete huérfano.",
          "T3 · Actualizar skill de negocio, correr regresión completa y OSV-Scanner.",
        ],
        title: "Plan de eliminación limpia",
        text: "Primero se genera la guía de respaldo, luego se retira cada archivo y dependencia sin uso y se ejecuta toda la regresión.",
      },
      stages: [
        {
          id: "delivery",
          title: "Guía de respaldo entregada",
          text: "Instrucciones paso a paso de copia de seguridad y reversión creadas antes de eliminar nada.",
        },
        {
          id: "implementation",
          title: "Código y dependencia eliminados",
          text: "Se retiraron los 6 archivos de raffle, el paquete huérfano del lockfile y la regla antigua de negocio.",
        },
        {
          id: "review",
          details: [
            "Compilación y analizadores · 0 importaciones huérfanas, 0 avisos.",
            "Pruebas · Toda la suite de Encore pasó tras la eliminación.",
            "Escáneres · OSV-Scanner y Gitleaks limpios.",
          ],
          title: "Regresión y revisión",
          text: "Revisión independiente confirmó cero código muerto y navegación sin enlaces rotos.",
        },
        {
          id: "save",
          details: [
            ".tailor/features/raffle.md · Eliminado y anotado en el historial de project.md.",
            ".tailor/skills/business/ · Glosario limpio sin términos del sorteo.",
          ],
          title: "Guardado",
          text: "Memoria actualizada y eliminación guardada en un commit refactor: limpio.",
        },
      ],
      saved: "Función eliminada con seguridad",
      output: "refactor: remove legacy ticket raffle",
      evidence: {
        title: "Eliminación sin sorpresas en producción",
        expectation: "Datos y rutas protegidos",
        criterion:
          "Cero código muerto, respaldo documentado y rutas resueltas.",
        method: "Análisis de impacto + regresión completa",
        proof: "docs/migrations/remove-raffle.md + 0 warnings",
        verdict: "Puerta protegida",
        result: "Aprobado · consentimiento explícito guardado",
      },
    },
    adopt: {
      command: "tailor-adopt-project",
      group: "lifecycle",
      menuLabel: "Adoptar proyecto existente — taquilla legada",
      summary:
        "Mapea stack, arquitectura, funciones y avisos heredados e inicializa .tailor/ sin reescribir la aplicación.",
      window: "Taquilla legada Encore · tailor-adopt-project",
      request:
        "/tailor-adopt-project Quiero incorporar el repositorio existente de taquilla de Encore a Tailor sin reescribir la app.",
      confirmation: {
        id: "confirmation",
        title: "Mapa confirmado del repositorio",
        text: "Mapeo listo sin tocar el código de la aplicación. Confirma para inicializar .tailor/, aprobar skills oficiales Nivel 2 y crear los puentes de herramientas IA.",
      },
      questions: [
        {
          text: "Analicé el repositorio: API Node.js + Express + PostgreSQL, 4 módulos (entradas, check-in, informes, reembolsos) y 14 avisos heredados. ¿Coincide con la realidad?",
          choices: [
            {
              label: "Sí, mapa exacto (Recomendado)",
              decision:
                "Confirmados stack, 4 funciones actuales y baseline de 14 avisos heredados sin reescritura.",
              result: {
                stage: "implementation",
                text: ".tailor/project.md · Stack, arquitectura y 4 funciones documentadas desde el código real.",
              },
            },
            {
              label: "Sí, pero reembolsos está retirado",
              decision:
                "Confirmado el mapa marcando reembolsos como legado pendiente de eliminación.",
              result: {
                stage: "implementation",
                text: ".tailor/project.md · 3 funciones activas + reembolsos marcado como legado.",
              },
            },
          ],
        },
        {
          text: "¿Cómo manejamos los 14 avisos de linter heredados que ya tiene el código?",
          choices: [
            {
              label: "Registrar baseline y pagar poco a poco (Recomendado)",
              decision:
                "Guardar warningsBaseline: 14 en state.json: el código nuevo exige cero avisos y la deuda se reduce en áreas tocadas.",
              result: {
                stage: "plan",
                text: "Pending · warningsBaseline: 14 registrado; cero regresiones permitidas.",
              },
            },
            {
              label: "Definir ejemplar en la primera función",
              decision:
                "Mantener el baseline y que el primer tailor-add-feature cree .tailor/exemplar.md.",
              result: {
                stage: "plan",
                text: "Ejemplar · El primer tailor-add-feature creará .tailor/exemplar.md y la lista de deuda de legibilidad.",
              },
            },
          ],
        },
      ],
      plan: {
        id: "plan",
        details: [
          "Sin scaffolding ni reescritura de la app actual.",
          "Crear .tailor/state.json, project.md, features/*.md, skills oficiales Nivel 2 (SOURCE.md) y skills de negocio.",
          "Generar puentes AGENTS.md, CLAUDE.md y .github/copilot-instructions.md.",
        ],
        title: "Plan de adopción",
        text: "Tailor inicializa la memoria y los puentes manteniendo intacto el 100% de tu código en producción.",
      },
      stages: [
        {
          id: "skills",
          details: [
            ".tailor/skills/tech/ · Skills oficiales de Node.js LTS y PostgreSQL auditadas y aprobadas.",
            ".tailor/skills/business/ · Glosario de taquilla y reglas de check-in extraídas del código.",
          ],
          title: "Skills oficiales y de negocio",
          text: "Skills tecnológicas obtenidas de fuentes oficiales (con SOURCE.md) y reglas del dominio en .tailor/skills/business/.",
        },
        {
          id: "implementation",
          title: "Memoria y puentes creados",
          text: "Guardados .tailor/project.md, state.json (initialized: true), especificaciones iniciales y puentes para todas las herramientas IA.",
        },
        {
          id: "checks",
          details: [
            "Suite existente · Las 48 pruebas legadas siguen pasando.",
            "Código de producción · 0 archivos de la aplicación modificados.",
          ],
          title: "Verificación sin impacto",
          text: "La suite original pasó intacta confirmando una adopción completamente segura.",
        },
        {
          id: "save",
          details: [
            "Siguiente paso · El primer tailor-add-feature creará el ejemplar de código del proyecto.",
          ],
          title: "Guardado",
          text: "Adopción guardada en un solo commit. Cualquier IA que abra el repositorio compartirá el mismo contexto.",
        },
      ],
      saved: "Proyecto existente adoptado",
      output: "chore: adopt Encore box office under Tailor",
      evidence: {
        title: "Adopción de código legado sin reescribir",
        expectation: "Mantener producción intacta",
        criterion:
          "Memoria .tailor/ y puentes creados con 0 líneas reescritas.",
        method: "Auditoría de código + suite existente",
        proof: "48 legacy tests passed · warningsBaseline: 14",
        verdict: "Listo para Tailor",
        result: "Aprobado · listo para add/change-feature",
      },
    },
    resume: {
      command: "tailor-resume-session",
      group: "maintenance",
      menuLabel: "Retomar sesión — cambiar de IA a mitad",
      summary:
        "Lee lock.json y checkpoint.json de una sesión pausada en Claude Code y completa la tarea T3 en Codex.",
      window: "Festival Encore · tailor-resume-session",
      request:
        "/tailor-resume-session Se agotó la cuota de Claude Code en mitad de la lista de espera. Continúa aquí en Codex.",
      confirmation: {
        id: "confirmation",
        title: "Sesión encontrada en el checkpoint",
        text: "Leí .tailor/session/lock.json y checkpoint.json: tailor-add-feature (waitlist) se detuvo en T3 con T1 y T2 ya terminadas. Confirma para transferir el bloqueo y seguir.",
      },
      questions: [
        {
          text: "Encontré progreso guardado en la tarea T3 (worker de ofertas). ¿Cómo prefieres continuar en Codex?",
          choices: [
            {
              label: "Retomar justo en T3 (Recomendado)",
              decision:
                "Actualizar lock.json de claude-code a codex y continuar T3 conservando T1 y T2.",
              result: {
                stage: "checkpoint",
                text: "Bloqueo transferido · tool: claude-code → codex; T1 y T2 preservadas como hechas.",
              },
            },
            {
              label: "Revisar el diff de T1/T2 antes de T3",
              decision:
                "Mostrar el git diff actual de T1 y T2 antes de terminar T3 y ejecutar los controles.",
              result: {
                stage: "checkpoint",
                text: "Control previo · Diff local de T1/T2 validado limpio antes de T3.",
              },
            },
          ],
        },
      ],
      plan: {
        id: "plan",
        details: [
          "T1 [hecha] · Contrato de cola (conservado).",
          "T2 [hecha] · Interfaz de lista (conservada).",
          "T3 [retomando] · Finalizar worker de ofertas, controles y revisión independiente.",
        ],
        title: "Plan recuperado",
        text: "Cero trabajo repetido: Tailor recarga solo el briefing de la tarea activa (<= 4 KB) y las decisiones confirmadas.",
      },
      stages: [
        {
          id: "checkpoint",
          title: "Bloqueo actualizado entre herramientas",
          text: "El checkpoint conservó la instantánea de reglas original para mantener coherencia total entre herramientas.",
        },
        {
          id: "implementation",
          title: "Tarea T3 completada",
          text: "El worker de ofertas se completó sobre el contrato T1 e integró con la pantalla de T2.",
        },
        {
          id: "review",
          details: [
            "Controles · Formateador, compilación sin avisos, pruebas AC-1..AC-4 y revisión del diff aprobados.",
          ],
          title: "Controles y revisión final",
          text: "Todos los criterios de aceptación pasaron con evidencia concreta antes de guardar.",
        },
        {
          id: "save",
          details: [
            ".tailor/session/ · Carpeta temporal y bloqueo eliminados tras el commit.",
          ],
          title: "Guardado y cierre de sesión",
          text: "Entrega guardada, memoria actualizada y sesión cerrada sin perder trabajo previo.",
        },
      ],
      saved: "Sesión retomada y completada",
      output: "feat: add a waitlist for sold-out sets",
      evidence: {
        title: "Continuidad real entre herramientas IA",
        expectation: "Sin repetir entrevista ni tareas",
        criterion: "Retoma en T3 preservando T1 y T2 completadas.",
        method: "Checkpoint estructurado <= 8 KB",
        proof: ".tailor/session/checkpoint.json · lock claude-code → codex",
        verdict: "Reanudación íntegra",
        result: "Aprobado · función guardada y bloqueo liberado",
      },
    },
    "update-stack": {
      command: "tailor-update-stack",
      group: "maintenance",
      menuLabel: "Actualizar stack — política LTS y regresión",
      summary:
        "Audita versiones reales según política LTS, descarta betas/RCs, actualiza solo lo aprobado y ejecuta toda la regresión.",
      window: "Festival Encore · tailor-update-stack",
      request:
        "/tailor-update-stack Revisa actualizaciones seguras para el stack de Encore siguiendo la política LTS.",
      confirmation: {
        id: "confirmation",
        title: "Plan de actualización aprobado",
        text: "Actualizaremos un elemento a la vez, renovando el lockfile y validando compilación, pruebas completas y OSV-Scanner en cada paso. Confirma para ejecutar.",
      },
      questions: [
        {
          text: "Audité el repositorio: hay actualización estable de Astro y parche de seguridad de Node.js LTS (descarté una RC/beta). ¿Qué apruebas actualizar?",
          choices: [
            {
              label: "Actualizar Node LTS y Astro estable (Recomendado)",
              decision:
                "Actualizar Node.js al último parche LTS y Astro a la última estable sin ninguna beta/RC.",
              result: {
                stage: "implementation",
                text: "Actualizaciones · Node.js LTS y Astro estable actualizados uno a uno en el lockfile.",
              },
            },
            {
              label: "Solo parches de seguridad",
              decision:
                "Aplicar solo parches de seguridad de bajo riesgo y posponer subidas menores.",
              result: {
                stage: "implementation",
                text: "Actualizaciones · Solo parches de seguridad fijados en el lockfile.",
              },
            },
          ],
        },
      ],
      plan: {
        id: "plan",
        details: [
          "Política · Último LTS → último STS → nunca beta, RC ni preview.",
          "Orden · Actualizar 1 tecnología a la vez, compilación sin avisos, suite completa y OSV-Scanner.",
        ],
        title: "Plan de actualización controlada",
        text: "Cada cambio se aísla para detectar incompatibilidades de inmediato manteniendo el proyecto en verde.",
      },
      stages: [
        {
          id: "implementation",
          title: "Dependencias actualizadas",
          text: "Versiones fijadas en el lockfile y sincronizadas en CI.",
        },
        {
          id: "checks",
          details: [
            "Compilación y analizadores · 0 avisos con las nuevas versiones.",
            "Pruebas · 100% de la suite de regresión aprobada.",
            "OSV-Scanner · 0 vulnerabilidades conocidas pendientes.",
          ],
          title: "Regresión y auditoría",
          text: "Todas las pruebas, analizadores y escáneres confirmaron cero regresiones.",
        },
        {
          id: "save",
          details: [
            ".tailor/project.md · Sección Stack actualizada con versiones exactas e historial.",
          ],
          title: "Guardado",
          text: "Versiones registradas en memoria y guardadas como commit build:.",
        },
      ],
      saved: "Stack actualizado y verificado",
      output: "build: upgrade Node.js LTS and Astro stable",
      evidence: {
        title: "Actualizaciones sin betas ni sorpresas",
        expectation: "Solo versiones LTS/estables aprobadas",
        criterion:
          "Compilación sin avisos, regresión verde y OSV-Scanner limpio.",
        method: "Actualización incremental + auditoría de lockfile",
        proof: "osv-scanner: 0 vulnerabilities · full test suite passed",
        verdict: "Actualización segura",
        result: "Aprobado · stack y CI sincronizados",
      },
    },
    "update-skills": {
      command: "tailor-update-skills",
      group: "maintenance",
      menuLabel: "Actualizar skills — fuentes oficiales Nivel 2",
      summary:
        "Consulta las fuentes oficiales de SOURCE.md, audita seguridad y actualiza solo las skills Nivel 2 del proyecto.",
      window: "Festival Encore · tailor-update-skills",
      request:
        "/tailor-update-skills Comprueba si las skills de tecnología y estilo de Encore tienen versiones oficiales más recientes.",
      confirmation: {
        id: "confirmation",
        title: "Actualizaciones auditadas listas",
        text: "Revisé cada SOURCE.md de Nivel 2 (sin añadir nuevas skills ni tocar Nivel 1 global). Confirma para aplicar las actualizaciones auditadas.",
      },
      questions: [
        {
          text: "Hay revisiones oficiales más recientes para TypeScript y PostgreSQL (ambas pasaron auditoría de seguridad). ¿Actualizamos también el catálogo local SHA-256?",
          choices: [
            {
              label: "Actualizar + catálogo local (Recomendado)",
              decision:
                "Actualizar TypeScript y PostgreSQL en .tailor/skills/ y refrescar la copia verificada con SHA-256 en el catálogo local.",
              result: {
                stage: "skills",
                text: "Catálogo local · ~/.tailor/skill-catalog/ actualizado atómicamente con hash SHA-256.",
              },
            },
            {
              label: "Solo en este repositorio",
              decision:
                "Actualizar únicamente .tailor/skills/ de Encore sin tocar el catálogo local.",
              result: {
                stage: "skills",
                text: "Solo repo · .tailor/skills/ de Encore actualizado; catálogo local intacto.",
              },
            },
          ],
        },
      ],
      plan: {
        id: "plan",
        details: [
          "Alcance estricto · Solo skills Nivel 2 existentes; nunca toca Nivel 1 global.",
          "Auditoría · Verificados archivos ocultos, sin llamadas de red ni acceso a credenciales.",
        ],
        title: "Plan de actualización de skills",
        text: "Tailor refresca solo skills oficiales aprobadas, fija commit/versión en SOURCE.md y comprueba los analizadores.",
      },
      stages: [
        {
          id: "skills",
          title: "Skills Nivel 2 actualizadas",
          text: "Guías, idioms.md y SOURCE.md actualizados con el commit y la versión exactos de la fuente oficial.",
        },
        {
          id: "checks",
          details: [
            "Analisadores · Reglas de estilo verificadas sobre el código con 0 avisos.",
          ],
          title: "Cumplimiento verificado",
          text: "Formateador, analizadores y pruebas confirmaron cumplimiento total.",
        },
        {
          id: "save",
          details: [
            ".tailor/skills/tech/ y style/ · SOURCE.md fijado con fecha y revisión actuales.",
          ],
          title: "Guardado",
          text: "Skills actualizadas guardadas con trazabilidad completa.",
        },
      ],
      saved: "Skills oficiales actualizadas",
      output: "chore: refresh Encore Level 2 skills from official sources",
      evidence: {
        title: "Siempre alineado con el mantenedor oficial",
        expectation: "Procedencia auditada",
        criterion: "Fuentes oficiales fijadas en SOURCE.md sin tocar Nivel 1.",
        method: "Auditoría de seguridad + verificación SHA-256",
        proof: "SOURCE.md pinned · OWASP skill vetting passed",
        verdict: "Skills al día",
        result: "Aprobado · listas para futuras funciones",
      },
    },
    preferences: {
      command: "tailor-preferences",
      group: "maintenance",
      menuLabel: "Preferencias — perfil, ramas y MCP opcional",
      summary:
        "Ajusta preferencias de máquina (perfil, catálogo local, MCP sin telemetría) y del proyecto (saveMode y guía).",
      window: "Festival Encore · tailor-preferences",
      request:
        "/tailor-preferences Cambia Encore al modo de guardado por rama para abrir PRs y revisa mis preferencias de equipo.",
      confirmation: {
        id: "confirmation",
        title: "Resumen de preferencias",
        text: "Comando ligero (sin bloqueo de modelo pesado). Confirma para guardar las preferencias del equipo y actualizar Encore.",
      },
      questions: [
        {
          text: "Preferencias del equipo (~/.tailor/preferences.json): ¿mantener catálogo local y activar el MCP opcional chrome-devtools-mcp (sin telemetría)?",
          choices: [
            {
              label: "Catálogo activo + MCP opcional (Recomendado)",
              decision:
                "Mantener skillCatalog: true y configurar chrome-devtools-mcp con --no-usage-statistics solo en entradas gestionadas por Tailor.",
              result: {
                stage: "implementation",
                text: "Equipo · ~/.tailor/preferences.json actualizado sin sobrescribir tus configuraciones.",
              },
            },
            {
              label: "100% offline (sin MCP)",
              decision:
                "Mantener skillCatalog: true y trabajar 100% offline sin servidores MCP.",
              result: {
                stage: "implementation",
                text: "Equipo · Modo 100% offline conservado; cero entradas MCP añadidas.",
              },
            },
          ],
        },
        {
          text: "Al cambiar saveMode de main a branch en Encore, ¿generamos también la guía de protección de ramas (docs/repository.md)?",
          choices: [
            {
              label: "Sí, branch + docs/repository.md (Recomendado)",
              decision:
                "Definir saveMode: branch (tailor/<tipo>/<slug>) y generar docs/repository.md adaptado a GitHub.",
              result: {
                stage: "delivery",
                text: "Gobierno · docs/repository.md creado con reglas recomendadas de protección.",
              },
            },
            {
              label: "Solo cambiar saveMode a branch",
              decision:
                "Actualizar .tailor/state.json a saveMode: branch sin crear guía adicional.",
              result: {
                stage: "delivery",
                text: "Configuración · state.json listo para abrir ramas tailor/<tipo>/<slug>.",
              },
            },
          ],
        },
      ],
      plan: {
        id: "plan",
        details: [
          "Preferencias de equipo · Guardadas en ~/.tailor/preferences.json (nunca en Git).",
          "Preferencias del proyecto · saveMode actualizado en .tailor/state.json.",
        ],
        title: "Actualización directa",
        text: "Los ajustes se escriben de forma aislada sin sobrescribir configuraciones propias del usuario.",
      },
      stages: [
        {
          id: "implementation",
          title: "Preferencias del equipo guardadas",
          text: "Perfil y catálogo local recordados en esta máquina para no repetir preguntas en cada repositorio.",
        },
        {
          id: "delivery",
          title: "Política del proyecto actualizada",
          text: "Los próximos comandos en Encore abrirán ramas tailor/<tipo>/<slug> listas para Pull Request.",
        },
        {
          id: "save",
          details: [
            ".tailor/state.json · saveMode: branch guardado y sincronizado.",
          ],
          title: "Guardado",
          text: "Preferencias del proyecto guardadas en commit limpio.",
        },
      ],
      saved: "Preferencias actualizadas",
      output: "chore: switch Encore save mode to pull-request branches",
      evidence: {
        title: "Control preciso sin tocar tus configuraciones",
        expectation: "Preferencias separadas por ámbito",
        criterion: "Equipo en ~/.tailor y proyecto en .tailor/state.json.",
        method: "Escritura gestionada sin sobrescribir archivos del usuario",
        proof: "saveMode: branch · zero user configs overwritten",
        verdict: "Configuración aplicada",
        result: "Aprobado · el próximo comando abrirá rama de PR",
      },
    },
    status: {
      command: "tailor",
      group: "maintenance",
      menuLabel: "Estado rápido — diagnóstico solo lectura",
      summary:
        "Comando de solo lectura que inspecciona .tailor/, resume stack, funciones, deuda y sesiones y recomienda el siguiente paso.",
      window: "Festival Encore · tailor (solo lectura)",
      request: "/tailor",
      confirmation: {
        id: "confirmation",
        title: "Diagnóstico listo",
        text: "Inspección de solo lectura terminada (sin modificar archivos ni bloquear modelo pesado). Confirma para ver el resumen y la recomendación.",
      },
      questions: [
        {
          text: "Encontré el proyecto Festival Encore inicializado (.tailor/state.json). ¿Quieres el resumen completo o revisar deuda y sesiones pausadas?",
          choices: [
            {
              label: "Resumen completo + siguiente paso (Recomendado)",
              decision:
                "Mostrar stack, número de funciones, deuda abierta, estado de sesiones y comando recomendado.",
              result: {
                stage: "review",
                text: "Resumen · TypeScript/Astro/PostgreSQL · 3 funciones · 0 deuda · 0 bloqueos activos.",
              },
            },
            {
              label: "Revisar sesiones pausadas y deuda",
              decision:
                "Inspeccionar .tailor/session/ y .tailor/project.md → Pending antes de iniciar trabajo nuevo.",
              result: {
                stage: "review",
                text: "Salud · Sin bloqueos en .tailor/session/; warningsBaseline: null; readabilityDebt: 0.",
              },
            },
          ],
        },
      ],
      plan: {
        id: "plan",
        details: [
          "Modo solo lectura · 0 archivos tocados, 0 bloqueos, 0 commits.",
          "Presupuesto · Lee solo state.json y el índice compacto de project.md (<= 16 KB).",
        ],
        title: "Lectura rápida de contexto",
        text: "El comando tailor te orienta en segundos consumiendo el mínimo contexto posible.",
      },
      stages: [
        {
          id: "review",
          details: [
            "Funciones recientes · 1. waitlist (verificada) · 2. schedule · 3. passes.",
            "Recomendación · Usa tailor-add-feature para algo nuevo o tailor-change-feature para ajustar lo existente.",
          ],
          title: "Panorama del Festival Encore",
          text: "El repositorio está sano, sin sesiones interrumpidas ni deuda abierta. Siguiente paso recomendado: añadir o ajustar una función.",
        },
      ],
      saved: "Diagnóstico completado (solo lectura)",
      output:
        "Siguiente comando sugerido: tailor-add-feature o tailor-change-feature",
      evidence: {
        title: "Orientación al instante sin editar un archivo",
        expectation: "Inspección segura y ligera",
        criterion:
          "Resumen claro de stack, funciones, deuda y sesiones activas.",
        method: "Lectura directa de .tailor/state.json y project.md",
        proof: "0 files modified · read-only status overview",
        verdict: "Listo para actuar",
        result: "Hecho · siguiente comando recomendado",
      },
    },
  },
};
