import type { JSX } from "react";

import { Switch } from "@/components/ui/switch";

export function SwitchVariantsDemo(): JSX.Element {
    return (
        <div className="flex flex-wrap items-center gap-4">
            <Switch label="Plain" defaultChecked />
            <Switch label="Squash" variant="squash" defaultChecked />
        </div>
    );
}
