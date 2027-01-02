import { createPortal } from "react-dom";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { conformanceOf } from "linen-ui";
import { treeViewDefinition } from "../../core/tree-view-definition.js";
import { mount } from "../../../../tests/mount.js";
import { TreeItemModule } from "../../../../modules/tree-view-module/react/tree-item-module.js";
import { TreeItemContent, TreeItem, TreeItemTrigger } from "../tree-item.js";
import { TreeView, type TreeViewPropsType } from "../tree-view.js";

const files = (props: Omit<TreeViewPropsType, "label">) => (
    <TreeView label="Files" {...props}>
        <TreeItemModule value="src" label="src" icon={<i />}>
            <TreeItemModule value="main" label="main.ts" />
            <TreeItemModule value="util" label="util.ts" />
        </TreeItemModule>
        <TreeItemModule value="docs" label="docs">
            <TreeItemModule value="guide" label="guide.md" />
        </TreeItemModule>
        <TreeItemModule value="readme" label="README.md" />
    </TreeView>
);

/** A tree whose first item, a middle one and a child are disabled. */
const locked = (
    <TreeView label="Files" defaultExpanded={["box", "shut"]}>
        <TreeItemModule value="first" label="alpha" disabled />
        <TreeItemModule value="box" label="box">
            <TreeItemModule value="no" label="nope" disabled />
            <TreeItemModule value="yes" label="yes" />
        </TreeItemModule>
        <TreeItemModule value="shut" label="shut" disabled>
            <TreeItemModule value="in" label="inner" />
        </TreeItemModule>
    </TreeView>
);

const item = (value: string): HTMLElement =>
    document.querySelector(`[data-value=${value}]`) as HTMLElement;
const tree = (): HTMLElement =>
    page.getByRole("tree", { name: "Files" }).element() as HTMLElement;
const press = (value: string): void => {
    (item(value).firstElementChild as HTMLElement).click();
};
const pressArrow = (value: string): void => {
    item(value)
        .querySelector(":scope > div > svg")
        ?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
};
const focused = (): string | undefined =>
    (document.activeElement as HTMLElement).dataset["value"];
const selected = (): (string | undefined)[] =>
    [...document.querySelectorAll<HTMLElement>("[aria-selected=true]")].map(
        (one) => one.dataset["value"],
    );

test("a press chooses an item, and a press on its arrow only opens it", async () => {
    const onValueChange = vi.fn();
    const onExpandedChange = vi.fn();
    const { host } = mount(files({ onValueChange, onExpandedChange }));
    expect(item("src").getAttribute("aria-expanded")).toBe("false");
    expect(item("readme").hasAttribute("aria-expanded")).toBe(false);

    await userEvent.click(page.getByText("README.md"));
    expect(onValueChange).toHaveBeenLastCalledWith(["readme"]);
    expect(selected()).toEqual(["readme"]);

    pressArrow("src");
    await vi.waitFor(() => {
        expect(item("src").getAttribute("aria-expanded")).toBe("true");
    });
    expect(onExpandedChange).toHaveBeenLastCalledWith(["src"]);
    expect(selected()).toEqual(["readme"]);
    expect(
        page.getByRole("treeitem", { name: "main.ts" }).element(),
    ).toBeDefined();

    pressArrow("src");
    await vi.waitFor(() => {
        expect(onExpandedChange).toHaveBeenLastCalledWith([]);
    });
    await vi.waitFor(() => {
        expect(item("main")).toBeNull();
    });
    expect(conformanceOf(treeViewDefinition).run({ root: host })).toEqual([]);
});

test("a press on an item that holds more also opens or closes it", async () => {
    const onExpandedChange = vi.fn();
    mount(files({ onExpandedChange }));

    await userEvent.click(page.getByText("src"));
    expect(selected()).toEqual(["src"]);
    expect(item("src").getAttribute("aria-expanded")).toBe("true");
    await userEvent.click(page.getByText("main.ts"));
    expect(selected()).toEqual(["main"]);
    expect(item("src").getAttribute("aria-expanded")).toBe("true");
    await userEvent.click(page.getByText("src"));
    expect(selected()).toEqual(["src"]);
    expect(item("src").getAttribute("aria-expanded")).toBe("false");

    // By the keys, too.
    await userEvent.keyboard("{ArrowDown}{Enter}");
    expect(item("docs").getAttribute("aria-expanded")).toBe("true");
    await userEvent.keyboard(" ");
    expect(item("docs").getAttribute("aria-expanded")).toBe("false");
    expect(onExpandedChange.mock.calls).toEqual([
        [["src"]],
        [[]],
        [["docs"]],
        [[]],
    ]);
});

