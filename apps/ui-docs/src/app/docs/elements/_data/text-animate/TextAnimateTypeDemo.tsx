import type { JSX } from "react";

import { TextAnimate } from "@/components/ui/text-animate";

export function TextAnimateTypeDemo(): JSX.Element {
    return (
        <p
            dir="ltr"
            className="w-full max-w-lg overflow-hidden rounded-xl bg-dark p-3 font-mono text-sm whitespace-nowrap text-light"
        >
            <span aria-hidden="true" className="text-success-dark">
                ${" "}
            </span>
            <TextAnimate
                effect="type"
                speed={45}
                pause={1800}
                text={[
                    "pnpm dlx linen-ui@latest init",
                    "pnpm dlx linen-ui@latest add button",
                    "pnpm dlx linen-ui@latest update",
                ]}
            />
        </p>
    );
}
