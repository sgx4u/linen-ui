import { afterEach, expect, test } from "vitest";
import { nameOf } from "../name-of.js";

afterEach(() => {
    document.body.replaceChildren();
});

test("a control is named by its own label first, and then by those of the page", () => {
    document.body.innerHTML = `
        <label for="a"> Country </label>
        <label>Where <button id="a" type="button"></button></label>
        <button id="b" type="button" aria-label="Shade">red</button>
        <div id="c">Words</div>`;
    const name = (id: string): string => nameOf(document.getElementById(id));

    expect(name("a")).toBe("Country Where");
    expect(name("b")).toBe("Shade");
    expect(name("c")).toBe("");
    expect(name("none")).toBe("");
});

test("the elements that aria-labelledby names come first, and those that are missing count for nothing", () => {
    document.body.innerHTML = `
        <h2 id="title">Country</h2><p id="hint">of birth</p>
        <button id="a" type="button" aria-label="Shade"
            aria-labelledby="title  hint a none">India</button>
        <button id="b" type="button" aria-label="Shade"
            aria-labelledby="none">India</button>`;

    expect(nameOf(document.getElementById("a"))).toBe("Country of birth");
    expect(nameOf(document.getElementById("b"))).toBe("Shade");
});

test("a label around the control gives its own words, and not those of the control or its layer", () => {
    document.body.innerHTML = `
        <label>
            <!-- The field --> The <b>country</b>
            <button id="a" type="button">India</button>
            <div popover="manual"><p>India</p><p>France</p></div>
            you live in
        </label>`;

    expect(nameOf(document.getElementById("a"))).toBe("The country you live in");
});

test("what is hidden from a screen reader is no part of the name", () => {
    document.body.innerHTML = `
        <label for="a">Icon<span aria-hidden="true"> *</span></label>
        <button id="a" type="button">Heart</button>`;

    expect(nameOf(document.getElementById("a"))).toBe("Icon");
});
