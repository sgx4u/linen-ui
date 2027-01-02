/**
 * Conformance checks for the static pattern. For each Part that declares a
 * role or requires a name, the suite looks for an element with that role, or
 * that tag, and checks its name where one is required. This module does not
 * render anything.
 */

import type {
    ComponentDefinitionType,
    ConformanceFindingType,
    ConformanceInputType,
    PartType,
} from "../../definition.type.js";
import { hasName, hasLabel } from "../shared/accessible-name.js";
import { elementsIn, explicitRoleOf } from "../shared/conformance-helpers.js";

/**
 * The role an element has with no `role` attribute, when its tag alone
 * decides it (HTML-AAM). The tags that need a look at an attribute or
 * at the tree around are in `implicitRole`.
 */
const implicitRoles: ReadonlyMap<string, string> = new Map([
    ["h1", "heading"],
    ["h2", "heading"],
    ["h3", "heading"],
    ["h4", "heading"],
    ["h5", "heading"],
    ["h6", "heading"],
    ["address", "group"],
    ["article", "article"],
    ["blockquote", "blockquote"],
    ["button", "button"],
    ["caption", "caption"],
    ["code", "code"],
    ["dd", "definition"],
    ["del", "deletion"],
    ["details", "group"],
    ["dfn", "term"],
    ["dialog", "dialog"],
    ["dt", "term"],
    ["em", "emphasis"],
    ["fieldset", "group"],
    ["figure", "figure"],
    ["hgroup", "group"],
    ["hr", "separator"],
    ["ins", "insertion"],
    ["li", "listitem"],
    ["main", "main"],
    ["mark", "mark"],
    ["math", "math"],
    ["menu", "list"],
    ["meter", "meter"],
    ["nav", "navigation"],
    ["ol", "list"],
    ["optgroup", "group"],
    ["option", "option"],
    ["output", "status"],
    ["p", "paragraph"],
    ["progress", "progressbar"],
    ["s", "deletion"],
    ["search", "search"],
    ["strong", "strong"],
    ["sub", "subscript"],
    ["sup", "superscript"],
    ["table", "table"],
    ["tbody", "rowgroup"],
    ["td", "cell"],
    ["textarea", "textbox"],
    ["tfoot", "rowgroup"],
    ["thead", "rowgroup"],
    ["time", "time"],
    ["tr", "row"],
    ["ul", "list"],
]);

/** The role of an `input` by its `type`. */
const inputRoles: ReadonlyMap<string, string> = new Map([
    ["button", "button"],
    ["submit", "button"],
    ["reset", "button"],
    ["image", "button"],
    ["checkbox", "checkbox"],
    ["radio", "radio"],
    ["range", "slider"],
    ["number", "spinbutton"],
    ["search", "searchbox"],
    ["text", "textbox"],
    ["email", "textbox"],
    ["tel", "textbox"],
    ["url", "textbox"],
]);

/**
 * Roles named by their text (ARIA, name from content). `status` and `alert`
 * are here too: a screen reader reads out their text. For any other role the
 * text is content, not a name.
 */
const contentNamedRoles: ReadonlySet<string> = new Set([
    "alert",
    "button",
    "cell",
    "checkbox",
    "columnheader",
    "gridcell",
    "heading",
    "link",
    "menuitem",
    "menuitemcheckbox",
    "menuitemradio",
    "option",
    "radio",
    "row",
    "rowheader",
    "status",
    "switch",
    "tab",
    "tooltip",
    "treeitem",
]);

/**
 * Sectioning elements, inside which an `aside` with no name is not a landmark.
 * A `header` or `footer` is not one inside these or `main`.
 */
const sectioningSelector = "article, aside, nav, section";

/** Containers with no role of their own: their text is content, not a name. */
const containerTags: ReadonlySet<string> = new Set([
    "aside",
    "footer",
    "form",
    "header",
    "section",
]);

/**
 * Reports, for every Part, what `checkPart` finds in the elements under
 * `root`.
 */
export function checkStatic(
    { name, parts }: ComponentDefinitionType,
    { root }: ConformanceInputType,
): readonly ConformanceFindingType[] {
    const elements = elementsIn(root);

    return parts.flatMap((part) => checkPart(name, part, elements));
}

