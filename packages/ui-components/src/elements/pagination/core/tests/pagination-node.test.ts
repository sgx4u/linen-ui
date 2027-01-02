import { expect, test } from "vitest";
import { createPageDocument, pageCatalog } from "linen-ui";
import { paginationDefinition } from "../pagination-definition.js";
import fixture from "./pagination.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(paginationDefinition.schema).toEqual(fixture.schema);
});

test("a page takes an address with a place for the page, and no other", () => {
    const catalog = pageCatalog([paginationDefinition]);
    const create = (href: string) => () =>
        createPageDocument({
            type: "Pagination",
            props: { count: 3, href },
            catalog,
        });

    expect(create("/orders?page={page}")).not.toThrow();
    for (const href of ["/orders?page=", "javascript:go({page})"]) {
        expect(create(href)).toThrow('Pagination.href expects a page-url, such as "/blog?page={page}"');
    }
});