test("with multiple a second press lets go of an item", async () => {
    const onValueChange = vi.fn();
    mount(files({ multiple: true, onValueChange }));
    expect(tree().getAttribute("aria-multiselectable")).toBe("true");

    await userEvent.click(page.getByText("README.md"));
    await userEvent.click(page.getByText("docs"));
    await userEvent.click(page.getByText("README.md"));

    expect(onValueChange.mock.calls).toEqual([
        [["readme"]],
        [["readme", "docs"]],
        [["docs"]],
    ]);
});

test("a parent decides what is chosen and open", async () => {
    const onValueChange = vi.fn();
    const onExpandedChange = vi.fn();
    mount(
        files({
            value: ["src"],
            expanded: ["docs"],
            onValueChange,
            onExpandedChange,
        }),
    );

    await userEvent.click(page.getByText("README.md"));
    pressArrow("src");

    expect(onValueChange).toHaveBeenLastCalledWith(["readme"]);
    expect(onExpandedChange).toHaveBeenLastCalledWith(["docs", "src"]);
    expect(selected()).toEqual(["src"]);
    expect(item("main")).toBeNull();
    expect(item("guide")).not.toBeNull();
});

test("the tree is one tab stop that returns to the last item, or else the chosen one", async () => {
    mount(
        <>
            <button type="button">Before</button>
            {files({ defaultValue: ["docs"] })}
            <button type="button">After</button>
        </>,
    );
    const before = page
        .getByRole("button", { name: "Before" })
        .element() as HTMLElement;

    before.focus();
    await userEvent.tab();
    expect(focused()).toBe("docs");

    await userEvent.keyboard("{ArrowDown}");
    expect(focused()).toBe("readme");
    await userEvent.tab();
    expect(document.activeElement?.textContent).toBe("After");
    await userEvent.tab({ shift: true });
    expect(focused()).toBe("readme");
    await userEvent.tab({ shift: true });
    expect(document.activeElement).toBe(before);
});

