"use client";

import type { ReactElement } from "react";

import { TagsInput } from "@/components/ui/tags-input";

/** Gives the error of an address that is not one. */
function checkEmail(address: string): string | undefined {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)
        ? undefined
        : `${address} is not an email address`;
}

/** Addresses that are checked before they become tags. */
export function TagsInputEmailsDemo(): ReactElement {
    return (
        <div className="w-full max-w-sm">
            <TagsInput
                label="Invite reviewers"
                inputMode="email"
                placeholder="reviewer@example.com"
                delimiters={["Enter", ",", " "]}
                validate={checkEmail}
                defaultValue={["writer@example.com"]}
                addOnBlur
            />
        </div>
    );
}
