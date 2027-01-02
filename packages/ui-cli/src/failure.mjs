/**
 * Turns a failure the command did not expect, mostly a refusal of the
 * file system, into one sentence for the person who ran it.
 */

/**
 * One sentence for a failure: the error code and the path for one that
 * has a `code`, as a file system error does, and the message for any
 * other.
 *
 * @param {unknown} error Whatever was thrown.
 * @returns {string}
 * @example
 * describeFailure(Object.assign(new Error("x"), { code: "ENOTDIR", path: "/a/b" }))
 * // "A file or folder could not be read or changed (ENOTDIR at /a/b)."
 */
export function describeFailure(error) {
    const { code, path, message } = /** @type {NodeJS.ErrnoException} */ (
        typeof error === "object" && error !== null ? error : {}
    );

    return typeof code === "string"
        ? `A file or folder could not be read or changed (${code}${typeof path === "string" ? ` at ${path}` : ""}).`
        : `The command stopped: ${typeof message === "string" ? message.replace(/\.$/, "") : String(error)}.`;
}

/**
 * One sentence for a failure while the app and the registry are read: the
 * registry's own sentence, or that of `describeFailure` for a refusal of
 * the file system.
 *
 * @param {unknown} error Whatever was thrown.
 * @returns {string}
 */
export function readFailure(error) {
    return error instanceof Error && !("code" in error)
        ? error.message
        : describeFailure(error);
}
