import { expect, test } from "vitest";
import { createPageDocument, pageComponent } from "linen-ui";
import {
    imageClassName,
    imageDefinition,
    imagePartClassName,
} from "../image-definition.js";
import fixture from "./image.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(imageDefinition.schema).toEqual(fixture.schema);
});

test("the Page document checks the alternative text as the name, not the source", () => {
    const catalog = {
        components: { Image: pageComponent(imageDefinition) },
        children: {},
    };
    /** Returns a call that creates a Page document with these Image Props. */
    const create = (props: Record<string, unknown>) => () =>
        createPageDocument({ type: "Image", catalog, props });

    expect(create({ src: "a.png", alt: "" })).toThrow("Image needs an accessible name");
    expect(create({ src: "a.png", alt: "   " })).toThrow("Image needs an accessible name");
    expect(create({ src: "a.png", alt: "A dog" })).not.toThrow();
    expect(create({ alt: "A dog" })).toThrow("Image.src is required");
    expect(create({ src: "", alt: "A dog" })).not.toThrow();
    expect(imageDefinition.nameProp).toBe("alt");
});

test("the placeholder is a URL Prop, so a script URL is rejected", () => {
    const catalog = {
        components: { Image: pageComponent(imageDefinition) },
        children: {},
    };
    /**
     * Returns a call that creates a Page document with this Image placeholder.
     */
    const create = (placeholder: string) => () =>
        createPageDocument({
            type: "Image",
            catalog,
            props: { src: "a.png", alt: "A dog", placeholder },
        });

    for (const url of [
        "javascript:alert(1)",
        "data:text/html,<script>1</script>",
    ]) {
        expect(create(url), url).toThrow("Image.placeholder is a URL that can run script, which is not allowed");
    }

    expect(create("data:image/png;base64,AAAA")).not.toThrow();
    expect(create("https://example.com/small.png")).not.toThrow();
});

test("the class-name helpers return the classes", () => {
    expect(imageClassName("cover")).toBe("block aspect-[auto_8/1] h-fit w-[var(--image-width,fit-content)] max-w-full bg-cover bg-center object-cover");
    expect(
        imagePartClassName({ part: "small", fit: "contain", loaded: false }),
    ).toBe("absolute inset-0 bg-center bg-contain bg-no-repeat");
    for (const part of ["small", "full"] as const) {
        const faded = (loaded: boolean) =>
            imagePartClassName({ part, fit: "cover", loaded })
                .split(" ")
                .includes("transition-opacity");
        expect(faded(true), part).toBe(true);
        // A new src starts at once, with no fade back.
        expect(faded(false), part).toBe(false);
    }
});
