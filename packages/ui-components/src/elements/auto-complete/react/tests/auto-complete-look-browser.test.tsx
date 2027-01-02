import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { draw, host } from "../../../../tests/core/draw.js";
import { OptionList } from "../../../select/react/option-list.js";
import { AutoComplete, AutoCompleteInput } from "../auto-complete.js";

test("the field fills the box around it, which the options are placed by", () => {
    draw(
        renderToStaticMarkup(
            <AutoComplete>
                <AutoCompleteInput aria-label="City" />
            </AutoComplete>,
        ),
    );
    const box = host.querySelector("[data-slot=auto-complete]")!;
    const field = host.querySelector("input")!;

    expect(box.getBoundingClientRect().width).toBe(320);
    expect(field.getBoundingClientRect()).toEqual(box.getBoundingClientRect());
    expect(getComputedStyle(field).borderWidth).toBe("1px");
});

test("only the option the keys or the pointer are on has a background", () => {
    draw(
        renderToStaticMarkup(
            <>
                <OptionList
                    id="city"
                    label="City"
                    options={[
                        { value: "ccu", label: "Kolkata" },
                        { value: "bom", label: "Mumbai" },
                    ]}
                    active={1}
                    onActiveChange={() => undefined}
                    onChoose={() => undefined}
                />
                <div className="bg-muted-accent" data-target="" />
            </>,
        ),
    );
    const [color, ...backgrounds] = [
        host.querySelector("[data-target]")!,
        ...host.querySelectorAll("[role=option]"),
    ].map((element) => getComputedStyle(element).backgroundColor);

    expect(backgrounds).toEqual(["rgba(0, 0, 0, 0)", color]);
});
