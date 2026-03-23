// Forgot Password Page JavaScript
document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('forgotPasswordForm');
    const emailInput = document.getElementById('email');
    const submitBtn = document.getElementById('submitBtn');
    const errorMessage = document.getElementById('errorMessage');
    const errorText = document.getElementById('errorText');
    const successMessage = document.getElementById('successMessage');
    const successText = document.getElementById('successText');

    // Hide messages
    function hideMessages() {
        errorMessage.classList.remove('show');
        successMessage.classList.remove('show');
    }

    // Show error message
    function showError(message) {
        errorText.textContent = message;
        errorMessage.classList.add('show');
        successMessage.classList.remove('show');
    }

    // Show success message
    function showSuccess(message) {
        successText.textContent = message;
        successMessage.classList.add('show');
        errorMessage.classList.remove('show');
    }

    // Set loading state
    function setLoadingState(loading) {
        if (loading) {
            submitBtn.classList.add('loading');
            submitBtn.innerHTML = '<i class="fas fa-spinner"></i> Sending...';
            submitBtn.disabled = true;
        } else {
            submitBtn.classList.remove('loading');
            submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Send Verification Code';
            submitBtn.disabled = false;
        }
    }

    // Form submission
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        hideMessages();

        const email = emailInput.value.trim();

        if (!email) {
            showError('Please enter your email address');
            return;
        }

        // Basic email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            showError('Please enter a valid email address');
            return;
        }

        setLoadingState(true);

        try {
            const response = await fetch('http://localhost:3001/api/forgot-password/request-otp', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email }),
            });

            // Check if response is JSON
            const contentType = response.headers.get('content-type');
            if (!contentType || !contentType.includes('application/json')) {
                const text = await response.text();
                console.error('Server returned non-JSON response:', text);
                showError('Server error. Please make sure the server is running and try again.');
                setLoadingState(false);
                return;
            }

            const data = await response.json();

            if (response.ok) {
                showSuccess(data.message || 'Verification code sent! Please check your email.');
                
                // Store email in sessionStorage for next page
                sessionStorage.setItem('passwordResetEmail', email);
                
                // Redirect to reset password page after 2 seconds
                setTimeout(() => {
                    window.location.href = 'reset-password.html';
                }, 2000);
            } else {
                showError(data.message || 'Failed to send verification code. Please try again.');
                setLoadingState(false);
            }
        } catch (error) {
            console.error('Error:', error);
            if (error.message.includes('JSON')) {
                showError('Server error. Please make sure the server is running on port 3001.');
            } else {
                showError('Network error. Please check your connection and try again.');
            }
            setLoadingState(false);
        }
    });

    // Real-time email validation
    emailInput.addEventListener('input', function() {
        if (errorMessage.classList.contains('show')) {
            hideMessages();
        }
    });
});

