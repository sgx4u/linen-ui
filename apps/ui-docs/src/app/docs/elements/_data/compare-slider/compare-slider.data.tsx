import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the CompareSlider. */
const element: DocsElementType = {
    demo: {
        file: "CompareSliderDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Light and dark",
            file: "CompareSliderThemeDemo.tsx",
        },
        {
            title: "Vertical",
            file: "CompareSliderVerticalDemo.tsx",
        },
        {
            title: "Controlled",
            file: "CompareSliderControlledDemo.tsx",
        },
        {
            title: "In a form",
            file: "CompareSliderFormDemo.tsx",
        },
        {
            title: "Right to left",
            file: "CompareSliderRtlDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Compare Slider Module",
            file: "CompareSliderModuleDemo.tsx",
        },
    ],
    api: ["CompareSlider", "CompareSliderModule"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Compare Slider element.",
        },
    ],
};

export default element;
