"use client";

import { type JSX, useState } from "react";
import { cn } from "linen-ui";

import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group";

const RULES = [
    { label: "8 characters or more", test: /.{8}/ },
    { label: "A capital letter", test: /[A-Z]/ },
    { label: "A number", test: /\d/ },
];

export function IconPasswordShowHideDemo(): JSX.Element {
    const [password, setPassword] = useState("mountain7");
    const [isVisible, setIsVisible] = useState(false);

    return (
        <div className="w-full max-w-sm space-y-3">
            <div className="space-y-1.5">
                <label
                    htmlFor="icon-password"
                    className="block text-sm font-medium"
                >
                    New password
                </label>
                <InputGroup>
                    <InputGroupInput
                        id="icon-password"
                        name="icon-password"
                        type={isVisible ? "text" : "password"}
                        autoComplete="new-password"
                        aria-describedby="icon-password-rules"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                    />
                    <InputGroupAddon place="end">
                        <Button
                            variant="ghost"
                            size="icon-xs"
                            aria-label={
                                isVisible ? "Hide password" : "Show password"
                            }
                            onClick={() => setIsVisible(!isVisible)}
                        >
                            <Icon
                                name={isVisible ? "eye-off" : "eye"}
                                size="sm"
                            />
                        </Button>
                    </InputGroupAddon>
                </InputGroup>
            </div>
            <ul id="icon-password-rules" className="space-y-2 text-sm">
                {RULES.map(({ label, test }) => {
                    const isMet = test.test(password);

                    return (
                        <li key={label} className="flex items-center gap-1.5">
                            <span
                                className={cn(
                                    "flex size-5 items-center justify-center rounded-full bg-muted-accent",
                                    isMet &&
                                        "bg-success-accent text-success-dark",
                                )}
                            >
                                {isMet && (
                                    <Icon
                                        name="check"
                                        size="xs"
                                        label="Done:"
                                        strokeWidth={3}
                                    />
                                )}
                            </span>
                            <span
                                className={cn(
                                    !isMet && "text-muted-foreground",
                                )}
                            >
                                {label}
                            </span>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}
