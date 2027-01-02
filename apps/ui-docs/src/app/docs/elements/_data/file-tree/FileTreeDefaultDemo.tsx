"use client";

import { type JSX, useState } from "react";

import { CodeBlock } from "@/components/ui/code-block";
import { FileTree } from "@/components/ui/file-tree";
import { Image } from "@/components/ui/image";
import { URLS } from "@/constants/url.constant";

const FILES: Readonly<Record<string, string>> = {
    "app/layout.tsx": `import type { ReactNode } from "react";

import "./globals.css";

export default function Layout({
    children,
}: {
    children: ReactNode;
}) {
    return (
        <html lang="en">
            <body>{children}</body>
        </html>
    );
}`,
    "app/page.tsx": `import { CoverCard } from "@/components/cover-card";

export default function Page() {
    return (
        <main className="grid gap-6 p-6">
            <h1>My docs site</h1>
            <CoverCard title="Start here" />
        </main>
    );
}`,
    "app/globals.css": `@import "tailwindcss";

:root {
    --primary: #262626;
    --radius: 0.5rem;
}

.dark {
    --primary: #e5e5e5;
}`,
    "components/ui/button.tsx": `export function Button({ children, onClick }) {
    return (
        <button type="button" onClick={onClick}>
            {children}
        </button>
    );
}`,
    "components/cover-card.tsx": `import { Button } from "@/components/ui/button";

export function CoverCard({ title }: { title: string }) {
    return (
        <section>
            <img src="/cover.webp" alt="" />
            <h2>{title}</h2>
            <Button>Read the guide</Button>
        </section>
    );
}`,
    "public/cover.webp": `${URLS.IMAGE_URLS.NATURE}/66.webp`,
    "public/lake.webp": `${URLS.IMAGE_URLS.NATURE}/54.webp`,
    "package.json": `{
    "name": "my-docs-site",
    "private": true,
    "scripts": {
        "dev": "next dev",
        "build": "next build"
    }
}`,
    "README.md": `# My docs site

Guides for the whole team, built with linen-ui.

Run \`pnpm dev\` and open the page.`,
};

export function FileTreeDefaultDemo(): JSX.Element {
    const [path, setPath] = useState("app/page.tsx");
    const content = FILES[path] ?? "";

    return (
        <div className="grid w-full max-w-3xl grid-cols-1 overflow-hidden rounded-xl border tablet:grid-cols-[15rem_1fr]">
            <FileTree
                label="Project files"
                files={Object.keys(FILES)}
                selected={path}
                onSelect={setPath}
                className="border-be p-1 tablet:border-e tablet:border-be-0"
            />
            <div className="flex h-72 min-w-0 flex-col tablet:h-auto">
                <p className="border-be p-3 font-mono text-xs text-muted-foreground">
                    {path}
                </p>
                {path.endsWith(".webp") ? (
                    <Image
                        src={content}
                        alt={path}
                        className="min-h-0 w-full flex-1 object-cover"
                    />
                ) : (
                    <CodeBlock
                        code={content}
                        language={path.split(".").at(-1)}
                        label={path}
                        controls={false}
                        className="max-h-none min-h-0 flex-1 rounded-none border-0 [&>pre]:min-h-full"
                    />
                )}
            </div>
        </div>
    );
}
