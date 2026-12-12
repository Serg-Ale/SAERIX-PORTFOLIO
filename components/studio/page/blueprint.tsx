// The engineering blueprint of a case: the whole product in layers, as an architecture document would draw it
// (channels, entry, domain, data and integrations, delivery and operation, organisation), with numbered decisions
// and their trade-offs, and readings that filter the drawing: flow, decisions, reliability, organisation.
// Facts only: CASES (sections.tsx), the published résumé/LinkedIn text, and the owner's lab notes ("O sistema ao
// redor do modelo", "Generalizar cedo demais"). Drawn by ArchDiagram (arch.tsx). Only opacity changes.

"use client"

import { useMemo, useState } from "react"
import type { Palette } from "../palettes"
import { ArchDiagram, type Arch } from "./arch"
import { display, label, sans, useLang } from "./studio"

// columns and layers on a 960×616 board
const A = 130, B = 345, C = 560, D = 780
const WA = 190, WB = 195, WC = 200, WD = 160
const LANES = [
  { label: "CANAIS", y: 12, h: 88 },
  { label: "ENTRADA", y: 100, h: 92 },
  { label: "DOMÍNIO", y: 192, h: 176 },
  { label: "DADOS E\nINTEGRAÇÕES", y: 368, h: 80 },
  { label: "ENTREGA E\nOPERAÇÃO", y: 448, h: 80 },
  { label: "ORGANIZAÇÃO", y: 528, h: 84 },
]
const Y = { ch: 28, en: 118, d1: 214, d2: 296, da: 382, op: 462, or: 544 }

type Decision = { n: number; t: string; d: string }
type View = { k: string; ids: string[] | null; notes?: string[] }
type Plan = { arch: Arch; decisions: Decision[]; views: View[] }

