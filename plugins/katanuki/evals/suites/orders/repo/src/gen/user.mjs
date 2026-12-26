export const isUser = (value) =>
  typeof value.id === "number" &&
  typeof value.email === "string";
