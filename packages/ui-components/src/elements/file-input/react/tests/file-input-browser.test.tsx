import { act, createRef, useState, type ReactElement } from "react";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { conformanceOf } from "linen-ui";
import { fileInputDefinition } from "../../core/file-input-definition.js";
import { readsFromLeft } from "../../../../tests/reads-from-left.js";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import {
    FileInputModule,
    FileList,
} from "../../../../modules/file-input-module/react/file-input-module.js";
import {
    FileInputDescription,
    FileInputIcon,
    FileInputItem,
    FileInputList,
    FileInputRemove,
    FileInput,
    FileInputTitle,
} from "../file-input.js";

/** A file of this name, kind and size. */
function file(name: string, type = "text/plain", size = 3): File {
    return new File(["x".repeat(size)], name, { type });
}

/** The native field of the page. */
function field(host: HTMLElement): HTMLInputElement {
    return host.querySelector("input[type=file]") as HTMLInputElement;
}

/** The names the form would send. */
function sent(host: HTMLElement): string[] {
    const data = new FormData(host.querySelector("form") as HTMLFormElement);

    return (data.getAll("docs") as File[])
        .map((one) => one.name)
        .filter(Boolean);
}

/** The user closes the window of the browser without a choice. */
function cancel(input: HTMLInputElement): void {
    act(() => {
        input.value = "";
        input.dispatchEvent(new Event("change", { bubbles: true }));
    });
}

/** A FileInput with its FileList, held by the parent. */
function Held(): ReactElement {
    const [files, setFiles] = useState<readonly File[]>([]);

    return (
        <form>
            <FileInputModule
                label="Drop files"
                multiple
                name="docs"
                value={files}
                onValueChange={setFiles}
            />
            <FileList files={files} onFilesChange={setFiles} />
        </form>
    );
}

test("files that pass the checks are added to the list and the form, and the rest are rejected", async () => {
    const onValueChange = vi.fn();
    const onReject = vi.fn();
    const { host } = mount(
        <form>
            <FileInputModule
                label="Drop files"
                hint="Text only"
                name="docs"
                accept="text/plain"
                minSize={2}
                maxSize={5}
                maxFiles={2}
                multiple
                onValueChange={onValueChange}
                onReject={onReject}
            />
        </form>,
    );
    const input = field(host);
    expect(input.labels?.[0]?.textContent).toBe("Drop filesText only");
    expect(conformanceOf(fileInputDefinition).run({ root: host })).toEqual([]);

    const a = file("a.txt");
    await userEvent.upload(input, a);
    expect(onValueChange).toHaveBeenLastCalledWith([a]);
    expect(onReject).not.toHaveBeenCalled();

    const big = file("big.txt", "text/plain", 9);
    const small = file("small.txt", "text/plain", 1);
    const picture = file("p.png", "image/png");
    const b = file("b.txt");
    const c = file("c.txt");
    await userEvent.upload(input, [big, small, picture, b, c]);

    expect(onValueChange).toHaveBeenLastCalledWith([a, b]);
    expect(onReject).toHaveBeenLastCalledWith([
        { file: big, problem: "too-large" },
        { file: small, problem: "too-small" },
        { file: picture, problem: "type" },
        { file: c, problem: "too-many" },
    ]);
    expect(sent(host)).toEqual(["a.txt", "b.txt"]);

    onValueChange.mockClear();
    await userEvent.upload(input, big);
    cancel(input);

    expect(onValueChange).not.toHaveBeenCalled();
    expect(sent(host)).toEqual(["a.txt", "b.txt"]);
});

test("one file takes the place of the one there is", async () => {
    const onReject = vi.fn();
    const { host } = mount(
        <form>
            <FileInputModule label="One" name="docs" onReject={onReject} />
        </form>,
    );

    await userEvent.upload(field(host), file("a.txt"));
    await userEvent.upload(field(host), file("b.txt"));
    expect(sent(host)).toEqual(["b.txt"]);

    const c = file("c.txt");
    const d = file("d.txt");
    act(() => {
        const held = new DataTransfer();
        held.items.add(c);
        held.items.add(d);
        field(host).multiple = true;
        field(host).files = held.files;
        field(host).dispatchEvent(new Event("change", { bubbles: true }));
    });
    expect(sent(host)).toEqual(["c.txt"]);
    expect(onReject).toHaveBeenLastCalledWith([
        { file: d, problem: "too-many" },
    ]);
});

test("the FileList shows each file and removes one, and the form follows", async () => {
    const { host } = mount(<Held />);

    await userEvent.upload(field(host), [file("a.txt"), file("b.txt")]);
    expect(host.querySelectorAll("li")).toHaveLength(2);
    expect(host.textContent).toContain("3 B");

    await userEvent.click(page.getByRole("button", { name: "Remove a.txt" }));

    expect(host.querySelectorAll("li")).toHaveLength(1);
    expect(sent(host)).toEqual(["b.txt"]);
});

test("a parent that holds the files decides what the form sends", async () => {
    const onValueChange = vi.fn();
    const { host } = mount(
        <form>
            <FileInputModule
                label="Held"
                name="docs"
                value={[]}
                onValueChange={onValueChange}
            />
        </form>,
    );

    await userEvent.upload(field(host), file("a.txt"));

    expect(onValueChange).toHaveBeenCalledOnce();
    expect(sent(host)).toEqual([]);
});

