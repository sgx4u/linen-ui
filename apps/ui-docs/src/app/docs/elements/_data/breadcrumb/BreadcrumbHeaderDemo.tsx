import type { JSX } from "react";
import { PencilIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { BreadcrumbModule } from "@/components/ui/breadcrumb-module";
import { Button } from "@/components/ui/button";

export function BreadcrumbHeaderDemo(): JSX.Element {
    return (
        <div className="w-full max-w-2xl rounded-xl border p-6">
            <BreadcrumbModule
                items={[
                    { label: "Docs", href: "/docs" },
                    { label: "Setup", href: "/docs/installation" },
                    { label: "Styling", current: true },
                ]}
            />
            <div className="mbs-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                    <p className="text-lg leading-6 font-semibold">Styling</p>
                    <Badge variant="success-light">Published</Badge>
                </div>
                <Button size="sm" variant="outline">
                    <PencilIcon aria-hidden="true" />
                    Edit page
                </Button>
            </div>
            <p className="text-sm text-pretty text-muted-foreground">
                Change the colors, corners and fonts of every component in one
                file.
            </p>
        </div>
    );
}
