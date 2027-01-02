import type { JSX } from "react";
import { CheckIcon } from "lucide-react";

import { List, ListItem } from "@/components/ui/list";

import { Panel, Plane, Scene } from "../frame";

const CHECKS = [
    "Every link works",
    "Dark theme checked",
    "Pictures described",
    "Keyboard tested",
];

export default function ListScene(): JSX.Element {
    return (
        <Scene tone={4} toneEnd={6} pattern="lines">
            <Plane x={345} y={300} width={250} scale={2} rotate={-5}>
                <Panel className="space-y-3 p-6">
                    <p className="text-lg font-semibold">How to start</p>
                    <List as="ol" className="space-y-3 ps-6 text-lg">
                        <ListItem>Set up the project</ListItem>
                        <ListItem>Add a component</ListItem>
                        <ListItem>Pick your colors</ListItem>
                        <ListItem>Publish the page</ListItem>
                    </List>
                </Panel>
            </Plane>
            <Plane x={855} y={390} width={260} scale={2} rotate={4}>
                <Panel className="space-y-3 p-6">
                    <p className="text-lg font-semibold">Before release</p>
                    <List role="list" className="list-none space-y-3 ps-0">
                        {CHECKS.map((check) => (
                            <ListItem
                                key={check}
                                className="flex items-center gap-3"
                            >
                                <CheckIcon className="size-5 shrink-0 text-success-dark" />
                                {check}
                            </ListItem>
                        ))}
                    </List>
                </Panel>
            </Plane>
        </Scene>
    );
}
