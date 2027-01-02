"use client";

import type { ComponentProps, JSX } from "react";
import NextLink from "next/link";

import { cn } from "linen-ui";

import { URLS } from "@/constants/url.constant";

import { Link } from "@/components/ui/link";

/** The line that marks the link to the open page, by the side it is on. */
const activeLines = {
    bottom: "after:inset-x-0 after:-bottom-1.5 after:mx-auto after:h-0.5 after:w-6",
    left: "after:inset-y-0 after:-left-3.75 after:my-auto after:h-6 after:w-0.5",
} as const;

type SiteLinkPropsType = Omit<ComponentProps<typeof Link>, "asChild"> & {
    href: string;
    /** Where the line of an active link is. */
    activeSide?: keyof typeof activeLines;
};

/**
 * Renders a link of the website, drawn as a Button and followed by Next.js. One
 * to another site, or to a text file of this one, opens in a new tab.
 */
export function SiteLink({
    href,
    activeSide = "bottom",
    active = false,
    "aria-current": current,
    button = "link",
    size = "link",
    className,
    children,
    ...props
}: SiteLinkPropsType): JSX.Element {
    // The links of the website start with its own address, when it has one.
    const opensInTab =
        /\.(?:md|txt)$/.test(href) ||
        (/^https?:/.test(href) &&
            (URLS.BASE === "" || !href.startsWith(URLS.BASE)));

    return (
        <Link
            {...props}
            asChild
            // A Link that is active always says "page".
            active={active && current === undefined}
            aria-current={current}
            button={button}
            size={size}
            className={cn(
                active &&
                    "relative font-semibold text-primary after:absolute after:rounded-full after:bg-primary",
                active && activeLines[activeSide],
                className,
            )}
        >
            <NextLink
                href={href === "" ? "/" : href}
                {...(opensInTab
                    ? {
                          target: "_blank",
                          rel: "noopener noreferrer",
                          prefetch: false,
                      }
                    : {})}
            >
                {children}
            </NextLink>
        </Link>
    );
}
