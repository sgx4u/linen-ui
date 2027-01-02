"use client";

import type { JSX } from "react";
import { revalidateLogic } from "@tanstack/react-form";
import { FileCodeIcon } from "lucide-react";

import { useAppForm } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { toasts } from "@/components/ui/toast";

/** Small letters and numbers, with single dashes between them. */
const namePattern = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** The names a project has already. */
const TAKEN = ["button", "card", "dialog"];

export function FormValidationDemo(): JSX.Element {
    const form = useAppForm({
        defaultValues: { name: "", folder: "components/ui" },
        // Checks on submit, then again on each change.
        validationLogic: revalidateLogic(),
        onSubmit: ({ value }) => {
            toasts.add({ title: `${value.name} created`, status: "success" });
            form.reset();
        },
    });

    return (
        <form.AppForm>
            <form.Form label="Create a component" className="max-w-md">
                <form.AppField
                    name="name"
                    validators={{
                        onDynamic: ({ value }) => {
                            if (value === "") return "Name is required.";
                            if (TAKEN.includes(value)) {
                                return `You have a ${value} already. Try my-${value}.`;
                            }

                            return namePattern.test(value)
                                ? undefined
                                : "Use small letters and dashes, as in date-card.";
                        },
                    }}
                >
                    {(field) => (
                        <field.FormField
                            label="Name"
                            hint="Try button, or Date Card, to see what is checked."
                            required
                        >
                            <Input
                                name={field.name}
                                placeholder="date-card"
                                value={field.state.value}
                                onBlur={field.handleBlur}
                                onChange={(event) =>
                                    field.handleChange(event.target.value)
                                }
                            />
                        </field.FormField>
                    )}
                </form.AppField>
                <form.AppField
                    name="folder"
                    validators={{
                        onDynamic: ({ value }) => {
                            if (value === "") return "Folder is required.";

                            return value.startsWith("components/")
                                ? undefined
                                : "Start with components/.";
                        },
                    }}
                >
                    {(field) => (
                        <field.FormField label="Folder" required>
                            <Input
                                name={field.name}
                                placeholder="components/ui"
                                value={field.state.value}
                                onBlur={field.handleBlur}
                                onChange={(event) =>
                                    field.handleChange(event.target.value)
                                }
                            />
                        </field.FormField>
                    )}
                </form.AppField>
                <form.Subscribe selector={({ values }) => values}>
                    {({ name, folder }) => (
                        <p className="flex items-center gap-1.5 rounded-xl bg-muted-accent p-3 text-sm">
                            <FileCodeIcon
                                className="size-4 shrink-0"
                                aria-hidden="true"
                            />
                            <code className="min-w-0 wrap-anywhere">
                                {folder}/{name || "date-card"}.tsx
                            </code>
                        </p>
                    )}
                </form.Subscribe>
                <form.FormSubmit className="w-fit">
                    Create component
                </form.FormSubmit>
            </form.Form>
        </form.AppForm>
    );
}
