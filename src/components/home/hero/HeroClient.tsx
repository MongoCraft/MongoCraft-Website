import Button from "@/components/ui/Button";
import FontAwesomePreact from "@/components/ui/FontAwesomePreact";
import { faTelegram } from "@fortawesome/free-brands-svg-icons/faTelegram";
import { faIdCard } from "@fortawesome/free-solid-svg-icons/faIdCard";

export default function HeroClient() {
  return (
    <div class="hero__cta">
      <Button id="btn-register">
        <FontAwesomePreact icon={faIdCard} />
        ثبت نام
      </Button>
      <Button variant="outline" as="a" href="https://t.me/mongocraft">
        <FontAwesomePreact icon={faTelegram} />
        کانال تلگرام
      </Button>
    </div>
  );
}
