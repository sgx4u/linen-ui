"use client";

import { type JSX, type SubmitEvent, useState } from "react";

import { Button } from "@/components/ui/button";
import {
    Field,
    FieldControl,
    FieldError,
    FieldHint,
    FieldLabel,
} from "@/components/ui/field";
import { NumberInput } from "@/components/ui/number-input";
import { Text } from "@/components/ui/text";

export function NumberInputFormDemo(): JSX.Element {
    const [seats, setSeats] = useState<number | null>(null);
    const [saved, setSaved] = useState<number | null>(null);
    const [wasSent, setWasSent] = useState(false);
    const isMissing = wasSent && seats === null;

    function save(event: SubmitEvent<HTMLFormElement>): void {
        event.preventDefault();
        setWasSent(true);
        setSaved(seats);
    }

    return (
        <form
            noValidate
            aria-label="Docs team"
            className="flex w-full max-w-xs flex-col items-start gap-3"
            onSubmit={save}
        >
            <Field required>
                <FieldLabel>Writers on the docs site</FieldLabel>
                <FieldControl>
                    <NumberInput
                        name="writers"
                        min={1}
                        max={20}
                        value={seats}
                        onValueChange={setSeats}
                    />
                </FieldControl>
                <FieldHint>From 1 to 20.</FieldHint>
                {isMissing && <FieldError>Enter a number.</FieldError>}
            </Field>
            <Button type="submit">Save</Button>
            <Text role="status" variant="small" color="muted">
                {saved !== null ? `Saved: ${saved}` : ""}
            </Text>
        </form>
    );
}
