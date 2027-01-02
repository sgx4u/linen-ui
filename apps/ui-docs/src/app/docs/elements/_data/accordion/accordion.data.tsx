import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Accordion. */
const element: DocsElementType = {
    demo: {
        file: "AccordionDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Single",
            description: "Opening one item closes the other.",
            file: "AccordionSingleDemo.tsx",
        },
        {
            title: "Multiple",
            description: "Several items can be open at the same time.",
            file: "AccordionMultipleDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Accordion Module",
            file: "AccordionModuleDemo.tsx",
        },
    ],
    api: [
        "Accordion",
        "AccordionItem",
        "AccordionTrigger",
        "AccordionContent",
        "AccordionModule",
        "AccordionItemModule",
    ],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Accordion element.",
        },
    ],
};

export default element;
