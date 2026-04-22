document.addEventListener('DOMContentLoaded', function() {
    // Get email from URL parameter or localStorage
    const urlParams = new URLSearchParams(window.location.search);
    let email = urlParams.get('email') || localStorage.getItem('signupEmail');
    const profileType = localStorage.getItem('signupProfileType') || 'patient';
    const signupData = JSON.parse(localStorage.getItem('signupData') || '{}');
    const API_BASE_URL = window.API_BASE_URL || 'http://localhost:3001';

    // If no email found, redirect to signup
    if (!email) {
        alert('No email found. Please start the signup process again.');
        window.location.href = 'signup.html';
        return;
    }

    // Display email
    document.getElementById('emailText').textContent = email;

    // OTP input elements
    const otpInputs = [
        document.getElementById('otp1'),
        document.getElementById('otp2'),
        document.getElementById('otp3'),
        document.getElementById('otp4'),
        document.getElementById('otp5'),
        document.getElementById('otp6')
    ];

    const verifyBtn = document.getElementById('verifyBtn');
    const resendLink = document.getElementById('resendLink');
    const timerElement = document.getElementById('timer');
    const messageContainer = document.getElementById('messageContainer');
    const otpForm = document.getElementById('otpForm');

    let timerInterval = null;
    let timeRemaining = 600; // 10 minutes in seconds
    let resendCooldown = 60; // 60-second cooldown after OTP send
    let resendCooldownInterval = null;
    let canResend = false;

    // Initialize timer and resend cooldown
    startTimer();
    startResendCooldown();

    // Focus first input on load
    otpInputs[0].focus();

    // OTP input event listeners
    otpInputs.forEach((input, index) => {
        input.addEventListener('input', function(e) {
            // Only allow numbers
            this.value = this.value.replace(/[^0-9]/g, '');
            
            if (this.value.length === 1) {
                this.classList.add('filled');
                
                // Move to next input
                if (index < otpInputs.length - 1) {
                    otpInputs[index + 1].focus();
                } else {
                    // Last input filled - auto submit
                    verifyOTP();
                }
            } else {
                this.classList.remove('filled');
            }

            // Update verify button state
            updateVerifyButton();
        });

        input.addEventListener('keydown', function(e) {
            // Handle backspace
            if (e.key === 'Backspace' && this.value === '' && index > 0) {
                otpInputs[index - 1].focus();
                otpInputs[index - 1].value = '';
                otpInputs[index - 1].classList.remove('filled');
                updateVerifyButton();
            }

            // Handle paste
            if (e.key === 'v' && (e.ctrlKey || e.metaKey)) {
                e.preventDefault();
                navigator.clipboard.readText().then(text => {
                    pasteOTP(text);
                }).catch(() => {
                    // Fallback for browsers that don't support clipboard API
                });
            }
        });

        input.addEventListener('paste', function(e) {
            e.preventDefault();
            const pastedData = e.clipboardData.getData('text');
            pasteOTP(pastedData);
        });
    });

    // Paste OTP handler
    function pasteOTP(text) {
        const digits = text.replace(/[^0-9]/g, '').slice(0, 6);
        digits.split('').forEach((digit, index) => {
            if (index < otpInputs.length) {
                otpInputs[index].value = digit;
                otpInputs[index].classList.add('filled');
            }
        });
        
        // Focus last filled input or verify button
        if (digits.length === 6) {
            verifyOTP();
        } else if (digits.length > 0) {
            otpInputs[Math.min(digits.length, otpInputs.length - 1)].focus();
        }
        
        updateVerifyButton();
    }

    // Update verify button state
    function updateVerifyButton() {
        const otp = getOTP();
        verifyBtn.disabled = otp.length !== 6;
    }

    // Get OTP from inputs
    function getOTP() {
        return otpInputs.map(input => input.value).join('');
    }

    // Clear OTP inputs
    function clearOTP() {
        otpInputs.forEach(input => {
            input.value = '';
            input.classList.remove('filled', 'error');
        });
        otpInputs[0].focus();
        updateVerifyButton();
    }

    // Show error on OTP inputs
    function showOTPError() {
        otpInputs.forEach(input => {
            input.classList.add('error');
        });
        setTimeout(() => {
            otpInputs.forEach(input => {
                input.classList.remove('error');
            });
            clearOTP();
        }, 1000);
    }

    // Timer functions
    function startTimer() {
        updateTimerDisplay();
        timerInterval = setInterval(() => {
            timeRemaining--;
            updateTimerDisplay();

            if (timeRemaining <= 0) {
                clearInterval(timerInterval);
                timerElement.textContent = 'Code expired';
                timerElement.classList.add('expired');
                canResend = true;
                updateResendLinkState();
                showMessage('The verification code has expired. Please request a new one.', 'error');
            } else if (timeRemaining <= 60) {
                timerElement.classList.add('warning');
            }
        }, 1000);
    }

    function startResendCooldown() {
        updateResendLinkState();
        if (resendCooldownInterval) {
            clearInterval(resendCooldownInterval);
        }

        resendCooldownInterval = setInterval(() => {
            resendCooldown--;
            updateResendLinkState();

            if (resendCooldown <= 0) {
                clearInterval(resendCooldownInterval);
                updateResendLinkState();
            }
        }, 1000);
    }

    function updateResendLinkState() {
        if (timeRemaining <= 0) {
            resendLink.classList.remove('disabled');
            resendLink.textContent = "Didn't receive code? Resend";
            canResend = true;
        } else if (resendCooldown > 0) {
            resendLink.classList.add('disabled');
            resendLink.textContent = `Resend available in ${resendCooldown}s`;
            canResend = false;
        } else {
            resendLink.classList.remove('disabled');
            resendLink.textContent = "Didn't receive code? Resend";
            canResend = true;
        }
    }

    function updateTimerDisplay() {
        const minutes = Math.floor(timeRemaining / 60);
        const seconds = timeRemaining % 60;
        timerElement.textContent = `Code expires in: ${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }

    // Show message
    function showMessage(message, type = 'info') {
        messageContainer.innerHTML = `
            <div class="message ${type}-message">
                <i class="fas fa-${type === 'error' ? 'exclamation-triangle' : type === 'success' ? 'check-circle' : 'info-circle'}"></i>
                <span>${message}</span>
            </div>
        `;

        // Auto-remove after 5 seconds (except for errors)
        if (type !== 'error') {
            setTimeout(() => {
                messageContainer.innerHTML = '';
            }, 5000);
        }
    }

    // Verify OTP
    async function verifyOTP() {
        const otp = getOTP();

        if (otp.length !== 6) {
            showMessage('Please enter the complete 6-digit code', 'error');
            return;
        }

        // Disable inputs and button
        otpInputs.forEach(input => input.disabled = true);
        verifyBtn.disabled = true;
        verifyBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Verifying...';
        verifyBtn.classList.add('loading');

        // Clear any previous messages
        messageContainer.innerHTML = '';

        try {
            const response = await fetch(`${API_BASE_URL}/api/signup/verify-otp`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    email: email,
                    otp: otp,
                    firstName: signupData.firstName,
                    lastName: signupData.lastName,
                    phone: signupData.phone,
                    profileType: profileType
                })
            });

            const responseText = await response.text();
            let data;
            try {
                data = JSON.parse(responseText);
            } catch (parseError) {
                console.error('OTP verify response parse error:', parseError, responseText);
                throw new Error('Unexpected server response. Please try again.');
            }

            if (!response.ok) {
                throw new Error(data.message || 'Verification failed');
            }

            // Success
            clearInterval(timerInterval);
            showMessage('Account created successfully! Redirecting...', 'success');
            verifyBtn.innerHTML = '<i class="fas fa-check"></i> Verified!';

            // Store complete user data from server response
            const userData = {
                userId: data.id,
                email: data.email,
                firstName: data.firstName,
                lastName: data.lastName,
                phone: data.phone,
                gender: data.gender,
                age: data.age,
                profileType: data.profileType
            };

            console.log('Saving user data to localStorage:', userData);
            localStorage.setItem('userData', JSON.stringify(userData));
            localStorage.removeItem('signupEmail');
            localStorage.removeItem('signupProfileType');

            // Redirect to appropriate dashboard
            setTimeout(() => {
                if (profileType === 'patient') {
                    window.location.href = 'patient.html';
                } else {
                    window.location.href = 'doctor.html';
                }
            }, 1500);

        } catch (error) {
            console.error('OTP verification error:', error);
            const friendlyMessage = error.message === 'Failed to fetch'
                ? 'Server not reachable. Please check that the backend is running.'
                : error.message || 'Verification failed. Please try again.';
            showMessage(friendlyMessage, 'error');
            showOTPError();
            
            // Re-enable inputs
            otpInputs.forEach(input => input.disabled = false);
            verifyBtn.disabled = false;
            verifyBtn.innerHTML = '<i class="fas fa-check-circle"></i> Verify & Create Account';
            verifyBtn.classList.remove('loading');
            updateVerifyButton();
        }
    }

    // Form submission
    otpForm.addEventListener('submit', function(e) {
        e.preventDefault();
        verifyOTP();
    });

    // Resend OTP
    resendLink.addEventListener('click', async function(e) {
        e.preventDefault();

        if (!canResend) {
            const message = resendCooldown > 0
                ? `Please wait ${resendCooldown}s before requesting another code.`
                : 'Please wait a moment before requesting a new code.';
            showMessage(message, 'info');
            return;
        }

        if (resendLink.classList.contains('disabled')) {
            return;
        }

        // Disable resend link and show loading state
        resendLink.classList.add('disabled');
        resendLink.textContent = 'Sending...';

        try {
            const response = await fetch(`${API_BASE_URL}/api/signup/resend-otp`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email })
            });

            const responseText = await response.text();
            let data;
            try {
                data = JSON.parse(responseText);
            } catch (parseError) {
                console.error('Resend OTP response parse error:', parseError, responseText);
                throw new Error('Unexpected server response while resending OTP.');
            }

            if (!response.ok) {
                throw new Error(data.message || 'Failed to resend OTP');
            }

            // Reset timer and start resend cooldown
            clearInterval(timerInterval);
            clearInterval(resendCooldownInterval);
            timeRemaining = 600;
            resendCooldown = 60;
            canResend = false;
            startTimer();
            startResendCooldown();
            clearOTP();
            showMessage('New verification code sent to your email!', 'success');

        } catch (error) {
            console.error('Resend OTP error:', error);
            const friendlyMessage = error.message === 'Failed to fetch'
                ? 'Server not reachable. Please check that the backend is running.'
                : error.message || 'Failed to resend code. Please try again.';
            showMessage(friendlyMessage, 'error');
            resendLink.textContent = "Didn't receive code? Resend";
            resendLink.classList.remove('disabled');
        }
    });

    // Cleanup on page unload
    window.addEventListener('beforeunload', function() {
        if (timerInterval) {
            clearInterval(timerInterval);
        }
    });
});

