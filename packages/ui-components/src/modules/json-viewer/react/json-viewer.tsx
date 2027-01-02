/** The JsonViewer: a value as a TreeView, in the colors of the CodeBlock. */

import {
    Suspense,
    useState,
    type ComponentPropsWithRef,
    type ReactElement,
    type ReactNode,
} from "react";
import { truncate } from "@sgx4u/string";
import { toggleItem } from "@sgx4u/array";
import { cn } from "linen-ui";
import { useCopy } from "linen-ui/react";
import { Braces, Copy, FoldVertical, UnfoldVertical } from "lucide-react";
import {
    jsonViewerPartClassName,
    jsonViewerProps,
} from "../core/json-viewer-definition.js";
import {
    entriesOf,
    jsonKindOf,
    jsonPathOf,
    jsonTextOf,
    openPathsOf,
    rangeSizeOf,
    type JsonKindType,
} from "../core/json.js";
import { codeColorOf } from "../../../elements/code-block/core/code-block-definition.js";
import { CodeTheme } from "../../../elements/code-block/react/code-theme.js";
import { Icon } from "../../../elements/icon/react/icon.js";
import { MessageAction } from "../../../elements/message/react/message-actions.js";
import {
    TreeItem,
    TreeItemContent,
    TreeItemTrigger,
} from "../../../elements/tree-view/react/tree-item.js";
import { TreeView } from "../../../elements/tree-view/react/tree-view.js";
import { VisuallyHidden } from "../../../elements/visually-hidden/react/visually-hidden.js";

/** The words a JsonViewer says itself. */
export type JsonViewerLabelsType = {
    /**
     * How many things a closed array or object holds.
     * @defaultValue `(count) => `${count} items``, with `item` for one
     */
    readonly items?: (count: number) => string;
    /**
     * The name of the button that copies the value of a row.
     * @defaultValue `"Copy value"`
     */
    readonly copyValue?: string;
    /**
     * The name of the button that copies the path of a row.
     * @defaultValue `"Copy path"`
     */
    readonly copyPath?: string;
    /**
     * What a button says for a moment after it copied.
     * @defaultValue `"Copied"`
     */
    readonly copied?: string;
    /**
     * The name of the button that shows all of a long string.
     * @defaultValue `"Show all"`
     */
    readonly showAll?: string;
    /**
     * The name of the button that shortens a long string again.
     * @defaultValue `"Show less"`
     */
    readonly showLess?: string;
    /**
     * What stands for a value that is inside itself.
     * @defaultValue `"Circular"`
     */
    readonly circular?: string;
};

/** The Props of a JsonViewer, and every other one of a `div`. */
export type JsonViewerPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "children"
> & {
    /**
     * The value to show: what JSON holds, and also `undefined`, a `bigint` and a
     * `Date`.
     */
    readonly value: unknown;
    /**
     * How many levels of arrays and objects start open. `0` closes all, and
     * `Infinity` opens all but the ranges of long lists.
     * @defaultValue `1`
     */
    readonly defaultExpandedDepth?: number | undefined;
    /**
     * The accessible name of the tree.
     * @defaultValue `"JSON"`
     */
    readonly label?: string | undefined;
    /** The words it says itself, for another language. */
    readonly labels?: JsonViewerLabelsType | undefined;
};

/** The color of each kind of value in the code themes. */
const colors: Readonly<Record<JsonKindType, string>> = {
    array: "",
    object: "",
    string: codeColorOf("string"),
    number: codeColorOf("number"),
    bigint: codeColorOf("number"),
    boolean: codeColorOf("constant"),
    null: codeColorOf("constant"),
    undefined: codeColorOf("constant"),
    date: codeColorOf("type"),
    other: codeColorOf("function"),
};

/** How many letters of a string are shown, with its two quotes. */
const shortLength = 82;

/** The words of a value that holds nothing, as they are written in code. */
function textOfValue(value: unknown, kind: JsonKindType): string {
    if (kind === "string") return JSON.stringify(value);
    if (kind === "bigint") return `${String(value)}n`;
    if (kind === "date") {
        const date = value as Date;

        return Number.isNaN(date.getTime())
            ? "Invalid Date"
            : date.toISOString();
    }
    if (kind === "other") {
        return typeof value === "function" ? "function" : String(value);
    }

    return String(value);
}

