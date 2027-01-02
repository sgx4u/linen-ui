"use client";

import { type JSX, useState } from "react";
import { TerminalIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { Input } from "@/components/ui/input";

export function FormPlainDemo(): JSX.Element {
    const [component, setComponent] = useState("button");

    return (
        <div className="flex w-full max-w-md flex-col gap-3">
            <Form
                label="Add a component"
                className="flex-row items-end gap-2"
                onSubmit={(event) => {
                    const data = new FormData(event.currentTarget);
                    setComponent(String(data.get("component")));
                }}
            >
                <div className="flex-1">
                    <Input
                        label="Component"
                        name="component"
                        placeholder="card"
                        required
                    />
                </div>
                <Button type="submit">Make command</Button>
            </Form>
            <p
                role="status"
                className="flex items-center gap-1.5 rounded-xl bg-muted-accent p-3 text-sm"
            >
                <TerminalIcon className="size-4 shrink-0" aria-hidden="true" />
                <code className="min-w-0 wrap-anywhere">
                    pnpm dlx linen-ui@latest add {component}
                </code>
            </p>
        </div>
    );
}
