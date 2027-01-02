import type { JSX } from "react";

import { DescriptionListModule } from "@/components/ui/description-list-module";

export function DescriptionListModuleDemo(): JSX.Element {
    return (
        <DescriptionListModule
            columns={2}
            divided
            className="max-w-xl"
            terms={["Package", "License", "Framework", "Styling"]}
            details={["linen-ui", "MIT", "React 19", "Tailwind CSS 4"]}
        />
    );
}
