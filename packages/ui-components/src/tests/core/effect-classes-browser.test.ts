import { expect, onTestFinished, test } from "vitest";
import { stylePage } from "../style-page.js";

test.each(["shimmer", "shimmer-box"])(
    "the band of %s follows the reading direction of the part it is in",
    async (name) => {
        const page = document.createElement("div");
        page.innerHTML = `
            <p class="${name}">normal</p>
            <p class="${name}" dir="rtl">reverse</p>
            <div dir="rtl">
                <p class="${name}">reverse</p>
                <p class="${name}" dir="ltr">normal</p>
                <div dir="ltr"><p class="${name}">normal</p></div>
            </div>`;
        document.body.append(page);
        onTestFinished(() => {
            page.remove();
        });
        await stylePage();

        const bands = [...page.querySelectorAll("p")];
        expect(
            bands.map((band) => getComputedStyle(band).animationDirection),
        ).toEqual(bands.map((band) => band.textContent));
    },
);
