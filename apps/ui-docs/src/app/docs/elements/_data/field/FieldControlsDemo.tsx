"use client";

import { type JSX, useState } from "react";

import {
    Field,
    FieldControl,
    FieldHint,
    FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

const CHANNELS = {
    latest: "Everyone gets it with the next install.",
    beta: "Only people who ask for the beta get it.",
    canary: "For testing. It may change every day.",
};

type ChannelType = keyof typeof CHANNELS;

export function FieldControlsDemo(): JSX.Element {
    const [channel, setChannel] = useState<ChannelType>("beta");

    return (
        <div className="grid w-full max-w-2xl grid-cols-1 gap-4 tablet:grid-cols-2">
            <Field>
                <FieldLabel>Channel</FieldLabel>
                <Select
                    value={channel}
                    onValueChange={(value) => setChannel(value as ChannelType)}
                >
                    <FieldControl>
                        <SelectTrigger className="w-full">
                            <SelectValue />
                        </SelectTrigger>
                    </FieldControl>
                    <SelectContent>
                        {Object.keys(CHANNELS).map((name) => (
                            <SelectItem key={name} value={name}>
                                {name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <FieldHint>{CHANNELS[channel]}</FieldHint>
            </Field>
            <Field>
                <FieldLabel>Release day</FieldLabel>
                <FieldControl>
                    <Input name="day" type="date" defaultValue="2027-01-01" />
                </FieldControl>
                <FieldHint>The website shows it with the notes.</FieldHint>
            </Field>
            <Field className="tablet:col-span-2">
                <FieldLabel>Release notes</FieldLabel>
                <FieldControl>
                    <Textarea
                        name="notes"
                        rows={3}
                        defaultValue="The Field now works with every control: an input, a select, a textarea or a switch."
                    />
                </FieldControl>
                <FieldHint>Start with what people can do now.</FieldHint>
            </Field>
            {/* The switch sits beside its label and hint. */}
            <Field className="grid grid-cols-[1fr_auto] items-center gap-x-2 gap-y-0 rounded-xl bg-muted-accent p-3 tablet:col-span-2">
                <FieldLabel>Tell people about it</FieldLabel>
                <div className="row-span-2 flex">
                    <FieldControl>
                        <Switch defaultChecked />
                    </FieldControl>
                </div>
                <FieldHint>
                    Shows a small banner on the website for a week.
                </FieldHint>
            </Field>
        </div>
    );
}
