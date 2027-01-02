import { expect, test } from "vitest";
import { buttonProps } from "../../../../elements/button/core/button-definition.js";
import { buttonModuleProps } from "../button-module-definition.js";
import {
    loadingButtonLoaderClassName,
    loadingButtonWordsClassName,
} from "../loading-button-classes.js";
import {
    progressButtonBarVariant,
    progressButtonClassName,
    progressButtonPartClassName,
} from "../progress-button-classes.js";

test("it has the Props of the Button, whose variant is its buttonVariant", () => {
    const { variant, ...rest } = buttonProps;
    expect(buttonModuleProps).toMatchObject(rest);
    // Without a default, so that `cancel` and `delete` keep their own look.
    expect(buttonModuleProps.buttonVariant).toEqual({
        type: "enum",
        values: variant.values,
    });
});

test("the loader is over the words only when it replaces them", () => {
    expect(loadingButtonLoaderClassName("start")).toBe("inline-flex");
    expect(loadingButtonLoaderClassName("replace")).toBe("inline-flex absolute");
    expect(loadingButtonWordsClassName()).toContain("opacity-0");
});

test("a bar keeps the height of its Button", () => {
    expect(progressButtonClassName("lg")).toContain("min-h-12");
    expect(progressButtonPartClassName("button")).toContain("data-running:h-1.5");
});

test("the bar has the color of the Button, or the main one", () => {
    expect(progressButtonBarVariant("danger-light")).toBe("danger");
    expect(progressButtonBarVariant("secondary")).toBe("secondary");
    expect(progressButtonBarVariant("outline")).toBe("primary");
});
