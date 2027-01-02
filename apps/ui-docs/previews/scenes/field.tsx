import type { JSX } from "react";

import {
    Field,
    FieldControl,
    FieldError,
    FieldHint,
    FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";

import { Panel, Plane, Scene } from "../frame";

export const actions = [
    { type: "click", target: "input[name=component]" },
] as const;

export default function FieldScene(): JSX.Element {
    return (
        <Scene tone={10} toneEnd={6} pattern="dots">
            <Plane x={600} y={345} width={380} scale={2} rotate={4}>
                <Panel className="grid gap-4 p-6">
                    <Field required>
                        <FieldLabel>Component name</FieldLabel>
                        <FieldControl>
                            <Input
                                name="component"
                                spellCheck={false}
                                defaultValue="Button Group"
                            />
                        </FieldControl>
                        <FieldHint>The name the add command takes.</FieldHint>
                        <FieldError>Use a dash in place of a space.</FieldError>
                    </Field>
                    <Field className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 rounded-xl bg-muted-accent p-4">
                        <FieldLabel>Show in the docs</FieldLabel>
                        <div className="row-span-2 flex">
                            <FieldControl>
                                <Switch defaultChecked />
                            </FieldControl>
                        </div>
                        <FieldHint>Adds a page with examples.</FieldHint>
                    </Field>
                </Panel>
            </Plane>
        </Scene>
    );
}
