"use client";

import { type JSX, useState } from "react";
import { TerminalIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Field,
    FieldControl,
    FieldError,
    FieldHint,
    FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";

const COMPONENTS = [
    "accordion",
    "button",
    "button-group",
    "calendar",
    "card",
    "dialog",
    "field",
    "input",
    "select",
    "switch",
];

function findError(name: string): string | undefined {
    if (name === "") return "Type the name of a component.";
    if (/\s/.test(name)) return "Use a dash in place of a space.";
    if (/[A-Z]/.test(name)) return "Use small letters only.";
    if (!COMPONENTS.includes(name)) return "No component has this name.";

    return undefined;
}

export function FieldErrorDemo(): JSX.Element {
    const [name, setName] = useState("Button Group");
    const error = findError(name);
    const fixed = name.trim().toLowerCase().replaceAll(/\s+/g, "-");
    const canFix = error !== undefined && COMPONENTS.includes(fixed);

    return (
        <div className="flex w-full max-w-md flex-col gap-3">
            <Field>
                <FieldLabel>Component</FieldLabel>
                <FieldControl>
                    <Input
                        name="component"
                        spellCheck={false}
                        autoComplete="off"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                    />
                </FieldControl>
                <FieldHint>
                    The name you give to the add command, such as card.
                </FieldHint>
                <FieldError>{error}</FieldError>
            </Field>
            <div className="flex min-h-14 items-center gap-2 rounded-xl bg-muted-accent p-3 text-sm">
                {canFix ? (
                    <>
                        <p className="flex-1">
                            Did you mean <strong>{fixed}</strong>?
                        </p>
                        <Button size="sm" onClick={() => setName(fixed)}>
                            Use it
                        </Button>
                    </>
                ) : (
                    <>
                        <TerminalIcon
                            className="size-4 shrink-0"
                            aria-hidden="true"
                        />
                        <code className="min-w-0 wrap-break-word">
                            pnpm dlx linen-ui@latest add{" "}
                            {error === undefined ? name : "…"}
                        </code>
                    </>
                )}
            </div>
        </div>
    );
}
