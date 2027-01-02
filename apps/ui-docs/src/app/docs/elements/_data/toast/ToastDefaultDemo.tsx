"use client";

import { HeartIcon, LinkIcon, UploadIcon } from "lucide-react";
import { type JSX, useState } from "react";

import { Button } from "@/components/ui/button";
import { toasts } from "@/components/ui/toast";
import { URLS } from "@/constants/url.constant";
import { cn } from "linen-ui";

const PICTURE = `${URLS.IMAGE_URLS.NATURE}/71.webp`;

export function ToastDefaultDemo(): JSX.Element {
    const [saved, setSaved] = useState(false);

    /** Saves the picture, or takes it out of the saved ones. */
    function toggleSaved(): void {
        setSaved(!saved);
        toasts.add(
            saved
                ? { title: "Removed from your pictures" }
                : {
                      title: "Picture saved",
                      description: "You find it with your saved pictures.",
                      status: "success",
                  },
        );
    }

    /** Copies the address of the picture and says how it went. */
    async function copyLink(): Promise<void> {
        try {
            const link = new URL(PICTURE, window.location.href);
            await navigator.clipboard.writeText(link.href);
            toasts.add({
                title: "Link copied",
                description: "Paste it where you need the picture.",
                status: "info",
            });
        } catch {
            toasts.add({
                title: "Link not copied",
                description: "The browser did not allow it.",
                status: "danger",
            });
        }
    }

    /** Shows one message that changes when the work is done. */
    function publish(): void {
        const id = toasts.add({ title: "Publishing...", status: "pending" });

        setTimeout(() => {
            toasts.update(id, {
                title: "Picture published",
                description: "Everyone with the link can see it now.",
                status: "success",
            });
        }, 1800);
    }

    return (
        <div className="mx-auto grid w-full max-w-md gap-3">
            <img
                src={PICTURE}
                alt="A hexagon drawn over a gray city"
                className="aspect-video w-full rounded-xl object-cover"
            />
            <div className="grid grid-cols-3 gap-2 max-[23rem]:[&_svg]:hidden">
                <Button
                    variant="outline"
                    className="px-2"
                    aria-pressed={saved}
                    onClick={toggleSaved}
                >
                    <HeartIcon
                        aria-hidden="true"
                        className={cn(saved && "fill-current text-danger-dark")}
                    />
                    Save
                </Button>
                <Button
                    variant="outline"
                    className="px-2"
                    onClick={() => copyLink()}
                >
                    <LinkIcon aria-hidden="true" />
                    Copy link
                </Button>
                <Button className="px-2" onClick={publish}>
                    <UploadIcon aria-hidden="true" />
                    Publish
                </Button>
            </div>
        </div>
    );
}
