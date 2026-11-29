import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

/** Origin of the optional contact-form backend, only if it's a valid https URL. */
function formOrigin(): string | null {
  const raw = process.env.NEXT_PUBLIC_FORM_ENDPOINT;
  if (!raw) return null;
  try {
    const url = new URL(raw);
    return url.protocol === "https:" ? url.origin : null;
  } catch {
    return null;
  }
}

const form = formOrigin();

/**
 * Content Security Policy.
 * - script-src needs 'unsafe-inline' because Next.js hydrates static pages with inline scripts;
 *   nonces would force every page to render per request. The site renders no user-generated
 *   content, so there is no injection vector for that allowance to protect against.
 * - Everything else is same-origin only: fonts are self-hosted by next/font, there are no
 *   third-party scripts, and the only outbound connection is the optional form endpoint.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  `connect-src 'self'${form ? ` ${form}` : ""}${isDev ? " ws: wss:" : ""}`,
  "media-src 'self'",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  `form-action 'self'${form ? ` ${form}` : ""}`,
  "frame-ancestors 'none'",
  "frame-src 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=(), bluetooth=(), browsing-topics=()",
  },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false, // don't advertise the framework
  productionBrowserSourceMaps: false, // never ship source maps to browsers
  experimental: {
    optimizePackageImports: ["recharts", "motion", "gsap"],
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        // The résumé PDFs contain a phone number: keep them out of search-engine indexes.
        source: "/resume/:file*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=3600" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
    ];
  },
};

export default nextConfig;
