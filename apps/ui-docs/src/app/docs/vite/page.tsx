import type { JSX } from "react";

import { createMetadata } from "@/app/seo";
import {
    getInstallCommands,
    getLibraryCommands,
} from "@/app/docs/_utils/package-commands.util";

import { CommandTabs } from "@/app/_components/site/CommandTabs";
import { SiteLink } from "@/app/_components/site/SiteLink";
import { CodeBlock } from "@/components/ui/code-block";
import { List, ListItem } from "@/components/ui/list";
import { Guide, GuideSection, GuideText } from "../_components/Guide";

export const metadata = createMetadata(
    "Vite",
    "Set up linen-ui in a Vite project, with Tailwind CSS and an import alias.",
);

const CSS = `@import "tailwindcss";`;

const CONFIG = `import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
    plugins: [react(), tailwindcss()],
    resolve: {
        alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
    },
});`;

const PATHS = `{
    "compilerOptions": {
        "paths": { "@/*": ["./src/*"] }
    }
}`;

const USE = `import { Button } from "@/components/ui/button";

export default function App() {
    return <Button onClick={() => alert("It works")}>Press me</Button>;
}`;

/** Renders the guide for a Vite project. */
export default function VitePage(): JSX.Element {
    return (
        <Guide
            name="vite"
            title="Vite"
            intro="A Vite project needs two things before the library: Tailwind CSS and an import alias. For a project that has both, start at step three."
        >
            <GuideSection id="create" title="1. Create a project">
                <CommandTabs
                    label="Command that creates the project"
                    commands={{
                        pnpm: "pnpm create vite my-app --template react-ts",
                        npm: "npm create vite@latest my-app -- --template react-ts",
                        yarn: "yarn create vite my-app --template react-ts",
                        bun: "bun create vite my-app --template react-ts",
                    }}
                />
            </GuideSection>

            <GuideSection
                id="tailwind"
                title="2. Add Tailwind CSS and the alias"
            >
                <CommandTabs
                    label="Command that installs Tailwind CSS"
                    commands={getInstallCommands([
                        "tailwindcss",
                        "@tailwindcss/vite",
                    ])}
                />
                <GuideText>
                    Replace everything in &quot;src/index.css&quot; with the
                    line below. The styles of the starter would win over the
                    theme, so titles could be hard to read.
                </GuideText>
                <CodeBlock
                    label="src/index.css"
                    code={CSS}
                    language="css"
                    className="mbs-3"
                />
                <GuideText>
                    Name the plugin and the alias in &quot;vite.config.ts&quot;.
                </GuideText>
                <CodeBlock
                    label="vite.config.ts"
                    code={CONFIG}
                    className="mbs-3"
                />
                <GuideText>
                    Add the same alias to &quot;tsconfig.app.json&quot;, so your
                    editor finds the files too. Vite does not read this one, so
                    you need both.
                </GuideText>
                <CodeBlock
                    label="tsconfig.app.json"
                    code={PATHS}
                    language="json"
                    className="mbs-3"
                />
            </GuideSection>

            <GuideSection id="set-up" title="3. Set the library up">
                <CommandTabs
                    label="Command that sets the library up"
                    commands={getLibraryCommands("init")}
                />
                <List className="ms-4 mbs-3 space-y-2">
                    <ListItem>
                        It uses the first stylesheet it finds, such as
                        &quot;src/index.css&quot;. Name another one with
                        &quot;--css&quot;.
                    </ListItem>
                    <ListItem>
                        A stylesheet that imports nothing also gets the import
                        of Tailwind CSS.
                    </ListItem>
                </List>
            </GuideSection>

            <GuideSection id="add" title="4. Add and use a component">
                <CommandTabs
                    label="Command that adds the button"
                    commands={getLibraryCommands("add button")}
                />
                <CodeBlock
                    label="Use the button"
                    code={USE}
                    className="mbs-3"
                />
                <GuideText>
                    Some examples on this website import &quot;next/link&quot;,
                    which a Vite app does not have. Use the link of your router
                    there, or a plain &quot;a&quot;.
                </GuideText>
            </GuideSection>

            <GuideSection id="next" title="What to read next">
                <GuideText>
                    <SiteLink href="/docs/styling">Styling</SiteLink> shows
                    where the colors are, and{" "}
                    <SiteLink href="/docs/faq">FAQ</SiteLink> helps when an
                    import is not found.
                </GuideText>
            </GuideSection>
        </Guide>
    );
}
