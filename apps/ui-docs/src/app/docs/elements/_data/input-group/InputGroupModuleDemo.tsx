import type { JSX } from "react";

import { InputGroupModule } from "@/components/ui/input-group-module";

export function InputGroupModuleDemo(): JSX.Element {
    return (
        <div className="flex w-full max-w-sm flex-col gap-4">
            <InputGroupModule
                label="Docs page"
                before="linen-ui.com/docs/"
                name="page"
                placeholder="styling"
            />
            <InputGroupModule
                label="Corner radius"
                type="number"
                name="radius"
                defaultValue={8}
                after="px"
                variant="filled"
            />
        </div>
    );
}
