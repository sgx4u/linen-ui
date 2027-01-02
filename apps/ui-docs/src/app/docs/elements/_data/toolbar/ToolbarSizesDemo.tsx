import type { JSX } from "react";
import { Copy, Scissors, ClipboardPaste, Redo2, Undo2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Toolbar, ToolbarSeparator } from "@/components/ui/toolbar";

const LOOKS = [
    { size: "sm", variant: "outline", button: "icon-xs" },
    { size: "md", variant: "filled", button: "icon-sm" },
    { size: "md", variant: "ghost", button: "icon-sm" },
] as const;

export function ToolbarSizesDemo(): JSX.Element {
    return (
        <div className="grid justify-items-center gap-4">
            {LOOKS.map(({ size, variant, button }) => (
                <Toolbar
                    key={variant}
                    label={`Edit, ${variant}`}
                    size={size}
                    variant={variant}
                >
                    {[
                        { name: "Undo", icon: Undo2 },
                        { name: "Redo", icon: Redo2 },
                    ].map(({ name, icon: Icon }) => (
                        <Button
                            key={name}
                            variant="ghost"
                            size={button}
                            aria-label={name}
                        >
                            <Icon aria-hidden="true" />
                        </Button>
                    ))}
                    <ToolbarSeparator />
                    {[
                        { name: "Cut", icon: Scissors },
                        { name: "Copy", icon: Copy },
                        { name: "Paste", icon: ClipboardPaste },
                    ].map(({ name, icon: Icon }) => (
                        <Button
                            key={name}
                            variant="ghost"
                            size={button}
                            aria-label={name}
                        >
                            <Icon aria-hidden="true" />
                        </Button>
                    ))}
                </Toolbar>
            ))}
        </div>
    );
}
