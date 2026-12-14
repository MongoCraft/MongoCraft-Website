import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from "preact";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "accent"
  | "outline"
  | "ghost";
export type ButtonSize = "default" | "sm" | "lg" | "rounded";

type ButtonOwnProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  class?: string;
  className?: string;
};

type ButtonAsButtonProps = ButtonOwnProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    as?: "button";
  };

type ButtonAsAnchorProps = ButtonOwnProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "size"> & {
    as: "a";
    href: string;
  };

export type ButtonProps = ButtonAsButtonProps | ButtonAsAnchorProps;

function classNames(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export default function Button(props: ButtonProps) {
  const {
    as = "button",
    variant = "primary",
    size = "default",
    fullWidth = false,
    class: classProp,
    className,
    children,
    ...rest
  } = props;

  const buttonClassName = classNames(
    "button",
    `button--${variant}`,
    size !== "default" && `button--${size}`,
    fullWidth && "button--full",
    className,
    classProp,
  );

  if (as === "a") {
    return (
      <a
        className={buttonClassName}
        {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}
      >
        {children}
      </a>
    );
  }

  const { type = "button", ...buttonProps } =
    rest as ButtonHTMLAttributes<HTMLButtonElement>;

  return (
    <button className={buttonClassName} type={type} {...buttonProps}>
      {children}
    </button>
  );
}
