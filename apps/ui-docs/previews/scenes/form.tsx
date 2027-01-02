import type { JSX } from "react";
import { revalidateLogic } from "@tanstack/react-form";

import { useAppForm } from "@/components/ui/form";
import { Input } from "@/components/ui/input";

import { Cursor, Panel, Plane, Scene } from "../frame";

const FIELDS = [
    { name: "name", label: "Component name" },
    { name: "folder", label: "Folder" },
] as const;

export const actions = [
    { type: "click", target: "button[type=submit]" },
] as const;

export default function FormScene(): JSX.Element {
    const form = useAppForm({
        defaultValues: { name: "Date Card", folder: "components/ui" },
        validationLogic: revalidateLogic(),
    });

    return (
        <Scene tone={2} toneEnd={5} pattern="lines">
            <Plane x={600} y={350} scale={1.95} rotate={-4}>
                <Panel className="w-105 p-6">
                    <p className="mbe-4 text-lg leading-6 font-semibold">
                        Create a component
                    </p>
                    <form.AppForm>
                        <form.Form label="Create a component" className="gap-4">
                            {FIELDS.map(({ name, label }) => (
                                <form.AppField
                                    key={name}
                                    name={name}
                                    validators={{
                                        onDynamic: ({ value }) =>
                                            value.includes(" ")
                                                ? "Use small letters and dashes."
                                                : undefined,
                                    }}
                                >
                                    {(field) => (
                                        <field.FormField label={label} required>
                                            <Input
                                                name={field.name}
                                                value={field.state.value}
                                                onBlur={field.handleBlur}
                                                onChange={(event) =>
                                                    field.handleChange(
                                                        event.target.value,
                                                    )
                                                }
                                            />
                                        </field.FormField>
                                    )}
                                </form.AppField>
                            ))}
                            <form.FormSubmit>Create component</form.FormSubmit>
                        </form.Form>
                    </form.AppForm>
                </Panel>
            </Plane>
            <Cursor x={748} y={592} />
        </Scene>
    );
}
