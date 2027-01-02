"use client";

import { type JSX, type SubmitEvent, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Text } from "@/components/ui/text";

export function InputPasswordModuleDemo(): JSX.Element {
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");

    function create(event: SubmitEvent<HTMLFormElement>): void {
        event.preventDefault();
        setMessage("Your docs site account is ready.");
    }

    return (
        <form
            aria-label="Create a docs site account"
            className="flex w-full max-w-sm flex-col gap-4"
            onSubmit={create}
        >
            <Input
                label="Email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
            />
            <PasswordInput
                label="Password"
                name="password"
                required
                autoComplete="new-password"
                strength
                userInputs={[email, "docs site"]}
            />
            <Button type="submit">Create account</Button>
            <Text role="status" variant="small" color="muted">
                {message}
            </Text>
        </form>
    );
}
