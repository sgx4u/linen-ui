import type { JSX } from "react";
import { ArrowRightIcon, KeyboardIcon, TerminalIcon } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Grid } from "@/components/ui/grid";
import { Image } from "@/components/ui/image";
import { KeyboardShortcut } from "@/components/ui/keyboard-shortcut";
import { URLS } from "@/constants/url.constant";

export function GridSpansDemo(): JSX.Element {
    return (
        <Grid className="w-full max-w-3xl">
            {/* It takes two columns and two rows. */}
            <div className="relative min-h-72 overflow-hidden rounded-xl mobile:col-span-2 laptop:row-span-2">
                <Image
                    src={`${URLS.IMAGE_URLS.NATURE}/20.webp`}
                    alt=""
                    className="absolute inset-0 size-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-dark to-transparent p-4 pbs-20 text-light">
                    <p className="text-lg leading-6 font-semibold">
                        Build a page this morning
                    </p>
                    <Button
                        asChild
                        size="sm"
                        className="mbs-3 bg-light text-dark hover:bg-light hover:brightness-95"
                    >
                        <Link href="/docs/installation">
                            Start here
                            <ArrowRightIcon aria-hidden="true" />
                        </Link>
                    </Button>
                </div>
            </div>
            <div className="flex flex-col justify-between gap-6 rounded-xl border p-4">
                <TerminalIcon className="size-6" aria-hidden="true" />
                <div>
                    <p className="text-lg leading-6 font-semibold">
                        One command
                    </p>
                    <p className="text-sm text-muted-foreground">
                        It copies the files into your project.
                    </p>
                </div>
            </div>
            <div className="flex flex-col justify-between gap-6 rounded-xl border p-4">
                <KeyboardIcon className="size-6" aria-hidden="true" />
                <div>
                    <p className="text-lg leading-6 font-semibold">
                        Works with the keyboard
                    </p>
                    <p className="text-sm text-muted-foreground">
                        Tab, Enter, Escape and the arrows.
                    </p>
                </div>
            </div>
            {/* It takes the whole row. */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-muted-accent p-3 mobile:col-span-2 laptop:col-span-3">
                <p className="font-medium">Look for an element from any page</p>
                <KeyboardShortcut keys="mod+k" />
            </div>
        </Grid>
    );
}
