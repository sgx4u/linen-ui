/**
 * Every public function that runs without a page, called with the awkward
 * inputs its types allow: empty, zero, repeated, and at or just past a limit
 * of an argument. Each gives its documented result or its documented error.
 * The limits on depth and length inside a page are tested in its
 * own folder.
 */

import { expect, test } from "vitest";
import { containerDefinition, tableDefinition } from "./components.js";
import * as library from "../index.js";

const {
    applyBatch,
    applyScript,
    callPageAgentTool,
    classNameOf,
    cn,
    createChangePipeline,
    createLayerStack,
    createPageDocument,
    createPageHistory,
    defineComponent,
    isUnsafeUrl,
    missingPartComponents,
    pageAgentPrompt,
    pageCatalog,
    pageComponent,
    pageDocumentProblem,
    redoBatch,
    scrollOffsetOfIndex,
    undoBatch,
    visibleWindow,
    ...others
} = library;

const definitions = [containerDefinition, tableDefinition];
const catalog = pageCatalog(definitions);
const document = createPageDocument({ type: "Container", catalog });
const session = { document, catalog, components: definitions };

/**
 * Work on an element, or define what does. The tests in their own folders
 * hold their limits.
 */
const needElement = [
    "coverElement",
    "createTypeahead",
    "focusByKey",
    "focusFirst",
    "focusStopByKey",
    "followAnchor",
    "isComposingKey",
    "isDrawn",
    "isPreventedByPage",
    "isRtl",
    "isShadowRoot",
    "keepsDrag",
    "matchesKey",
    "preventAsBehavior",
    "rethrowLater",
    "conformanceOf",
    "defineBehavior",
    "dismiss",
    "flattenedParent",
    "focusTrap",
    "press",
    "requestDismiss",
    "watchPointerFocus",
];

/** Work on plain values. The tests of each file in `behaviors` hold their limits. */
const onValues = ["indexOfKey", "placeLayer", "searchOptions"];

/** Have no limit: a selector, the error classes, the grammar and the tool list. */
const withoutLimits = [
    "focusableSelector",
    "DefinitionError",
    "PageError",
    "pageAgentTools",
    "scriptGrammar",
];

test("every export is swept here or named with the reason it is not", () => {
    expect(Object.keys(others).sort()).toEqual(
        [...needElement, ...onValues, ...withoutLimits].sort(),
    );
});

test("cn takes nothing, brackets that do not close and a very long list", () => {
    expect(cn()).toBe("");
    expect(cn("w-[1px w-) :p-1 p-1: - ! /")).toBe("w-[1px w-) :p-1 p-1: - ! /");
    expect(cn(Array.from({ length: 10_000 }, () => "p-1"))).toBe("p-1");
});

test("visibleWindow keeps the range inside the list", () => {
    const list = {
        count: 100,
        itemSize: 10,
        scrollOffset: 0,
        viewSize: 50,
        overscan: 2,
    };

    expect(visibleWindow({ ...list, count: 0 })).toEqual({ start: 0, end: 0 });
    expect(visibleWindow({ ...list, scrollOffset: -30 })).toEqual({
        start: 0,
        end: 4,
    });
    expect(visibleWindow({ ...list, scrollOffset: 5000 })).toEqual({
        start: 100,
        end: 100,
    });
    expect(visibleWindow({ ...list, viewSize: 0, overscan: 0 })).toEqual({
        start: 0,
        end: 0,
    });
});

test("scrollOffsetOfIndex stays between zero and the furthest scroll", () => {
    const list = {
        index: 0,
        count: 100,
        itemSize: 10,
        viewSize: 50,
        align: "start",
    } as const;

    expect(scrollOffsetOfIndex({ ...list, count: 0 })).toBe(0);
    expect(scrollOffsetOfIndex({ ...list, index: -1 })).toBe(0);
    expect(scrollOffsetOfIndex({ ...list, index: 99 })).toBe(950);
    expect(scrollOffsetOfIndex({ ...list, index: 100 })).toBe(950);
    expect(scrollOffsetOfIndex({ ...list, viewSize: 5000 })).toBe(0);
});

test("a layer stack takes a remove of a layer it does not hold", () => {
    const stack = createLayerStack();
    const layer = {} as HTMLElement;
    stack.remove(layer);

    expect(stack.isTop(layer)).toBe(false);
});

