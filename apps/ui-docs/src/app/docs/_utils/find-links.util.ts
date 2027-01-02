import "server-only";

import type { ApiTableType } from "../_types/docs-data.type";

import {
    TYPE_LINKS,
    WORD_LINKS,
    type WordLinkType,
} from "../_data/word-links.data";
import { COMPONENT_LINKS, GENERAL_KEY } from "./element-source.util";

/** A piece of a text, and its page when it has one. */
type TextPieceType = { text: string; href?: string };

/** A text in the pieces it is drawn in. */
export type LinkedTextType = Array<TextPieceType>;

/** A type of the library, with the links of its texts. */
export type LinkedOwnTypeType = {
    name: string;
    description: LinkedTextType;
    text: LinkedTextType | undefined;
    fields: Array<{
        key: string;
        required: boolean;
        type: LinkedTextType;
        description: LinkedTextType;
        defaultValue: string | undefined;
    }>;
    others: Array<LinkedTextType>;
};

/** An API table, with the links of its texts. */
type LinkedTableType = {
    name: string;
    description: LinkedTextType;
    rows: Array<{
        key: string;
        isRequired: boolean;
        defaultValue: string;
        type: LinkedTextType;
        /** What the button beside the key shows. */
        keyInfo: LinkedTextType;
        /** What the button beside the type shows. */
        typeInfo: LinkedTextType | undefined;
        types: Array<LinkedOwnTypeType>;
    }>;
};

type FindLinksOptionsType = {
    /** The Component the text is about. */
    component: string;
    /** The pages that are linked before it, to which it adds its own. */
    seen: Set<string | undefined>;
    /** Whether the text is a type and not an explanation. */
    isType?: boolean | undefined;
    /** More pages of names in quotes, by the name. */
    links?: Record<string, string> | undefined;
};

/** The page of an element, which a link to another table of it starts with. */
function getPage(component: string): string | undefined {
    return COMPONENT_LINKS[component]?.split("#")[0];
}

/** The pages of the names that stand in a type, such as `ReactNode`. */
function findTypeLink(word: string): string | undefined {
    return TYPE_LINKS[word] ?? COMPONENT_LINKS[word.replace(/PropsType$/, "")];
}

/**
 * Splits a text where a link starts or ends. A page that is linked before is not
 * linked again.
 */
function findLinks(
    text: string,
    { component, seen, isType = false, links = {} }: FindLinksOptionsType,
): LinkedTextType {
    const rules: Array<{
        match: RegExp;
        href: WordLinkType["href"] | ((word: string) => string | undefined);
    }> = [
        ...(isType
            ? [{ match: /\b[A-Z]\w+/, href: findTypeLink }]
            : [
                  ...WORD_LINKS,
                  // A Component of another element, in the middle of a sentence.
                  // A key of the keyboard and a name for a screen reader are not.
                  {
                      match: /(?<=[a-z,] )(?<!named )[A-Z]\w+(?! (?:order|key|on Apple))\b/,
                      href: (word: string) =>
                          getPage(word) === getPage(component)
                              ? undefined
                              : COMPONENT_LINKS[word],
                  },
              ]),
        {
            match: /"[^"]+"/,
            href: (word) => links[word] ?? COMPONENT_LINKS[word],
        },
    ];
    const all = new RegExp(
        rules.map(({ match }) => `(${match.source})`).join("|"),
        "g",
    );

    const pieces: LinkedTextType = [];
    let end = 0;
    for (const found of text.matchAll(all)) {
        const word = found[0].replaceAll('"', "");
        const rule =
            rules[found.slice(1).findIndex((one) => one !== undefined)];
        const href =
            typeof rule?.href === "function" ? rule.href(word) : rule?.href;
        if (href === undefined || seen.has(href)) continue;

        seen.add(href);
        pieces.push(
            { text: text.slice(end, found.index) },
            { text: word, href },
        );
        end = found.index + found[0].length;
    }

    return [...pieces, { text: text.slice(end) }];
}

/**
 * Finds the links of an API table. What is seen together links to a page once:
 * the table itself, and each explanation a button of it opens. Nothing links to
 * the table it is in.
 */
export function linkApiTable(table: ApiTableType): LinkedTableType {
    const component = table.name;
    const startPlace = (): Set<string | undefined> =>
        new Set([COMPONENT_LINKS[component]]);
    const inTable = { component, seen: startPlace() };

    return {
        name: component,
        description: findLinks(table.description, inTable),
        rows: table.rows.map((row) => {
            const { links } = row;
            const inInfo = { component, seen: startPlace() };
            const linkType = (text: string): LinkedTextType =>
                findLinks(text, { ...inInfo, isType: true });

            return {
                key: row.key,
                isRequired: row.isRequired,
                defaultValue: row.defaultValue,
                type: findLinks(row.type, { ...inTable, isType: true }),
                keyInfo: findLinks(row.keyDescription, {
                    component,
                    seen: startPlace(),
                    links,
                }),
                typeInfo:
                    row.typeDescription === undefined
                        ? undefined
                        : findLinks(row.typeDescription, {
                              ...inInfo,
                              isType: row.key !== GENERAL_KEY,
                              links,
                          }),
                types: (row.types ?? []).map((type) => ({
                    name: type.name,
                    description: findLinks(type.description, inInfo),
                    text:
                        type.text === undefined
                            ? undefined
                            : linkType(type.text),
                    fields: (type.fields ?? []).map((field) => ({
                        key: field.key,
                        required: field.required,
                        type: linkType(field.type),
                        description: findLinks(field.description, inInfo),
                        defaultValue: field.defaultValue,
                    })),
                    others: (type.others ?? []).map((name) =>
                        findLinks(`And the props of "${name}".`, inInfo),
                    ),
                })),
            };
        }),
    };
}
