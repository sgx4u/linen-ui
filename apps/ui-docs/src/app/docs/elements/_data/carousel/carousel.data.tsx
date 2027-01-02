import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Carousel. */
const element: DocsElementType = {
    demo: {
        file: "CarouselDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Loop & Autoplay",
            file: "CarouselAutoplayDemo.tsx",
        },
        {
            title: "Slides Per View",
            file: "CarouselSlidesPerViewDemo.tsx",
        },
        {
            title: "Slides To Scroll",
            file: "CarouselSlidesToScrollDemo.tsx",
        },
        {
            title: "Free Drag",
            file: "CarouselFreeDragDemo.tsx",
        },
        {
            title: "Align & Variable Height",
            file: "CarouselAlignDemo.tsx",
        },
        {
            title: "Variable Width",
            file: "CarouselVariableWidthDemo.tsx",
        },
        {
            title: "Thumbnails",
            file: "CarouselThumbnailsDemo.tsx",
        },
        {
            title: "Peek",
            file: "CarouselPeekDemo.tsx",
        },
        {
            title: "Scroll Effect",
            file: "CarouselScrollEffectDemo.tsx",
        },
        {
            title: "Reverse",
            file: "CarouselReverseDemo.tsx",
        },
        {
            title: "Vertical",
            file: "CarouselVerticalDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Carousel Module",
            file: "CarouselModuleDemo.tsx",
        },
    ],
    api: [
        "Carousel",
        "CarouselContent",
        "CarouselItem",
        "CarouselPrevious",
        "CarouselNext",
        "CarouselArrows",
        "CarouselDots",
        "CarouselThumbnails",
        "CarouselPlay",
        "CarouselModule",
    ],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Carousel element.",
        },
    ],
};

export default element;
