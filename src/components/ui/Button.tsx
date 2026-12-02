import type { ButtonHTMLAttributes } from "preact";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  size: "default" | "sm" | "lg";
  variant: "primary" | "secondary" | "accent" | "outline"
};

export default function Button({
  className,
  children,
  size = "default",
  variant = "primary",
  ...rest
}: ButtonProps) {
  return (
    <button className={`button button--${variant} ${className ?? ""} ${size}`} {...rest}>
      {children}
    </button>
  );
}
