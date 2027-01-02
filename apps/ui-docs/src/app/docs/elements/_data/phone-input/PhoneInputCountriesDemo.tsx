import type { ReactElement } from "react";

import { PhoneInput } from "@/components/ui/phone-input";

/** Only the countries a service reaches can be chosen. */
export function PhoneInputCountriesDemo(): ReactElement {
    return (
        <div className="w-full max-w-xs">
            <PhoneInput
                label="Text message alerts"
                countries={["DE", "AT", "CH"]}
                locale="de"
                labels={{
                    country: "Land",
                    search: "Land suchen",
                    countries: "Länder",
                    empty: "Kein Land gefunden",
                }}
            />
        </div>
    );
}
