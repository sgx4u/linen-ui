"use client";

import { type JSX, useState } from "react";
import { revalidateLogic } from "@tanstack/react-form";
import { CircleCheckIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useAppForm } from "@/components/ui/form";
import { Image } from "@/components/ui/image";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { URLS } from "@/constants/url.constant";

const TEMPLATES: Readonly<Record<string, string>> = {
    Documentation: "61.webp",
    Blog: "4.webp",
    Portfolio: "30.webp",
};

const START = { project: "", email: "", template: "Documentation" };

export function FormDefaultDemo(): JSX.Element {
    const [created, setCreated] = useState("");
    const form = useAppForm({
        defaultValues: START,
        // Checks on submit, then again on each change.
        validationLogic: revalidateLogic(),
        onSubmit: async ({ value }) => {
            // Create the project here. This demo only waits.
            await new Promise((resolve) => setTimeout(resolve, 900));
            setCreated(value.project);
        },
    });

    return (
        <div className="grid w-full max-w-3xl grid-cols-1 overflow-hidden rounded-xl border tablet:grid-cols-[2fr_3fr]">
            <form.Subscribe selector={({ values }) => values.template}>
                {(template) => (
                    <div className="relative h-40 tablet:h-auto">
                        <Image
                            src={`${URLS.IMAGE_URLS.NATURE}/${TEMPLATES[template]}`}
                            alt=""
                            className="absolute inset-0 size-full object-cover"
                            loading="eager"
                        />
                        <span className="absolute inset-s-3 top-3 rounded-full bg-light px-3 py-1 text-sm text-dark">
                            {template}
                        </span>
                    </div>
                )}
            </form.Subscribe>
            {created === "" ? (
                <form.AppForm>
                    <form.Form label="Start a project" className="p-6">
                        <p className="text-lg leading-6 font-semibold">
                            Start a project
                        </p>
                        <form.AppField
                            name="project"
                            validators={{
                                onDynamic: ({ value }) =>
                                    value.trim() === ""
                                        ? "Give your project a name."
                                        : undefined,
                            }}
                        >
                            {(field) => (
                                <field.FormField
                                    label="Project name"
                                    hint="It is shown at the top of your site."
                                    required
                                >
                                    <Input
                                        name={field.name}
                                        placeholder="My docs site"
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
                            name="email"
                            validators={{
                                onDynamic: ({ value }) =>
                                    /^\S+@\S+\.\S+$/.test(value)
                                        ? undefined
                                        : "Type a full address, such as docs@example.com.",
                            }}
                        >
                            {(field) => (
                                <field.FormField label="Contact email" required>
                                    <Input
                                        name={field.name}
                                        type="email"
                                        placeholder="docs@example.com"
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
                        <form.AppField name="template">
                            {(field) => (
                                <field.FormField label="Template">
                                    {({ state, ...control }) => (
                                        <Select
                                            name={field.name}
                                            value={field.state.value}
                                            onValueChange={field.handleChange}
                                        >
                                            <SelectTrigger
                                                {...control}
                                                state={state}
                                                className="w-full"
                                            >
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {Object.keys(TEMPLATES).map(
                                                    (name) => (
                                                        <SelectItem
                                                            key={name}
                                                            value={name}
                                                        >
                                                            {name}
                                                        </SelectItem>
                                                    ),
                                                )}
                                            </SelectContent>
                                        </Select>
                                    )}
                                </field.FormField>
                            )}
                        </form.AppField>
                        <form.Subscribe
                            selector={({ isSubmitting }) => isSubmitting}
                        >
                            {(isSubmitting) => (
                                <form.FormSubmit className="w-full">
                                    {isSubmitting
                                        ? "Creating…"
                                        : "Create project"}
                                </form.FormSubmit>
                            )}
                        </form.Subscribe>
                    </form.Form>
                </form.AppForm>
            ) : (
                <div className="flex min-h-96 flex-col items-center justify-center gap-3 p-6 text-center">
                    <CircleCheckIcon
                        className="size-10 text-success-dark"
                        aria-hidden="true"
                    />
                    <p
                        role="status"
                        className="text-lg leading-6 font-semibold"
                    >
                        {created} is ready
                    </p>
                    <p className="text-sm text-muted-foreground">
                        Your first page is waiting for you.
                    </p>
                    <Button
                        variant="outline"
                        onClick={() => {
                            form.reset();
                            setCreated("");
                        }}
                    >
                        Start another one
                    </Button>
                </div>
            )}
        </div>
    );
}
