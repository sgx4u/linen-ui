/**
 * What the area of a FileInput and of an ImageInput tells its Parts while files
 * are held over it.
 */

import { createContext, type Context } from "react";

/** Whether files are held over the area around a Part. */
export const FileOverContext: Context<boolean> = createContext(false);
