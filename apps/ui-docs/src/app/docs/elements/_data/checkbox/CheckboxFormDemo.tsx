"use client";

import { type JSX, useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Text } from "@/components/ui/text";

export function CheckboxFormDemo(): JSX.Element {
    const [isAccepted, setIsAccepted] = useState(false);
    const [status, setStatus] = useState<"start" | "missing" | "sent">("start");

    return (
        <form
            noValidate
            className="flex w-full max-w-sm flex-col gap-4 rounded-xl border p-6"
            onSubmit={(event) => {
                event.preventDefault();
                setStatus(isAccepted ? "sent" : "missing");
            }}
        >
            <Checkbox name="news" label="Tell me about new releases" />
            <div className="flex flex-col gap-1.5">
                <Checkbox
                    name="license"
                    label="I accept the MIT license"
                    required
                    state={status === "missing" ? "danger" : "none"}
                    aria-describedby="checkbox-license-error"
                    checked={isAccepted}
                    onCheckedChange={(checked) => {
                        setIsAccepted(checked);
                        setStatus("start");
                    }}
                />
                <Text
                    id="checkbox-license-error"
                    role="alert"
                    color="danger"
                    className="ps-7 text-sm empty:hidden"
                >
                    {status === "missing" && "Accept the license to go on."}
                </Text>
            </div>
            <Button type="submit">
                {status === "sent" ? "Ready to use" : "Start using linen-ui"}
            </Button>
        </form>
    );
}
