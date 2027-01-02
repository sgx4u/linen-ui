"use client";

import { type JSX, useState } from "react";

import { cn } from "linen-ui";

import { Button } from "@/components/ui/button";
import { RadioGroup } from "@/components/ui/radio-group";

const NOTES = {
    none: "You can change it later.",
    danger: "Choose one to go on.",
    success: "Saved.",
};

export function RadioGroupFormDemo(): JSX.Element {
    const [state, setState] = useState<keyof typeof NOTES>("none");

    return (
        <form
            className="flex flex-col items-start gap-3"
            onSubmit={(event) => {
                event.preventDefault();
                const answer = new FormData(event.currentTarget).get("role");
                setState(answer === null ? "danger" : "success");
            }}
        >
            <RadioGroup
                label="What do you do?"
                name="role"
                state={state}
                aria-describedby="role-note"
                options={["Design", "Code", "Both"]}
                onValueChange={() => setState("none")}
            />
            <p
                id="role-note"
                role="status"
                className={cn(
                    "text-sm",
                    state === "danger" && "text-danger-dark",
                    state === "success" && "text-success-dark",
                )}
            >
                {NOTES[state]}
            </p>
            <Button type="submit" size="sm">
                Save
            </Button>
        </form>
    );
}
