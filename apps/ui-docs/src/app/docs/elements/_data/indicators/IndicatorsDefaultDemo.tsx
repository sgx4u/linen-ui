"use client";

import { type JSX, type SubmitEvent, useState } from "react";

import { Button } from "@/components/ui/button";
import { Indicators } from "@/components/ui/indicators";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toasts } from "@/components/ui/toast";

export function IndicatorsDefaultDemo(): JSX.Element {
    const [name, setName] = useState("");
    const [folder, setFolder] = useState("");
    const [note, setNote] = useState("");

    function addProject(event: SubmitEvent<HTMLFormElement>): void {
        event.preventDefault();
        toasts.add({ title: `${name} is ready`, status: "success" });
        setName("");
        setFolder("");
        setNote("");
    }

    return (
        <form
            aria-label="Start a project"
            className="w-full max-w-md space-y-4"
            onSubmit={addProject}
        >
            <div>
                <p className="text-lg leading-6 font-semibold">
                    Start a project
                </p>
                <p className="text-sm text-muted-foreground">
                    Fill in every field with a <Indicators label="star" />.
                </p>
            </div>
            <div className="flex flex-col gap-1.5">
                <Label htmlFor="indicators-name">
                    Project name <Indicators />
                </Label>
                <Input
                    id="indicators-name"
                    name="indicators-name"
                    required
                    placeholder="My docs site"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                />
            </div>
            <div className="flex flex-col gap-1.5">
                <Label htmlFor="indicators-folder">
                    Folder for the elements <Indicators />
                </Label>
                <Input
                    id="indicators-folder"
                    name="indicators-folder"
                    required
                    placeholder="src/components/ui"
                    value={folder}
                    onChange={(event) => setFolder(event.target.value)}
                />
            </div>
            <div className="flex flex-col gap-1.5">
                <Label htmlFor="indicators-note">Note for your team</Label>
                <Input
                    id="indicators-note"
                    name="indicators-note"
                    placeholder="What the project is for"
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                />
            </div>
            <Button type="submit">Create project</Button>
        </form>
    );
}
