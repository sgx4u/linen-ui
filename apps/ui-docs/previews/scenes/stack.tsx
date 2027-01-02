import type { JSX } from "react";
import { BookOpenIcon, PaletteIcon, SquarePlusIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Stack } from "@/components/ui/stack";

import { FLOAT_SHADOW, nature, Panel, Plane, Scene } from "../frame";

const ITEMS = [
    {
        title: "Set up",
        text: "Run one command",
        icon: BookOpenIcon,
        tone: "bg-tone-1-light text-tone-1-dark",
    },
    {
        title: "Add components",
        text: "Pick what you need",
        icon: SquarePlusIcon,
        tone: "bg-tone-8-light text-tone-8-dark",
    },
    {
        title: "Pick colors",
        text: "Make it yours",
        icon: PaletteIcon,
        tone: "bg-tone-4-light text-tone-4-dark",
    },
];

const PICTURES = [33, 78, 28];

/** Renders the space between two items, measured as in a design tool. */
function Gap({ isRow = false }: { isRow?: boolean }): JSX.Element {
    return (
        <span
            className={`grid shrink-0 place-items-center rounded-xs bg-secondary-light font-mono text-xxs font-semibold text-secondary-dark ${isRow ? "w-5 self-stretch" : "h-5 w-full"}`}
        >
            16
        </span>
    );
}

export default function StackScene(): JSX.Element {
    return (
        <Scene tone={2} toneEnd={10} pattern="grid">
            <Plane x={335} y={338} width={270} scale={1.95}>
                <Stack gap="none">
                    {ITEMS.map(({ title, text, icon: Icon, tone }, index) => (
                        <div key={title} className="contents">
                            {index > 0 && <Gap />}
                            <Panel className="w-full p-3">
                                <Stack direction="row" align="center">
                                    <span
                                        className={`grid size-11 place-items-center rounded-lg ${tone}`}
                                    >
                                        <Icon className="size-5" />
                                    </span>
                                    <span className="text-sm">
                                        <span className="block font-semibold">
                                            {title}
                                        </span>
                                        <span className="text-muted-foreground">
                                            {text}
                                        </span>
                                    </span>
                                </Stack>
                            </Panel>
                        </div>
                    ))}
                </Stack>
            </Plane>
            <Plane x={880} y={232} scale={1.95}>
                <Stack direction="row" gap="none" className="flex-nowrap">
                    {PICTURES.map((picture, index) => (
                        <div key={picture} className="contents">
                            {index > 0 && <Gap isRow />}
                            <img
                                src={nature(picture)}
                                alt=""
                                className={`h-36 w-19 rounded-xl object-cover ${FLOAT_SHADOW}`}
                            />
                        </div>
                    ))}
                </Stack>
            </Plane>
            <Plane x={880} y={520} scale={2.4}>
                <Stack direction="row" gap="none" className="flex-nowrap">
                    <Button variant="outline" className={FLOAT_SHADOW}>
                        Preview
                    </Button>
                    <Gap isRow />
                    <Button className={FLOAT_SHADOW}>Publish</Button>
                </Stack>
            </Plane>
        </Scene>
    );
}
