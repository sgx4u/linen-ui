"use client";

import type { JSX } from "react";
import { usePathname } from "next/navigation";

import { navLinks } from "./nav-links.data";

import { SiteLink } from "@/app/_components/site/SiteLink";

/** Renders the links in the bar at the top. */
export function NavLinks(): JSX.Element {
    const pathname = usePathname();
    // The link that says the most of the address, as "/docs" starts them all.
    const active = navLinks.items
        .filter(({ match }) =>
            match === "/"
                ? pathname === match
                : `${pathname}/`.startsWith(`${match}/`),
        )
        .sort((one, other) => other.match.length - one.match.length)[0];

    return (
        <nav aria-label="Main" className="ms-2 hidden gap-6 laptop:flex">
            {navLinks.items.map((link) => (
                <SiteLink
                    key={link.title}
                    href={link.href}
                    active={link === active}
                    className="text-sm"
                >
                    {link.title}
                </SiteLink>
            ))}
        </nav>
    );
}
