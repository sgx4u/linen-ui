"use client";

import { type JSX, useEffect, useState } from "react";
import { RefreshCwIcon } from "lucide-react";

import { Backdrop } from "@/components/ui/backdrop";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader } from "@/components/ui/loader";

const COMPONENTS = [
    { name: "Accordion", file: "ui/accordion" },
    { name: "Backdrop", file: "ui/backdrop" },
    { name: "Dialog", file: "ui/dialog" },
    { name: "Tooltip", file: "ui/tooltip" },
];

export function BackdropSectionDemo(): JSX.Element {
    const [isChecking, setIsChecking] = useState(false);
    const [isChecked, setIsChecked] = useState(false);

    // Stands in for the request that looks for new versions.
    useEffect(() => {
        if (!isChecking) return undefined;
        const timer = setTimeout(() => {
            setIsChecking(false);
            setIsChecked(true);
        }, 2000);

        return () => clearTimeout(timer);
    }, [isChecking]);

    return (
        <section
            aria-label="Installed components"
            aria-busy={isChecking}
            className="relative isolate w-full max-w-md overflow-hidden rounded-xl border"
        >
            <div className="flex items-center justify-between gap-2 border-b p-3">
                <h4 className="text-sm font-semibold">Components</h4>
                <Button
                    size="sm"
                    variant="outline"
                    focusableWhenDisabled
                    disabled={isChecking}
                    onClick={() => setIsChecking(true)}
                >
                    <RefreshCwIcon aria-hidden="true" />
                    Check
                </Button>
            </div>
            <ul className="divide-y">
                {COMPONENTS.map(({ name, file }) => (
                    <li
                        key={name}
                        className="flex items-center justify-between gap-2 px-3 py-2 text-sm"
                    >
                        <span className="flex min-w-0 flex-col">
                            {name}
                            <span className="truncate text-xs text-muted-foreground">
                                {file}
                            </span>
                        </span>
                        <Badge variant={isChecked ? "success-light" : "muted"}>
                            {isChecked ? "Up to date" : "Not checked"}
                        </Badge>
                    </li>
                ))}
            </ul>

            <Backdrop
                open={isChecking}
                variant="transparent"
                className="absolute bg-glass backdrop-blur-xs"
            />
            {isChecking && (
                <div className="absolute inset-0 z-60 flex items-center justify-center">
                    <Loader label="Checking for updates" className="size-8" />
                </div>
            )}
        </section>
    );
}
