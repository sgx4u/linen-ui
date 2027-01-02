"use client";

import { type JSX, type SubmitEvent, useState } from "react";

import { Button } from "@/components/ui/button";
import {
    Field,
    FieldControl,
    FieldError,
    FieldHint,
    FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toasts } from "@/components/ui/toast";

export function FieldRequiredDemo(): JSX.Element {
    const [title, setTitle] = useState("");
    const [details, setDetails] = useState("");
    const [link, setLink] = useState("");
    const [checked, setChecked] = useState(false);

    function sendReport(event: SubmitEvent<HTMLFormElement>): void {
        event.preventDefault();

        if (title.trim() === "" || details.trim() === "") {
            setChecked(true);
            const empty = title.trim() === "" ? "title" : "details";
            event.currentTarget
                .querySelector<HTMLElement>(`[name="${empty}"]`)
                ?.focus();

            return;
        }

        toasts.add({ title: "Report ready to send", status: "success" });
        setTitle("");
        setDetails("");
        setLink("");
        setChecked(false);
    }

    return (
        <form
            noValidate
            aria-label="Report a problem"
            className="flex w-full max-w-md flex-col gap-4"
            onSubmit={sendReport}
        >
            <Field required>
                <FieldLabel>Title</FieldLabel>
                <FieldControl>
                    <Input
                        name="title"
                        placeholder="Dialog closes too early"
                        value={title}
                        onChange={(event) => setTitle(event.target.value)}
                    />
                </FieldControl>
                <FieldError>
                    {checked && title.trim() === "" && "Write a short title."}
                </FieldError>
            </Field>
            <Field required>
                <FieldLabel>What happened</FieldLabel>
                <FieldHint>
                    Say what you did, and what you expected to see.
                </FieldHint>
                <FieldControl>
                    <Textarea
                        name="details"
                        rows={3}
                        value={details}
                        onChange={(event) => setDetails(event.target.value)}
                    />
                </FieldControl>
                <FieldError>
                    {checked &&
                        details.trim() === "" &&
                        "Tell us what happened."}
                </FieldError>
            </Field>
            <Field>
                <FieldLabel>Link to an example</FieldLabel>
                <FieldControl>
                    <Input
                        name="link"
                        type="url"
                        placeholder="https://"
                        value={link}
                        onChange={(event) => setLink(event.target.value)}
                    />
                </FieldControl>
                <FieldHint>You can leave this empty.</FieldHint>
            </Field>
            <Button type="submit" className="w-fit">
                Check and send
            </Button>
        </form>
    );
}
