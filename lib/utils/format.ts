export const formatMMK = (amount: number): string =>
  new Intl.NumberFormat("en-US").format(amount) + " MMK";

export const formatDate = (d: string) =>
  new Date(d).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
