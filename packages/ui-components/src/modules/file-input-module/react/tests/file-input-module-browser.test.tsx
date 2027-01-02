import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { FileInputModule, FileList } from "../file-input-module.js";
import { ImageInputModule } from "../image-input-module.js";

test("titleProps and descriptionProps go to their Parts", () => {
    const { host } = mount(
        <FileInputModule
            label="Drop"
            hint="PDF"
            titleProps={{ className: "of-title" }}
            descriptionProps={{ className: "of-description" }}
        />,
    );

    expect(host.querySelector(".of-title")?.textContent).toBe("Drop");
    expect(host.querySelector(".of-description")?.textContent).toBe("PDF");
});

test("dropzoneProps, previewProps and removeProps go to their Parts", () => {
    const { host } = mount(
        <>
            <ImageInputModule
                label="Empty"
                dropzoneProps={{ className: "of-dropzone" }}
                previewProps={{ children: "Add a cover" }}
            />
            <ImageInputModule
                label="Full"
                defaultValue="/me.png"
                previewProps={{ alt: "Me" }}
                removeProps={{ className: "of-remove" }}
            />
        </>,
    );

    expect(host.querySelector("label.of-dropzone")?.textContent).toBe("Add a cover");
    expect(page.getByRole("img", { name: "Me" }).element()).toBeDefined();
    expect(host.querySelector("button.of-remove")).not.toBeNull();
});

test("a class and a native Prop go to the root of each", () => {
    const { host } = mount(
        <>
            <FileInputModule label="Drop" className="of-files" id="files" />
            <ImageInputModule label="Cover" className="of-image" id="cover" />
            <FileList
                files={[new File(["a"], "a.txt")]}
                onFilesChange={() => undefined}
                className="of-list"
                id="list"
            />
        </>,
    );

    for (const selector of [".of-files", ".of-image", ".of-list"]) {
        expect(host.querySelector(selector), selector).not.toBeNull();
    }
    expect(host.querySelector("ul.of-list")?.id).toBe("list");
});

test("without a value it lists the files, and a removal and a reset empty the field", async () => {
    const onValueChange = vi.fn();
    const { host } = mount(
        <form>
            <FileInputModule
                label="Report"
                name="report"
                multiple
                onValueChange={onValueChange}
                listProps={{ className: "of-list" }}
            />
        </form>,
    );
    const field = host.querySelector("input") as HTMLInputElement;
    const names = () =>
        [...host.querySelectorAll("li")].map(
            (item) =>
                item.querySelector("[data-slot=attachment-title]")?.textContent,
        );
    const sent = () =>
        new FormData(host.querySelector("form") as HTMLFormElement)
            .getAll("report")
            .map((file) => (file as File).name);
    const files = ["a.txt", "b.txt"].map((name) => new File(["a"], name));

    expect(names()).toEqual([]);
    await userEvent.upload(field, files);
    expect(names()).toEqual(["a.txt", "b.txt"]);
    expect(host.querySelector("ul.of-list")?.getAttribute("aria-label")).toBe("Chosen files");
    expect(onValueChange).toHaveBeenLastCalledWith(files);

    await userEvent.click(page.getByRole("button", { name: "Remove a.txt" }));
    expect(names()).toEqual(["b.txt"]);
    expect(sent()).toEqual(["b.txt"]);
    expect(onValueChange).toHaveBeenLastCalledWith([files[1]]);

    host.querySelector("form")?.reset();
    await expect.poll(names).toEqual([]);
    expect(field.files).toHaveLength(0);
    expect(onValueChange.mock.calls).toEqual([[files], [[files[1]]], [[]]]);
});

test("with a value it draws no list, and a disabled one lets no file be removed", async () => {
    const files = [new File(["a"], "a.txt")];
    const { host, redraw } = mount(
        <FileInputModule label="Report" value={files} />,
    );
    expect(host.querySelector("ul")).toBeNull();

    redraw(<FileInputModule key="own" label="Report" />);
    await userEvent.upload(
        host.querySelector("input") as HTMLInputElement,
        files,
    );
    const remove = page.getByRole("button", { name: "Remove a.txt" });
    await expect.element(remove).toBeEnabled();
    redraw(<FileInputModule key="own" label="Report" disabled />);
    await expect.element(remove).toBeDisabled();
});
