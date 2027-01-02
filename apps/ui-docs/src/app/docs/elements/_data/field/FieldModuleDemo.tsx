"use client";

import { type JSX, type SubmitEvent, useState } from "react";
import { SendIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { FieldModule } from "@/components/ui/field-module";
import { Image } from "@/components/ui/image";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toasts } from "@/components/ui/toast";
import { URLS } from "@/constants/url.constant";

export function FieldModuleDemo(): JSX.Element {
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState<string>();

    function sendInvite(event: SubmitEvent<HTMLFormElement>): void {
        event.preventDefault();

        if (!/^\S+@\S+\.\S+$/.test(email)) {
            setError("Type a full address, such as docs@example.com.");

            return;
        }

        toasts.add({ title: `Invite ready for ${email}`, status: "success" });
        setEmail("");
        setMessage("");
    }

    return (
        <div className="grid w-full max-w-3xl grid-cols-1 overflow-hidden rounded-xl border tablet:grid-cols-[2fr_3fr]">
            <Image
                src={`${URLS.IMAGE_URLS.NATURE}/147.webp`}
                alt="Dry red petals in the sun"
                className="h-40 w-full object-cover tablet:h-full"
            />
            <form
                noValidate
                aria-label="Invite a writer"
                className="flex flex-col gap-4 p-6"
                onSubmit={sendInvite}
            >
                <p className="text-lg leading-6 font-semibold">
                    Grow your docs together
                </p>
                <FieldModule
                    label="Email"
                    hint="They get a link to join your project."
                    error={error}
                    required
                >
                    <Input
                        name="email"
                        type="email"
                        placeholder="docs@example.com"
                        value={email}
                        onChange={(event) => {
                            setEmail(event.target.value);
                            setError(undefined);
                        }}
                    />
                </FieldModule>
                <FieldModule
                    label="Message"
                    hint="Leave it empty to send only the link."
                >
                    <Textarea
                        name="message"
                        rows={2}
                        placeholder="Could you write the page about forms?"
                        value={message}
                        onChange={(event) => setMessage(event.target.value)}
                    />
                </FieldModule>
                <Button type="submit" className="w-fit">
                    <SendIcon aria-hidden="true" />
                    Send invite
                </Button>
            </form>
        </div>
    );
}
