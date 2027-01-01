// Lo que se ha dicho, para «volver a leer».
export const spoken: { who: string; text: string }[] = [];
export function log(who: string, text: string) { spoken.push({ who, text: text.replace(/[*`]/g, "") }); if (spoken.length > 160) spoken.shift(); }
