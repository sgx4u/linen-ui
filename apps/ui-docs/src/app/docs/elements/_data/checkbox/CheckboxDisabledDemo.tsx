import type { JSX } from "react";

import { Checkbox } from "@/components/ui/checkbox";

export function CheckboxDisabledDemo(): JSX.Element {
    return (
        <div className="flex flex-wrap justify-center gap-4">
            <Checkbox label="Light mode" defaultChecked disabled />
            <Checkbox label="Dark mode" disabled />
        </div>
    );
}
