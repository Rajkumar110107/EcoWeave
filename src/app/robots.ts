import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = (
    process.env.AUTH_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    "http://localhost:3000"
  ).replace(/\/+$/, "");

  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/about",
          "/internships",
          "/courses",
          "/research",
          "/research/publications",
          "/ambassador",
          "/contact",
        ],
        disallow: [
          "/api/",
          "/demo/",
          "/admin/",
          "/student/",
          "/mentor/",
          "/instructor/",
          "/partner/",
          "/ambassador/dashboard",
          "/ambassador/activities",
          "/ambassador/reports",
          "/ambassador/achievements",
          "/ambassador/apply",
          "/notifications",
          "/messages",
          "/documents",
          "/checkout",
          "/verify-email",
          "/reset-password",
          "/forgot-password",
          "/unauthorized",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
