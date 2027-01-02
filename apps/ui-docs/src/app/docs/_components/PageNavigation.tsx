"use client";

import type { JSX } from "react";
import { MoveLeftIcon, MoveRightIcon } from "lucide-react";

import { cn } from "linen-ui";

import { useNeighborPages } from "../_utils/useNeighborPages.hook";

import { SiteLink } from "@/app/_components/site/SiteLink";
import { SiteText } from "@/app/_components/site/SiteText";
import { PagePattern } from "./PagePattern";

/** Renders the links to the page before and the page after. */
export function PageNavigation(): JSX.Element {
    const { previous, next, className } = useNeighborPages();

    return (
        <div
            className={cn(
                "relative my-12 flex items-start justify-between gap-4 laptop:my-16",
                className,
            )}
        >
            <PagePattern
                place="end"
                fade="edges"
                className="inset-x-0 -inset-y-26 h-auto"
            />
            {previous && (
                <div>
                    <SiteText
                        as="body-small"
                        className="flex items-center gap-2 text-muted-foreground"
                    >
                        <MoveLeftIcon className="size-4" />
                        Previous
                    </SiteText>
                    <SiteLink
                        href={previous.href}
                        className="w-auto whitespace-normal text-secondary-dark"
                    >
                        {previous.title}
                    </SiteLink>
                </div>
            )}
            {next && (
                <div className="ms-auto flex flex-col items-end text-end">
                    <SiteText
                        as="body-small"
                        className="flex items-center gap-2 text-muted-foreground"
                    >
                        Next
                        <MoveRightIcon className="size-4" />
                    </SiteText>
                    <SiteLink
                        href={next.href}
                        className="w-auto whitespace-normal text-secondary-dark"
                    >
                        {next.title}
                    </SiteLink>
                </div>
            )}
        </div>
    );
}
