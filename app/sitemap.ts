import { MetadataRoute } from "next"
import { getAllPosts } from "@/lib/blog/server"
import { routing } from "@/i18n/routing"
import { BASE_URL } from "@/lib/constants"
import { SLUGS } from "@/components/studio/page/slugs"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages = routing.locales.flatMap((locale) => [
    {
      url: `${BASE_URL}/${locale}`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 1,
    },
    {
      url: `${BASE_URL}/${locale}/estudio`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.9,
    },
    ...SLUGS.map((slug) => ({
      url: `${BASE_URL}/${locale}/casos/${slug}`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.9,
    })),
    {
      url: `${BASE_URL}/${locale}/dev`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 1,
    },
    {
      url: `${BASE_URL}/${locale}/laboratorio`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/${locale}/ensaios`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.9,
    },
  ])

  const blogPostsPromises = routing.locales.map(async (locale) => {
    const posts = await getAllPosts(locale, false)
    return posts.map((post) => ({
      url: `${BASE_URL}/${locale}/${post.contentType === "essay" ? "ensaios" : "laboratorio"}/${post.slug}`,
      lastModified: new Date(post.date),
      changeFrequency: "never" as const,
      priority: 0.7,
    }))
  })

  const blogPosts = (await Promise.all(blogPostsPromises)).flat()

  return [...staticPages, ...blogPosts]
}
