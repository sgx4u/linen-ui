import type { JSX } from "react";

import { Progress } from "@/components/ui/progress";

export function ProgressDetailsDemo(): JSX.Element {
    return (
        <Progress
            value={12}
            max={20}
            label="Adding components"
            details={[
                { label: "Added", value: "12 of 20" },
                { label: "Files copied", value: "38" },
                { label: "Now adding", value: "Data Table" },
            ]}
            className="w-64"
        />
    );
}
