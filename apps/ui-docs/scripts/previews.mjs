/**
 * Takes the pictures of the cards on the Components page, in the light and in
 * the dark theme. Each is a scene of `previews/scenes`, with real Components in
 * it. The website does not have to run:
 *
 *     node scripts/previews.mjs
 *     node scripts/previews.mjs button card
 *     node scripts/previews.mjs --out D:/some/folder button
 *     node scripts/previews.mjs --serve
 *
 * `--serve` only starts the server of the scenes, to look at them in a browser,
 * and `--url` takes the pictures from a server that runs already.
 */
import { mkdir, readdir, readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";

const APP = path.join(import.meta.dirname, "..");
const SCENES = path.join(APP, "previews");

/** The size of a picture, in pixels. */
const WIDTH = 1200;
const HEIGHT = 675;
/** It is drawn this much larger, then made smaller, so turned text is sharp. */
const SHARPNESS = 2;
const QUALITY = 82;
const PORT = 10030;
/** The moment every picture is taken at, so "today" stays the same. */
const NOW = new Date("2027-01-13T09:00:00Z");

const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
        out: {
            type: "string",
            default: path.join(APP, "public/assets/images/previews"),
        },
        /** How many pictures are taken at a time. */
        parallel: { type: "string", default: "6" },
        serve: { type: "boolean", default: false },
        url: { type: "string" },
    },
});

// The website does not depend on these: they come with its packages, and with
// the tests of the Components.
const fromApp = createRequire(path.join(APP, "package.json"));
const fromTests = createRequire(
    path.join(APP, "../../packages/ui-components/package.json"),
);
const fromTailwind = createRequire(fromApp.resolve("@tailwindcss/turbopack"));
const fromVitest = createRequire(fromTests.resolve("vitest/package.json"));

/** Loads a package from where another one has it. */
async function load(from, name) {
    return import(pathToFileURL(from.resolve(name)).href);
}

/**
 * Makes a function that gives the stylesheet of the website with the classes
 * the scenes use. It reads again only what changed since the last time.
 */
async function createStyles() {
    const { compile } = await load(fromTailwind, "@tailwindcss/node");
    const { Scanner } = await load(fromTailwind, "@tailwindcss/oxide");
    const file = path.join(APP, "src/app/globals.css");
    const compiler = await compile(await readFile(file, "utf8"), {
        base: path.dirname(file),
        onDependency: () => {},
    });
    const scanner = new Scanner({
        sources: [SCENES, path.join(APP, "src/components/ui")].map((base) => ({
            base,
            pattern: "**/*",
            negated: false,
        })),
    });
    let styles = "";
    let readAt = 0;

    return () => {
        // The windows of a picture ask for it at the same moment.
        if (Date.now() - readAt > 1000) {
            styles = compiler.build(scanner.scan());
            readAt = Date.now();
        }

        return styles;
    };
}

/** Starts the server of the scenes and gives its address. */
async function startServer(port) {
    const { createServer } = await load(fromVitest, "vite");
    const readStyles = await createStyles();
    const server = await createServer({
        configFile: false,
        root: SCENES,
        publicDir: path.join(APP, "public"),
        cacheDir: path.join(APP, "node_modules/.previews"),
        logLevel: "error",
        resolve: {
            alias: { "@": path.join(APP, "src") },
            dedupe: ["react", "react-dom"],
        },
        oxc: { jsx: { runtime: "automatic" } },
        optimizeDeps: {
            entries: ["main.tsx", "scenes/*.tsx"],
            include: ["react", "react-dom/client", "lucide-react"],
        },
        server: {
            port,
            strictPort: port !== 0,
            // Nothing reloads while a picture is taken.
            hmr: false,
            fs: { strict: false },
        },
        plugins: [
            {
                name: "previews",
                configureServer({ middlewares }) {
                    middlewares.use("/previews.css", (_, response) => {
                        response.setHeader("Content-Type", "text/css");
                        response.end(readStyles());
                    });
                    middlewares.use("/fonts", async (request, response) => {
                        const name = path.basename(request.url ?? "");
                        response.end(
                            await readFile(
                                path.join(APP, "src/app/_fonts", name),
                            ),
                        );
                    });
                },
            },
        ],
    });
    await server.listen();

    return { server, url: server.resolvedUrls.local[0].replace(/\/$/, "") };
}

