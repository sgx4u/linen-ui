/**
 * The eval set: the starting pages, the requests with their checkers, and
 * the verdict on a page. The Definitions come from the source, so the set
 * needs no build.
 */

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath } from "node:url";

import { query } from "./query.mjs";

/** The source of the packages the set reads, by the name they are imported by. */
const sources = {
    "linen-ui": "../src/index.ts",
    "@linen-ui/components/core": "../../ui-components/src/core.ts",
};

// The source imports its files by the name they have after a build.
registerHooks({
    resolve(specifier, context, next) {
        if (Object.hasOwn(sources, specifier)) {
            return next(
                new URL(sources[specifier], import.meta.url).href,
                context,
            );
        }

        if (specifier.startsWith(".") && context.parentURL !== undefined) {
            const source = new URL(
                specifier.replace(/\.js$/, ".ts"),
                context.parentURL,
            );
            if (source.href.endsWith(".ts") && existsSync(source)) {
                return next(source.href, context);
            }
        }

        return next(specifier, context);
    },
});

const library = await import("../src/index.ts");
const { pageCatalog, pageDocumentProblem } = library;
/** The two calls of the Page agent the eval set runs, from the source. */
export const { pageAgentPrompt, applyScript } = library;

/** The Definitions of the library, as a catalog reads them. */
export const components = Object.values(
    // @boundaries-ignore -- A dependency here would be a cycle.
    await import("@linen-ui/components/core"),
).filter((value) => typeof value === "object" && "schema" in value);

/**
 * A starting page of the set, read anew on each call.
 *
 * @param {string} name A file name in `pages`, without `.page.json`.
 * @returns {object} The Page document.
 */
export function startPage(name) {
    return JSON.parse(
        readFileSync(
            new URL(`pages/${name}.page.json`, import.meta.url),
            "utf8",
        ),
    );
}

const caseFiles = readdirSync(
    fileURLToPath(new URL("cases/", import.meta.url)),
).sort();

/** Every request, with the name of its starting page. */
export const requests = (
    await Promise.all(
        caseFiles.map(async (file) =>
            (await import(`./cases/${file}`)).default.map((entry) => ({
                page: file.replace(".mjs", ""),
                ...entry,
            })),
        ),
    )
).flat();

/**
 * Requests that can follow each other on one page: no edit undoes what
 * the checker of an earlier one reads.
 */
export const chains = [
    "O01 O02 O03 O05 O07 O08 O09 O10 O12 O18 O19 O22",
    "S07 S11 S14 S08 S12 S04 S06 S02 S01",
    "A01 A02 A03 A04 A05 A06 A08 A09 A10",
    "B01 B04 B07 B08 B11",
].map((ids) =>
    ids.split(" ").map((id) => requests.find((request) => request.id === id)),
);

/**
 * The names of the checks a page fails, empty when it is right. A catalog
 * problem, a checker that throws and a wrong change of the Node count are
 * listed too.
 *
 * @param {{ page: string, check: Function, delta?: number }} request
 * @param {object} document The page to judge.
 * @param {object[]} components
 * @param {object} [start] The page before the edit, the request's starting
 * page when left out.
 * @returns {string[]}
 */
export function failedChecks(
    request,
    document,
    components,
    start = startPage(request.page),
) {
    const before = Object.keys(start.nodes).length;
    const size = Object.keys(document.nodes).length;
    const problem = pageDocumentProblem({
        document,
        catalog: pageCatalog(components),
    });
    const failed = problem === undefined ? [] : [`catalog: ${problem}`];

    try {
        for (const [name, passed] of Object.entries(
            request.check(query(document)),
        )) {
            if (!passed) failed.push(name);
        }
    } catch (error) {
        failed.push(error.message);
    }

    if (request.delta !== undefined && size - before !== request.delta) {
        failed.push(`${size - before} more Nodes, not ${request.delta}`);
    }

    return failed;
}

/**
 * A session of the Page agent on a page, without history.
 *
 * @param {object} document
 * @param {object[]} components
 * @returns {{ document: object, components: object[], catalog: object }}
 */
export function sessionOn(document, components) {
    return { document, components, catalog: pageCatalog(components) };
}
