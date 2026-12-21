import {useCallback} from "preact/hooks";
import {useStore} from "@nanostores/preact";
import {$popupContent, $popupVisible} from "@/stores/popup.ts";
import type {ComponentChildren} from "preact";

export default function usePopup() {
    const isOpen = useStore($popupVisible);
    const content = useStore($popupContent);

    const open = useCallback((nextContent?: ComponentChildren) => {
        if (nextContent !== undefined) {
            $popupContent.set(nextContent);
        }
        $popupVisible.set(true)
    }, []);
    const close = useCallback(() => $popupVisible.set(false), []);
    const toggle = useCallback((nextConfig?: ComponentChildren) => {
        if (nextConfig !== undefined) {
            $popupContent.set(nextConfig);
        }
        $popupVisible.set(!$popupVisible.get())
    }, []);
    const setContent = useCallback(
        (content: ComponentChildren) => $popupContent.set(content),
        [],
    );

    return {isOpen, content, open, close, toggle, setContent};
}
