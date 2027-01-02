import type { JSX } from "react";

import { InlineCitationModule } from "@/components/ui/inline-citation";

export function InlineCitationModuleDemo(): JSX.Element {
    return (
        <article className="flex w-full max-w-lg flex-col gap-3 text-sm">
            <h3 className="text-lg leading-6 font-semibold">
                Why the code is yours
            </h3>
            <p>
                <InlineCitationModule
                    text="The command copies each component into your project."
                    sources={[
                        "https://linen-ui.com/docs/installation",
                        "https://linen-ui.com/docs/commands",
                    ]}
                    titles={["Installation", "Commands"]}
                />{" "}
                You can edit every line, and an update leaves the components you
                edited alone.{" "}
                <InlineCitationModule
                    text="A few CSS variables give all of them the same look."
                    sources={["https://linen-ui.com/docs/styling"]}
                    titles={["Styling & Theming"]}
                />
            </p>
        </article>
    );
}
