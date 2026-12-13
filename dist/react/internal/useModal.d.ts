import { type RefObject } from 'react';
/** Called when the dialog opens or closes other than through the `open` prop. */
export type OpenChangeHandler = (open: boolean, returnValue: string) => void;
export declare function useModal(ref: RefObject<HTMLDialogElement | null>, open: boolean | undefined, onOpenChange: OpenChangeHandler | undefined, enabled: boolean): void;
