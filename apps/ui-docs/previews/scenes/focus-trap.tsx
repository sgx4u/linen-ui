import type { JSX } from "react";
import { HeartIcon, ShareIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { FocusTrap } from "@/components/ui/focus-trap";
import { Image } from "@/components/ui/image";
import { Input } from "@/components/ui/input";
import { KeyboardShortcut } from "@/components/ui/keyboard-shortcut";

import { FLOAT_SHADOW, Live, nature, Panel, Plane, Scene } from "../frame";

function Trap(): JSX.Element {
    return (
        <div className="p-6">
            <div className="rounded-3xl border-2 border-dashed border-primary p-3">
                <FocusTrap
                    role="group"
                    aria-label="Edit the picture"
                    className={`flex flex-col gap-4 rounded-2xl border bg-card p-6 ${FLOAT_SHADOW}`}
                >
                    <p className="text-lg font-semibold">Edit the picture</p>
                    <Input label="Title" defaultValue="Calm lake" />
                    <div className="flex justify-end gap-3">
                        <Button variant="outline">Cancel</Button>
                        <Button>Save</Button>
                    </div>
                </FocusTrap>
            </div>
        </div>
    );
}

export const live = { trap: Trap };

export const actions = [
    { type: "press", target: "input", live: "trap", value: "Tab" },
    { type: "press", target: "button >> nth=0", live: "trap", value: "Tab" },
] as const;

/** A part of the page that Tab cannot reach. */
function Outside({ picture }: { picture: number }): JSX.Element {
    return (
        <Panel className="space-y-3 p-3">
            <Image
                src={nature(picture)}
                alt=""
                loading="eager"
                className="h-32 w-full rounded-xl"
            />
            <div className="flex gap-2">
                <Button size="icon" variant="outline" aria-label="Like">
                    <HeartIcon />
                </Button>
                <Button size="icon" variant="outline" aria-label="Share">
                    <ShareIcon />
                </Button>
            </div>
        </Panel>
    );
}

export default function FocusTrapScene(): JSX.Element {
    return (
        <Scene tone={10} toneEnd={2} pattern="dots">
            <Plane
                x={140}
                y={230}
                width={230}
                scale={1.5}
                blur={4}
                opacity={0.6}
            >
                <Outside picture={45} />
            </Plane>
            <Plane
                x={1080}
                y={470}
                width={230}
                scale={1.5}
                blur={4}
                opacity={0.6}
            >
                <Outside picture={20} />
            </Plane>
            <Plane x={600} y={296} scale={1.95}>
                <Live name="trap" width={360} height={290} />
            </Plane>
            <Plane x={600} y={618} scale={2.5}>
                <div className="flex items-center gap-3 text-sm font-medium">
                    <KeyboardShortcut
                        keys="tab"
                        className="rounded-md border bg-card px-2 py-1"
                    />
                    Focus stays inside
                </div>
            </Plane>
        </Scene>
    );
}
