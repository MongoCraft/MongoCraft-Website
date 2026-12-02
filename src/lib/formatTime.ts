export const formatTime = (value: number) => {
    if (!Number.isFinite(value) || value < 0) return "۰۰:۰۰";
    return `${faDigits(value / 60)}:${faDigits(value % 60)}`;
};

export const faDigits = (value: number) =>
    Math.max(0, Math.floor(value)).toLocaleString("fa-IR", {
        minimumIntegerDigits: 2,
        useGrouping: false,
    });

