const formatCompletionMonth = (value) => {
  if (!value) return "Date not set";

  const formattedDate =
    /^([A-Za-z]+)\s+\d{1,2}(?:st|nd|rd|th)?,\s*(\d{4})$/.exec(value);
  if (formattedDate) return `${formattedDate[1]} ${formattedDate[2]}`;

  const compactDate = /^(\d{4})(\d{2})(\d{2})$/.exec(String(value));
  const date = compactDate
    ? new Date(Date.UTC(+compactDate[1], +compactDate[2] - 1, +compactDate[3]))
    : new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
};

export default formatCompletionMonth;
