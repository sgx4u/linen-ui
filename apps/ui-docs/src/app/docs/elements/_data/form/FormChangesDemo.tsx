"use client";

import type { JSX } from "react";
import { revalidateLogic } from "@tanstack/react-form";

import { Button } from "@/components/ui/button";
import { useAppForm } from "@/components/ui/form";
import { Image } from "@/components/ui/image";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { toasts } from "@/components/ui/toast";
import { URLS } from "@/constants/url.constant";

export function FormChangesDemo(): JSX.Element {
    const form = useAppForm({
        defaultValues: { title: "Rain on leaves", isPublic: true },
        // Checks on submit, then again on each change.
        validationLogic: revalidateLogic(),
        onSubmit: ({ value }) => {
            toasts.add({ title: "Changes saved", status: "success" });
            // What is saved now is what a reset goes back to.
            form.reset(value);
        },
    });

    return (
        <form.AppForm>
            <form.Form
                label="Edit the page"
                className="max-w-md gap-0 overflow-hidden rounded-xl border"
            >
                <Image
                    src={`${URLS.IMAGE_URLS.NATURE}/126.webp`}
                    alt="Dark green plant with drops"
                    className="h-40 w-full object-cover"
                />
                <div className="flex flex-col gap-4 p-6">
                    <form.AppField
                        name="title"
                        validators={{
                            onDynamic: ({ value }) =>
                                value.trim() === ""
                                    ? "A page needs a title."
                                    : undefined,
                        }}
                    >
                        {(field) => (
                            <field.FormField label="Page title" required>
                                <Input
                                    name={field.name}
                                    value={field.state.value}
                                    onBlur={field.handleBlur}
                                    onChange={(event) =>
                                        field.handleChange(event.target.value)
                                    }
                                />
                            </field.FormField>
                        )}
                    </form.AppField>
                    <form.AppField name="isPublic">
                        {(field) => (
                            <Switch
                                label="Everyone can see this page"
                                name={field.name}
                                checked={field.state.value}
                                onCheckedChange={field.handleChange}
                                onBlur={field.handleBlur}
                            />
                        )}
                    </form.AppField>
                </div>
                <form.Subscribe
                    selector={({ isDefaultValue }) => !isDefaultValue}
                >
                    {(isChanged) => (
                        <div className="flex items-center gap-2 bg-muted-accent px-6 py-3">
                            <p
                                role="status"
                                className="flex-1 text-sm text-muted-foreground"
                            >
                                {isChanged
                                    ? "You have unsaved changes"
                                    : "Everything is saved"}
                            </p>
                            <Button
                                size="sm"
                                variant="ghost"
                                disabled={!isChanged}
                                focusableWhenDisabled
                                onClick={() => form.reset()}
                            >
                                Undo
                            </Button>
                            <form.FormSubmit
                                size="sm"
                                disabled={!isChanged}
                                focusableWhenDisabled
                            >
                                Save
                            </form.FormSubmit>
                        </div>
                    )}
                </form.Subscribe>
            </form.Form>
        </form.AppForm>
    );
}
