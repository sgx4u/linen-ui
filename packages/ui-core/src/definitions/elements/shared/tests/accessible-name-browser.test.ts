import { expect, test } from "vitest";
import { hasName, hasLabel } from "../accessible-name.js";

/** Appends `markup` to the body and returns its first element. */
function html(markup: string): Element {
    const host = document.createElement("div");
    host.innerHTML = markup;
    document.body.append(host);

    return host.firstElementChild as Element;
}

test("a control is named by what labels it, its label or its content", () => {
    const labelled = html('<button aria-label="  Save  ">Ignored</button>');
    const byId = html('<button aria-labelledby="a b">Ignored</button>');
    html('<span id="a">First</span><span id="b"> second </span>');
    const content = html("<button>  Save <b>all</b>\n now </button>");
    const blankLabel = html('<button aria-label=" ">Text</button>');
    const blankIds = html('<button aria-labelledby=" ">Text</button>');
    const missing = html('<button aria-labelledby="nowhere"></button>');

    expect(hasName(labelled)).toBe(true);
    expect(hasName(byId)).toBe(true);
    expect(hasName(content)).toBe(true);
    expect(hasName(blankLabel)).toBe(true);
    expect(hasName(blankIds)).toBe(true);
    expect(hasName(missing)).toBe(false);
});

test("either aria-labelledby or aria-label names an element, and a blank one does not", () => {
    html('<span id="winner">Title</span><span id="blank"> </span>');
    const both = html('<button aria-labelledby="winner" aria-label="Label"></button>');
    const only = html('<button aria-labelledby="gone winner"></button>');
    const neither = html('<button aria-labelledby="gone blank" aria-label=" ">Text</button>');
    const gone = html('<button aria-labelledby="gone" aria-label="Label"></button>');
    const blank = html('<button aria-labelledby="blank" aria-label="Label"></button>');

    expect(hasLabel(both)).toBe(true);
    expect(hasLabel(only)).toBe(true);
    expect(hasLabel(neither)).toBe(false);
    expect(hasLabel(gone)).toBe(true);
    expect(hasLabel(blank)).toBe(true);
});

test("a container is named by its label only", () => {
    const dialog = html("<div role='dialog'>Body text</div>");
    const labelled = html('<div role="dialog" aria-label="Confirm">Body</div>');

    expect(hasLabel(dialog)).toBe(false);
    expect(hasLabel(labelled)).toBe(true);
});

test("hidden content is not part of the name, and an image gives its alt", () => {
    const button = html('<button><!-- no --><span aria-hidden="true">icon</span><span hidden>hidden</span><img></button>');
    const image = html('<img alt="Logo">');
    const noAlt = html("<img>");
    const nested = html('<button><span><span aria-hidden="true">x</span>Go</span></button>');

    expect(hasName(button)).toBe(false);
    expect(hasName(image)).toBe(true);
    expect(hasName(noAlt)).toBe(false);
    expect(hasName(nested)).toBe(true);
});

test("an element that labels another is read even when it is hidden", () => {
    const control = html('<button aria-labelledby="note"></button>');
    html('<span id="note" hidden>Hidden <i aria-hidden="true">no</i>label</span>');

    expect(hasName(control)).toBe(true);
});

test("a label names its control, and a hidden one does not", () => {
    const shown = html('<div><label for="c1">Name</label><button id="c1"></button></div>');
    const hidden = html('<div><label for="c2" hidden>Name</label><button id="c2"></button></div>');
    const silent = html('<div><label for="c3" aria-hidden="true">Name</label><button id="c3"></button></div>');

    expect(hasName(shown.lastElementChild as Element)).toBe(true);
    expect(hasName(hidden.lastElementChild as Element)).toBe(false);
    expect(hasName(silent.lastElementChild as Element)).toBe(false);
});

test("a descendant label, an image alt, and a button input value count", () => {
    const input = html("<input type=button value=Go>");
    const submit = html("<input type=Submit value=Send>");
    const bare = html("<input type=reset>");
    const text = html("<input type=text value=typed>");
    const image = html("<input type=image alt=Find>");
    const noAlt = html("<input type=image>");
    const noType = html("<input value=typed>");
    const noValue = html("<input type=submit>");
    const reset = html("<input type=reset value=Clear>");
    const template = html("<button><template></template></button>");
    template.firstElementChild?.append("Text");
    const svg = html("<button><svg aria-label=Close></svg></button>");
    const img = html("<button><img alt=Close></button>");
    const role = html("<button><span role=img aria-label=Close></span></button>");
    const blank = html("<button><span aria-label=' '>Text</span></button>");

    expect(hasName(input)).toBe(true);
    expect(hasName(submit)).toBe(true);
    expect(hasName(bare)).toBe(false);
    expect(hasName(text)).toBe(false);
    expect(hasName(image)).toBe(true);
    expect(hasName(noAlt)).toBe(false);
    expect(hasName(noType)).toBe(false);
    expect(hasName(noValue)).toBe(false);
    expect(hasName(reset)).toBe(true);
    expect(hasName(template)).toBe(false);
    expect(hasName(svg)).toBe(true);
    expect(hasName(img)).toBe(true);
    expect(hasName(role)).toBe(true);
    expect(hasName(blank)).toBe(true);
});

test("script, style, and template text is not a name", () => {
    const style = html("<button><style>.a{}</style></button>");
    const script = html("<button><script>var a</script></button>");
    const beside = html("<button><script>var a</script>Go</button>");
    const template = html("<button><template>Hidden</template></button>");

    expect(hasName(style)).toBe(false);
    expect(hasName(script)).toBe(false);
    expect(hasName(beside)).toBe(true);
    expect(hasName(template)).toBe(false);
});

