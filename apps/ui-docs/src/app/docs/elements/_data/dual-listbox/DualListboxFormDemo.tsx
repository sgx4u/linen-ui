"use client";

import { type JSX, useState } from "react";

import { Button } from "@/components/ui/button";
import { DualListboxModule } from "@/components/ui/dual-listbox-module";

export function DualListboxFormDemo(): JSX.Element {
    const [sent, setSent] = useState("");

    return (
        <form
            className="flex w-full max-w-2xl flex-col gap-4"
            onSubmit={(event) => {
                event.preventDefault();
                const data = new FormData(event.currentTarget);
                setSent(data.getAll("component").join(", "));
            }}
        >
            <DualListboxModule
                required
                label="Components to add"
                name="component"
                titles={["Library", "Your app"]}
                options={["Button", "Card", "Dialog", "Input", "Select"]}
            />
            <Button type="submit" className="self-start">
                Add to the app
            </Button>
            <p role="status" className="text-sm text-muted-foreground">
                {sent && `Sent: ${sent}`}
            </p>
        </form>
    );
}
