/**
 * The FileTree's Definition: a TreeView drawn from a list of paths. The tree and
 * its rows have the classes of their own Definitions, so the ones here are those
 * of what a FileTree adds to a row.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** What happened to a changed file. */
export type FileTreeStatusType = keyof typeof statusClasses;
/** A piece of a row of a FileTree. */
export type FileTreePartType = keyof typeof partClasses;

const statusClasses = {
    added: "text-success-dark",
    modified: "text-warn-dark",
    deleted: "text-danger-dark",
    renamed: "text-primary-dark",
} as const;

const partClasses = {
    row: "[&>[data-slot=tree-item-label]]:flex-1",
    line: "flex min-w-0 items-center gap-2",
    name: "truncate",
    deletedName: "truncate text-muted-foreground line-through",
    icon: "size-4 shrink-0 text-muted-foreground",
    details: "ms-auto flex shrink-0 items-center gap-2 font-mono text-xs",
    additions: "text-success-dark",
    deletions: "text-danger-dark",
} as const;

const fileTreeClasses = {
    base: "w-full",
};

/** The Props of the FileTree: the source of their values and defaults. */
export const fileTreeProps = {
    label: { type: "text", required: true },
    files: { type: "text-list", required: true },
    defaultSelected: { type: "text" },
    defaultOpen: { type: "enum", values: ["all", "none"], default: "all" },
    collapseSingle: { type: "boolean", default: true },
} as const;

/**
 * The FileTree: files and the folders they are in, drawn from their paths.
 */
export const fileTreeDefinition: ComponentDefinitionType<typeof fileTreeProps> =
    /* @__PURE__ */ defineComponent({
        name: "FileTree",
        description: "Files and the folders they are in, drawn from paths.",
        pattern: "static",
        parts: {
            root: { element: "ul", role: "tree", nameRequired: true },
            item: { element: "li", role: "treeitem" },
            status: { element: "span" },
            changes: { element: "span" },
        },
        children: [],
        props: fileTreeProps,
        classes: fileTreeClasses,
    });

/**
 * Gives the classes a FileTree adds to those of a TreeView.
 *
 * @example
 * fileTreeClassName();
 * @see {@link fileTreePartClassName} Gives those of the pieces of a row.
 */
export function fileTreeClassName(): string {
    return classNameOf(fileTreeClasses);
}

/**
 * Gives the classes of one piece of a row of a FileTree.
 *
 * @example
 * fileTreePartClassName("name");
 * @see {@link fileTreeClassName} Gives those of the tree.
 */
export function fileTreePartClassName(part: FileTreePartType): string {
    return partClasses[part];
}

/**
 * Gives the classes of the letter that says what happened to a file.
 *
 * @example
 * fileTreeStatusClassName("added");
 * @see {@link fileTreePartClassName} Gives those of the other pieces.
 */
export function fileTreeStatusClassName(status: FileTreeStatusType): string {
    return statusClasses[status];
}
