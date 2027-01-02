import { expect, test } from "vitest";
import { applyBatch, createPageDocument, pageCatalog } from "linen-ui";
import { timerDefinition } from "../timer-definition.js";
import fixture from "./timer.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(timerDefinition.schema).toEqual(fixture.schema);
});

test("a page takes only a date and time of the calendar, with a zone", () => {
    const catalog = pageCatalog([timerDefinition]);
    const document = createPageDocument({
        type: "Timer",
        props: { endsAt: "2030-01-31T09:00:00Z" },
        catalog,
    });
    /** The reason a page gives for `endsAt`, or `undefined`. */
    const refusal = (endsAt: string) => {
        const { result } = applyBatch({
            document,
            batch: [{ op: "update", id: document.root, props: { endsAt } }],
            catalog,
        });
        return result.ok ? undefined : result.reason;
    };

    for (const moment of [
        "2028-02-29T00:00:00Z",
        "2030-12-31T23:59:59.5+05:30",
    ]) {
        expect(refusal(moment), moment).toBeUndefined();
    }
    for (const text of [
        "soon",
        "",
        "2030-01-31",
        "2030-01-31T09:00:00",
        "2030-01-31T09:00Z",
        "2030-02-29T09:00:00Z",
        "2030-13-01T09:00:00Z",
        "2030-01-31T24:00:00Z",
        "2030-01-31T25:00:00Z",
    ]) {
        expect(refusal(text), text).toBe(
            `Timer.endsAt expects a date-time, such as "2030-01-31T09:00:00Z", received ${JSON.stringify(text)}`,
        );
    }
});
