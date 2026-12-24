import {useEffect, useState} from "preact/hooks";
import logo from "@/assets/mongocraft-logo.png";
import "@/styles/pages/loading_screen.sass";
import useLoadingScreen from "@/hooks/useLoadingScreen.ts";

const DISPLAY_DURATION_MS = 2500;

export default function LoadingScreen() {
    const [isVisible, setIsVisible] = useState(true);
    const {loadingSeen, setLoadingSeen} = useLoadingScreen()

    useEffect(() => {
        if (loadingSeen) {
            setIsVisible(false);
            return;
        }

        const timeout = window.setTimeout(() => {
            setIsVisible(false);
            setLoadingSeen(true);
        }, DISPLAY_DURATION_MS);

        return () => window.clearTimeout(timeout);
    }, [loadingSeen, setLoadingSeen]);

    if (!isVisible || loadingSeen) return null;

    return (
        <div class="loading-screen" aria-hidden="true">
            <img
                class="loading-screen__logo"
                src={logo.src}
                alt=""
                width={logo.width}
                height={logo.height}
                decoding="async"
                loading="eager"
            />
        </div>
    );
}
