"use client";

import { useState, type ReactElement } from "react";

import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PhoneInput } from "@/components/ui/phone-input";

/** A sign-in step that asks where to send the code. */
export function PhoneInputDefaultDemo(): ReactElement {
    const [valid, setValid] = useState(false);
    const [sent, setSent] = useState("");

    return (
        <Card className="w-full max-w-sm">
            <CardTitle level={3}>Sign in to your project</CardTitle>
            <CardDescription role="status">
                {sent === ""
                    ? "We send a code to your phone. No password needed."
                    : `Code sent to ${sent}. It works for ten minutes.`}
            </CardDescription>
            <CardContent>
                <form
                    className="flex flex-col gap-4"
                    onSubmit={(event) => {
                        event.preventDefault();
                        const data = new FormData(event.currentTarget);
                        setSent(String(data.get("phone")));
                    }}
                >
                    <Input label="Name" name="name" placeholder="Docs Writer" />
                    <PhoneInput
                        label="Phone"
                        name="phone"
                        preferredCountries={["US", "GB", "IN"]}
                        onValueChange={(_, details) => {
                            setValid(details.isValid);
                            setSent("");
                        }}
                    />
                    <Button type="submit" disabled={!valid}>
                        Send code
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}
