/**
 * Loads the search. It is large and most visits never open it, so no page brings
 * it along. The browser keeps it once it is there.
 */
export function loadSearch(): Promise<typeof import("./SearchDialog")> {
    return import("./SearchDialog");
}
