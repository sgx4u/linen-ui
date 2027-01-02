/**
 * The module of the Attachment: its Parts, arranged from a few Props. An
 * Attachment Node in a Page document renders through it.
 */

import type { ReactElement, ReactNode } from "react";
import {
    Attachment,
    AttachmentContent,
    AttachmentDescription,
    AttachmentMedia,
    AttachmentTitle,
    type AttachmentPartPropsType,
    type AttachmentPropsType,
    type AttachmentTextPropsType,
} from "../../../elements/attachment/react/attachment.js";
import { Image } from "../../../elements/image/react/image.js";
import { safeUrl } from "linen-ui/react";

/**
 * The Props of an `AttachmentModule`: those of an `Attachment`, and what its
 * Parts show.
 */
export type AttachmentModulePropsType = Omit<AttachmentPropsType, "title"> & {
    /** The name of the file. */
    readonly title: ReactNode;
    /**
     * A line about the file, such as its size. The word of a file that waits or
     * failed comes before it. With neither, no line is drawn.
     */
    readonly description?: ReactNode;
    /** The address of a picture of the file. */
    readonly src?: string | undefined;
    /** More Props for the box of the preview. */
    readonly mediaProps?: AttachmentPartPropsType | undefined;
    /** More Props for the name. */
    readonly titleProps?: AttachmentTextPropsType | undefined;
    /** More Props for the line about the file. */
    readonly descriptionProps?: AttachmentTextPropsType | undefined;
};

/**
 * Renders a file: its preview, its name, a line about it, and the children
 * as its actions.
 *
 * The preview is the picture at `src`, cropped to its box, or a file mark when
 * there is no `src`, or it is empty or can run script. The picture has an empty
 * `alt`, because the name beside it says what it is. While the file uploads
 * or is processed, a Loader takes the place of the preview, and the
 * Attachment says so in words. One that waits or failed says so at
 * the start of the line about it. The box has no role and no accessible name;
 * `title` and `description` are cut off with an ellipsis when they do not fit.
 *
 * @example
 * <AttachmentModule title="report.pdf" description="2 MB">
 *     <Button label="Remove" variant="ghost" />
 * </AttachmentModule>
 * @see {@link Attachment} Composes the Parts by hand.
 */
export function AttachmentModule({
    title,
    description,
    src,
    mediaProps,
    titleProps,
    descriptionProps,
    children,
    ...root
}: AttachmentModulePropsType): ReactElement {
    const picture = safeUrl(src, "src");

    return (
        <Attachment {...root}>
            <AttachmentMedia {...mediaProps}>
                {picture ? <Image src={picture} alt="" /> : undefined}
            </AttachmentMedia>
            <AttachmentContent>
                <AttachmentTitle {...titleProps}>{title}</AttachmentTitle>
                <AttachmentDescription {...descriptionProps}>
                    {description}
                </AttachmentDescription>
            </AttachmentContent>
            {children}
        </Attachment>
    );
}
