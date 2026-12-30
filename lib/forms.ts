export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
export const isPhone = (v: string) => /^\+?[0-9 ()-]{8,18}$/.test(v.trim());
export const isPin = (v: string) => /^[1-9][0-9]{5}$/.test(v.trim());
