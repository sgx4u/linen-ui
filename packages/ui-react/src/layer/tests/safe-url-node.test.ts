import { afterEach, beforeEach, expect, test, vi } from "vitest";
// Reads the core before the first test, so its time limit does not count that.
import "../safe-url.js";

beforeEach(() => {
    vi.resetModules();
});

afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
});

/**
 * Imports `safeUrl` again after a module reset, so no Prop name counts as
 * warned, with `console.warn` silenced and watched.
 */
async function load() {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const { safeUrl } = await import("../safe-url.js");

    return { safeUrl, warn };
}

test("safe, relative, image data and missing URLs pass unchanged", async () => {
    const { safeUrl, warn } = await load();

    for (const url of [
        "https://example.com/a",
        "/docs",
        "../a.png",
        "#top",
        "mailto:a@example.com",
        "data:image/png;base64,AAAA",
        "",
    ]) {
        expect(safeUrl(url, "href")).toBe(url);
    }

    expect(safeUrl(undefined, "href")).toBeUndefined();
    expect(warn).not.toHaveBeenCalled();
});

test("an unsafe URL is dropped, with one warning per Prop name", async () => {
    const { safeUrl, warn } = await load();

    expect(safeUrl("javascript:alert(1)", "href")).toBeUndefined();
    expect(safeUrl(" Java\tScript:alert(1)", "href")).toBeUndefined();
    expect(safeUrl("data:text/html,x", "src")).toBeUndefined();

    expect(warn.mock.calls.map(([message]) => message as string)).toEqual([
        expect.stringContaining('"href"'),
        expect.stringContaining('"src"'),
    ]);
});

test("production drops the URL without a warning", async () => {
    vi.stubEnv("NODE_ENV", "production");
    const { safeUrl, warn } = await load();

    expect(safeUrl("vbscript:x", "href")).toBeUndefined();
    expect(warn).not.toHaveBeenCalled();
});

test("a missing process drops the URL and does not throw", async () => {
    const { safeUrl, warn } = await load();
    vi.stubGlobal("process", undefined);
    const url = safeUrl("javascript:x", "href");
    vi.unstubAllGlobals();

    expect(url).toBeUndefined();
    expect(warn).not.toHaveBeenCalled();
});
