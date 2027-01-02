"use client";

import { type JSX, useEffect, useRef, useState } from "react";
import { MoveHorizontalIcon } from "lucide-react";

import { URLS } from "@/constants/url.constant";

import { Container } from "@/components/ui/container";
import { Image } from "@/components/ui/image";
import {
    Resizable,
    ResizableHandle,
    ResizablePanel,
} from "@/components/ui/resizable";

export function ContainerDefaultDemo(): JSX.Element {
    const container = useRef<HTMLDivElement>(null);
    const [width, setWidth] = useState(1024);

    useEffect(() => {
        const node = container.current;
        if (!node) return;

        const observer = new ResizeObserver(() => setWidth(node.offsetWidth));
        observer.observe(node);

        return () => observer.disconnect();
    }, []);

    return (
        <Resizable
            size={88}
            min={30}
            max={97}
            className="h-52 w-full overflow-hidden rounded-xl border bg-muted-accent mobile:h-88"
        >
            <ResizablePanel className="relative overflow-hidden">
                <Image
                    src={`${URLS.IMAGE_URLS.NATURE}/134.webp`}
                    alt="Soft waves at sunset"
                    className="absolute inset-0 size-full object-cover"
                    loading="eager"
                />
                {/* A wide screen, drawn smaller to fit in the example. */}
                <div className="relative h-full [zoom:0.22] mobile:[zoom:0.4]">
                    <Container
                        ref={container}
                        size="laptop"
                        className="flex h-full flex-col items-center justify-center gap-8 bg-background px-12 text-center"
                    >
                        <p className="text-7xl font-semibold text-balance max-mobile:text-8xl">
                            Always in the middle
                        </p>
                        <p className="max-w-3xl text-4xl/snug text-balance text-muted-foreground max-mobile:max-w-none max-mobile:text-6xl/snug">
                            Drag the edge of the screen. The page grows with it,
                            then stops at 1024 pixels.
                        </p>
                        <p className="mt-6 flex items-center gap-4 rounded-full bg-primary px-8 py-4 font-mono text-4xl text-primary-foreground tabular-nums max-mobile:text-6xl">
                            <MoveHorizontalIcon
                                aria-hidden="true"
                                className="size-10 max-mobile:size-14"
                            />
                            {width}px
                        </p>
                    </Container>
                </div>
            </ResizablePanel>
            <ResizableHandle aria-label="Width of the screen" />
            <ResizablePanel />
        </Resizable>
    );
}
