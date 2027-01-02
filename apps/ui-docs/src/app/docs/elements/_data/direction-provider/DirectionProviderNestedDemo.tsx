import type { JSX } from "react";

import { DirectionProvider } from "@/components/ui/direction-provider";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function DirectionProviderNestedDemo(): JSX.Element {
    return (
        <DirectionProvider dir="rtl">
            <div lang="ar" className="grid w-full max-w-sm gap-4">
                <Input label="اسم المشروع" defaultValue="موقعي الجديد" />
                <Input label="الوصف" defaultValue="دليل قصير لمكوّناتنا" />

                {/* An address reads left to right in every language. */}
                <div className="grid gap-1.5">
                    <Label htmlFor="address">عنوان الموقع</Label>
                    <DirectionProvider dir="ltr">
                        <Input
                            id="address"
                            type="url"
                            defaultValue="https://linen-ui.com/docs"
                        />
                    </DirectionProvider>
                </div>
            </div>
        </DirectionProvider>
    );
}
