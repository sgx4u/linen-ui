import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Image. */
const element: DocsElementType = {
    demo: { file: "ImageDefaultDemo.tsx" },
    examples: [
        {
            title: "Progressive loading",
            file: "ProgressiveImageDemo.tsx",
        },
        { title: "Fit", file: "ImageFitDemo.tsx" },
        {
            title: "Part to show",
            file: "ImagePositionDemo.tsx",
        },
        {
            title: "Shapes",
            file: "ImageShapesDemo.tsx",
        },
        {
            title: "As links with a tooltip",
            file: "ImageLinksDemo.tsx",
        },
        {
            title: "Caption on glass",
            file: "ImageGlassDemo.tsx",
        },
        {
            title: "When a picture is missing",
            file: "ImageMissingDemo.tsx",
        },
        {
            title: "Light and dark",
            file: "ImageThemeDemo.tsx",
        },
    ],
    modules: [],
    api: ["Image"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Image element.",
        },
    ],
};

export default element;
