// Modern Login Page JavaScript
document.addEventListener('DOMContentLoaded', function() {
    const profileOptions = document.querySelectorAll('.profile-option');
    const profileSelection = document.getElementById('profileSelection');
    const loginForm = document.getElementById('loginForm');
    const profileIconDisplay = document.getElementById('profileIconDisplay');
    const profileTypeDisplay = document.getElementById('profileTypeDisplay');
    const profileDescDisplay = document.getElementById('profileDescDisplay');
    const loginButton = document.querySelector('.login-btn');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const API_BASE_URL = window.API_BASE_URL || 'http://localhost:3001';
    let selectedProfileType = '';

    // Add loading state to button
    function setLoadingState(loading) {
        if (loading) {
            loginButton.classList.add('loading');
            loginButton.innerHTML = '<i class="fas fa-spinner"></i> Logging in...';
            loginButton.disabled = true;
        } else {
            loginButton.classList.remove('loading');
            loginButton.innerHTML = '<i class="fas fa-sign-in-alt"></i> Login';
            loginButton.disabled = false;
        }
    }

    // Add success animation
    function addSuccessAnimation() {
        loginForm.classList.add('success-animation');
        setTimeout(() => {
            loginForm.classList.remove('success-animation');
        }, 600);
    }

    // Enhanced input validation with visual feedback
    function validateInput(input) {
        const isValid = input.checkValidity();
        if (input.value.trim() !== '') {
            input.style.borderColor = isValid ? '#10b981' : '#ef4444';
            input.style.boxShadow = isValid ? '0 0 0 4px rgba(16, 185, 129, 0.1)' : '0 0 0 4px rgba(239, 68, 68, 0.1)';
        } else {
            input.style.borderColor = '#e2e8f0';
            input.style.boxShadow = 'none';
        }
    }

    // Add input event listeners for real-time validation
    emailInput.addEventListener('input', () => validateInput(emailInput));
    passwordInput.addEventListener('input', () => validateInput(passwordInput));

    // Enhanced profile type selection with animations
    profileOptions.forEach(option => {
        option.addEventListener('click', function() {
            // Add click animation
            this.style.transform = 'scale(0.95)';
            setTimeout(() => {
                this.style.transform = '';
            }, 150);

            // Remove selected class from all options
            profileOptions.forEach(opt => opt.classList.remove('selected'));
            
            // Add selected class to clicked option
            this.classList.add('selected');
            
            // Get selected profile type
            selectedProfileType = this.getAttribute('data-type');
            
            // Update profile display with animation
            const icon = this.querySelector('.profile-icon i');
            const title = this.querySelector('h4').textContent;
            const description = this.querySelector('p').textContent;
            
            // Animate icon change
            profileIconDisplay.style.transform = 'scale(0.8)';
            setTimeout(() => {
                profileIconDisplay.innerHTML = icon.outerHTML;
                profileTypeDisplay.textContent = title;
                profileDescDisplay.textContent = description;
                profileIconDisplay.style.transform = 'scale(1)';
            }, 150);
            
            // Show login form with animation
            setTimeout(() => {
                profileSelection.style.opacity = '0';
                profileSelection.style.transform = 'translateY(-20px)';
                setTimeout(() => {
                    profileSelection.style.display = 'none';
                    loginForm.classList.add('active');
                    loginForm.style.opacity = '0';
                    loginForm.style.transform = 'translateY(20px)';
                    setTimeout(() => {
                        loginForm.style.opacity = '1';
                        loginForm.style.transform = 'translateY(0)';
                    }, 50);
                }, 300);
            }, 200);
        });
    });

    // Enhanced form submission with better UX
    loginForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const email = emailInput.value.trim();
        const password = passwordInput.value;
        const rememberMe = document.getElementById('rememberMe').checked;
        
        if (!email || !password) {
            // Shake animation for empty fields
            loginForm.style.animation = 'shake 0.5s ease-in-out';
            setTimeout(() => {
                loginForm.style.animation = '';
            }, 500);
            return;
        }

        // Validate profile type selection
        if (!selectedProfileType) {
            showErrorMessage('Please select your profile type first');
            return;
        }

        setLoadingState(true);
        
        try {
            const response = await fetch(`${API_BASE_URL}/api/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    email: email,
                    password: password,
                    profileType: selectedProfileType
                })
            });

            const data = await response.json();

            if (response.ok) {
                // Validate that the user's role matches the selected profile type
                if (data.role !== selectedProfileType) {
                    setLoadingState(false);
                    showErrorMessage(`This account is registered as a ${data.role}, but you selected ${selectedProfileType}. Please select the correct profile type.`);
                    return;
                }

                // Success animation
                addSuccessAnimation();
                
                // Store complete user data including profile picture
                localStorage.setItem('userData', JSON.stringify({
                    userId: data.id || data.userId,
                    id: data.id,
                    email: data.email,
                    firstName: data.firstName,
                    lastName: data.lastName,
                    phone: data.phone,
                    gender: data.gender,
                    age: data.age,
                    dateOfBirth: data.dateOfBirth,
                    profilePicture: data.profilePicture,
                    profileType: data.role || data.profileType
                }));
                localStorage.setItem('rememberMe', rememberMe);
                
                // Redirect with animation
                setTimeout(() => {
                    if (data.role === 'patient') {
                        window.location.href = 'patient.html';
                    } else if (data.role === 'doctor') {
                        window.location.href = 'doctor.html';
                    } else if (data.role === 'admin') {
                        window.location.href = 'admin-contact.html';
                    } else {
                        window.location.href = 'index.html';
                    }
                }, 800);
            } else {
                setLoadingState(false);
                
                // Error animation
                loginForm.style.animation = 'shake 0.5s ease-in-out';
                setTimeout(() => {
                    loginForm.style.animation = '';
                }, 500);
                
                // Show error message
                showErrorMessage(data.message || 'Login failed. Please try again.');
            }
        } catch (error) {
            setLoadingState(false);
            console.error('Login error:', error);
            showErrorMessage('Network error. Please check your connection.');
        }
    });

    // Show error message function
    function showErrorMessage(message) {
        // Remove existing error message
        const existingError = document.querySelector('.error-message');
        if (existingError) {
            existingError.remove();
        }

        // Create error message element
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.innerHTML = `<i class="fas fa-exclamation-triangle"></i> ${message}`;
        
        // Insert error message
        loginForm.insertBefore(errorDiv, loginForm.firstChild);
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (errorDiv.parentNode) {
                errorDiv.style.animation = 'fadeOut 0.3s ease-out';
                setTimeout(() => {
                    errorDiv.remove();
                }, 300);
            }
        }, 5000);
    }

    // Add shake animation CSS
    const style = document.createElement('style');
    style.textContent = `
        @keyframes shake {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-5px); }
            75% { transform: translateX(5px); }
        }
        
        @keyframes fadeOut {
            from {
                opacity: 1;
                transform: translateY(0);
            }
            to {
                opacity: 0;
                transform: translateY(-10px);
            }
        }
    `;
    document.head.appendChild(style);

    // Add floating labels effect
    const formGroups = document.querySelectorAll('.form-group');
    formGroups.forEach(group => {
        const input = group.querySelector('input');
        const label = group.querySelector('label');
        
        input.addEventListener('focus', () => {
            label.style.color = '#3b82f6';
            label.style.transform = 'translateY(-2px)';
        });
        
        input.addEventListener('blur', () => {
            if (!input.value) {
                label.style.color = '#374151';
                label.style.transform = 'translateY(0)';
            }
        });
    });

    // Add page load animation
    window.addEventListener('load', function() {
        document.body.style.opacity = '0';
        document.body.style.transform = 'translateY(20px)';
        setTimeout(() => {
            document.body.style.transition = 'all 0.6s ease-out';
            document.body.style.opacity = '1';
            document.body.style.transform = 'translateY(0)';
        }, 100);
    });

    // Load saved email if remember me was checked
    const savedEmail = localStorage.getItem('userEmail');
    const rememberMe = localStorage.getItem('rememberMe');
    
    if (savedEmail && rememberMe === 'true') {
        document.getElementById('email').value = savedEmail;
        document.getElementById('rememberMe').checked = true;
    }
});
