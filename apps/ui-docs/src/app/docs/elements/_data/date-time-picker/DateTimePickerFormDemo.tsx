"use client";

import { type JSX, useState } from "react";
import { SendIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { formatDay } from "@/components/ui/calendar";
import { DateTimePickerModule } from "@/components/ui/date-time-picker-module";
import {
    Field,
    FieldControl,
    FieldError,
    FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { toasts } from "@/components/ui/toast";

export function DateTimePickerFormDemo(): JSX.Element {
    const [moment, setMoment] = useState("");
    const [isSent, setIsSent] = useState(false);
    const isMissing = isSent && moment === "";

    return (
        <form
            noValidate
            className="grid w-full max-w-sm gap-4"
            onSubmit={(event) => {
                event.preventDefault();
                setIsSent(true);
                if (moment === "") return;

                toasts.add({
                    title: `Planned for ${formatDay(moment, "en", {
                        dateStyle: "medium",
                        timeStyle: "short",
                    })}`,
                    status: "success",
                });
            }}
        >
            <Field>
                <FieldLabel>Announcement</FieldLabel>
                <FieldControl>
                    <Input name="title" defaultValue="The new docs are ready" />
                </FieldControl>
            </Field>
            <Field>
                <FieldLabel>Send on</FieldLabel>
                <FieldControl>
                    <DateTimePickerModule
                        name="send-on"
                        value={moment}
                        onValueChange={setMoment}
                        min="2027-01-12T09:00"
                        state={isMissing ? "danger" : "none"}
                        hour12
                    />
                </FieldControl>
                <FieldError>
                    {isMissing ? "Choose when to send it." : undefined}
                </FieldError>
            </Field>
            <Button type="submit" className="justify-self-end">
                <SendIcon aria-hidden="true" />
                Plan
            </Button>
        </form>
    );
}
