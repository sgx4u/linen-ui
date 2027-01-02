import { expect, test } from "vitest";
import { fileProblem } from "../file-check.js";

const photo = { name: "Photo.PNG", type: "image/png", size: 100 };

test.each([
    [{}, undefined],
    [{ accept: "" }, undefined],
    [{ accept: " , " }, undefined],
    [{ accept: ".png" }, undefined],
    [{ accept: "IMAGE/PNG" }, undefined],
    [{ accept: "image/*" }, undefined],
    [{ accept: ".pdf, image/*" }, undefined],
    [{ accept: ".pdf" }, "type"],
    [{ accept: "image/jpeg" }, "type"],
    [{ accept: "video/*" }, "type"],
    [{ minSize: 100, maxSize: 100 }, undefined],
    [{ minSize: 101 }, "too-small"],
    [{ maxSize: 99 }, "too-large"],
    [{ accept: ".pdf", maxSize: 1 }, "type"],
])("with the rules %o a file gets %s", (rules, problem) => {
    expect(fileProblem(photo, rules)).toBe(problem);
});

test("a file with no type counts by the ending of its name", () => {
    const scan = { name: "scan.pdf", type: "", size: 1 };

    expect(fileProblem(scan, { accept: "application/pdf" })).toBeUndefined();
    expect(fileProblem(scan, { accept: "image/*" })).toBe("type");
});
