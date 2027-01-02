import "server-only";

import { readFileSync } from "node:fs";
import path from "node:path";

import { writeAddresses } from "./plain-addresses.util";

/**
 * Reads the code of a file of the website, by its path from the folder of the
 * website. A comment that opens a generated file stays, as an app gets it too. The
 * addresses of the website are written out, so an app can copy a demo.
 *
 * It does not wait: Next.js draws a page that waits for a file on request, and
 * the files are there only while the website is built.
 */
export function loadCode(file: string): string {
    return writeAddresses(
        readFileSync(
            path.join(/* turbopackIgnore: true */ process.cwd(), file),
            "utf8",
        ),
    );
}
