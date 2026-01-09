
export const getDaysUntilExpiration = (expiresAt: string): number => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const expiration = new Date(expiresAt);
    expiration.setHours(0, 0, 0, 0);
    const diffTime = expiration.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
}