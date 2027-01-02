import "server-only";

import {
    type ComponentProps,
    type ElementType,
    Fragment,
    isValidElement,
    type ReactElement,
    type ReactNode,
} from "react";

import { CommandTabs } from "@/app/_components/site/CommandTabs";
import { SiteLink } from "@/app/_components/site/SiteLink";
import { SiteText } from "@/app/_components/site/SiteText";
import { CodeBlock } from "@/components/ui/code-block";
import { CodeBlockModule } from "@/components/ui/code-block-module";
import { List, ListItem } from "@/components/ui/list";
import { Table, TableCell, TableHead, TableRow } from "@/components/ui/table";
import { TextFormat } from "@/components/ui/text-format";
import { URLS } from "@/constants/url.constant";
import { AgentPageDemo } from "../agent-pages/_components/AgentPageDemo";
import { Example } from "../elements/[name]/_components/Example";
import { Palette } from "../colors/_components/Palette";
import {
    SIZES,
    SizesSample,
    SPACES,
    SpacesSample,
} from "../design-guide/_components/Samples";
import { ManualFiles } from "../elements/[name]/_components/ManualFiles";

/** A piece of a page: a heading, or a text as Markdown. */
export type PageBlockType =
    | { type: "heading"; level: 1 | 2 | 3; id: string; text: string }
    | { type: "text"; text: string };

type ElementWithPropsType = ReactElement<Record<string, unknown>>;

/** A file of a component that shows several, by its place or its name. */
type FileType = {
    path?: string;
    name?: string;
    code: string;
    language?: string;
};

/** The levels of the texts that are headings. */
const HEADING_LEVELS: Record<string, 1 | 2 | 3 | undefined> = {
    heading: 1,
    title: 2,
    subtitle: 3,
};

/** Tells whether a component runs in the browser, so it cannot be called here. */
function isClient(type: unknown): boolean {
    return (
        (type as { $$typeof?: unknown }).$$typeof ===
        Symbol.for("react.client.reference")
    );
}

/** Tells whether a component runs on the server, so what it draws can be read. */
function isServer(
    type: unknown,
): type is (props: object) => ReactNode | Promise<ReactNode> {
    return typeof type === "function" && !isClient(type);
}

/** Lists the elements in a node, with those of arrays and fragments. */
function listNodes(node: ReactNode): Array<ReactNode> {
    if (Array.isArray(node))
        return node.flatMap((one: ReactNode) => listNodes(one));
    if (
        isValidElement<{ children?: ReactNode }>(node) &&
        node.type === Fragment
    )
        return listNodes(node.props.children);

    return [node];
}

/** Gives a node as one line of Markdown. */
function toLine(node: ReactNode): string {
    return listNodes(node)
        .map((one) => {
            if (typeof one === "string" || typeof one === "number")
                return String(one);
            if (!isValidElement(one)) return "";

            const { type, props } = one as ElementWithPropsType;
            const text = toLine(props["children"] as ReactNode);
            if (type === SiteLink) {
                // The text is read away from the website, so a link is whole.
                const href = String(props["href"]);
                const base = href.startsWith("/") ? URLS.BASE : "";
                return `[${text.trim()}](${base}${href})`;
            }
            if (type === TextFormat) return `**${text}**`;
            // A list in an item has lines of its own.
            if (type === List) return "";
            if (type === SiteText && props["as"] !== "span") return `${text} `;
            return text;
        })
        .join("")
        .replaceAll(/\s+/g, " ");
}

/** Finds every element of one of the types in a node. */
function findAll(
    node: ReactNode,
    types: Array<ElementType>,
): Array<ElementWithPropsType> {
    return listNodes(node).flatMap((one) => {
        if (!isValidElement(one)) return [];

        const element = one as ElementWithPropsType;
        if (types.includes(element.type as ElementType)) return [element];
        return findAll(element.props["children"] as ReactNode, types);
    });
}

/** Gives a table as Markdown. Its first row holds the titles. */
function toTable(node: ReactNode): string {
    const rows = findAll(node, [TableRow]).map(
        ({ props }) =>
            `| ${findAll(props["children"] as ReactNode, [TableHead, TableCell])
                .map((cell) =>
                    toLine(cell.props["children"] as ReactNode)
                        .trim()
                        .replaceAll("|", "\\|"),
                )
                .join(" | ")} |`,
    );
    const columns = (rows[0]?.match(/(?<!\\)\|/g)?.length ?? 1) - 1;

    return [rows[0], `|${" --- |".repeat(columns)}`, ...rows.slice(1)].join("\n");
}

