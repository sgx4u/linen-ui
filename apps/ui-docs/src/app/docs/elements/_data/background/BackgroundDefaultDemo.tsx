import type { JSX } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Background } from "@/components/ui/background";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function BackgroundDefaultDemo(): JSX.Element {
    return (
        <section className="relative w-full overflow-hidden rounded-xl border">
            <Background
                variant="static"
                className="absolute inset-0"
                colors={[
                    "bg-tone-10-light",
                    "bg-tone-2-light",
                    "bg-tone-9-light",
                    "bg-tone-7-light",
                ]}
                itemShapes={["crescent", "petal", "streak", "blob"]}
                itemPositions={[
                    "-right-[8%] -bottom-1/3 h-[120%] w-1/2",
                    "-top-1/3 -left-[8%] h-3/4 w-2/5",
                    "-top-[12%] -right-[8%] h-1/4 w-2/5",
                    "-bottom-[45%] -left-[6%] h-3/4 w-1/3",
                ]}
            />
            <div className="relative flex flex-col items-center gap-3 px-6 py-16 text-center">
                <Badge variant="outline">MIT licensed</Badge>
                <div className="flex flex-col items-center">
                    <h3 className="max-w-md text-4xl font-bold text-balance laptop:text-5xl">
                        Build pages that you own
                    </h3>
                    <p className="mt-2 max-w-sm text-pretty text-muted-foreground">
                        Copy components into your app, then change them in any
                        way that you like.
                    </p>
                </div>
                <div className="flex flex-wrap justify-center gap-2">
                    <Button asChild>
                        <Link href="/docs/installation">
                            Get started
                            <ArrowRight aria-hidden="true" />
                        </Link>
                    </Button>
                    <Button asChild variant="outline">
                        <Link href="/docs/components">Browse components</Link>
                    </Button>
                </div>
            </div>
        </section>
    );
}
