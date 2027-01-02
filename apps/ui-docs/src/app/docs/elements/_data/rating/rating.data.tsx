import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Rating. */
const element: DocsElementType = {
    demo: { file: "RatingDefaultDemo.tsx" },
    examples: [
        {
            title: "With words",
            file: "RatingControlledDemo.tsx",
        },
        {
            title: "Feedback",
            file: "RatingFeedbackDemo.tsx",
        },
        {
            title: "Average",
            file: "RatingScoresDemo.tsx",
        },
        {
            title: "On a picture",
            file: "RatingPictureDemo.tsx",
        },
        {
            title: "Half precision",
            file: "RatingHalfPrecisionDemo.tsx",
        },
        {
            title: "Read-only",
            file: "RatingReadOnlyDemo.tsx",
        },
        {
            title: "Sizes",
            file: "RatingSizesDemo.tsx",
        },
        {
            title: "More or fewer stars",
            file: "RatingMaxDemo.tsx",
        },
        {
            title: "Colors",
            file: "RatingColorsDemo.tsx",
        },
        {
            title: "Disabled",
            file: "RatingDisabledDemo.tsx",
        },
    ],
    modules: [],
    api: ["Rating"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Rating element.",
        },
    ],
};

export default element;
