import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the TextAnimate. */
const element: DocsElementType = {
    demo: {
        file: "TextAnimateDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Effects",
            file: "TextAnimateEffectsDemo.tsx",
        },
        {
            title: "Typing",
            file: "TextAnimateTypeDemo.tsx",
        },
        {
            title: "By character",
            file: "TextAnimateCharacterDemo.tsx",
        },
        {
            title: "Over a picture",
            file: "TextAnimatePictureDemo.tsx",
        },
    ],
    modules: [],
    api: ["TextAnimate"],
    changelog: [
        { version: "v1.2.0", description: "Added the Text Animate element." },
    ],
};

export default element;
