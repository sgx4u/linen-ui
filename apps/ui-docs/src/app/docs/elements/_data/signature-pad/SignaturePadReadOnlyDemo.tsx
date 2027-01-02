import type { JSX } from "react";

import { SignaturePad, SignaturePadArea } from "@/components/ui/signature-pad";

const SIGNED = "M90 125Q100 55 135 50Q170 48 140 95Q112 140 95 135Q130 115 160 125Q190 135 200 100Q205 75 190 105Q180 140 220 125Q245 112 255 95Q265 125 290 120Q315 110 320 90Q325 140 360 115Q400 85 470 100M120 162Q290 138 440 148";

export function SignaturePadReadOnlyDemo(): JSX.Element {
    return (
        <div className="mx-auto flex w-full max-w-md flex-col gap-1.5">
            <SignaturePad label="Signed by" defaultValue={SIGNED} readOnly>
                <SignaturePadArea />
            </SignaturePad>
            <p className="text-sm text-muted-foreground">
                Theme Designer approved this release.
            </p>
        </div>
    );
}
