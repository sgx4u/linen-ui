import type { JSX } from "react";

import { SearchExpand } from "@/components/ui/search-expand";
import { Text } from "@/components/ui/text";

export function InputSearchExpandDemo(): JSX.Element {
    return (
        <div className="grid w-full max-w-xl grid-cols-1 gap-4 mobile:grid-cols-2">
            <div className="flex flex-col items-center gap-1.5">
                <Text variant="small" color="muted">
                    Default
                </Text>
                <SearchExpand label="Search docs" shortcut="mod+j" />
            </div>
            <div className="flex flex-col items-center gap-1.5">
                <Text variant="small" color="muted">
                    With a bounce
                </Text>
                <SearchExpand label="Search icons" effects={["bounce"]} />
            </div>
        </div>
    );
}
