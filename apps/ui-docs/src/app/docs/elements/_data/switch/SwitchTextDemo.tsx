import type { JSX } from "react";

import { Switch } from "@/components/ui/switch";

export function SwitchTextDemo(): JSX.Element {
    return (
        <div className="flex flex-wrap items-center justify-center gap-4">
            <Switch
                aria-label="Live preview"
                defaultChecked
                onText="On"
                offText="Off"
            />
            <Switch
                aria-label="Dark theme"
                size="lg"
                onText="Dark"
                offText="Light"
            />
            <Switch
                aria-label="Public page"
                size="lg"
                state="success"
                defaultChecked
                onText="Public"
                offText="Private"
            />
        </div>
    );
}
