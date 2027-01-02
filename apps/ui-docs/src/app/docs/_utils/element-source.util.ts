import "server-only";

import { existsSync } from "node:fs";
import path from "node:path";

import type {
    ApiRowType,
    ApiTableType,
    OwnTypeType,
} from "../_types/docs-data.type";

import components from "@/generated/components.json";
import { URLS } from "@/constants/url.constant";
import {
    type ElementInfoType,
    ELEMENTS,
    findElement,
} from "../_data/elements.data";
import { getElementLink } from "../_data/word-links.data";

type ComponentType = {
    description: string;
    files: Array<string>;
    packages: Array<string>;
    needs: Array<string>;
    api: Array<{
        name: string;
        description: string;
        props: Array<{
            key: string;
            required: boolean;
            description: string;
            type: string;
            typeDescription?: string;
            defaultValue?: string;
            types?: Array<OwnTypeType>;
        }>;
        general: Array<{
            kind: string;
            name: string;
            without: Array<string>;
        }>;
    }>;
};

const byName: Record<string, ComponentType | undefined> = components;

/** The row for the Props of something else that a Component also takes. */
export const GENERAL_KEY = "...general";

/** Shown where a Prop has no default. */
export const NO_DEFAULT = "---";

/** The modules that are made of an element, by the end of their address. */
const EXTRA_MODULES: Record<string, Array<string>> = {
    chart: ["heatmap-module"],
    collapsible: ["show-more"],
    input: ["search-expand", "password-input", "mask-input"],
    select: ["tree-select"],
    toolbar: ["action-bar"],
    toggle: ["liquid-heart"],
};

/** The folders whose Components the page of an element shows. */
export function getFolders(slug: string): Array<string> {
    return [slug, `${slug}-module`, ...(EXTRA_MODULES[slug] ?? [])].filter(
        (name) => byName[name] !== undefined,
    );
}

/**
 * The packages and the files to copy for a folder and all that it needs, and the
 * other elements to copy from their own page. The files of a folder without a
 * page are among those to copy.
 */
export function getManualInstall(name: string): {
    packages: Array<string>;
    files: Array<string>;
    needs: Array<string>;
} {
    const folders = new Set<string>();
    const add = (folder: string): void => {
        if (folders.has(folder)) return;
        folders.add(folder);
        for (const other of getNeeds(folder)) add(other);
    };
    add(name);

    const packages = [...folders].flatMap(
        (folder) => byName[folder]?.packages ?? [],
    );

    const copied = new Set([name]);
    const needs = new Set<string>();
    // A folder added on the way is visited too.
    for (const folder of copied) {
        for (const other of getNeeds(folder)) {
            (findElement(other) ? needs : copied).add(other);
        }
    }
    needs.delete(name);

    return {
        packages: ["linen-ui", ...new Set(packages)],
        files: [...copied].flatMap((folder) =>
            (byName[folder]?.files ?? []).map((file) => `${folder}/${file}`),
        ),
        needs: [...needs],
    };
}

/** The other Components a folder is built on. */
function getNeeds(name: string): Array<string> {
    return byName[name]?.needs ?? [];
}

/** Tells whether a folder is an element of the library. If not, it is a module. */
function isElementFolder(name: string): boolean {
    return existsSync(
        path.join(
            /* turbopackIgnore: true */ process.cwd(),
            "../../packages/ui-components/src/elements",
            name,
        ),
    );
}

/** The address of the source of an element. */
export function getSourceUrl(name: string): string {
    return `${URLS.PACKAGE_URLS.GITHUB_COMPONENTS_SOURCE}/${isElementFolder(name) ? "elements" : "modules"}/${name}`;
}

/** The most elements of the same category to name. */
const MOST_ALIKE = 6;

/** The elements that belong with one, by why they do. An empty group is left out. */
export function getRelatedElements(
    slug: string,
): Array<{ title: string; elements: Array<ElementInfoType> }> {
    const toElements = (names: Array<string>): Array<ElementInfoType> =>
        ELEMENTS.filter(
            (element) => element.slug !== slug && names.includes(element.slug),
        );
    const builtOn = toElements(getNeeds(slug));
    const usedBy = ELEMENTS.filter(
        (element) =>
            element.slug !== slug && getNeeds(element.slug).includes(slug),
    );
    const alike = ELEMENTS.filter(
        (element) =>
            element.slug !== slug &&
            element.category === findElement(slug)?.category &&
            !builtOn.includes(element) &&
            !usedBy.includes(element),
    ).slice(0, MOST_ALIKE);

    return [
        { title: "Built on", elements: builtOn },
        { title: "Used by", elements: usedBy },
        { title: "In the same category", elements: alike },
    ].filter(({ elements }) => elements.length > 0);
}

/** The id of the API table of a Component on the page of its element. */
export function getApiId(component: string): string {
    return `api-${component}`;
}

/** The API table of every Component, by its name. */
export const COMPONENT_LINKS: Record<string, string | undefined> =
    Object.fromEntries(
        ELEMENTS.flatMap(({ slug }) =>
            getFolders(slug)
                .flatMap((folder) => byName[folder]?.api ?? [])
                .map(({ name }) => [
                    name,
                    `${URLS.DOCS}/elements/${slug}#${getApiId(name)}`,
                ]),
        ),
    );

/** The row for the Props a Component also takes, of an element or another one. */
function getGeneralRow(
    name: string,
    general: ComponentType["api"][number]["general"][number],
): ApiRowType {
    // The Props that are picked from another Component are listed after a colon.
    const [target = "", picked] = general.name.split(": ");
    const without =
        general.without.length === 0
            ? ""
            : `, except ${general.without.map((key) => `"${key}"`).join(", ")}`;
    const isElement = general.kind === "element";
    const word = target === "" ? "HTML element" : `HTML ${target} element`;
    const type = target === "" ? word : `<${target}>`;
    const owner = isElement
        ? `${target === "" ? "any" : "the native"} "${word}"`
        : `the "${target}"`;

    return {
        key: GENERAL_KEY,
        keyDescription: `Additional props of the ${name}.`,
        isRequired: false,
        type: isElement ? type : `${target} props`,
        typeDescription:
            picked === undefined
                ? `Accepts all props of ${owner}${without}.`
                : `Accepts ${picked
                      .split(", ")
                      .map((key) => `"${key}"`)
                      .join(", ")} of ${owner}.`,
        defaultValue: NO_DEFAULT,
        ...(isElement ? { links: { [word]: getElementLink(target) } } : {}),
    };
}

/** The API tables of the page of an element, for the Components it names. */
export function getApiTables(
    slug: string,
    names: Array<string>,
): Array<ApiTableType> {
    const all = getFolders(slug).flatMap((name) => byName[name]?.api ?? []);

    return names.map((name) => {
        const found = all.find((one) => one.name === name);
        if (found === undefined) {
            throw new Error(
                `The page of "${slug}" has no Component "${name}".`,
            );
        }

        return {
            name,
            description: found.description,
            rows: [
                ...found.props.map((prop) => ({
                    key: prop.key,
                    keyDescription: prop.description,
                    isRequired: prop.required,
                    type: prop.type,
                    ...(prop.typeDescription === undefined
                        ? {}
                        : { typeDescription: prop.typeDescription }),
                    defaultValue: prop.defaultValue ?? NO_DEFAULT,
                    ...(prop.types === undefined ? {} : { types: prop.types }),
                })),
                ...found.general.map((one) => getGeneralRow(name, one)),
            ],
        };
    });
}