/** Writes code between the fences of Markdown. */
function toFence(code: string, language = "tsx"): string {
    return `\`\`\`${language}\n${code.trim()}\n\`\`\``;
}

/** Lists what a node shows, in order. A section gives its id to its first heading. */
async function walk(
    node: ReactNode,
    sectionId = "",
): Promise<Array<PageBlockType>> {
    const blocks: Array<PageBlockType> = [];
    let id = sectionId;

    for (const one of listNodes(node)) {
        if (!isValidElement(one)) continue;

        const { type, props } = one as ElementWithPropsType;
        const children = props["children"] as ReactNode;
        const ownId = typeof props["id"] === "string" ? props["id"] : id;
        const addText = (text: string): void => {
            if (text.trim() !== "") blocks.push({ type: "text", text });
        };

        if (type === SiteText) {
            const level = HEADING_LEVELS[String(props["as"])];
            const text = toLine(children).trim();
            if (level === undefined) addText(text);
            else blocks.push({ type: "heading", level, id: ownId, text });
        } else if (type === List && props["as"] === "ol") {
            let number = 0;
            for (const item of await walk(children))
                addText(
                    item.text.replace(/^- /, () => `${String(++number)}. `),
                );
        } else if (type === ListItem) {
            addText(`- ${toLine(children).trim()}`);
            for (const list of findAll(children, [List]))
                for (const item of await walk(list))
                    addText(`    ${item.text}`);
        } else if (type === Table) addText(toTable(children));
        else if (type === CodeBlock)
            addText(
                toFence(
                    String(props["code"]),
                    props["language"] as string | undefined,
                ),
            );
        else if (type === CodeBlockModule || type === ManualFiles)
            for (const file of props["files"] as Array<FileType>) {
                addText(`${file.path ?? file.name}:`);
                addText(toFence(file.code, file.language));
            }
        else if (type === AgentPageDemo)
            for (const { request, script } of (
                props as ComponentProps<typeof AgentPageDemo>
            ).answers) {
                addText(`${request}:`);
                addText(toFence(script, "text"));
            }
        else if (type === Palette)
            for (const { id, title, text, colors } of (
                props as ComponentProps<typeof Palette>
            ).groups) {
                blocks.push({ type: "heading", level: 3, id, text: title });
                addText(text);
                addText(
                    [
                        "| Name | Job | Light | Dark |",
                        "| --- | --- | --- | --- |",
                        ...colors.map(
                            ({ name, job, light, dark }) =>
                                `| ${name} | ${job} | ${light.hex} | ${dark.hex} |`,
                        ),
                    ].join("\n"),
                );
            }
        else if (type === SizesSample)
            for (const { size, height } of SIZES)
                addText(`- "${size}": ${height}`);
        else if (type === SpacesSample)
            for (const { value, name, use } of SPACES)
                addText(`- ${value}, "${name}": ${use}`);
        else if (type === CommandTabs)
            addText(
                toFence(
                    (props["commands"] as Record<string, string>)["npm"] ?? "",
                    "sh",
                ),
            );
        else if (type === Example) {
            blocks.push({
                type: "heading",
                level: props["level"] === 2 ? 2 : 3,
                id: ownId,
                text: String(props["title"]),
            });
            addText(toFence(String(props["code"])));
        } else {
            const content = isServer(type) ? await type(props) : children;
            blocks.push(...(await walk(content, ownId)));
        }

        // The first heading takes the id of the section.
        if (blocks.some((block) => block.type === "heading")) id = "";
    }

    return blocks;
}

/** Reads a page of the website from the elements it returns. */
export async function readPageBlocks(
    page: () => ReactNode | Promise<ReactNode>,
): Promise<Array<PageBlockType>> {
    return walk(await page());
}

/** Gives the blocks of a page as one Markdown text. */
export function toMarkdown(blocks: Array<PageBlockType>): string {
    return blocks
        .map((block, index) => {
            if (block.type === "heading")
                return `${index === 0 ? "" : "\n\n"}${"#".repeat(block.level)} ${block.text}`;

            const isListed = (one: PageBlockType | undefined): boolean =>
                one?.type === "text" && /^ *(?:-|\d+\.) /.test(one.text);
            const joins = isListed(block) && isListed(blocks[index - 1]);
            return `${joins ? "\n" : "\n\n"}${block.text}`;
        })
        .join("")
        .trim();
}
