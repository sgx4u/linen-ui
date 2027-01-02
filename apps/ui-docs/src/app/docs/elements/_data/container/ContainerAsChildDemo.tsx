import type { JSX } from "react";
import NextLink from "next/link";
import { ArrowRightIcon, SparklesIcon } from "lucide-react";
import { cn } from "linen-ui";

import { containerClassName } from "@/components/ui/container";
import { Link } from "@/components/ui/link";

export function ContainerAsChildDemo(): JSX.Element {
    return (
        <Link
            asChild
            variant="plain"
            className={cn(
                containerClassName("mobile"),
                "flex items-center gap-2 rounded-xl border py-3 text-sm hover:bg-muted-accent",
            )}
        >
            <NextLink href="/docs/releases">
                <SparklesIcon aria-hidden="true" className="size-4 shrink-0" />
                <span className="flex-1">See what is new in this version</span>
                <ArrowRightIcon
                    aria-hidden="true"
                    className="size-4 shrink-0 rtl:rotate-180"
                />
            </NextLink>
        </Link>
    );
}
