"use client";

import { type JSX, useState } from "react";

import {
    AutoComplete,
    AutoCompleteContent,
    AutoCompleteInput,
    AutoCompleteItem,
} from "@/components/ui/auto-complete";
import { Label } from "@/components/ui/label";

const domains = ["gmail.com", "outlook.com", "icloud.com", "sgx4u.com"];

export function AutoCompleteEmailDemo(): JSX.Element {
    const [email, setEmail] = useState("");
    const [name = "", domain = ""] = email.split("@");

    const suggestions =
        name.trim() === ""
            ? []
            : domains
                  .filter((one) => one.startsWith(domain) && one !== domain)
                  .map((one) => `${name}@${one}`);

    return (
        <div className="flex w-full max-w-xs flex-col gap-1.5">
            <Label htmlFor="release-email">Email for release news</Label>
            <AutoComplete value={email} onValueChange={setEmail} filtered>
                <AutoCompleteInput
                    id="release-email"
                    inputMode="email"
                    placeholder="Start with your name"
                />
                <AutoCompleteContent aria-label="Email addresses">
                    {suggestions.map((suggestion) => (
                        <AutoCompleteItem key={suggestion} value={suggestion}>
                            {suggestion}
                        </AutoCompleteItem>
                    ))}
                </AutoCompleteContent>
            </AutoComplete>
        </div>
    );
}