/**
 * Renders a small button that copies a text made when it is pressed, and says
 * for a moment that it did.
 */
function JsonCopy({
    text,
    label,
    copiedLabel,
    children,
}: {
    readonly text: () => string;
    readonly label: string;
    readonly copiedLabel: string;
    readonly children: ReactNode;
}): ReactElement {
    const [isCopied, copy] = useCopy();

    return (
        <>
            <MessageAction
                label={isCopied ? copiedLabel : label}
                onClick={() => copy(text())}
            >
                {isCopied ? (
                    <Icon name="check" className="size-3.5" />
                ) : (
                    children
                )}
            </MessageAction>
            <VisuallyHidden role="status">
                {isCopied ? copiedLabel : ""}
            </VisuallyHidden>
        </>
    );
}

/**
 * Renders a value as a tree whose arrays and objects open and close.
 *
 * Each row has its key and its value in the colors of a CodeBlock; a closed
 * array or object says how much it holds. The row under the pointer or with
 * focus has buttons that copy its value and its path, which the Tab key reaches
 * from the row. A string over 80 letters, counted as JSON writes them, is
 * shortened; its button, or a press on the row, shows all of it, and selecting
 * some of it leaves it as it is. A list of more than 100 is split into ranges. A
 * value inside itself is not gone into.
 * The keys are those of a TreeView, and it reads left to right in every page.
 *
 * @example
 * <JsonViewer value={{ name: "button", tags: ["form"] }} />
 */