test("the area is marked while files are held over it, and a disabled field takes none", () => {
    const { host } = mount(
        <FileInputModule label="Drop" icon={<b>icon</b>} disabled />,
    );
    const area = host.querySelector("label") as HTMLLabelElement;
    const words = area.querySelector("b") as HTMLElement;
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
    expect(field(host).disabled).toBe(true);

    drag("dragenter", area);
    expect(area.dataset.over).toBe("true");
    drag("dragleave", area, words);
    expect(area.dataset.over).toBe("true");
    drag("dragleave", area);
    expect(area.dataset.over).toBeUndefined();

    drag("dragenter", area);
    drag("drop", area);
    expect(area.dataset.over).toBeUndefined();
});

test("Parts composed by hand take props and remove a file", async () => {
    const onFilesChange = vi.fn();
    const onClick = vi.fn();
    const file = new File(["a"], "a.txt");
    mount(
        <>
            <FileInput className="extra" data-kind="f">
                <FileInputIcon className="icon-extra" />
                <FileInputTitle className="title-extra">Drop</FileInputTitle>
                <FileInputDescription id="more">Any</FileInputDescription>
            </FileInput>
            <FileInputList files={[file]} onFilesChange={onFilesChange}>
                <FileInputItem file={file} data-kind="item">
                    <FileInputRemove onClick={onClick}>
                        Take out
                    </FileInputRemove>
                </FileInputItem>
            </FileInputList>
        </>,
    );

    expect(document.querySelector(".extra")?.getAttribute("data-kind")).toBe("f");
    expect(document.querySelector(".icon-extra")).not.toBeNull();
    expect(document.querySelector(".title-extra")).not.toBeNull();
    expect(document.querySelector("#more")?.textContent).toBe("Any");

    await userEvent.click(page.getByRole("button", { name: "Take out" }));
    expect(onFilesChange).toHaveBeenCalledWith([]);
    expect(onClick).toHaveBeenCalledOnce();
});

test("FileInputRemove throws outside an item of a list", () => {
    expect(() => mount(<FileInputRemove />)).toThrow("FileInputRemove must be inside a FileInputItem of a FileInputList.");
});

test("the title says something else while files are held over the area", () => {
    const { host, redraw } = mount(
        <FileInput>
            <FileInputTitle>Drop</FileInputTitle>
        </FileInput>,
    );
    const area = host.querySelector("label") as HTMLLabelElement;
    const drag = (type: string): void => {
        act(() => {
            area.dispatchEvent(new DragEvent(type, { bubbles: true }));
        });
    };
    expect(area.textContent).toBe("Drop");

    drag("dragenter");
    expect(area.textContent).toBe("DropRelease to add");
    redraw(
        <FileInput>
            <FileInputTitle overLabel="Let go">Drop</FileInputTitle>
        </FileInput>,
    );
    expect(area.textContent).toBe("DropLet go");

    drag("drop");
    expect(area.textContent).toBe("Drop");
});

test("the files of the parent are sent after a reset too", async () => {
    const files = [file("a.txt")];
    const { host } = mount(
        <form>
            <FileInput name="docs" value={files} />
        </form>,
    );
    act(() => {
        host.querySelector("form")?.reset();
    });

    await expect.poll(() => sent(host)).toEqual(["a.txt"]);
});

test("the ref of the list is its ul", () => {
    const ref = createRef<HTMLUListElement>();
    const { host } = mount(
        <FileInputList ref={ref} files={[]} onFilesChange={() => {}} />,
    );

    expect(ref.current).toBe(host.querySelector("ul"));
});

test("a disabled button in the area does not make it look disabled, but its own state does", async () => {
    const area = (disabled: boolean): ReactElement => (
        <FileInput disabled={disabled}>
            <FileInputTitle>Drop a report here</FileInputTitle>
            <button type="button" disabled>
                Paste a link
            </button>
        </FileInput>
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

test("focus stays where it is when a file is added after a removal the parent did not take", async () => {
    const [a, b] = [file("a.txt"), file("b.txt")];
    const list = (files: readonly File[]): ReactElement => (
        <>
            <button type="button">Add</button>
            <FileList files={files} onFilesChange={() => undefined} />
        </>
    );
    const { redraw } = mount(list([a]));
    await userEvent.click(page.getByRole("button", { name: "Remove a.txt" }));
    const add = page.getByRole("button", { name: "Add" });
    await userEvent.click(add);

    redraw(list([a, b]));
    await expect.element(add).toHaveFocus();
});

test("focus goes to the next file after a removal, and to the list after the last one", async () => {
    const { host } = mount(<Held />);
    await userEvent.upload(field(host), [file("a.txt"), file("b.txt")]);

    await userEvent.click(page.getByRole("button", { name: "Remove a.txt" }));
    const next = page.getByRole("button", { name: "Remove b.txt" });
    await expect.element(next).toHaveFocus();
    await userEvent.click(next);
    await expect.element(page.getByRole("list")).toHaveFocus();
});

test("in a page read right to left the name of a file starts with its dot", () => {
    const { host } = mount(
        <div dir="rtl">
            <FileList files={[file(".gitignore")]} onFilesChange={() => {}} />
        </div>,
    );

    expect(readsFromLeft(host, ".gitignore")).toBe(true);
});
