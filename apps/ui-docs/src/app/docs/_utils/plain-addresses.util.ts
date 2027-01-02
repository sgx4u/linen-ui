import { IMAGES } from "@/constants/image.constant";
import { URLS } from "@/constants/url.constant";

/** A name in a constant of the website, such as `IMAGES.USER[0]`. */
const NAME = String.raw`\b(URLS|IMAGES)((?:\s*\.\s*\w+)+)(?:\[(\w+)\])?`;

const IMPORT =
    /^import \{ (?:URLS|IMAGES) \} from "@\/constants\/[^"]+";\r?\n/gm;
const IN_TEMPLATE = new RegExp(String.raw`\$\{\s*${NAME}\s*\}`, "g");
const ALONE = new RegExp(NAME, "g");

/**
 * Gives the full address a name stands for, as the text of a template.
 *
 * @throws {Error} When the name stands for no address.
 */
function getAddress(
    name: string,
    constant: string,
    keys: string,
    index: string | undefined,
): string {
    let value: unknown = constant === "URLS" ? URLS : IMAGES;
    for (const key of keys.split(".").slice(1))
        value = (value as Record<string, unknown> | undefined)?.[key.trim()];

    if (index !== undefined && Array.isArray(value)) {
        const addresses = value as Array<string>;
        // The pictures of a list end in their number, from 1.
        value = /^\d+$/.test(index)
            ? addresses[Number(index)]
            : addresses[0]?.replace(/1(?=\.\w+$)/, `\${${index} + 1}`);
    }
    if (typeof value !== "string")
        throw new Error(`"${name}" in a demo is not an address.`);

    return value.startsWith("/") ? `${URLS.BASE}${value}` : value;
}

/**
 * Writes the addresses of the website out in the code of a demo, in place of the
 * constants, because an app that copies the code does not have them.
 */
export function writeAddresses(code: string): string {
    if (!code.includes('"@/constants/')) return code;

    return (
        code
            .replaceAll(IMPORT, "")
            .replaceAll(/(?:\r?\n){3,}/g, "\n\n")
            .trimStart()
            .replaceAll(IN_TEMPLATE, getAddress)
            .replaceAll(ALONE, (...match: Parameters<typeof getAddress>) => {
                const address = getAddress(...match);
                return address.includes("${")
                    ? `\`${address}\``
                    : `"${address}"`;
            })
            // What is only a text now needs no template and no braces.
            .replaceAll(/`(https?:[^`$"]*)`/g, '"$1"')
            .replaceAll(/=\{\s*("https?:[^"]*")\s*\}/g, "=$1")
    );
}
