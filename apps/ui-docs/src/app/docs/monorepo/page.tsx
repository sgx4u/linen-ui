import type { JSX } from "react";

import { createMetadata } from "@/app/seo";
import { getLibraryCommands } from "@/app/docs/_utils/package-commands.util";

import { CommandTabs } from "@/app/_components/site/CommandTabs";
import { SiteLink } from "@/app/_components/site/SiteLink";
import { CodeBlock } from "@/components/ui/code-block";
import { List, ListItem } from "@/components/ui/list";
import { Guide, GuideSection, GuideText } from "../_components/Guide";

export const metadata = createMetadata(
    "Monorepo",
    "Keep one copy of the components in a shared package and use it in every app of a monorepo.",
);

const TREE = `apps/
  web/                 imports the components
packages/
  ui/                  holds the components
    src/
    package.json
    tsconfig.json`;

const PACKAGE = `{
    "name": "@workspace/ui",
    "exports": {
        "./components/*": "./src/components/ui/*/index.ts",
        "./catalog": "./src/components/ui/catalog.ts",
        "./component-map": "./src/components/ui/components.ts"
    },
    "peerDependencies": {
        "react": "^19.0.0",
        "react-dom": "^19.0.0"
    },
    "devDependencies": {
        "@types/react": "^19.0.0",
        "@types/react-dom": "^19.0.0"
    }
}`;

const TSCONFIG = `{
    "compilerOptions": {
        "jsx": "react-jsx",
        "module": "ESNext",
        "moduleResolution": "bundler",
        "strict": true,
        "target": "ES2022"
    },
    "include": ["src"]
}`;

const USE = `import { Button } from "@workspace/ui/components/button";`;

/** Renders the guide for a monorepo. */
export default function MonorepoPage(): JSX.Element {
    return (
        <Guide
            name="monorepo"
            title="Monorepo"
            intro="Several apps can share one package of components. You change a button once, and every app has it. Set the package up first, then each app."
        >
            <CodeBlock
                label="Folders of the monorepo"
                code={TREE}
                language="text"
                controls={false}
                className="mbs-3"
            />

            <GuideSection id="package" title="1. The shared package">
                <GuideText>
                    Create a package with a name, and an empty &quot;src&quot;
                    folder in it for the components. Its &quot;exports&quot; say
                    how apps import from it.
                </GuideText>
                <CodeBlock
                    label="package.json"
                    code={PACKAGE}
                    language="json"
                    className="mbs-3"
                />
                <GuideText>
                    Set &quot;moduleResolution&quot; to &quot;bundler&quot; in
                    its &quot;tsconfig.json&quot;, because the components import
                    each other without a file ending. Set &quot;target&quot;
                    too: without it, TypeScript 5 checks them as old JavaScript
                    and reports errors.
                </GuideText>
                <CodeBlock
                    label="tsconfig.json"
                    code={TSCONFIG}
                    language="json"
                    className="mbs-3"
                />
                <GuideText>Then run this in its folder:</GuideText>
                <CommandTabs
                    label="Command that sets the shared package up"
                    commands={getLibraryCommands("init --package")}
                />
            </GuideSection>

            <GuideSection id="apps" title="2. Each app">
                <GuideText>
                    List the shared package in the dependencies of the app, then
                    run this in the folder of the app:
                </GuideText>
                <CommandTabs
                    label="Command that sets the app up"
                    commands={getLibraryCommands("init --shared ../../packages/ui")}
                />
                <List className="ms-4 mbs-3 space-y-2">
                    <ListItem>
                        The theme goes into the stylesheet of the app, so each
                        app can have its own colors.
                    </ListItem>
                    <ListItem>
                        It also adds a line that tells Tailwind CSS to look for
                        classes in the shared package.
                    </ListItem>
                </List>
            </GuideSection>

            <GuideSection id="add" title="3. Add and use components">
                <GuideText>
                    Run the command in any app. The files go to the shared
                    package.
                </GuideText>
                <CommandTabs
                    label="Command that adds the button"
                    commands={getLibraryCommands("add button")}
                />
                <CodeBlock
                    label="Use the button"
                    code={USE}
                    className="mbs-3"
                />
            </GuideSection>

            <GuideSection id="files" title="The two files">
                <GuideText>
                    The package and each app have a
                    &quot;linen.config.json&quot;.{" "}
                    <SiteLink href="/docs/configuration#monorepo">
                        Configuration
                    </SiteLink>{" "}
                    shows both.
                </GuideText>
            </GuideSection>
        </Guide>
    );
}
