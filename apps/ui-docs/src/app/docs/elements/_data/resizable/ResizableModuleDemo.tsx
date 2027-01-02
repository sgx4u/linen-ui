import type { JSX } from "react";

import { ResizableModule } from "@/components/ui/resizable-module";
import { Text } from "@/components/ui/text";

export function ResizableModuleDemo(): JSX.Element {
    return (
        <ResizableModule
            label="Resize the file list"
            size={35}
            min={20}
            max={70}
            className="h-48 w-full max-w-xl overflow-hidden rounded-xl border"
        >
            <div className="flex size-full items-center justify-center">
                <Text variant="small">Files</Text>
            </div>
            <div className="flex size-full items-center justify-center">
                <Text variant="small">Editor</Text>
            </div>
        </ResizableModule>
    );
}
