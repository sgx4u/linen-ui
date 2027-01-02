import type { JSX } from "react";

import { ScrollArea } from "@/components/ui/scroll-area";
import { TableOfContentsModule } from "@/components/ui/table-of-contents-module";

const sections = [
    ["module-toc-install", "Installation", "Add the components you need."],
    ["module-toc-theme", "Theme", "Change a token and every part follows."],
    ["module-toc-commands", "Commands", "Copy and update components."],
] as const;

export function TableOfContentsModuleDemo(): JSX.Element {
    return (
        <div className="flex w-full max-w-lg flex-col gap-3">
            <TableOfContentsModule
                aria-label="Parts of the guide"
                links={sections.map(([, title]) => title)}
                hrefs={sections.map(([id]) => `#${id}`)}
            />
            <ScrollArea label="Guide" className="h-40 rounded-xl border">
                <div className="p-6">
                    {sections.map(([id, title, text]) => (
                        <section key={id} id={id} className="pb-16">
                            <h3 className="text-sm font-semibold">{title}</h3>
                            <p className="text-sm text-muted-foreground">
                                {text}
                            </p>
                        </section>
                    ))}
                </div>
            </ScrollArea>
        </div>
    );
}
