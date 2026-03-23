document.addEventListener('DOMContentLoaded', function() {
    const urlParams = new URLSearchParams(window.location.search);
    let appointmentId = urlParams.get('appointmentId');
    const doctorId = urlParams.get('doctorId');
    const date = urlParams.get('date');
    const time = urlParams.get('time');
    const appointmentType = urlParams.get('appointmentType');
    
    let selectedPaymentMethod = null;
    let paymentData = null;
    let verificationTimer = null;
    let timeRemaining = 15 * 60; // 15 minutes in seconds
    let currentPayment = null;
    let paymentSettings = null; // Store payment settings globally
    let pendingAppointmentData = null; // Store appointment data if creating new appointment
    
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
    
    if (!doctorId) {
        alert('Invalid payment information');
        window.location.href = 'patient.html';
        return;
    }
    
    // Check if we need to create appointment first (no appointmentId means new appointment)
    if (!appointmentId) {
        // Check sessionStorage for pending appointment data
        const pendingAppointment = sessionStorage.getItem('pendingAppointment');
        if (pendingAppointment) {
            try {
                pendingAppointmentData = JSON.parse(pendingAppointment);
                console.log('Found pending appointment data:', pendingAppointmentData);
            } catch (e) {
                console.error('Error parsing pending appointment:', e);
                alert('Invalid appointment data. Please try booking again.');
                window.location.href = 'patient.html';
                return;
            }
        } else if (date && time) {
            // Create appointment data from URL params
            pendingAppointmentData = {
                patientId: userData.userId,
                doctorId: parseInt(doctorId),
                date: date,
                time: time,
                reason: null,
                appointmentType: appointmentType || 'in_person',
                consultationFee: null // Will be fetched from payment settings
            };
        } else {
            alert('Invalid payment information. Please try booking again.');
            window.location.href = 'patient.html';
            return;
        }
    }
    
    // Initialize payment page - hide error status initially
    const errorStatus = document.getElementById('errorStatus');
    const successStatus = document.getElementById('successStatus');
    if (errorStatus) errorStatus.style.display = 'none';
    if (successStatus) successStatus.style.display = 'none';
    
    loadPaymentData().catch(error => {
        console.error('Failed to initialize payment page:', error);
        showError('Failed to load payment information: ' + (error.message || 'Unknown error'));
    });
    setupEventListeners();
    
    async function loadPaymentData() {
        try {
            let appointment = null;
            
            // If appointment doesn't exist yet, we'll create it when payment is initiated
            if (appointmentId) {
                // Load existing appointment details
                const appointmentResponse = await fetch(`http://localhost:3001/api/appointments/${appointmentId}`);
                if (!appointmentResponse.ok) {
                    throw new Error('Failed to load appointment details');
                }
                appointment = await appointmentResponse.json();
            } else {
                // Create appointment object from pending data for display
                appointment = {
                    date: pendingAppointmentData.date,
                    time: pendingAppointmentData.time,
                    appointment_type: pendingAppointmentData.appointmentType || 'in_person',
                    reason: pendingAppointmentData.reason || null
                };
            }
            
            // Load doctor payment settings
            const paymentSettingsResponse = await fetch(`http://localhost:3001/api/doctor/${doctorId}/payment-settings`);
            if (!paymentSettingsResponse.ok) {
                throw new Error('Failed to load payment settings');
            }
            paymentSettings = await paymentSettingsResponse.json();
            
            // Update pending appointment with consultation fee if needed
            if (pendingAppointmentData && !pendingAppointmentData.consultationFee) {
                pendingAppointmentData.consultationFee = paymentSettings.consultation_fee || 0;
            }
            
            // Display appointment information
            displayAppointmentInfo(appointment);
            
            // Display payment amount
            const amount = paymentSettings.consultation_fee || 0;
            document.getElementById('paymentAmount').textContent = `₹${amount}`;
            
            // Display QR code if available
            if (paymentSettings.qr_code_image) {
                const qrImg = document.getElementById('qrCodeImage');
                const qrPlaceholder = document.getElementById('qrCodePlaceholder');
                qrImg.src = `http://localhost:3001${paymentSettings.qr_code_image}`;
                qrImg.style.display = 'block';
                qrPlaceholder.style.display = 'none';
            }
            
            // Show/hide cash option based on appointment type
            const cashOption = document.querySelector('.payment-option[data-method="cash"]');
            if (cashOption) {
                if (appointment.appointment_type === 'in_person') {
                    cashOption.style.display = 'block';
                } else {
                    cashOption.style.display = 'none';
                }
            }
            
            // Store payment data
            paymentData = {
                appointmentId: appointmentId ? parseInt(appointmentId) : null, // Will be set when appointment is created
                doctorId: parseInt(doctorId),
                amount: amount,
                qrCodeImage: paymentSettings.qr_code_image,
                appointmentType: appointment.appointment_type
            };
            
        } catch (error) {
            console.error('Error loading payment data:', error);
            console.error('Error details:', error.message, error.stack);
            showError('Failed to load payment information: ' + error.message);
        }
    }
    
    function displayAppointmentInfo(appointment) {
        console.log('Displaying appointment info:', appointment);
        
        if (!appointment) {
            console.error('No appointment data provided');
            return;
        }
        
        // Format appointment date and time
        let appointmentDate;
        try {
            if (appointment.date) {
                appointmentDate = new Date(appointment.date);
            } else {
                throw new Error('No date in appointment');
            }
        } catch (e) {
            console.error('Error parsing date:', e);
            appointmentDate = new Date();
        }
        
        const timeString = appointment.time || '00:00:00';
        const dateTimeString = `${appointmentDate.toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        })} at ${timeString.substring(0, 5)}`;
        
        // Get doctor name - try multiple sources
        const doctorName = appointment.doctor_name || appointment.doctor || 'Unknown Doctor';
        
        // Get patient name
        const patientName = `${userData.firstName || ''} ${userData.lastName || ''}`.trim() || 'Patient';
        
        // Update display elements safely
        const doctorNameEl = document.getElementById('doctorName');
        const appointmentDateTimeEl = document.getElementById('appointmentDateTime');
        const appointmentTypeEl = document.getElementById('appointmentType');
        const patientNameEl = document.getElementById('patientName');
        
        if (doctorNameEl) {
            doctorNameEl.textContent = doctorName;
        } else {
            console.error('doctorName element not found');
        }
        
        if (appointmentDateTimeEl) {
            appointmentDateTimeEl.textContent = dateTimeString;
        } else {
            console.error('appointmentDateTime element not found');
        }
        
        if (appointmentTypeEl) {
            appointmentTypeEl.textContent = appointment.appointment_type === 'in_person' ? 'In-Person' : 'Online';
        } else {
            console.error('appointmentType element not found');
        }
        
        if (patientNameEl) {
            patientNameEl.textContent = patientName;
        }
        
        console.log('Appointment info displayed:', {
            doctorName,
            dateTimeString,
            appointmentType: appointment.appointment_type,
            patientName
        });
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
            } else if (selectedPaymentMethod === 'cash') {
                startCashPayment();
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
            // If appointment doesn't exist yet, create it first
            if (!paymentData.appointmentId && pendingAppointmentData) {
                console.log('Creating appointment before payment...');
                const appointmentResponse = await fetch('http://localhost:3001/api/appointments/book', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(pendingAppointmentData)
                });
                
                if (!appointmentResponse.ok) {
                    const errorData = await appointmentResponse.json();
                    throw new Error(errorData.message || 'Failed to create appointment');
                }
                
                const appointmentResult = await appointmentResponse.json();
                paymentData.appointmentId = appointmentResult.id;
                appointmentId = appointmentResult.id;
                console.log('Appointment created:', appointmentResult.id);
                
                // Clear pending appointment from sessionStorage
                sessionStorage.removeItem('pendingAppointment');
            }
            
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
            
            // Ensure QR code is displayed (it should already be loaded from payment settings)
            // If not visible, reload it from payment settings
            const qrImg = document.getElementById('qrCodeImage');
            const qrPlaceholder = document.getElementById('qrCodePlaceholder');
            if (qrImg && !qrImg.src && paymentSettings && paymentSettings.qr_code_image) {
                qrImg.src = `http://localhost:3001${paymentSettings.qr_code_image}`;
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
            // If appointment doesn't exist yet, create it first
            if (!paymentData.appointmentId && pendingAppointmentData) {
                console.log('Creating appointment before payment...');
                const appointmentResponse = await fetch('http://localhost:3001/api/appointments/book', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(pendingAppointmentData)
                });
                
                if (!appointmentResponse.ok) {
                    const errorData = await appointmentResponse.json();
                    throw new Error(errorData.message || 'Failed to create appointment');
                }
                
                const appointmentResult = await appointmentResponse.json();
                paymentData.appointmentId = appointmentResult.id;
                appointmentId = appointmentResult.id;
                console.log('Appointment created:', appointmentResult.id);
                
                // Clear pending appointment from sessionStorage
                sessionStorage.removeItem('pendingAppointment');
            }
            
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
    
    async function startCashPayment() {
        try {
            // If appointment doesn't exist yet, create it first
            if (!paymentData.appointmentId && pendingAppointmentData) {
                console.log('Creating appointment before payment...');
                const appointmentResponse = await fetch('http://localhost:3001/api/appointments/book', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(pendingAppointmentData)
                });
                
                if (!appointmentResponse.ok) {
                    const errorData = await appointmentResponse.json();
                    throw new Error(errorData.message || 'Failed to create appointment');
                }
                
                const appointmentResult = await appointmentResponse.json();
                paymentData.appointmentId = appointmentResult.id;
                appointmentId = appointmentResult.id;
                console.log('Appointment created:', appointmentResult.id);
                
                // Clear pending appointment from sessionStorage
                sessionStorage.removeItem('pendingAppointment');
            }
            
            // Create payment record with cash method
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
                    paymentMethod: 'cash'
                })
            });
            
            if (!paymentResponse.ok) {
                const errorData = await paymentResponse.json();
                throw new Error(errorData.message || 'Failed to create payment record');
            }
            
            const payment = await paymentResponse.json();
            currentPayment = payment;
            
            console.log('Cash payment created:', payment);
            
            // For cash payments, show success immediately (payment will be collected at clinic)
            showSuccess();
            
            // Redirect to patient dashboard after 2 seconds
            setTimeout(() => {
                window.location.href = 'patient.html';
            }, 2000);
            
        } catch (error) {
            console.error('Error starting cash payment:', error);
            showError('Failed to process payment. Please try again.');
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
        const successStatus = document.getElementById('successStatus');
        successStatus.style.display = 'block';
        
        // Update success message for cash payments
        if (selectedPaymentMethod === 'cash' && currentPayment && currentPayment.paymentStatus === 'unpaid') {
            const successMessage = successStatus.querySelector('p');
            if (successMessage) {
                successMessage.textContent = 'Appointment booked successfully! Payment will be collected at the clinic when you arrive.';
            }
        }
    }
    
    function showError(message) {
        console.error('Showing error:', message);
        // Clear timer
        if (verificationTimer) {
            clearInterval(verificationTimer);
        }
        
        // Hide other sections
        const qrSection = document.getElementById('qrPaymentSection');
        const verifySection = document.getElementById('verificationSection');
        const successStatus = document.getElementById('successStatus');
        const proceedBtn = document.getElementById('proceedPaymentBtn');
        
        if (qrSection) qrSection.classList.remove('active');
        if (verifySection) verifySection.classList.remove('active');
        if (successStatus) successStatus.style.display = 'none';
        if (proceedBtn) proceedBtn.style.display = 'none';
        
        // Show error message
        const errorMessageEl = document.getElementById('errorMessage');
        const errorStatus = document.getElementById('errorStatus');
        
        if (errorMessageEl) errorMessageEl.textContent = message || 'An error occurred';
        if (errorStatus) errorStatus.style.display = 'block';
    }
    
    // Clean up timer on page unload
    window.addEventListener('beforeunload', function() {
        if (verificationTimer) {
            clearInterval(verificationTimer);
        }
    });
});
