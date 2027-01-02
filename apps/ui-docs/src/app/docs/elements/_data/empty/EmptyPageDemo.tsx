import type { JSX } from "react";
import { HouseIcon } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
    Empty,
    EmptyActions,
    EmptyDescription,
    EmptyTitle,
} from "@/components/ui/empty";
import { Image } from "@/components/ui/image";
import { URLS } from "@/constants/url.constant";

export function EmptyPageDemo(): JSX.Element {
    return (
        <div className="relative w-full overflow-hidden rounded-xl">
            <Image
                src={`${URLS.IMAGE_URLS.NATURE}/10.webp`}
                alt=""
                className="absolute inset-0 size-full object-cover"
            />
            <Empty className="relative min-h-96 justify-center bg-overlay p-6 text-light">
                <p className="text-7xl font-bold tracking-tight">404</p>
                <EmptyTitle>This page is lost in the fog</EmptyTitle>
                <EmptyDescription className="max-w-sm text-light">
                    It may have moved, or the address has a typing mistake.
                </EmptyDescription>
                <EmptyActions className="mbs-3">
                    <Button
                        asChild
                        className="bg-light text-dark hover:bg-light hover:brightness-95"
                    >
                        <Link href="/">
                            <HouseIcon aria-hidden="true" />
                            Go home
                        </Link>
                    </Button>
                    <Button
                        asChild
                        variant="ghost"
                        className="text-light hover:bg-light hover:text-dark"
                    >
                        <Link href="/docs">Read the docs</Link>
                    </Button>
                </EmptyActions>
            </Empty>
        </div>
    );
}
