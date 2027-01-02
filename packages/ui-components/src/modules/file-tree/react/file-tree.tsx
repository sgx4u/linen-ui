/**
 * The styled FileTree: a TreeView drawn from a list of paths. A press on a
 * folder opens or closes it, and a press on a file chooses it.
 */

import { useState, type ReactElement } from "react";
import { buildTreeFromPaths, sortBy } from "@sgx4u/array";
import { splitFileName } from "@sgx4u/file";
import { cn } from "linen-ui";
import { useValue } from "linen-ui/react";
import {
    File,
    FileBraces,
    FileCode,
    FileImage,
    FileText,
    Folder,
    FolderOpen,
    type LucideIcon,
} from "lucide-react";
import {
    fileTreeClassName,
    fileTreePartClassName,
    fileTreeProps,
    fileTreeStatusClassName,
    type FileTreeStatusType,
} from "../core/file-tree-definition.js";
import {
    TreeItem,
    TreeItemContent,
    TreeItemTrigger,
} from "../../../elements/tree-view/react/tree-item.js";
import {
    TreeView,
    type TreeViewPropsType,
} from "../../../elements/tree-view/react/tree-view.js";
import { VisuallyHidden } from "../../../elements/visually-hidden/react/visually-hidden.js";

/** A file of a `FileTree`, with what changed in it. */
export type FileTreeFileType = {
    /** The path from the top, with `/` between the names and none in front. */
    readonly path: string;
    /** What happened to the file, shown as a letter. */
    readonly status?: FileTreeStatusType | undefined;
    /** How many lines were added. */
    readonly additions?: number | undefined;
    /** How many lines were taken out. */
    readonly deletions?: number | undefined;
};

/** The Props of a `FileTree`, and every other one of a `ul`. */
export type FileTreePropsType = Omit<
    TreeViewPropsType,
    | "value"
    | "defaultValue"
    | "onValueChange"
    | "expanded"
    | "defaultExpanded"
    | "onExpandedChange"
    | "multiple"
    | "children"
    | "onSelect"
> & {
    /** The files, each as its path or with what changed in it. */
    readonly files: readonly (string | FileTreeFileType)[];
    /** The path of the chosen file. Giving it controls it. */
    readonly selected?: string | undefined;
    /** The path of the file that starts chosen. */
    readonly defaultSelected?: string | undefined;
    /**
     * Runs with the path of a file on every press of it, also of the chosen one,
     * by the pointer or the keys.
     */
    readonly onSelect?: ((path: string) => void) | undefined;
    /**
     * The folders that start open: every one, none, or those at these paths.
     * @defaultValue `"all"`
     */
    readonly defaultOpen?: "all" | "none" | readonly string[] | undefined;
    /**
     * Whether a folder that holds only one folder shares its row, as
     * `src/app`.
     * @defaultValue `true`
     */
    readonly collapseSingle?: boolean | undefined;
    /**
     * What a screen reader reads for each status, for another language. What is
     * left out is the status itself.
     */
    readonly statusLabels?:
        Partial<Readonly<Record<FileTreeStatusType, string>>> | undefined;
};

/** One row of the tree: a folder, or a file. */
type RowType = {
    /** What the row reads. */
    readonly name: string;
    /** The path of the file, or of the last folder of the row. */
    readonly path: string;
    /** The paths of every folder the row stands for. */
    readonly paths: readonly string[];
    /** The rows inside a folder. A file has none. */
    readonly rows: readonly RowType[];
};

/** A node of the forest of paths. */
type NodeType = ReturnType<typeof buildTreeFromPaths>[number];

/** The icon of each kind of file, by the end of its name. */
const icons: Readonly<Record<string, LucideIcon>> = Object.fromEntries(
    (
        [
            [
                FileCode,
                "c cjs cpp cs css go h html java js jsx mjs php py rb rs scss sh sql svelte ts tsx vue",
            ],
            [FileImage, "avif gif ico jpeg jpg png svg webp"],
            [FileBraces, "json json5 jsonc"],
            [FileText, "md mdx txt"],
        ] as const
    ).flatMap(([icon, ends]) =>
        ends.split(" ").map((end) => [`.${end}`, icon] as const),
    ),
);

/** Makes the rows of these nodes: folders first, then by name. */
function rowsOf(
    nodes: readonly NodeType[],
    collapseSingle: boolean,
): RowType[] {
    return sortBy({
        array: nodes,
        keys: [(node) => node.children.length === 0, "name"],
        numeric: true,
    }).map((node) => {
        let { name, path, children } = node;
        const paths = [path];
        while (collapseSingle && children.length === 1) {
            const only = children[0] as NodeType;
            if (only.children.length === 0) break;

            name = `${name}/${only.name}`;
            path = only.path;
            children = only.children;
            paths.push(path);
        }

        return { name, path, paths, rows: rowsOf(children, collapseSingle) };
    });
}

/** Lists the folders among these rows and inside them. */
function foldersOf(rows: readonly RowType[]): RowType[] {
    return rows.flatMap((row) =>
        row.rows.length === 0 ? [] : [row, ...foldersOf(row.rows)],
    );
}

