"use client";

import { type JSX, useRef } from "react";
import { revalidateLogic } from "@tanstack/react-form";
import { PlusIcon, TrashIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useAppForm } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { toasts } from "@/components/ui/toast";

const MAXIMUM_LINKS = 5;

export function FormListDemo(): JSX.Element {
    const links = useRef<HTMLFormElement>(null);
    const form = useAppForm({
        defaultValues: {
            links: [
                { id: 1, title: "Docs", address: "/docs" },
                { id: 2, title: "Components", address: "/docs/components" },
            ],
        },
        // Checks on submit, then again on each change.
        validationLogic: revalidateLogic(),
        onSubmit: ({ value }) => {
            toasts.add({
                title: `Menu saved with ${value.links.length} links`,
                status: "success",
            });
        },
    });

    return (
        <form.AppForm>
            <form.Form
                ref={links}
                label="Links of your menu"
                className="max-w-xl gap-4"
            >
                <form.AppField name="links" mode="array">
                    {(list) => (
                        <>
                            {list.state.value.map(({ id }, index) => (
                                <div
                                    key={id}
                                    role="group"
                                    aria-label={`Link ${index + 1}`}
                                    className="grid grid-cols-[1fr_auto] items-start gap-4 mobile:grid-cols-[1fr_1fr_auto]"
                                >
                                    <form.AppField
                                        name={`links[${index}].title`}
                                        validators={{
                                            onDynamic: ({ value }) =>
                                                value === ""
                                                    ? "Name this link."
                                                    : undefined,
                                        }}
                                    >
                                        {(field) => (
                                            <field.FormField label="Title">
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
                                    <form.AppField
                                        name={`links[${index}].address`}
                                        validators={{
                                            onDynamic: ({ value }) =>
                                                value.startsWith("/")
                                                    ? undefined
                                                    : "Start with a slash.",
                                        }}
                                    >
                                        {(field) => (
                                            <field.FormField
                                                label="Address"
                                                className="col-start-1 mobile:col-start-auto"
                                            >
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
                                    <Button
                                        size="icon-lg"
                                        variant="ghost"
                                        aria-label={`Remove link ${index + 1}`}
                                        disabled={list.state.value.length === 1}
                                        focusableWhenDisabled
                                        data-remove="true"
                                        className="col-start-2 row-start-1 mbs-6.5 mobile:col-start-auto mobile:row-start-auto"
                                        onClick={() => {
                                            // The button goes with its link, so
                                            // focus moves to another one.
                                            const buttons =
                                                links.current?.querySelectorAll<HTMLElement>("[data-remove]");
                                            (
                                                buttons?.[index + 1] ??
                                                buttons?.[index - 1]
                                            )?.focus();
                                            void list.removeValue(index);
                                        }}
                                    >
                                        <TrashIcon
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                    </Button>
                                </div>
                            ))}
                            <div className="flex flex-wrap gap-2">
                                <Button
                                    variant="outline"
                                    disabled={
                                        list.state.value.length ===
                                        MAXIMUM_LINKS
                                    }
                                    focusableWhenDisabled
                                    onClick={() =>
                                        list.pushValue({
                                            id: Date.now(),
                                            title: "",
                                            address: "/",
                                        })
                                    }
                                >
                                    <PlusIcon aria-hidden="true" />
                                    Add a link
                                </Button>
                                <form.FormSubmit>Save menu</form.FormSubmit>
                            </div>
                        </>
                    )}
                </form.AppField>
            </form.Form>
        </form.AppForm>
    );
}
