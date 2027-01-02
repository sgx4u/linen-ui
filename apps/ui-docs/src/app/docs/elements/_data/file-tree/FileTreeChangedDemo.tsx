"use client";

import { type JSX, useState } from "react";

import { FileTree, type FileTreeFileType } from "@/components/ui/file-tree";
import { cn } from "linen-ui";

type ChangeType = {
    readonly path: string;
    readonly status: NonNullable<FileTreeFileType["status"]>;
    /** Each line starts with a plus, a minus or a space. */
    readonly lines: readonly string[];
};

const CHANGES: readonly ChangeType[] = [
    {
        path: "components/ui/card/card.tsx",
        status: "modified",
        lines: [
            " export function Card({",
            "-    look,",
            "+    variant,",
            "     children,",
            " }: CardPropsType) {",
            "     return (",
            "-        <div className={classes[look]}>",
            "+        <div",
            '+            data-slot="card"',
            "+            className={classes[variant]}",
            "+        >",
        ],
    },
    {
        path: "components/ui/card/card.type.ts",
        status: "added",
        lines: [
            "+export type CardPropsType = {",
            "+    /** How the card looks. */",
            "+    readonly variant: CardVariantType;",
            "+    readonly children: ReactNode;",
            "+};",
        ],
    },
    {
        path: "components/ui/card/card.util.ts",
        status: "deleted",
        lines: [
            "-export function cardLook(look: string) {",
            "-    return classes[look];",
            "-}",
        ],
    },
    {
        path: "app/settings/page.tsx",
        status: "renamed",
        lines: [" Renamed from app/options/page.tsx"],
    },
];

function countLines(lines: readonly string[], mark: string): number {
    return lines.filter((line) => line.startsWith(mark)).length;
}

const files = CHANGES.map(({ path, status, lines }) => ({
    path,
    status,
    additions: countLines(lines, "+") || undefined,
    deletions: countLines(lines, "-") || undefined,
}));

export function FileTreeChangedDemo(): JSX.Element {
    const [path, setPath] = useState("components/ui/card/card.tsx");
    const lines = CHANGES.find((change) => change.path === path)?.lines ?? [];

    return (
        <div className="grid w-full max-w-3xl grid-cols-1 items-start gap-4 tablet:grid-cols-[17rem_1fr]">
            <FileTree
                label="Changed files"
                files={files}
                selected={path}
                onSelect={setPath}
            />
            <div className="min-w-0 overflow-x-auto rounded-xl bg-muted-accent py-3">
                <pre className="w-max min-w-full font-mono text-xs">
                    {lines.map((line, index) => (
                        <div
                            key={index}
                            className={cn(
                                "px-3",
                                line.startsWith("+") && "bg-success-accent",
                                line.startsWith("-") && "bg-danger-accent",
                            )}
                        >
                            {line}
                        </div>
                    ))}
                </pre>
            </div>
        </div>
    );
}
