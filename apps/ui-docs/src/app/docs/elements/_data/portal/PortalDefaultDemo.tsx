"use client";

import { type JSX, useState } from "react";
import { XIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Portal } from "@/components/ui/portal";

export function PortalDefaultDemo(): JSX.Element {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            <Button onClick={() => setIsOpen(!isOpen)}>
                {isOpen ? "Hide the note" : "Show a note"}
            </Button>

            {isOpen && (
                <Portal>
                    <div className="fixed inset-x-0 bottom-6 z-50 mx-auto flex w-max max-w-[calc(100%-2rem)] items-center gap-2 rounded-full border bg-background py-1.5 ps-4 pe-1.5 text-sm shadow-lg">
                        <p role="status">Drawn at the end of the page.</p>
                        <Button
                            variant="ghost"
                            size="icon-sm"
                            className="rounded-full"
                            aria-label="Close the note"
                            onClick={() => setIsOpen(false)}
                        >
                            <XIcon aria-hidden="true" />
                        </Button>
                    </div>
                </Portal>
            )}
        </>
    );
}
