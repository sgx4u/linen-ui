import { BlocksIcon, PaletteIcon } from "lucide-react";
import Link from "next/link";
import type { JSX } from "react";

import { Button } from "@/components/ui/button";
import {
    Card,
    CardDescription,
    CardFooter,
    CardTitle,
} from "@/components/ui/card";

export function CardEffectsDemo(): JSX.Element {
    return (
        <div className="grid w-full max-w-2xl grid-cols-1 gap-4 tablet:grid-cols-2">
            <Card variant="outline" effects={["spotlight"]}>
                <PaletteIcon aria-hidden="true" className="size-6" />
                <CardTitle>Spotlight</CardTitle>
                <CardDescription>
                    Move the pointer over the card. A light follows it, on the
                    border too.
                </CardDescription>
                <CardFooter className="mt-auto pt-3">
                    <Button asChild size="sm" variant="outline">
                        <Link href="/docs/styling">Style your theme</Link>
                    </Button>
                </CardFooter>
            </Card>
            <Card variant="outline" effects={["beam"]}>
                <BlocksIcon aria-hidden="true" className="size-6" />
                <CardTitle>Beam</CardTitle>
                <CardDescription>
                    A light runs around the border, for the one card that should
                    stand out.
                </CardDescription>
                <CardFooter className="mt-auto pt-3">
                    <Button asChild size="sm" variant="outline">
                        <Link href="/docs/components">See the elements</Link>
                    </Button>
                </CardFooter>
            </Card>
        </div>
    );
}
