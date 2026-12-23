export const fmt = (n) => '₦' + Number(n || 0).toLocaleString();
export const greeting = () => {
    const h = new Date().getHours();
    return h < 12 ? 'MORNING' : h < 17 ? 'AFTERNOON' : 'EVENING';
};
export const isValidEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(e || ''));
