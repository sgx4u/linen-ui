import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Input OTP. */
const element: DocsElementType = {
    demo: {
        file: "InputOTPDefaultDemo.tsx",
    },
    examples: [
        {
            title: "States",
            file: "InputOTPStatesDemo.tsx",
        },
        {
            title: "Letters and numbers",
            file: "InputOTPCompleteDemo.tsx",
        },
        {
            title: "Choose a PIN",
            file: "InputOTPPinDemo.tsx",
        },
        {
            title: "Sizes",
            file: "InputOTPSizesDemo.tsx",
        },
    ],
    modules: [],
    api: ["InputOtp"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Input OTP element.",
        },
    ],
};

export default element;
