/**
 * The styled CodeDiff: `@sgx4u/code` compares the code and colors it, and this
 * draws the lines.
 */

import {
    Suspense,
    useMemo,
    useState,
    type ComponentPropsWithRef,
    type CSSProperties,
    type ReactElement,
    type ReactNode,
} from "react";
import { UnfoldVertical } from "lucide-react";
import { cn } from "linen-ui";
import {
    codeColorOf,
    type CodeBlockThemeType,
} from "../../code-block/core/code-block-definition.js";
import type { CodeBlockLanguageType } from "../../code-block/react/code-block-area.js";
import {
    CodeBlockControls,
    type CodeBlockLabelsType,
} from "../../code-block/react/code-block-controls.js";
import { CodeTheme } from "../../code-block/react/code-theme.js";
import {
    codeDiffClassName,
    codeDiffPartClassName,
    codeDiffProps,
    type CodeDiffViewType,
} from "../core/code-diff-definition.js";
import {
    getCodeDiffBlocks,
    toOneColumn,
    type CodeDiffRowType,
    type CodeDiffSideType,
} from "../core/code-diff-lines.js";

/** What a CodeDiff compares: two texts, or a patch that already did. */
type CodeDiffSourceType =
    | {
          /**
           * The code before the change. Left out for a new file.
           *
           * @defaultValue `""`
           */
          readonly before?: string;
          /**
           * The code after the change. Left out for a removed file.
           *
           * @defaultValue `""`
           */
          readonly after?: string;
          readonly patch?: undefined;
      }
    | {
          readonly before?: undefined;
          readonly after?: undefined;
          /**
           * The patch of one file, as `git diff` writes it, in place of `before`
           * and `after`. A patch of several files shows the first one.
           */
          readonly patch: string;
      };

/** The Props of a CodeDiff: its own, and every other one of a `div`. */
export type CodeDiffPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "children" | "aria-label"
> &
    CodeDiffSourceType &
    CodeBlockLabelsType & {
        /**
         * The language of the code, as that of a CodeBlock.
         * @defaultValue `"tsx"`
         */
        readonly language?: CodeBlockLanguageType | undefined;
        /** The name of the file, at the start of the line above the code. */
        readonly fileName?: string | undefined;
        /** What is at the end of that line, such as the Buttons that take the change or drop it. */
        readonly actions?: ReactNode;
        /**
         * The accessible name of the code.
         * @defaultValue `"Code changes"`
         */
        readonly label?: string | undefined;
        /**
         * How it is shown: `unified` in one column, or `split` with the code
         * before beside the code after.
         * @defaultValue `"unified"`
         */
        readonly view?: CodeDiffViewType | undefined;
        /**
         * How many unchanged lines stay above and below a change. The others fold
         * into a line that opens them. A patch has its own.
         * @defaultValue `3`
         */
        readonly contextLines?: number | undefined;
        /**
         * Whether lines of `before` and `after` that differ only in their spaces
         * are the same. A patch stays as it is.
         * @defaultValue `false`
         */
        readonly ignoreWhitespace?: boolean | undefined;
        /**
         * Gives the words of a folded part from the number of its lines.
         * @defaultValue `"12 unchanged lines"`
         */
        readonly gapLabel?: ((count: number) => string) | undefined;
        /**
         * Gives the words a screen reader hears for how many lines are added.
         * @defaultValue `"3 added"`
         */
        readonly addedLabel?: ((count: number) => string) | undefined;
        /**
         * Gives the words a screen reader hears for how many lines are removed.
         * @defaultValue `"3 removed"`
         */
        readonly removedLabel?: ((count: number) => string) | undefined;
        /**
         * Whether it has the buttons that open, wrap and copy the code. The copy
         * is the code after the change, or the patch.
         * @defaultValue `true`
         */
        readonly controls?: boolean | undefined;
        /**
         * Whether long lines start wrapped.
         * @defaultValue `false`
         */
        readonly defaultWrapped?: boolean | undefined;
        /**
         * The colors, as those of a CodeBlock.
         * @defaultValue `"light"`
         */
        readonly theme?: CodeBlockThemeType | undefined;
        /**
         * The colors in dark mode, as those of a CodeBlock.
         * @defaultValue `"dark"`
         */
        readonly darkTheme?: CodeBlockThemeType | undefined;
        /** The font of the code, as that of a CodeBlock. */
        readonly font?: string | undefined;
    };

/** The element of a line and its mark: a screen reader can say `del` and `ins`. */
const lineKinds = {
    equal: { Line: "span", mark: " " },
    delete: { Line: "del", mark: "-" },
    insert: { Line: "ins", mark: "+" },
} as const;

