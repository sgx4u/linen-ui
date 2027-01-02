export const DIALOG_IDS = {
    SEARCH: {
        OPEN: "search",
    },
} as const;

export type DialogIdType = {
    [
        Group in keyof typeof DIALOG_IDS
    ]: (typeof DIALOG_IDS)[Group][keyof (typeof DIALOG_IDS)[Group]];
}[keyof typeof DIALOG_IDS];
