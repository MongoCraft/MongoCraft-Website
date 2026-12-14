const persianDateFormatter = new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "long",
    timeZone: "UTC",
});

export const formatDate = (value: string) =>
    persianDateFormatter.format(new Date(value));
