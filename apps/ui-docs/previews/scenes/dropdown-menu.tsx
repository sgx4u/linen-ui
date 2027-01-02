import type { JSX } from "react";
import {
    CopyIcon,
    EllipsisIcon,
    LinkIcon,
    PencilIcon,
    Share2Icon,
    Trash2Icon,
} from "lucide-react";

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuSub,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { KeyboardShortcut } from "@/components/ui/keyboard-shortcut";

import { Cursor, Live, Plane, Scene } from "../frame";

function Menu(): JSX.Element {
    return (
        <div className="p-6">
            <DropdownMenu>
                <DropdownMenuTrigger variant="outline">
                    <EllipsisIcon />
                    Page actions
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-56">
                    <DropdownMenuLabel>Button docs</DropdownMenuLabel>
                    <DropdownMenuItem hint={<KeyboardShortcut keys="e" />}>
                        <PencilIcon className="size-4" />
                        Edit page
                    </DropdownMenuItem>
                    <DropdownMenuItem hint={<KeyboardShortcut keys="d" />}>
                        <CopyIcon className="size-4" />
                        Duplicate
                    </DropdownMenuItem>
                    <DropdownMenuSub
                        label={
                            <>
                                <Share2Icon className="size-4" />
                                Share
                            </>
                        }
                    >
                        <DropdownMenuItem>
                            <LinkIcon className="size-4" />
                            Copy link
                        </DropdownMenuItem>
                        <DropdownMenuItem>Send to the team</DropdownMenuItem>
                    </DropdownMenuSub>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem tone="danger">
                        <Trash2Icon className="size-4" />
                        Delete
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    );
}

export const live = { menu: Menu };

export const actions = [
    { type: "click", target: "button", live: "menu" },
    { type: "hover", target: "[role=menuitem] >> nth=2", live: "menu" },
    { type: "wait", value: "600" },
] as const;

export default function DropdownMenuScene(): JSX.Element {
    return (
        <Scene tone={7} toneEnd={10} pattern="dots">
            <Plane x={653} y={420} scale={2.4} rotate={-3}>
                <Live name="menu" width={480} height={360} />
            </Plane>
            <Cursor x={455} y={420} />
        </Scene>
    );
}