test("a change pipeline takes a log limit of zero or more", () => {
    for (const logLimit of [-1, Number.NaN]) {
        expect(() => createChangePipeline({}, { logLimit })).toThrow("logLimit must be 0 or more.");
    }

    const pipeline = createChangePipeline({ open: false }, { logLimit: 0 });
    pipeline.commit({ name: "open", value: true, origin: "user" });
    expect(pipeline.get("open")).toBe(true);
    expect(pipeline.get("missing")).toBeUndefined();
});

test("only a URL that can run script is unsafe", () => {
    const answers = ["", "#", "//host", "javascript:", "data:"].map(
        isUnsafeUrl,
    );

    expect(answers).toEqual([false, false, false, true, true]);
});

test("the empty Definition works, and a second one of its name is refused", () => {
    const empty = defineComponent({
        name: "A",
        description: "A.",
        pattern: "static",
        parts: { root: { element: "div" } },
        props: {},
        classes: {},
    });

    expect(classNameOf({ base: "" })).toBe("");
    expect(missingPartComponents(empty, [])).toEqual(["A"]);
    expect(missingPartComponents(empty, ["A", "A"])).toEqual([]);
    expect(pageComponent(empty).name).toBe("A");
    expect(pageCatalog([])).toEqual({ components: {}, children: {} });
    expect(() => pageCatalog([empty, empty])).toThrow(library.PageError);
    expect(() =>
        createPageDocument({ type: "A", catalog: pageCatalog([]) }),
    ).toThrow('Component "A" is not defined');
});

test("a Batch with nothing in it keeps the document, and a bad one is refused", () => {
    const empty = applyBatch({ document, catalog, batch: [] });
    expect(empty.result.ok).toBe(true);
    expect(empty.document).toBe(document);

    const add = { op: "add", parent: document.root, type: "Container" };
    const batches: unknown[] = [
        null,
        {},
        [null],
        [{ op: "" }],
        [{ ...add, index: -1 }],
        [{ ...add, index: 1 }],
        [{ ...add, index: 0.5 }],
        [{ ...add, index: 0, parent: "" }],
        [{ op: "update", id: "__proto__", props: {} }],
        [{ op: "remove", id: document.root }],
        [{ op: "move", id: document.root, parent: document.root, index: 0 }],
        [{ op: "setStyle", id: "gone", styles: {} }],
    ];
    for (const batch of batches) {
        const outcome = applyBatch({ document, catalog, batch } as Parameters<
            typeof applyBatch
        >[0]);
        expect(outcome.result.ok).toBe(false);
        expect(outcome.document).toBe(document);
    }
});

test("a history holds one step or more, and an empty one has none to take", () => {
    for (const limit of [0, -1, 1.5, Number.NaN, Infinity]) {
        expect(() => createPageHistory(limit)).toThrow(library.PageError);
    }

    const history = createPageHistory(1);
    expect(undoBatch({ document, history, catalog }).result).toEqual({
        ok: false,
        reason: "there is nothing to undo",
    });
    expect(redoBatch({ document, history, catalog }).result).toEqual({
        ok: false,
        reason: "there is nothing to redo",
    });
});

test("a stored document that is no tree has a problem", () => {
    const own = { id: "n1", type: "Container", props: {}, children: ["n1"] };
    const stored: unknown[] = [
        null,
        {},
        { root: "n1", nodes: {} },
        { root: "n1", nodes: { n1: own } },
    ];

    expect(pageDocumentProblem({ document, catalog })).toBeUndefined();
    for (const entry of stored) {
        expect(
            pageDocumentProblem({
                document: entry as typeof document,
                catalog,
            }),
        ).toBe("the Page document is not valid");
    }
});

test("a script that says nothing whole is refused and keeps the session", () => {
    const scripts = [
        "",
        "\n",
        '"',
        "[",
        "set",
        "set n1 size",
        "set __proto__ size=mobile",
        "del n1",
        "add into n1",
        "add into n1\n repeat",
        "copy n1",
        "move",
        "move n1 into n1",
        "wrap",
        "cell n1",
        "row n1 add",
        "col n1 drop",
    ];

    for (const script of scripts) {
        const result = applyScript({ session, script });
        expect(result.output).toMatch(/^REJECTED, nothing changed\. Line 1: /);
        expect(result.applied).toBe(false);
        expect(result.session).toBe(session);
    }
    for (const input of [undefined, null, {}, { script: 1 }]) {
        const call = { session, name: "change_page", input };
        expect(callPageAgentTool(call).applied).toBe(false);
    }
    expect(
        callPageAgentTool({ session, name: "", input: {} }).output,
    ).toContain("is not defined");
    expect(
        pageAgentPrompt({ request: "", document, components: [] }).system,
    ).not.toBe("");
});
