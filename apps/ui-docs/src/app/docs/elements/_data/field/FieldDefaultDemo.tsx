"use client";

import { type JSX, useState } from "react";

import {
    Field,
    FieldControl,
    FieldError,
    FieldHint,
    FieldLabel,
} from "@/components/ui/field";
import { Image } from "@/components/ui/image";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { URLS } from "@/constants/url.constant";

const MAXIMUM_LENGTH = 80;

export function FieldDefaultDemo(): JSX.Element {
    const [name, setName] = useState("Our components");
    const [summary, setSummary] = useState("Guides and components for the whole team, in one place.");
    const left = MAXIMUM_LENGTH - summary.length;

    return (
        <div className="grid w-full max-w-3xl grid-cols-1 items-center gap-6 tablet:grid-cols-2">
            <div className="flex flex-col gap-4">
                <Field required>
                    <FieldLabel>Project name</FieldLabel>
                    <FieldControl>
                        <Input
                            name="project"
                            value={name}
                            maxLength={30}
                            onChange={(event) => setName(event.target.value)}
                        />
                    </FieldControl>
                    <FieldHint>It is shown at the top of your docs.</FieldHint>
                    <FieldError>
                        {name.trim() === "" && "Give your project a name."}
                    </FieldError>
                </Field>
                <Field>
                    <FieldLabel>Short description</FieldLabel>
                    <FieldControl>
                        <Textarea
                            name="summary"
                            rows={3}
                            value={summary}
                            onChange={(event) => setSummary(event.target.value)}
                        />
                    </FieldControl>
                    {left >= 0 && (
                        <FieldHint>{left} characters left.</FieldHint>
                    )}
                    <FieldError>
                        {left < 0 && `Too long by ${-left}. Make it shorter.`}
                    </FieldError>
                </Field>
            </div>
            <div className="relative h-64 overflow-hidden rounded-xl tablet:h-72">
                <Image
                    src={`${URLS.IMAGE_URLS.NATURE}/57.webp`}
                    alt="A path under red trees in autumn"
                    className="size-full object-cover"
                    loading="eager"
                />
                <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-dark to-transparent p-6 pbs-20 text-light">
                    <p className="text-lg leading-6 font-semibold wrap-break-word">
                        {name.trim() || "Your project"}
                    </p>
                    <p className="line-clamp-3 text-sm wrap-break-word">
                        {summary}
                    </p>
                </div>
            </div>
        </div>
    );
}
