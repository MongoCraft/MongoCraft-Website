import {useCallback} from "preact/hooks";
import {useStore} from "@nanostores/preact";
import {$popupVisible} from "@/stores/popup.ts";

export default function usePopup() {
    const isOpen = useStore($popupVisible);

    const open = useCallback(() => $popupVisible.set(true), []);
    const close = useCallback(() => $popupVisible.set(false), []);
    const toggle = useCallback(() => $popupVisible.set(!$popupVisible.get()), []);

    return {isOpen, open, close, toggle};
}
