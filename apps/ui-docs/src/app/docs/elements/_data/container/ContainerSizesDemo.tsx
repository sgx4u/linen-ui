import type { JSX } from "react";

import { Container, type ContainerSizeType } from "@/components/ui/container";

const SIZES: Array<{ size: ContainerSizeType; width: string }> = [
    { size: "mobile", width: "36rem" },
    { size: "tablet", width: "48rem" },
    { size: "laptop", width: "64rem" },
    { size: "desktop", width: "80rem" },
    { size: "wide", width: "90rem" },
];

export function ContainerSizesDemo(): JSX.Element {
    return (
        // Drawn smaller, so the widest one fits here too.
        <div className="flex w-full [zoom:0.22] flex-col gap-5 mobile:[zoom:0.4]">
            {SIZES.map(({ size, width }) => (
                <Container
                    key={size}
                    size={size}
                    className="flex items-center justify-between rounded-2xl bg-muted-accent px-8 py-6 text-6xl mobile:text-4xl"
                >
                    <span className="font-medium">{size}</span>
                    <span className="font-mono text-muted-foreground">
                        {width}
                    </span>
                </Container>
            ))}
        </div>
    );
}
