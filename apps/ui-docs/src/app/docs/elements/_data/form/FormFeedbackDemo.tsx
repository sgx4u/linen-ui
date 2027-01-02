"use client";

import type { JSX } from "react";
import { revalidateLogic } from "@tanstack/react-form";

import {
    Field,
    FieldControl,
    FieldError,
    FieldLabel,
} from "@/components/ui/field";
import { useAppForm } from "@/components/ui/form";
import { Rating } from "@/components/ui/rating";
import { Textarea } from "@/components/ui/textarea";
import { toasts } from "@/components/ui/toast";

const MAXIMUM_LENGTH = 160;

export function FormFeedbackDemo(): JSX.Element {
    const form = useAppForm({
        defaultValues: { stars: 0, message: "" },
        // Checks on submit, then again on each change.
        validationLogic: revalidateLogic(),
        onSubmit: () => {
            toasts.add({
                title: "Thank you for your words",
                status: "success",
            });
            form.reset();
        },
    });

    return (
        <form.AppForm>
            <form.Form label="Your feedback" className="max-w-md">
                <form.AppField
                    name="stars"
                    validators={{
                        onDynamic: ({ value }) =>
                            value === 0
                                ? "Choose at least one star."
                                : undefined,
                    }}
                >
                    {(field) => (
                        <field.FormField
                            label="How clear was this page?"
                            required
                        >
                            <Rating
                                label="How clear was this page?"
                                labelHidden
                                name={field.name}
                                size="lg"
                                value={field.state.value}
                                onValueChange={field.handleChange}
                            />
                        </field.FormField>
                    )}
                </form.AppField>
                <form.AppField
                    name="message"
                    validators={{
                        onDynamic: ({ value }) => {
                            if (value.trim() === "") {
                                return "Write a word or two.";
                            }

                            return value.length > MAXIMUM_LENGTH
                                ? `Use ${MAXIMUM_LENGTH} characters or fewer.`
                                : undefined;
                        },
                    }}
                >
                    {(field) => (
                        <Field required>
                            <div className="flex items-baseline justify-between gap-2">
                                <FieldLabel>
                                    What can we explain better?
                                </FieldLabel>
                                <span className="text-sm text-muted-foreground tabular-nums">
                                    {field.state.value.length}/{MAXIMUM_LENGTH}
                                </span>
                            </div>
                            <FieldControl>
                                <Textarea
                                    name={field.name}
                                    placeholder="I was looking for…"
                                    rows={4}
                                    value={field.state.value}
                                    onBlur={field.handleBlur}
                                    onChange={(event) =>
                                        field.handleChange(event.target.value)
                                    }
                                />
                            </FieldControl>
                            <FieldError>
                                {field.state.meta.errors[0]}
                            </FieldError>
                        </Field>
                    )}
                </form.AppField>
                <form.FormSubmit className="w-fit">
                    Send feedback
                </form.FormSubmit>
            </form.Form>
        </form.AppForm>
    );
}
