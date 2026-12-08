/** @type {import('next').NextConfig} */

// STATIC_EXPORT=1 builds plain files into the "out" folder, which any free static host can serve (Cloudflare Pages).
// Security headers for that host live in public/_headers. Next's own headers() does not work with a static export.
const isExport = process.env.STATIC_EXPORT === "1";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  ...(isExport
    ? { output: "export", trailingSlash: false, images: { unoptimized: true } }
    : {
        async headers() {
          return [{ source: "/:path*", headers: securityHeaders }];
        },
      }),
};

export default nextConfig;
