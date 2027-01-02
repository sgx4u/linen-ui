import type { JSX } from "react";

import { VirtualizerModule } from "@/components/ui/virtualizer-module";

const lines = Array.from({ length: 500 }, (_, index) => index + 1);

export function VirtualizerModuleDemo(): JSX.Element {
    return (
        <VirtualizerModule
            aria-label="Lines of the changelog"
            height={240}
            itemSize={40}
            className="w-full max-w-sm rounded-xl border"
        >
            {lines.map((line) => (
                <p key={line} className="truncate px-3 text-sm leading-10">
                    Line {line} of the linen-ui changelog
                </p>
            ))}
        </VirtualizerModule>
    );
}
