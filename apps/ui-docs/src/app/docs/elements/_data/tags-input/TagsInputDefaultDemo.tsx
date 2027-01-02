"use client";

import type { ReactElement } from "react";

import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { TagsInput } from "@/components/ui/tags-input";

const topics = [
    "Installation",
    "Components",
    "Styling",
    "Theme",
    "Accessibility",
    "Spacing",
    "Corners",
    "Right to left",
];

/** The title and the topics of a documentation page. */
export function TagsInputDefaultDemo(): ReactElement {
    return (
        <Card className="w-full max-w-md">
            <CardTitle level={3}>New page</CardTitle>
            <CardDescription>
                Topics help readers find it in your docs.
            </CardDescription>
            <CardContent>
                <form
                    className="flex flex-col gap-4"
                    onSubmit={(event) => {
                        event.preventDefault();
                    }}
                >
                    <Input label="Title" defaultValue="Styling your theme" />
                    <TagsInput
                        label="Topics"
                        name="topic"
                        options={topics}
                        defaultValue={["Styling", "Theme"]}
                        placeholder="Add a topic"
                    />
                    <Button type="submit">Publish page</Button>
                </form>
            </CardContent>
        </Card>
    );
}
