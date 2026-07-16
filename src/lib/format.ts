export function formatDate(value?: string) {
  if (!value) {
    return "Not set";
  }

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));
}

export function fullName(firstName: string, lastName: string) {
  return `${firstName} ${lastName}`.trim();
}

export function initials(firstName?: string, lastName?: string) {
  return `${firstName?.[0] ?? "B"}${lastName?.[0] ?? "B"}`.toUpperCase();
}
