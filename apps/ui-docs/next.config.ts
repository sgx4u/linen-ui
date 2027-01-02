import type { NextConfig } from "next";

/** The defaults of a new Next.js app. The website is static. */
const nextConfig: NextConfig = {
    // A page is static unless it reads something live, which then streams in.
    // The pages visited last stay in the document, hidden, with their state.
    cacheComponents: true,
    // A link fetches the frame its route shares, and the rest when it is pressed.
    // It needs `cacheComponents`.
    partialPrefetching: true,
    reactCompiler: true,
    // A page as text is at its address with `.md` at the end.
    rewrites: async () => [
        {
            source: "/docs/elements/:name([a-z0-9-]+).md",
            destination: "/llms/:name",
        },
        { source: "/docs.md", destination: "/llms/guides/get-started" },
        {
            source: "/docs/:name([a-z0-9-]+).md",
            destination: "/llms/guides/:name",
        },
    ],
    headers: async () => [
        {
            source: "/:path*",
            headers: [
                { key: "X-Content-Type-Options", value: "nosniff" },
                {
                    key: "Referrer-Policy",
                    value: "strict-origin-when-cross-origin",
                },
                // The examples show a page of the website in a frame.
                {
                    key: "Content-Security-Policy",
                    value: "frame-ancestors 'self'",
                },
            ],
        },
        // A demo in an app reads the pictures and the captions from here.
        {
            source: "/assets/:path*",
            headers: [{ key: "Access-Control-Allow-Origin", value: "*" }],
        },
    ],
    turbopack: {
        rules: {
            "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
        },
    },
};

export default nextConfig;
