import type { JSX } from "react";

import { Indicators } from "@/components/ui/indicators";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export function LabelDefaultDemo(): JSX.Element {
    return (
        <div className="w-full max-w-sm space-y-4">
            <div className="grid gap-1.5">
                <Label htmlFor="label-project">
                    Project name <Indicators />
                </Label>
                <Input
                    id="label-project"
                    placeholder="Press the label to write here"
                    required
                />
            </div>
            <div className="grid gap-1.5">
                <Label
                    htmlFor="label-folder"
                    className="flex items-center justify-between"
                >
                    Components folder
                    <span className="font-normal text-muted-foreground">
                        Optional
                    </span>
                </Label>
                <Input id="label-folder" placeholder="src/components/ui" />
            </div>
            <div className="flex items-center justify-between">
                <Label htmlFor="label-dark">Start with the dark theme</Label>
                <Switch id="label-dark" defaultChecked />
            </div>
        </div>
    );
}
