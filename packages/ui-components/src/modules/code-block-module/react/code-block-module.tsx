/**
 * The module of the CodeBlock: several files in one block, with a tab for each.
 * A CodeBlock Node in a Page document renders through it, as one block.
 */

import {
    useState,
    type CSSProperties,
    type ReactElement,
    type ReactNode,
} from "react";
import type { CodeTokenKindType } from "@sgx4u/code";
import { cn } from "linen-ui";
import { useValue } from "linen-ui/react";
import {
    Braces,
    CodeXml,
    Database,
    FileCode,
    Paintbrush,
    Terminal,
    type LucideIcon,
} from "lucide-react";
import { codeColorOf } from "../../../elements/code-block/core/code-block-definition.js";
import { CodeBlockArea } from "../../../elements/code-block/react/code-block-area.js";
import { CodeBlockControls } from "../../../elements/code-block/react/code-block-controls.js";
import {
    CodeBlock,
    type CodeBlockPropsType,
} from "../../../elements/code-block/react/code-block.js";
import { TabPanel } from "../../../elements/tabs/react/tab-panel.js";
import {
    Tab,
    TabList,
    Tabs,
    type TabsPropsType,
} from "../../../elements/tabs/react/tabs.js";

/** One file of a `CodeBlockModule`: its code, and its tab. */
export type CodeBlockModuleFileType = Pick<
    CodeBlockPropsType,
    "code" | "language" | "markedLines"
> & {
    /** The words of the tab, different from the others. */
    readonly name: string;
    /**
     * A picture before the name. `null` draws none. Left out, it is the one of
     * the language.
     */
    readonly icon?: ReactNode;
};

/** The Props of several files: those of a `Tabs`, and the files. */
export type CodeBlockModuleFilesPropsType = Omit<
    TabsPropsType,
    "children" | "orientation" | "variant"
> & {
    /**
     * The files, in order. The first one starts chosen, unless `defaultValue`
     * has the name of another. Without a `value` it is also the chosen one when
     * the file that was chosen goes away.
     */
    readonly files: readonly CodeBlockModuleFileType[];
    /**
     * The accessible name of the row of tabs.
     * @defaultValue `"Files"`
     */
    readonly filesLabel?: string | undefined;
    /** More Props for the CodeBlock of every file, such as `lineNumbers`. */
    readonly codeProps?: Omit<CodeBlockPropsType, "code" | "label"> | undefined;
};

/** The Props of a `CodeBlockModule`: `files`, or those of one CodeBlock. */
export type CodeBlockModulePropsType =
    | CodeBlockModuleFilesPropsType
    | (CodeBlockPropsType & {
          /** Left out: `code` is the only file, and there is no tab. */
          readonly files?: never;
      });

/**
 * The icon of each language, by every name `@sgx4u/code` takes for it, and the
 * kind of code whose color it has.
 */
const languageIcons: Readonly<
    Record<string, readonly [icon: LucideIcon, kind: CodeTokenKindType]>
> = {
    css: [Paintbrush, "property"],
    scss: [Paintbrush, "property"],
    json: [Braces, "number"],
    jsonc: [Braces, "number"],
    json5: [Braces, "number"],
    yaml: [Braces, "number"],
    yml: [Braces, "number"],
    bash: [Terminal, "string"],
    sh: [Terminal, "string"],
    shell: [Terminal, "string"],
    zsh: [Terminal, "string"],
    powershell: [Terminal, "string"],
    pwsh: [Terminal, "string"],
    ps: [Terminal, "string"],
    ps1: [Terminal, "string"],
    psm1: [Terminal, "string"],
    sql: [Database, "type"],
    html: [CodeXml, "tag"],
    htm: [CodeXml, "tag"],
    xml: [CodeXml, "tag"],
    svg: [CodeXml, "tag"],
};

/** Renders the icon of a file, by its language. */
function FileIcon({
    language = "tsx",
}: Pick<CodeBlockModuleFileType, "language">): ReactElement {
    const [Icon, kind] = languageIcons[language.toLowerCase()] ?? [
        FileCode,
        "function",
    ];

    return (
        <Icon aria-hidden="true" className={cn("size-4", codeColorOf(kind))} />
    );
}

/**
 * Renders a header with a tab for each file and the buttons, over the code of
 * the chosen one. The chosen tab has the background of the code, so they are one.
 */
