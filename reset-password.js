// Reset Password Page JavaScript
document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('resetPasswordForm');
    const otpInputs = document.querySelectorAll('.otp-input');
    const newPasswordInput = document.getElementById('newPassword');
    const confirmPasswordInput = document.getElementById('confirmPassword');
    const toggleNewPassword = document.getElementById('toggleNewPassword');
    const toggleConfirmPassword = document.getElementById('toggleConfirmPassword');
    const submitBtn = document.getElementById('submitBtn');
    const errorMessage = document.getElementById('errorMessage');
    const errorText = document.getElementById('errorText');
    const successMessage = document.getElementById('successMessage');
    const successText = document.getElementById('successText');
    const emailDisplay = document.getElementById('emailText');
    const resendLink = document.getElementById('resendLink');

    // Get email from sessionStorage
    const email = sessionStorage.getItem('passwordResetEmail');
    if (!email) {
        // Redirect to forgot password if no email
        window.location.href = 'forgot-password.html';
        return;
    }

    // Display email
    emailDisplay.textContent = email;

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
            submitBtn.innerHTML = '<i class="fas fa-spinner"></i> Resetting Password...';
            submitBtn.disabled = true;
        } else {
            submitBtn.classList.remove('loading');
            submitBtn.innerHTML = '<i class="fas fa-key"></i> Reset Password';
            submitBtn.disabled = false;
        }
    }

    // OTP Input handling
    otpInputs.forEach((input, index) => {
        input.addEventListener('input', function(e) {
            const value = e.target.value.replace(/[^0-9]/g, '');
            e.target.value = value;

            // Remove error class
            e.target.classList.remove('error');

            // Move to next input if value entered
            if (value && index < otpInputs.length - 1) {
                otpInputs[index + 1].focus();
            }
        });

        input.addEventListener('keydown', function(e) {
            // Handle backspace
            if (e.key === 'Backspace' && !e.target.value && index > 0) {
                otpInputs[index - 1].focus();
            }
        });

        input.addEventListener('paste', function(e) {
            e.preventDefault();
            const pastedData = e.clipboardData.getData('text').replace(/[^0-9]/g, '').slice(0, 6);
            if (pastedData.length === 6) {
                pastedData.split('').forEach((char, i) => {
                    if (otpInputs[i]) {
                        otpInputs[i].value = char;
                    }
                });
                otpInputs[5].focus();
            }
        });
    });

    // Password toggle
    toggleNewPassword.addEventListener('click', function() {
        const type = newPasswordInput.getAttribute('type') === 'password' ? 'text' : 'password';
        newPasswordInput.setAttribute('type', type);
        this.querySelector('i').classList.toggle('fa-eye');
        this.querySelector('i').classList.toggle('fa-eye-slash');
    });

    toggleConfirmPassword.addEventListener('click', function() {
        const type = confirmPasswordInput.getAttribute('type') === 'password' ? 'text' : 'password';
        confirmPasswordInput.setAttribute('type', type);
        this.querySelector('i').classList.toggle('fa-eye');
        this.querySelector('i').classList.toggle('fa-eye-slash');
    });

    // Resend OTP
    let resendCooldown = 0;
    resendLink.addEventListener('click', async function(e) {
        e.preventDefault();
        
        if (resendCooldown > 0) {
            return;
        }

        resendLink.classList.add('disabled');
        resendLink.textContent = 'Sending...';

        try {
            const response = await fetch('http://localhost:3001/api/forgot-password/resend-otp', {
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
                resendLink.classList.remove('disabled');
                resendLink.textContent = 'Resend Code';
                return;
            }

            const data = await response.json();

            if (response.ok) {
                showSuccess('A new verification code has been sent to your email.');
                // Clear OTP inputs
                otpInputs.forEach(input => {
                    input.value = '';
                    input.classList.remove('error');
                });
                otpInputs[0].focus();
                
                // Set cooldown
                resendCooldown = 120; // 2 minutes
                const interval = setInterval(() => {
                    resendCooldown--;
                    if (resendCooldown > 0) {
                        resendLink.textContent = `Resend Code (${resendCooldown}s)`;
                    } else {
                        resendLink.textContent = 'Resend Code';
                        resendLink.classList.remove('disabled');
                        clearInterval(interval);
                    }
                }, 1000);
            } else {
                showError(data.message || 'Failed to resend code. Please try again.');
                resendLink.classList.remove('disabled');
                resendLink.textContent = 'Resend Code';
            }
        } catch (error) {
            console.error('Error:', error);
            showError('Network error. Please check your connection and try again.');
            resendLink.classList.remove('disabled');
            resendLink.textContent = 'Resend Code';
        }
    });

    // Form submission
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        hideMessages();

        // Get OTP
        const otp = Array.from(otpInputs).map(input => input.value).join('');

        // Validate OTP
        if (otp.length !== 6) {
            showError('Please enter the complete 6-digit verification code.');
            otpInputs.forEach(input => {
                if (!input.value) {
                    input.classList.add('error');
                }
            });
            return;
        }

        // Validate password
        const newPassword = newPasswordInput.value.trim();
        const confirmPassword = confirmPasswordInput.value.trim();

        if (newPassword.length < 6) {
            showError('Password must be at least 6 characters long.');
            newPasswordInput.focus();
            return;
        }

        if (newPassword !== confirmPassword) {
            showError('Passwords do not match. Please try again.');
            confirmPasswordInput.focus();
            return;
        }

        setLoadingState(true);

        try {
            // First verify OTP
            const verifyResponse = await fetch('http://localhost:3001/api/forgot-password/verify-otp', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, otp }),
            });

            // Check if response is JSON
            const verifyContentType = verifyResponse.headers.get('content-type');
            if (!verifyContentType || !verifyContentType.includes('application/json')) {
                const text = await verifyResponse.text();
                console.error('Server returned non-JSON response:', text);
                showError('Server error. Please make sure the server is running and try again.');
                setLoadingState(false);
                return;
            }

            const verifyData = await verifyResponse.json();

            if (!verifyResponse.ok) {
                showError(verifyData.message || 'Invalid verification code. Please try again.');
                otpInputs.forEach(input => input.classList.add('error'));
                setLoadingState(false);
                return;
            }

            // OTP verified, now reset password
            const resetResponse = await fetch('http://localhost:3001/api/forgot-password/reset', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, otp, newPassword }),
            });

            // Check if response is JSON
            const resetContentType = resetResponse.headers.get('content-type');
            if (!resetContentType || !resetContentType.includes('application/json')) {
                const text = await resetResponse.text();
                console.error('Server returned non-JSON response:', text);
                showError('Server error. Please make sure the server is running and try again.');
                setLoadingState(false);
                return;
            }

            const resetData = await resetResponse.json();

            if (resetResponse.ok) {
                showSuccess('Password reset successfully! Redirecting to login...');
                
                // Clear sessionStorage
                sessionStorage.removeItem('passwordResetEmail');
                
                // Redirect to login after 2 seconds
                setTimeout(() => {
                    window.location.href = 'login.html';
                }, 2000);
            } else {
                showError(resetData.message || 'Failed to reset password. Please try again.');
                setLoadingState(false);
            }
        } catch (error) {
            console.error('Error:', error);
            showError('Network error. Please check your connection and try again.');
            setLoadingState(false);
        }
    });

    // Focus first OTP input on load
    otpInputs[0].focus();
});

