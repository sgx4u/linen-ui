import type { ReactElement } from "react";

import { PhoneInput } from "@/components/ui/phone-input";

/** The countries of most visitors stand on top of the list. */
export function PhoneInputPreferredDemo(): ReactElement {
    return (
        <div className="w-full max-w-xs">
            <PhoneInput
                label="Support callback number"
                defaultCountry="IN"
                preferredCountries={["IN", "AE", "SG"]}
            />
        </div>
    );
}