/** Renders one line of code, with its numbers and its mark before it. */
function DiffLine({
    kind,
    side,
    gutter,
    className,
}: {
    readonly kind: keyof typeof lineKinds;
    readonly side: CodeDiffSideType;
    /** The numbers, as wide as those of the other lines. */
    readonly gutter: string;
    readonly className?: string | undefined;
}): ReactElement {
    const { Line, mark } = lineKinds[kind];

    return (
        <Line
            data-slot="code-diff-line"
            data-kind={kind}
            data-gutter={`${gutter} ${mark}`}
            className={cn(
                codeDiffPartClassName("line"),
                kind !== "equal" && codeDiffPartClassName(kind),
                className,
            )}
        >
            {side.pieces.map((piece, index) => (
                <span
                    key={index}
                    className={cn(
                        piece.kind !== "plain" && codeColorOf(piece.kind),
                        piece.isChanged &&
                            codeDiffPartClassName(
                                kind === "delete"
                                    ? "deletedPiece"
                                    : "insertedPiece",
                            ),
                    )}
                >
                    {piece.text}
                </span>
            ))}
            {"\n"}
        </Line>
    );
}

/** Renders rows in one column, or side by side. */
function DiffLines({
    rows,
    view,
    digits,
}: {
    readonly rows: readonly CodeDiffRowType[];
    readonly view: CodeDiffViewType;
    /** How many digits the longest number has. */
    readonly digits: number;
}): ReactNode {
    /** Writes a number at the end of its column. */
    const pad = (side: CodeDiffSideType | undefined): string =>
        String(side?.lineNumber ?? "").padStart(digits);

    if (view === "unified")
        return toOneColumn(rows).map(({ type, first, second }) => {
            // A row has a side on at least one of the two.
            const side = (second ?? first) as CodeDiffSideType;

            return (
                <DiffLine
                    key={`${type}-${String(side.lineNumber)}`}
                    // One column has no "change" row left.
                    kind={type as Exclude<typeof type, "change">}
                    side={side}
                    gutter={`${pad(first)} ${pad(second)}`}
                />
            );
        });

    return rows.map(({ type, first, second }) =>
        [first, second].map((side, column) => {
            const className =
                column === 1
                    ? codeDiffPartClassName("secondColumn")
                    : undefined;
            const key = `${String(first?.lineNumber)}-${String(second?.lineNumber)}-${String(column)}`;
            const change = column === 0 ? "delete" : "insert";

            return side === undefined ? (
                <span
                    key={key}
                    className={cn(codeDiffPartClassName("none"), className)}
                />
            ) : (
                <DiffLine
                    key={key}
                    kind={type === "equal" ? "equal" : change}
                    side={side}
                    gutter={pad(side)}
                    className={className}
                />
            );
        }),
    );
}

/**
 * Renders the line that stands for unchanged ones. It is a button that shows
 * them, unless a patch left them out.
 */
function DiffGap({
    label,
    children,
}: {
    readonly label: string;
    /** The lines, or nothing when there are none to show. */
    readonly children: ReactNode;
}): ReactNode {
    const [isOpen, setIsOpen] = useState(false);
    if (isOpen) return children;

    if (children === undefined)
        return (
            <span
                data-slot="code-diff-gap"
                className={codeDiffPartClassName("gap")}
            >
                {label}
            </span>
        );

    return (
        <button
            type="button"
            data-slot="code-diff-gap"
            className={cn(
                codeDiffPartClassName("gap"),
                codeDiffPartClassName("gapButton"),
            )}
            onClick={(event) => {
                // The button goes away, so the focus moves to the code around it.
                event.currentTarget
                    .closest<HTMLElement>("[data-slot=code-diff-scroll]")
                    ?.focus({ preventScroll: true });
                setIsOpen(true);
            }}
        >
            <UnfoldVertical aria-hidden="true" />
            {label}
        </button>
    );
}

/**
 * Gives the key of a gap: where its lines are in the code before, and what they
 * are. So an opened one stays open only while it stands for the same lines.
 */
function keyOfGap(rows: readonly CodeDiffRowType[]): string {
    // An unchanged row is on both sides.
    const sides = rows.map(({ first }) => first as CodeDiffSideType);
    const texts = sides.map(({ pieces }) =>
        pieces.map(({ text }) => text).join(""),
    );

    return [sides[0]?.lineNumber, ...texts].join("\n");
}

/** Writes how many lines a gap stands for. */
function describeGap(count: number): string {
    return `${String(count)} unchanged ${count === 1 ? "line" : "lines"}`;
}

/**
 * Renders what changed in some code: the removed lines, the added ones, and the
 * words that differ in a line that was replaced.
 *
 * Give it the code before and after, or a patch. The numbers and the marks are
 * not copied with the code. The code reads left to right in every language.
 *
 * @example
 * <CodeDiff before={before} after={after} fileName="button.tsx" />
 * @example
 * <CodeDiff patch={patch} view="split" />
 * @example
 * <CodeDiff
 *     before={before}
 *     after={after}
 *     actions={<Button size="sm" onClick={accept}>Accept</Button>}
 * />
 * @see CodeBlock, for code that did not change.
 */
