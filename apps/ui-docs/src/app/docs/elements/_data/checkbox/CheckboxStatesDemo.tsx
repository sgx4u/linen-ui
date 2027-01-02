import type { JSX } from "react";

import { Checkbox } from "@/components/ui/checkbox";

export function CheckboxStatesDemo(): JSX.Element {
    return (
        <div className="grid grid-cols-2 gap-4 mobile:flex">
            <Checkbox
                name="no-state-checkbox"
                label="No state"
                defaultChecked={true}
                state="none"
            />
            <Checkbox
                name="success-state-checkbox"
                label="Success"
                defaultChecked={true}
                state="success"
            />
            <Checkbox
                name="warn-state-checkbox"
                label="Warn"
                defaultChecked={true}
                state="warn"
            />
            <Checkbox
                name="danger-state-checkbox"
                label="Danger"
                defaultChecked={true}
                state="danger"
            />
        </div>
    );
}
