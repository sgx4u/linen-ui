"use client";

import { type JSX, type ReactNode, useState } from "react";

import { Button } from "@/components/ui/button";
import {
    Field,
    FieldControl,
    FieldHint,
    FieldLabel,
} from "@/components/ui/field";
import { Image } from "@/components/ui/image";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { toasts } from "@/components/ui/toast";
import { URLS } from "@/constants/url.constant";

const COVERS = [
    { name: "Pink buds in the rain", file: "5.webp" },
    { name: "Fireworks", file: "105.webp" },
    { name: "Heart of pixels", file: "83.webp" },
    { name: "Beach at sunrise", file: "117.webp" },
];

function SettingsRow({
    label,
    hint,
    children,
}: {
    label: string;
    hint: string;
    children: ReactNode;
}): JSX.Element {
    return (
        <Field className="gap-3 border-bs p-6 tablet:flex-row tablet:items-center tablet:justify-between tablet:gap-6">
            <div>
                <FieldLabel>{label}</FieldLabel>
                <FieldHint>{hint}</FieldHint>
            </div>
            <div className="w-full shrink-0 tablet:w-64">{children}</div>
        </Field>
    );
}

export function FieldSettingsDemo(): JSX.Element {
    const [cover, setCover] = useState("105.webp");

    return (
        <div className="w-full max-w-3xl overflow-hidden rounded-xl border">
            <Image
                src={`${URLS.IMAGE_URLS.NATURE}/${cover}`}
                alt={COVERS.find(({ file }) => file === cover)?.name ?? ""}
                className="h-36 w-full object-cover tablet:h-44"
            />
            <SettingsRow
                label="Cover"
                hint="The picture above your start page."
            >
                <Select value={cover} onValueChange={setCover}>
                    <FieldControl>
                        <SelectTrigger className="w-full">
                            <SelectValue />
                        </SelectTrigger>
                    </FieldControl>
                    <SelectContent>
                        {COVERS.map(({ name, file }) => (
                            <SelectItem key={file} value={file}>
                                {name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </SettingsRow>
            <SettingsRow
                label="Components folder"
                hint="The add command puts new files here."
            >
                <FieldControl>
                    <Input name="folder" defaultValue="src/components/ui" />
                </FieldControl>
            </SettingsRow>
            <SettingsRow
                label="Search"
                hint="Lets readers find a page by its name."
            >
                <FieldControl>
                    <Switch defaultChecked />
                </FieldControl>
            </SettingsRow>
            <div className="flex justify-end border-bs p-6">
                <Button
                    onClick={() => {
                        toasts.add({
                            title: "Settings saved",
                            status: "success",
                        });
                    }}
                >
                    Save changes
                </Button>
            </div>
        </div>
    );
}
