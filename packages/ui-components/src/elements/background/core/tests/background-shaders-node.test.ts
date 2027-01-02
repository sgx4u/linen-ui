import { expect, test } from "vitest";
import {
    BACKGROUND_MAX_COLORS,
    backgroundEffects,
    backgroundFragmentShader,
} from "../background-shaders.js";

test("each of the seven effects has a shader of its own, with room for every color", () => {
    const shaders = backgroundEffects.map(backgroundFragmentShader);

    expect(new Set(shaders).size).toBe(7);
    for (const shader of shaders) {
        expect(shader.startsWith("#version 300 es")).toBe(true);
        expect(shader).toContain(`colors[${String(BACKGROUND_MAX_COLORS)}]`);
    }
});
