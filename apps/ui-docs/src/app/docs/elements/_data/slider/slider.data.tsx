import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Slider. */
const element: DocsElementType = {
    demo: { file: "SliderDefaultDemo.tsx" },
    examples: [
        {
            title: "Range",
            file: "SliderRangeDemo.tsx",
        },
        {
            title: "Vertical",
            file: "SliderVerticalDemo.tsx",
        },
        {
            title: "Disabled",
            file: "SliderDisabledDemo.tsx",
        },
        {
            title: "Value",
            file: "SliderValueDemo.tsx",
        },
        {
            title: "Effects",
            file: "SliderEffectsDemo.tsx",
        },
    ],
    modules: [],
    api: ["Slider"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Slider element.",
        },
    ],
};

export default element;
