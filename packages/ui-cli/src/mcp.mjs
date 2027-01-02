/**
 * `mcp`: a server of the Model Context Protocol on standard input and output,
 * so an AI coding tool can look things up and add Components. Every tool runs a
 * command of this command line, so both do the same. One message is one line of
 * JSON.
 */

import { createInterface } from "node:readline";
import { isPlainObject } from "@sgx4u/object";

/** @typedef {import("./cli.mjs").OutcomeType} OutcomeType */

/** The versions of the protocol this server speaks, the newest first. */
const protocolVersions = [
    "2025-11-25",
    "2025-06-18",
    "2025-03-26",
    "2024-11-05",
];

/** What the tools are for, as an AI tool reads it before its first call. */
const instructions = "Tools for the UI library linen-ui. Use search_components to find a Component, component_docs to read its Props before you use it, and add_components to copy it into the app. Do not write a Component by hand that the library already has.";

/**
 * The input of a tool that takes a list of names.
 *
 * @param {string} description
 * @param {Record<string, unknown>} [more] Other properties.
 * @returns {Record<string, unknown>} A JSON Schema.
 */
function namesInput(description, more = {}) {
    return {
        type: "object",
        properties: {
            names: {
                type: "array",
                items: { type: "string" },
                minItems: 1,
                description,
            },
            ...more,
        },
        required: ["names"],
    };
}

const dryRun = {
    type: "boolean",
    description: "Shows what would be done and changes nothing.",
};
const upgrade = {
    type: "boolean",
    description: "Upgrades linen-ui first when there is a newer version of the same major, with every Component the user did not edit. Ask the user before you use it.",
};
const noInput = { type: "object", properties: {} };
const readOnly = { readOnlyHint: true, openWorldHint: false };
const writes = {
    readOnlyHint: false,
    destructiveHint: false,
    openWorldHint: false,
};

/**
 * One tool: what the protocol says about it, and the command it runs.
 *
 * @typedef {{ name: string, description: string, inputSchema: Record<string, unknown>, annotations: Record<string, boolean>, command: string }} ToolType
 */

/** @type {readonly ToolType[]} */
const tools = [
    {
        name: "search_components",
        description: "Finds Components by what they are called or what they do, such as date, menu or upload.",
        inputSchema: namesInput("Words that all have to match, such as date and picker."),
        annotations: readOnly,
        command: "search",
    },
    {
        name: "component_docs",
        description: "The documentation of Components for the installed version: how to import them, their parts, their Props and an example.",
        inputSchema: namesInput("Component names, such as button and tabs-module."),
        annotations: readOnly,
        command: "docs",
    },
    {
        name: "list_components",
        description: "Every Component, and which ones this app has: current, edited, behind or not added.",
        inputSchema: noInput,
        annotations: readOnly,
        command: "list",
    },
    {
        name: "add_components",
        description: "Copies Components into this app, with the Components and packages they need. One that is already there is kept.",
        inputSchema: namesInput("Component names, such as button and card.", {
            dryRun,
            upgrade,
        }),
        annotations: writes,
        command: "add",
    },
    {
        name: "check_app",
        description: "Checks the app, its configuration, its stylesheet and the copied Components for problems.",
        inputSchema: noInput,
        annotations: readOnly,
        command: "doctor",
    },
    {
        name: "set_theme",
        description: "Puts a theme preset into the stylesheet. Without a theme it lists the presets and changes nothing.",
        inputSchema: {
            type: "object",
            properties: {
                theme: {
                    type: "string",
                    description: "A theme code, or the name of a preset.",
                },
                dryRun,
            },
        },
        annotations: writes,
        command: "theme",
    },
];

/**
 * The arguments of the command a tool runs. The names go after `--`, so none of
 * them is read as an option.
 *
 * @param {ToolType} tool
 * @param {Record<string, unknown>} input What the AI tool sent.
 * @returns {string[] | undefined} Nothing when the input does not fit the tool.
 */
function commandOf({ command, inputSchema }, input) {
    const { names, theme, dryRun: dry = false, upgrade: up = false } = input;
    const properties = /** @type {Record<string, unknown>} */ (
        inputSchema["properties"]
    );
    if (
        Object.keys(input).some((key) => !Object.hasOwn(properties, key)) ||
        typeof dry !== "boolean" ||
        typeof up !== "boolean" ||
        (theme !== undefined && typeof theme !== "string")
    ) {
        return undefined;
    }

    /** @type {string[]} */
    let words = theme === undefined ? [] : [theme];
    if (Object.hasOwn(properties, "names")) {
        if (
            !Array.isArray(names) ||
            names.length === 0 ||
            !names.every((name) => typeof name === "string")
        ) {
            return undefined;
        }
        words = names;
    }

    return [
        command,
        "--json",
        ...(dry ? ["--dry-run"] : []),
        ...(up ? ["--upgrade"] : []),
        "--",
        ...words,
    ];
}

