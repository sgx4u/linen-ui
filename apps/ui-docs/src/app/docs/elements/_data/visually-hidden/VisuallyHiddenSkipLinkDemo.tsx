"use client";

import { type JSX, useRef } from "react";
import Link from "next/link";
import { KeyboardIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { VisuallyHidden } from "@/components/ui/visually-hidden";

const PAGES = [
    { title: "Docs", href: "/docs" },
    { title: "Styling", href: "/docs/styling" },
    { title: "Releases", href: "/docs/releases" },
];

export function VisuallyHiddenSkipLinkDemo(): JSX.Element {
    const skipLink = useRef<HTMLAnchorElement>(null);
    const main = useRef<HTMLDivElement>(null);

    return (
        <div className="flex w-full max-w-md flex-col items-start gap-3">
            <div className="relative w-full rounded-xl bg-muted-accent p-3">
                <VisuallyHidden>
                    <a
                        ref={skipLink}
                        href="#skip-link-main"
                        className="absolute inset-x-3 top-3 z-1 rounded-md bg-primary px-3 py-1.5 text-center text-sm font-medium text-primary-foreground outline-offset-2 outline-primary focus-visible:outline-2 mobile:end-auto"
                        onClick={(event) => {
                            event.preventDefault();
                            main.current?.focus();
                        }}
                    >
                        Skip to the content
                    </a>
                </VisuallyHidden>
                <nav
                    aria-label="Example"
                    className="flex h-9 items-center gap-2 text-sm text-muted-foreground"
                >
                    <span className="me-auto font-semibold text-foreground max-[23rem]:hidden">
                        Linen UI
                    </span>
                    {PAGES.map(({ title, href }) => (
                        <Link
                            key={href}
                            href={href}
                            className="rounded-md outline-offset-2 outline-primary hover:text-foreground focus-visible:outline-2"
                        >
                            {title}
                        </Link>
                    ))}
                </nav>
                <div
                    ref={main}
                    id="skip-link-main"
                    tabIndex={-1}
                    className="mt-2 rounded-md bg-background p-3 outline-primary focus:outline-2"
                >
                    <p className="text-sm font-semibold">Build your page</p>
                    <p className="text-sm text-muted-foreground">
                        A keyboard user comes here in one step, past the links
                        above.
                    </p>
                </div>
            </div>
            <Button
                variant="outline"
                size="sm"
                onClick={() => {
                    skipLink.current?.focus();
                }}
            >
                <KeyboardIcon aria-hidden="true" />
                Move focus to the skip link
            </Button>
        </div>
    );
}
