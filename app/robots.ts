import type { MetadataRoute } from "next"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/settings", "/notifications", "/login", "/signup", "/reset-password", "/c/*/manage"],
    },
    sitemap: "https://www.meetula.com/sitemap.xml",
    host: "https://www.meetula.com",
  }
}
