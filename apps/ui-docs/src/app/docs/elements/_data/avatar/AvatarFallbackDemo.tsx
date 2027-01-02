"use client";

import { useState, type JSX } from "react";
import { BotIcon, UserIcon } from "lucide-react";

import { IMAGES } from "@/constants/image.constant";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export function AvatarFallbackDemo(): JSX.Element {
    const [hasPictures, setHasPictures] = useState(false);

    /** Gives the address of a picture, or none while the pictures are off. */
    const pictureOf = (index: number): string | undefined =>
        hasPictures ? IMAGES.USER[index] : undefined;

    return (
        <div className="flex flex-col items-center gap-6">
            <div className="flex flex-wrap items-center justify-center gap-4">
                <Avatar size="lg" label="Theme Designer">
                    <AvatarImage src={pictureOf(1)} alt="Theme Designer" />
                    <AvatarFallback>Theme Designer</AvatarFallback>
                </Avatar>
                <Avatar size="lg" label="Docs Writer">
                    <AvatarImage src={pictureOf(4)} alt="Docs Writer" />
                    <AvatarFallback colors={["bg-secondary"]}>
                        Docs Writer
                    </AvatarFallback>
                </Avatar>
                <Avatar size="lg" label="Guest">
                    <AvatarImage src={pictureOf(3)} alt="Guest" />
                    <AvatarFallback className="bg-muted text-muted-foreground">
                        <UserIcon className="size-6" aria-hidden="true" />
                    </AvatarFallback>
                </Avatar>
                <Avatar size="lg" label="SGX4U Agent">
                    <AvatarImage
                        src={hasPictures ? IMAGES.AVATAR : undefined}
                        alt="SGX4U Agent"
                    />
                    <AvatarFallback colors={["bg-primary"]}>
                        <BotIcon className="size-6" aria-hidden="true" />
                    </AvatarFallback>
                </Avatar>
            </div>

            <div className="flex items-center gap-1.5">
                <Switch
                    id="avatar-pictures"
                    checked={hasPictures}
                    onCheckedChange={setHasPictures}
                />
                <Label htmlFor="avatar-pictures">Show the pictures</Label>
            </div>
        </div>
    );
}
