"use client";

import { type JSX, useState } from "react";
import { cn } from "linen-ui";

import { Input } from "@/components/ui/input";

const TAKEN = ["installation", "styling", "commands"];

/** What is wrong with an address, or nothing when it can be used. */
function problemOf(address: string): string {
    if (!/^[a-z\d]+(-[a-z\d]+)*$/.test(address)) {
        return "Use small letters, numbers and single dashes.";
    }

    return TAKEN.includes(address) ? "Another page has this address." : "";
}

export function InputCheckDemo(): JSX.Element {
    const [address, setAddress] = useState("styling");
    const isEmpty = address === "";
    const problem = isEmpty ? "" : problemOf(address);

    return (
        <div className="w-full max-w-sm space-y-1.5">
            <Input
                label="Address of the page"
                name="input-address"
                value={address}
                placeholder="first-steps"
                autoCapitalize="none"
                spellCheck={false}
                state={isEmpty ? "none" : problem === "" ? "success" : "danger"}
                aria-describedby="input-address-text"
                onChange={(event) => setAddress(event.target.value)}
            />
            <p
                id="input-address-text"
                role="status"
                className={cn(
                    "text-sm",
                    isEmpty
                        ? "text-muted-foreground"
                        : problem === ""
                          ? "text-success-dark"
                          : "text-danger-dark",
                )}
            >
                {isEmpty
                    ? "The last part of the link."
                    : problem === ""
                      ? `The page opens at /docs/${address}`
                      : problem}
            </p>
        </div>
    );
}