test("arrows move and open and close, and Enter and the space bar choose", async () => {
    const onValueChange = vi.fn();
    mount(files({ onValueChange }));
    tree().focus();
    expect(focused()).toBe("src");

    await userEvent.keyboard("{ArrowUp}");
    expect(focused()).toBe("src");
    await userEvent.keyboard("{ArrowRight}");
    expect(item("src").getAttribute("aria-expanded")).toBe("true");
    expect(focused()).toBe("src");
    await userEvent.keyboard("{ArrowRight}");
    expect(focused()).toBe("main");
    await userEvent.keyboard("{ArrowRight}");
    expect(focused()).toBe("main");
    await userEvent.keyboard("{ArrowDown}{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith(["util"]);
    await userEvent.keyboard("{ArrowLeft}");
    expect(focused()).toBe("src");
    await userEvent.keyboard(" ");
    expect(onValueChange).toHaveBeenLastCalledWith(["src"]);
    await userEvent.keyboard("{ArrowRight}{ArrowLeft}");
    expect(item("src").getAttribute("aria-expanded")).toBe("false");
    await userEvent.keyboard("{ArrowLeft}");
    expect(focused()).toBe("src");
    await userEvent.keyboard("{End}");
    expect(focused()).toBe("readme");
    await userEvent.keyboard("{Home}");
    expect(focused()).toBe("src");
});

test("typed letters go to the item they name", async () => {
    mount(files({}));
    tree().focus();

    await userEvent.keyboard("r");
    expect(focused()).toBe("readme");
    await userEvent.keyboard("{F2}z");
    expect(focused()).toBe("readme");
});

test("typed letters pass over the text of an icon", async () => {
    mount(
        <TreeView label="Files">
            <TreeItemModule value="alpha" label="alpha" />
            <TreeItemModule
                value="beta"
                label="beta"
                icon={<span aria-hidden="true">📄</span>}
            />
        </TreeView>,
    );
    tree().focus();

    await userEvent.keyboard("b");
    expect(focused()).toBe("beta");
});

test("from right to left the left arrow opens and the right arrow closes", async () => {
    mount(<div dir="rtl">{files({})}</div>);
    tree().focus();

    await userEvent.keyboard("{ArrowLeft}");
    expect(item("src").getAttribute("aria-expanded")).toBe("true");
    await userEvent.keyboard("{ArrowRight}");
    expect(item("src").getAttribute("aria-expanded")).toBe("false");
});

test("a disabled item cannot be chosen or opened, and the keys pass it", async () => {
    mount(locked);
    tree().focus();
    expect(focused()).toBe("box");

    await userEvent.keyboard("{ArrowRight}");
    expect(focused()).toBe("yes");
    await userEvent.keyboard("{ArrowUp}");
    expect(focused()).toBe("box");
    await userEvent.keyboard("n");
    expect(focused()).toBe("box");
    await userEvent.keyboard("{End}");
    expect(focused()).toBe("in");
    await userEvent.keyboard("{ArrowLeft}");
    expect(focused()).toBe("in");

    press("shut");
    pressArrow("shut");
    expect(selected()).toEqual([]);
    expect(item("in")).not.toBeNull();

    // A press with the pointer can still put focus on it.
    item("shut").focus();
    await userEvent.keyboard("{ArrowLeft}{Enter}");
    expect(selected()).toEqual([]);
    expect(item("in")).not.toBeNull();
    await userEvent.keyboard("{ArrowDown}");
    expect(focused()).toBe("box");
});

test("a disabled tree is no tab stop and nothing can be chosen", async () => {
    const onValueChange = vi.fn();
    mount(files({ disabled: true, onValueChange }));

    expect(tree().getAttribute("aria-disabled")).toBe("true");
    expect(tree().tabIndex).toBe(-1);
    press("readme");
    tree().focus();
    await userEvent.keyboard("{ArrowDown}r");
    expect(document.activeElement).toBe(tree());
    expect(onValueChange).not.toHaveBeenCalled();
});

test("an item outside a TreeView is an error", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});

    expect(() => mount(<TreeItemModule value="a" label="a" />)).toThrow("TreeItem must be inside a TreeView.");

    error.mockRestore();
});

test("an item composed by hand opens, is chosen, and takes native props", async () => {
    const onFocus = vi.fn();
    const onKeyDown = vi.fn();
    const onBlur = vi.fn();
    const { host } = mount(
        <TreeView
            label="Files"
            id="tree"
            onFocus={onFocus}
            onBlur={onBlur}
            onKeyDown={onKeyDown}
        >
            <TreeItem value="src" className="p-9">
                <TreeItemTrigger data-kind="row">src</TreeItemTrigger>
                <TreeItemContent className="ms-9">
                    <TreeItemModule value="main" label="main.ts" />
                </TreeItemContent>
            </TreeItem>
            <TreeItem value="lock">
                <TreeItemTrigger
                    onClick={(event) => {
                        event.preventDefault();
                    }}
                >
                    kept
                </TreeItemTrigger>
                <TreeItemContent />
            </TreeItem>
        </TreeView>,
    );

    await userEvent.click(page.getByText("kept"));
    expect(selected()).toEqual([]);
    expect(item("lock").hasAttribute("aria-expanded")).toBe(false);

    await userEvent.click(page.getByText("src"));
    item("src").focus();
    await userEvent.keyboard("{Home}");
    (document.activeElement as HTMLElement).blur();

    expect(selected()).toEqual(["src"]);
    expect(item("src").getAttribute("aria-expanded")).toBe("true");
    expect(item("src").className).toContain("p-9");
    expect(host.querySelector("[role=group]")?.className).toContain("ms-9");
    expect(host.querySelector("[data-kind=row]")).not.toBeNull();
    expect(host.querySelector("#tree")).not.toBeNull();
    expect(onFocus).toHaveBeenCalled();
    expect(onBlur).toHaveBeenCalled();
    expect(onKeyDown).toHaveBeenCalled();
    expect(() => mount(<TreeItemTrigger />)).toThrow("TreeItemTrigger must be inside a TreeItem.");
});

