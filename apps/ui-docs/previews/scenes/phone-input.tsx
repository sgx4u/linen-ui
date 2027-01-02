import type { JSX } from "react";

import { PhoneInput } from "@/components/ui/phone-input";

import { Cursor, Live, Panel, Plane, Scene } from "../frame";

function Field(): JSX.Element {
    return (
        <div className="p-4">
            <PhoneInput
                label="Reviewer phone"
                defaultValue="+12015550123"
                preferredCountries={["US", "GB", "IN"]}
                className="w-80"
            />
        </div>
    );
}

export const live = { field: Field };

export const actions = [
    { type: "click", target: "button", live: "field" },
    { type: "hover", target: "[role=option] >> nth=1", live: "field" },
] as const;

export default function PhoneInputScene(): JSX.Element {
    return (
        <Scene tone={4} toneEnd={10} pattern="grid">
            <Plane x={600} y={420} scale={2.1}>
                <Live name="field" width={360} height={380} />
            </Plane>
            <Cursor x={575} y={424} />
        </Scene>
    );
}
