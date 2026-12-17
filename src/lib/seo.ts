import type { Metadata } from "next";
import { PHONE_TEL } from "@/lib/contacts";
import { CONTACT_EMAIL, SITE_URL } from "@/lib/site";

export function canonicalUrl(path: string) {
  if (path === "" || path === "/") return `${SITE_URL}/`;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalized.endsWith("/") ? normalized : `${normalized}/`}`;
}

export function pageMeta(path: string, title: string, description: string): Metadata {
  const url = canonicalUrl(path);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: "website",
      locale: "ru_RU",
      siteName: "Мэри Джут",
    },
  };
}

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: "Мэри Джут",
        url: `${SITE_URL}/`,
        email: CONTACT_EMAIL,
        telephone: PHONE_TEL,
        address: {
          "@type": "PostalAddress",
          streetAddress: "ул. Карла Либкнехта, д. 5",
          addressLocality: "Ульяновск",
          addressCountry: "RU",
        },
      },
      {
        "@type": "WebSite",
        name: "Мэри Джут",
        url: `${SITE_URL}/`,
      },
    ],
  };
}

export function productJsonLd(product: {
  name: string;
  description: string;
  slug: string;
  sku: string;
  image: string;
  images: string[];
  price: number;
  comingSoon?: boolean;
}) {
  const images = (product.images.length ? product.images : [product.image])
    .filter(Boolean)
    .map(src => (src.startsWith("http") ? src : `${SITE_URL}${src}`));
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description.replace(/\s+/g, " ").trim(),
    sku: product.sku,
    image: images,
    brand: { "@type": "Brand", name: "Мэри Джут" },
    offers: {
      "@type": "Offer",
      url: canonicalUrl(`/product/${product.slug}`),
      priceCurrency: "RUB",
      price: String(product.price),
      availability: product.comingSoon ? "https://schema.org/PreOrder" : "https://schema.org/InStock",
    },
  };
}
