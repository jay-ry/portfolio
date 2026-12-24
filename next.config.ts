import type { NextConfig } from "next";

const googleAds = [
  "https://*.googlesyndication.com",
  "https://*.doubleclick.net",
  "https://*.google.com",
  "https://*.googleadservices.com",
  "https://*.gstatic.com",
  "https://*.adtrafficquality.google",
].join(" ");

// Google supports only nonce-based policies for AdSense and its consent message, so rules that can affect them only report.
// Next.js App Router injects inline scripts, so script-src needs 'unsafe-inline' without a nonce setup.
// `next dev` needs eval for React debugging, and https upgrades break testing over a LAN address.
const isDev = process.env.NODE_ENV === "development";

const reportOnlyPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} ${googleAds}`,
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self' data:",
  "img-src 'self' data: blob: https:",
  `connect-src 'self' ${googleAds}`,
  `frame-src ${googleAds}`,
  "worker-src 'self' blob:",
  "media-src 'self'",
].join("; ");

const enforcedPolicy = [
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: enforcedPolicy },
  { key: "Content-Security-Policy-Report-Only", value: reportOnlyPolicy },
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.jayandrade.com" }],
        destination: "https://jayandrade.com/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
