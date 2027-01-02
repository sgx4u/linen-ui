import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the SignaturePad. */
const element: DocsElementType = {
    demo: {
        file: "SignaturePadDefaultDemo.tsx",
    },
    examples: [
        {
            title: "In a form",
            file: "SignaturePadFormDemo.tsx",
        },
        {
            title: "Pen sizes and colors",
            file: "SignaturePadPenDemo.tsx",
        },
        {
            title: "Download as SVG or PNG",
            file: "SignaturePadDownloadDemo.tsx",
        },
        {
            title: "Read only",
            file: "SignaturePadReadOnlyDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Signature Pad Module",
            file: "SignaturePadModuleDemo.tsx",
        },
    ],
    api: [
        "SignaturePad",
        "SignaturePadArea",
        "SignaturePadUndo",
        "SignaturePadClear",
        "SignaturePadModule",
    ],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Signature Pad element.",
        },
    ],
};

export default element;