/**
 * Reports a Part that is not found, or whose first match has no name it
 * requires; a Part with neither a role nor a required name is not checked.
 */
function checkPart(
    componentName: string,
    part: PartType,
    elements: readonly Element[],
): readonly ConformanceFindingType[] {
    if (part.role === undefined && part.nameRequired !== true) return [];

    const drawn = elements.find((element) => matchesPart(element, part));

    if (drawn === undefined) {
        return [
            part.role === undefined
                ? {
                      code: "missing-control",
                      message: `${componentName}: Part "${part.name}" was not found as <${part.element}>.`,
                  }
                : {
                      code: "wrong-role",
                      message: `${componentName}: Part "${part.name}" needs role "${part.role}".`,
                  },
        ];
    }

    if (part.nameRequired === true && !hasPartName(drawn)) {
        return [
            {
                code: "missing-name",
                message: `${componentName}: Part "${part.name}" needs an accessible name.`,
            },
        ];
    }

    return [];
}

/**
 * Whether the element has a name: its label, or its text when its role is in
 * `contentNamedRoles`, or when it has none and is no container. An `img` may
 * also be named by its `alt`, and any other element by its own `legend`,
 * `caption` or SVG `title`.
 */
function hasPartName(element: Element): boolean {
    const tag = element.localName;
    const role = explicitRoleOf(element) ?? implicitRole(element, tag);
    if (
        role === undefined
            ? !containerTags.has(tag)
            : contentNamedRoles.has(role) || tag === "img"
    ) {
        return hasName(element);
    }

    const caption = element.querySelector(":scope > legend, :scope > caption, :scope > title");
    return hasLabel(element) || (caption !== null && hasName(caption));
}

/**
 * Whether the element matches the Part: its role, or its tag when the Part
 * declares none.
 */
function matchesPart(element: Element, part: PartType): boolean {
    const tag = element.tagName.toLowerCase();
    if (part.role === undefined) return tag === part.element;

    return (
        (explicitRoleOf(element) ?? implicitRole(element, tag)) === part.role
    );
}

/** The role an element has with no `role` attribute, or `undefined`. */
function implicitRole(element: Element, tag: string): string | undefined {
    const named = implicitRoles.get(tag);
    if (named !== undefined) return named;

    if (tag === "a" || tag === "area") {
        return element.hasAttribute("href") ? "link" : undefined;
    }

    if (tag === "img") {
        return element.getAttribute("alt") === "" && !hasLabel(element)
            ? "presentation"
            : "img";
    }
    if (tag === "th") {
        // With no `scope`, a header beside a data cell with content heads its row.
        const { scope, parentElement } = element as HTMLTableCellElement;
        const isOfRow =
            scope === ""
                ? parentElement?.querySelector(":scope > td:not(:empty)")
                : scope.startsWith("row");

        return isOfRow ? "rowheader" : "columnheader";
    }
    if (tag === "section") return hasLabel(element) ? "region" : undefined;
    if (tag === "form") return hasLabel(element) ? "form" : undefined;

    if (tag === "aside") {
        const isInSection = element.parentElement?.closest(sectioningSelector);

        return isInSection && !hasLabel(element) ? undefined : "complementary";
    }
    if (tag === "header" || tag === "footer") {
        if (element.closest(`main, ${sectioningSelector}`)) return undefined;

        return tag === "header" ? "banner" : "contentinfo";
    }

    if (tag === "select") {
        const { multiple, size } = element as HTMLSelectElement;

        return multiple || size > 1 ? "listbox" : "combobox";
    }

    if (tag === "input") return inputRole(element as HTMLInputElement);

    return undefined;
}

/**
 * The role of an `input`; a type such as `hidden` or `password` has none. A
 * text box whose `list` names a `datalist` is a combobox.
 */
function inputRole(input: HTMLInputElement): string | undefined {
    const role = inputRoles.get(input.type);
    const takesList = role === "textbox" || role === "searchbox";

    return takesList && input.list !== null ? "combobox" : role;
}
