import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Gallery. */
const element: DocsElementType = {
    demo: { file: "GalleryDefaultDemo.tsx" },
    examples: [
        {
            title: "With captions",
            file: "GalleryCaptionsDemo.tsx",
        },
        {
            title: "By topic",
            file: "GalleryFilterDemo.tsx",
        },
        {
            title: "Masonry",
            file: "GalleryMasonryDemo.tsx",
        },
        {
            title: "Choose a cover",
            file: "GalleryCoverDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Gallery Module",
            file: "GalleryModuleDemo.tsx",
        },
        {
            title: "Lightbox Module",
            file: "GalleryLightboxDemo.tsx",
        },
    ],
    api: [
        "Gallery",
        "GalleryItem",
        "Lightbox",
        "LightboxContent",
        "LightboxHeader",
        "LightboxCounter",
        "LightboxClose",
        "LightboxFigure",
        "LightboxImage",
        "LightboxCaption",
        "LightboxControls",
        "LightboxPrevious",
        "LightboxNext",
        "LightboxThumbnails",
        "GalleryModule",
        "LightboxModule",
    ],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Gallery element.",
        },
    ],
};

export default element;