export function CodeDiff({
    before = "",
    after = "",
    patch,
    language = codeDiffProps.language.default,
    fileName,
    actions,
    label = codeDiffProps.label.default,
    view = codeDiffProps.view.default,
    contextLines = 3,
    ignoreWhitespace = false,
    gapLabel = describeGap,
    addedLabel = (count) => `${String(count)} added`,
    removedLabel = (count) => `${String(count)} removed`,
    controls = codeDiffProps.controls.default,
    defaultWrapped = false,
    theme,
    darkTheme = theme ?? "dark",
    font,
    expandLabel,
    wrapLabel,
    copyLabel,
    copiedLabel,
    className,
    style,
    ...props
}: CodeDiffPropsType): ReactElement {
    const [isExpanded, setIsExpanded] = useState(false);
    const [isWrapped, setIsWrapped] = useState(defaultWrapped);
    const blocks = useMemo(
        () =>
            getCodeDiffBlocks({
                before,
                after,
                patch,
                language,
                contextLines,
                ignoreWhitespace,
            }),
        [before, after, patch, language, contextLines, ignoreWhitespace],
    );
    const rows = blocks.flatMap((block) => block.rows);
    const digits = String(
        Math.max(
            0,
            ...rows.map(({ first, second }) =>
                Math.max(first?.lineNumber ?? 0, second?.lineNumber ?? 0),
            ),
        ),
    ).length;
    const isChanged = rows.filter(({ type }) => type !== "equal");
    const counts = {
        added: isChanged.filter(({ second }) => second !== undefined).length,
        removed: isChanged.filter(({ first }) => first !== undefined).length,
    };
    const gutter: CSSProperties & Record<"--gutter", number> = {
        "--gutter": view === "split" ? digits + 2 : digits * 2 + 3,
    };
    const fontStyle: CSSProperties & Record<"--code-font", string | undefined> =
        { "--code-font": font, ...style };

    return (
        <div
            data-slot="code-diff"
            data-view={view}
            {...props}
            data-code-theme={theme ?? "light"}
            data-code-dark-theme={darkTheme}
            className={cn(codeDiffClassName(), className)}
            style={fontStyle}
        >
            {[...new Set([theme ?? "light", darkTheme])].map((name) => (
                <Suspense key={name}>
                    <CodeTheme theme={name} withFont={font === undefined} />
                </Suspense>
            ))}
            <div
                data-slot="code-diff-header"
                className={cn(
                    // The class the themes of `@sgx4u/code` look for.
                    "code-block",
                    codeDiffPartClassName("header"),
                )}
            >
                {fileName !== undefined && (
                    // By itself, so the dot of `.env` is first in every page.
                    <bdi className={codeDiffPartClassName("name")}>
                        {fileName}
                    </bdi>
                )}
                <span className={codeDiffPartClassName("counts")}>
                    <span
                        role="img"
                        // The sign is before the number in every page.
                        dir="ltr"
                        aria-label={addedLabel(counts.added)}
                        className={codeDiffPartClassName("added")}
                    >
                        +{counts.added}
                    </span>
                    <span
                        role="img"
                        // The sign is before the number in every page.
                        dir="ltr"
                        aria-label={removedLabel(counts.removed)}
                        className={codeDiffPartClassName("removed")}
                    >
                        −{counts.removed}
                    </span>
                </span>
                {(controls || actions !== undefined) && (
                    <span className={codeDiffPartClassName("controls")}>
                        {controls && (
                            <CodeBlockControls
                                code={patch ?? after}
                                expanded={isExpanded}
                                onExpandedChange={setIsExpanded}
                                wrapped={isWrapped}
                                onWrappedChange={setIsWrapped}
                                expandLabel={expandLabel}
                                wrapLabel={wrapLabel}
                                copyLabel={copyLabel}
                                copiedLabel={copiedLabel}
                            />
                        )}
                        {actions}
                    </span>
                )}
            </div>
            <div
                data-slot="code-diff-scroll"
                role="region"
                aria-label={label}
                tabIndex={0}
                dir="ltr"
                className={cn(
                    codeDiffPartClassName("scroll"),
                    !isExpanded && codeDiffPartClassName("scrollShort"),
                )}
            >
                <pre
                    data-slot="code-diff-lines"
                    className={cn(
                        "code-block",
                        codeDiffPartClassName("pre"),
                        isWrapped && codeDiffPartClassName("preWrapped"),
                        isWrapped &&
                            view === "split" &&
                            codeDiffPartClassName("splitWrapped"),
                    )}
                >
                    <code
                        data-slot="code-diff-code"
                        className={codeDiffPartClassName(view)}
                        style={gutter}
                    >
                        {blocks.map((block, index) => {
                            const lines = (
                                <DiffLines
                                    key={index}
                                    rows={block.rows}
                                    view={view}
                                    digits={digits}
                                />
                            );

                            return block.type === "lines" ? (
                                lines
                            ) : (
                                <DiffGap
                                    key={
                                        // A gap of a patch has no lines to open.
                                        block.rows.length > 0
                                            ? keyOfGap(block.rows)
                                            : index
                                    }
                                    label={gapLabel(block.count)}
                                >
                                    {block.rows.length > 0 ? lines : undefined}
                                </DiffGap>
                            );
                        })}
                    </code>
                </pre>
            </div>
        </div>
    );
}
