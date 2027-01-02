"use client";

import type { JSX } from "react";

import { Button } from "@/components/ui/button";
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export function CollapsibleFormDemo(): JSX.Element {
    return (
        <form
            className="flex w-full max-w-sm flex-col gap-4 rounded-xl border p-6"
            onSubmit={(event) => event.preventDefault()}
        >
            <div className="flex flex-col gap-1.5">
                <Label htmlFor="collapsible-project">Project name</Label>
                <Input id="collapsible-project" defaultValue="my-app" />
            </div>
            {/* The hidden part cuts what goes past its edge, so it gets room for the focus ring. */}
            <Collapsible className="-mx-2 w-auto">
                <CollapsibleTrigger className="w-fit px-2">
                    More options
                </CollapsibleTrigger>
                <CollapsibleContent className="flex flex-col gap-4 px-2 pt-3 pb-1">
                    <div className="flex flex-col gap-1.5">
                        <Label htmlFor="collapsible-folder">
                            Folder of the components
                        </Label>
                        <Input
                            id="collapsible-folder"
                            defaultValue="src/components/ui"
                        />
                    </div>
                    <Switch label="Dark mode" defaultChecked />
                    <Switch label="Right to left" />
                </CollapsibleContent>
            </Collapsible>
            <Button type="submit">Create project</Button>
        </form>
    );
}
