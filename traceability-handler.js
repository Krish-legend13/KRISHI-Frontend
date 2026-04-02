// Traceability Page Handler for traceability.html
document.addEventListener('DOMContentLoaded', () => {
    // Check if batch ID is passed via URL
    const urlParams = new URLSearchParams(window.location.search);
    const batchIdFromURL = urlParams.get('batchId');
    
    if (batchIdFromURL) {
        // Auto-fill and verify
        const batchInput = document.querySelector('[data-i18n-placeholder="batch_placeholder"]');
        if (batchInput) {
            batchInput.value = batchIdFromURL;
            verifyBatch(batchIdFromURL);
        }
    }
    
    // Handle Enter Scan button
    const enterScanBtn = document.querySelector('[data-i18n="enter_scan"]');
    if (enterScanBtn) {
        enterScanBtn.addEventListener('click', () => {
            const batchInput = document.querySelector('[data-i18n-placeholder="batch_placeholder"]');
            const batchId = batchInput?.value.trim();
            
            if (batchId) {
                verifyBatch(batchId);
            } else {
                UI.showError('Please enter a batch ID');
            }
        });
    }
    
    // Handle QR Scan button
    const qrScanBtn = document.querySelector('[data-i18n="qr_scan"]');
    if (qrScanBtn) {
        qrScanBtn.addEventListener('click', () => {
            UI.showError('QR Scanner feature coming soon!');
            // You can integrate a QR scanner library here
            // Example: html5-qrcode library
        });
    }
});

// Verify batch on blockchain
async function verifyBatch(batchId) {
    try {
        // Show loading state
        const outputCard = document.querySelector('.right-panel .card');
        if (outputCard) {
            outputCard.style.opacity = '0.5';
        }
        
        // Call backend verification API
        const response = await FarmChainAPI.products.verify(batchId);
        
        if (response.success && response.data.product) {
            displayProductDetails(response.data.product, response.data.blockchain);
            displayBlockchainInfo(response.data.blockchain);
            UI.showSuccess('Product verified successfully from blockchain!');
        } else {
            UI.showError('Product not found or verification failed');
        }
        
        // Restore opacity
        if (outputCard) {
            outputCard.style.opacity = '1';
        }
    } catch (error) {
        UI.showError(error.message || 'Failed to verify product');
        
        const outputCard = document.querySelector('.right-panel .card');
        if (outputCard) {
            outputCard.style.opacity = '1';
        }
    }
}

// Display product details
function displayProductDetails(product, blockchain) {
    // Update farmer name
    const farmerNameEl = document.querySelector('.detail-item:nth-child(1) .detail-value span');
    if (farmerNameEl) {
        farmerNameEl.textContent = product.farmerName || 'N/A';
    }
    
    // Update location
    const locationEl = document.querySelector('.detail-item:nth-child(2) .detail-value');
    if (locationEl) {
        const locationText = locationEl.querySelector('svg + span') || locationEl;
        if (locationText.tagName === 'SPAN') {
            locationText.textContent = product.village || 'N/A';
        } else {
            const svgEl = locationEl.querySelector('svg');
            locationEl.innerHTML = '';
            if (svgEl) locationEl.appendChild(svgEl);
            const span = document.createElement('span');
            span.textContent = product.village || 'N/A';
            locationEl.appendChild(span);
        }
    }
    
    // Update harvest date
    const harvestDateEl = document.querySelector('.detail-item:nth-child(3) .detail-value');
    if (harvestDateEl) {
        const dateText = harvestDateEl.querySelector('svg + span') || harvestDateEl;
        const formattedDate = product.createdAt ? new Date(product.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : 'N/A';
        if (dateText.tagName === 'SPAN') {
            dateText.textContent = formattedDate;
        } else {
            const svgEl = harvestDateEl.querySelector('svg');
            harvestDateEl.innerHTML = '';
            if (svgEl) harvestDateEl.appendChild(svgEl);
            const span = document.createElement('span');
            span.textContent = formattedDate;
            harvestDateEl.appendChild(span);
        }
    }
    
    // Update pesticide usage (organic status)
    const pesticideEl = document.querySelector('.detail-item:nth-child(4) .detail-value span');
    if (pesticideEl) {
        pesticideEl.textContent = product.isOrganic ? 'Organic' : 'Non-Organic';
    }
    
    // Update title/header with product name
    const headerTitle = document.querySelector('.trace-header h1');
    if (headerTitle) {
        headerTitle.textContent = `${product.name} - Batch ${product.batchId}`;
    }
}

// Display blockchain verification info
function displayBlockchainInfo(blockchain) {
    const blockchainPanel = document.querySelector('.blockchain-panel');
    if (!blockchainPanel) return;
    
    // Update blockchain info
    const infoDiv = blockchainPanel.querySelector('.blockchain-info');
    if (infoDiv && blockchain) {
        infoDiv.innerHTML = `
            <p><strong>Transaction Hash:</strong> ${blockchain.blockHash ? blockchain.blockHash.substring(0, 20) + '...' : 'N/A'}</p>
            <p><strong>Block Number:</strong> ${blockchain.blockNumber || 'N/A'}</p>
            <p><strong>Timestamp:</strong> ${blockchain.timestamp ? new Date(blockchain.timestamp).toLocaleString() : 'N/A'}</p>
            <p style="color:var(--success); margin-top:0.5rem; font-weight:600;">
                ${blockchain.verified ? '✅ Verified - Secure & Tamper-proof Record' : '⚠️ Verification Pending'}
            </p>
        `;
    }
    
    // Make sure blockchain panel is visible
    blockchainPanel.style.display = 'block';
}

// Make verifyBatch available globally
window.verifyBatch = verifyBatch;
