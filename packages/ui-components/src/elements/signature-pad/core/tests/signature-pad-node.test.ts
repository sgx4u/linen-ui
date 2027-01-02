import { expect, test } from "vitest";
import { signaturePadDefinition } from "../signature-pad-definition.js";
import {
    movePen,
    signatureStroke,
    signatureToSvg,
    undoStroke,
} from "../signature-path.js";
import fixture from "./signature-pad.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(signaturePadDefinition.schema).toEqual(fixture.schema);
});

test("a stroke is a dot, a line or curves through the middles", () => {
    expect(signatureStroke([])).toBe("");
    expect(signatureStroke([[1.26, 2]])).toBe("M1.3 2l0 0");
    expect(
        signatureStroke([
            [0, 0],
            [10, 0],
        ]),
    ).toBe("M0 0L10 0");
    expect(
        signatureStroke([
            [0, 0],
            [10, 0],
            [10, 10],
        ]),
    ).toBe("M0 0Q10 0 10 5L10 10");
});

test("undo takes the last stroke, and nothing is left as null", () => {
    expect(undoStroke("M0 0l0 0M5 5l0 0")).toBe("M0 0l0 0");
    expect(undoStroke("M0 0l0 0")).toBeNull();
    expect(undoStroke(null)).toBeNull();
});

test("the SVG file has the pen and escapes what comes from outside", () => {
    expect(signatureToSvg("M0 0l0 0")).toContain('d="M0 0l0 0" fill="none" stroke="#000" stroke-width="3.5"');
    const svg = signatureToSvg('"><script>&', {
        penColor: "navy",
        penSize: "lg",
        background: "white",
    });
    expect(svg).toContain('d="&quot;>&lt;script>&amp;"');
    expect(svg).toContain('<rect width="100%" height="100%" fill="white"/>');
    expect(svg).toContain('stroke-width="5.5"');
    expect(signatureToSvg(null)).toContain('d=""');
});

test("an arrow key moves the pen, by less with Shift, and not out of the box", () => {
    const press = (key: string, shiftKey = false) => ({ key, shiftKey });

    expect(movePen([60, 150], press("ArrowRight"))).toEqual([70, 150]);
    expect(movePen([60, 150], press("ArrowUp", true))).toEqual([60, 148]);
    expect(movePen([4, 150], press("ArrowLeft"))).toEqual([0, 150]);
    expect(movePen([60, 195], press("ArrowDown"))).toEqual([60, 200]);
    expect(movePen([60, 150], press("a"))).toBeUndefined();
});
