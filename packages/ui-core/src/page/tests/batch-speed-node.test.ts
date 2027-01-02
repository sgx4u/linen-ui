import { expect, test } from "vitest";
import { applyBatch } from "../batch.js";
import { oneCatalog, onePage } from "./fixtures.js";

/**
 * The time this process has worked, in milliseconds. A clock would also count
 * the time it waits while other test runs use the computer.
 */
function workedFor(): number {
    const { user, system } = process.cpuUsage();

    return (user + system) / 1000;
}

test("many moves under one parent stay fast", () => {
    const count = 1500;
    const adds = Array.from({ length: count }, (_, at) => ({
        op: "add",
        parent: "n1",
        type: "S",
        index: at,
        id: `k${at}`,
    }));
    const filled = applyBatch({
        document: onePage(),
        catalog: oneCatalog,
        batch: adds,
    });
    const moves = Array.from({ length: count }, (_, at) => ({
        op: "move",
        id: `k${at}`,
        parent: "n1",
        index: 0,
    }));

    const started = workedFor();
    const moved = applyBatch({
        document: filled.document,
        catalog: oneCatalog,
        batch: moves,
    });

    expect(moved.result).toMatchObject({ ok: true });
    expect(moved.document.nodes["n1"]?.children[0]).toBe(`k${count - 1}`);
    // Ranking each child without a set takes several seconds.
    expect(workedFor() - started).toBeLessThan(3000);
});

test("20,000 adds and 20,000 updates under one parent each take less than 2 seconds of work", () => {
    const count = 20000;
    let document = onePage();
    let started = workedFor();
    const added = applyBatch({
        document,
        catalog: oneCatalog,
        batch: Array.from({ length: count }, (_, index) => ({
            op: "add" as const,
            parent: "n1",
            index,
            type: "S",
        })),
    });
    expect(added.result).toEqual(expect.objectContaining({ ok: true }));
    expect(workedFor() - started).toBeLessThan(2000);
    document = added.document;

    started = workedFor();
    const updated = applyBatch({
        document,
        catalog: oneCatalog,
        batch: Object.keys(document.nodes)
            .filter((id) => id !== "n1")
            .map((id) => ({
                op: "update" as const,
                id,
                props: { a: "x" },
            })),
    });
    expect(updated.result.ok).toBe(true);
    expect(workedFor() - started).toBeLessThan(2000);
});
