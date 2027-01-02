import type { JSX } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

const rowClasses = "grid grid-cols-1 gap-1.5 py-4 first:pt-0 mobile:grid-cols-[1fr_1.5fr] mobile:gap-4";
const hintClasses = "text-sm text-muted-foreground";

export function LabelBesideDemo(): JSX.Element {
    return (
        <div className="w-full max-w-xl divide-y">
            <div className={rowClasses}>
                <div>
                    <Label htmlFor="label-title">Page title</Label>
                    <p id="label-title-hint" className={hintClasses}>
                        Shown in the browser tab.
                    </p>
                </div>
                <Input
                    id="label-title"
                    aria-describedby="label-title-hint"
                    defaultValue="Installation"
                />
            </div>
            <div className={rowClasses}>
                <div>
                    <Label htmlFor="label-summary">Summary</Label>
                    <p id="label-summary-hint" className={hintClasses}>
                        One or two short sentences.
                    </p>
                </div>
                <Textarea
                    id="label-summary"
                    aria-describedby="label-summary-hint"
                    rows={3}
                    defaultValue="Add the components to your project with one command."
                />
            </div>
            <div className="flex items-center justify-between gap-4 pt-4">
                <div>
                    <Label htmlFor="label-search">Show in search</Label>
                    <p id="label-search-hint" className={hintClasses}>
                        Readers can find the page by its title.
                    </p>
                </div>
                <Switch
                    id="label-search"
                    aria-describedby="label-search-hint"
                    defaultChecked
                />
            </div>
        </div>
    );
}
