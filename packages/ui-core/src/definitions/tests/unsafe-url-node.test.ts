import { expect, test } from "vitest";
import { isUnsafeUrl } from "../unsafe-url.js";

test.each([
    ["javascript:x", true],
    [" Java\tScript:x", true],
    ["\u0001vbscript:x", true],
    ["data:text/html,x", true],
    ["data:imagex/png,x", true],
    ["data:image/png;base64,x", false],
    ["data:image/svg+xml,<svg/>", false],
    ["https://a.test/?next=javascript:1", false],
    ["/javascript:x", false],
    ["mailto:a@b.test", false],
    ["", false],
])("whether %j can run script: %s", (url, unsafe) => {
    expect(isUnsafeUrl(url)).toBe(unsafe);
});
