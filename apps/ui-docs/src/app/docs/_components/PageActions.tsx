"use client";

import type { JSX } from "react";
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";

import { cn } from "linen-ui";

import { useNeighborPages } from "../_utils/useNeighborPages.hook";

import { SiteLink } from "@/app/_components/site/SiteLink";
import { PageMenu, type TextPageType } from "./PageMenu";

/** Renders the menu of a page, and arrows to the pages before and after it. */
export function PageActions({ page }: { page?: TextPageType }): JSX.Element {
    const { previous, next, className } = useNeighborPages();

    return (
        <div className="flex shrink-0 items-center gap-2">
            {page && <PageMenu {...page} />}
            <div className={cn("flex gap-2", className)}>
                {previous && (
                    <SiteLink
                        href={previous.href}
                        button="muted-light"
                        size="icon-sm"
                        aria-label={`Previous page: ${previous.title}`}
                    >
                        <ArrowLeftIcon
                            className="rtl:-scale-x-100"
                            aria-hidden="true"
                        />
                    </SiteLink>
                )}
                {next && (
                    <SiteLink
                        href={next.href}
                        button="muted-light"
                        size="icon-sm"
                        aria-label={`Next page: ${next.title}`}
                    >
                        <ArrowRightIcon
                            className="rtl:-scale-x-100"
                            aria-hidden="true"
                        />
                    </SiteLink>
                )}
            </div>
        </div>
    );
}
