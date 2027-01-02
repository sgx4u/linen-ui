"use client";

import { type FormEvent, type JSX, useState } from "react";
import { AtSign, Link2 } from "lucide-react";

import { AvatarModule } from "@/components/ui/avatar-module";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DialogClose } from "@/components/ui/dialog";
import { DialogModule } from "@/components/ui/dialog-module";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group";
import { SelectModule } from "@/components/ui/select-module";
import { toasts } from "@/components/ui/toast";
import { URLS } from "@/constants/url.constant";

const MEMBERS = [
    {
        name: "SGX4U",
        work: "Owns the project",
        picture: 79,
        role: "Owner",
    },
    {
        name: "Theme Designer",
        work: "Picks the colors",
        picture: 1,
        role: "Editor",
    },
    {
        name: "Docs Writer",
        work: "Writes the guides",
        picture: 92,
        role: "Viewer",
    },
];

export function DialogModuleDemo(): JSX.Element {
    const [members, setMembers] = useState(MEMBERS);
    const [username, setUsername] = useState("");
    const [role, setRole] = useState("Editor");

    const add = (event: FormEvent): void => {
        event.preventDefault();
        const name = username.trim();
        if (name === "" || members.some((member) => member.name === name)) {
            return;
        }

        setMembers([...members, { name, work: "Invited", picture: 138, role }]);
        setUsername("");
    };

    return (
        <DialogModule
            triggerLabel="Share the docs"
            title="Share the docs"
            description="Choose who can edit the pages about your components."
        >
            <form
                className="mbs-3 flex flex-col gap-2 mobile:flex-row"
                onSubmit={add}
            >
                <InputGroup className="flex-1">
                    <InputGroupAddon>
                        <AtSign aria-hidden="true" />
                    </InputGroupAddon>
                    <InputGroupInput
                        aria-label="GitHub username"
                        placeholder="GitHub username"
                        value={username}
                        onChange={(event) =>
                            setUsername(event.currentTarget.value)
                        }
                    />
                </InputGroup>
                <SelectModule
                    aria-label="Role"
                    className="mobile:w-32"
                    value={role}
                    onValueChange={setRole}
                    options={["Editor", "Viewer"]}
                />
                <Button type="submit">Add</Button>
            </form>

            <p className="mbs-6 flex items-center justify-between text-xs font-medium">
                Who has access
                <span className="font-normal text-muted-foreground">
                    {members.length} people
                </span>
            </p>
            <ul
                // Focusable, so the arrow keys can scroll it.
                tabIndex={0}
                aria-label="Who has access"
                className="mbs-1.5 max-h-48 space-y-2 overflow-y-auto"
            >
                {members.map(({ name, work, picture, role: access }) => (
                    <li key={name} className="flex items-center gap-2">
                        <AvatarModule
                            name={name}
                            src={`${URLS.IMAGE_URLS.NATURE}/${picture}.webp`}
                        />
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium">
                                {name}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">
                                {work}
                            </p>
                        </div>
                        <Badge variant="muted-outline">{access}</Badge>
                    </li>
                ))}
            </ul>

            <div className="mbs-3 flex flex-wrap items-center justify-between gap-2 border-t pbs-3">
                <Button
                    variant="ghost"
                    onClick={() => {
                        void navigator.clipboard
                            .writeText(`${window.location.origin}/docs`)
                            .then(() => {
                                toasts.add({
                                    title: "Link copied",
                                    status: "success",
                                });
                            });
                    }}
                >
                    <Link2 aria-hidden="true" />
                    Copy link
                </Button>
                <DialogClose variant="outline">Done</DialogClose>
            </div>
        </DialogModule>
    );
}
