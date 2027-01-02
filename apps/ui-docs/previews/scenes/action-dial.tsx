import type { JSX } from "react";
import { CopyIcon, HeartIcon, PrinterIcon, ShareIcon } from "lucide-react";

import {
    ActionDial,
    ActionDialContent,
    ActionDialItem,
    ActionDialTrigger,
} from "@/components/ui/action-dial";

import { FLOAT_SHADOW, Live, nature, Plane, Scene } from "../frame";

const ACTIONS = [
    { label: "Copy link", icon: CopyIcon },
    { label: "Favorite", icon: HeartIcon },
    { label: "Print page", icon: PrinterIcon },
    { label: "Share page", icon: ShareIcon },
];

function Dial(): JSX.Element {
    return (
        <div className="relative h-screen">
            <img src={nature(130)} alt="" className="size-full object-cover" />
            <ActionDial defaultOpen offset={20}>
                <ActionDialTrigger aria-label="Page actions" />
                <ActionDialContent aria-label="Page actions">
                    {ACTIONS.map(({ label, icon: Icon }) => (
                        <ActionDialItem key={label} label={label}>
                            <Icon className="size-4" aria-hidden="true" />
                        </ActionDialItem>
                    ))}
                </ActionDialContent>
            </ActionDial>
        </div>
    );
}

export const live = { dial: Dial };

export const actions = [
    { type: "hover", target: "[aria-label='Share page']", live: "dial" },
    { type: "wait", value: "800" },
] as const;

export default function ActionDialScene(): JSX.Element {
    return (
        <Scene tone={8} toneEnd={2} pattern="dots">
            <Plane x={600} y={338} scale={2}>
                <div
                    className={`overflow-hidden rounded-2xl border ${FLOAT_SHADOW}`}
                >
                    <Live name="dial" width={380} height={300} />
                </div>
            </Plane>
        </Scene>
    );
}
