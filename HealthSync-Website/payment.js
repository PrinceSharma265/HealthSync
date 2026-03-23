document.addEventListener('DOMContentLoaded', function() {
    const urlParams = new URLSearchParams(window.location.search);
    const appointmentId = urlParams.get('appointmentId');
    const doctorId = urlParams.get('doctorId');
    
    let selectedPaymentMethod = null;
    let paymentData = null;
    let verificationTimer = null;
    let timeRemaining = 15 * 60; // 15 minutes in seconds
    let currentPayment = null;
    
    // Load user data
    let userData = null;
    try {
        const userDataRaw = localStorage.getItem('userData');
        userData = userDataRaw ? JSON.parse(userDataRaw) : null;
    } catch (e) {
        console.error('Error loading user data:', e);
    }
    
    if (!userData) {
        alert('Please login to make a payment');
        window.location.href = 'login.html';
        return;
    }
    
    if (!appointmentId || !doctorId) {
        alert('Invalid payment information');
        window.location.href = 'patient.html';
        return;
    }
    
    // Initialize payment page
    loadPaymentData();
    setupEventListeners();
    
    async function loadPaymentData() {
        try {
            // Load appointment details
            const appointmentResponse = await fetch(`http://localhost:3001/api/appointments/${appointmentId}`);
            if (!appointmentResponse.ok) {
                throw new Error('Failed to load appointment details');
            }
            const appointment = await appointmentResponse.json();
            
            // Load doctor payment settings
            const paymentSettingsResponse = await fetch(`http://localhost:3001/api/doctor/${doctorId}/payment-settings`);
            if (!paymentSettingsResponse.ok) {
                throw new Error('Failed to load payment settings');
            }
            const paymentSettings = await paymentSettingsResponse.json();
            
            // Display appointment information
            displayAppointmentInfo(appointment);
            
            // Display payment amount
            const amount = paymentSettings.consultation_fee || 0;
            document.getElementById('paymentAmount').textContent = `₹${amount}`;
            
            // Store payment data
            paymentData = {
                appointmentId: parseInt(appointmentId),
                doctorId: parseInt(doctorId),
                amount: amount,
                qrCodeImage: paymentSettings.qr_code_image
            };
            
        } catch (error) {
            console.error('Error loading payment data:', error);
            showError('Failed to load payment information. Please try again.');
        }
    }
    
    function displayAppointmentInfo(appointment) {
        // Format appointment date and time
        const appointmentDate = new Date(appointment.date);
        const timeString = appointment.time;
        const dateTimeString = `${appointmentDate.toLocaleDateString()} at ${timeString}`;
        
        // Get patient name
        const patientName = `${userData.firstName} ${userData.lastName}`;
        
        // Display information
        document.getElementById('doctorName').textContent = appointment.doctor || 'Dr. Smith';
        document.getElementById('appointmentDateTime').textContent = dateTimeString;
        document.getElementById('appointmentType').textContent = appointment.appointment_type === 'online' ? 'Online' : 'In-Person';
        document.getElementById('patientName').textContent = patientName;
    }
    
    function setupEventListeners() {
        // Payment method selection
        const paymentOptions = document.querySelectorAll('.payment-option');
        paymentOptions.forEach(option => {
            option.addEventListener('click', function() {
                // Remove previous selection
                paymentOptions.forEach(opt => opt.classList.remove('selected'));
                
                // Add selection to clicked option
                this.classList.add('selected');
                selectedPaymentMethod = this.dataset.method;
                
                // Show proceed button
                document.getElementById('proceedPaymentBtn').style.display = 'flex';
                
                // Show relevant payment section
                if (selectedPaymentMethod === 'qr_code') {
                    document.getElementById('qrPaymentSection').classList.add('active');
                } else {
                    document.getElementById('qrPaymentSection').classList.remove('active');
                }
            });
        });
        
        // Proceed with payment
        document.getElementById('proceedPaymentBtn').addEventListener('click', function() {
            if (!selectedPaymentMethod) {
                alert('Please select a payment method');
                return;
            }
            
            if (selectedPaymentMethod === 'qr_code') {
                startQRPayment();
            } else if (selectedPaymentMethod === 'card') {
                startCardPayment();
            } else {
                startOtherPayment();
            }
        });
        
        // Verify payment
        document.getElementById('verifyPaymentBtn').addEventListener('click', function() {
            verifyPayment();
        });
        
        // Verification input
        document.getElementById('verificationInput').addEventListener('input', function() {
            this.value = this.value.replace(/[^0-9]/g, ''); // Only allow numbers
            if (this.value.length === 6) {
                verifyPayment();
            }
        });
    }
    
    async function startQRPayment() {
        try {
            // Create payment record
            const paymentResponse = await fetch('http://localhost:3001/api/payments/create', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    appointmentId: paymentData.appointmentId,
                    patientId: userData.userId,
                    doctorId: paymentData.doctorId,
                    amount: paymentData.amount,
                    paymentMethod: 'qr_code'
                })
            });
            
            if (!paymentResponse.ok) {
                throw new Error('Failed to create payment record');
            }
            
            const payment = await paymentResponse.json();
            currentPayment = payment;
            
            // Display generated QR code if available
            if (payment.qrCodeDataURL) {
                const qrImg = document.getElementById('qrCodeImage');
                const qrPlaceholder = document.getElementById('qrCodePlaceholder');
                qrImg.src = payment.qrCodeDataURL;
                qrImg.style.display = 'block';
                qrPlaceholder.style.display = 'none';
            }
            
            // Update verification section
            document.getElementById('verificationCode').textContent = payment.verificationCode;
            document.getElementById('verificationSection').classList.add('active');
            
            // Start timer
            startVerificationTimer();
            
            // Hide proceed button
            document.getElementById('proceedPaymentBtn').style.display = 'none';
            
        } catch (error) {
            console.error('Error starting QR payment:', error);
            showError('Failed to initialize payment. Please try again.');
        }
    }
    
    async function startCardPayment() {
        try {
            // Create payment record
            const paymentResponse = await fetch('http://localhost:3001/api/payments/create', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    appointmentId: paymentData.appointmentId,
                    patientId: userData.userId,
                    doctorId: paymentData.doctorId,
                    amount: paymentData.amount,
                    paymentMethod: 'card'
                })
            });
            
            if (!paymentResponse.ok) {
                throw new Error('Failed to create payment record');
            }
            
            const payment = await paymentResponse.json();
            currentPayment = payment;
            
            if (payment.razorpayOrder) {
                // Initialize Razorpay checkout
                const options = {
                    key: 'rzp_test_1234567890', // Replace with your Razorpay key
                    amount: payment.razorpayOrder.amount,
                    currency: payment.razorpayOrder.currency,
                    name: 'HealthSync',
                    description: 'Medical Consultation Payment',
                    order_id: payment.razorpayOrder.id,
                    handler: function (response) {
                        // Verify payment on server
                        verifyRazorpayPayment(response);
                    },
                    prefill: {
                        name: `${userData.firstName} ${userData.lastName}`,
                        email: userData.email,
                        contact: userData.phone || ''
                    },
                    theme: {
                        color: '#667eea'
                    },
                    modal: {
                        ondismiss: function() {
                            showError('Payment was cancelled');
                        }
                    }
                };
                
                const rzp = new Razorpay(options);
                rzp.open();
            } else {
                throw new Error('Failed to create payment order');
            }
            
        } catch (error) {
            console.error('Error starting card payment:', error);
            showError('Failed to process payment. Please try again.');
        }
    }
    
    async function verifyRazorpayPayment(response) {
        try {
            const verifyResponse = await fetch('http://localhost:3001/api/payments/razorpay/verify', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    razorpay_order_id: response.razorpay_order_id,
                    razorpay_payment_id: response.razorpay_payment_id,
                    razorpay_signature: response.razorpay_signature
                })
            });
            
            if (verifyResponse.ok) {
                const result = await verifyResponse.json();
                if (result.success) {
                    showSuccess();
                } else {
                    showError('Payment verification failed');
                }
            } else {
                showError('Payment verification failed');
            }
        } catch (error) {
            console.error('Error verifying Razorpay payment:', error);
            showError('Payment verification failed');
        }
    }
    
    async function startOtherPayment() {
        try {
            // Create payment record
            const paymentResponse = await fetch('http://localhost:3001/api/payments/create', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    appointmentId: paymentData.appointmentId,
                    patientId: userData.userId,
                    doctorId: paymentData.doctorId,
                    amount: paymentData.amount,
                    paymentMethod: selectedPaymentMethod
                })
            });
            
            if (!paymentResponse.ok) {
                throw new Error('Failed to create payment record');
            }
            
            const payment = await paymentResponse.json();
            currentPayment = payment;
            
            // For non-QR payments, we'll simulate immediate success
            // In a real implementation, you would integrate with payment gateways
            setTimeout(() => {
                showSuccess();
            }, 2000);
            
        } catch (error) {
            console.error('Error starting payment:', error);
            showError('Failed to process payment. Please try again.');
        }
    }
    
    async function verifyPayment() {
        const verificationCode = document.getElementById('verificationInput').value;
        
        if (verificationCode.length !== 6) {
            alert('Please enter a 6-digit verification code');
            return;
        }
        
        try {
            const response = await fetch('http://localhost:3001/api/payments/verify', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    appointmentId: paymentData.appointmentId,
                    verificationCode: verificationCode
                })
            });
            
            if (response.ok) {
                const result = await response.json();
                if (result.success) {
                    showSuccess();
                } else {
                    showError(result.message || 'Invalid verification code');
                }
            } else {
                const error = await response.json();
                showError(error.message || 'Verification failed');
            }
            
        } catch (error) {
            console.error('Error verifying payment:', error);
            showError('Verification failed. Please try again.');
        }
    }
    
    function generateVerificationCode() {
        return Math.floor(100000 + Math.random() * 900000).toString();
    }
    
    function startVerificationTimer() {
        timeRemaining = 15 * 60; // Reset to 15 minutes
        updateTimerDisplay();
        
        verificationTimer = setInterval(() => {
            timeRemaining--;
            updateTimerDisplay();
            
            if (timeRemaining <= 0) {
                clearInterval(verificationTimer);
                showError('Payment verification timed out. Please try again.');
            }
        }, 1000);
    }
    
    function updateTimerDisplay() {
        const minutes = Math.floor(timeRemaining / 60);
        const seconds = timeRemaining % 60;
        const timerElement = document.getElementById('timer');
        timerElement.textContent = `Time remaining: ${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        
        if (timeRemaining < 300) { // Less than 5 minutes
            timerElement.style.color = '#ef4444';
        } else {
            timerElement.style.color = '#64748b';
        }
    }
    
    function showSuccess() {
        // Clear timer
        if (verificationTimer) {
            clearInterval(verificationTimer);
        }
        
        // Hide other sections
        document.getElementById('qrPaymentSection').classList.remove('active');
        document.getElementById('verificationSection').classList.remove('active');
        document.getElementById('proceedPaymentBtn').style.display = 'none';
        
        // Show success message
        document.getElementById('successStatus').style.display = 'block';
    }
    
    function showError(message) {
        // Clear timer
        if (verificationTimer) {
            clearInterval(verificationTimer);
        }
        
        // Hide other sections
        document.getElementById('qrPaymentSection').classList.remove('active');
        document.getElementById('verificationSection').classList.remove('active');
        
        // Show error message
        document.getElementById('errorMessage').textContent = message;
        document.getElementById('errorStatus').style.display = 'block';
    }
    
    // Clean up timer on page unload
    window.addEventListener('beforeunload', function() {
        if (verificationTimer) {
            clearInterval(verificationTimer);
        }
    });
});
