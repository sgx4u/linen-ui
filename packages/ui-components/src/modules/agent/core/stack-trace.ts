/**
 * Reads the text of a stack trace of JavaScript into its error and its frames.
 * Importing this module does no work.
 */

import { splitLines, stripAnsi } from "@sgx4u/string";

/** One call of a stack trace. */
export type StackFrameType = {
    /** The function, when the frame names one. */
    readonly name: string | undefined;
    /** The file as it is written: a path or a URL. */
    readonly file: string;
    /** The line in the file, from 1. */
    readonly line: number | undefined;
    /** The column in the line, from 1. */
    readonly column: number | undefined;
    /** Whether it is code of a package or of the runtime, and not of the app. */
    readonly isLibrary: boolean;
};

/** A stack trace that was read. */
export type StackTraceType = {
    /**
     * The words before the first frame, such as `TypeError: x is not a function`,
     * and a line for each error that caused it. Words that are there twice in a
     * row, as in `${error}\n${error.stack}`, are here once.
     */
    readonly message: string;
    /** The calls, the last one first. */
    readonly frames: readonly StackFrameType[];
};

/**
 * A frame of V8 with a name, such as `at render (app/page.tsx:3:9)`. Node ends the
 * last one with ` {` when the error has more to show, such as its cause.
 */
const namedFrame = /^\s*at (.+?) \((.*)\)(?: \{)?\s*$/;
/** A frame of V8 without one, such as `at app/page.tsx:3:9`. */
const bareFrame = /^\s*at (?:async )?(\S.*:\d+|native|<anonymous>)(?: \{)?\s*$/;
/**
 * A frame of Firefox and Safari, such as `render@app/page.tsx:3:9`. Safari has
 * `global code` as a name and `[native code]` as the place of a function of its
 * own, and Firefox puts what called back before a `*`.
 */
const otherFrame =
    /^\s*((?:[^@:]*\*)?(?:(?:global|module|eval) code|(?:async )?[^\s@]*))@(\S.*:\d+(?::\d+)?|\[native code\])\s*$/;
/** What caused the error, as Node and Java write it. */
const cause = /^\s*(?:\[cause\]|Caused by): /;
/** A place, with the line and the column at its end. */
const place = /^(.*?)(?::(\d+))?(?::(\d+))?$/;
/** A file that is not of the app. `index 0` is a promise of `Promise.all`. */
const library =
    /(?:^|[\\/])node_modules[\\/]|^(?:node|bun|deno):|^internal\/|^native$|^\[native code\]$|^<anonymous>$|^index \d+$/;

/**
 * Splits a stack trace into its message and its frames. It reads the frames of
 * V8, Firefox and Safari. Lines after the first frame that are no frame are left
 * out, but for what caused the error. Text without a frame is all message.
 *
 * @example
 * parseStackTrace("Error: No\n    at load (src/load.ts:3:9)").frames[0]?.line; // 3
 */
export function parseStackTrace(text: string): StackTraceType {
    const message: string[] = [];
    const causes: string[] = [];
    const frames: StackFrameType[] = [];
    for (const line of splitLines(stripAnsi(text))) {
        const frame = readFrame(line);
        if (frame !== undefined) frames.push(frame);
        else if (frames.length === 0) message.push(line);
        else if (cause.test(line)) causes.push(line.trim());
    }
    const half = message.length / 2;
    const first = message.slice(0, half).join("\n");
    const second = message.slice(half).join("\n");

    return {
        message: [first === second ? second : message.join("\n"), ...causes]
            .join("\n")
            .trim(),
        frames,
    };
}

/** Reads one line, or gives `undefined` for one that is no frame. */
function readFrame(line: string): StackFrameType | undefined {
    const named = namedFrame.exec(line) ?? otherFrame.exec(line);
    const where = named?.[2] ?? bareFrame.exec(line)?.[1];
    if (where === undefined) return undefined;

    const [, file = "", row, column] = place.exec(where) as RegExpExecArray;
    const name = named?.[1];

    return {
        name: name === "" ? undefined : name,
        file,
        line: row === undefined ? undefined : Number(row),
        column: column === undefined ? undefined : Number(column),
        isLibrary: library.test(file),
    };
}
