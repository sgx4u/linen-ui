import { missingPartComponents } from "linen-ui";
import { expect, test } from "vitest";
import * as entry from "../slot.js";
import { slotDefinition } from "../../core/slot-definition.js";

test("every Part of the Definition has a component", () => {
    expect(missingPartComponents(slotDefinition, Object.keys(entry))).toEqual(
        [],
    );
});
