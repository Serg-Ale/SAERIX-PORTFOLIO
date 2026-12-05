// PROTOTYPE — throwaway. Plain, readable sections (what a recruiter skims). Facts come from the profile README.

import type { Palette } from "../palettes"
import type { CaseItem } from "./tunnel-section"

export const CASES: CaseItem[] = [
  {
    n: "01", t: "CORTA-AÍ", status: "piloto", d: "SaaS para barbearias: agenda, WhatsApp, Pix e análise por plano.",
    stat: { n: "2", l: "barbearias em piloto, novas em onboarding" }, chips: ["Next.js", "NestJS", "PostgreSQL", "n8n"],
    img: "/proto-visual/corta-dashboard.jpg", url: "https://corta-ai-barber.com.br/",
    resp: [
      "SaaS multi-tenant em Next.js, NestJS, PostgreSQL e n8n",
      "API NestJS com dois pontos de entrada (painel web e chat) atrás de um BFF, com migrations TypeORM",
      "WhatsApp via n8n e Evolution API self-hosted, com fluxos fixos e transbordo para atendimento humano",
      "Cobrança recorrente por Pix (Asaas), planos, login por OTP e papéis por barbearia (RBAC)",
      "Qualidade: testes unitários e e2e, pre-commit hooks e CI/CD",
      "Priorização, QA, monitoramento pós-lançamento e mentoria técnica de um estagiário",
    ],
    res: [
      "Produto proposto por mim e validado com o time e o PO; em piloto com 2 barbearias, com novas em onboarding",
      "Agente de agendamento do MVP (n8n, LangChain, tool calling) evoluído para fluxos fixos com transbordo humano, a custo menor que a API oficial da Meta",
      "Cobrança diária com webhooks idempotentes (teste, carência e bloqueio) e painéis de análise por plano",
      "Regras de negócio protegidas por testes e2e: dupla reserva, multi-tenancy e prazo de cancelamento",
    ],
  },
  {
    n: "02", t: "ATRIUM", status: "sócio · acesso facial", d: "Acesso a condomínios por reconhecimento facial, multi-tenant.",
    stat: { n: "3", l: "países no time, trabalhando em inglês" }, chips: ["NestJS", "Next.js", "Prisma", "Kubernetes"],
    img: "/proto-visual/atrium-hero.jpg", url: "https://atrium.kaizentechbr.com.br/",
    resp: [
      "Fluxo completo do cadastro da pessoa até a porta abrir, com acesso temporário e eventos automáticos (NestJS, Next.js e Prisma)",
      "Integração com leitores de reconhecimento facial Hikvision e Control iD, backoffice e fluxos de WhatsApp",
      "Entrega contínua por GitLab CI até o Kubernetes",
      "ADRs (registros de decisão de arquitetura) do acesso temporário",
    ],
    res: [
      "Autoatendimento do morador pelo WhatsApp, do cadastro à liberação do acesso por reconhecimento facial",
      "Time distribuído entre Madri, Cidade do México e Brasil, trabalhando em inglês",
      "Decisões documentadas em ADRs que guiam a evolução do acesso temporário",
    ],
  },
  {
    n: "03", t: "AEON AUDIO", status: "no ar", d: "Front end do produto e landing page, na reconstrução da plataforma.",
    stat: { n: "4–5", l: "pessoas no time do produto, landing no ar" }, chips: ["React", "Next.js", "TypeScript", "GSAP"],
    img: "/proto-visual/aeon-hero.jpg", url: "https://aeonaudio.com.br/",
    resp: [
      "Front end do produto (Next.js, React, TypeScript, Tailwind e GSAP) na reconstrução da plataforma, em time de 4 a 5 pessoas",
      "Página de perfil e módulos de feedback, com player do SoundCloud e comentários com marcação de tempo",
      "Landing page com animação GSAP e texto cinético",
      "Base de automação de WhatsApp (Evolution API self-hosted e n8n) com login por OTP por telefone",
    ],
    res: [
      "Plataforma entregue como produto aberto e como pacote fechado para membros de mentoria",
      "Landing page em produção em aeonaudio.com.br",
      "Cadastro e agendamento em 24h pelo celular, a custo menor que a API oficial da Meta",
      "Módulos de feedback e perfil cobertos por testes automatizados",
    ],
  },
]

const label = "font-mono text-[11px] uppercase tracking-[0.3em]"
