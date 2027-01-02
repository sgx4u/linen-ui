import type { JSX } from "react";

import { Switch } from "@/components/ui/switch";

export function SwitchStatesDemo(): JSX.Element {
    return (
        <div className="grid grid-cols-2 gap-4 mobile:flex">
            <Switch
                name="default-state"
                label="No state"
                defaultChecked
                state="none"
            />
            <Switch
                name="success-state"
                label="Success"
                defaultChecked
                state="success"
            />
            <Switch
                name="warn-state"
                label="Warning"
                defaultChecked
                state="warn"
            />
            <Switch
                name="danger-state"
                label="Danger"
                defaultChecked
                state="danger"
            />
        </div>
    );
}
