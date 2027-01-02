import { expect, test } from "vitest";
import { mount } from "../../../../tests/mount.js";
import { SignaturePadModule } from "../signature-pad-module.js";

/** The words of the buttons, which each have an icon too. */
const buttonsIn = (host: HTMLElement): (string | null)[] =>
    [...host.querySelectorAll("button:has(svg)")].map(
        (button) => button.textContent,
    );

test("the buttons and the empty place have the words of the app when it gives them", () => {
    const { host, redraw } = mount(<SignaturePadModule label="Signature" />);
    expect(buttonsIn(host)).toEqual(["Undo", "Clear"]);
    expect(host.textContent).toContain("Sign here");

    redraw(
        <SignaturePadModule
            label="Signature"
            labels={{
                placeholder: "Signez ici",
                undo: "Annuler",
                clear: "Effacer",
                empty: "Vide",
            }}
        />,
    );
    expect(buttonsIn(host)).toEqual(["Annuler", "Effacer"]);
    expect(host.textContent).toContain("Vide");
    expect(host.textContent).toContain("Signez ici");
    expect(host.textContent).not.toContain("Sign here");
});

test("one that is only read has no buttons", () => {
    const { host } = mount(<SignaturePadModule label="Signature" readOnly />);

    expect(buttonsIn(host)).toEqual([]);
});