const PLANS: Plan[] = [
  // ---------------- CORTA-AÍ ----------------
  {
    arch: {
      w: 960, h: 616, lanes: LANES,
      nodes: [
        { id: "admin", kind: "entry", label: "PAINEL WEB", sub: "dono e barbeiro · Next.js", x: A, y: Y.ch, w: WA, h: 52 },
        { id: "human", kind: "entry", label: "ATENDIMENTO HUMANO", sub: "transbordo", x: C, y: Y.ch, w: WC, h: 52 },
        { id: "wa", kind: "external", label: "WHATSAPP", sub: "cliente e barbeiro", x: D, y: Y.ch, w: WD, h: 52 },
        { id: "bff", kind: "service", label: "BFF", sub: "painel web", x: A, y: Y.en, w: WA, h: 52 },
        { id: "entry", kind: "service", label: "ENTRADA ÚNICA", sub: "barbearia pelo número · papel", x: B, y: Y.en, w: WB, h: 52 },
        { id: "n8n", kind: "service", label: "N8N", sub: "fluxos fixos", x: C, y: Y.en, w: WC, h: 52 },
        { id: "evo", kind: "service", label: "EVOLUTION API", sub: "self-hosted", x: D, y: Y.en, w: WD, h: 52 },
        { id: "auth", kind: "security", label: "AUTH", sub: "OTP · RBAC por barbearia", x: A, y: Y.d1, w: WA, h: 50 },
        { id: "orq", kind: "service", label: "ORQUESTRADORES", sub: "um por papel", x: B, y: Y.d1, w: WB, h: 50 },
        { id: "cmd", kind: "core", label: "TRATADOR DE COMANDOS", sub: "poucas operações definidas", x: C, y: Y.d1, w: WC, h: 50 },
        { id: "mvp", kind: "decision", label: "MVP: AGENTE DE IA", sub: "LangChain · tool calling", x: D, y: Y.d1, w: WD, h: 50 },
        { id: "cob", kind: "service", label: "COBRANÇA", sub: "trial · carência · bloqueio", x: A, y: Y.d2, w: WA, h: 50 },
        { id: "ana", kind: "service", label: "ANALYTICS", sub: "painéis por plano", x: B, y: Y.d2, w: WB, h: 50 },
        { id: "agenda", kind: "service", label: "AGENDA", sub: "dupla reserva · cancelamento", x: C, y: Y.d2, w: WC, h: 50 },
        { id: "asaas", kind: "external", label: "ASAAS · PIX", sub: "webhook idempotente", x: A, y: Y.da, w: WA, h: 50 },
        { id: "db", kind: "data", label: "POSTGRESQL", sub: "TypeORM · migrations", x: C, y: Y.da, w: WC, h: 50 },
        { id: "tests", kind: "ops", label: "TESTES", sub: "unit · e2e Jest e Supertest", tag: "80%+", x: A, y: Y.op, w: WA, h: 50 },
        { id: "ci", kind: "ops", label: "CI/CD", sub: "pre-commit hooks · pipeline", x: B, y: Y.op, w: WB, h: 50 },
        { id: "mon", kind: "ops", label: "MONITORAMENTO", sub: "pós-lançamento", x: C, y: Y.op, w: WC, h: 50 },
        { id: "prop", kind: "org", label: "PROPOSTA", sub: "validada com time e PO", x: A, y: Y.or, w: WA, h: 50 },
        { id: "prio", kind: "org", label: "PRIORIZAÇÃO · QA", sub: "junto ao PO", x: B, y: Y.or, w: WB, h: 50 },
        { id: "ment", kind: "org", label: "MENTORIA", sub: "estagiário · PDI · 1:1", x: C, y: Y.or, w: WC, h: 50 },
        { id: "pil", kind: "result", label: "PILOTO", sub: "2 barbearias · onboarding", x: D, y: Y.or, w: WD, h: 50 },
      ],
      bounds: [{ label: "API NESTJS · MULTI-TENANT POR BARBEARIA", x: 118, y: 204, w: 654, h: 154, at: "end" }],
      edges: [
        { f: "admin", t: "bff", pts: [[225, 80], [225, 118]], label: "HTTPS" },
        { f: "bff", t: "auth", pts: [[225, 170], [225, 214]], label: "sessão" },
        { f: "wa", t: "evo", pts: [[860, 80], [860, 118]], label: "mensagem", v: "hot" },
        { f: "evo", t: "n8n", pts: [[780, 144], [760, 144]], v: "hot" },
        { f: "n8n", t: "entry", pts: [[560, 144], [540, 144]], v: "hot" },
        { f: "n8n", t: "human", pts: [[660, 118], [660, 80]], label: "transbordo", v: "dashed" },
        { f: "entry", t: "orq", pts: [[442, 170], [442, 214]], label: "papel", v: "hot" },
        { f: "auth", t: "orq", pts: [[320, 239], [345, 239]] },
        { f: "orq", t: "cmd", pts: [[540, 239], [560, 239]], v: "hot" },
        { f: "cmd", t: "agenda", pts: [[660, 264], [660, 296]], v: "hot" },
        { f: "agenda", t: "db", pts: [[660, 346], [660, 382]], label: "SQL", v: "hot" },
        { f: "cob", t: "asaas", pts: [[225, 346], [225, 382]], label: "Pix · webhook", v: "dashed" },
        { f: "ana", t: "db", pts: [[442, 346], [442, 366], [600, 366], [600, 382]], label: "leitura", lx: 520, ly: 366 },
        { f: "mvp", t: "n8n", pts: [[860, 214], [860, 198], [700, 198], [700, 170]], label: "evoluiu para", v: "dashed", lx: 840, ly: 198 },
      ],
      flow: [[[860, 80], [860, 144], [442, 144], [442, 239], [660, 239], [660, 382]]],
      markers: [
        { n: 1, x: C, y: Y.en }, { n: 2, x: D, y: Y.en }, { n: 3, x: 118, y: 204 },
        { n: 4, x: A, y: Y.da }, { n: 5, x: C, y: Y.d2 }, { n: 6, x: A, y: Y.or },
      ],
      path: "mensagem no WhatsApp → comando do papel certo → horário reservado, sem dupla reserva",
    },
    decisions: [
      { n: 1, t: "Agente de IA fora do caminho de decisão", d: "No MVP, um agente (n8n, LangChain, tool calling) decidia o que executar. Quem escreveu, qual barbearia, se o horário está livre: nenhuma dessas perguntas precisa de um modelo, e um erro nelas é erro de negócio. O roteamento virou determinístico e testável, com transbordo para humano." },
      { n: 2, t: "WhatsApp self-hosted", d: "Evolution API self-hosted no lugar da API oficial da Meta: custo menor por conversa, com a operação do serviço por nossa conta." },
      { n: 3, t: "A barbearia como fronteira", d: "Multi-tenant desde o início, com login por OTP e papéis por barbearia (RBAC). A próxima barbearia entra sem reescrever nada." },
      { n: 4, t: "Cobrança que não duplica", d: "Pix diário pelo webhook do Asaas, com processamento idempotente: o mesmo evento recebido duas vezes não cobra nem bloqueia duas vezes. Trial, carência e bloqueio automáticos." },
      { n: 5, t: "Regra cara vira teste", d: "Dupla reserva, multi-tenancy e prazo de cancelamento cobertos por testes e2e (Jest e Supertest), com cobertura acima de 80%." },
      { n: 6, t: "O custo de generalizar cedo", d: "Multi-tenancy, papéis e cobrança chegaram antes de o produto provar demanda. Parte foi acerto, parte foi escala que ninguém tinha pedido; hoje vigio essa tendência antes de cada passo." },
    ],
    views: [
      { k: "Fluxo", ids: ["wa", "evo", "n8n", "entry", "orq", "cmd", "agenda", "db", "__flow"], notes: [
        "A mensagem chega pelo WhatsApp, na Evolution API self-hosted.",
        "O n8n executa fluxos fixos; a entrada única resolve a barbearia pelo número que recebeu a mensagem e o papel de quem escreveu.",
        "O orquestrador daquele papel chama o tratador de comandos, que só conhece poucas operações bem definidas.",
        "A agenda aplica as regras e grava no PostgreSQL.",
      ] },
      { k: "Decisões", ids: null },
      { k: "Confiabilidade", ids: ["auth", "cmd", "agenda", "cob", "asaas", "db", "tests", "ci", "mon"], notes: [
        "Isolamento por barbearia: OTP e papéis (RBAC) por tenant.",
        "Webhooks do Pix processados de forma idempotente.",
        "Regras de negócio em testes e2e; cobertura acima de 80%.",
        "Pre-commit hooks e CI/CD antes de cada entrega; monitoramento depois do lançamento.",
      ] },
      { k: "Organização", ids: ["prop", "prio", "ment", "pil", "human"], notes: [
        "Produto proposto por mim e validado com o time e o PO antes da primeira linha de código.",
        "Priorização e QA junto ao PO.",
        "Mentoria técnica de um estagiário, com PDI estruturado e 1:1s.",
        "Piloto com duas barbearias, novas em onboarding; o que o fluxo não resolve vai para um humano.",
      ] },
    ],
  },
  // ---------------- ATRIUM ----------------
  {
    arch: {
      w: 960, h: 616, lanes: LANES,
      nodes: [
        { id: "pes", kind: "entry", label: "PESSOA · WHATSAPP", sub: "autoatendimento", x: A, y: Y.ch, w: WA, h: 52 },
        { id: "bo", kind: "entry", label: "BACKOFFICE", sub: "Next.js · gestão", x: C, y: Y.ch, w: WC, h: 52 },
        { id: "flows", kind: "service", label: "FLUXOS WHATSAPP", sub: "cadastro guiado", x: A, y: Y.en, w: WA, h: 52 },
        { id: "cad", kind: "service", label: "CADASTRO", sub: "pessoa · acesso facial", x: A, y: Y.d1, w: WA, h: 50 },
        { id: "acc", kind: "core", label: "ACESSO TEMPORÁRIO", sub: "liberação por período", x: B, y: Y.d1, w: WB, h: 50 },
        { id: "ev", kind: "service", label: "EVENTOS AUTOMÁTICOS", sub: "disparados pelo fluxo", x: C, y: Y.d1, w: WC, h: 50 },
        { id: "integ", kind: "service", label: "INTEGRAÇÃO DE LEITORES", sub: "dois fabricantes", x: B, y: Y.d2, w: WB, h: 50 },
        { id: "hik", kind: "device", label: "HIKVISION", sub: "leitor facial", x: A, y: Y.da, w: WA, h: 50 },
        { id: "cid", kind: "device", label: "CONTROL iD", sub: "leitor facial", x: B, y: Y.da, w: WB, h: 50 },
        { id: "porta", kind: "result", label: "A PORTA ABRE", x: C, y: Y.da, w: WC, h: 50 },
        { id: "ci", kind: "ops", label: "GITLAB CI", sub: "pipeline", x: A, y: Y.op, w: WA, h: 50 },
        { id: "k8s", kind: "ops", label: "KUBERNETES", sub: "deploy contínuo", x: B, y: Y.op, w: WB, h: 50 },
        { id: "adr", kind: "decision", label: "ADRs", sub: "acesso temporário", x: D, y: Y.op, w: WD, h: 50 },
        { id: "soc", kind: "org", label: "SÓCIO", sub: "dono do fluxo cadastro → porta", x: A, y: Y.or, w: WA, h: 50 },
        { id: "time", kind: "org", label: "TIME EM 3 PAÍSES", sub: "Madri · Cid. do México · Brasil", x: B, y: Y.or, w: WB, h: 50 },
        { id: "ing", kind: "org", label: "EM INGLÊS", sub: "rotina do time", x: C, y: Y.or, w: WC, h: 50 },
        { id: "dev", kind: "result", label: "EM DESENVOLVIMENTO", sub: "produto Atrium", x: D, y: Y.or, w: WD, h: 50 },
      ],
      bounds: [{ label: "API NESTJS · PRISMA · MULTI-TENANT", x: 118, y: 204, w: 654, h: 154, at: "end" }],
      edges: [
        { f: "pes", t: "flows", pts: [[225, 80], [225, 118]], label: "mensagem", v: "hot" },
        { f: "flows", t: "cad", pts: [[225, 170], [225, 214]], v: "hot" },
        { f: "bo", t: "acc", pts: [[660, 80], [660, 196], [442, 196], [442, 214]], label: "gestão", lx: 560, ly: 196 },
        { f: "cad", t: "acc", pts: [[320, 239], [345, 239]], v: "hot" },
        { f: "acc", t: "ev", pts: [[540, 239], [560, 239]] },
        { f: "acc", t: "integ", pts: [[442, 264], [442, 296]], v: "hot" },
        { f: "integ", t: "hik", pts: [[400, 346], [400, 366], [225, 366], [225, 382]], label: "rosto + janela", lx: 300, ly: 366 },
        { f: "integ", t: "cid", pts: [[470, 346], [470, 382]], v: "hot" },
        { f: "cid", t: "porta", pts: [[540, 407], [560, 407]], v: "hot" },
        { f: "hik", t: "porta", pts: [[225, 432], [225, 442], [640, 442], [640, 432]], label: "reconhecido", lx: 430, ly: 442 },
        { f: "ci", t: "k8s", pts: [[320, 487], [345, 487]], v: "hot" },
        { f: "adr", t: "acc", pts: [[860, 462], [860, 280], [520, 280], [520, 264]], label: "guiam", v: "dashed", lx: 860, ly: 380 },
      ],
      flow: [[[225, 80], [225, 239], [442, 239], [442, 296], [470, 296], [470, 407], [560, 407]]],
      markers: [{ n: 1, x: A, y: Y.en }, { n: 2, x: B, y: Y.d2 }, { n: 3, x: D, y: Y.op }, { n: 4, x: B, y: Y.op }, { n: 5, x: B, y: Y.or }],
      path: "cadastro pelo WhatsApp → acesso temporário → rosto reconhecido → porta abre",
    },
    decisions: [
      { n: 1, t: "Autoatendimento", d: "Do cadastro à liberação do acesso pelo WhatsApp, por reconhecimento facial, sem depender do backoffice para o caso comum." },
      { n: 2, t: "Dois fabricantes, um fluxo", d: "Leitores faciais Hikvision e Control iD integrados ao mesmo fluxo de cadastro e liberação." },
      { n: 3, t: "Decisão registrada antes do código", d: "O acesso temporário evolui guiado por ADRs: cada decisão de arquitetura fica escrita antes de virar código." },
      { n: 4, t: "Entrega contínua", d: "Pipeline do GitLab CI até o Kubernetes." },
      { n: 5, t: "Time distribuído", d: "Madri, Cidade do México e Brasil, trabalhando em inglês. Como sócio, respondo pelo fluxo do cadastro da pessoa até a porta abrir." },
    ],
    views: [
      { k: "Fluxo", ids: ["pes", "flows", "cad", "acc", "integ", "cid", "hik", "porta", "__flow"], notes: [
        "A pessoa se cadastra pelo WhatsApp, num fluxo guiado.",
        "O acesso temporário define a liberação e dispara eventos automáticos.",
        "A integração entrega rosto e janela de acesso aos leitores Hikvision e Control iD.",
        "Rosto reconhecido, a porta abre.",
      ] },
      { k: "Decisões", ids: null },
      { k: "Confiabilidade", ids: ["acc", "ev", "integ", "ci", "k8s", "adr"], notes: [
        "Acesso temporário com eventos automáticos, sem passo manual no caminho comum.",
        "Decisões do acesso temporário registradas em ADRs.",
        "Entrega contínua do GitLab CI ao Kubernetes.",
      ] },
      { k: "Organização", ids: ["soc", "time", "ing", "dev", "bo"], notes: [
        "Sócio da Kaizen, responsável pelo fluxo do cadastro à porta abrir.",
        "Time entre Madri, Cidade do México e Brasil, trabalhando em inglês.",
        "Produto em desenvolvimento, com backoffice para a gestão.",
      ] },
    ],
  },
  // ---------------- AEON AUDIO ----------------
  {
    arch: {
      w: 960, h: 616, lanes: LANES,
      nodes: [
        { id: "vis", kind: "entry", label: "VISITANTE", sub: "web · celular", x: A, y: Y.ch, w: WA, h: 52 },
        { id: "mem", kind: "entry", label: "MEMBRO", sub: "produto aberto · mentoria", x: C, y: Y.ch, w: WC, h: 52 },
        { id: "land", kind: "entry", label: "LANDING", sub: "GSAP · texto cinético", tag: "aeonaudio.com.br", x: A, y: Y.en, w: WA, h: 52 },
        { id: "otp", kind: "security", label: "LOGIN OTP", sub: "por telefone", x: C, y: Y.en, w: WC, h: 52 },
        { id: "wa", kind: "service", label: "N8N · EVOLUTION", sub: "self-hosted", x: D, y: Y.en, w: WD, h: 52 },
        { id: "perfil", kind: "service", label: "PERFIL", sub: "página de perfil", x: A, y: Y.d1, w: WA, h: 50 },
        { id: "app", kind: "core", label: "PRODUTO", sub: "Next.js · React · TS · Tailwind", x: B, y: Y.d1, w: WB, h: 50 },
        { id: "fb", kind: "service", label: "FEEDBACK", sub: "tags · votos · comentários", x: C, y: Y.d1, w: WC, h: 50 },
        { id: "time", kind: "service", label: "COMENTÁRIO NO TEMPO", sub: "preso ao trecho da faixa", x: C, y: Y.d2, w: WC, h: 50 },
        { id: "sc", kind: "external", label: "SOUNDCLOUD", sub: "player embutido", x: C, y: Y.da, w: WC, h: 50 },
        { id: "book", kind: "service", label: "AGENDAMENTO", sub: "cadastro em 24h pelo celular", x: D, y: Y.da, w: WD, h: 50 },
        { id: "tests", kind: "ops", label: "TESTES", sub: "feedback e perfil", x: B, y: Y.op, w: WB, h: 50 },
        { id: "prod", kind: "result", label: "LANDING NO AR", sub: "em produção", x: A, y: Y.op, w: WA, h: 50 },
        { id: "team", kind: "org", label: "TIME DE 4 A 5", sub: "reconstrução da plataforma", x: A, y: Y.or, w: WA, h: 50 },
        { id: "own", kind: "org", label: "FRONT-END", sub: "do produto e da landing", x: B, y: Y.or, w: WB, h: 50 },
        { id: "dist", kind: "org", label: "DUAS DISTRIBUIÇÕES", sub: "aberta · pacote da mentoria", x: C, y: Y.or, w: WC, h: 50 },
      ],
      bounds: [{ label: "FRONT-END DO PRODUTO · RECONSTRUÇÃO", x: 118, y: 204, w: 654, h: 154, at: "end" }],
      edges: [
        { f: "vis", t: "land", pts: [[225, 80], [225, 118]], label: "visita" },
        { f: "mem", t: "otp", pts: [[660, 80], [660, 118]], label: "login", v: "hot" },
        { f: "otp", t: "wa", pts: [[760, 144], [780, 144]], v: "dashed" },
        { f: "otp", t: "app", pts: [[600, 170], [600, 196], [442, 196], [442, 214]], v: "hot" },
        { f: "app", t: "perfil", pts: [[345, 239], [320, 239]] },
        { f: "app", t: "fb", pts: [[540, 239], [560, 239]], v: "hot" },
        { f: "fb", t: "time", pts: [[660, 264], [660, 296]], v: "hot" },
        { f: "time", t: "sc", pts: [[660, 346], [660, 382]], label: "player", v: "hot" },
        { f: "wa", t: "book", pts: [[860, 170], [860, 382]], label: "WhatsApp", ly: 280 },
        { f: "land", t: "prod", pts: [[100, 144], [100, 487], [130, 487]], v: "dashed" },
      ],
      flow: [[[660, 80], [660, 170], [600, 170], [600, 196], [442, 196], [442, 239], [660, 239], [660, 382]]],
      markers: [{ n: 1, x: C, y: Y.en }, { n: 2, x: C, y: Y.d2 }, { n: 3, x: C, y: Y.or }, { n: 4, x: B, y: Y.op }],
      path: "membro entra por OTP → abre a faixa → comenta no trecho exato",
    },
    decisions: [
      { n: 1, t: "Login sem senha", d: "OTP por telefone entregue pelo WhatsApp, com n8n e Evolution API self-hosted, a custo menor que a API oficial da Meta." },
      { n: 2, t: "Feedback preso ao tempo", d: "Comentários marcados no tempo da faixa, sobre o player do SoundCloud: o retorno aponta o trecho, não a música inteira." },
      { n: 3, t: "Um produto, duas distribuições", d: "A plataforma roda aberta e também como pacote fechado para membros da mentoria." },
      { n: 4, t: "Módulos cobertos", d: "Feedback e perfil cobertos por testes automatizados." },
    ],
    views: [
      { k: "Fluxo", ids: ["mem", "otp", "app", "fb", "time", "sc", "__flow"], notes: [
        "O membro entra por OTP enviado ao telefone.",
        "No produto, abre uma faixa no player do SoundCloud.",
        "O feedback (tags, votos e comentários) fica preso ao trecho exato da faixa.",
      ] },
      { k: "Decisões", ids: null },
      { k: "Confiabilidade", ids: ["otp", "wa", "fb", "perfil", "tests", "prod"], notes: [
        "Feedback e perfil cobertos por testes automatizados.",
        "Login por OTP via WhatsApp self-hosted.",
        "Landing em produção em aeonaudio.com.br.",
      ] },
      { k: "Organização", ids: ["team", "own", "dist", "mem"], notes: [
        "Time de 4 a 5 pessoas na reconstrução da plataforma.",
        "Responsável pelo front-end do produto e pela landing.",
        "Produto aberto e pacote fechado para membros da mentoria.",
      ] },
    ],
  },
]