test("aria-labelledby is found in the element's own tree, never in another", () => {
    const detached = document.createElement("div");
    detached.innerHTML = '<i id="other"></i><button aria-labelledby="n"></button><span id="n">Detached</span>';
    const self = document.createElement("button");
    self.id = "me";
    self.setAttribute("aria-labelledby", "me");
    self.setAttribute("aria-label", " ");
    self.textContent = "Self";
    const above = document.createElement("p");
    above.id = "above";
    above.innerHTML = 'Above <button aria-labelledby="above"></button>';
    const lonely = document.createElement("button");
    lonely.setAttribute("aria-labelledby", "none");

    const host = document.createElement("div");
    document.body.append(host);
    const shadow = host.attachShadow({ mode: "open" });
    shadow.innerHTML = '<button aria-labelledby="s"></button><b id="s">Shadow</b>';
    html('<i id="s">Document</i>');
    const outer = html('<button aria-labelledby="outer"></button>');
    html('<i id="outer">Outer</i>');
    const escaping = document.createElement("button");
    escaping.setAttribute("aria-labelledby", "outer");
    shadow.append(escaping);
    const fragment = document.createDocumentFragment();
    const part = document.createElement("button");
    part.setAttribute("aria-labelledby", "f");
    const target = document.createElement("span");
    target.id = "f";
    target.textContent = "Fragment";
    fragment.append(part, target);

    expect(hasName(detached.children[1] as Element)).toBe(true);
    expect(hasName(self)).toBe(true);
    expect(hasName(above.firstElementChild as Element)).toBe(true);
    expect(hasName(lonely)).toBe(false);
    expect(hasName(shadow.firstElementChild as Element)).toBe(true);
    expect(hasName(outer)).toBe(true);
    expect(hasName(escaping)).toBe(false);
    expect(hasName(part)).toBe(true);
});

test("aria-labelledby does not reach the document from a shadow root or a detached tree", () => {
    html('<span id="outside">Outside</span>');
    const host = html("<div></div>");
    const shadow = host.attachShadow({ mode: "open" });
    shadow.innerHTML = '<button aria-labelledby="outside"></button>';
    const detached = document.createElement("div");
    detached.innerHTML = '<button aria-labelledby="outside"></button>';
    const inDocument = html('<button aria-labelledby="outside"></button>');

    expect(hasName(shadow.firstElementChild as Element)).toBe(false);
    expect(hasName(detached.firstElementChild as Element)).toBe(false);
    expect(hasName(inDocument)).toBe(true);
});

test("slotted text names a button in a shadow tree", () => {
    const host = html("<div>Save</div>");
    const shadow = host.attachShadow({ mode: "open" });
    shadow.innerHTML = "<button><slot></slot></button>";
    const empty = html("<div></div>");
    const emptyShadow = empty.attachShadow({ mode: "open" });
    emptyShadow.innerHTML = "<button><slot>Fallback</slot></button>";
    const loose = html("<button><slot>Light slot</slot></button>");
    const hostWithOwnText = html("<div>Light</div>");
    hostWithOwnText.attachShadow({ mode: "open" }).innerHTML = "<b>Shadow</b>";
    const emptyShadowOnly = html("<div>Light</div>");
    emptyShadowOnly.attachShadow({ mode: "open" });
    const closed = html("<div>Light</div>");
    closed.attachShadow({ mode: "closed" }).innerHTML = "<b>Shadow</b>";

    expect(hasName(shadow.firstElementChild as Element)).toBe(true);
    expect(hasName(emptyShadow.firstElementChild as Element)).toBe(true);
    expect(hasName(loose)).toBe(true);
    expect(hasName(hostWithOwnText)).toBe(true);
    expect(hasName(emptyShadowOnly)).toBe(false);
    expect(hasName(closed)).toBe(true);
});

test("only what is shown through two slots names a button", () => {
    /** Returns the inner button of a host that holds `light`. */
    const nested = (light: string): Element => {
        const host = html(`<div>${light}</div>`);
        const outer = host.attachShadow({ mode: "open" });
        outer.innerHTML = "<div><slot></slot></div>";
        const inner = (outer.firstElementChild as Element).attachShadow({
            mode: "open",
        });
        inner.innerHTML = "<button><slot>Fallback</slot></button>";

        return inner.firstElementChild as Element;
    };

    expect(hasName(nested("Save"))).toBe(true);
    expect(hasName(nested(" "))).toBe(false);
    expect(hasName(nested('<span aria-hidden="true">x</span>'))).toBe(false);

    // The outer slot is given to the inner one, so its fallback is not shown.
    const empty = nested("") as HTMLElement;
    expect(empty.innerText).toBe("");
    expect(hasName(empty)).toBe(false);
});

test("aria-hidden is read in any ASCII case", () => {
    const button = html('<button><span aria-hidden="TRUE">no</span></button>');

    expect(hasName(button)).toBe(false);
});

test("a name with no visible character is no name", () => {
    for (const blank of ["\u200b", "\u2060", "\u00ad", "\u2800", "\u3164"]) {
        const label = html("<button></button>");
        label.setAttribute("aria-label", blank);
        const content = html("<button></button>");
        content.textContent = blank;
        const target = html('<span id="blank-name"></span>');
        target.textContent = blank;
        const byId = html('<button aria-labelledby="blank-name"></button>');

        expect(hasName(label)).toBe(false);
        expect(hasLabel(label)).toBe(false);
        expect(hasName(content)).toBe(false);
        expect(hasLabel(byId)).toBe(false);
        target.remove();
    }

    const hidden = html('<button aria-label="\u200b">Save</button>');
    expect(hasName(hidden)).toBe(true);
});
