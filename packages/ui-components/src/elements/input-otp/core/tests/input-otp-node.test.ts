import { expect, test } from "vitest";
import { inputOtpDefinition } from "../input-otp-definition.js";
import fixture from "./input-otp.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(inputOtpDefinition.schema).toEqual(fixture.schema);
});
