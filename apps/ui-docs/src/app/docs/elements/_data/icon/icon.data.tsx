import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Icon. */
const element: DocsElementType = {
    demo: { file: "IconDefaultDemo.tsx" },
    examples: [
        {
            title: "On a picture",
            file: "IconPictureDemo.tsx",
        },
        {
            title: "In a password field",
            file: "IconPasswordShowHideDemo.tsx",
        },
        {
            title: "In links and buttons",
            file: "IconLinksDemo.tsx",
        },
        {
            title: "Sizes",
            file: "IconSizesDemo.tsx",
        },
        {
            title: "Colors",
            file: "IconColorsDemo.tsx",
        },
        {
            title: "Right to left",
            file: "IconDirectionDemo.tsx",
        },
        {
            title: "Your own shapes",
            file: "IconCustomDemo.tsx",
        },
    ],
    modules: [],
    api: ["Icon"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Icon element.",
        },
    ],
};

export default element;
