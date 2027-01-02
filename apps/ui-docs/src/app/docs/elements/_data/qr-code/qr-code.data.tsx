import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the QrCode. */
const element: DocsElementType = {
    demo: { file: "QrCodeDefaultDemo.tsx" },
    examples: [
        {
            title: "From your own text",
            file: "QrCodeLiveDemo.tsx",
        },
        {
            title: "With a picture in the middle",
            file: "QrCodeLogoDemo.tsx",
        },
        {
            title: "Shapes",
            file: "QrCodeShapesDemo.tsx",
        },
        {
            title: "Share a network",
            file: "QrCodeWifiDemo.tsx",
        },
        {
            title: "Save as a picture",
            file: "QrCodeDownloadDemo.tsx",
        },
    ],
    modules: [],
    api: ["QrCode"],
    changelog: [
        { version: "v1.2.0", description: "Added the QR Code element." },
    ],
};

export default element;
