import type { MetadataRoute } from "next";

import { URLS } from "@/constants/url.constant";
import { sidebarData } from "@/app/docs/_data/sidebar.data";

/** Lists every page for search engines. */
export default function sitemap(): MetadataRoute.Sitemap {
    if (!URLS.BASE) return [];

    const routeUrls = sidebarData.flatMap((sidebarSection) =>
        sidebarSection.items.map((sidebarItem) => sidebarItem.href),
    );
    const uniqueRouteUrls = [...new Set(routeUrls)];

    return [
        {
            url: URLS.BASE,
            changeFrequency: "daily",
            priority: 1,
        },
        ...uniqueRouteUrls.map((url) => ({
            url,
            changeFrequency: "weekly" as const,
            priority: 0.75,
        })),
    ];
}
