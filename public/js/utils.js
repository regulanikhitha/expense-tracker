const Utils = {
    formatCurrency: (amount) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    },

    formatDate: (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    },

    showToast: (message, type = 'success') => {
        const toast = document.createElement('div');
        toast.className = `glass-panel`;
        toast.style.position = 'fixed';
        toast.style.top = '20px';
        toast.style.right = '20px';
        toast.style.padding = '1rem 1.5rem';
        toast.style.zIndex = '1000';
        toast.style.borderLeft = `4px solid var(--${type}-color)`;
        toast.innerText = message;

        // Animation
        toast.animate([
            { transform: 'translateX(100%)', opacity: 0 },
            { transform: 'translateX(0)', opacity: 1 }
        ], { duration: 300, easing: 'ease-out' });

        document.body.appendChild(toast);

        setTimeout(() => {
            toast.animate([
                { opacity: 1 },
                { opacity: 0 }
            ], { duration: 300, fill: 'forwards' });
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    },

    fetchAPI: async (url, options = {}) => {
        try {
            const response = await fetch(url, options);
            if (response.status === 401) {
                // Redirect to login if unauthorized
                window.location.href = '/index.html';
                return null;
            }
            return response;
        } catch (error) {
            console.error('API Error:', error);
            Utils.showToast('Something went wrong', 'danger');
            throw error;
        }
    }
};
