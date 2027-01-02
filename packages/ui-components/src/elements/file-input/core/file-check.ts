/** The checks a file field makes. */

import { matchesFileAccept } from "@sgx4u/file";

/** Why a file is not taken. */
export type FileProblemType = "type" | "too-small" | "too-large";

/**
 * Tells why a file is not taken, or gives `undefined` for one that is.
 *
 * The browser checks `accept` only in its own window, so a file that is dropped
 * needs this. A server has to check again.
 *
 * @example
 * fileProblem(file, { accept: "image/*,.pdf", maxSize: 5_000_000 });
 */
export function fileProblem(
    file: Pick<File, "name" | "type" | "size">,
    rules: {
        /** The kinds that are taken, as the `accept` of a file field has them. */
        readonly accept?: string | undefined;
        /** The smallest size, in bytes. */
        readonly minSize?: number | undefined;
        /** The largest size, in bytes. */
        readonly maxSize?: number | undefined;
    },
): FileProblemType | undefined {
    const { accept = "", minSize = 0, maxSize = Infinity } = rules;
    const { name, type: mimeType } = file;
    if (!matchesFileAccept({ name, mimeType, accept })) return "type";
    if (file.size < minSize) return "too-small";

    return file.size > maxSize ? "too-large" : undefined;
}
