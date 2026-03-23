// Test script to create an appointment and check if payment record is created
async function testAppointmentPayment() {
    console.log('🧪 Testing Appointment Payment Flow...\n');
    
    try {
        // Test 1: Create a test appointment
        console.log('1. Creating test appointment...');
        const appointmentData = {
            patientId: 1,
            doctorId: 4, // Use doctor ID 4 (the one with payment settings)
            date: '2024-01-26',
            time: '15:00:00',
            reason: 'Test consultation',
            appointmentType: 'in_person'
        };
        
        const appointmentResponse = await fetch('http://localhost:3001/api/appointments/book', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(appointmentData)
        });
        
        if (appointmentResponse.ok) {
            const appointment = await appointmentResponse.json();
            console.log('✅ Appointment created:', appointment.id);
            console.log('   Message:', appointment.message);
            
            // Test 2: Check if payment record was created
            console.log('\n2. Checking if payment record was created...');
            const paymentsResponse = await fetch('http://localhost:3001/api/payments/patient/1');
            if (paymentsResponse.ok) {
                const payments = await paymentsResponse.json();
                console.log('📊 Payments found:', payments.length);
                
                if (payments.length > 0) {
                    console.log('✅ Payment record created successfully!');
                    payments.forEach((payment, index) => {
                        console.log(`   ${index + 1}. Amount: ₹${payment.amount}, Status: ${payment.payment_status}, Method: ${payment.payment_method}`);
                        console.log(`      Appointment ID: ${payment.appointment_id}, Doctor: ${payment.doctor_name}`);
                    });
                } else {
                    console.log('❌ No payment record found');
                }
            } else {
                console.log('❌ Failed to fetch payments');
            }
            
            // Test 3: Check appointment details
            console.log('\n3. Checking appointment details...');
            const appointmentsResponse = await fetch('http://localhost:3001/api/appointments?userId=1');
            if (appointmentsResponse.ok) {
                const appointments = await appointmentsResponse.json();
                console.log('📅 Appointments found:', appointments.length);
                if (appointments.length > 0) {
                    const latestAppointment = appointments[appointments.length - 1];
                    console.log('   Latest appointment:', {
                        id: latestAppointment.id,
                        doctor: latestAppointment.doctor,
                        date: latestAppointment.date,
                        time: latestAppointment.time
                    });
                }
            }
            
        } else {
            const error = await appointmentResponse.json();
            console.log('❌ Failed to create appointment:', error.message);
        }
        
        console.log('\n🎯 Test Complete!');
        console.log('\n💡 Next steps:');
        console.log('1. Go to the payment dashboard to see the payment');
        console.log('2. Try booking an appointment through the UI');
        console.log('3. Check if payment records appear in the dashboard');
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
    }
}

// Run the test
testAppointmentPayment();
