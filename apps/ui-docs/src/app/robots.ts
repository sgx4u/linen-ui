import type { MetadataRoute } from "next";

import { URLS } from "@/constants/url.constant";

/** Tells search engines what to read. */
export default function robots(): MetadataRoute.Robots {
    const robotsConfig: MetadataRoute.Robots = {
        rules: { userAgent: "*", allow: "/" },
    };

    if (!URLS.BASE) return robotsConfig;

    robotsConfig.host = URLS.BASE;
    robotsConfig.sitemap = `${URLS.BASE}/sitemap.xml`;

    return robotsConfig;
}
