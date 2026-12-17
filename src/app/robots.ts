import type { MetadataRoute } from "next";
import { SITE_HOST, SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

const closed = ["/admin", "/api/", "/cart", "/checkout", "/account", "/favorites"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: closed },
      { userAgent: "Yandex", allow: "/", disallow: closed },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_HOST,
  };
}
