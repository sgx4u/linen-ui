"use client";

import { type JSX, useState } from "react";
import { PaletteIcon } from "lucide-react";

import { AlertModule } from "@/components/ui/alert-module";
import { Button } from "@/components/ui/button";

export function AlertModuleDemo(): JSX.Element {
    const [open, setOpen] = useState(true);

    return (
        <div className="flex min-h-36 w-full max-w-lg flex-col items-center justify-center">
            <AlertModule
                open={open}
                onOpenChange={setOpen}
                variant="bar"
                status="warn"
                role="note"
                icon={<PaletteIcon />}
                title="The theme has changes you did not save"
                description="Your new colors are lost when you leave this page."
                actions={
                    <>
                        <Button size="sm" onClick={() => setOpen(false)}>
                            Save the theme
                        </Button>
                        <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setOpen(false)}
                        >
                            Leave it
                        </Button>
                    </>
                }
                closable
            />
            {!open && (
                <Button variant="outline" onClick={() => setOpen(true)}>
                    Show the alert again
                </Button>
            )}
        </div>
    );
}
