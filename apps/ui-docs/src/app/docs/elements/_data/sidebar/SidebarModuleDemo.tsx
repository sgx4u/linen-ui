import type { JSX } from "react";

import { URLS } from "@/constants/url.constant";

import { SidebarModule } from "@/components/ui/sidebar";

export function SidebarModuleDemo(): JSX.Element {
    return (
        <SidebarModule
            title="Linen UI"
            links={[
                "Get started",
                "Installation",
                "Components",
                "Styling",
                "Releases",
            ]}
            hrefs={[
                "/docs",
                "/docs/installation",
                "/docs/components",
                "/docs/styling",
                "/docs/releases",
            ]}
            current="Get started"
            shortcut=""
            breakpoint={0}
            width="clamp(9.25rem, 40vw, 13rem)"
            collapsible="icon"
            className="h-100 overflow-hidden rounded-xl border"
        >
            <img
                src={`${URLS.IMAGE_URLS.NATURE}/47.webp`}
                alt="A palm tree by the sea at sunset"
                className="h-40 w-full rounded-md object-cover tablet:h-56"
            />
            <div className="text-sm">
                <h3 className="text-lg leading-6 font-semibold">Get started</h3>
                <p className="text-muted-foreground">
                    Add a component, change it, and make it yours.
                </p>
            </div>
        </SidebarModule>
    );
}
