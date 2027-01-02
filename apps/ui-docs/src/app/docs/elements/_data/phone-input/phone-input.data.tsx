import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the PhoneInput. */
const element: DocsElementType = {
    demo: {
        file: "PhoneInputDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Preferred countries",
            file: "PhoneInputPreferredDemo.tsx",
        },
        {
            title: "Limited countries",
            file: "PhoneInputCountriesDemo.tsx",
        },
        {
            title: "Validation",
            file: "PhoneInputValidationDemo.tsx",
        },
        {
            title: "Start value",
            file: "PhoneInputStartDemo.tsx",
        },
        {
            title: "Sizes",
            file: "PhoneInputSizesDemo.tsx",
        },
    ],
    modules: [],
    api: ["PhoneInput"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Phone Input module.",
        },
    ],
};

export default element;
