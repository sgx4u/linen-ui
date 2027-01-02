import type { JSX } from "react";
import { BlocksIcon, PaletteIcon, TerminalIcon } from "lucide-react";

import { Background } from "@/components/ui/background";
import { Link } from "@/components/ui/link";

const GUIDES = [
    {
        title: "Components",
        text: "Copy them into your app.",
        icon: <BlocksIcon />,
        pattern: "crosses",
        color: "bg-tone-7-light",
    },
    {
        title: "Styling",
        text: "Make every color your own.",
        icon: <PaletteIcon />,
        pattern: "waves",
        color: "bg-tone-10-light",
    },
    {
        title: "Commands",
        text: "Add and update from a terminal.",
        icon: <TerminalIcon />,
        pattern: "hexagons",
        color: "bg-tone-2-light",
    },
] as const;

export function BackgroundSectionsDemo(): JSX.Element {
    return (
        <div className="relative isolate w-full overflow-hidden rounded-xl border px-3 mobile:px-6">
            {/* The sides of the page, which the sections cover in the middle. */}
            <Background
                variant="pattern"
                pattern="checker"
                patternSize="xs"
                colors={["bg-muted-accent"]}
                className="absolute inset-0 -z-10"
            />
            <div className="divide-y divide-border border-x bg-background">
                <section className="relative isolate px-6 py-16 text-center">
                    {/* Two patterns, one over the other. */}
                    <Background
                        variant="pattern"
                        pattern="dots"
                        patternSize="xs"
                        fade="bottom"
                        className="absolute inset-0 -z-10"
                    />
                    <Background
                        variant="pattern"
                        pattern="grid"
                        patternSize="lg"
                        fade="top"
                        className="absolute inset-0 -z-10"
                    />
                    <h3 className="text-4xl font-bold text-balance laptop:text-5xl">
                        Build pages that you own
                    </h3>
                    <p className="mx-auto mt-2 max-w-sm text-pretty text-muted-foreground">
                        Put a small pattern behind one section, or behind the
                        whole page.
                    </p>
                    <Link href="/docs" button="primary" className="mt-3">
                        Get started
                    </Link>
                </section>
                <section className="grid gap-px bg-border tablet:grid-cols-3">
                    {GUIDES.map(({ title, text, icon, pattern, color }) => (
                        <div
                            key={title}
                            className="relative isolate bg-background p-4 pt-20"
                        >
                            <Background
                                variant="pattern"
                                pattern={pattern}
                                colors={[color]}
                                fade="bottom"
                                className="absolute inset-0 -z-10 min-h-0"
                            />
                            <span
                                className="mb-3 flex size-9 items-center justify-center rounded-md border bg-background *:size-4"
                                aria-hidden="true"
                            >
                                {icon}
                            </span>
                            <p className="text-sm font-semibold">{title}</p>
                            <p className="text-sm text-muted-foreground">
                                {text}
                            </p>
                        </div>
                    ))}
                </section>
                <section className="relative isolate p-3 text-center text-sm text-muted-foreground">
                    <Background
                        variant="pattern"
                        pattern="noise"
                        className="absolute inset-0 -z-10 min-h-0"
                    />
                    Made with Linen UI
                </section>
            </div>
        </div>
    );
}