/** Does what a scene asks for before its picture. */
async function doAction(page, { type, target, live, value, by = [0, 0] }) {
    if (type === "wait") return page.waitForTimeout(Number(value));
    if (type === "press" && target === undefined)
        return page.keyboard.press(value);

    const frame =
        live === undefined
            ? page.mainFrame()
            : page
                  .frames()
                  .find(
                      (entry) =>
                          new URL(entry.url()).searchParams.get("live") ===
                          live,
                  );
    if (frame === undefined) throw new Error(`No live part "${live}".`);
    const element = frame.locator(target).first();

    if (type === "hover") await element.hover({ force: true });
    else if (type === "click") await element.click({ force: true });
    else if (type === "rightClick")
        await element.click({ button: "right", force: true });
    else if (type === "press") await element.press(value);
    else if (type === "fill") await element.fill(value);
    else {
        const box = await element.boundingBox();
        const x = box.x + box.width / 2;
        const y = box.y + box.height / 2;
        await page.mouse.move(x, y);
        await page.mouse.down();
        await page.mouse.move(x + by[0] / 2, y + by[1] / 2, { steps: 8 });
        await page.mouse.move(x + by[0], y + by[1], { steps: 8 });
    }
}

/** Opens a scene and does what it asks for. */
async function drawScene({ page, url, slug, theme }) {
    await page.goto(`${url}/?scene=${slug}&theme=${theme}`, {
        waitUntil: "networkidle",
    });
    for (const frame of page.frames())
        await frame.waitForSelector("#root > *", { state: "attached" });
    await page.waitForTimeout(500);

    const actions = await page.evaluate("window.sceneActions");
    for (const action of actions) await doAction(page, action);
    // Charts, menus and pictures settle.
    await page.waitForTimeout(900);
}

/** Takes the picture of one scene in one theme. */
async function takePicture({ browser, sharp, url, slug, theme }) {
    const context = await browser.newContext({
        colorScheme: theme,
        deviceScaleFactor: SHARPNESS,
        reducedMotion: "reduce",
        viewport: { width: WIDTH, height: HEIGHT },
    });
    try {
        context.setDefaultTimeout(30_000);
        await context.clock.setFixedTime(NOW);
        const page = await context.newPage();
        const errors = [];
        page.on("pageerror", ({ message }) => errors.push(message));
        try {
            await drawScene({ page, url, slug, theme });
        } catch (error) {
            // What went wrong in the scene says more than a wait that ended.
            throw errors.length > 0 ? new Error(errors[0]) : error;
        }

        const picture = await page.screenshot();
        const file = theme === "dark" ? `${slug}-dark.webp` : `${slug}.webp`;
        await sharp(picture)
            .resize(WIDTH, HEIGHT)
            .webp({ quality: QUALITY, smartSubsample: true })
            .toFile(path.join(values.out, file));
        if (errors.length > 0) throw new Error(errors[0]);
    } finally {
        await context.close();
    }
}

const { url, server } =
    values.url === undefined
        ? await startServer(values.serve ? PORT : 0)
        : { url: values.url };

if (values.serve) console.log(`The scenes are at ${url}`);
else {
    const { default: sharp } = await load(
        createRequire(fromApp.resolve("next/package.json")),
        "sharp",
    );
    const { chromium } = fromTests("playwright");
    await mkdir(values.out, { recursive: true });

    const scenes = (await readdir(path.join(SCENES, "scenes"))).map((file) =>
        path.basename(file, ".tsx"),
    );
    const slugs = positionals.length > 0 ? positionals : scenes;
    const queue = slugs.flatMap((slug) => [
        { slug, theme: "light" },
        { slug, theme: "dark" },
    ]);
    const failed = [];
    const browser = await chromium.launch({
        // Else the scrollbars a person sees are missing.
        ignoreDefaultArgs: ["--hide-scrollbars"],
    });
    await Promise.all(
        Array.from({ length: Number(values.parallel) }, async () => {
            for (let job = queue.shift(); job; job = queue.shift())
                try {
                    await takePicture({ browser, sharp, url, ...job });
                } catch (error) {
                    failed.push(`${job.slug} (${job.theme}): ${error.message}`);
                }
        }),
    );
    await browser.close();
    await server?.close();

    console.log(`${slugs.length} scenes, ${failed.length} pictures failed.`);
    for (const line of failed) console.error(line);
    process.exitCode = failed.length > 0 ? 1 : 0;
}