function CodeFiles({
    files,
    filesLabel = "Files",
    codeProps = {},
    value: valueProp,
    defaultValue,
    onValueChange,
    className,
    style,
    ...props
}: CodeBlockModuleFilesPropsType): ReactElement {
    const {
        controls = true,
        defaultWrapped = false,
        expandLabel,
        wrapLabel,
        copyLabel,
        copiedLabel,
        ...code
    } = codeProps;
    const { theme, darkTheme = theme ?? "dark", font } = code;
    const fontStyle: CSSProperties & Record<"--code-font", string | undefined> =
        { "--code-font": font, ...style };
    const firstName = files[0]?.name ?? "";
    const [held, setValue] = useValue({
        value: valueProp,
        defaultValue: defaultValue ?? firstName,
        onChange: onValueChange,
    });
    // The files may come later, or change.
    const isShown =
        valueProp !== undefined || files.some(({ name }) => name === held);
    const value = isShown ? held : firstName;
    const [isExpanded, setIsExpanded] = useState(false);
    const [isWrapped, setIsWrapped] = useState(defaultWrapped);

    return (
        <Tabs
            data-slot="code-block-files"
            {...props}
            value={value}
            onValueChange={setValue}
            data-code-theme={theme ?? "light"}
            data-code-dark-theme={darkTheme}
            className={cn("gap-0 overflow-hidden rounded-xl border", className)}
            style={fontStyle}
        >
            <div
                data-slot="code-block-header"
                className="code-block relative flex items-end gap-2 overflow-visible rounded-none bg-[color-mix(in_oklab,currentColor_7%,var(--code-background))] p-0 ps-2 pe-1.5 pbs-1.5 [--hint-color:color-mix(in_oklab,currentColor_7%,var(--code-background))] after:absolute after:inset-x-0 after:bottom-0 after:border-b after:border-current/15"
            >
                <TabList
                    label={filesLabel}
                    className="z-1 min-w-0 shrink rounded-none bg-transparent p-0 [--hint-color:inherit] *:data-[slot=scroll-area-hint]:border-b *:data-[slot=scroll-area-hint]:border-current/15 *:data-[slot=scroll-area-hint]:text-inherit *:data-[slot=tab-marker]:rounded-t-md *:data-[slot=tab-marker]:rounded-b-none *:data-[slot=tab-marker]:border *:data-[slot=tab-marker]:border-b-0 *:data-[slot=tab-marker]:border-current/15 *:data-[slot=tab-marker]:bg-(--code-background) *:data-[slot=tab-marker]:shadow-none"
                >
                    {files.map(({ name, language, icon }) => (
                        <Tab
                            key={name}
                            value={name}
                            className="min-h-9 rounded-t-md rounded-b-none text-[color-mix(in_oklab,currentColor_75%,transparent)] hover:text-inherit aria-selected:text-inherit not-supports-[anchor-scope:--tab]:aria-selected:bg-(--code-background)"
                        >
                            {icon === undefined ? (
                                <FileIcon
                                    language={language ?? code.language}
                                />
                            ) : (
                                icon
                            )}
                            {/* By itself, so the dot of `.env` is first in every page. */}
                            <bdi>{name}</bdi>
                        </Tab>
                    ))}
                </TabList>
                {controls && (
                    <CodeBlockControls
                        code={
                            files.find(({ name }) => name === value)?.code ?? ""
                        }
                        copyOnly={controls === "copy"}
                        expanded={isExpanded}
                        onExpandedChange={setIsExpanded}
                        wrapped={isWrapped}
                        onWrappedChange={setIsWrapped}
                        expandLabel={expandLabel}
                        wrapLabel={wrapLabel}
                        copyLabel={copyLabel}
                        copiedLabel={copiedLabel}
                        className="ms-auto mbe-1 bg-transparent"
                    />
                )}
            </div>
            {files.map(({ name, icon: _icon, ...file }) => (
                <TabPanel key={name} value={name}>
                    <CodeBlockArea
                        data-slot="code-block"
                        {...code}
                        {...file}
                        language={file.language ?? code.language}
                        markedLines={file.markedLines ?? code.markedLines}
                        label={name}
                        expanded={isExpanded}
                        wrapped={isWrapped}
                        className={cn(
                            "rounded-none border-0 has-[>pre:focus-visible]:-outline-offset-2",
                            codeProps.className,
                        )}
                    />
                </TabPanel>
            ))}
        </Tabs>
    );
}

/**
 * Renders the code of several files in one block, with a tab for each. With
 * `code` in place of `files` it is a CodeBlock. The header and the code have the
 * colors and the font of one theme.
 *
 * @example
 * <CodeBlockModule
 *     files={[
 *         { name: "button.tsx", code: button, markedLines: "3" },
 *         { name: "theme.css", code: theme, language: "css" },
 *     ]}
 *     codeProps={{ lineNumbers: true }}
 * />
 * @see {@link CodeBlock} The code of one file.
 */
export function CodeBlockModule(props: CodeBlockModulePropsType): ReactElement {
    return props.files === undefined ? (
        <CodeBlock {...props} />
    ) : (
        <CodeFiles {...props} />
    );
}