export function JsonViewer({
    value,
    defaultExpandedDepth = jsonViewerProps.defaultExpandedDepth.default,
    label = jsonViewerProps.label.default,
    labels = {},
    className,
    ...props
}: JsonViewerPropsType): ReactElement {
    const {
        items = (count: number) =>
            count === 1 ? "1 item" : `${String(count)} items`,
        copyValue = "Copy value",
        copyPath = "Copy path",
        copied = "Copied",
        showAll = "Show all",
        showLess = "Show less",
        circular = "Circular",
    } = labels;
    // Ids are paths after a `$`, so the root has one too.
    const [expanded, setExpanded] = useState<readonly string[]>(() =>
        openPathsOf(value, defaultExpandedDepth).map((path) => `$${path}`),
    );
    // The long strings that are shown in full.
    const [full, setFull] = useState<readonly string[]>([]);

    /** The buttons of a row, which a press does not open or choose it by. */
    const actions = (inside: unknown, path: string): ReactElement => (
        <span
            data-slot="json-viewer-actions"
            className={jsonViewerPartClassName("actions")}
            onClick={(event) => {
                event.stopPropagation();
            }}
        >
            <JsonCopy
                text={() => jsonTextOf(inside)}
                label={copyValue}
                copiedLabel={copied}
            >
                <Copy />
            </JsonCopy>
            {path !== "" && (
                <JsonCopy
                    text={() => path}
                    label={copyPath}
                    copiedLabel={copied}
                >
                    <Braces />
                </JsonCopy>
            )}
        </span>
    );

    /** The rows of the places `from` to `to` of an array or an object. */
    const rows = (
        holder: unknown,
        path: string,
        from: number,
        to: number,
        above: readonly unknown[],
    ): ReactNode => {
        const { keyAt } = entriesOf(holder);
        const size = rangeSizeOf(to - from);
        if (size > 1) {
            return Array.from(
                { length: Math.ceil((to - from) / size) },
                (_, range) => {
                    const start = from + range * size;
                    const end = Math.min(start + size, to);
                    // By its full size, so the last one stays open as it grows.
                    const id = `$${path}:${String(start)}-${String(start + size)}`;

                    return (
                        <TreeItem key={id} value={id}>
                            <TreeItemTrigger
                                className={jsonViewerPartClassName("row")}
                            >
                                <span
                                    className={jsonViewerPartClassName("muted")}
                                >
                                    {`[${String(start)} … ${String(end - 1)}]`}
                                </span>
                            </TreeItemTrigger>
                            <TreeItemContent>
                                {expanded.includes(id) ? (
                                    rows(holder, path, start, end, above)
                                ) : (
                                    <li />
                                )}
                            </TreeItemContent>
                        </TreeItem>
                    );
                },
            );
        }

        return Array.from({ length: to - from }, (_, place) => {
            const key = keyAt(from + place);

            return row(
                (holder as Record<string | number, unknown>)[key],
                jsonPathOf(path, key),
                key,
                above,
            );
        });
    };

    /** One row, and the rows inside it while it is open. */
    const row = (
        inside: unknown,
        path: string,
        key: string | number | undefined,
        above: readonly unknown[],
    ): ReactElement => {
        const id = `$${path}`;
        const kind = jsonKindOf(inside);
        const { count } = entriesOf(inside);
        const isCircular = above.includes(inside);
        const holds = count > 0 && !isCircular;
        const open = holds && expanded.includes(id);
        const text =
            kind === "array" || kind === "object"
                ? ""
                : textOfValue(inside, kind);
        // It counts letters as a reader does, and not by the length of the text.
        const short =
            kind === "string"
                ? truncate({ text, maximumLength: shortLength, omission: "…" })
                : text;
        const isLong = short !== text;
        const isFull = isLong && full.includes(id);
        const [left, right] = kind === "array" ? ["[", "]"] : ["{", "}"];

        /** Shows all of a long string, or shortens it again. */
        const toggleFull = (): void => {
            setFull(toggleItem({ array: full, item: id }));
        };

        return (
            <TreeItem key={id} value={id}>
                <TreeItemTrigger
                    className={jsonViewerPartClassName("row")}
                    onClick={(event) => {
                        // A drag that selects some of it ends in a click, and a
                        // key in one with no detail.
                        const isSelecting =
                            event.detail > 0 &&
                            getSelection()?.isCollapsed === false;
                        if (isLong && !isSelecting) toggleFull();
                    }}
                    icon={
                        <>
                            {!holds && (
                                <span
                                    className={jsonViewerPartClassName("spacer")}
                                    aria-hidden="true"
                                />
                            )}
                            {actions(inside, path)}
                            {isLong && (
                                <span
                                    className={jsonViewerPartClassName("more")}
                                    onClick={(event) => {
                                        event.stopPropagation();
                                    }}
                                >
                                    <MessageAction
                                        label={isFull ? showLess : showAll}
                                        onClick={toggleFull}
                                    >
                                        {isFull ? (
                                            <FoldVertical />
                                        ) : (
                                            <UnfoldVertical />
                                        )}
                                    </MessageAction>
                                </span>
                            )}
                        </>
                    }
                >
                    {key !== undefined && (
                        <>
                            <span className={codeColorOf("property")}>
                                {key}
                            </span>
                            {": "}
                        </>
                    )}
                    {isCircular ? (
                        <span className={jsonViewerPartClassName("muted")}>
                            {circular}
                        </span>
                    ) : kind === "array" || kind === "object" ? (
                        <>
                            {open
                                ? left
                                : holds
                                  ? `${left}…${right}`
                                  : left + right}
                            {holds && !open && (
                                <span
                                    className={cn(
                                        "ms-2",
                                        jsonViewerPartClassName("muted"),
                                    )}
                                >
                                    {items(count)}
                                </span>
                            )}
                        </>
                    ) : (
                        <span className={colors[kind]}>
                            {isFull ? text : short}
                        </span>
                    )}
                </TreeItemTrigger>
                {holds && (
                    <TreeItemContent>
                        {open ? (
                            rows(inside, path, 0, count, [...above, inside])
                        ) : (
                            // Never drawn: it gives the item its arrow.
                            <li />
                        )}
                    </TreeItemContent>
                )}
            </TreeItem>
        );
    };

    return (
        <div
            data-slot="json-viewer"
            {...props}
            dir="ltr"
            data-code-theme="light"
            data-code-dark-theme="dark"
            className={cn(jsonViewerPartClassName("box"), className)}
        >
            <Suspense>
                <CodeTheme theme="light" />
            </Suspense>
            <Suspense>
                <CodeTheme theme="dark" />
            </Suspense>
            <div
                // The class the themes of `@sgx4u/code` look for.
                className={cn("code-block", jsonViewerPartClassName("tree"))}
            >
                <TreeView
                    label={label}
                    expanded={expanded}
                    onExpandedChange={setExpanded}
                    className={jsonViewerPartClassName("list")}
                >
                    {row(value, "", undefined, [])}
                </TreeView>
            </div>
        </div>
    );
}
