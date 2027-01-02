/**
 * The Part of the CodeBlock that shows the code: a region that scrolls, with the
 * lines that `@sgx4u/code` colors.
 */

import {
    Suspense,
    useMemo,
    type ComponentPropsWithRef,
    type CSSProperties,
    type ReactElement,
} from "react";
import { tokenizeCode, type CodeLanguageType } from "@sgx4u/code";
import { cn } from "linen-ui";
import {
    codeBlockClassName,
    codeBlockPartClassName,
    codeBlockProps,
    codeColorOf,
    isLineMarked,
    type CodeBlockThemeType,
} from "../core/code-block-definition.js";
import { CodeTheme } from "./code-theme.js";

/** A language with colors, or the name of any other one. */
export type CodeBlockLanguageType = CodeLanguageType | (string & {});

/** The Props of a CodeBlockArea: its own, and every other one of a `div`. */
export type CodeBlockAreaPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "role" | "aria-label" | "dangerouslySetInnerHTML"
> & {
    /** The code, which is shown as it is written. */
    readonly code: string;
    /**
     * The language of the code, by its name or a short form such as `ts`, `py`
     * or `bash`. Code in a language it does not know has no colors.
     * @defaultValue `"tsx"`
     */
    readonly language?: CodeBlockLanguageType | undefined;
    /**
     * The accessible name of the block.
     * @defaultValue `"Code"`
     */
    readonly label?: string | undefined;
    /**
     * Whether each line has its number before it. The numbers are not copied.
     * @defaultValue `false`
     */
    readonly lineNumbers?: boolean | undefined;
    /**
     * The lines to mark: numbers from 1 and ranges, with commas between, such
     * as `"2, 4-6"`.
     */
    readonly markedLines?: string | undefined;
    /**
     * The colors. `light`, `paper`, `rose`, `frost` and `sage` are light, and
     * `dark`, `midnight`, `forest`, `sunset` and `contrast` are dark. It has them
     * in dark mode too, unless there is a `darkTheme`. Left out, they are `light`,
     * and `dark` in dark mode.
     * @defaultValue `"light"`
     */
    readonly theme?: CodeBlockThemeType | undefined;
    /**
     * The colors in dark mode, which is inside `.dark`: any value of `theme`.
     * Left out, they are those of `theme`, or `dark` without one.
     * @defaultValue `"dark"`
     */
    readonly darkTheme?: CodeBlockThemeType | undefined;
    /**
     * The font of the code, such as `"JetBrains Mono"`, or a CSS list of fonts,
     * such as `"var(--font-code), monospace"`. The app loads it, and
     * `"monospace"` is the reader's own. Left out, the font is Fira Code, which
     * the reader's browser loads from Google Fonts.
     */
    readonly font?: string | undefined;
    /**
     * Whether it is as high as its code. Otherwise long code scrolls.
     * @defaultValue `false`
     */
    readonly expanded?: boolean | undefined;
    /**
     * Whether long lines wrap. Otherwise they scroll.
     * @defaultValue `false`
     */
    readonly wrapped?: boolean | undefined;
};

/**
 * Renders the lines of some code, each with its line break in it. A marked line
 * is a `mark`.
 */
function CodeLines({
    lines,
    markedLines,
}: {
    readonly lines: ReturnType<typeof tokenizeCode>;
    readonly markedLines: string | undefined;
}): ReactElement[] {
    return lines.map((pieces, index) => {
        const isMarked =
            markedLines !== undefined && isLineMarked(markedLines, index + 1);
        const Line = isMarked ? "mark" : "span";

        return (
            <Line
                key={index}
                className={
                    isMarked ? codeBlockPartClassName("marked") : undefined
                }
            >
                {pieces.map(({ type, text }, place) =>
                    type === "plain" ? (
                        text
                    ) : (
                        <span key={place} className={codeColorOf(type)}>
                            {text}
                        </span>
                    ),
                )}
                {index < lines.length - 1 && "\n"}
            </Line>
        );
    });
}

/**
 * Renders the code of a CodeBlock with no button. The `children` come after it,
 * inside the region. The code takes focus, so the arrow keys scroll it.
 *
 * @example
 * <CodeBlockArea code={code} expanded={isExpanded} wrapped={isWrapped} />
 * @see {@link CodeBlock} The code with its buttons.
 */
export function CodeBlockArea({
    code,
    language = codeBlockProps.language.default,
    label = codeBlockProps.label.default,
    lineNumbers = codeBlockProps.lineNumbers.default,
    markedLines,
    theme,
    darkTheme = theme ?? "dark",
    font,
    expanded = false,
    wrapped = false,
    tabIndex = 0,
    className,
    style,
    children,
    ...props
}: CodeBlockAreaPropsType): ReactElement {
    // The line break that ends a file starts no line of its own.
    const lines = useMemo(
        () => tokenizeCode({ code: code.replace(/\r?\n$/, ""), language }),
        [code, language],
    );
    const digits: CSSProperties & Record<"--digits", number> = {
        "--digits": String(lines.length).length,
    };
    const fontStyle: CSSProperties & Record<"--code-font", string | undefined> =
        {
            "--code-font": font,
            ...style,
        };

    return (
        <div
            data-slot="code-block-area"
            {...props}
            role="region"
            aria-label={label}
            data-code-theme={theme ?? "light"}
            data-code-dark-theme={darkTheme}
            className={cn(codeBlockClassName(expanded), className)}
            style={fontStyle}
        >
            <Suspense>
                <CodeTheme
                    theme={theme ?? "light"}
                    withFont={font === undefined}
                />
            </Suspense>
            {darkTheme !== theme && (
                <Suspense>
                    <CodeTheme
                        theme={darkTheme}
                        withFont={font === undefined}
                    />
                </Suspense>
            )}
            <pre
                data-slot="code-block-pre"
                // It scrolls long lines, and hands up and down to the region.
                tabIndex={tabIndex}
                dir="ltr"
                className={cn(
                    // The class the themes of `@sgx4u/code` look for.
                    "code-block",
                    codeBlockPartClassName("pre"),
                    wrapped && codeBlockPartClassName("preWrapped"),
                )}
            >
                <code
                    data-slot="code-block-code"
                    className={cn(
                        codeBlockPartClassName("code"),
                        wrapped && codeBlockPartClassName("codeWrapped"),
                        lineNumbers &&
                            codeBlockPartClassName("codeWithNumbers"),
                    )}
                    style={lineNumbers ? digits : undefined}
                >
                    <CodeLines lines={lines} markedLines={markedLines} />
                </code>
            </pre>
            {children}
        </div>
    );
}
