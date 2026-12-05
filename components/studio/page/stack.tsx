// PROTOTYPE — throwaway. The single source of the stack list (README groups + what the portfolio cited), rendered once,
// inside SystemSection. Technologies are listed, not argued: no levels, no percentages. No duplicates anywhere on the page.

import { Bot, Cog, Drama, GitBranch, HardDriveUpload, Keyboard, MessageSquare, Palette as PaletteIcon } from "lucide-react"
import {
  SiAmazonwebservices, SiAngular, SiArchlinux, SiFishshell, SiKde, SiQt, SiClaude, SiDocker, SiFastapi, SiGit, SiGithubactions, SiGitlab, SiGnubash, SiGreensock,
  SiJavascript, SiJest, SiJunit5, SiKubernetes, SiN8N, SiNeovim, SiNestjs, SiNextdotjs, SiNodedotjs, SiOpenjdk,
  SiPnpm, SiPostgresql, SiPrisma, SiPython, SiRabbitmq, SiReact, SiReactquery, SiSpringboot, SiSupabase, SiTailwindcss,
  SiTerraform, SiTrpc, SiTypeorm, SiTypescript, SiVitest, SiWhatsapp,
} from "react-icons/si"
// react-icons and lucide ship different React typings here; this is a throwaway prototype
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Ico = any

export const STACK_EN: Record<string, string> = {
  Linguagens: "Languages", "Back end e dados": "Back end and data", "Automação e IA": "Automation and AI",
  "Qualidade e entrega": "Quality and delivery", "Sistema e ferramentas": "System and tools", "Agentes de IA": "AI agents", "QML e Qt": "QML and Qt", "KDE e KWin": "KDE and KWin",
}
export const STACK_GROUPS: { t: string; items: [string, Ico][] }[] = [
  { t: "Linguagens", items: [["TypeScript", SiTypescript], ["JavaScript", SiJavascript], ["Java", SiOpenjdk], ["Python", SiPython], ["Bash", SiGnubash]] },
  { t: "Front end", items: [["React", SiReact], ["Next.js", SiNextdotjs], ["Angular", SiAngular], ["Tailwind", SiTailwindcss], ["React Query", SiReactquery], ["GSAP", SiGreensock]] },
  { t: "Back end e dados", items: [["Node.js", SiNodedotjs], ["NestJS", SiNestjs], ["Spring Boot", SiSpringboot], ["FastAPI", SiFastapi], ["PostgreSQL", SiPostgresql], ["Prisma", SiPrisma], ["TypeORM", SiTypeorm], ["tRPC", SiTrpc], ["Supabase", SiSupabase], ["RabbitMQ", SiRabbitmq]] },
  { t: "Automação e IA", items: [["Agentes de IA", Bot], ["n8n", SiN8N], ["WhatsApp API", SiWhatsapp], ["Chatbots", MessageSquare], ["Claude Code", SiClaude]] },
  { t: "Qualidade e entrega", items: [["Jest", SiJest], ["Vitest", SiVitest], ["Playwright", Drama], ["JUnit", SiJunit5], ["CI/CD", GitBranch], ["GitHub Actions", SiGithubactions], ["GitLab CI", SiGitlab], ["Docker", SiDocker], ["Kubernetes", SiKubernetes], ["Terraform", SiTerraform], ["AWS", SiAmazonwebservices]] },
  { t: "Sistema e ferramentas", items: [["Arch Linux", SiArchlinux], ["Git", SiGit], ["Neovim", SiNeovim], ["fish", SiFishshell], ["systemd", Cog], ["restic", HardDriveUpload], ["keyd", Keyboard], ["pnpm", SiPnpm], ["QML e Qt", SiQt], ["KDE e KWin", SiKde], ["Noir", PaletteIcon]] },
]

