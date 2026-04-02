// Authentication Page Handler for auth.html
document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const tabs = document.querySelectorAll('.auth-tab');
    
    // Tab switching
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            const targetTab = tab.getAttribute('data-tab');
            
            if (targetTab === 'login') {
                loginForm.classList.add('active');
                registerForm.classList.remove('active');
            } else {
                loginForm.classList.remove('active');
                registerForm.classList.add('active');
            }
        });
    });
    
    // Login Form Submission
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const phoneOrEmail = document.getElementById('loginId').value;
            const password = document.getElementById('loginPassword').value;
            
            const submitBtn = loginForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            
            try {
                UI.showLoading(submitBtn);
                
                // Call backend API
                const response = await FarmChainAPI.auth.login(phoneOrEmail, password);
                
                if (response.success) {
                    // Store token
                    TokenManager.setToken(response.data.token);
                    
                    UI.showSuccess('Login successful!');
                    
                    // Redirect to dashboard
                    setTimeout(() => {
                        window.location.href = 'index.html';
                    }, 1000);
                } else {
                    UI.showError(response.message || 'Login failed');
                }
            } catch (error) {
                UI.showError(error.message || 'Login failed. Please check your credentials.');
            } finally {
                UI.hideLoading(submitBtn, originalText);
            }
        });
    }
    
    // Register Form Submission
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const role = document.getElementById('regRole').value;
            const name = document.getElementById('regName').value;
            const phone = document.getElementById('regPhone').value;
            const village = document.getElementById('regLocation')?.value || '';
            const password = document.getElementById('regPassword').value;
            
            const submitBtn = registerForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            
            try {
                UI.showLoading(submitBtn);
                
                let response;
                
                if (role === 'Farmer') {
                    response = await FarmChainAPI.auth.registerFarmer({
                        name,
                        phone,
                        village,
                        password
                    });
                } else {
                    response = await FarmChainAPI.auth.registerConsumer({
                        name,
                        phone,
                        email: `${phone}@farmchain.com`, // Auto-generate email
                        password
                    });
                }
                
                if (response.success) {
                    // Store token
                    TokenManager.setToken(response.data.token);
                    
                    UI.showSuccess(`Registration successful! Welcome ${name}`);
                    
                    // Redirect to dashboard
                    setTimeout(() => {
                        window.location.href = 'index.html';
                    }, 1000);
                } else {
                    UI.showError(response.message || 'Registration failed');
                }
            } catch (error) {
                UI.showError(error.message || 'Registration failed. Please try again.');
            } finally {
                UI.hideLoading(submitBtn, originalText);
            }
        });
    }
    
    // Phone number validation
    const phoneInput = document.getElementById('regPhone');
    if (phoneInput) {
        phoneInput.addEventListener('input', (e) => {
            // Only allow numbers
            e.target.value = e.target.value.replace(/\D/g, '');
            
            // Limit to 10 digits
            if (e.target.value.length > 10) {
                e.target.value = e.target.value.slice(0, 10);
            }
        });
    }
});
