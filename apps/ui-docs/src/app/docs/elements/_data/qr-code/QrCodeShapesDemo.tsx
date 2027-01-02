import type { JSX } from "react";

import { QrCode } from "@/components/ui/qr-code";

const EXAMPLES = [
    { name: "Square, sm", shape: "square", size: "sm" },
    { name: "Dots, sm", shape: "dots", size: "sm" },
    { name: "Dots, md", shape: "dots", size: "md" },
] as const;

export function QrCodeShapesDemo(): JSX.Element {
    return (
        <div className="flex flex-wrap items-end justify-center gap-4">
            {EXAMPLES.map(({ name, shape, size }) => (
                <figure key={name} className="space-y-1.5 text-center">
                    <QrCode
                        text="https://linen-ui.com"
                        label={`Opens linen-ui.com, ${name}`}
                        shape={shape}
                        size={size}
                        className="border"
                    />
                    <figcaption className="text-sm text-muted-foreground">
                        {name}
                    </figcaption>
                </figure>
            ))}
        </div>
    );
}
