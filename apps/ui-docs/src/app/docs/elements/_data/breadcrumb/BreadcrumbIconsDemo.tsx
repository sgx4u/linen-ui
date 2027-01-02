import type { JSX } from "react";
import { BlocksIcon, BookOpenIcon, HouseIcon } from "lucide-react";

import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Link } from "@/components/ui/link";

export function BreadcrumbIconsDemo(): JSX.Element {
    return (
        <Breadcrumb>
            <BreadcrumbItem>
                <Link
                    href="/"
                    aria-label="Home"
                    className="inline-flex items-center"
                >
                    <HouseIcon aria-hidden="true" className="size-4" />
                </Link>
            </BreadcrumbItem>
            <BreadcrumbItem>
                <BreadcrumbSeparator />
                <Link href="/docs" className="inline-flex items-center gap-1.5">
                    <BookOpenIcon aria-hidden="true" className="size-4" />
                    Docs
                </Link>
            </BreadcrumbItem>
            <BreadcrumbItem>
                <BreadcrumbSeparator />
                <span
                    aria-current="page"
                    className="inline-flex items-center gap-1.5 font-semibold"
                >
                    <BlocksIcon aria-hidden="true" className="size-4" />
                    Components
                </span>
            </BreadcrumbItem>
        </Breadcrumb>
    );
}
