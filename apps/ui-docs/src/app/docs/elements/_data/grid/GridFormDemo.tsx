"use client";

import type { JSX } from "react";

import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { Grid } from "@/components/ui/grid";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toasts } from "@/components/ui/toast";

export function GridFormDemo(): JSX.Element {
    return (
        <Form
            label="Suggest an element"
            className="w-full max-w-2xl"
            onSubmit={(event) => {
                event.currentTarget.reset();
                toasts.add({ title: "Suggestion ready", status: "success" });
            }}
        >
            <Grid columns="2">
                <Input
                    label="Element"
                    name="element"
                    placeholder="Star map"
                    required
                />
                <Input
                    label="Link to an example"
                    name="link"
                    type="url"
                    placeholder="https://"
                />
                <div className="mobile:col-span-2">
                    <Textarea
                        label="What would you use it for?"
                        name="use"
                        rows={3}
                    />
                </div>
                <Button type="submit" className="w-fit">
                    Send suggestion
                </Button>
            </Grid>
        </Form>
    );
}
