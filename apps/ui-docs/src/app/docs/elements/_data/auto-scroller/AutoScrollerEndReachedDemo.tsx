"use client";

import { useState, type JSX } from "react";

import { AutoScroller } from "@/components/ui/auto-scroller";
import { Button } from "@/components/ui/button";

const TERMS = [
    "The library is released under the MIT license.",
    "Anyone may get a copy of the software free of charge.",
    "You may use the library in your own work.",
    "You may use it in work that you do for a client.",
    "You may use it in free products and in paid ones.",
    "You may use the library in as many projects as you like.",
    "You may copy the source code into your app.",
    "You may change any part of the code to fit your project.",
    "You may remove the parts you do not need.",
    "You may translate the text of any part.",
    "You may mix the library with code from other places.",
    "You may publish copies of the code.",
    "You may share the code with your whole team.",
    "You may hand the code to a client as part of a project.",
    "You may give copies of the library to other people.",
    "You may merge the code into a larger program.",
    "You may offer the code under a sublicense.",
    "You may sell copies of the software.",
    "You may let the people you give it to do the same.",
    "You do not have to publish your own changes.",
    "You do not have to share the source of your product.",
    "You do not have to pay a fee to use the library.",
    "You do not have to ask before you start to use it.",
    "Your own product may use a different license.",
    "Keep the copyright notice with copies of the code.",
    "Keep the permission notice with copies of the code too.",
    "This also applies to large parts of the code that you copy.",
    "You may add your own notice for the changes you make.",
    "Do not remove the notices that came with the code.",
    "Other packages that you install have their own licenses.",
    "Read those licenses before you ship your product.",
    "The library comes as it is, with no warranty of any kind.",
    "No warranty says that it will fit your purpose.",
    "No warranty says that it is free of mistakes.",
    "You use the library at your own risk.",
    "The authors are not liable for any claim or damage.",
    "This also covers claims that come from using the code.",
    "You are responsible for testing what you ship with it.",
    "Check that your product works for your users.",
    "Check that your product follows the laws that apply to it.",
    "You may report a problem on GitHub.",
    "You may suggest a change on GitHub.",
    "You may send a pull request with code that you wrote.",
    "You may fork the repository and work on your own copy.",
    "The source code is public for anyone to read.",
    "A newer version does not change the copy you already have.",
    "You choose when to update the components in your app.",
    "An update keeps the files that you changed.",
    "The full license text is in the repository.",
    "If this summary and the license differ, the license counts.",
];

export function AutoScrollerEndReachedDemo(): JSX.Element {
    const [hasRead, setHasRead] = useState(false);
    const [hasAccepted, setHasAccepted] = useState(false);

    return (
        <div className="flex w-full max-w-lg flex-col gap-3">
            <div className="h-57.5 rounded-xl border p-6">
                <AutoScroller
                    label="License terms"
                    follow={false}
                    buttonLabel="Go to the last term"
                    onEndReached={() => {
                        setHasRead(true);
                    }}
                >
                    <ol className="flex list-decimal flex-col gap-3 ps-7 text-sm">
                        {TERMS.map((term) => (
                            <li key={term}>{term}</li>
                        ))}
                    </ol>
                </AutoScroller>
            </div>
            <div className="flex items-center justify-between gap-2">
                <p role="status" className="text-sm text-muted-foreground">
                    {hasRead
                        ? "You have read the terms."
                        : "Read to the end to accept."}
                </p>
                <Button
                    size="sm"
                    focusableWhenDisabled
                    disabled={!hasRead || hasAccepted}
                    onClick={() => {
                        setHasAccepted(true);
                    }}
                >
                    {hasAccepted ? "Accepted" : "Accept"}
                </Button>
            </div>
        </div>
    );
}
