import { CopyIcon, PencilIcon, ShareIcon, Trash2Icon } from "lucide-react";
import type { JSX } from "react";

import { AvatarModule } from "@/components/ui/avatar-module";
import { Button } from "@/components/ui/button";
import { TooltipModule } from "@/components/ui/tooltip-module";
import { IMAGES } from "@/constants/image.constant";

const ROLES = [
    { role: "Theme Designer", text: "Chooses the colors" },
    { role: "Docs Writer", text: "Writes the guides" },
    { role: "Page Builder", text: "Builds the pages" },
    { role: "Code Reviewer", text: "Reads every change" },
];

const TOOLS = [
    { name: "Edit", icon: PencilIcon, text: "Edit this page" },
    { name: "Copy", icon: CopyIcon, text: "Make a copy" },
    { name: "Share", icon: ShareIcon, text: "Share with a link" },
];

export function TooltipModuleDemo(): JSX.Element {
    return (
        <div className="mx-auto flex w-full max-w-md flex-wrap items-center justify-center gap-6 mobile:justify-between">
            <div className="flex -space-x-2">
                {ROLES.map(({ role, text }, index) => (
                    <TooltipModule
                        key={role}
                        label={
                            <>
                                <span className="block font-medium">
                                    {role}
                                </span>
                                <span className="block text-xs text-muted-foreground">
                                    {text}
                                </span>
                            </>
                        }
                    >
                        <button
                            type="button"
                            aria-label={role}
                            className="relative rounded-full ring-2 ring-background transition-transform hover:z-10 hover:-translate-y-1 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none"
                        >
                            <AvatarModule
                                name={role}
                                src={IMAGES.USER[index]}
                            />
                        </button>
                    </TooltipModule>
                ))}
            </div>
            <div className="flex gap-1">
                {TOOLS.map(({ name, icon: ToolIcon, text }) => (
                    <TooltipModule key={name} label={text} side="bottom">
                        <Button variant="ghost" size="icon" aria-label={name}>
                            <ToolIcon aria-hidden="true" />
                        </Button>
                    </TooltipModule>
                ))}
                <TooltipModule
                    label="Delete this page"
                    side="bottom"
                    variant="danger"
                >
                    <Button
                        variant="danger-ghost"
                        size="icon"
                        aria-label="Delete"
                    >
                        <Trash2Icon aria-hidden="true" />
                    </Button>
                </TooltipModule>
            </div>
        </div>
    );
}
