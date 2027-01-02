import { slugify } from "@sgx4u/string";

/** The id of an example on the page of its element, such as "example-with-icons". */
export function getExampleId(title: string): string {
    return `example-${slugify(title) || "one"}`;
}
