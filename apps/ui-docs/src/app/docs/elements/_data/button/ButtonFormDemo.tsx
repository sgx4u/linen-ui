"use client";

import { type JSX, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ButtonFormDemo(): JSX.Element {
    const [saved, setSaved] = useState("My components");
    const [name, setName] = useState(saved);
    const [isSaving, setIsSaving] = useState(false);

    const isChanged = name.trim() !== "" && name !== saved;

    /** Stands in for the request that saves the name. */
    const save = async (): Promise<void> => {
        setIsSaving(true);
        await new Promise((resolve) => {
            setTimeout(resolve, 1500);
        });
        setSaved(name);
        setIsSaving(false);
    };

    return (
        <div className="w-full max-w-md rounded-xl border">
            <div className="flex flex-col gap-1.5 p-6">
                <Label htmlFor="button-project-name">Project name</Label>
                <Input
                    id="button-project-name"
                    value={name}
                    readOnly={isSaving}
                    onChange={(event) => setName(event.target.value)}
                />
            </div>
            <div className="flex items-center justify-end gap-2 border-t px-6 py-3">
                <Button
                    variant="ghost"
                    focusableWhenDisabled
                    disabled={name === saved || isSaving}
                    onClick={() => setName(saved)}
                >
                    Discard
                </Button>
                {/* A second press is blocked until the promise of `save` ends. */}
                <Button
                    focusableWhenDisabled
                    disabled={!isChanged}
                    onClick={save}
                >
                    {isSaving ? "Saving..." : "Save changes"}
                </Button>
            </div>
        </div>
    );
}
