import type { JSX } from "react";
import {
    ArrowRightIcon,
    HeartIcon,
    PlusIcon,
    RocketIcon,
    SparklesIcon,
    TrashIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import { Cursor, FLOAT_SHADOW, Panel, Plane, Scene } from "../frame";

export default function ButtonScene(): JSX.Element {
    return (
        <Scene tone={10} toneEnd={8} pattern="rings">
            {/* Near the eye, so out of focus. */}
            <Plane x={130} y={110} scale={3.4} rotate={-14} blur={7}>
                <Button variant="success">Publish</Button>
            </Plane>
            <Plane x={1095} y={130} scale={3.2} rotate={12} blur={6}>
                <Button variant="warn">Retry</Button>
            </Plane>
            <Plane x={600} y={270} scale={4.6}>
                <Button size="lg" className={FLOAT_SHADOW}>
                    <RocketIcon /> Get started <ArrowRightIcon />
                </Button>
            </Plane>
            <Plane x={600} y={530} scale={1.95}>
                <Panel className="flex items-center gap-2 p-3">
                    <Button variant="secondary">
                        <SparklesIcon /> Generate
                    </Button>
                    <Button variant="outline">Preview</Button>
                    <Button variant="success-light">Approve</Button>
                    <Button variant="danger" size="icon" aria-label="Delete">
                        <TrashIcon />
                    </Button>
                    <Button variant="outline" size="icon" aria-label="Like">
                        <HeartIcon />
                    </Button>
                    <Button size="icon" aria-label="Add">
                        <PlusIcon />
                    </Button>
                </Panel>
            </Plane>
            <Cursor x={800} y={318} size={84} />
        </Scene>
    );
}
