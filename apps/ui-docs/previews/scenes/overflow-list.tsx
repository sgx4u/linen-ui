import type { JSX } from "react";
import {
    CopyIcon,
    DownloadIcon,
    PencilIcon,
    PrinterIcon,
    Share2Icon,
    StarIcon,
    Trash2Icon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { OverflowList } from "@/components/ui/overflow-list";

import { Cursor, Live, Plane, Scene } from "../frame";

const ACTIONS = [
    { name: "Edit", icon: PencilIcon },
    { name: "Duplicate", icon: CopyIcon },
    { name: "Share", icon: Share2Icon },
    { name: "Download", icon: DownloadIcon },
    { name: "Print", icon: PrinterIcon },
    { name: "Favorite", icon: StarIcon },
    { name: "Delete", icon: Trash2Icon },
];

function Toolbar(): JSX.Element {
    return (
        <div className="p-4">
            <div className="w-104 rounded-xl border bg-card p-2">
                <OverflowList
                    gap="xs"
                    minVisible={1}
                    items={ACTIONS}
                    getKey={({ name }) => name}
                    labels={{ panel: "More actions" }}
                    moreProps={{ variant: "secondary-light" }}
                    renderItem={({ name, icon: Icon }) => (
                        <Button variant="ghost" size="sm">
                            <Icon />
                            {name}
                        </Button>
                    )}
                    renderOverflow={(rest) => (
                        <div className="flex w-40 flex-col">
                            {rest.map(({ name, icon: Icon }) => (
                                <Button
                                    key={name}
                                    variant="ghost"
                                    size="sm"
                                    className="justify-start px-2"
                                >
                                    <Icon />
                                    {name}
                                </Button>
                            ))}
                        </div>
                    )}
                />
            </div>
        </div>
    );
}

export const live = { toolbar: Toolbar };

export const actions = [
    { type: "click", target: "button[aria-haspopup]", live: "toolbar" },
    {
        type: "hover",
        target: "button:has-text('Print'):visible",
        live: "toolbar",
    },
] as const;

export default function OverflowListScene(): JSX.Element {
    return (
        <Scene tone={8} toneEnd={2} pattern="lines">
            <Plane x={600} y={400} scale={2.3}>
                <Live name="toolbar" width={450} height={270} />
            </Plane>
            <Cursor x={620} y={362} />
        </Scene>
    );
}
