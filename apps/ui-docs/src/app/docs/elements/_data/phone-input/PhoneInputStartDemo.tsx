import type { ReactElement } from "react";

import { PhoneInput } from "@/components/ui/phone-input";

/** A start value in the form of its country, or in E.164 form. */
export function PhoneInputStartDemo(): ReactElement {
    return (
        <div className="flex w-full max-w-xs flex-col gap-4">
            <PhoneInput label="National number" defaultValue="4155550123" />
            <PhoneInput
                label="International number"
                defaultValue="+447400123456"
            />
        </div>
    );
}
