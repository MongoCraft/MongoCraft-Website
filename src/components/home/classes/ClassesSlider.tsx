import { useCallback, useEffect, useRef, useState } from "preact/hooks";

type ClassKind = "mage" | "warrior" | "assassin";

type GameClass = {
  id: string;
  kind: ClassKind;
  name: string;
  latin: string;
  tagline: string;
  description: string;
  color: string;
  number: string;
};

const classes: GameClass[] = [
  {
    id: "mage",
    kind: "mage",
    name: "جادوگر",
    latin: "MAGE",
    tagline: "استاد انرژی جادویی",
    description:
      "از فاصله‌ی امن آتش می‌باراند و با طلسم‌های باستانی میدان نبرد را کنترل می‌کند؛ شکننده اما ویرانگر.",
    color: "#8b7bff",
    number: "۰۱",
  },
  {
    id: "warrior",
    kind: "warrior",
    name: "جنگجو",
    latin: "WARRIOR",
    tagline: "سپر و شمشیر خط مقدم",
    description:
      "با زره سنگین و ضربه‌های کوبنده در دل نبرد می‌ایستد و تیم را در برابر حمله‌ها محافظت می‌کند.",
    color: "#ff6b4a",
    number: "۰۲",
  },
  {
    id: "assassin",
    kind: "assassin",
    name: "اساسین",
    latin: "ASSASSIN",
    tagline: "مرگ خاموش از سایه‌ها",
    description:
      "سریع و بی‌صدا از پشت دشمن ظاهر می‌شود، ضربه‌ی نهایی را می‌زند و پیش از واکنش ناپدید می‌شود.",
    color: "#3ddc97",
    number: "۰۳",
  },
];

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export default function ClassesSlider() {
  const [index, setIndex] = useState(0);
  const indexRef = useRef(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const lastIndex = classes.length - 1;

  const goTo = useCallback(
    (next: number) => {
      const target = clamp(next, 0, lastIndex);
      if (target === indexRef.current) return false;
      indexRef.current = target;
      setIndex(target);
      return true;
    },
    [lastIndex],
  );

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    // The slider takes over page scrolling only while it fills the middle
    // of the viewport, so the rest of the page stays completely normal.
    const isActive = () => {
      const rect = stage.getBoundingClientRect();
      const viewport = window.innerHeight;
      return rect.top <= viewport * 0.35 && rect.bottom >= viewport * 0.65;
    };

    const atEdge = (direction: number) =>
      (direction > 0 && indexRef.current === lastIndex) ||
      (direction < 0 && indexRef.current === 0);

    let wheelAccumulator = 0;
    let lockedUntil = 0;

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || !isActive()) {
        wheelAccumulator = 0;
        return;
      }

      const direction = Math.sign(event.deltaY);
      if (direction === 0 || atEdge(direction)) {
        wheelAccumulator = 0;
        return;
      }

      event.preventDefault();

      const now = performance.now();
      if (now < lockedUntil) return;

      if (Math.sign(wheelAccumulator) !== direction) wheelAccumulator = 0;
      wheelAccumulator += event.deltaY;
      if (Math.abs(wheelAccumulator) < 30) return;

      wheelAccumulator = 0;
      if (goTo(indexRef.current + direction)) {
        lockedUntil = now + 620;
      }
    };

    let touchStartY = 0;
    let touchEngaged = false;

    const onTouchStart = (event: TouchEvent) => {
      touchStartY = event.touches[0]?.clientY ?? 0;
      touchEngaged = isActive();
    };

    const onTouchMove = (event: TouchEvent) => {
      if (!touchEngaged) return;
      const currentY = event.touches[0]?.clientY ?? touchStartY;
      const direction = Math.sign(touchStartY - currentY);
      if (direction === 0) return;
      if (atEdge(direction)) {
        touchEngaged = false;
        return;
      }
      event.preventDefault();
    };

    const onTouchEnd = (event: TouchEvent) => {
      if (!touchEngaged) return;
      touchEngaged = false;
      const currentY = event.changedTouches[0]?.clientY ?? touchStartY;
      const delta = touchStartY - currentY;
      if (Math.abs(delta) < 45) return;
      goTo(indexRef.current + Math.sign(delta));
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    stage.addEventListener("touchstart", onTouchStart, { passive: true });
    stage.addEventListener("touchmove", onTouchMove, { passive: false });
    stage.addEventListener("touchend", onTouchEnd, { passive: true });

    return () => {
      window.removeEventListener("wheel", onWheel);
      stage.removeEventListener("touchstart", onTouchStart);
      stage.removeEventListener("touchmove", onTouchMove);
      stage.removeEventListener("touchend", onTouchEnd);
    };
  }, [goTo, lastIndex]);

  return (
    <div
      class="classes__stage"
      ref={stageRef}
      role="region"
      aria-roledescription="carousel"
      aria-label="کلاس‌های بازی"
    >
      <div class="classes__viewport">
        <ul
          class="classes__track"
          role="list"
          style={{ transform: `translateY(-${index * 100}%)` }}
        >
          {classes.map((item, itemIndex) => (
            <li
              key={item.id}
              class={`class-slide${itemIndex === index ? " is-active" : ""}`}
              style={{ "--class-color": item.color }}
              aria-hidden={itemIndex !== index}
            >
              <article class="class-card" aria-labelledby={`class-${item.id}`}>
                <div class="class-card__art">
                  <ClassArt kind={item.kind} color={item.color} id={item.id} />
                  <span class="class-card__number" aria-hidden="true">
                    {item.number}
                  </span>
                </div>

                <div class="class-card__body">
                  <span class="class-card__latin">{item.latin}</span>
                  <h2 id={`class-${item.id}`} class="class-card__name">
                    {item.name}
                  </h2>
                  <p class="class-card__tagline">{item.tagline}</p>
                  <p class="class-card__description">{item.description}</p>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>

      <div class="classes__nav">
        <button
          type="button"
          class="classes__arrow"
          aria-label="کلاس قبلی"
          disabled={index === 0}
          onClick={() => goTo(index - 1)}
        >
          ↑
        </button>

        <div class="classes__dots">
          {classes.map((item, itemIndex) => (
            <button
              key={item.id}
              type="button"
              class={`classes__dot${itemIndex === index ? " is-active" : ""}`}
              style={{ "--class-color": item.color }}
              aria-label={`رفتن به کلاس ${item.name}`}
              aria-current={itemIndex === index ? "true" : undefined}
              onClick={() => goTo(itemIndex)}
            />
          ))}
        </div>

        <button
          type="button"
          class="classes__arrow"
          aria-label="کلاس بعدی"
          disabled={index === lastIndex}
          onClick={() => goTo(index + 1)}
        >
          ↓
        </button>
      </div>

      <div class="classes__progress" aria-hidden="true">
        <span
          class="classes__progress-bar"
          style={{ width: `${((index + 1) / classes.length) * 100}%` }}
        />
      </div>

      <p class="visually-hidden" aria-live="polite">
        کلاس {classes[index].name}، {index + 1} از {classes.length}
      </p>
    </div>
  );
}

function ClassArt({
  kind,
  color,
  id,
}: {
  kind: ClassKind;
  color: string;
  id: string;
}) {
  return (
    <svg
      class="class-art"
      viewBox="0 0 360 360"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#171329" />
          <stop offset="1" stop-color="#080711" />
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx="50%" cy="44%" r="55%">
          <stop offset="0" stop-color={color} stop-opacity="0.55" />
          <stop offset="0.55" stop-color={color} stop-opacity="0.14" />
          <stop offset="1" stop-color={color} stop-opacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-shard`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color={color} stop-opacity="0.7" />
          <stop offset="1" stop-color={color} stop-opacity="0.04" />
        </linearGradient>
        <linearGradient id={`${id}-metal`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#ffffff" stop-opacity="0.28" />
          <stop offset="1" stop-color={color} stop-opacity="0.12" />
        </linearGradient>
      </defs>

      <rect width="360" height="360" fill={`url(#${id}-bg)`} />
      <circle cx="180" cy="176" r="150" fill={`url(#${id}-glow)`} />

      <g class="class-art__shards">
        <polygon points="0,0 128,0 74,92 0,58" fill={`url(#${id}-shard)`} />
        <polygon
          points="360,0 360,112 250,58 306,0"
          fill={`url(#${id}-shard)`}
          opacity="0.7"
        />
        <polygon
          points="0,360 0,248 92,306 58,360"
          fill={`url(#${id}-shard)`}
          opacity="0.55"
        />
        <polygon
          points="360,360 246,360 296,282 360,244"
          fill={`url(#${id}-shard)`}
          opacity="0.8"
        />
        <polygon
          points="40,140 96,108 122,170 62,196"
          fill={color}
          opacity="0.12"
        />
        <polygon
          points="320,150 268,124 244,182 306,206"
          fill={color}
          opacity="0.16"
        />
        <polygon
          points="150,318 204,300 232,342 172,352"
          fill={color}
          opacity="0.1"
        />
      </g>

      <g class="class-art__frame" fill="none">
        <polygon
          points="180,36 294,102 294,236 180,302 66,236 66,102"
          stroke={color}
          stroke-opacity="0.5"
          stroke-width="2"
        />
        <polygon
          points="180,62 270,114 270,224 180,276 90,224 90,114"
          stroke={color}
          stroke-opacity="0.22"
          stroke-width="1.5"
        />
        <circle
          cx="180"
          cy="170"
          r="112"
          stroke={color}
          stroke-opacity="0.25"
          stroke-width="1.5"
          stroke-dasharray="3 12"
        />
      </g>

      {kind === "mage" && (
        <g
          fill="none"
          stroke={color}
          stroke-width="7"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M132 262 L214 132" />
          <circle cx="230" cy="106" r="24" fill={`url(#${id}-metal)`} />
          <circle cx="230" cy="106" r="9" fill={color} stroke="none" />
          <path d="M148 236 L172 228" stroke-width="5" opacity="0.7" />
          <path
            d="M262 166 L272 178 M196 70 L202 82 M280 96 L286 110"
            stroke-width="4"
            opacity="0.65"
          />
        </g>
      )}

      {kind === "warrior" && (
        <g
          fill="none"
          stroke={color}
          stroke-width="7"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path
            d="M180 70 L208 112 L200 204 L160 204 L152 112 Z"
            fill={`url(#${id}-metal)`}
          />
          <path d="M136 216 H224" />
          <path d="M180 216 V256" />
          <circle cx="180" cy="270" r="12" fill={`url(#${id}-metal)`} />
          <path d="M180 112 V192" stroke-width="3" opacity="0.55" />
        </g>
      )}

      {kind === "assassin" && (
        <g
          fill="none"
          stroke={color}
          stroke-width="7"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M126 84 L200 214" />
          <path d="M124 76 L152 106" stroke-width="5" opacity="0.8" />
          <path d="M234 84 L160 214" />
          <path d="M236 76 L208 106" stroke-width="5" opacity="0.8" />
          <path
            d="M180 238 L196 258 L180 278 L164 258 Z"
            fill={`url(#${id}-metal)`}
            stroke-width="4"
          />
        </g>
      )}
    </svg>
  );
}
