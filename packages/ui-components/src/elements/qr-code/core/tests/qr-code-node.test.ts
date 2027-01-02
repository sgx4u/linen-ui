import { createQrCode } from "@sgx4u/qr-code";
import { expect, test } from "vitest";
import { qrCodeClassName, qrCodeDefinition } from "../qr-code-definition.js";
import { qrCodePath } from "../qr-code-path.js";
import fixture from "./qr-code.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(qrCodeDefinition.schema).toEqual(fixture.schema);
});

test("a code has the width of its size", () => {
    expect(qrCodeClassName("lg")).toContain("w-56");
});

test("the squares of a row are drawn as one", () => {
    const modules = [
        [true, true, false],
        [false, false, true],
    ];

    expect(qrCodePath({ modules, shape: "square" })).toBe("M0,0h2v1h-2zM2,1h1v1h-1z");
});

test("dots draw the three corner marks as rings", () => {
    const modules = createQrCode("SGX4U")?.modules ?? [];
    const path = qrCodePath({ modules, shape: "dots" });

    expect(path).toContain("a");
    expect(path.length).toBeGreaterThan(modules.length);
    expect(path).not.toContain("NaN");
});
