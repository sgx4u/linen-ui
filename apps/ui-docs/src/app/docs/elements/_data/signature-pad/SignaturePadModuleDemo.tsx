import type { JSX } from "react";

import { SignaturePadModule } from "@/components/ui/signature-pad-module";

export function SignaturePadModuleDemo(): JSX.Element {
    return (
        <SignaturePadModule
            label="Sign to approve the new guides"
            name="signature"
            className="w-full max-w-md"
        />
    );
}
