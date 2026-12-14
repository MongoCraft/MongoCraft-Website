import Button from "@/components/ui/Button.tsx";
import {faUser} from "@fortawesome/free-solid-svg-icons/faUser";
import {faMoon} from "@fortawesome/free-solid-svg-icons/faMoon";
import {faGripLines} from "@fortawesome/free-solid-svg-icons/faGripLines";
import FontAwesomePreact from "../FontAwesomePreact.tsx";

export default function HeaderClient() {
    const onMenuClick = ()=> {
        console.log()
    }

    return (
        <div class="header__actions">
            <Button variant="secondary" size="rounded">
                <FontAwesomePreact icon={faUser}/>
            </Button>
            <Button variant="secondary" size="rounded">
                <FontAwesomePreact icon={faMoon}/>
            </Button>
            <Button variant="secondary" size="rounded" onClick={onMenuClick}>
                <FontAwesomePreact icon={faGripLines}/>
            </Button>
        </div>
    )
}