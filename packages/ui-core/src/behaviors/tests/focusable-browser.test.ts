import { expect, test } from "vitest";
import {
    composedContains,
    deepActiveElement,
    isFocusable,
    findTabStops,
} from "../focusable.js";

test("containment crosses shadow roots, and a node outside is not contained", () => {
    const host = document.createElement("div");
    const root = host.attachShadow({ mode: "open" });
    const inside = document.createElement("span");
    root.append(inside);
    const other = document.createElement("div");

    expect(composedContains(host, inside)).toBe(true);
    expect(composedContains(host, host)).toBe(true);
    expect(composedContains(host, other)).toBe(false);
    expect(composedContains(host, null)).toBe(false);
});

test("isFocusable and findTabStops read the tab order of a tree", () => {
    const root = document.createElement("div");
    root.innerHTML = '<button id="b">b</button><button disabled>d</button><span id="t" tabindex="3">t</span><a href="#x" id="a">a</a>';
    document.body.append(root);

    expect(findTabStops(root).map((element) => element.id)).toEqual([
        "t",
        "b",
        "a",
    ]);
    expect(isFocusable(root)).toBe(false);
    root.remove();
});

test("the deep active element is the document's when there is no shadow root", () => {
    const button = document.createElement("button");
    document.body.append(button);
    button.focus();

    expect(deepActiveElement(document)).toBe(button);
    button.remove();
});

test("a hidden element that the page displays is reachable, and a layer that is a shadow host is searched", () => {
    const layer = document.createElement("div");
    layer.innerHTML = '<style>#shown{display:block}</style><button id="shown" hidden>x</button><button id="gone" hidden>y</button>';
    document.body.append(layer);
    expect(findTabStops(layer).map((element) => element.id)).toEqual(["shown"]);

    const host = document.createElement("div");
    host.attachShadow({ mode: "open" }).innerHTML = '<button id="inside">i</button>';
    document.body.append(host);
    expect(findTabStops(host).map((element) => element.id)).toEqual(["inside"]);

    layer.remove();
    host.remove();
});

test("findTabStops follow slots, and fall back on a slot's own children", () => {
    const host = document.createElement("div");
    const root = host.attachShadow({ mode: "open" });
    root.innerHTML = '<button id="one">1</button><slot name="a"></slot><slot name="b"><button id="fallback">f</button></slot><button id="last">l</button>';
    host.innerHTML = '<button id="light-b" slot="b">b</button><button id="light-a" slot="a">a</button>';
    const wrapper = document.createElement("div");
    wrapper.append(host);
    document.body.append(wrapper);

    expect(findTabStops(wrapper).map((element) => element.id)).toEqual([
        "one",
        "light-a",
        "light-b",
        "last",
    ]);

    host.querySelector("#light-b")!.remove();
    expect(findTabStops(wrapper).map((element) => element.id)).toEqual([
        "one",
        "light-a",
        "fallback",
        "last",
    ]);

    wrapper.remove();
});

test("a named radio group is one Tab stop: the checked radio, or the first and the last", () => {
    const layer = document.createElement("div");
    layer.innerHTML =
        '<input type="radio" name="a" id="a1"><input type="radio" name="a" id="a2" checked><input type="radio" name="a" id="a3">' +
        '<input type="radio" name="b" id="b1"><input type="radio" name="b" id="b2"><input type="radio" name="b" id="b3">' +
        '<input type="radio" id="u1"><input type="radio" id="u2"><input type="radio" id="u3">' +
        '<form><input type="radio" name="a" id="f1"><input type="radio" name="a" id="f2"></form>' +
        '<input name="t" id="t1"><input name="t" id="t2"><input name="t" id="t3">';
    document.body.append(layer);

    expect(findTabStops(layer).map((element) => element.id)).toEqual([
        "a2",
        "b1",
        "b3",
        "u1",
        "u2",
        "u3",
        "f1",
        "f2",
        "t1",
        "t2",
        "t3",
    ]);

    layer.remove();
});

test("findTabStops skips an element slotted under an inert node inside the shadow tree", () => {
    const host = document.createElement("div");
    host.innerHTML = '<button id="slotted">x</button>';
    const shadow = host.attachShadow({ mode: "open" });
    shadow.innerHTML = "<div inert><slot></slot></div><button id='own'>y</button>";
    document.body.append(host);

    expect(findTabStops(host).map((element) => element.id)).toEqual(["own"]);
    expect(isFocusable(host.querySelector<HTMLElement>("#slotted")!)).toBe(
        false,
    );

    host.remove();
});

