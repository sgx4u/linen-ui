import type { JSX } from "react";

import { BreadcrumbModule } from "@/components/ui/breadcrumb-module";

export function BreadcrumbModuleDemo(): JSX.Element {
    return (
        <BreadcrumbModule
            items={[
                { label: "Home", href: "/" },
                { label: "Docs", href: "/docs" },
                { label: "Components", href: "/docs/components" },
                { label: "Breadcrumb", current: true },
            ]}
        />
    );
}
