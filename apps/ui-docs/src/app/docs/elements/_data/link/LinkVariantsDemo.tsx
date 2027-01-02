import type { JSX } from "react";

import { Link } from "@/components/ui/link";

const VARIANTS = [
    {
        variant: "plain",
        text: "The color of the text",
        title: "Get Started",
        href: "/docs",
    },
    {
        variant: "hover-underline",
        text: "A line under the pointer",
        title: "Components",
        href: "/docs/components",
    },
    {
        variant: "inline",
        text: "For a link in a sentence",
        title: "Styling",
        href: "/docs/styling",
    },
    {
        variant: "muted",
        text: "Quieter than the text",
        title: "Releases",
        href: "/docs/releases",
    },
] as const;

export function LinkVariantsDemo(): JSX.Element {
    return (
        <ul className="flex w-full max-w-md flex-col divide-y divide-border text-sm">
            {VARIANTS.map(({ variant, text, title, href }) => (
                <li
                    key={variant}
                    className="flex min-h-14 items-center justify-between gap-2"
                >
                    <span className="min-w-0">
                        <code className="block text-xs">{variant}</code>
                        <span className="text-muted-foreground">{text}</span>
                    </span>
                    <Link href={href} variant={variant} className="shrink-0">
                        {title}
                    </Link>
                </li>
            ))}
            <li className="flex min-h-14 items-center justify-between gap-2">
                <span className="min-w-0">
                    <code className="block text-xs">disabled</code>
                    <span className="text-muted-foreground">
                        Leads nowhere for now
                    </span>
                </span>
                <Link href="/docs/roadmap" disabled className="shrink-0">
                    Roadmap
                </Link>
            </li>
        </ul>
    );
}
