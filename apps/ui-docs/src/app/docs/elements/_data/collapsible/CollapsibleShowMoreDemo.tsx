import type { JSX } from "react";

import { ShowMore } from "@/components/ui/show-more";

export function CollapsibleShowMoreDemo(): JSX.Element {
    return (
        <ShowMore lines={3} className="max-w-md text-sm">
            <p>
                linen-ui copies each component into your project as source
                files. You read the code, change what your app needs and keep it
                under your own review. The theme stays in one stylesheet, so a
                change to a color or a radius reaches every component. Keyboard
                use, focus and right to left come with them, and every word a
                component says by itself is a prop you can translate.
            </p>
        </ShowMore>
    );
}
