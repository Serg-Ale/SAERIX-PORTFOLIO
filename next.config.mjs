import createNextIntlPlugin from "next-intl/plugin"

const withNextIntl = createNextIntlPlugin("./i18n.ts")

/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  // The old portfolio (/dev) and the standalone pages it had replaced now live in the studio.
  async redirects() {
    const to = { dev: "#index", projetos: "#index", contato: "#contato", sobre: "/estudio" }
    return Object.entries(to).flatMap(([from, target]) => [
      { source: `/:locale(en|pt-BR)/${from}`, destination: `/:locale${target}`, permanent: true },
      { source: `/${from}`, destination: `/pt-BR${target}`, permanent: true },
    ])
  },
}

export default withNextIntl(nextConfig)