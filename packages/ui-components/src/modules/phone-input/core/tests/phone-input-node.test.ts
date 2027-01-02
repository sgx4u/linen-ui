import { expect, test } from "vitest";
import {
    phoneInputButtonSize,
    phoneInputDefinition,
    phoneInputPartClassName,
} from "../phone-input-definition.js";
import {
    countryOfText,
    dialOf,
    phoneNumberIssue,
    textOfValue,
    valueOfText,
    writePhoneNumber,
} from "../phone-number.js";
import fixture from "./phone-input.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(phoneInputDefinition.schema).toEqual(fixture.schema);
    expect(phoneInputButtonSize("md")).toBe("sm");
    expect(phoneInputPartClassName("content")).toContain("w-72");
});

test("a country is dialled with its code and its trunk digit", () => {
    expect(dialOf("US")).toMatchObject({ callingCode: "1", trunk: "" });
    expect(dialOf("GB")).toMatchObject({ callingCode: "44", trunk: "0" });
});

test("the value is E.164 as far as the text goes", () => {
    expect(valueOfText("", "US")).toBe("");
    expect(valueOfText("(415) 5", "US")).toBe("+14155");
    expect(valueOfText("1 415", "US")).toBe("+1415");
    expect(valueOfText("0", "GB")).toBe("");
    expect(valueOfText("07400 12", "GB")).toBe("+44740012");
    expect(valueOfText("07400 123456", "GB")).toBe("+447400123456");
    expect(valueOfText("+44 (0)20", "US")).toBe("+4420");
    expect(valueOfText("+", "US")).toBe("");
});

test("a number of the country is written as inside it", () => {
    expect(textOfValue("", "US")).toBe("");
    expect(textOfValue("+14155550123", "US")).toBe("(415) 555-0123");
    expect(textOfValue("+1415555", "US")).toBe("(415) 555");
    expect(textOfValue("+447400123456", "GB")).toBe("07400 123456");
    expect(textOfValue("+447400123456", "US")).toBe("+44 7400 123456");
    expect(textOfValue("07400123456", "GB")).toBe("07400 123456");
});

test("the caret stays beside its digit", () => {
    expect(
        writePhoneNumber({ text: "4155550123", caret: 3, country: "US" }),
    ).toEqual({ text: "(415) 555-0123", caret: 4 });
    expect(
        writePhoneNumber({ text: "41a5", caret: 4, country: "US" }).text,
    ).toBe("(415)");
});

test("a calling code gives the country, and the countries limit the valid", () => {
    expect(countryOfText("+44 7", "US")).toBe("GB");
    expect(phoneNumberIssue({ text: "", country: "US" })).toBe("empty");
    expect(
        phoneNumberIssue({
            text: "+44 7400 123456",
            country: "US",
            countries: ["US"],
        }),
    ).toBe("unknownCountry");
});

test("a code that is no country has nothing to dial, and keeps the digits", () => {
    expect(dialOf("ZZ")).toEqual({ callingCode: "", trunk: "", example: "" });
    expect(textOfValue("+999999", "ZZ").replace(/\D/g, "")).toBe("999999");
});

test("a valid number of one of the countries has no issue", () => {
    expect(
        phoneNumberIssue({
            text: "(415) 555-0123",
            country: "US",
            countries: ["US"],
        }),
    ).toBeUndefined();
});
