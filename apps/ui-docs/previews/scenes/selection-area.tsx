import { type JSX, useState } from "react";
import { CheckIcon } from "lucide-react";

import {
    SelectionArea,
    SelectionAreaItem,
} from "@/components/ui/selection-area";

import { Cursor, Live, nature, Plane, Scene } from "../frame";

const PICTURES = ["29", "2", "105", "147", "119", "33", "9", "120"];

function Pictures(): JSX.Element {
    const [picked, setPicked] = useState<readonly string[]>([]);

    return (
        <div className="p-3">
            <SelectionArea
                label="Pictures for the docs"
                className="relative grid w-160 grid-cols-4 gap-4 rounded-2xl border bg-card p-6"
                picked={picked}
                onPickedChange={setPicked}
            >
                {/* Empty space where the script starts its drag. */}
                <span
                    aria-hidden="true"
                    className="absolute top-1 left-1 size-2"
                />
                {PICTURES.map((id) => (
                    <SelectionAreaItem
                        key={id}
                        id={id}
                        className="group relative overflow-hidden p-0 aria-selected:ring-4 aria-selected:ring-primary"
                    >
                        <img
                            src={nature(Number(id))}
                            alt=""
                            draggable={false}
                            className="h-32 w-full object-cover"
                        />
                        <span className="absolute inset-e-2 top-2 hidden size-6 place-items-center rounded-full bg-primary text-primary-foreground group-aria-selected:grid">
                            <CheckIcon className="size-4" />
                        </span>
                    </SelectionAreaItem>
                ))}
            </SelectionArea>
        </div>
    );
}

export const live = { pictures: Pictures };

// From the empty corner of the box, over six of the pictures.
export const actions = [
    {
        type: "drag",
        target: "[role=listbox] > span",
        live: "pictures",
        by: [620, 370],
    },
] as const;

export default function SelectionAreaScene(): JSX.Element {
    return (
        <Scene tone={3} toneEnd={1} pattern="grid">
            <Plane x={600} y={338} scale={1.6}>
                <Live name="pictures" width={664} height={344} />
            </Plane>
            <Cursor x={722} y={466} />
        </Scene>
    );
}
