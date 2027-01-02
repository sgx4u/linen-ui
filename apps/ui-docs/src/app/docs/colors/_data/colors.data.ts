import type { ColorGroupType } from "../_types/colors.type";

/** What each color of a family is for. */
const FAMILY_JOBS = {
    "": "A solid fill, a dot or a bar",
    "-dark": "Words and icons in this color",
    "-light": "The soft fill under the pointer",
    "-accent": "A soft fill behind the dark one",
    "-foreground": "Words on the solid fill",
};

/** The colors of a family: a name alone, and with each ending. */
function toFamily(name: string): ColorGroupType["colors"] {
    return Object.entries(FAMILY_JOBS)
        .filter(
            ([ending]) =>
                !(name.startsWith("tone") && ending === "-foreground"),
        )
        .map(([ending, job]) => ({ name: `${name}${ending}`, job }));
}

/** Every color of the theme in its group, with its job. */
export const COLOR_GROUPS: Array<ColorGroupType> = [
    {
        id: "page",
        title: "Page",
        text: "What other things lie on, the words on it and the lines.",
        colors: [
            { name: "background", job: "The page, a field and what floats" },
            { name: "background-light", job: "The page behind panels" },
            { name: "card", job: "A card or a panel in the page" },
            { name: "foreground", job: "Everything you read first" },
            {
                name: "border",
                job: "Every line. The class border has it already",
                className: "border",
            },
            {
                name: "input-placeholder",
                job: "The hint in a field of your own. The components use muted-foreground",
                className: "text-input-placeholder",
            },
        ],
    },
    {
        id: "gray",
        title: "Gray",
        text: "From quiet to strong, and the second line of words.",
        colors: [
            {
                name: "muted-accent",
                job: "A quiet box, and a row under the pointer",
            },
            { name: "muted-light", job: "A small mark, and a chosen row" },
            { name: "muted", job: "A solid gray thing, such as a track" },
            { name: "muted-dark", job: "A control that is off" },
            {
                name: "muted-foreground",
                job: "The second line, a hint or a time",
                className: "text-muted-foreground",
            },
        ],
    },
    {
        id: "primary",
        title: "Primary",
        text: "The color of your brand, for the one strong thing in a view.",
        colors: [
            { name: "primary", job: "The main button, and what is chosen" },
            {
                name: "primary-dark",
                job: "The main button under the pointer, and words on the soft fill",
            },
            { name: "primary-light", job: "A softer step of it" },
            { name: "primary-accent", job: "A soft fill" },
            {
                name: "primary-foreground",
                job: "Words on the solid fill",
                className: "text-primary-foreground",
            },
        ],
    },
    {
        id: "secondary",
        title: "Secondary",
        text: "The second color of your brand, as for links.",
        colors: toFamily("secondary"),
    },
    {
        id: "success",
        title: "Success",
        text: "Something worked.",
        colors: toFamily("success"),
    },
    {
        id: "warn",
        title: "Warn",
        text: "Something needs care.",
        colors: toFamily("warn"),
    },
    {
        id: "danger",
        title: "Danger",
        text: "Something failed, or cannot be undone.",
        colors: toFamily("danger"),
    },
    {
        id: "tones",
        title: "Tones",
        text: "Ten colors that tell things apart and mean nothing: people, events, the lines of a chart. Words never stand on the solid one.",
        colors: Array.from({ length: 10 }, (_, index) =>
            toFamily(`tone-${index + 1}`),
        ).flat(),
    },
    {
        id: "pictures",
        title: "On a picture",
        text: "A picture does not change with the theme, so what lies on it does not either.",
        colors: [
            { name: "light", job: "A light button, or words on a dark one" },
            { name: "dark", job: "A dark button, or words on a light one" },
            { name: "overlay", job: "The shade behind words or a Dialog" },
        ],
    },
    {
        id: "see-through",
        title: "See-through",
        text: "What is behind these shows through them.",
        colors: [
            {
                name: "ring",
                job: "The soft ring around a field with focus",
                className: "ring-ring",
            },
            { name: "glass", job: "Frosted glass, over a blur" },
        ],
    },
];

/** Words and what is behind them, as the components use them. */
export const COLOR_PAIRS: Array<[words: string, behind: string]> = [
    ["foreground", "background"],
    ["muted-foreground", "background"],
    ["muted-foreground", "muted-accent"],
    ["primary-foreground", "primary"],
    ["secondary-foreground", "secondary"],
    ["success-foreground", "success"],
    ["warn-foreground", "warn"],
    ["danger-foreground", "danger"],
    ["secondary-dark", "secondary-accent"],
    ["success-dark", "success-accent"],
    ["warn-dark", "warn-accent"],
    ["danger-dark", "danger-accent"],
    ["tone-1-dark", "tone-1-accent"],
    ["tone-6-dark", "tone-6-accent"],
];
