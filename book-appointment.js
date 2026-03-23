document.addEventListener('DOMContentLoaded', function() {
    const urlParams = new URLSearchParams(window.location.search);
    const doctorId = urlParams.get('doctorId');
    const doctorName = urlParams.get('doctorName');
    
    const doctorInfo = document.getElementById('doctorInfo');
    const appointmentForm = document.getElementById('appointmentForm');
    const appointmentDate = document.getElementById('appointmentDate');
    const timeSlots = document.getElementById('timeSlots');
    const submitBtn = document.getElementById('submitBtn');
    const successMessage = document.getElementById('successMessage');
    
    let selectedTime = null;
    let userData = null;
    
    // Load user data from localStorage
    try {
        const userDataRaw = localStorage.getItem('userData');
        userData = userDataRaw ? JSON.parse(userDataRaw) : null;
    } catch (e) {
        console.error('Error loading user data:', e);
    }
    
    if (!userData) {
        alert('Please login to book an appointment');
        window.location.href = 'login.html';
        return;
    }
    
    if (!doctorId) {
        alert('Invalid doctor information');
        window.location.href = 'patient.html';
        return;
    }
    
    // Set minimum date to today
    const today = new Date().toISOString().split('T')[0];
    appointmentDate.min = today;
    
    // Update doctor info
    doctorInfo.textContent = `Booking appointment with ${decodeURIComponent(doctorName || 'Doctor')}`;
    
    // Load time slots when date is selected
    appointmentDate.addEventListener('change', function() {
        if (this.value) {
            loadTimeSlots(doctorId, this.value);
        } else {
            timeSlots.innerHTML = '<p style="color: #64748b; text-align: center; grid-column: 1 / -1;">Select a date first to see available time slots</p>';
            selectedTime = null;
            submitBtn.disabled = true;
        }
    });
    
    // Add event listeners for appointment type radio buttons
    const appointmentTypeRadios = document.querySelectorAll('input[name="appointmentType"]');
    appointmentTypeRadios.forEach(radio => {
        radio.addEventListener('change', function() {
            // Remove selected class from all options
            document.querySelectorAll('.appointment-type-option').forEach(option => {
                option.classList.remove('selected');
            });
            
            // Add selected class to the parent label
            this.closest('.appointment-type-option').classList.add('selected');
        });
    });
    
    // Set initial selected state
    const checkedRadio = document.querySelector('input[name="appointmentType"]:checked');
    if (checkedRadio) {
        checkedRadio.closest('.appointment-type-option').classList.add('selected');
    }
    
    // Handle form submission
    appointmentForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        if (!selectedTime) {
            alert('Please select a time slot');
            return;
        }
        
        const formData = new FormData(this);
        
        // Get appointment type from form data or checked radio button
        let appointmentType = formData.get('appointmentType');
        if (!appointmentType) {
            const checkedRadio = document.querySelector('input[name="appointmentType"]:checked');
            appointmentType = checkedRadio ? checkedRadio.value : 'in_person';
        }
        
        const appointmentData = {
            patientId: userData.userId,
            doctorId: parseInt(doctorId),
            date: formData.get('date'),
            time: selectedTime,
            reason: formData.get('reason') || null,
            appointmentType: appointmentType
        };
        
        try {
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Checking...';
            submitBtn.disabled = true;
            
            // FIRST: Check if doctor has payment settings BEFORE creating appointment
            console.log('🔍 Checking payment settings for doctor ID:', doctorId);
            let paymentRequired = false;
            let paymentSettings = null;
            
            try {
                const paymentSettingsResponse = await fetch(`http://localhost:3001/api/doctor/${doctorId}/payment-settings`);
                console.log('📡 Payment settings response status:', paymentSettingsResponse.status);
                
                if (paymentSettingsResponse.ok) {
                    paymentSettings = await paymentSettingsResponse.json();
                    console.log('📋 Payment settings received:', JSON.stringify(paymentSettings, null, 2));
                    
                    // Check if payment is required - SIMPLE FEE-BASED LOGIC
                    // If consultation_fee is null/undefined, doctor hasn't set up payment yet - require setup
                    // If consultation_fee > 0, payment is REQUIRED
                    const fee = paymentSettings.consultation_fee !== null && paymentSettings.consultation_fee !== undefined 
                        ? parseFloat(paymentSettings.consultation_fee) 
                        : null;
                    
                    console.log('💰 Payment check details:', {
                        fee: fee,
                        feeType: typeof paymentSettings.consultation_fee,
                        consultation_fee: paymentSettings.consultation_fee,
                        is_active: paymentSettings.is_active
                    });
                    
                    if (fee === null || fee === undefined) {
                        // Doctor hasn't set up payment settings yet
                        alert('This doctor has not set up payment settings yet. Please contact the doctor or try another doctor.');
                        submitBtn.innerHTML = '<i class="fas fa-calendar-plus"></i> Book Appointment';
                        submitBtn.disabled = false;
                        return;
                    } else if (fee > 0) {
                        paymentRequired = true;
                        console.log('✅ Payment required! Consultation fee:', fee);
                    } else {
                        console.log('❌ No payment required - consultation fee is 0');
                    }
                } else {
                    const errorText = await paymentSettingsResponse.text();
                    console.error('❌ Failed to fetch payment settings:', paymentSettingsResponse.status, errorText);
                    alert('Warning: Could not check payment settings. Appointment will be booked without payment.');
                }
            } catch (paymentError) {
                console.error('❌ Error checking payment settings:', paymentError);
                alert('Error checking payment settings: ' + paymentError.message);
            }
            
            // If payment is required, redirect to payment page
            if (paymentRequired && paymentSettings) {
                // Store appointment data in sessionStorage to create appointment after payment
                sessionStorage.setItem('pendingAppointment', JSON.stringify({
                    ...appointmentData,
                    consultationFee: paymentSettings.consultation_fee
                }));
                
                // Redirect to payment page (appointment will be created there)
                window.location.href = `payment.html?doctorId=${doctorId}&date=${appointmentData.date}&time=${appointmentData.time}&appointmentType=${appointmentData.appointmentType || 'in_person'}`;
                return; // IMPORTANT: Stop execution here
            }
            
            // If no payment required, create appointment directly
            console.log('No payment required, creating appointment directly...');
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Booking...';
            
            const response = await fetch('http://localhost:3001/api/appointments/book', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(appointmentData)
            });
            
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to book appointment');
            }
            
            const result = await response.json();
            console.log('Appointment booked:', result);
            
            // Show success message if no payment required
            appointmentForm.style.display = 'none';
            successMessage.style.display = 'block';
            
        } catch (error) {
            console.error('Error booking appointment:', error);
            alert('Failed to book appointment: ' + error.message);
            
            submitBtn.innerHTML = '<i class="fas fa-calendar-check"></i> Book Appointment';
            submitBtn.disabled = false;
        }
    });
    
    async function loadTimeSlots(doctorId, date) {
        try {
            timeSlots.innerHTML = '<p style="color: #64748b; text-align: center; grid-column: 1 / -1;"><i class="fas fa-spinner fa-spin"></i> Loading available time slots...</p>';
            
            const response = await fetch(`http://localhost:3001/api/doctor/${doctorId}/schedule?date=${date}`);
            if (!response.ok) {
                throw new Error('Failed to load schedule');
            }
            
            const data = await response.json();
            displayTimeSlots(data.timeSlots);
            
        } catch (error) {
            console.error('Error loading time slots:', error);
            timeSlots.innerHTML = '<p style="color: #ef4444; text-align: center; grid-column: 1 / -1;">Failed to load time slots. Please try again.</p>';
        }
    }
    
    function displayTimeSlots(slots) {
        if (slots.length === 0) {
            timeSlots.innerHTML = '<p style="color: #64748b; text-align: center; grid-column: 1 / -1;">No time slots available for this date.</p>';
            return;
        }
        
        timeSlots.innerHTML = slots.map(slot => `
            <button type="button" 
                    class="time-slot-btn ${slot.available ? 'available' : 'unavailable'}" 
                    ${!slot.available ? 'disabled' : ''}
                    data-time="${slot.time}"
                    onclick="selectTimeSlot('${slot.time}', this)">
                ${slot.displayTime}
            </button>
        `).join('');
    }
    
    // Global function for time slot selection
    window.selectTimeSlot = function(time, element) {
        // Remove previous selection
        document.querySelectorAll('.time-slot-btn').forEach(btn => {
            btn.classList.remove('selected');
        });
        
        // Add selection to clicked button
        element.classList.add('selected');
        selectedTime = time;
        submitBtn.disabled = false;
    };
});

// Add CSS for time slot buttons
const style = document.createElement('style');
style.textContent = `
    .time-slot-btn {
        padding: 0.75rem;
        border: 2px solid #e2e8f0;
        border-radius: 8px;
        background: #fff;
        color: #64748b;
        cursor: pointer;
        transition: all 0.2s;
        font-size: 0.875rem;
        font-weight: 500;
    }
    
    .time-slot-btn.available:hover {
        border-color: #3b82f6;
        color: #3b82f6;
    }
    
    .time-slot-btn.selected {
        border-color: #3b82f6;
        background: #3b82f6;
        color: #fff;
    }
    
    .time-slot-btn.unavailable {
        background: #f8fafc;
        color: #94a3b8;
        cursor: not-allowed;
    }
`;
document.head.appendChild(style);