// English edition of the text around the drawing (labels inside it go through ARCH_EN): decisions, then the notes
// of each reading in the same order as PLANS[i].views (Decisões has none)
const VIEW_EN: Record<string, string> = { Fluxo: "Flow", Decisões: "Decisions", Confiabilidade: "Reliability", Organização: "Organisation" }
const PLANS_EN: { decisions: Decision[]; notes: (string[] | undefined)[] }[] = [
  {
    decisions: [
      { n: 1, t: "The AI agent off the decision path", d: "In the MVP, an agent (n8n, LangChain, tool calling) decided what to run. Who wrote, which barbershop, whether the slot is free: none of these questions needs a model, and a mistake in any of them is a business mistake. Routing became deterministic and testable, with handoff to a human." },
      { n: 2, t: "Self-hosted WhatsApp", d: "A self-hosted Evolution API instead of Meta's official API: a lower cost per conversation, with running the service on us." },
      { n: 3, t: "The barbershop as the boundary", d: "Multi-tenant from the start, with OTP login and per-barbershop roles (RBAC). The next barbershop comes in without rewriting anything." },
      { n: 4, t: "Billing that never charges twice", d: "Daily Pix through the Asaas webhook, processed idempotently: the same event received twice neither charges nor blocks twice. Automatic trial, grace period and block." },
      { n: 5, t: "An expensive rule becomes a test", d: "Double booking, multi-tenancy and cancellation deadline covered by e2e tests (Jest and Supertest), with coverage above 80%." },
      { n: 6, t: "The cost of generalising early", d: "Multi-tenancy, roles and billing arrived before the product had proven demand. Part of it was right, part was scale nobody had asked for; today I watch for that tendency before each step." },
    ],
    notes: [
      [
        "The message arrives through WhatsApp, at the self-hosted Evolution API.",
        "n8n runs fixed flows; the single entry resolves the barbershop from the number that received the message, and the role of whoever wrote.",
        "That role's orchestrator calls the command handler, which only knows a few well-defined operations.",
        "The schedule applies the rules and writes to PostgreSQL.",
      ],
      undefined,
      [
        "Isolation per barbershop: OTP and roles (RBAC) per tenant.",
        "Pix webhooks processed idempotently.",
        "Business rules in e2e tests; coverage above 80%.",
        "Pre-commit hooks and CI/CD before every delivery; monitoring after launch.",
      ],
      [
        "A product I proposed and validated with the team and the PO before the first line of code.",
        "Prioritisation and QA with the PO.",
        "Technical mentoring of an intern, with a structured development plan and 1:1s.",
        "Pilot with two barbershops, more onboarding; whatever the flow cannot solve goes to a human.",
      ],
    ],
  },
  {
    decisions: [
      { n: 1, t: "Self-service", d: "From registration to access granted over WhatsApp, by facial recognition, without depending on the back office for the common case." },
      { n: 2, t: "Two manufacturers, one flow", d: "Hikvision and Control iD facial readers integrated into the same registration and access flow." },
      { n: 3, t: "Decisions written before the code", d: "Temporary access evolves guided by ADRs: each architecture decision is written down before it becomes code." },
      { n: 4, t: "Continuous delivery", d: "A GitLab CI pipeline all the way to Kubernetes." },
      { n: 5, t: "A distributed team", d: "Madrid, Mexico City and Brazil, working in English. As a partner, I answer for the flow from a person's registration to the door opening." },
    ],
    notes: [
      [
        "The person registers over WhatsApp, in a guided flow.",
        "Temporary access sets the window and fires automatic events.",
        "The integration hands face and access window to the Hikvision and Control iD readers.",
        "Face recognised, the door opens.",
      ],
      undefined,
      [
        "Temporary access with automatic events, no manual step on the common path.",
        "Temporary-access decisions recorded in ADRs.",
        "Continuous delivery from GitLab CI to Kubernetes.",
      ],
      [
        "Partner at Kaizen, responsible for the flow from registration to the door opening.",
        "Team across Madrid, Mexico City and Brazil, working in English.",
        "Product in development, with a back office for management.",
      ],
    ],
  },
  {
    decisions: [
      { n: 1, t: "Login without a password", d: "Phone OTP delivered over WhatsApp, with n8n and a self-hosted Evolution API, at a lower cost than Meta's official API." },
      { n: 2, t: "Feedback pinned to time", d: "Comments marked on the track's timeline, over the SoundCloud player: feedback points at the moment, not the whole song." },
      { n: 3, t: "One product, two distributions", d: "The platform runs open and also as a closed package for mentoring members." },
      { n: 4, t: "Covered modules", d: "Feedback and profile covered by automated tests." },
    ],
    notes: [
      [
        "The member signs in with an OTP sent to their phone.",
        "In the product, they open a track in the SoundCloud player.",
        "Feedback (tags, votes and comments) is pinned to the exact moment of the track.",
      ],
      undefined,
      [
        "Feedback and profile covered by automated tests.",
        "OTP login over self-hosted WhatsApp.",
        "Landing in production at aeonaudio.com.br.",
      ],
      [
        "Team of 4 to 5 people on the platform rebuild.",
        "Responsible for the product front end and the landing page.",
        "Open product and a closed package for mentoring members.",
      ],
    ],
  },
]

