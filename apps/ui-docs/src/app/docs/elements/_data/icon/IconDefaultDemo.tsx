"use client";

import { type JSX, useState } from "react";

import { Button } from "@/components/ui/button";
import { CodeBlock } from "@/components/ui/code-block";
import { Icon, type IconNameType, iconProps } from "@/components/ui/icon";

export function IconDefaultDemo(): JSX.Element {
    const [name, setName] = useState<IconNameType>("arrow-up-right");

    return (
        <div className="flex w-full max-w-2xl flex-col gap-4 tablet:flex-row">
            <div className="flex shrink-0 flex-col items-center justify-center gap-1.5 rounded-xl bg-muted-accent p-6 tablet:w-52">
                <Icon name={name} className="size-20" strokeWidth={1.5} />
                <p role="status" className="font-mono text-sm">
                    {name}
                </p>
            </div>
            <div className="min-w-0 flex-1 space-y-3">
                <div
                    role="group"
                    aria-label="Icons"
                    className="grid grid-cols-8 gap-1"
                >
                    {iconProps.name.values.map((option) => (
                        <Button
                            key={option}
                            variant="ghost"
                            aria-label={option}
                            aria-pressed={option === name}
                            className="aspect-square h-auto w-full p-0 aria-pressed:bg-primary aria-pressed:text-primary-foreground"
                            onClick={() => setName(option)}
                        >
                            <Icon name={option} />
                        </Button>
                    ))}
                </div>
                <CodeBlock
                    code={`<Icon name="${name}" />`}
                    controls="copy"
                    aria-label="How to use this icon"
                />
            </div>
        </div>
    );
}
