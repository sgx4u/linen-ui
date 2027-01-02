import type { JSX } from "react";
import { ArrowRightIcon, ChevronRightIcon, DotIcon } from "lucide-react";

import { BreadcrumbModule } from "@/components/ui/breadcrumb-module";

const SEPARATORS = [
    { name: "Chevron", Icon: ChevronRightIcon },
    { name: "Arrow", Icon: ArrowRightIcon },
    { name: "Dot", Icon: DotIcon },
];

export function BreadcrumbSeparatorDemo(): JSX.Element {
    return (
        <div className="flex flex-col gap-4">
            {SEPARATORS.map(({ name, Icon }) => (
                <BreadcrumbModule
                    key={name}
                    aria-label={`Breadcrumb, ${name}`}
                    separator={<Icon className="size-4 rtl:rotate-180" />}
                    separatorProps={{
                        className: "self-center text-muted-foreground",
                    }}
                    items={[
                        { label: "Home", href: "/" },
                        { label: "Docs", href: "/docs" },
                        { label: "Components", current: true },
                    ]}
                />
            ))}
        </div>
    );
}
