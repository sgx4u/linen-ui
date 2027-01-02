import type { JSX } from "react";
import { BookOpenIcon } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { HoverCardModule } from "@/components/ui/hover-card-module";
import { Image } from "@/components/ui/image";
import { URLS } from "@/constants/url.constant";

export function HoverCardModuleDemo(): JSX.Element {
    return (
        <div className="flex flex-wrap items-center justify-center gap-2">
            <HoverCardModule
                trigger={
                    <Button asChild variant="outline">
                        <Link href="/docs/installation">
                            <BookOpenIcon aria-hidden="true" />
                            Installation
                        </Link>
                    </Button>
                }
                contentProps={{ className: "w-72 p-2" }}
            >
                <Image
                    src={`${URLS.IMAGE_URLS.NATURE}/4.webp`}
                    alt=""
                    className="h-28 w-full rounded-md object-cover"
                />
                <p className="p-2 text-sm">
                    Set up a new project, or add the library to one you have.
                </p>
            </HoverCardModule>
            <HoverCardModule
                label="See the roadmap"
                href="/docs/roadmap"
                contentProps={{ className: "w-64 text-sm" }}
            >
                What we work on now, and what comes after it.
            </HoverCardModule>
        </div>
    );
}
