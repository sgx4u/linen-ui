"use client";

import { useState, type ReactElement } from "react";

import {
    Field,
    FieldControl,
    FieldError,
    FieldHint,
    FieldLabel,
} from "@/components/ui/field";
import { PhoneInput } from "@/components/ui/phone-input";

/** A message under the field once the user leaves a number that is not valid. */
export function PhoneInputValidationDemo(): ReactElement {
    const [issue, setIssue] = useState<string | undefined>("empty");
    const [left, setLeft] = useState(false);
    const error = !left
        ? undefined
        : issue === "empty"
          ? "Enter a phone number."
          : issue === "tooShort"
            ? "This number is too short."
            : issue && "This number is not valid.";

    return (
        <Field className="w-full max-w-xs" required>
            <FieldLabel>Reviewer phone</FieldLabel>
            <FieldControl>
                {(control) => (
                    <PhoneInput
                        {...control}
                        onBlur={() => {
                            setLeft(true);
                        }}
                        onValueChange={(_, details) => {
                            setIssue(details.issue);
                        }}
                    />
                )}
            </FieldControl>
            <FieldHint>Used only when a review is waiting.</FieldHint>
            <FieldError>{error}</FieldError>
        </Field>
    );
}
