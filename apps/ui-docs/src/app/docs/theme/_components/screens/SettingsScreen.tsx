"use client";

import type { JSX } from "react";
import { Rows3Icon, Rows4Icon, StretchHorizontalIcon } from "lucide-react";

import { IMAGES } from "@/constants/image.constant";

import { AvatarModule } from "@/components/ui/avatar-module";
import { Button } from "@/components/ui/button";
import { FieldModule } from "@/components/ui/field-module";
import { Input } from "@/components/ui/input";
import { NumberInput } from "@/components/ui/number-input";
import { RadioGroup, RadioGroupCard } from "@/components/ui/radio-group";
import { SelectModule } from "@/components/ui/select-module";
import { Separator } from "@/components/ui/separator";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Tab, TabList, TabPanel, Tabs } from "@/components/ui/tabs";
import { TagsInput } from "@/components/ui/tags-input";
import { Textarea } from "@/components/ui/textarea";
import { toasts } from "@/components/ui/toast";

const SPACES = [
    { value: "compact", name: "Compact", icon: Rows4Icon },
    { value: "normal", name: "Normal", icon: Rows3Icon },
    { value: "roomy", name: "Roomy", icon: StretchHorizontalIcon },
];

const MESSAGES = [
    { label: "Comments on my pages", isOn: true },
    { label: "A page waits for my review", isOn: true },
    { label: "A new release is out", isOn: false },
    { label: "A summary every Monday", isOn: false },
];

/** Renders the settings of a person and of a website. */
export function SettingsScreen(): JSX.Element {
    return (
        <div className="p-4 @xl:p-6">
            <h3 className="text-lg leading-6 font-semibold">Settings</h3>
            <p className="text-sm text-muted-foreground">
                Your profile and how Linen UI Docs looks for you.
            </p>

            <Tabs defaultValue="profile" variant="underline" className="mbs-6">
                <TabList label="Settings">
                    <Tab value="profile">Profile</Tab>
                    <Tab value="display">Display</Tab>
                    <Tab value="messages">Messages</Tab>
                </TabList>

                <TabPanel value="profile" className="mbs-4 grid gap-4">
                    <div className="flex flex-wrap items-center gap-3">
                        <AvatarModule
                            name="Docs Writer"
                            src={IMAGES.USER[4]}
                            size="lg"
                        />
                        <div className="flex gap-2">
                            <Button variant="outline" size="sm">
                                Change picture
                            </Button>
                            <Button variant="danger-ghost" size="sm">
                                Remove
                            </Button>
                        </div>
                    </div>
                    <div className="grid gap-4 @xl:grid-cols-2">
                        <FieldModule label="Name">
                            <Input defaultValue="Docs Writer" />
                        </FieldModule>
                        <FieldModule
                            label="Email"
                            hint="Only your team sees this."
                        >
                            <Input
                                type="email"
                                defaultValue="writer@example.com"
                            />
                        </FieldModule>
                        <SelectModule
                            label="Language"
                            defaultValue="English"
                            options={["English", "Spanish", "Hindi", "Arabic"]}
                        />
                        <FieldModule
                            label="Website"
                            error="Start the address with https://"
                        >
                            <Input defaultValue="linen-ui-docs" />
                        </FieldModule>
                    </div>
                    <FieldModule label="About you">
                        <Textarea
                            rows={3}
                            defaultValue="I write the guides and keep the examples short."
                        />
                    </FieldModule>
                    <TagsInput
                        label="Topics you follow"
                        defaultValue={["Theme", "Accessibility"]}
                        options={[
                            "Theme",
                            "Accessibility",
                            "Installation",
                            "Releases",
                        ]}
                    />
                </TabPanel>

                <TabPanel value="display" className="mbs-4 grid gap-4">
                    <RadioGroup
                        label="Space between rows"
                        variant="card"
                        orientation="horizontal"
                        defaultValue="normal"
                        className="grid grid-cols-3"
                    >
                        {SPACES.map(({ value, name, icon: Icon }) => (
                            <RadioGroupCard
                                key={value}
                                value={value}
                                className="flex-col gap-2 py-4"
                            >
                                <Icon className="size-5" aria-hidden="true" />
                                {name}
                            </RadioGroupCard>
                        ))}
                    </RadioGroup>
                    <div className="grid items-start gap-4 @xl:grid-cols-2">
                        <Slider
                            label="Text size"
                            defaultValue={16}
                            min={12}
                            max={24}
                        />
                        <NumberInput
                            label="Rows on a page"
                            controls="split"
                            defaultValue={20}
                            min={10}
                            max={100}
                            step={10}
                        />
                    </div>
                    <Switch label="Show line numbers in code" defaultChecked />
                </TabPanel>

                <TabPanel value="messages" className="mbs-4 grid gap-4">
                    {MESSAGES.map(({ label, isOn }) => (
                        <Switch
                            key={label}
                            label={label}
                            defaultChecked={isOn}
                        />
                    ))}
                </TabPanel>
            </Tabs>

            <Separator className="my-6" />
            <div className="flex flex-wrap justify-end gap-2">
                <Button variant="ghost">Cancel</Button>
                <Button
                    onClick={() => {
                        toasts.add({
                            title: "Settings saved",
                            description: "This is a sample, so nothing changed.",
                            status: "success",
                        });
                    }}
                >
                    Save changes
                </Button>
            </div>
        </div>
    );
}
