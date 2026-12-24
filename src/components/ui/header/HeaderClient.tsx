import Button from "@/components/ui/Button.tsx";
import { faUser } from "@fortawesome/free-solid-svg-icons/faUser";
import { faMoon } from "@fortawesome/free-solid-svg-icons/faMoon";
import { faGripLines } from "@fortawesome/free-solid-svg-icons/faGripLines";
import FontAwesomePreact from "../FontAwesomePreact.tsx";
import useBottomBar from "@/hooks/useBottomBar";

function HeaderMobile() {
  const { close } = useBottomBar();
  return (
    <nav className={"header-mobile"}>
      <div className={"header-mobile__actions"}>
        <Button
          as={"a"}
          href={"/auth/login"}
          variant="secondary"
          size="rounded"
        >
          <FontAwesomePreact icon={faUser} />
        </Button>
        <Button variant="secondary" size="rounded">
          <FontAwesomePreact icon={faMoon} />
        </Button>
        <Button size="sm" onClick={() => close()}>
          بستن
        </Button>
      </div>
      <ul>
        <li>
          <a href={"/"} className={"header-mobile__nav-card"}>
            خانه
          </a>
        </li>
        <li>
          <a href={"/wiki"} className={"header-mobile__nav-card"}>
            آموزشات
          </a>
        </li>
        <li>
          <a href={"/"} className={"header-mobile__nav-card"}>
            فروشگاه
          </a>
        </li>
        <li>
          <a href={"/"} className={"header-mobile__nav-card"}>
            قوانین
          </a>
        </li>
        <li>
          <a href={"/"} className={"header-mobile__nav-card"}>
            درباره ما
          </a>
        </li>
      </ul>
    </nav>
  );
}

export default function HeaderClient() {
  const { isOpen, open } = useBottomBar();

  const onMenuClick = () => {
    open(<HeaderMobile />);
  };

  return (
    <div class="header__actions">
      <Button as={"a"} href={"/auth/login"} variant="secondary" size="rounded">
        <FontAwesomePreact icon={faUser} />
      </Button>
      <Button variant="secondary" size="rounded">
        <FontAwesomePreact icon={faMoon} />
      </Button>
      <Button
        variant="secondary"
        size="rounded"
        onClick={onMenuClick}
        aria-label="منو"
        aria-controls="bottom-bar"
        aria-expanded={isOpen}
      >
        <FontAwesomePreact icon={faGripLines} />
      </Button>
    </div>
  );
}
