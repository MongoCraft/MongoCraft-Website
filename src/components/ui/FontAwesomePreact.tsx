import {icon, type IconDefinition} from "@fortawesome/fontawesome-svg-core";
import "@fortawesome/fontawesome-svg-core/styles.css";

export interface FontAwesomePreactProps {
    icon: IconDefinition;
    className?: string;
}

export default function FontAwesomePreact({icon: ic, className = undefined} : FontAwesomePreactProps) {
    const classes = className
        ? Array.from(new Set(className.split(/\s+/).filter(Boolean)))
        : [];

    const { html } = icon(ic, { classes });
    return <span dangerouslySetInnerHTML={{__html: html as unknown as string}}/>
}
