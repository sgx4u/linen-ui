import { act } from "react";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { conformanceOf } from "linen-ui";
import { fileInputDefinition } from "../../core/file-input-definition.js";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import { ImageInputModule } from "../../../../modules/file-input-module/react/image-input-module.js";
import {
    ImageInputDropzone,
    ImageInputPreview,
    ImageInputRemove,
    ImageInput,
} from "../image-input.js";

const png = new File(["png"], "me.png", { type: "image/png" });
const url = "data:image/png;base64,iVBORw0KGgo=";

/** The native field of the page. */
function field(host: HTMLElement): HTMLInputElement {
    return host.querySelector("input[type=file]") as HTMLInputElement;
}

/** The names the form would send. */
function sent(host: HTMLElement): string[] {
    const data = new FormData(host.querySelector("form") as HTMLFormElement);

    return (data.getAll("avatar") as File[])
        .map((one) => one.name)
        .filter(Boolean);
}

/** The picture that is shown. */
function picture(host: HTMLElement): string | null | undefined {
    return host.querySelector("img")?.getAttribute("src");
}

test("a picture is chosen, shown, kept when a bad file is chosen, and removed", async () => {
    const onValueChange = vi.fn();
    const onReject = vi.fn();
    const revoke = vi.spyOn(URL, "revokeObjectURL");
    const { host } = mount(
        <form>
            <ImageInputModule
                label="Your picture"
                name="avatar"
                maxSize={10}
                onValueChange={onValueChange}
                onReject={onReject}
            />
        </form>,
    );
    const input = field(host);
    expect(input).toHaveAccessibleName("Your picture");
    expect(input.accept).toBe("image/*");
    expect(picture(host)).toBeUndefined();
    expect(conformanceOf(fileInputDefinition).run({ root: host })).toEqual([]);

    await userEvent.upload(input, png);
    expect(onValueChange).toHaveBeenLastCalledWith(png);
    const shown = picture(host) as string;
    expect(shown.startsWith("blob:")).toBe(true);
    expect(sent(host)).toEqual(["me.png"]);

    await userEvent.upload(
        input,
        new File(["x".repeat(20)], "big.png", { type: "image/png" }),
    );
    expect(onReject).toHaveBeenLastCalledWith("too-large");
    expect(picture(host)).toBe(shown);
    expect(sent(host)).toEqual(["me.png"]);

    // The user closes the window of the browser without a choice.
    act(() => {
        input.value = "";
        input.dispatchEvent(new Event("change", { bubbles: true }));
    });
    expect(sent(host)).toEqual(["me.png"]);
    expect(onValueChange).toHaveBeenCalledOnce();

    await userEvent.click(
        page.getByRole("button", { name: "Remove Your picture" }),
    );
    expect(onValueChange).toHaveBeenLastCalledWith(null);
    expect(revoke).toHaveBeenCalledWith(shown);
    expect(picture(host)).toBeUndefined();
    expect(sent(host)).toEqual([]);
    expect(document.activeElement).toBe(input);
    revoke.mockRestore();
});

test("the parent's picture is shown, an unsafe address is not, and a disabled one cannot be removed", () => {
    const { host, redraw } = mount(
        <form>
            <ImageInputModule
                label="Me"
                name="avatar"
                value={url}
                shape="circle"
            />
        </form>,
    );
    expect(picture(host)).toBe(url);
    expect(sent(host)).toEqual([]);

    redraw(
        <form>
            <ImageInputModule label="Me" name="avatar" value={png} />
        </form>,
    );
    expect(sent(host)).toEqual(["me.png"]);

    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    redraw(
        <form>
            <ImageInputModule
                label="Me"
                name="avatar"
                value="javascript:alert(1)"
                disabled
            />
        </form>,
    );
    expect(picture(host)).toBeNull();
    expect(sent(host)).toEqual([]);
    expect(field(host).disabled).toBe(true);
    expect(host.querySelector("button")).toBeNull();
    warn.mockRestore();
});

test("the area is marked while a file is held over it, also over what it holds", () => {
    const { host } = mount(<ImageInputModule label="Me" defaultValue={url} />);
    const area = host.querySelector("label") as HTMLLabelElement;
    const inside = area.querySelector("img") as HTMLElement;
    const drag = (
        type: string,
        target: Element,
        relatedTarget: Element | null = null,
    ): void => {
        act(() => {
            target.dispatchEvent(
                new DragEvent(type, { bubbles: true, relatedTarget }),
            );
        });
    };

    drag("dragenter", area);
    drag("dragleave", area, inside);
    expect(area.dataset.over).toBe("true");
    drag("dragleave", inside);
    expect(area.dataset.over).toBeUndefined();

    drag("dragenter", area);
    drag("drop", area);
    expect(area.dataset.over).toBeUndefined();
});

