"use client";

import type { JSX } from "react";

import { FieldModule } from "@/components/ui/field-module";
import { Textarea } from "@/components/ui/textarea";

export function TextareaFieldModuleDemo(): JSX.Element {
    return (
        <div className="grid w-full grid-cols-1 items-start gap-4 tablet:grid-cols-3">
            <FieldModule label="Bug report" required>
                <Textarea
                    name="bug"
                    placeholder="Which component, and what went wrong?"
                    required
                    rows={3}
                />
            </FieldModule>
            <FieldModule
                label="Review"
                hint="Looks good."
                hintProps={{ className: "text-success-dark" }}
            >
                <Textarea
                    name="review"
                    defaultValue="The new Card variants work well."
                    state="success"
                    rows={3}
                />
            </FieldModule>
            <FieldModule
                label="Release notes"
                error="This field is required."
                required
            >
                <Textarea
                    name="notes"
                    placeholder="Add notes"
                    required
                    rows={3}
                />
            </FieldModule>
        </div>
    );
}