test("a key with Alt, Ctrl or Meta is left to the browser", async () => {
    const onExpandedChange = vi.fn();
    const onValueChange = vi.fn();
    mount(files({ onExpandedChange, onValueChange }));
    item("src").focus();
    for (const modifier of ["altKey", "ctrlKey", "metaKey"] as const) {
        for (const key of ["ArrowRight", "ArrowDown", "Enter"]) {
            const event = new KeyboardEvent("keydown", {
                key,
                [modifier]: true,
                bubbles: true,
                cancelable: true,
            });
            item("src").dispatchEvent(event);
            expect(event.defaultPrevented).toBe(false);
        }
    }

    expect(focused()).toBe("src");
    expect(onExpandedChange).not.toHaveBeenCalled();
    expect(onValueChange).not.toHaveBeenCalled();
});

test("focus comes back to the item whose button had it last", async () => {
    mount(
        <>
            <TreeView label="Files">
                <TreeItem value="a">
                    <TreeItemTrigger>a</TreeItemTrigger>
                </TreeItem>
                <TreeItem value="b">
                    <TreeItemTrigger>
                        b
                        <button
                            type="button"
                            // The press does not choose the item.
                            onClick={(event) => {
                                event.stopPropagation();
                            }}
                        >
                            Copy
                        </button>
                    </TreeItemTrigger>
                </TreeItem>
            </TreeView>
            <button type="button">After</button>
        </>,
    );
    await userEvent.click(page.getByRole("button", { name: "Copy" }));
    await userEvent.click(page.getByRole("button", { name: "After" }));
    tree().focus();

    expect(focused()).toBe("b");
});

test("the tree is a tab stop again after its focused item is taken away", async () => {
    const tree = (names: readonly string[]) => (
        <>
            <button type="button">Before</button>
            <TreeView label="Files">
                {names.map((name) => (
                    <TreeItemModule key={name} value={name} label={name} />
                ))}
            </TreeView>
        </>
    );
    const { redraw } = mount(tree(["a", "b"]));
    const before = page
        .getByRole("button", { name: "Before" })
        .element() as HTMLElement;
    before.focus();
    await userEvent.tab();
    expect(focused()).toBe("a");

    redraw(tree(["a", "b", "c"]));
    expect(focused()).toBe("a");
    redraw(tree(["b"]));
    await expect
        .element(page.getByRole("tree"))
        .toHaveAttribute("tabindex", "0");
    before.focus();
    await userEvent.tab();

    expect(focused()).toBe("b");
});

test("Shift and Tab leave a tree in a shadow root after an item opened", async () => {
    const { host } = mount(<div />);
    const root = (host.firstElementChild as HTMLElement).attachShadow({
        mode: "open",
    });
    mount(
        createPortal(
            <>
                <button type="button">Before</button>
                {files({})}
            </>,
            root,
        ),
    );
    const tree = root.querySelector("[role=tree]") as HTMLElement;
    root.querySelector("button")?.focus();
    await userEvent.tab();
    expect(tree.tabIndex).toBe(-1);
    await userEvent.keyboard("{ArrowRight}");
    await vi.waitFor(() => {
        expect(root.querySelector("[data-value=main]")).not.toBeNull();
    });
    await userEvent.tab({ shift: true });

    expect(root.activeElement?.textContent).toBe("Before");
});

test("the focus, the keys and the letters pass over an item that is hidden", async () => {
    mount(
        <TreeView label="Files" defaultExpanded={["src"]}>
            <TreeItemModule value="env" label="env" hidden />
            <TreeItemModule value="src" label="src">
                <TreeItemModule value="map" label="map" hidden />
                <TreeItemModule value="main" label="main" />
            </TreeItemModule>
            <TreeItemModule value="notes" label="notes" hidden />
            <TreeItemModule value="next" label="next" />
        </TreeView>,
    );
    await userEvent.tab();
    expect(focused()).toBe("src");
    await userEvent.keyboard("{ArrowRight}");
    expect(focused()).toBe("main");
    await userEvent.keyboard("{ArrowDown}");
    expect(focused()).toBe("next");
    await userEvent.keyboard("{Home}n");
    expect(focused()).toBe("next");
});
