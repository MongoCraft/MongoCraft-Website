import {useEffect, useRef, useState} from "preact/hooks";
import Button from "@/components/ui/Button";
import FontAwesomePreact from "@/components/ui/FontAwesomePreact";
import {faCheck} from "@fortawesome/free-solid-svg-icons/faCheck";
import {faLink} from "@fortawesome/free-solid-svg-icons/faLink";
import "./CopySectionLink.sass";

interface Props {
    sectionId: string;
}

async function copyToClipboard(text: string) {
    if (navigator.clipboard?.writeText) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch {
            // Fall through to the legacy copy method.
        }
    }

    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "0";
    textarea.style.left = "-9999px";
    document.body.appendChild(textarea);
    textarea.select();
    textarea.setSelectionRange(0, text.length);

    try {
        return document.execCommand("copy");
    } catch {
        return false;
    } finally {
        textarea.remove();
    }
}

export default function CopySectionLink({sectionId}: Props) {
    const [copied, setCopied] = useState(false);
    const resetTimeoutRef = useRef<number | undefined>(undefined);

    useEffect(() => () => {
        if (resetTimeoutRef.current !== undefined) {
            window.clearTimeout(resetTimeoutRef.current);
        }
    }, []);

    const onCopy = async () => {
        const url = new URL(window.location.href);
        url.hash = sectionId;

        const didCopy = await copyToClipboard(url.toString());
        if (!didCopy) return;

        setCopied(true);

        if (resetTimeoutRef.current !== undefined) {
            window.clearTimeout(resetTimeoutRef.current);
        }

        resetTimeoutRef.current = window.setTimeout(() => {
            setCopied(false);
            resetTimeoutRef.current = undefined;
        }, 2000);
    };

    const label = copied ? "لینک بخش کپی شد" : "کپی لینک این بخش";

    return (
        <Button
            variant="ghost"
            size="rounded"
            class={`copy-section-link${copied ? " is-copied" : ""}`}
            onClick={onCopy}
            aria-label={label}
            title={label}
        >
            <FontAwesomePreact icon={copied ? faCheck : faLink}/>
            <span class="copy-section-link__status" role="status">
                {copied ? label : ""}
            </span>
        </Button>
    );
}
