/**
 * Calls a model through the `claude` command line, signed in as the person
 * who runs it, with no tools, no settings and no context of its own.
 */

import { spawn } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const directory = mkdtempSync(path.join(tmpdir(), "ui-eval-"));
process.on("exit", () => rmSync(directory, { recursive: true, force: true }));
const systemFiles = new Map();

/**
 * The file that holds a system text, written once.
 *
 * @param {string} system
 * @returns {string} The absolute path of the file.
 */
function fileOf(system) {
    let file = systemFiles.get(system);
    if (file === undefined) {
        file = path.join(directory, `system-${String(systemFiles.size)}.txt`);
        writeFileSync(file, system);
        systemFiles.set(system, file);
    }

    return file;
}

/**
 * One answer of the model, in the session of the answer `after`, or in a
 * new one without it. Throws when the command answers with an error.
 *
 * @param {{ model: string, system: string, message: string, after?: string }} request
 * @returns {Promise<{ id: string, text: string, input: number, output: number }>}
 * The session id, the text, and the tokens read and written, cached ones
 * included.
 */
export async function call({ model, system, message, after }) {
    const child = spawn(
        "claude",
        [
            "-p",
            ...["--model", model],
            ...(after === undefined ? [] : ["--resume", after]),
            ...["--effort", "medium"],
            ...["--system-prompt-file", fileOf(system)],
            ...["--tools", ""],
            ...["--setting-sources", ""],
            "--strict-mcp-config",
            ...["--max-turns", "1"],
            ...["--output-format", "json"],
        ],
        { cwd: directory, stdio: ["pipe", "pipe", "inherit"] },
    );
    child.stdin.end(message);

    // A character of several bytes can be split between two chunks.
    child.stdout.setEncoding("utf8");
    let raw = "";
    for await (const chunk of child.stdout) raw += chunk;
    const answer = JSON.parse(raw);
    if (answer.is_error) throw new Error(answer.result);

    const { usage } = answer;

    return {
        id: answer.session_id,
        text: answer.result,
        input:
            usage.input_tokens +
            usage.cache_read_input_tokens +
            usage.cache_creation_input_tokens,
        output: usage.output_tokens,
    };
}
