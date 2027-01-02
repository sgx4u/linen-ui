import type { ReactNode } from "react";

/** One demo of a page: what it shows, and the file its code is in. */
export type DocsDemoType = {
    title: string;
    /** What it shows, when the title does not say it all. */
    description?: string;
    /** The name of the file, in the folder of the element. It exports a component of the same name. */
    file: string;
    /** Puts something around the demo, such as the room it needs. */
    wrap?: (demo: ReactNode) => ReactNode;
};

/** What the page of an element says beside what is read from its source. */
export type DocsElementType = {
    demo: Omit<DocsDemoType, "title" | "description">;
    examples: Array<DocsDemoType>;
    modules: Array<DocsDemoType>;
    /** The Components of the API reference, in order. */
    api: Array<string>;
    changelog: Array<{ version: string; description: string }>;
};

/** A type of the library that has no page of its own. */
export type OwnTypeType = {
    name: string;
    description: string;
    /** Its values, or the type in full, when it has no fields. */
    text?: string;
    fields?: Array<{
        key: string;
        required: boolean;
        description: string;
        type: string;
        defaultValue?: string;
    }>;
    /** The Components whose Props it also has. */
    others?: Array<string>;
};

/** A row of an API table. */
export type ApiRowType = {
    key: string;
    keyDescription: string;
    isRequired: boolean;
    type: string;
    typeDescription?: string;
    defaultValue: string;
    /** The types of the library that the type names. */
    types?: Array<OwnTypeType>;
    /** The pages of words in quotes that name no Component, by the word. */
    links?: Record<string, string>;
};

/** The API table of one Component. */
export type ApiTableType = {
    name: string;
    description: string;
    rows: Array<ApiRowType>;
};
