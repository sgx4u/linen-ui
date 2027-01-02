import type { JSX } from "react";

import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Checkbox } from "@/components/ui/checkbox";
import { Image } from "@/components/ui/image";

import { Cursor, nature, Panel, Plane, Scene } from "../frame";

const TASKS = [
    { name: "Choose the colors", done: true },
    { name: "Write the docs page", done: true },
    { name: "Test by keyboard", done: true },
    { name: "Publish release 1.0", done: false },
];

const PICTURES = [
    { picture: 45, checked: true },
    { picture: 148, checked: false },
];

export default function CheckboxScene(): JSX.Element {
    return (
        <Scene tone={4} toneEnd={2} pattern="grid">
            <Plane x={450} y={338} width={300} scale={2.25} rotate={-8}>
                <Panel className="space-y-4 p-6">
                    <div className="border-b pbe-3">
                        <Checkbox label="Release checklist" indeterminate />
                    </div>
                    {TASKS.map(({ name, done }) => (
                        <Checkbox
                            key={name}
                            label={name}
                            defaultChecked={done}
                        />
                    ))}
                </Panel>
            </Plane>
            {PICTURES.map(({ picture, checked }, index) => (
                <Plane
                    key={picture}
                    x={985}
                    y={190 + index * 295}
                    width={130}
                    scale={2}
                    rotate={6}
                >
                    <Panel className="relative p-2">
                        <AspectRatio ratio="square" className="rounded-lg">
                            <Image src={nature(picture)} alt="" />
                        </AspectRatio>
                        <span className="absolute end-4 top-4 flex">
                            <Checkbox
                                aria-label="Picture"
                                defaultChecked={checked}
                            />
                        </span>
                    </Panel>
                </Plane>
            ))}
            <Cursor x={230} y={562} size={60} />
        </Scene>
    );
}
