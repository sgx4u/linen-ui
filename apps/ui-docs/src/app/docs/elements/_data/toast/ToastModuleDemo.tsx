"use client";

import Link from "next/link";
import { type JSX, useState } from "react";

import { Button } from "@/components/ui/button";
import { ToastModule } from "@/components/ui/toast-module";

export function ToastModuleDemo(): JSX.Element {
    const [shown, setShown] = useState(true);

    return (
        <div className="mx-auto grid w-full max-w-sm gap-4">
            <ToastModule
                status="info"
                title="A new release is out"
                description="Read what changed before you update."
            >
                <Button asChild size="sm" variant="outline" className="mt-3">
                    <Link href="/docs/releases">See the releases</Link>
                </Button>
            </ToastModule>
            <ToastModule
                status="pending"
                title="Building the docs"
                description="The preview opens when it is ready."
            />
            {shown ? (
                <ToastModule
                    status="success"
                    title="Theme saved"
                    description="Close this message with the button."
                    onClose={() => {
                        setShown(false);
                    }}
                />
            ) : (
                <Button
                    variant="outline"
                    className="h-16.5"
                    onClick={() => {
                        setShown(true);
                    }}
                >
                    Show it again
                </Button>
            )}
        </div>
    );
}
