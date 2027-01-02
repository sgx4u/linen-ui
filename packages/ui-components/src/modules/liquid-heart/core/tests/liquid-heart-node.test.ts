import { expect, test } from "vitest";
import {
    liquidHeartClassName,
    liquidHeartPartClassName,
} from "../liquid-heart-definition.js";

test("the heart fills while its Toggle is pressed, and moves with no reduced motion", () => {
    expect(liquidHeartClassName()).toContain("aria-pressed:bg-transparent");
    const liquid = liquidHeartPartClassName("liquid");
    expect(liquid).toContain("in-aria-pressed:mask-position-");
    expect(liquid).toContain("motion-reduce:transition-none");
});
