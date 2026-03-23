document.addEventListener('DOMContentLoaded', function() {
    // Get email from URL parameter or localStorage
    const urlParams = new URLSearchParams(window.location.search);
    let email = urlParams.get('email') || localStorage.getItem('signupEmail');
    const profileType = localStorage.getItem('signupProfileType') || 'patient';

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
    let canResend = false;

    // Initialize timer
    startTimer();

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
                resendLink.classList.remove('disabled');
                showMessage('The verification code has expired. Please request a new one.', 'error');
            } else if (timeRemaining <= 60) {
                timerElement.classList.add('warning');
            }
        }, 1000);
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
            const response = await fetch('http://localhost:3001/api/signup/verify-otp', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    email: email,
                    otp: otp
                })
            });

            const data = await response.json();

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
            showMessage(error.message || 'Verification failed. Please try again.', 'error');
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

        if (!canResend && timeRemaining > 0) {
            showMessage('Please wait for the code to expire before requesting a new one.', 'info');
            return;
        }

        // Disable resend link
        resendLink.classList.add('disabled');
        resendLink.textContent = 'Sending...';

        try {
            const response = await fetch('http://localhost:3001/api/signup/resend-otp', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    email: email
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to resend OTP');
            }

            // Reset timer
            clearInterval(timerInterval);
            timeRemaining = 600;
            canResend = false;
            startTimer();

            // Clear OTP inputs
            clearOTP();

            // Show success message
            showMessage('New verification code sent to your email!', 'success');
            resendLink.textContent = "Didn't receive code? Resend";
            resendLink.classList.remove('disabled');

        } catch (error) {
            console.error('Resend OTP error:', error);
            showMessage(error.message || 'Failed to resend code. Please try again.', 'error');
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

