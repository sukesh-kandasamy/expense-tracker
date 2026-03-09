/**
 * Format a number as currency (USD).
 */
export function formatCurrency(amount) {
    let currency = 'USD';
    try {
        const userStr = localStorage.getItem('user');
        if (userStr) {
            const user = JSON.parse(userStr);
            if (user.currency) {
                currency = user.currency;
            }
        }
    } catch (e) {
        // Fallback gracefully if localStorage isn't available
    }

    let locale = 'en-IN';
    if (currency === 'USD') locale = 'en-US';
    if (currency === 'EURO') locale = 'en-DE'; // Using Germany for standard Euro formatting

    let actualCurrency = currency === 'EURO' ? 'EUR' : currency;

    return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: actualCurrency,
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    }).format(amount);
}

/**
 * Get the current currency symbol.
 */
export function getCurrencySymbol() {
    let currency = 'USD';
    try {
        const userStr = localStorage.getItem('user');
        if (userStr) {
            const user = JSON.parse(userStr);
            if (user.currency) {
                currency = user.currency;
            }
        }
    } catch (e) { }

    if (currency === 'INR') return '₹';
    if (currency === 'EURO') return '€';
    return '$';
}

/**
 * Format a date string (YYYY-MM-DD) into a readable format.
 */
export function formatDate(dateStr) {
    if (!dateStr) return '';
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
}

/**
 * Get the current month in YYYY-MM format.
 */
export function getCurrentMonth() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

/**
 * Get today's date in YYYY-MM-DD format.
 */
export function getToday() {
    const now = new Date();
    return now.toISOString().split('T')[0];
}
