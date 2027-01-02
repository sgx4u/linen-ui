"use client";

import { type JSX, useState } from "react";
import {
    FileImageIcon,
    FileTextIcon,
    FileTypeIcon,
    type LucideIcon,
    Trash2Icon,
    Undo2Icon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { DataTable, useDataTable } from "@/components/ui/data-table";
import { Text } from "@/components/ui/text";

type FileType = {
    readonly name: string;
    readonly icon: LucideIcon;
    readonly kind: string;
    readonly size: number;
};

const allFiles: readonly FileType[] = [
    {
        name: "mountain-lake.webp",
        icon: FileImageIcon,
        kind: "Picture",
        size: 198,
    },
    {
        name: "cherry-blossom.webp",
        icon: FileImageIcon,
        kind: "Picture",
        size: 121,
    },
    { name: "getting-started.md", icon: FileTextIcon, kind: "Guide", size: 12 },
    { name: "FiraCode.woff2", icon: FileTypeIcon, kind: "Font", size: 96 },
    { name: "theme-notes.md", icon: FileTextIcon, kind: "Guide", size: 8 },
];

export function DataTableRowSelectionDemo(): JSX.Element {
    const [files, setFiles] = useState(allFiles);
    const table = useDataTable({
        rows: files,
        idOf: (file) => file.name,
        columns: [
            {
                id: "name",
                header: "File",
                draw: ({ name, icon: Icon }) => (
                    <span className="flex items-center gap-1.5 font-medium">
                        <Icon
                            aria-hidden="true"
                            className="size-4 text-muted-foreground"
                        />
                        {name}
                    </span>
                ),
            },
            { id: "kind", header: "Kind", text: (file) => file.kind },
            {
                id: "size",
                header: "Size",
                text: (file) => `${file.size} KB`,
                alignEnd: true,
            },
        ],
    });
    const { picked, setPicked } = table;
    const size = files
        .filter((file) => picked.includes(file.name))
        .reduce((total, file) => total + file.size, 0);

    return (
        <div className="flex w-full flex-col gap-3">
            <div className="flex min-h-8 items-center justify-between gap-2">
                <Text variant="small" role="status">
                    {picked.length === 0
                        ? "Choose the files to remove"
                        : `${picked.length} chosen, ${size} KB`}
                </Text>
                {picked.length > 0 ? (
                    <Button
                        variant="danger-light"
                        size="sm"
                        onClick={() => {
                            setFiles(
                                files.filter(
                                    (file) => !picked.includes(file.name),
                                ),
                            );
                            setPicked([]);
                        }}
                    >
                        <Trash2Icon aria-hidden="true" />
                        Remove
                    </Button>
                ) : (
                    files.length < allFiles.length && (
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setFiles(allFiles)}
                        >
                            <Undo2Icon aria-hidden="true" />
                            Bring back
                        </Button>
                    )
                )}
            </div>
            <DataTable
                table={table}
                caption="Files of your project"
                scrollHint
                empty="No files left"
                pickable
            />
        </div>
    );
}
