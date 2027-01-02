import "server-only";

import type { DocsDemoType } from "../_types/docs-data.type";

import { URLS } from "@/constants/url.constant";
import { findElement } from "../_data/elements.data";
import {
    ACCESSIBILITY,
    type AccessibilityType,
} from "../elements/_data/accessibility.data";
import { COMPOSITION } from "../elements/_data/composition.data";
import { loadDocsElement } from "../elements/_data/load-docs-element.util";
import { toApiMarkdown } from "./api-markdown.util";
import { drawTree } from "./draw-tree.util";
import { getApiTables, getFolders } from "./element-source.util";
import { loadCode } from "./load-code.util";

/** Writes the keys and the notes of an element as one list. */
function toAccessibilityMarkdown({ keys, notes }: AccessibilityType): string {
    return [
        ...keys.map(({ keys, does }) => {
            const presses = keys.map(
                (press) => `\`${press.replace("Mod", "Ctrl/Cmd")}\``,
            );

            return `${presses.join(", ")}: ${does}`;
        }),
        ...notes,
    ]
        .map((line) => `- ${line}`)
        .join("\n");
}

/** The page of an element as one Markdown text, or nothing for another name. */
export async function getElementMarkdown(
    name: string,
): Promise<string | undefined> {
    const info = findElement(name);
    const docs = await loadDocsElement(name);
    if (info === undefined || docs === undefined) return undefined;

    /** Gives the code of a file of the element. */
    const codeOf = (file: string): string =>
        `\`\`\`tsx\n${loadCode(`src/app/docs/elements/_data/${name}/${file}`).trim()}\n\`\`\``;
    const listDemos = (
        title: string,
        demos: Array<DocsDemoType>,
    ): Array<string> =>
        demos.length === 0
            ? []
            : [
                  `## ${title}`,
                  ...demos.map(({ title, description, file }) =>
                      [`### ${title}`, description, codeOf(file)]
                          .filter((part) => part !== undefined)
                          .join("\n\n"),
                  ),
              ];

    const tables = toApiMarkdown(getApiTables(name, docs.api));
    const composition = COMPOSITION[name];
    const accessibility = ACCESSIBILITY[name];

    return `${[
        `# ${info.title}`,
        info.description,
        `Page: ${URLS.DOCS}/elements/${name}`,
        "## Installation",
        `\`\`\`sh\nnpx linen-ui@latest add ${getFolders(name).join(" ")}\n\`\`\``,
        ...(composition === undefined
            ? []
            : [
                  "## Composition",
                  `\`\`\`text\n${drawTree(composition.tree)}\n\`\`\``,
                  ...(composition.note === undefined ? [] : [composition.note]),
              ]),
        "## Usage",
        codeOf(docs.demo.file),
        ...listDemos("Examples", docs.examples),
        ...listDemos("Modules", docs.modules),
        ...(tables.length === 0 ? [] : ["## Props", ...tables]),
        ...(accessibility === undefined
            ? []
            : ["## Accessibility", toAccessibilityMarkdown(accessibility)]),
    ].join("\n\n")}\n`;
}
