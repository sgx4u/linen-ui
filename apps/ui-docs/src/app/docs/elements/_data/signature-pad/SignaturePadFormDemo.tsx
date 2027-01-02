"use client";

import { type JSX, useState } from "react";

import { Button } from "@/components/ui/button";
import {
    Field,
    FieldControl,
    FieldError,
    FieldHint,
    FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
    SignaturePad,
    SignaturePadArea,
    SignaturePadClear,
} from "@/components/ui/signature-pad";

export function SignaturePadFormDemo(): JSX.Element {
    const [error, setError] = useState(false);
    const [sent, setSent] = useState(false);

    return (
        <form
            noValidate
            className="mx-auto flex w-full max-w-md flex-col items-start gap-4"
            onSubmit={(event) => {
                event.preventDefault();
                const data = new FormData(event.currentTarget);
                const signed = Boolean(
                    data.get("signature") || data.get("typedName"),
                );
                setError(!signed);
                setSent(signed);
            }}
        >
            <Field required>
                <FieldLabel>Signature</FieldLabel>
                <FieldControl>
                    <SignaturePad
                        label="Signature"
                        labelHidden
                        name="signature"
                        onValueChange={() => {
                            setError(false);
                            setSent(false);
                        }}
                    >
                        <SignaturePadArea />
                        <SignaturePadClear className="self-start" />
                    </SignaturePad>
                </FieldControl>
                <FieldError>
                    {error && "Sign above, or type your name below."}
                </FieldError>
            </Field>
            <Field>
                <FieldLabel>Or type your name</FieldLabel>
                <FieldControl>
                    <Input name="typedName" autoComplete="name" />
                </FieldControl>
                <FieldHint>For anyone who cannot draw.</FieldHint>
            </Field>
            <Button type="submit">Send approval</Button>
            <p role="status" className="text-sm text-success-dark">
                {sent && "Your approval is ready to send."}
            </p>
        </form>
    );
}
