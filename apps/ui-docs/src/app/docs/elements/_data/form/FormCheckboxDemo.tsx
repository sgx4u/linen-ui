"use client";

import type { JSX } from "react";
import { revalidateLogic } from "@tanstack/react-form";

import { Checkbox } from "@/components/ui/checkbox";
import {
    Field,
    FieldControl,
    FieldError,
    FieldHint,
    FieldLabel,
} from "@/components/ui/field";
import { useAppForm } from "@/components/ui/form";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { toasts } from "@/components/ui/toast";

const TOPICS = [
    { name: "releases", label: "Releases", hint: "Each new version" },
    { name: "guides", label: "Guides", hint: "New pages in the docs" },
] as const;

export function FormCheckboxDemo(): JSX.Element {
    const form = useAppForm({
        defaultValues: {
            releases: true,
            guides: false,
            rhythm: "month",
            terms: false,
        },
        // Checks on submit, then again on each change.
        validationLogic: revalidateLogic(),
        onSubmit: () => {
            toasts.add({ title: "Preferences saved", status: "success" });
        },
    });

    return (
        <form.AppForm>
            <form.Form label="News" className="max-w-md">
                <div
                    role="group"
                    aria-label="Topics"
                    className="grid grid-cols-1 gap-4 mobile:grid-cols-2"
                >
                    {TOPICS.map(({ name, label, hint }) => (
                        <form.AppField key={name} name={name}>
                            {(field) => (
                                <Field className="flex-row items-start gap-1.5 rounded-xl border p-3">
                                    <FieldControl>
                                        <Checkbox
                                            name={field.name}
                                            checked={field.state.value}
                                            onCheckedChange={field.handleChange}
                                            onBlur={field.handleBlur}
                                        />
                                    </FieldControl>
                                    <div className="flex flex-col">
                                        <FieldLabel>{label}</FieldLabel>
                                        <FieldHint>{hint}</FieldHint>
                                    </div>
                                </Field>
                            )}
                        </form.AppField>
                    ))}
                </div>
                <form.AppField name="rhythm">
                    {(field) => (
                        <RadioGroup
                            label="How often"
                            name={field.name}
                            orientation="horizontal"
                            value={field.state.value}
                            onValueChange={field.handleChange}
                        >
                            <RadioGroupItem value="day">
                                Every day
                            </RadioGroupItem>
                            <RadioGroupItem value="week">
                                Every week
                            </RadioGroupItem>
                            <RadioGroupItem value="month">
                                Every month
                            </RadioGroupItem>
                        </RadioGroup>
                    )}
                </form.AppField>
                <form.AppField
                    name="terms"
                    validators={{
                        onDynamic: ({ value }) =>
                            value ? undefined : "Check this box to go on.",
                    }}
                >
                    {(field) => (
                        <Field required>
                            <div className="flex items-start gap-1.5">
                                <FieldControl>
                                    <Checkbox
                                        name={field.name}
                                        checked={field.state.value}
                                        onCheckedChange={field.handleChange}
                                        onBlur={field.handleBlur}
                                    />
                                </FieldControl>
                                <FieldLabel>
                                    I want to get these emails
                                </FieldLabel>
                            </div>
                            <FieldError>
                                {field.state.meta.errors[0]}
                            </FieldError>
                        </Field>
                    )}
                </form.AppField>
                <form.FormSubmit className="w-fit">
                    Save preferences
                </form.FormSubmit>
            </form.Form>
        </form.AppForm>
    );
}
