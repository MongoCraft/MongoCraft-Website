import type { ButtonHTMLAttributes } from "preact";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  size: "default" | "sm" | "lg";
};

export default function Button({
  className,
  children,
  size = "default",
  ...rest
}: ButtonProps) {
  return (
    <button className={`button ${className ?? ""} ${size}`} {...rest}>
      {children}
    </button>
  );
}
