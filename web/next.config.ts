import type { NextConfig } from "next";

const developing = process.env.NODE_ENV === "development";

// What a page may load and do. It limits the damage if someone ever gets their own code onto a page.
const contentPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${developing ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  // Profile photos come from imgbb and Google.
  "img-src 'self' data: blob: https://*.ibb.co https://*.googleusercontent.com",
  "media-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src 'self'${developing ? " ws: wss:" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentPolicy },
  // Other websites can't show ours inside a frame.
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "microphone=(self), camera=(), geolocation=(), payment=(), usb=()" },
  // Browsers only use this one on https.
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  cacheComponents: true,
  // The free books: their PDFs are drawn on the server, so the hosting must get these files too.
  serverExternalPackages: ["pdfjs-dist", "@napi-rs/canvas"],
  outputFileTracingIncludes: {
    "/api/books/**": ["./books/**", "./node_modules/pdfjs-dist/{legacy/build,standard_fonts,cmaps,wasm}/**"],
    "/free-resources/**": ["./books/**", "./node_modules/pdfjs-dist/legacy/build/**"],
  },
  // While developing: phones on the same Wi-Fi may open the site too (needed by the mobile app).
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "172.*.*.*"],
  // Approvals and Edit profile now live inside the dashboard. Old links still work.
  async redirects() {
    return [
      { source: "/admin/approvals", destination: "/dashboard/approvals", permanent: false },
      { source: "/profile", destination: "/dashboard/profile", permanent: false },
    ];
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
