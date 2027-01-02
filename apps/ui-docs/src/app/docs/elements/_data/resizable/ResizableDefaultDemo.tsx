import type { JSX } from "react";

import {
    Resizable,
    ResizableHandle,
    ResizablePanel,
} from "@/components/ui/resizable";
import { Text } from "@/components/ui/text";

export function ResizableDefaultDemo(): JSX.Element {
    return (
        <Resizable
            size={30}
            min={15}
            max={60}
            className="h-64 w-full max-w-xl overflow-hidden rounded-xl border"
        >
            <ResizablePanel>
                <div className="flex size-full items-center justify-center">
                    <Text variant="small">Sidebar</Text>
                </div>
            </ResizablePanel>
            <ResizableHandle aria-label="Resize the sidebar" />
            <ResizablePanel>
                <Resizable direction="column" size={60} min={25} max={75}>
                    <ResizablePanel>
                        <div className="flex size-full items-center justify-center">
                            <Text variant="small">Content</Text>
                        </div>
                    </ResizablePanel>
                    <ResizableHandle aria-label="Resize the content" />
                    <ResizablePanel>
                        <div className="flex size-full items-center justify-center">
                            <Text variant="small">Details</Text>
                        </div>
                    </ResizablePanel>
                </Resizable>
            </ResizablePanel>
        </Resizable>
    );
}
