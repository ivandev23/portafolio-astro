export const asset = (path: string): string => `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${path}`;