test("Parts composed by hand show a picture and remove it", async () => {
    const onValueChange = vi.fn();
    mount(
        <ImageInput
            label="Face"
            className="extra"
            defaultValue={new File(["a"], "a.png", { type: "image/png" })}
            onValueChange={onValueChange}
        >
            <ImageInputDropzone className="zone-extra">
                <ImageInputPreview alt="Your face" data-kind="face">
                    Add one
                </ImageInputPreview>
            </ImageInputDropzone>
            <ImageInputRemove>Clear</ImageInputRemove>
        </ImageInput>,
    );
    const picture = document.querySelector("img[data-kind=face]");

    expect(document.querySelector(".extra .zone-extra")).not.toBeNull();
    expect(picture?.getAttribute("src")).toMatch(/^blob:/);
    await userEvent.click(page.getByRole("button", { name: "Clear" }));
    expect(onValueChange).toHaveBeenCalledWith(null);
    await expect.element(page.getByText("Add one")).toBeInTheDocument();
    expect(page.getByRole("button", { name: "Clear" }).all()).toHaveLength(0);
});

test("a Part throws outside an ImageInput", () => {
    expect(() => mount(<ImageInputDropzone />)).toThrow("ImageInputDropzone must be inside an ImageInput.");
});

test("an arrow shows over the picture while a new one is held over it", () => {
    const { host } = mount(
        <ImageInput label="Avatar" defaultValue="/a.png">
            <ImageInputDropzone />
        </ImageInput>,
    );
    const area = host.querySelector("label") as HTMLLabelElement;
    expect(area.querySelector("svg")).toBeNull();

    act(() => {
        area.dispatchEvent(new DragEvent("dragenter", { bubbles: true }));
    });
    expect(area.querySelector("svg")).not.toBeNull();
});

test("a picture to start with is sent after a reset too", async () => {
    const { host } = mount(
        <form>
            <ImageInput
                label="Picture"
                name="avatar"
                defaultValue={new File(["x"], "a.png", { type: "image/png" })}
            >
                <ImageInputDropzone />
            </ImageInput>
        </form>,
    );
    const form = host.querySelector("form") as HTMLFormElement;
    act(() => {
        form.reset();
    });

    await expect
        .poll(() => (new FormData(form).get("avatar") as File).name)
        .toBe("a.png");
});

test("a disabled button in the area does not make it look disabled, but its own state does", async () => {
    const area = (disabled: boolean) => (
        <ImageInput label="Your picture" disabled={disabled}>
            <ImageInputDropzone>
                <button type="button" disabled>
                    Edit
                </button>
            </ImageInputDropzone>
        </ImageInput>
    );
    const { host, redraw } = mount(area(false));
    await stylePage();
    const label = host.querySelector("label") as HTMLElement;

    expect(getComputedStyle(label).opacity).toBe("1");
    expect(getComputedStyle(label).pointerEvents).toBe("auto");
    redraw(area(true));
    expect(getComputedStyle(label).pointerEvents).toBe("none");
    await expect.poll(() => getComputedStyle(label).opacity).toBe("0.5");
});

test("a reset takes back the picture it started with and tells the parent", async () => {
    const onValueChange = vi.fn();
    const { host } = mount(
        <form>
            <ImageInputModule
                label="Me"
                defaultValue={url}
                onValueChange={onValueChange}
            />
        </form>,
    );
    await userEvent.click(page.getByRole("button", { name: "Remove Me" }));
    expect(picture(host)).toBeUndefined();

    host.querySelector("form")?.reset();
    await expect.poll(() => picture(host)).toBe(url);
    expect(onValueChange.mock.calls).toEqual([[null], [url]]);
});

test("a required one asks for a file, unless a picture is there already", () => {
    const form = (value: string | null) => (
        <form>
            <ImageInputModule label="Me" value={value} required />
        </form>
    );
    const { host, redraw } = mount(form(null));
    expect(host.querySelector("form")?.checkValidity()).toBe(false);

    redraw(form(url));
    expect(host.querySelector("form")?.checkValidity()).toBe(true);
});