test("findTabStops follows a slot that is itself slotted, and an inert host above it", () => {
    const outer = document.createElement("div");
    outer.innerHTML = '<button id="deep">x</button>';
    const outerShadow = outer.attachShadow({ mode: "open" });
    const inner = document.createElement("div");
    inner.innerHTML = "<slot></slot>";
    outerShadow.append(inner);
    const innerShadow = inner.attachShadow({ mode: "open" });
    innerShadow.innerHTML = "<div><slot></slot></div>";
    document.body.append(outer);

    expect(findTabStops(outer).map((element) => element.id)).toEqual(["deep"]);

    outer.setAttribute("inert", "");
    expect(findTabStops(outer).map((element) => element.id)).toEqual([]);

    outer.remove();
});

test("findTabStops reaches an offscreen content-visibility:auto button like Tab does", async () => {
    const holder = document.createElement("div");
    holder.innerHTML = `<div style="height:300px;overflow:auto" id="scroller">
        <div style="height:5000px"></div>
        <section style="content-visibility:auto;contain-intrinsic-size:auto 200px">
            <button id="far">far</button>
        </section>
    </div>`;
    document.body.append(holder);
    await new Promise((resolve) => requestAnimationFrame(resolve));
    await new Promise((resolve) => requestAnimationFrame(resolve));

    expect(
        findTabStops(holder.querySelector<HTMLElement>("#scroller")!).map(
            (element) => element.id,
        ),
    ).toEqual(["far"]);

    holder.remove();
});

test("an inert page does not make the modal dialog inside it inert", () => {
    document.body.innerHTML = "<main inert><button>x</button><dialog><button id='in'>y</button><p inert><button>z</button></p></dialog></main>";
    const dialog = document.querySelector("dialog") as HTMLDialogElement;

    dialog.show();
    expect(findTabStops(dialog)).toEqual([]);
    dialog.close();
    dialog.showModal();
    expect(findTabStops(dialog).map(({ id }) => id)).toEqual(["in"]);
    dialog.setAttribute("inert", "");
    expect(findTabStops(dialog)).toEqual([]);
    document.body.replaceChildren();
});

test("findTabStops reaches an area[href] of a drawn image map, and not of a hidden or inert one", () => {
    const holder = document.createElement("div");
    holder.innerHTML = `<img usemap="#m" width="100" height="100" alt="" style="display:block">
        <map name="m"><area shape="rect" coords="0,0,50,50" href="#a" id="area" alt="a"></map>
        <img usemap="#gone" width="100" height="100" alt="" style="display:none">
        <map name="gone"><area shape="rect" coords="0,0,50,50" href="#b" id="hiddenArea" alt="b"></map>
        <img usemap="#frozen" width="100" height="100" alt="" inert>
        <map name="frozen"><area shape="rect" coords="0,0,50,50" href="#c" id="inertArea" alt="c"></map>
        <map name="orphan"><area shape="rect" coords="0,0,50,50" href="#d" id="orphanArea" alt="d"></map>
        <area href="#e" id="loose" alt="e">`;
    document.body.append(holder);

    expect(findTabStops(holder).map((element) => element.id)).toEqual(["area"]);

    holder.remove();
});

test("findTabStops reaches an area[href] of an image map inside a shadow root", () => {
    const host = document.createElement("div");
    host.attachShadow({ mode: "open" }).innerHTML =
        `<img usemap="#m" width="100" height="100" alt="" style="display:block">
        <map name="m"><area shape="rect" coords="0,0,50,50" href="#a" id="area" alt="a"></map>`;
    document.body.append(host);

    expect(findTabStops(host).map((element) => element.id)).toEqual(["area"]);

    host.remove();
});

test("a node and a layer in another window are told as nodes", () => {
    const frameElement = document.createElement("iframe");
    document.body.append(frameElement);
    const doc = frameElement.contentDocument!;
    const host = doc.createElement("div");
    const shadow = host.attachShadow({ mode: "open" });
    shadow.innerHTML = "<button id='b'>b</button>";
    doc.body.append(host);
    const button = shadow.getElementById("b")!;

    expect(composedContains(host, button)).toBe(true);
    expect(composedContains(document.body, button)).toBe(false);
    expect(findTabStops(host).map((element) => element.id)).toEqual(["b"]);
    button.focus();
    expect(deepActiveElement(doc)).toBe(button);
    expect(deepActiveElement(document)).toBe(frameElement);

    frameElement.remove();
});

