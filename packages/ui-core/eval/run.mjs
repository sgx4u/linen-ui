/**
 * Runs the eval set on a model and prints what it cost and what it got
 * wrong. It calls a paid model, so a person starts it.
 *
 *     node eval/run.mjs --model sonnet [--rounds 3] [--jobs 4]
 *         [--only O01,store] [--chain]
 *         [--caller ./callers/claude-code.mjs] [--out result.json]
 *
 * Each request starts on its untouched page. With `--chain` the chains of
 * the set run instead: many requests on one page, in one conversation.
 *
 * The caller is a module that exports `call({ model, system, message,
 * after })` and resolves with the `text` of the answer, its `id` and the
 * `input` and `output` tokens. `after` is the `id` of the answer the
 * message follows, absent at the start of a conversation. The caller
 * holds the key, if any.
 */

import { writeFileSync } from "node:fs";
import { parseArgs } from "node:util";

import {
    chains,
    components,
    failedChecks,
    pageAgentPrompt,
    requests,
    applyScript,
    sessionOn,
    startPage,
} from "./set.mjs";

const { values: options } = parseArgs({
    options: {
        model: { type: "string" },
        rounds: { type: "string", default: "3" },
        jobs: { type: "string", default: "4" },
        chain: { type: "boolean", default: false },
        only: { type: "string", default: "" },
        caller: { type: "string", default: "./callers/claude-code.mjs" },
        out: { type: "string" },
    },
});
if (options.model === undefined) throw new Error("Name a model with --model.");

/** The names of a comma-separated option, none for an empty one. */
const names = (list) => list.split(",").filter((name) => name !== "");
const only = names(options.only);
for (const name of only) {
    if (!requests.some(({ id, page }) => id === name || page === name)) {
        throw new Error(`No request or page is named "${name}".`);
    }
}

/** The number of a counting option. Throws for one that would run nothing. */
const count = (option) => {
    const value = Number(options[option]);
    if (!Number.isInteger(value) || value < 1) {
        throw new Error(`--${option} is a whole number of 1 or more.`);
    }

    return value;
};
const rounds = count("rounds");
const jobs = count("jobs");

const { call } = await import(options.caller);

const chosen = requests.filter(
    (request) =>
        only.length === 0 ||
        only.includes(request.id) ||
        only.includes(request.page),
);
const runs = options.chain
    ? chains.filter((chain) => chain.every((entry) => chosen.includes(entry)))
    : chosen.map((request) => [request]);
if (runs.length === 0) throw new Error("No request is left to run.");

/**
 * Runs the requests of a chain, one after the other on one page and in one
 * conversation, and prints the verdict of each. A rejection is sent back
 * once.
 *
 * @param {object[]} chain The requests, all on one starting page.
 * @param {number} round The round number, from 1.
 * @returns {Promise<void>} Each request adds a record to `records` when it
 * is answered: its tokens, calls, answers and failed checks.
 */
async function runChain(chain, round) {
    let session = sessionOn(startPage(chain[0].page), components);
    let conversation;
    let after;
    let answered = "";
    const done = [];

    for (const request of chain) {
        const start = session.document;
        const prompt = pageAgentPrompt({
            request: request.prompt,
            document: start,
            components,
            answer: "text",
            ...(conversation && { conversation }),
        });
        let length = prompt.fresh ? 0 : conversation.length;
        if (prompt.fresh) after = undefined;
        let message = (prompt.fresh ? "" : answered) + prompt.message;
        const record = {
            id: request.id,
            round,
            fresh: prompt.fresh,
            calls: 0,
            rejected: 0,
            input: 0,
            output: 0,
            answers: [],
        };

        while (record.calls < 2) {
            const answer = await call({
                model: options.model,
                system: prompt.system,
                message,
                after,
            });
            after = answer.id;
            length += message.length + answer.text.length;
            record.calls += 1;
            record.input += answer.input;
            record.output += answer.output;
            record.answers.push(answer.text);

            const result = applyScript({
                session,
                script: answer.text,
                // The retry is not checked: a check that is wrong once is again.
                ...(record.calls === 1 && { request: request.prompt }),
            });
            session = result.session;
            answered = `${result.output}\n\n`;
            if (result.applied) break;

            record.rejected += 1;
            record.answers.push(result.output);
            message = result.output;
        }

        conversation = { document: session.document, length };
        record.failed = failedChecks(
            request,
            session.document,
            components,
            start,
        );
        done.push(record);
        records.push(record);
    }

    // A later edit of the chain must not have undone an earlier one.
    for (const [index, record] of done.entries()) {
        const lasting = { ...chain[index], delta: undefined };
        const undone = failedChecks(lasting, session.document, components);
        if (record.failed.length === 0) {
            record.failed = undone.map((name) => `${name}, at the end`);
        }
        console.log(
            `${record.id} round ${round}: ${record.failed.length === 0 ? "right" : `WRONG (${record.failed.join("; ")})`}`,
        );
    }
}

const queue = Array.from({ length: rounds }, (_, round) =>
    runs.map((chain) => () => runChain(chain, round + 1)),
).flat();
const records = [];
try {
    await Promise.all(
        Array.from({ length: jobs }, async () => {
            for (let next = queue.shift(); next; next = queue.shift()) {
                await next();
            }
        }),
    );
} finally {
    // A failed call ends the run. The results before it are paid for.
    if (options.out !== undefined) {
        writeFileSync(options.out, JSON.stringify(records, null, 4));
    }
}

/** The total of one number over every record. */
const sum = (key) => records.reduce((total, record) => total + record[key], 0);
/** The rounded average of one number a record. */
const mean = (key) => Math.round(sum(key) / records.length);
const right = records.filter((record) => record.failed.length === 0).length;
console.log(
    `\n${right} of ${records.length} right, ${sum("calls")} calls, ${sum("rejected")} rejected Batches, ${mean("input")} tokens read and ${mean("output")} written a request`,
);
