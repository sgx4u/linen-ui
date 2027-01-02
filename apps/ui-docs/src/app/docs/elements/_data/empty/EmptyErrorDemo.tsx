"use client";

import { type JSX, useState } from "react";
import { CloudOffIcon, RotateCwIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Empty,
    EmptyActions,
    EmptyDescription,
    EmptyIcon,
    EmptyTitle,
} from "@/components/ui/empty";
import { Image } from "@/components/ui/image";
import { URLS } from "@/constants/url.constant";

/** Waits a little, as a request does. */
const wait = (): Promise<void> =>
    new Promise((resolve) => {
        setTimeout(resolve, 1200);
    });

export function EmptyErrorDemo(): JSX.Element {
    const [isLoaded, setIsLoaded] = useState(false);
    const [isTrying, setIsTrying] = useState(false);

    return (
        <div className="flex aspect-4/3 w-full max-w-md items-center justify-center overflow-hidden rounded-xl border border-dashed mobile:aspect-video">
            {isLoaded ? (
                <Image
                    src={`${URLS.IMAGE_URLS.NATURE}/142.webp`}
                    alt="Bright pink flowers in the sun"
                    className="size-full object-cover"
                />
            ) : (
                <Empty className="p-4">
                    <EmptyIcon className="rounded-full bg-danger-accent p-3 text-danger-dark">
                        <CloudOffIcon />
                    </EmptyIcon>
                    <EmptyTitle>The picture did not load</EmptyTitle>
                    <EmptyDescription>
                        Check your connection and try it again.
                    </EmptyDescription>
                    <EmptyActions>
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={async () => {
                                setIsTrying(true);
                                await wait();
                                setIsLoaded(true);
                            }}
                        >
                            <RotateCwIcon
                                aria-hidden="true"
                                className={
                                    isTrying
                                        ? "animate-spin motion-reduce:animate-none"
                                        : ""
                                }
                            />
                            {isTrying ? "Trying…" : "Try again"}
                        </Button>
                    </EmptyActions>
                </Empty>
            )}
        </div>
    );
}
