import { URLS } from "@/constants/url.constant";

/** Words that have a page, and the page. */
export type WordLinkType = {
    /** Finds the words. What is around them can be named with `(?<=…)` and `(?=…)`. */
    match: RegExp;
    href: string | ((word: string) => string);
};

const MDN = "https://developer.mozilla.org/en-US/docs";
const ARIA = `${MDN}/Web/Accessibility/ARIA`;
const CSS = `${MDN}/Web/CSS/Reference`;
const REACT = "https://react.dev";

/** The page of MDN about an element. An empty tag stands for any element. */
export function getElementLink(tag: string): string {
    if (tag === "") return `${MDN}/Web/HTML/Reference/Global_attributes`;
    if (tag === "svg" || tag === "path")
        return `${MDN}/Web/SVG/Reference/Element/${tag}`;

    const page = /^h[1-6]$/.test(tag) ? "Heading_Elements" : tag;

    return `${MDN}/Web/HTML/Reference/Elements/${page}`;
}

/** The names that are linked in a type. The Props of a Component need none. */
export const TYPE_LINKS: Record<string, string | undefined> = {
    ComponentPropsWithRef: `${REACT}/learn/typescript#useful-types`,
    CSSProperties: `${REACT}/learn/typescript#typing-style-props`,
    File: `${MDN}/Web/API/File`,
    HTMLDivElement: `${MDN}/Web/API/HTMLDivElement`,
    HTMLElement: `${MDN}/Web/API/HTMLElement`,
    HTMLInputTypeAttribute: `${MDN}/Web/HTML/Reference/Elements/input#input_types`,
    KeyboardEvent: `${MDN}/Web/API/KeyboardEvent`,
    // The Props of the SelectItem, under the name the lists share.
    OptionItemPropsType: `${URLS.DOCS}/elements/select#api-SelectItem`,
    Promise: `${MDN}/Web/JavaScript/Reference/Global_Objects/Promise`,
    ReactElement: `${REACT}/learn/typescript#typing-children`,
    ReactNode: `${REACT}/learn/typescript#typing-children`,
    Ref: `${REACT}/learn/manipulating-the-dom-with-refs`,
};

/**
 * The words of an explanation that a reader may want to look up. A name of code
 * is in quotes. Leave out plain words, and a name that is also a value of a Prop
 * unless what is around it tells them apart.
 */
export const WORD_LINKS: Array<WordLinkType> = [
    // Elements.
    {
        match: /"(?:a|p|h[1-6]|div|span|pre|ul|ol|li|nav|img|svg|dialog|fieldset|legend|aside|main|thead|tbody|tfoot|tr|th|td)"/,
        href: getElementLink,
    },
    {
        match: /(?<=\b(?:an?|the) )"(?:button|form|input|table|mark|head)"|"caption"(?= of the table)|"label"(?= element)/,
        href: getElementLink,
    },

    // Attributes and events.
    {
        match: /"aria-(?:label|current|busy|invalid)(?:=page)?"/,
        href: (word) =>
            `${ARIA}/Reference/Attributes/${word.replace("=page", "")}`,
    },
    {
        match: /"alt"/,
        href: `${MDN}/Web/HTML/Reference/Elements/img#alt`,
    },
    {
        match: /"(?:lazy|eager)"/,
        href: `${MDN}/Web/HTML/Reference/Elements/img#loading`,
    },
    {
        match: /"htmlFor"/,
        href: `${MDN}/Web/HTML/Reference/Elements/label#for`,
    },
    {
        match: /"(?:post|get)"/,
        href: `${MDN}/Web/HTML/Reference/Elements/form#method`,
    },
    {
        match: /"(?:submit|reset)"/,
        href: `${MDN}/Web/HTML/Reference/Elements/button#type`,
    },
    {
        match: /"_blank"/,
        href: `${MDN}/Web/HTML/Reference/Elements/a#target`,
    },
    {
        match: /"tabIndex"/,
        href: `${MDN}/Web/HTML/Reference/Global_attributes/tabindex`,
    },
    {
        match: /"dir"/,
        href: `${MDN}/Web/HTML/Reference/Global_attributes/dir`,
    },
    {
        match: /"image\/\*,\.pdf"/,
        href: `${MDN}/Web/HTML/Reference/Attributes/accept`,
    },
    {
        match: /"stroke-dasharray"/,
        href: `${MDN}/Web/SVG/Reference/Attribute/stroke-dasharray`,
    },
    {
        match: /"preventDefault"/,
        href: `${MDN}/Web/API/Event/preventDefault`,
    },

    // Accessibility.
    {
        match: /"(?:listbox|tablist|progressbar|separator)"|"status"(?= role)/,
        href: (word) => `${ARIA}/Reference/Roles/${word}_role`,
    },
    { match: /accessible name/, href: `${MDN}/Glossary/Accessible_name` },
    { match: /live region/, href: `${ARIA}/Guides/Live_regions` },
    {
        match: /(?:reduced|less) motion/,
        href: `${CSS}/At-rules/@media/prefers-reduced-motion`,
    },

    // Colors and other values.
    { match: /"(?:cover|contain)"/, href: `${CSS}/Properties/object-fit` },
    { match: /"(?:hex|#rrggbb)"/, href: `${CSS}/Values/hex-color` },
    {
        match: /"(?:rgb|hsl)(?:\(\))?"/,
        href: (word) => `${CSS}/Values/color_value/${word.replace("()", "")}`,
    },
    { match: /(?<=the )alpha/, href: `${CSS}/Values/alpha-value` },
    {
        match: /as CSS writes (?:it|them)|as a CSS value/,
        href: `${CSS}/Values/color_value`,
    },
    { match: /CSS length/, href: `${CSS}/Values/length` },
    { match: /ISO 8601/, href: "https://en.wikipedia.org/wiki/ISO_8601" },
    { match: /JSON/, href: `${MDN}/Glossary/JSON` },
    {
        match: /ANSI colou?rs/,
        href: "https://en.wikipedia.org/wiki/ANSI_escape_code#Colors",
    },
    { match: /pipette/, href: `${MDN}/Web/API/EyeDropper_API` },
    {
        match: /can run script/,
        href: `${MDN}/Web/URI/Reference/Schemes/javascript`,
    },

    // React and the libraries.
    {
        match: /(?<=Giving it )controls|controlled/,
        href: `${REACT}/learn/sharing-state-between-components#controlled-and-uncontrolled-components`,
    },
    {
        match: /"ref"/,
        href: `${REACT}/learn/manipulating-the-dom-with-refs`,
    },
    { match: /"Suspense"/, href: `${REACT}/reference/react/Suspense` },
    {
        match: /Tailwind CSS/,
        href: "https://tailwindcss.com/docs/styling-with-utility-classes",
    },
    { match: /"min-h-svh"/, href: "https://tailwindcss.com/docs/min-height" },
    {
        match: /"@sgx4u\/code"/,
        href: "https://github.com/sgx4u/toolkit/tree/production/packages/code",
    },

    // Other pages of the website.
    {
        match: /(?<=(?:of|colou?rs of) the )(?:Theme|theme)\b/,
        href: `${URLS.DOCS}/styling#variables`,
    },
    {
        match: /"useDataTable"/,
        href: `${URLS.DOCS}/elements/data-table#examples`,
    },
    { match: /"useAppForm"/, href: `${URLS.DOCS}/elements/form#examples` },
];
