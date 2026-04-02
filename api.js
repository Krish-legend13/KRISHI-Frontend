// FarmChain Backend API Integration
// Base URL for the backend API
const API_BASE_URL = 'http://localhost:5001/api';

// Token management
const TokenManager = {
    setToken: (token) => {
        localStorage.setItem('farmchain_token', token);
    },
    
    getToken: () => {
        return localStorage.getItem('farmchain_token');
    },
    
    removeToken: () => {
        localStorage.removeItem('farmchain_token');
    },
    
    getUserRole: () => {
        const token = TokenManager.getToken();
        if (!token) return null;
        
        try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            return payload.role;
        } catch (e) {
            return null;
        }
    },
    
    isAuthenticated: () => {
        return !!TokenManager.getToken();
    }
};

// API Helper Functions
const API = {
    // Helper for making authenticated requests
    async request(endpoint, options = {}) {
        const token = TokenManager.getToken();
        
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers
        };
        
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
        
        const config = {
            ...options,
            headers
        };
        
        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.message || data.error || 'Request failed');
            }
            
            return data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    },
    
    // Authentication endpoints
    auth: {
        registerFarmer: async (data) => {
            return API.request('/auth/register/farmer', {
                method: 'POST',
                body: JSON.stringify({
                    name: data.name,
                    phone: data.phone,
                    village: data.village,
                    password: data.password
                })
            });
        },
        
        registerConsumer: async (data) => {
            return API.request('/auth/register/consumer', {
                method: 'POST',
                body: JSON.stringify({
                    name: data.name,
                    phone: data.phone,
                    email: data.email || `${data.phone}@farmchain.com`,
                    password: data.password
                })
            });
        },
        
        login: async (phone, password) => {
            return API.request('/auth/login', {
                method: 'POST',
                body: JSON.stringify({ phone, password })
            });
        }
    },
    
    // Product endpoints
    products: {
        create: async (productData) => {
            return API.request('/products', {
                method: 'POST',
                body: JSON.stringify({
                    name: productData.name,
                    category: productData.category,
                    basePrice: parseFloat(productData.basePrice),
                    quantity: parseFloat(productData.quantity),
                    unit: productData.unit,
                    harvestDate: productData.harvestDate,
                    isOrganic: productData.isOrganic,
                    grade: productData.grade || 'A'
                })
            });
        },
        
        getAll: async () => {
            return API.request('/products', { method: 'GET' });
        },
        
        getByBatchId: async (batchId) => {
            return API.request(`/products/${batchId}`, { method: 'GET' });
        },
        
        verify: async (batchId) => {
            return API.request(`/products/verify/${batchId}`, { method: 'GET' });
        }
    },
    
    // Dashboard endpoints
    dashboard: {
        getFarmerStats: async () => {
            return API.request('/dashboard/farmer', { method: 'GET' });
        },
        
        getConsumerStats: async () => {
            return API.request('/dashboard/consumer', { method: 'GET' });
        },
        
        getPlatformStats: async () => {
            return API.request('/dashboard/stats', { method: 'GET' });
        },
        
        getMarketPrices: async () => {
            return API.request('/dashboard/market-prices', { method: 'GET' });
        }
    }
};

// UI Helper Functions
const UI = {
    showLoading: (element) => {
        if (element) {
            element.disabled = true;
            element.innerHTML = '<span>Loading...</span>';
        }
    },
    
    hideLoading: (element, originalText) => {
        if (element) {
            element.disabled = false;
            element.innerHTML = originalText;
        }
    },
    
    showError: (message) => {
        alert(`Error: ${message}`);
        // You can replace this with a better toast/notification system
    },
    
    showSuccess: (message) => {
        alert(`Success: ${message}`);
        // You can replace this with a better toast/notification system
    },
    
    displayQRCode: (qrCodeData, elementId) => {
        const element = document.getElementById(elementId);
        if (element && qrCodeData) {
            element.innerHTML = `<img src="${qrCodeData}" alt="QR Code" style="max-width: 200px;">`;
        }
    }
};

// Initialize auth state on page load
document.addEventListener('DOMContentLoaded', () => {
    // Check if user is authenticated
    const isAuth = TokenManager.isAuthenticated();
    const userRole = TokenManager.getUserRole();
    
    // Update UI based on auth status
    const authSection = document.getElementById('authSection');
    if (authSection && isAuth) {
        authSection.innerHTML = `
            <div style="display: flex; align-items: center; gap: 1rem;">
                <span style="color: var(--text); font-weight: 500;">${userRole}</span>
                <button class="button btn-outline" onclick="logout()">Logout</button>
            </div>
        `;
    }
    
    // Show/hide farmer-specific sections
    if (userRole === 'farmer') {
        const farmerSection = document.getElementById('farmerListingSection');
        if (farmerSection) {
            farmerSection.style.display = 'block';
        }
    }
});

// Logout function
function logout() {
    TokenManager.removeToken();
    window.location.href = 'auth.html';
}

// Export for use in other scripts
window.FarmChainAPI = API;
window.TokenManager = TokenManager;
window.UI = UI;
