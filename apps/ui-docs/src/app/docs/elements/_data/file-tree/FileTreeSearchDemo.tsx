"use client";

import { type JSX, useState } from "react";
import { SearchIcon } from "lucide-react";

import { FileTree } from "@/components/ui/file-tree";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group";

const FILES = [
    "docs/start/installation.md",
    "docs/elements/button.md",
    "docs/elements/card.md",
    "docs/elements/file-tree.md",
    "images/button-sizes.webp",
    "images/card-glass.webp",
    "app/button/page.tsx",
    "app/card/page.tsx",
    "README.md",
];

export function FileTreeSearchDemo(): JSX.Element {
    const [search, setSearch] = useState("");
    const words = search.trim().toLowerCase();
    const found = FILES.filter((path) => path.toLowerCase().includes(words));

    return (
        <div className="flex min-h-128 w-full max-w-sm flex-col gap-3">
            <InputGroup>
                <InputGroupAddon>
                    <SearchIcon className="size-4" aria-hidden="true" />
                </InputGroupAddon>
                <InputGroupInput
                    name="file-search"
                    type="search"
                    aria-label="Search files"
                    placeholder="Try button or .webp"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                />
            </InputGroup>
            <p role="status" className="text-sm text-muted-foreground">
                {found.length === 0
                    ? "No file has this in its path."
                    : `${found.length} of ${FILES.length} files`}
            </p>
            {found.length > 0 && <FileTree label="Files found" files={found} />}
        </div>
    );
}