/**
 * Renders files as the folders they are in, on a TreeView.
 *
 * Folders come first, then files, by name with numbers in order. A press on a
 * folder, or Enter on it, opens or closes it. A press on a file chooses it. A
 * file with a `status` has its letter, and a deleted one is struck through.
 *
 * @example
 * <FileTree
 *     label="Changed files"
 *     files={[
 *         "README.md",
 *         { path: "src/main.ts", status: "modified", additions: 12 },
 *     ]}
 *     onSelect={(path) => open(path)}
 * />
 * @see {@link TreeView} Composes a tree by hand.
 */
export function FileTree({
    files,
    selected,
    defaultSelected,
    onSelect,
    defaultOpen = fileTreeProps.defaultOpen.default,
    collapseSingle = fileTreeProps.collapseSingle.default,
    statusLabels,
    className,
    ...props
}: FileTreePropsType): ReactElement {
    const [chosen, choose] = useValue({
        value: selected,
        defaultValue: defaultSelected ?? "",
    });
    // The folders that are not as they started, so that new ones start right.
    const [turned, setTurned] = useState<readonly string[]>([]);
    const changes = new Map(
        files.map((file) =>
            typeof file === "string"
                ? [file, { path: file }]
                : [file.path, file],
        ),
    );
    const rows = rowsOf(
        buildTreeFromPaths([...changes.keys()]),
        collapseSingle,
    );
    const folders = foldersOf(rows);
    const startsOpen = (folder: RowType): boolean =>
        typeof defaultOpen === "string"
            ? defaultOpen === "all"
            : folder.paths.some((path) => defaultOpen.includes(path));
    const expanded = folders
        .filter((folder) => startsOpen(folder) !== turned.includes(folder.path))
        .map((folder) => folder.path);
    const expand = (next: readonly string[]): void => {
        setTurned([
            // One that is away now, as in a search, comes back as it was.
            ...turned.filter(
                (path) => !folders.some((folder) => folder.path === path),
            ),
            ...folders
                .filter(
                    (folder) =>
                        next.includes(folder.path) !== startsOpen(folder),
                )
                .map((folder) => folder.path),
        ]);
    };

    /** Draws rows, and those inside each open folder. */
    const draw = (list: readonly RowType[]): ReactElement[] =>
        list.map((row) => {
            const folder = row.rows.length > 0;
            const file: FileTreeFileType | undefined = folder
                ? undefined
                : changes.get(row.path);
            const Icon = folder
                ? expanded.includes(row.path)
                    ? FolderOpen
                    : Folder
                : (icons[splitFileName(row.name).extension.toLowerCase()] ??
                  File);

            return (
                <TreeItem key={row.path} value={row.path}>
                    <TreeItemTrigger
                        className={fileTreePartClassName("row")}
                        icon={
                            <Icon
                                className={fileTreePartClassName("icon")}
                                aria-hidden="true"
                            />
                        }
                    >
                        <FileTreeLine
                            name={row.name}
                            file={file}
                            statusLabels={statusLabels}
                        />
                    </TreeItemTrigger>
                    {folder ? (
                        <TreeItemContent>{draw(row.rows)}</TreeItemContent>
                    ) : null}
                </TreeItem>
            );
        });

    return (
        <TreeView
            data-slot="file-tree"
            {...props}
            className={cn(fileTreeClassName(), className)}
            value={[chosen]}
            expanded={expanded}
            onExpandedChange={expand}
            onValueChange={(value) => {
                const path = value[0] as string;
                // A folder only opens or closes, which the TreeView does.
                if (!folders.some((folder) => folder.path === path)) {
                    choose(path);
                    onSelect?.(path);
                }
            }}
        >
            {draw(rows)}
        </TreeView>
    );
}

/** The words of a row: the name, and for a changed file what changed. */
function FileTreeLine({
    name,
    file,
    statusLabels,
}: {
    /** The name of the file or the folder. */
    readonly name: string;
    /** The file of the row, or none for a folder. */
    readonly file: FileTreeFileType | undefined;
    /** The word of each status. */
    readonly statusLabels: FileTreePropsType["statusLabels"];
}): ReactElement {
    const { status, additions, deletions } = file ?? {};

    return (
        <span className={fileTreePartClassName("line")}>
            {/* On a page read right to left, `.env` would end with its dot. */}
            <bdi
                className={fileTreePartClassName(
                    status === "deleted" ? "deletedName" : "name",
                )}
            >
                {name}
            </bdi>
            <span className={fileTreePartClassName("details")}>
                {file?.status === undefined &&
                additions === undefined &&
                deletions === undefined ? null : (
                    <VisuallyHidden>, </VisuallyHidden>
                )}
                {additions === undefined && deletions === undefined ? null : (
                    <span data-slot="file-tree-changes" dir="ltr">
                        {additions === undefined ? null : (
                            <span
                                className={fileTreePartClassName("additions")}
                            >
                                +{additions}{" "}
                            </span>
                        )}
                        {deletions === undefined ? null : (
                            <span
                                className={fileTreePartClassName("deletions")}
                            >
                                −{deletions}
                            </span>
                        )}
                    </span>
                )}
                {status === undefined ? null : (
                    <span
                        data-slot="file-tree-status"
                        data-state={status}
                        className={fileTreeStatusClassName(status)}
                    >
                        <span aria-hidden="true">
                            {status.charAt(0).toUpperCase()}
                        </span>
                        <VisuallyHidden>{` ${statusLabels?.[status] ?? status}`}</VisuallyHidden>
                    </span>
                )}
            </span>
        </span>
    );
}
