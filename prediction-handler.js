/**
 * FarmChain AI Prediction Handler
 * Handles crop price prediction requests using ML model
 */

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    initializePredictionPage();
});

async function initializePredictionPage() {
    // Check if AI service is available
    await checkAIServiceHealth();
    
    // Load supported crops and states
    await loadSupportedData();
    
    // Setup form handler
    const predictionForm = document.getElementById('prediction-form');
    if (predictionForm) {
        predictionForm.addEventListener('submit', handlePredictionSubmit);
    }
    
    // Setup date to today
    const dateInput = document.getElementById('prediction-date');
    if (dateInput) {
        dateInput.valueAsDate = new Date();
    }
}

/**
 * Check if AI service is running
 */
async function checkAIServiceHealth() {
    try {
        const response = await fetch(`${API.baseURL}/ai/health`, {
            headers: {
                'Authorization': `Bearer ${TokenManager.getToken()}`
            }
        });
        
        if (response.ok) {
            const health = await response.json();
            console.log('✓ AI Service is healthy:', health);
            showAIStatus('online', health);
        } else {
            showAIStatus('offline');
        }
    } catch (error) {
        console.error('AI Service health check failed:', error);
        showAIStatus('offline');
    }
}

/**
 * Load supported crops and states from AI model
 */
async function loadSupportedData() {
    try {
        // Load crops
        const cropsResponse = await fetch(`${API.baseURL}/ai/crops`, {
            headers: {
                'Authorization': `Bearer ${TokenManager.getToken()}`
            }
        });
        
        if (cropsResponse.ok) {
            const cropsData = await cropsResponse.json();
            populateCropDropdown(cropsData.crops);
        }
        
        // Load states
        const statesResponse = await fetch(`${API.baseURL}/ai/states`, {
            headers: {
                'Authorization': `Bearer ${TokenManager.getToken()}`
            }
        });
        
        if (statesResponse.ok) {
            const statesData = await statesResponse.json();
            populateStateDropdown(statesData.states);
        }
    } catch (error) {
        console.error('Failed to load supported data:', error);
    }
}

/**
 * Handle prediction form submission
 */
