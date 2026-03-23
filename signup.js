// Signup Page JavaScript
document.addEventListener('DOMContentLoaded', function() {
    const profileOptions = document.querySelectorAll('.profile-option');
    const profileSelection = document.getElementById('profileSelection');
    const signupForm = document.getElementById('signupForm');
    const profileIconDisplay = document.getElementById('profileIconDisplay');
    const profileTypeDisplay = document.getElementById('profileTypeDisplay');
    const profileDescDisplay = document.getElementById('profileDescDisplay');
    const selectedProfile = document.getElementById('selectedProfile');
    let selectedProfileType = '';

    // Profile type selection
    profileOptions.forEach(option => {
        option.addEventListener('click', function() {
            // Remove selected class from all options
            profileOptions.forEach(opt => opt.classList.remove('selected'));
            
            // Add selected class to clicked option
            this.classList.add('selected');
            
            selectedProfileType = this.dataset.type;
            
            // Update profile display
            updateProfileDisplay(selectedProfileType);
            
            // Show signup form
            profileSelection.style.display = 'none';
            signupForm.classList.add('active');
        });
    });

    // Update profile display based on selection
    function updateProfileDisplay(type) {
        if (type === 'patient') {
            profileIconDisplay.innerHTML = '<i class="fas fa-user"></i>';
            profileTypeDisplay.textContent = 'Patient';
            profileDescDisplay.textContent = 'Access your health records and appointments';
        } else if (type === 'doctor') {
            profileIconDisplay.innerHTML = '<i class="fas fa-user-md"></i>';
            profileTypeDisplay.textContent = 'Doctor';
            profileDescDisplay.textContent = 'Manage patients and medical records';
        }
    }

    // Back to profile selection
    function backToProfileSelection() {
        profileSelection.style.display = 'block';
        signupForm.classList.remove('active');
        selectedProfileType = '';
        profileOptions.forEach(opt => opt.classList.remove('selected'));
    }

    // Add back button functionality
    selectedProfile.addEventListener('click', function() {
        backToProfileSelection();
    });

    // Password fields removed - OTP-based signup

    // Form validation and submission
    signupForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const formData = new FormData(this);
        const userData = {
            profileType: selectedProfileType,
            firstName: formData.get('firstName'),
            lastName: formData.get('lastName'),
            email: formData.get('email'),
            phone: formData.get('phone'),
            password: formData.get('password')
        };

        // Validate required fields
        if (!userData.firstName || !userData.lastName || !userData.email || !userData.phone) {
            showError('Please fill in all required fields');
            return;
        }

        // Validate terms agreement
        if (!document.getElementById('agreeTerms').checked) {
            showError('Please agree to the Terms & Conditions');
            return;
        }

        // Request OTP via backend
        const signupBtn = signupForm.querySelector('.signup-btn');
        const originalText = signupBtn.innerHTML;
        signupBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending Verification Code...';
        signupBtn.classList.add('loading');
        signupBtn.disabled = true;

        try {
            const resp = await fetch('http://localhost:3001/api/signup/request-otp', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: userData.email,
                    firstName: userData.firstName,
                    lastName: userData.lastName,
                    phone: userData.phone,
                    profileType: userData.profileType,
                    ...(userData.gender && { gender: userData.gender }),
                    ...(userData.age && { age: userData.age })
                })
            });
            
            if (!resp.ok) {
                const errorData = await resp.json();
                throw new Error(errorData.message || 'Failed to send verification code');
            }
            
            const data = await resp.json();
            console.log('OTP sent successfully:', data);
            
            // Show success message
            signupBtn.innerHTML = '<i class="fas fa-check"></i> Code Sent!';
            signupBtn.classList.add('success-animation');
            
            // Store email in localStorage for OTP verification page
            localStorage.setItem('signupEmail', userData.email);
            localStorage.setItem('signupProfileType', userData.profileType);
            
            // Redirect to OTP verification page after short delay
            setTimeout(() => {
                window.location.href = `verify-otp.html?email=${encodeURIComponent(userData.email)}`;
            }, 1000);
            
        } catch (err) {
            console.error('OTP request failed:', err.message);
            showError('Failed to send verification code: ' + err.message);
            signupBtn.innerHTML = originalText;
            signupBtn.classList.remove('loading');
            signupBtn.disabled = false;
        }
    });

    // Show error message
    function showError(message) {
        // Remove existing error messages
        const existingError = document.querySelector('.error-message');
        if (existingError) {
            existingError.remove();
        }

        // Create new error message
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.innerHTML = `<i class="fas fa-exclamation-triangle"></i> ${message}`;
        
        // Insert error message before the form
        signupForm.insertBefore(errorDiv, signupForm.firstChild);
        
        // Auto-remove error after 5 seconds
        setTimeout(() => {
            if (errorDiv.parentNode) {
                errorDiv.remove();
            }
        }, 5000);
    }

    // Add input validation feedback
    const inputs = document.querySelectorAll('input[required]');
    inputs.forEach(input => {
        input.addEventListener('blur', function() {
            if (this.value.trim() === '') {
                this.style.borderColor = '#ef4444';
            } else {
                this.style.borderColor = '#10b981';
            }
        });

        input.addEventListener('input', function() {
            if (this.value.trim() !== '') {
                this.style.borderColor = '#10b981';
            }
        });
    });

    // Add page load animation
    setTimeout(() => {
        document.body.style.opacity = '1';
    }, 100);
});
