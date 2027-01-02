"use client";

import { useRef, useState, type JSX } from "react";
import { SmileIcon } from "lucide-react";

import {
    EmojiPicker,
    EmojiPickerGroups,
    EmojiPickerList,
    EmojiPickerSearch,
} from "@/components/ui/emoji-picker";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";

export function EmojiPickerPopoverDemo(): JSX.Element {
    const field = useRef<HTMLTextAreaElement>(null);
    const [text, setText] = useState("");
    const [open, setOpen] = useState(false);

    function insert(emoji: string): void {
        const input = field.current;
        if (input === null) return;

        const { selectionStart: start, selectionEnd: end } = input;
        setText(text.slice(0, start) + emoji + text.slice(end));
        setOpen(false);
        // After React has written the words and the Popover gave focus back.
        requestAnimationFrame(() => {
            input.focus();
            input.setSelectionRange(start + emoji.length, start + emoji.length);
        });
    }

    return (
        <div className="flex w-full max-w-md items-end gap-2">
            <Textarea
                ref={field}
                aria-label="Comment"
                placeholder="Write a comment"
                value={text}
                onChange={(event) => setText(event.target.value)}
            />
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger
                    variant="outline"
                    size="icon"
                    aria-label="Add emoji"
                >
                    <SmileIcon aria-hidden="true" />
                </PopoverTrigger>
                <PopoverContent aria-label="Emoji" align="end" className="p-2">
                    <EmojiPicker onSelect={insert}>
                        <EmojiPickerSearch />
                        <EmojiPickerGroups />
                        <EmojiPickerList />
                    </EmojiPicker>
                </PopoverContent>
            </Popover>
        </div>
    );
}