test("SVG and MathML elements are stops by tabindex, and an SVG a by href or xlink:href", () => {
    const root = document.createElement("div");
    root.innerHTML = `
        <svg width="40" height="40" xmlns:xlink="http://www.w3.org/1999/xlink">
            <g id="plain"><rect width="10" height="10"/></g>
            <g id="stop" tabindex="0"><rect width="10" height="10"/></g>
            <g id="skipped" tabindex="-1"><rect width="10" height="10"/></g>
            <a id="bare"><text y="20">x</text></a>
            <a id="href" href="#a"><text y="20">x</text></a>
            <a id="xlink" xlink:href="#a"><text y="20">x</text></a>
            <use id="use" href="#plain"/>
        </svg>
        <math><mi id="math" tabindex="0">x</mi></math>`;
    document.body.append(root);

    expect(findTabStops(root).map((element) => element.id)).toEqual([
        "stop",
        "href",
        "xlink",
        "math",
    ]);

    root.remove();
});

test("a disabled attribute alone does not hide an element, and only the first summary of a details is a stop", () => {
    const root = document.createElement("div");
    root.innerHTML = `
        <a id="link" href="#a" disabled>l</a>
        <div id="div" tabindex="0" disabled>d</div>
        <details open><summary id="first">a</summary><summary id="second">b</summary>
            <summary id="third" tabindex="0">c</summary></details>
        <summary id="lonely">x</summary>
        <object id="data" data="about:blank" style="width:20px;height:20px"></object>
        <object id="nodata" style="width:20px;height:20px"></object>`;
    document.body.append(root);

    expect(findTabStops(root).map((element) => element.id)).toEqual([
        "link",
        "div",
        "first",
        "third",
        "data",
    ]);

    root.remove();
});

test("a shadow host that delegates focus is not a stop, its inner stops are", () => {
    const host = document.createElement("div");
    host.tabIndex = 0;
    host.attachShadow({ mode: "open", delegatesFocus: true }).innerHTML = '<button id="x">x</button>';
    document.body.append(host);

    expect(findTabStops(host.parentElement!).includes(host)).toBe(false);
    expect(findTabStops(host).map((element) => element.id)).toEqual(["x"]);

    host.remove();
});

test("contenteditable false leaves a control and a tabindex in the Tab order", () => {
    const root = document.createElement("div");
    root.innerHTML =
        '<div id="editor" contenteditable="true"><button id="widget" contenteditable="false">w</button></div>' +
        '<span id="stop" tabindex="0" contenteditable="FALSE">s</span>' +
        '<div id="plain" contenteditable="false">p</div>';
    document.body.append(root);

    expect(findTabStops(root).map((element) => element.id)).toEqual([
        "editor",
        "widget",
        "stop",
    ]);
    root.remove();
});

test("Tab passes over the shadow tree of a host with a negative tabindex", () => {
    const root = document.createElement("div");
    root.innerHTML = '<button id="first">f</button><div id="host" tabindex="-1"></div><button id="last">l</button>';
    document.body.append(root);
    root.querySelector("#host")!.attachShadow({ mode: "open" }).innerHTML = '<button id="inner">i</button>';

    expect(findTabStops(root).map((element) => element.id)).toEqual([
        "first",
        "last",
    ]);
    root.remove();
});

test("only a box that scrolls, is drawn and is not inert is a stop to scroll it", () => {
    const root = document.createElement("div");
    /** A 40 pixel high box with these attributes and this content. */
    const box = (id: string, attributes: string, height: number) =>
        `<div id="${id}" ${attributes}><p style="margin:0;width:10px;height:${String(height)}px"></p></div>`;
    root.innerHTML = [
        box("scrolls", 'style="height:40px;overflow:auto"', 400),
        '<pre id="wide" style="width:40px;overflow-x:auto">a line that is longer</pre>',
        box("clipped", 'style="height:40px;overflow:hidden"', 400),
        box("fits", 'style="height:40px;overflow:auto"', 10),
        box(
            "hidden",
            'style="height:40px;overflow:auto;visibility:hidden"',
            9e2,
        ),
        box("inert", 'style="height:40px;overflow:auto" inert', 400),
        box("skipped", 'style="height:40px;overflow:auto" tabindex="-1"', 400),
    ].join("");
    document.body.append(root);

    expect(findTabStops(root).map((element) => element.id)).toEqual([
        "scrolls",
        "wide",
    ]);
    root.remove();
});