async function handlePredictionSubmit(event) {
    event.preventDefault();
    
    const submitButton = event.target.querySelector('button[type="submit"]');
    const originalText = submitButton.textContent;
    
    try {
        // Disable button and show loading
        submitButton.disabled = true;
        submitButton.innerHTML = '<span class="spinner"></span> Predicting...';
        
        // Get form data
        const formData = new FormData(event.target);
        const predictionDate = new Date(formData.get('date'));
        
        const requestData = {
            state: formData.get('state'),
            district: formData.get('district'),
            market: formData.get('market'),
            crop: formData.get('crop'),
            year: predictionDate.getFullYear(),
            month: predictionDate.getMonth() + 1,
            day: predictionDate.getDate(),
            prev_price: parseFloat(formData.get('prev_price')),
            price_change: parseFloat(formData.get('price_change'))
        };
        
        // Call prediction API
        const response = await fetch(`${API.baseURL}/ai/predict-price`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${TokenManager.getToken()}`
            },
            body: JSON.stringify(requestData)
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.detail?.message || error.error || 'Prediction failed');
        }
        
        const result = await response.json();
        
        // Display prediction result
        displayPredictionResult(result, requestData);
        
        // Show success message
        UI.showSuccess(`Predicted price for ${requestData.crop}: ₹${result.predicted_price}`);
        
    } catch (error) {
        console.error('Prediction error:', error);
        UI.showError(error.message || 'Failed to get price prediction');
    } finally {
        // Re-enable button
        submitButton.disabled = false;
        submitButton.textContent = originalText;
    }
}

/**
 * Display prediction result
 */
function displayPredictionResult(result, requestData) {
    const resultContainer = document.getElementById('prediction-result');
    if (!resultContainer) return;
    
    const confidenceColor = {
        'high': 'green',
        'medium': 'orange',
        'low': 'red'
    }[result.confidence] || 'gray';
    
    const priceChange = result.predicted_price - requestData.prev_price;
    const priceChangePercent = ((priceChange / requestData.prev_price) * 100).toFixed(2);
    const priceChangeIcon = priceChange > 0 ? '📈' : priceChange < 0 ? '📉' : '➡️';
    
    resultContainer.innerHTML = `
        <div class="prediction-card">
            <div class="prediction-header">
                <h3>🤖 AI Price Prediction</h3>
                <span class="confidence-badge" style="background-color: ${confidenceColor}">
                    ${result.confidence.toUpperCase()} CONFIDENCE
                </span>
            </div>
            
            <div class="prediction-main">
                <div class="predicted-price">
                    <div class="label">Predicted Price</div>
                    <div class="value">₹${result.predicted_price.toFixed(2)}</div>
                </div>
                
                <div class="price-comparison">
                    <div class="prev-price">
                        <span class="label">Previous:</span>
                        <span class="value">₹${requestData.prev_price.toFixed(2)}</span>
                    </div>
                    <div class="price-change ${priceChange >= 0 ? 'positive' : 'negative'}">
                        ${priceChangeIcon}
                        <span class="value">
                            ${priceChange >= 0 ? '+' : ''}₹${priceChange.toFixed(2)}
                            (${priceChangePercent >= 0 ? '+' : ''}${priceChangePercent}%)
                        </span>
                    </div>
                </div>
            </div>
            
            <div class="prediction-details">
                <h4>Prediction Details</h4>
                <ul>
                    <li><strong>Crop:</strong> ${requestData.crop}</li>
                    <li><strong>Location:</strong> ${requestData.market}, ${requestData.district}, ${requestData.state}</li>
                    <li><strong>Date:</strong> ${requestData.year}-${String(requestData.month).padStart(2, '0')}-${String(requestData.day).padStart(2, '0')}</li>
                    <li><strong>Model Version:</strong> ${result.metadata?.model_version || '1.0.0'}</li>
                    <li><strong>Timestamp:</strong> ${new Date(result.metadata?.timestamp).toLocaleString()}</li>
                </ul>
            </div>
            
            <div class="prediction-actions">
                <button onclick="savePrediction(${JSON.stringify(result).replace(/"/g, '&quot;')}, ${JSON.stringify(requestData).replace(/"/g, '&quot;')})" 
                        class="btn btn-primary">
                    💾 Save to Blockchain
                </button>
                <button onclick="sharePrediction()" class="btn btn-secondary">
                    📤 Share
                </button>
            </div>
        </div>
    `;
    
    resultContainer.style.display = 'block';
    resultContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

/**
 * Show AI service status
 */
function showAIStatus(status, health = null) {
    const statusElement = document.getElementById('ai-service-status');
    if (!statusElement) return;
    
    if (status === 'online') {
        statusElement.innerHTML = `
            <div class="ai-status online">
                ✓ AI Service Online
                ${health ? `<small>(${health.categories?.crops || 0} crops, ${health.categories?.states || 0} states supported)</small>` : ''}
            </div>
        `;
    } else {
        statusElement.innerHTML = `
            <div class="ai-status offline">
                ⚠️ AI Service Offline - Please start the AI service
            </div>
        `;
    }
}

/**
 * Populate crop dropdown
 */
function populateCropDropdown(crops) {
    const cropSelect = document.getElementById('crop-select');
    if (!cropSelect) return;
    
    cropSelect.innerHTML = '<option value="">Select Crop</option>';
    crops.forEach(crop => {
        const option = document.createElement('option');
        option.value = crop;
        option.textContent = crop;
        cropSelect.appendChild(option);
    });
}

/**
 * Populate state dropdown
 */
function populateStateDropdown(states) {
    const stateSelect = document.getElementById('state-select');
    if (!stateSelect) return;
    
    stateSelect.innerHTML = '<option value="">Select State</option>';
    states.forEach(state => {
        const option = document.createElement('option');
        option.value = state;
        option.textContent = state;
        stateSelect.appendChild(option);
    });
}

/**
 * Save prediction to blockchain
 */
async function savePrediction(result, requestData) {
    try {
        // TODO: Implement blockchain storage
        console.log('Saving prediction to blockchain:', result, requestData);
        
        UI.showSuccess('Prediction saved to blockchain (feature coming soon)');
    } catch (error) {
        console.error('Failed to save prediction:', error);
        UI.showError('Failed to save prediction to blockchain');
    }
}

/**
 * Share prediction
 */
function sharePrediction() {
    if (navigator.share) {
        navigator.share({
            title: 'FarmChain Price Prediction',
            text: 'Check out this crop price prediction from FarmChain AI',
            url: window.location.href
        });
    } else {
        UI.showInfo('Sharing not supported on this device');
    }
}

/**
 * Test AI prediction with sample data
 */
async function testPrediction() {
    try {
        const response = await fetch(`${API.baseURL}/ai/test`, {
            headers: {
                'Authorization': `Bearer ${TokenManager.getToken()}`
            }
        });
        
        if (response.ok) {
            const testResult = await response.json();
            console.log('Test prediction result:', testResult);
            
            // Display test result
            displayPredictionResult(
                testResult.test_result,
                testResult.test_request
            );
            
            UI.showSuccess('Test prediction completed successfully');
        }
    } catch (error) {
        console.error('Test prediction failed:', error);
        UI.showError('Test prediction failed');
    }
}
