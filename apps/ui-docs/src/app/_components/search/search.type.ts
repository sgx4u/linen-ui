/** The search index as it is sent: short, because every reader downloads it. */
export type SearchIndexType = {
    pages: Array<{
        title: string;
        /** The group of the sidebar it is in. */
        group: string;
        href: string;
        /** The headings of the page and the text under each. */
        sections: Array<{ id: string; title: string; text: string }>;
    }>;
    elements: Array<{
        slug: string;
        title: string;
        category: string;
        description: string;
        examples: Array<string>;
        /** The keys of the Props of each Component. */
        api: Array<{ name: string; id: string; keys: Array<string> }>;
    }>;
};

export type SearchEntryType = {
    badge: "Component" | "Example" | "Page" | "Prop";
    title: string;
    /** Where it is, such as the title of its page. It is shown beside the title. */
    context: string;
    href: string;
    /** More words that find it. */
    words: string;
};
