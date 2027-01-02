"use client";

import { type JSX, useState } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const TAKEN_NAMES = ["button", "card", "label"];

export function LabelStatesDemo(): JSX.Element {
    const [name, setName] = useState("Price Card");
    const { state, message } = checkName(name);

    return (
        <div className="grid w-full max-w-sm gap-1.5">
            <Label
                htmlFor="label-component"
                color={state === "none" ? "default" : state}
            >
                Component name
            </Label>
            <Input
                id="label-component"
                aria-describedby="label-component-message"
                state={state}
                spellCheck={false}
                value={name}
                onChange={(event) => setName(event.target.value)}
            />
            <p
                id="label-component-message"
                role="status"
                className="text-sm text-muted-foreground"
            >
                {message}
            </p>
        </div>
    );
}

/** Says how good a name for a component is. */
function checkName(name: string): {
    state: "none" | "success" | "warn" | "danger";
    message: string;
} {
    if (name === "") {
        return { state: "none", message: "Such as price-card." };
    }
    if (!/^[a-z]+(-[a-z]+)*$/.test(name)) {
        return {
            state: "danger",
            message: "Use small letters, with a dash between words.",
        };
    }
    if (TAKEN_NAMES.includes(name)) {
        return {
            state: "warn",
            message: `Your ${name} takes the place of the one from the library.`,
        };
    }

    return { state: "success", message: "This name is free." };
}
