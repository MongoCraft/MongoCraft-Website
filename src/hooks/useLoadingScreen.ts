import {useStore} from "@nanostores/preact";
import {
    $loadingSeen,
    loadLoadingSeen,
    setLoadingSeenPersisted,
} from "@/stores/loadingScreen.ts";
import {useCallback, useLayoutEffect} from "preact/hooks";

export default function useLoadingScreen() {
    const loadingSeen = useStore($loadingSeen);

    useLayoutEffect(() => {
        if (loadLoadingSeen() && !$loadingSeen.get()) {
            $loadingSeen.set(true);
        }
    }, []);

    const setLoadingSeen = useCallback((nextValue: boolean) => {
        setLoadingSeenPersisted(nextValue);
    }, []);

    return {loadingSeen, setLoadingSeen};
}
