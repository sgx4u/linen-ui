"use client";

import { type JSX, useState } from "react";
import { CheckIcon, ChevronDownIcon, CopyIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group";

const RUNNERS = ["pnpm dlx", "npx", "yarn dlx", "bunx"];

export function InputGroupMenuDemo(): JSX.Element {
    const [runner, setRunner] = useState("pnpm dlx");
    const [element, setElement] = useState("button");
    const [copied, setCopied] = useState("");
    const command = `${runner} linen-ui@latest add ${element.trim()}`;
    const isCopied = copied === command;

    return (
        <div className="w-full max-w-md space-y-3">
            <InputGroup>
                <InputGroupAddon className="ps-1.5">
                    <DropdownMenu>
                        <DropdownMenuTrigger variant="ghost" size="xs">
                            {runner}
                            <ChevronDownIcon aria-hidden="true" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                            {RUNNERS.map((name) => (
                                <DropdownMenuItem
                                    key={name}
                                    onSelect={() => setRunner(name)}
                                >
                                    {name}
                                </DropdownMenuItem>
                            ))}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </InputGroupAddon>
                <InputGroupInput
                    name="input-group-element"
                    aria-label="Element to add"
                    placeholder="Name of an element"
                    value={element}
                    className="ps-2"
                    onChange={(event) => setElement(event.target.value)}
                />
                <InputGroupAddon place="end">
                    <Button
                        variant="ghost"
                        size="icon-xs"
                        focusableWhenDisabled
                        disabled={element.trim() === ""}
                        aria-label={isCopied ? "Copied" : "Copy the command"}
                        onClick={async () => {
                            await navigator.clipboard.writeText(command);
                            setCopied(command);
                        }}
                    >
                        {isCopied ? (
                            <CheckIcon
                                className="size-4 text-success-dark"
                                aria-hidden="true"
                            />
                        ) : (
                            <CopyIcon className="size-4" aria-hidden="true" />
                        )}
                    </Button>
                </InputGroupAddon>
            </InputGroup>
            <p className="font-mono text-sm wrap-anywhere text-muted-foreground">
                {command}
            </p>
        </div>
    );
}
