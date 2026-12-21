import type { ComponentChildren, InputHTMLAttributes } from "preact";
import { forwardRef } from "preact/compat";
import { useId } from "preact/hooks";

export type InputVariant = "outline" | "error";

export type InputProps = InputHTMLAttributes<HTMLInputElement> & {
    variant?: InputVariant;
    label?: ComponentChildren;
    class?: string;
    className?: string;
};

function classNames(...values: Array<string | false | null | undefined>) {
    return values.filter(Boolean).join(" ");
}

const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
    props,
    ref,
) {
    const {
        variant = "outline",
        label,
        id,
        class: classProp,
        className,
        "aria-invalid": ariaInvalid,
        ...rest
    } = props;

    const generatedId = useId();
    const hasLabel = label !== undefined && label !== null && label !== false;
    const inputId = id ?? (hasLabel ? generatedId : undefined);

    const inputClassName = classNames(
        "input",
        `input--${variant}`,
        className,
        classProp,
    );

    const input = (
        <input
            ref={ref}
            id={inputId}
            className={inputClassName}
            aria-invalid={
                ariaInvalid ?? (variant === "error" ? true : undefined)
            }
            {...rest}
        />
    );

    if (!hasLabel) return input;

    return (
        <div
            class={classNames(
                "input-field",
                variant === "error" && "input-field--error",
            )}
        >
            <label class="input-field__label" for={inputId}>
                {label}
            </label>
            {input}
        </div>
    );
});

export default Input;
