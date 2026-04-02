// Marketplace Page Handler for marketplace.html
document.addEventListener('DOMContentLoaded', () => {
    // Check if user is logged in
    if (!TokenManager.isAuthenticated()) {
        // UI.showError('Please login to access marketplace');
        // Optionally redirect to login
        // window.location.href = 'auth.html';
    }
    
    const userRole = TokenManager.getUserRole();
    
    // Show farmer listing section if user is a farmer
    const farmerSection = document.getElementById('farmerListingSection');
    if (farmerSection && userRole === 'farmer') {
        farmerSection.style.display = 'block';
    }
    
    // Load all products
    loadProducts();
    
    // Handle product listing form submission (for farmers)
    const listingForm = document.querySelector('#farmerListingSection form');
    if (listingForm) {
        listingForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            // Get form values
            const formData = new FormData(listingForm);
            const productData = {
                name: formData.get('crop_name') || document.querySelector('[data-i18n-placeholder="enter_crop"]').value,
                category: 'Vegetables', // Default category
                basePrice: parseFloat(document.querySelector('[placeholder="₹"]').value),
                quantity: parseFloat(document.querySelector('[placeholder="e.g. 500 Quintals"]').value.split(' ')[0]),
                unit: 'qtl',
                harvestDate: document.querySelector('[type="date"]').value + 'T00:00:00Z',
                isOrganic: document.querySelector('select[required]').value === 'Organic',
                grade: 'A'
            };
            
            const submitBtn = listingForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            
            try {
                UI.showLoading(submitBtn);
                
                // Call backend API
                const response = await FarmChainAPI.products.create(productData);
                
                if (response.success) {
                    // Show success message
                    const successDiv = document.getElementById('blockchainSuccess');
                    if (successDiv) {
                        successDiv.style.display = 'flex';
                        successDiv.innerHTML = `
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                                <polyline points="22 4 12 14.01 9 11.01"></polyline>
                            </svg>
                            <span>✅ Stored on Blockchain - Batch ID: ${response.data.product.batchId}</span>
                        `;
                    }
                    
                    UI.showSuccess(`Product registered successfully!\nBatch ID: ${response.data.product.batchId}`);
                    
                    // Reset form
                    listingForm.reset();
                    
                    // Reload products
                    setTimeout(() => loadProducts(), 1500);
                } else {
                    UI.showError(response.message || 'Failed to create listing');
                }
            } catch (error) {
                UI.showError(error.message || 'Failed to create listing. Please try again.');
            } finally {
                UI.hideLoading(submitBtn, originalText);
            }
        });
    }
});

// Load and display all products
async function loadProducts() {
    try {
        const response = await FarmChainAPI.products.getAll();
        
        if (response.success && response.data.products) {
            displayProducts(response.data.products);
        }
    } catch (error) {
        console.error('Failed to load products:', error);
    }
}

// Display products in the UI
function displayProducts(products) {
    const productsContainer = document.querySelector('.fairness-grid');
    if (!productsContainer) return;
    
    // Clear existing products (keep the template cards)
    // Only update if there are actual products from backend
    if (products.length === 0) return;
    
    // Clear container
    productsContainer.innerHTML = '';
    
    // Display each product
    products.forEach(product => {
        const productCard = createProductCard(product);
        productsContainer.appendChild(productCard);
    });
}

// Create a product card element
function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'fairness-card';
    card.style.display = 'flex';
    card.style.flexDirection = 'column';
    card.style.gap = '0.5rem';
    
    card.innerHTML = `
        <h4 style="color: var(--text); display: flex; align-items: center; justify-content: space-between;">
            <span>${product.batchId}</span>
            <span class="badge ${product.isOrganic ? 'badge-success' : 'badge-neutral'}">${product.isOrganic ? 'Organic' : 'Non-Organic'}</span>
        </h4>
        <div class="status-item" style="padding: 0; background: transparent;">
            <span>Crop Name</span>
            <strong>${product.name}</strong>
        </div>
        <div class="status-item" style="padding: 0; background: transparent;">
            <span>Farmer</span>
            <strong>${product.farmerName}</strong>
        </div>
        <div class="status-item" style="padding: 0; background: transparent;">
            <span>Quantity</span>
            <strong>${product.quantity} ${product.unit}</strong>
        </div>
        <div class="status-item" style="padding: 0; background: transparent;">
            <span>Price</span>
            <strong>₹ ${product.price} / ${product.unit}</strong>
        </div>
        <div class="status-item" style="padding: 0; background: transparent; margin-bottom: 0.5rem;">
            <span>Location</span>
            <strong>${product.village}</strong>
        </div>
        <button class="button btn-primary" style="width: 100%;" onclick="viewProduct('${product.batchId}')">View Details</button>
        <div style="margin-top: 0.5rem; color: var(--success); font-size: 0.75rem; display: flex; align-items: center; gap: 0.3rem;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
            Verified on Blockchain
        </div>
    `;
    
    return card;
}

// View product details
function viewProduct(batchId) {
    // Store batch ID and redirect to traceability page
    sessionStorage.setItem('currentBatchId', batchId);
    window.location.href = `traceability.html?batchId=${batchId}`;
}