/**
 * Makes the function that answers one message.
 *
 * @param {object} input
 * @param {string} input.version The version of the package.
 * @param {(argv: readonly string[]) => Promise<OutcomeType>} input.run Runs a command.
 * @returns {(message: unknown) => Promise<Record<string, unknown> | undefined>} The answer, or nothing for a notification.
 * @example
 * await createAnswer({ version, run })({ jsonrpc: "2.0", id: 1, method: "ping" })
 */
export function createAnswer({ version, run }) {
    return async (message) => {
        if (!isPlainObject(message) || typeof message["method"] !== "string") {
            // An answer to a question this server never asks, or no message.
            return isPlainObject(message) &&
                ("result" in message || "error" in message)
                ? undefined
                : failure(null, -32_600, "This is not a request.");
        }

        const { id, method } = message;
        if (id === undefined) return undefined;

        const params = isPlainObject(message["params"])
            ? message["params"]
            : {};
        /**
         * The answer that worked.
         *
         * @param {Record<string, unknown>} result
         * @returns {Record<string, unknown>}
         */
        const success = (result) => ({ jsonrpc: "2.0", id, result });

        if (method === "ping") return success({});
        if (method === "initialize") {
            const asked = params["protocolVersion"];

            return success({
                protocolVersion:
                    protocolVersions.find((one) => one === asked) ??
                    protocolVersions[0],
                capabilities: { tools: {} },
                serverInfo: { name: "linen-ui", version },
                instructions,
            });
        }
        if (method === "tools/list") {
            return success({
                tools: tools.map(({ command: _, ...tool }) => tool),
            });
        }
        if (method !== "tools/call") {
            return failure(id, -32_601, `This server has no "${method}".`);
        }

        const tool = tools.find(({ name }) => name === params["name"]);
        if (tool === undefined) {
            return failure(id, -32_602, "This server has no such tool.");
        }
        const input = params["arguments"] ?? {};
        const argv = isPlainObject(input) ? commandOf(tool, input) : undefined;
        if (argv === undefined) {
            return failure(
                id,
                -32_602,
                `The arguments do not fit ${tool.name}.`,
            );
        }

        const { code, output } = await run(argv);

        return success({
            content: [{ type: "text", text: readable(tool.command, output) }],
            isError: code !== 0,
        });
    };
}

/**
 * What an AI tool reads: the documentation as the Markdown it is, and
 * everything else as the JSON the command prints.
 *
 * @param {string} command
 * @param {string} output
 * @returns {string}
 */
function readable(command, output) {
    const result = JSON.parse(output);
    if (command !== "docs" || result.ok !== true) return output.trim();

    return [
        ...result.components.map(
            (/** @type {{ docs: string }} */ one) => one.docs,
        ),
        ...(result.notes ?? []).map(
            (/** @type {string} */ note) => `Note: ${note}\n`,
        ),
    ].join("\n");
}

/**
 * The answer that something went wrong.
 *
 * @param {unknown} id
 * @param {number} code
 * @param {string} message
 * @returns {Record<string, unknown>}
 */
function failure(id, code, message) {
    return { jsonrpc: "2.0", id, error: { code, message } };
}

/**
 * Serves until the AI tool closes the input. Messages are answered in the order
 * they came, so two that write files never run at once.
 *
 * @param {object} input
 * @param {string} input.version The version of the package.
 * @param {(argv: readonly string[]) => Promise<OutcomeType>} input.run Runs a command.
 * @param {NodeJS.ReadableStream} input.input
 * @param {NodeJS.WritableStream} input.output
 * @returns {Promise<void>}
 * @example
 * await serve({ version, run, input: process.stdin, output: process.stdout })
 */
export async function serve({ version, run, input, output }) {
    const answer = createAnswer({ version, run });

    for await (const line of createInterface({ input })) {
        if (line.trim() === "") continue;

        /** @type {unknown} */
        let message;
        try {
            message = JSON.parse(line);
        } catch {
            output.write(
                `${JSON.stringify(failure(null, -32_700, "This is not JSON."))}\n`,
            );
            continue;
        }

        const reply = await answer(message);
        if (reply !== undefined) output.write(`${JSON.stringify(reply)}\n`);
    }
}
