"use client";

import { type JSX, type SubmitEvent, useState } from "react";
import { CheckIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import { Input } from "@/components/ui/input";
import { URLS } from "@/constants/url.constant";

export function InputDefaultDemo(): JSX.Element {
    const [email, setEmail] = useState("");
    const [sentTo, setSentTo] = useState("");

    function signUp(event: SubmitEvent<HTMLFormElement>): void {
        event.preventDefault();
        setSentTo(email);
        setEmail("");
    }

    return (
        <div className="w-full max-w-lg overflow-hidden rounded-xl border">
            <Image
                src={`${URLS.IMAGE_URLS.NATURE}/68.webp`}
                alt="A long city street at sunset"
                className="h-36 w-full mobile:h-44"
                loading="eager"
            />
            <form
                aria-label="News from Linen UI"
                className="space-y-3 p-6"
                onSubmit={signUp}
            >
                <div>
                    <p className="text-lg leading-6 font-semibold">
                        Hear about new guides
                    </p>
                    <p className="text-sm text-muted-foreground">
                        One short email when Linen UI has a new guide.
                    </p>
                </div>
                <div className="flex flex-col gap-2 mobile:flex-row mobile:items-end">
                    <div className="flex-1">
                        <Input
                            label="Email"
                            name="input-email"
                            type="email"
                            required
                            autoComplete="email"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                        />
                    </div>
                    <Button type="submit" className="min-h-10">
                        Sign up
                    </Button>
                </div>
                <p
                    role="status"
                    className="flex min-h-5 items-center gap-1.5 text-sm text-muted-foreground"
                >
                    {sentTo === "" ? (
                        "Stop whenever you like."
                    ) : (
                        <>
                            <CheckIcon
                                aria-hidden="true"
                                className="size-4 shrink-0 text-success-dark"
                            />
                            <span className="min-w-0 truncate">
                                The next email goes to {sentTo}
                            </span>
                        </>
                    )}
                </p>
            </form>
        </div>
    );
}
