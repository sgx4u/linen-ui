import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Stepper. */
const element: DocsElementType = {
    demo: { file: "StepperDefaultDemo.tsx" },
    examples: [
        {
            title: "Interactive",
            file: "StepperInteractiveDemo.tsx",
        },
        {
            title: "Vertical",
            file: "StepperOrientationDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Stepper Module",
            file: "StepperModuleDemo.tsx",
        },
    ],
    api: [
        "Stepper",
        "Step",
        "StepRail",
        "StepIndicator",
        "StepTrigger",
        "StepSeparator",
        "StepContent",
        "StepTitle",
        "StepDescription",
        "StepperModule",
        "StepModule",
    ],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Stepper element.",
        },
    ],
};

export default element;
