import type { JSX } from "react";

import { AccordionModule } from "@/components/ui/accordion-module";
import { Badge } from "@/components/ui/badge";

import { Cursor, Panel, Plane, Scene } from "../frame";

const ITEMS = [
    { value: "install", title: "How do I add a component?", content: "" },
    {
        value: "themes",
        title: "Can I change the theme?",
        content: (
            <>
                <p className="text-muted-foreground">
                    Yes. Every color is a variable in globals.css, for light and
                    dark.
                </p>
                <div className="mbs-3 flex gap-2">
                    <Badge variant="secondary-light">Colors</Badge>
                    <Badge variant="success-light">Corners</Badge>
                    <Badge variant="warn-light">Dark mode</Badge>
                </div>
            </>
        ),
    },
    { value: "edit", title: "Are the files mine to edit?", content: "" },
    { value: "keys", title: "Does it work with a keyboard?", content: "" },
];

export default function AccordionScene(): JSX.Element {
    return (
        <Scene tone={2} toneEnd={8} pattern="rings">
            <Plane x={600} y={338} width={430} scale={2} rotate={-4}>
                <Panel className="px-6 py-3">
                    <AccordionModule defaultValue={["themes"]} items={ITEMS} />
                </Panel>
            </Plane>
            <Cursor x={820} y={484} />
        </Scene>
    );
}