export function Blueprint({ pal, i, title }: { pal: Palette; i: number; title: string }) {
  const en = useLang() === "en"
  const plan = PLANS[i]
  const [v, setV] = useState(0)
  const [act, setAct] = useState<number | undefined>(undefined)
  const view = plan.views[v]
  const decisions = view.k === "Decisões"
  const focus = useMemo(() => (view.ids ? new Set(view.ids) : null), [view])
  const decs = en ? PLANS_EN[i].decisions : plan.decisions
  const notes = en ? PLANS_EN[i].notes[v] : view.notes
  return (
    <section id="planta" className="px-5 py-20 md:px-12 md:py-28" style={{ borderTop: `1px solid ${pal.fg}1f` }}>
      <p className={label} style={{ color: pal.a2 }}>{en ? "Engineering blueprint" : "Planta de engenharia"}</p>
      <h2 className="mt-3 max-w-4xl text-[clamp(2.4rem,5.6vw,5rem)] leading-[0.86]" style={display}>{en ? `Inside ${title}.` : `${title} por dentro.`}</h2>
      <p className="mt-4 max-w-2xl text-[16px] leading-relaxed" style={{ ...sans, color: pal.mute }}>
        {en
          ? "From the channel to the team, in layers. Pick a reading: the path of a request, the decisions and their costs, what protects the product, or how the work was organised."
          : "Do canal ao time, em camadas. Escolha uma leitura: o caminho de uma requisição, as decisões e seus custos, o que protege o produto, ou como o trabalho foi organizado."}
      </p>
      <div role="tablist" aria-label={en ? "Readings of the blueprint" : "Leituras da planta"} className="mt-8 flex flex-wrap gap-2">
        {plan.views.map((x, k) => (
          <button key={x.k} role="tab" aria-selected={k === v} onClick={() => { setV(k); setAct(x.k === "Decisões" ? 1 : undefined) }}
            className={`${label} s-pick border px-3.5 py-2`}
            style={{ borderColor: k === v ? pal.a1 : `${pal.fg}33`, background: k === v ? pal.a1 : "transparent", color: k === v ? pal.bg : pal.fg }}>
            {en ? VIEW_EN[x.k] : x.k}
          </button>
        ))}
      </div>
      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-10">
        <div role="region" tabIndex={0} aria-label={en ? "Diagram (scrolls sideways)" : "Diagrama (rola para o lado)"} className="-mx-5 overflow-x-auto px-5 lg:mx-0 lg:px-0">
          <ArchDiagram pal={pal} arch={plan.arch} label={en ? `Engineering blueprint of ${title}` : `Planta de engenharia do ${title}`} className="w-full min-w-[820px]"
            focus={focus} markers={decisions} active={act} onMarker={(n) => setAct(n)} />
        </div>
        <aside aria-live="polite">
          {decisions ? (
            <ol className="space-y-1">
              {decs.map((d) => (
                <li key={d.n}>
                  <button onClick={() => setAct(d.n)} className="s-row s-tile w-full px-2 py-3 text-left" style={{ borderTop: `1px solid ${pal.fg}22` }}>
                    <span className="flex items-baseline gap-3">
                      <span className={label} style={{ color: pal.a1 }}>{String(d.n).padStart(2, "0")}</span>
                      <span className="text-[1.35rem] leading-tight" style={{ ...display, opacity: act === undefined || act === d.n ? 1 : 0.5 }}>{d.t}</span>
                    </span>
                    {act === d.n && <span className="mt-2 block text-[14.5px] leading-snug" style={{ ...sans, color: pal.mute }}>{d.d}</span>}
                  </button>
                </li>
              ))}
            </ol>
          ) : (
            <ol className="space-y-4">
              {notes?.map((n, k) => (
                <li key={k} className="flex gap-3 text-[15px] leading-snug" style={sans}>
                  <span className={label} style={{ color: pal.a1 }}>{String(k + 1).padStart(2, "0")}</span>
                  <span>{n}</span>
                </li>
              ))}
            </ol>
          )}
        </aside>
      </div>
    </section>
  )
}
