"use client";

import { type JSX, useState } from "react";
import { MessageSquareHeart } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from "@/components/ui/dialog";
import { Rating } from "@/components/ui/rating";
import { Text } from "@/components/ui/text";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup } from "@/components/ui/toggle-group";

export function DialogSpecialDemo(): JSX.Element {
    const [open, setOpen] = useState(false);
    const [sent, setSent] = useState(false);

    return (
        <div className="flex w-full max-w-md flex-wrap items-center gap-2 rounded-xl border p-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-secondary-accent text-secondary-dark">
                <MessageSquareHeart className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-40 flex-1">
                <p className="text-sm font-semibold">How is your app going?</p>
                <Text variant="small">
                    {sent
                        ? "Thank you, your note was sent."
                        : "Tell us what works well and what does not."}
                </Text>
            </div>
            <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
                Give feedback
            </Button>

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent size="sm">
                    <DialogTitle className="pe-8">
                        Share your feedback
                    </DialogTitle>
                    <DialogDescription>
                        Tell the maintainers how the components work.
                    </DialogDescription>

                    <div className="mbs-3 space-y-4">
                        <Rating
                            label="Your experience so far"
                            defaultValue={4}
                            size="lg"
                        />
                        <ToggleGroup
                            label="What is it about?"
                            defaultValue={["Components"]}
                            options={["Components", "Theme", "Docs", "Other"]}
                            size="sm"
                        />
                        <Textarea
                            label="Tell us more"
                            rows={4}
                            placeholder="What works well, and what gets in your way?"
                        />
                    </div>

                    <div className="mbs-6 flex flex-wrap items-center justify-end gap-2">
                        <DialogClose variant="ghost">Not now</DialogClose>
                        <Button
                            onClick={() => {
                                setSent(true);
                                setOpen(false);
                            }}
                        >
                            Send feedback
                        </Button>
                    </div>
                    <DialogClose
                        variant="ghost"
                        size="icon-sm"
                        className="absolute inset-e-3 top-3"
                    />
                </DialogContent>
            </Dialog>
        </div>
    );
}
