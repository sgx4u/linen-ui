import type { JSX } from "react";

import { URLS } from "@/constants/url.constant";

import {
    Resizable,
    ResizableHandle,
    ResizablePanel,
} from "@/components/ui/resizable";

const PICTURE = `${URLS.IMAGE_URLS.NATURE}/20.webp`;

export function ResizableCompareDemo(): JSX.Element {
    return (
        // Both pictures are as wide as this box, whatever the panels are.
        <div className="@container aspect-video w-full max-w-xl">
            <Resizable size={50} className="overflow-hidden rounded-xl">
                <ResizablePanel tabIndex={undefined} className="overflow-clip">
                    <img
                        src={PICTURE}
                        alt="A pink flower without its colors"
                        className="absolute start-0 h-full w-[100cqw] max-w-none object-cover grayscale"
                    />
                </ResizablePanel>
                <ResizableHandle
                    aria-label="Compare the pictures"
                    className="z-10 bg-light"
                />
                <ResizablePanel tabIndex={undefined} className="overflow-clip">
                    <img
                        src={PICTURE}
                        alt="The same pink flower in color"
                        className="absolute end-0 h-full w-[100cqw] max-w-none object-cover"
                    />
                </ResizablePanel>
            </Resizable>
        </div>
    );
}
