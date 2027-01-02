import type { JSX } from "react";

import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Link } from "@/components/ui/link";

export function BreadcrumbDefaultDemo(): JSX.Element {
    return (
        <Breadcrumb>
            <BreadcrumbItem>
                <Link href="/">Home</Link>
            </BreadcrumbItem>
            <BreadcrumbItem>
                <BreadcrumbSeparator />
                <Link href="/docs">Docs</Link>
            </BreadcrumbItem>
            <BreadcrumbItem>
                <BreadcrumbSeparator />
                <Link href="/docs/components">Components</Link>
            </BreadcrumbItem>
            <BreadcrumbItem>
                <BreadcrumbSeparator />
                <span aria-current="page" className="font-semibold">
                    Breadcrumb
                </span>
            </BreadcrumbItem>
        </Breadcrumb>
    );
}
