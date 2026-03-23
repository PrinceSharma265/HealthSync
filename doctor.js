'use strict';

// Navigation function
window.navigateToSection = function(targetId) {
    // Hide all sections
    const mainContent = document.querySelector('.main-content-grid');
    const settingsSection = document.getElementById('settings');
    const appointmentsSection = document.getElementById('appointments');
    
    if (mainContent) mainContent.style.display = 'none';
    if (settingsSection) settingsSection.style.display = 'none';
    if (appointmentsSection) appointmentsSection.style.display = 'none';
    
    // Show target section
    if (targetId === 'settings') {
        if (settingsSection) {
            settingsSection.style.display = 'block';
        }
    } else if (targetId === 'appointments') {
        if (appointmentsSection) {
            appointmentsSection.style.display = 'block';
            // Load appointments when section is shown
            // Get userData from localStorage
            const userDataRaw = localStorage.getItem('userData');
            let userData = null;
            try { 
                userData = userDataRaw ? JSON.parse(userDataRaw) : null; 
            } catch (e) {
                console.error('Error parsing userData:', e);
            }
            
            if (userData && userData.userId) {
                loadAllDoctorAppointments(userData.userId);
            } else {
                console.error('User data not found. Please try logging in again.');
            }
        }
    } else {
        if (mainContent) {
            mainContent.style.display = 'grid';
        }
    }
    
    // Close hamburger menu
    const leftHamburgerToggle = document.getElementById('leftHamburgerToggle');
    const leftHamburgerNav = document.getElementById('leftHamburgerNav');
    if (leftHamburgerToggle && leftHamburgerNav) {
        leftHamburgerNav.classList.remove('active');
        leftHamburgerToggle.classList.remove('active');
    }
};

// Navigate to doctor profile
window.navigateToDoctorProfile = function() {
    const userDataRaw = localStorage.getItem('userData');
    let userData = null;
    try { userData = userDataRaw ? JSON.parse(userDataRaw) : null; } catch (_) {}
    
    if (userData && userData.userId) {
        window.location.href = `doctor-profile.html?id=${userData.userId}`;
    } else {
        alert('Unable to load profile. Please try logging in again.');
    }
};

// Logout function
window.logout = function() {
    if (confirm('Are you sure you want to log out?')) {
        // Clear all localStorage data
        localStorage.clear();
        
        // Redirect to login page
        window.location.href = 'login.html';
    }
};

document.addEventListener('DOMContentLoaded', async function() {
    // Hamburger menu toggle
    const leftHamburgerToggle = document.getElementById('leftHamburgerToggle');
    const leftHamburgerNav = document.getElementById('leftHamburgerNav');
    
    if (leftHamburgerToggle && leftHamburgerNav) {
        leftHamburgerToggle.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            leftHamburgerNav.classList.toggle('active');
            leftHamburgerToggle.classList.toggle('active');
        });
        
        // Close menu when clicking outside
        document.addEventListener('click', function(e) {
            if (!leftHamburgerToggle.contains(e.target) && !leftHamburgerNav.contains(e.target)) {
                leftHamburgerNav.classList.remove('active');
                leftHamburgerToggle.classList.remove('active');
            }
        });
    }
    const userDataRaw = localStorage.getItem('userData');
    let userData = null;
    try { userData = userDataRaw ? JSON.parse(userDataRaw) : null; } catch (_) {}
    
    // Verify this is actually a doctor account
    if (userData && userData.profileType !== 'doctor') {
        console.log('Not a doctor account, redirecting to login');
        localStorage.clear();
        window.location.href = 'login.html';
        return;
    }

    const setText = (id, value) => { const el = document.getElementById(id); if (el) el.textContent = value || '-'; };

    if (userData) {
        setText('doctorEmail', userData.email);
        const userId = userData.userId;
        let loaded = false;
        // Try by userId first
        if (userId) {
            try {
                const resp = await fetch(`http://localhost:3001/api/doctors?userId=${encodeURIComponent(userId)}`);
                if (resp.ok) {
                    const doc = await resp.json();
                    if (doc && (doc.name || doc.specialization)) {
                        setText('doctorName', doc.name);
                        setText('doctorPhone', doc.phone);
                        setText('doctorSpeciality', doc.specialization);
                        setText('doctorAddress', doc.address);
                        setText('doctorQualifications', doc.qualifications);
                        setText('doctorEducation', doc.education);
                        
                        // Set profile picture if available
                        if (doc.profile_picture) {
                            const avatarImg = document.getElementById('doctorAvatar');
                            const avatarPlaceholder = document.getElementById('doctorAvatarPlaceholder');
                            avatarImg.src = `http://localhost:3001${doc.profile_picture}`;
                            avatarImg.style.display = 'block';
                            avatarPlaceholder.style.display = 'none';
                        }
                        loaded = true;
                        
                        // Load ratings if available
                        if (doc.rating_stats) {
                            displayDoctorRatings(doc.rating_stats);
                        } else {
                            loadDoctorRatings(userId);
                        }
                    }
                }
            } catch (_) {}
        }
        // Try matching by email if not loaded
        if (!loaded && userData.email) {
            try {
                const resp = await fetch('http://localhost:3001/api/doctors');
                if (resp.ok) {
                    const docs = await resp.json();
                    const found = Array.isArray(docs) ? docs.find(d => (d.email || '').toLowerCase() === userData.email.toLowerCase()) : null;
                    if (found) {
                        setText('doctorName', found.name);
                        setText('doctorPhone', found.phone);
                        setText('doctorSpeciality', found.specialization);
                        setText('doctorAddress', found.address);
                        setText('doctorQualifications', found.qualifications);
                        setText('doctorEducation', found.education);
                        
                        // Set profile picture if available
                        if (found.profile_picture) {
                            const avatarImg = document.getElementById('doctorAvatar');
                            const avatarPlaceholder = document.getElementById('doctorAvatarPlaceholder');
                            avatarImg.src = `http://localhost:3001${found.profile_picture}`;
                            avatarImg.style.display = 'block';
                            avatarPlaceholder.style.display = 'none';
                        }
                        loaded = true;
                    }
                }
            } catch (_) {}
        }
        // Fallback to local doctorProfile saved at signup
        if (!loaded) {
            try {
                const localDoc = JSON.parse(localStorage.getItem('doctorProfile') || '{}');
                if (localDoc && (localDoc.name || localDoc.specialization)) {
                    setText('doctorName', localDoc.name);
                    setText('doctorPhone', localDoc.phone);
                    setText('doctorSpeciality', localDoc.specialization);
                    setText('doctorAddress', localDoc.address);
                    setText('doctorQualifications', localDoc.qualifications);
                    setText('doctorEducation', localDoc.education);
                    loaded = true;
                }
            } catch (_) {}
        }
        // Last resort, compose name from login data
        if (!loaded) {
            const composedName = [userData.firstName, userData.lastName].filter(Boolean).join(' ');
            if (composedName) setText('doctorName', composedName);
        }

        // Load upcoming appointments for doctor
        try {
            const apptResp = await fetch(`http://localhost:3001/api/appointments?doctorUserId=${encodeURIComponent(userData.userId)}`);
            const listEl = document.getElementById('doctorApptList');
            if (apptResp.ok) {
                const appts = await apptResp.json();
                if (Array.isArray(appts) && appts.length) {
                    // Filter out past appointments
                    const currentDateTime = new Date();
                    // Helper function to parse appointment date and time safely (local scope)
                    function parseApptDateTime(dateStr, timeStr) {
                        if (!dateStr) return new Date();
                        const cleanDateStr = dateStr.toString().split('T')[0].split(' ')[0];
                        const [year, month, day] = cleanDateStr.split('-').map(Number);
                        let hour = 0, minute = 0, second = 0;
                        if (timeStr) {
                            const cleanTimeStr = timeStr.toString().split('.')[0];
                            const timeParts = cleanTimeStr.split(':').map(Number);
                            hour = timeParts[0] || 0;
                            minute = timeParts[1] || 0;
                            second = timeParts[2] || 0;
                        }
                        return new Date(year, month - 1, day, hour, minute, second);
                    }
                    
                    const upcomingAppts = appts.filter(a => {
                        const currentDateTime = new Date();
                        const appointmentDateTime = parseApptDateTime(a.date, a.time);
                        return appointmentDateTime > currentDateTime;
                    });
                    
                    if (upcomingAppts.length > 0) {
                        listEl.innerHTML = upcomingAppts.map(a => `
                            <div class=\"feature-card\" style=\"text-align:left; margin-bottom:0.75rem;\">
                                <div style=\"font-weight:700; color:#1e293b;\">${a.date} • ${a.time}</div>
                                <div style=\"color:#64748b; font-size:0.9rem;\">Patient #${a.user_id}</div>
                            </div>
                        `).join('');
                    } else {
                        listEl.innerHTML = '<p style="color:#64748b;">No Upcoming Appointments</p>';
                    }
                } else {
                    listEl.innerHTML = '<p style="color:#64748b;">No Appointments</p>';
                }
            } else {
                listEl.innerHTML = '<p style="color:#64748b;">No Appointments</p>';
            }
        } catch (error) {
            console.error('Error loading appointments:', error);
            const listEl = document.getElementById('doctorApptList');
            listEl.innerHTML = '<p style="color:#64748b;">No Appointments</p>';
        }
        
        // Load appointments
        if (userId) {
            loadAppointments(userId);
        }
    }
    
    async function loadAppointments(doctorId) {
        try {
            const response = await fetch(`http://localhost:3001/api/doctor/${doctorId}/appointments`);
            if (!response.ok) {
                throw new Error('Failed to load appointments');
            }
            
            const appointments = await response.json();
            displayAppointments(appointments);
            
        } catch (error) {
            console.error('Error loading appointments:', error);
            const apptList = document.getElementById('doctorApptList');
            if (apptList) {
                apptList.innerHTML = '<p style="color: #ef4444;">Failed to load appointments. Please try again.</p>';
            }
        }
    }
    
    function displayAppointments(appointments) {
        const apptList = document.getElementById('doctorApptList');
        if (!apptList) return;
        
        if (appointments.length === 0) {
            apptList.innerHTML = '<p style="color: #64748b; text-align: center; padding: 2rem;">No appointments scheduled.</p>';
            return;
        }
        
        // Helper function to parse appointment date and time safely
        function parseAppointmentDateTime(dateStr, timeStr) {
            if (!dateStr) return new Date();
            
            // Extract just the date part (YYYY-MM-DD)
            const cleanDateStr = dateStr.toString().split('T')[0].split(' ')[0];
            const [year, month, day] = cleanDateStr.split('-').map(Number);
            
            let hour = 0, minute = 0, second = 0;
            
            if (timeStr) {
                // Extract time part, handle various formats: "09:30:00", "09:30:00.000", "09:30", etc.
                const cleanTimeStr = timeStr.toString().split('.')[0]; // Remove milliseconds if present
                const timeParts = cleanTimeStr.split(':').map(Number);
                hour = timeParts[0] || 0;
                minute = timeParts[1] || 0;
                second = timeParts[2] || 0;
            }
            
            // Create date in local timezone (month is 0-indexed in JavaScript Date)
            return new Date(year, month - 1, day, hour, minute, second);
        }

        // Filter out past appointments and cancelled appointments
        const currentDateTime = new Date();
        const upcomingAppointments = appointments.filter(appointment => {
            // Parse appointment date and time using helper function
            const appointmentDateTime = parseAppointmentDateTime(appointment.date, appointment.time);
            return appointmentDateTime > currentDateTime;
        });
        
        if (upcomingAppointments.length === 0) {
            apptList.innerHTML = '<p style="color: #64748b; text-align: center; padding: 2rem;">No upcoming appointments scheduled.</p>';
            return;
        }
        
        // Sort appointments by date and time using helper function
        upcomingAppointments.sort((a, b) => {
            const dateA = parseAppointmentDateTime(a.date, a.time);
            const dateB = parseAppointmentDateTime(b.date, b.time);
            return dateA - dateB;
        });
        
        apptList.innerHTML = upcomingAppointments.map(appointment => {
            const appointmentDate = parseAppointmentDateTime(appointment.date, appointment.time);
            const isUpcoming = appointmentDate > new Date();
            
            // Payment status display
            let paymentStatusHtml = '';
            if (appointment.payment_id) {
                const paymentStatus = appointment.payment_status || 'pending';
                const paymentMethod = appointment.payment_method || '';
                const paymentAmount = appointment.payment_amount || 0;
                
                let statusColor = '#10b981'; // green for completed
                let statusText = 'Paid';
                let statusIcon = 'fa-check-circle';
                
                if (paymentStatus === 'unpaid') {
                    statusColor = '#ef4444'; // red for unpaid
                    statusText = 'Unpaid (Cash)';
                    statusIcon = 'fa-exclamation-circle';
                } else if (paymentStatus === 'pending') {
                    statusColor = '#f59e0b'; // orange for pending
                    statusText = 'Pending';
                    statusIcon = 'fa-clock';
                }
                
                paymentStatusHtml = `
                    <div style="margin-top: 0.75rem; padding-top: 0.75rem; border-top: 1px solid #e2e8f0;">
                        <div style="display: flex; justify-content: space-between; align-items: center;">
                            <div>
                                <span style="color: ${statusColor}; font-weight: 600; font-size: 0.875rem;">
                                    <i class="fas ${statusIcon}" style="margin-right: 0.25rem;"></i>
                                    ${statusText}
                                </span>
                                <span style="color: #64748b; font-size: 0.8rem; margin-left: 0.5rem;">
                                    ₹${paymentAmount} (${paymentMethod === 'cash' ? 'Cash' : paymentMethod === 'qr_code' ? 'UPI' : paymentMethod})
                                </span>
                            </div>
                            ${paymentStatus === 'unpaid' && paymentMethod === 'cash' ? `
                                <button onclick="markPaymentAsPaid(${appointment.payment_id}, ${appointment.id})" 
                                        style="background: linear-gradient(135deg, #10b981, #059669); 
                                               color: white; 
                                               border: none; 
                                               padding: 0.5rem 1rem; 
                                               border-radius: 6px; 
                                               cursor: pointer; 
                                               font-size: 0.875rem; 
                                               font-weight: 600;
                                               display: flex;
                                               align-items: center;
                                               gap: 0.5rem;
                                               transition: all 0.3s ease;">
                                    <i class="fas fa-check"></i>
                                    Mark as Paid
                                </button>
                            ` : ''}
                        </div>
                    </div>
                `;
            }
            
            return `
                <div class="appointment-card upcoming" style="
                    border: 1px solid #e2e8f0; 
                    border-radius: 8px; 
                    padding: 1rem; 
                    margin-bottom: 0.75rem; 
                    background: #fff;
                    border-left: 4px solid #10b981;
                ">
                    <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 0.5rem;">
                        <div>
                            <h4 style="margin: 0 0 0.25rem 0; color: #1e293b;">${appointment.first_name} ${appointment.last_name}</h4>
                            <p style="margin: 0; color: #64748b; font-size: 0.875rem;">${appointment.email}</p>
                            <div style="display: flex; gap: 1rem; margin-top: 0.25rem;">
                                <span style="color: #64748b; font-size: 0.8rem;">
                                    <i class="fas fa-venus-mars" style="margin-right: 0.25rem;"></i>
                                    ${appointment.gender ? appointment.gender.charAt(0).toUpperCase() + appointment.gender.slice(1) : 'Not specified'}
                                </span>
                                <span style="color: #64748b; font-size: 0.8rem;">
                                    <i class="fas fa-birthday-cake" style="margin-right: 0.25rem;"></i>
                                    ${appointment.age ? appointment.age + ' years' : 'Not specified'}
                                </span>
                            </div>
                        </div>
                        <span style="
                            background: #10b981; 
                            color: white; 
                            padding: 0.25rem 0.5rem; 
                            border-radius: 4px; 
                            font-size: 0.75rem;
                        ">
                            Upcoming
                        </span>
                    </div>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem; margin-bottom: 0.75rem;">
                        <div>
                            <strong style="color: #374151; font-size: 0.875rem;">Date:</strong>
                            <span style="color: #64748b; font-size: 0.875rem;">${appointmentDate.toLocaleDateString()}</span>
                        </div>
                        <div>
                            <strong style="color: #374151; font-size: 0.875rem;">Time:</strong>
                            <span style="color: #64748b; font-size: 0.875rem;">${appointment.time}</span>
                        </div>
                    </div>
                    <div style="margin-bottom: 0.75rem;">
                        <strong style="color: #374151; font-size: 0.875rem;">Type:</strong>
                        <span class="appointment-type-badge ${appointment.appointment_type === 'online' ? 'online' : 'in-person'}" style="margin-left: 0.5rem;">
                            <i class="fas ${appointment.appointment_type === 'online' ? 'fa-video' : 'fa-user-md'}"></i>
                            ${appointment.appointment_type === 'online' ? 'Online Meeting' : 'In-Person'}
                        </span>
                    </div>
                    ${appointment.reason ? `
                        <div style="margin-top: 0.5rem;">
                            <strong style="color: #374151; font-size: 0.875rem;">Reason:</strong>
                            <p style="margin: 0.25rem 0 0 0; color: #64748b; font-size: 0.875rem;">${appointment.reason}</p>
                        </div>
                    ` : ''}
                    ${paymentStatusHtml}
                    <div style="margin-top: 1rem; display: flex; gap: 0.5rem;">
                        ${appointment.appointment_type === 'online' ? `
                            <button onclick="openChat(${appointment.id})" style="
                                background: #10b981;
                                color: white;
                                border: none;
                                padding: 0.5rem 1rem;
                                border-radius: 4px;
                                font-size: 0.875rem;
                                cursor: pointer;
                                display: flex;
                                align-items: center;
                                gap: 0.25rem;
                                transition: background 0.2s ease;
                            " onmouseover="this.style.background='#059669'" onmouseout="this.style.background='#10b981'">
                                <i class="fas fa-comments"></i>
                                Chat
                            </button>
                        ` : ''}
                        <button onclick="viewPatientRecords(${appointment.patient_id || appointment.id})" style="
                            background: #3b82f6;
                            color: white;
                            border: none;
                            padding: 0.5rem 1rem;
                            border-radius: 4px;
                            font-size: 0.875rem;
                            cursor: pointer;
                            display: flex;
                            align-items: center;
                            gap: 0.25rem;
                            transition: background 0.2s ease;
                        " onmouseover="this.style.background='#2563eb'" onmouseout="this.style.background='#3b82f6'">
                            <i class="fas fa-file-medical"></i>
                            View Records
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }

    // Open chat for online appointments
    window.openChat = function(appointmentId) {
        console.log('Opening chat for appointment ID:', appointmentId);
        window.location.href = `chat.html?appointmentId=${appointmentId}`;
    };

    // Function to view patient records
    window.viewPatientRecords = function(patientId) {
        // Navigate to patient records page with patient ID
        window.location.href = `doctor-patient-records.html?patientId=${patientId}`;
    };

    // Edit Profile Modal Functions
    window.openEditProfileModal = function() {
        const modal = document.getElementById('editProfileModal');
        modal.style.display = 'flex';
        
        // Populate form with current data
        populateEditForm();
    };

    window.closeEditProfileModal = function() {
        const modal = document.getElementById('editProfileModal');
        modal.style.display = 'none';
    };

    function populateEditForm() {
        // Get current doctor data from the displayed profile
        const doctorName = document.getElementById('doctorName').textContent;
        const doctorEmail = document.getElementById('doctorEmail').textContent;
        const doctorPhone = document.getElementById('doctorPhone').textContent;
        const doctorSpeciality = document.getElementById('doctorSpeciality').textContent;
        const doctorAddress = document.getElementById('doctorAddress').textContent;
        const doctorQualifications = document.getElementById('doctorQualifications').textContent;
        const doctorEducation = document.getElementById('doctorEducation').textContent;

        // Populate form fields
        document.getElementById('editName').value = doctorName !== '-' ? doctorName : '';
        document.getElementById('editEmail').value = doctorEmail !== '-' ? doctorEmail : '';
        document.getElementById('editPhone').value = doctorPhone !== '-' ? doctorPhone : '';
        document.getElementById('editSpecialization').value = doctorSpeciality !== '-' ? doctorSpeciality : '';
        document.getElementById('editAddress').value = doctorAddress !== '-' ? doctorAddress : '';
        document.getElementById('editQualifications').value = doctorQualifications !== '-' ? doctorQualifications : '';
        document.getElementById('editEducation').value = doctorEducation !== '-' ? doctorEducation : '';

        // Set current profile picture
        const currentAvatar = document.getElementById('doctorAvatar');
        const currentPicture = document.getElementById('currentProfilePicture');
        const currentPlaceholder = document.getElementById('currentProfilePlaceholder');
        
        if (currentAvatar.src && currentAvatar.src !== '') {
            currentPicture.src = currentAvatar.src;
            currentPicture.style.display = 'block';
            currentPlaceholder.style.display = 'none';
        } else {
            currentPicture.style.display = 'none';
            currentPlaceholder.style.display = 'flex';
        }
    }

    window.previewProfilePicture = function(input) {
        if (input.files && input.files[0]) {
            const reader = new FileReader();
            reader.onload = function(e) {
                const currentPicture = document.getElementById('currentProfilePicture');
                const currentPlaceholder = document.getElementById('currentProfilePlaceholder');
                
                currentPicture.src = e.target.result;
                currentPicture.style.display = 'block';
                currentPlaceholder.style.display = 'none';
            };
            reader.readAsDataURL(input.files[0]);
        }
    };

    // Handle form submission
    document.getElementById('editProfileForm').addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const formData = new FormData(this);
        const userId = userData.userId;
        
        try {
            const response = await fetch(`http://localhost:3001/api/doctor/${userId}/update`, {
                method: 'PUT',
                body: formData
            });

            if (response.ok) {
                const result = await response.json();
                alert('Profile updated successfully!');
                closeEditProfileModal();
                
                // Reload the page to show updated data
                window.location.reload();
            } else {
                let errorMessage = 'Unknown error';
                try {
                    const error = await response.json();
                    errorMessage = error.message || error.error || JSON.stringify(error);
                    console.error('Server error response:', error);
                } catch (e) {
                    errorMessage = `HTTP ${response.status}: ${response.statusText}`;
                    console.error('Failed to parse error response:', e);
                }
                alert('Error updating profile: ' + errorMessage);
            }
        } catch (error) {
            console.error('Error updating profile:', error);
            alert('Error updating profile: ' + error.message);
        }
    });

    // Close modal when clicking outside
    window.onclick = function(event) {
        const editModal = document.getElementById('editProfileModal');
        const paymentModal = document.getElementById('paymentSettingsModal');
        const privacyModal = document.getElementById('privacySecurityModal');
        if (event.target === editModal) {
            closeEditProfileModal();
        }
        if (event.target === paymentModal) {
            closePaymentSettingsModal();
        }
        if (event.target === privacyModal) {
            closePrivacySecurityModal();
        }
    };

    // Payment Settings Modal Functions
    window.openPaymentSettingsModal = function() {
        const modal = document.getElementById('paymentSettingsModal');
        modal.style.display = 'flex';
        
        // Load current payment settings
        loadPaymentSettings();
    };

    window.closePaymentSettingsModal = function() {
        const modal = document.getElementById('paymentSettingsModal');
        modal.style.display = 'none';
    };

    async function loadPaymentSettings() {
        try {
            const userId = userData.userId;
            console.log('Loading payment settings for doctor ID:', userId);
            const response = await fetch(`http://localhost:3001/api/doctor/${userId}/payment-settings`);
            
            if (response.ok) {
                const settings = await response.json();
                console.log('Loaded payment settings:', settings);
                
                // Populate form with current settings
                document.getElementById('consultationFee').value = settings.consultation_fee || '';
                document.getElementById('paymentActive').checked = settings.is_active !== false;
                
                // Set QR code if available
                const currentQrCode = document.getElementById('currentQrCode');
                const currentQrPlaceholder = document.getElementById('currentQrPlaceholder');
                
                if (settings.qr_code_image) {
                    currentQrCode.src = `http://localhost:3001${settings.qr_code_image}`;
                    currentQrCode.style.display = 'block';
                    currentQrPlaceholder.style.display = 'none';
                } else {
                    currentQrCode.style.display = 'none';
                    currentQrPlaceholder.style.display = 'flex';
                }
                
                // Set payment methods
                if (settings.payment_methods) {
                    const methods = JSON.parse(settings.payment_methods);
                    console.log('Payment methods:', methods);
                    methods.forEach(method => {
                        const checkbox = document.querySelector(`input[name="paymentMethods"][value="${method}"]`);
                        if (checkbox) checkbox.checked = true;
                    });
                }
            } else {
                console.log('No payment settings found, using defaults. Status:', response.status);
                // Set default values if no settings found
                document.getElementById('consultationFee').value = '';
                document.getElementById('paymentActive').checked = true;
            }
        } catch (error) {
            console.error('Error loading payment settings:', error);
            // Set default values on error
            document.getElementById('consultationFee').value = '';
            document.getElementById('paymentActive').checked = true;
        }
    }

    window.previewQrCode = function(input) {
        if (input.files && input.files[0]) {
            const reader = new FileReader();
            reader.onload = function(e) {
                const currentQrCode = document.getElementById('currentQrCode');
                const currentQrPlaceholder = document.getElementById('currentQrPlaceholder');
                
                currentQrCode.src = e.target.result;
                currentQrCode.style.display = 'block';
                currentQrPlaceholder.style.display = 'none';
            };
            reader.readAsDataURL(input.files[0]);
        }
    };

    // Handle payment settings form submission
    document.getElementById('paymentSettingsForm').addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const formData = new FormData(this);
        const userId = userData.userId;
        
        // Get selected payment methods
        const selectedMethods = [];
        document.querySelectorAll('input[name="paymentMethods"]:checked').forEach(checkbox => {
            selectedMethods.push(checkbox.value);
        });
        
        // Add payment methods to form data
        formData.append('paymentMethods', JSON.stringify(selectedMethods));
        
        // Add isActive as a proper boolean
        const isActive = document.getElementById('paymentActive').checked;
        formData.append('isActive', isActive.toString());
        
        try {
            const response = await fetch(`http://localhost:3001/api/doctor/${userId}/payment-settings`, {
                method: 'POST',
                body: formData
            });

            if (response.ok) {
                const result = await response.json();
                alert('Payment settings saved successfully!');
                closePaymentSettingsModal();
            } else {
                let errorMessage = 'Unknown error';
                try {
                    const error = await response.json();
                    errorMessage = error.message || errorMessage;
                } catch (parseError) {
                    console.error('Error parsing response:', parseError);
                    errorMessage = `Server error (${response.status})`;
                }
                alert('Error saving payment settings: ' + errorMessage);
            }
        } catch (error) {
            console.error('Error saving payment settings:', error);
            alert('Error saving payment settings. Please check if the server is running and try again.');
        }
    });
});

// Privacy & Security Modal Functions
window.openPrivacySecurityModal = function() {
    const modal = document.getElementById('privacySecurityModal');
    modal.style.display = 'flex';
    
    // Clear form
    document.getElementById('privacySecurityForm').reset();
};

window.closePrivacySecurityModal = function() {
    const modal = document.getElementById('privacySecurityModal');
    modal.style.display = 'none';
    
    // Clear form
    document.getElementById('privacySecurityForm').reset();
};

// Handle Privacy & Security form submission
document.addEventListener('DOMContentLoaded', function() {
    const privacySecurityForm = document.getElementById('privacySecurityForm');
    if (privacySecurityForm) {
        privacySecurityForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const currentPassword = document.getElementById('currentPassword').value;
            const newPassword = document.getElementById('newPassword').value;
            const confirmPassword = document.getElementById('confirmPassword').value;
            
            // Validation
            if (!currentPassword || !newPassword || !confirmPassword) {
                alert('Please fill in all password fields.');
                return;
            }
            
            if (newPassword.length < 6) {
                alert('New password must be at least 6 characters long.');
                return;
            }
            
            if (newPassword !== confirmPassword) {
                alert('New passwords do not match. Please try again.');
                return;
            }
            
            if (currentPassword === newPassword) {
                alert('New password must be different from your current password.');
                return;
            }
            
            // Get userData from localStorage
            const userDataRaw = localStorage.getItem('userData');
            let userData = null;
            try { 
                userData = userDataRaw ? JSON.parse(userDataRaw) : null; 
            } catch (e) {
                console.error('Error parsing userData:', e);
                alert('Error: Unable to get user information. Please try logging in again.');
                return;
            }
            
            if (!userData || !userData.userId) {
                alert('Error: User information not found. Please try logging in again.');
                return;
            }
            
            const userId = userData.userId;
            
            // Disable submit button
            const submitBtn = this.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Changing Password...';
            submitBtn.disabled = true;
            
            try {
                const response = await fetch(`http://localhost:3001/api/doctor/${userId}/change-password`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        currentPassword: currentPassword,
                        newPassword: newPassword
                    })
                });
                
                if (response.ok) {
                    const result = await response.json();
                    alert('Password changed successfully!');
                    closePrivacySecurityModal();
                } else {
                    const error = await response.json();
                    alert('Error changing password: ' + (error.message || 'Unknown error'));
                }
            } catch (error) {
                console.error('Error changing password:', error);
                alert('Error changing password. Please check if the server is running and try again.');
            } finally {
                // Re-enable submit button
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            }
        });
    }
});

// Mark payment as paid (for cash payments)
window.markPaymentAsPaid = async function(paymentId, appointmentId) {
    if (!confirm('Mark this cash payment as paid? The patient has paid at the clinic.')) {
        return;
    }
    
    try {
        const response = await fetch(`http://localhost:3001/api/payments/${paymentId}/mark-paid`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Failed to mark payment as paid');
        }
        
        const result = await response.json();
        console.log('Payment marked as paid:', result);
        
        // Reload appointments to show updated status
        const userData = JSON.parse(localStorage.getItem('userData'));
        if (userData && userData.userId) {
            // Reload the appointments
            await loadAppointments(userData.userId);
        }
        
        alert('Payment marked as paid successfully!');
        
    } catch (error) {
        console.error('Error marking payment as paid:', error);
        alert('Failed to mark payment as paid: ' + error.message);
    }
};

// Load and display doctor ratings
async function loadDoctorRatings(doctorId) {
    try {
        const response = await fetch(`http://localhost:3001/api/doctors/${doctorId}/ratings/stats`);
        const data = await response.json();
        
        if (data.success) {
            displayDoctorRatings(data.stats);
        }
    } catch (error) {
        console.error('Error loading doctor ratings:', error);
    }
}

function displayDoctorRatings(stats) {
    const ratingStatsDiv = document.getElementById('doctorRatingStats');
    if (!ratingStatsDiv) return;
    
    const averageRating = parseFloat(stats.average);
    const totalRatings = stats.total || 0;
    const distribution = stats.distribution || { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    
    // Generate star display
    const fullStars = Math.floor(averageRating);
    const hasHalfStar = (averageRating % 1) >= 0.5;
    let starsHTML = '';
    for (let i = 0; i < 5; i++) {
        if (i < fullStars) {
            starsHTML += '<i class="fas fa-star" style="color: #fbbf24; font-size: 1.2rem;"></i>';
        } else if (i === fullStars && hasHalfStar) {
            starsHTML += '<i class="fas fa-star-half-alt" style="color: #fbbf24; font-size: 1.2rem;"></i>';
        } else {
            starsHTML += '<i class="far fa-star" style="color: #e2e8f0; font-size: 1.2rem;"></i>';
        }
    }
    
    const totalRatingsCount = Object.values(distribution).reduce((a, b) => a + b, 0);
    
    if (totalRatings === 0) {
        ratingStatsDiv.innerHTML = `
            <div style="text-align: center; padding: 1rem; color: #64748b;">
                <i class="fas fa-star" style="font-size: 2rem; margin-bottom: 0.5rem; opacity: 0.3;"></i>
                <p style="margin: 0; font-size: 0.9rem;">No ratings yet</p>
            </div>
        `;
        return;
    }
    
    ratingStatsDiv.innerHTML = `
        <div style="display: grid; grid-template-columns: auto 1fr; gap: 1.5rem; align-items: center;">
            <div style="text-align: center;">
                <div style="font-size: 2.5rem; font-weight: 700; color: #1e293b; margin-bottom: 0.25rem;">${averageRating}</div>
                <div style="margin-bottom: 0.25rem;">
                    ${starsHTML}
                </div>
                <div style="color: #64748b; font-size: 0.85rem;">${totalRatings} ${totalRatings === 1 ? 'review' : 'reviews'}</div>
            </div>
            <div style="flex: 1;">
                ${[5, 4, 3, 2, 1].map(rating => {
                    const count = distribution[rating] || 0;
                    const percentage = totalRatingsCount > 0 ? (count / totalRatingsCount * 100) : 0;
                    return `
                        <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.4rem;">
                            <span style="min-width: 50px; color: #64748b; font-size: 0.85rem;">${rating} ⭐</span>
                            <div style="flex: 1; height: 6px; background: #e2e8f0; border-radius: 3px; overflow: hidden;">
                                <div style="height: 100%; width: ${percentage}%; background: #fbbf24; transition: width 0.3s ease;"></div>
                            </div>
                            <span style="min-width: 30px; text-align: right; color: #64748b; font-size: 0.8rem;">${count}</span>
                        </div>
                    `;
                }).join('')}
            </div>
        </div>
    `;
}

// Load all doctor appointments (both upcoming and previous)
async function loadAllDoctorAppointments(doctorId) {
    try {
        // Use the doctor-specific endpoint that includes patient information
        const response = await fetch(`http://localhost:3001/api/doctor/${doctorId}/appointments`);
        if (!response.ok) {
            throw new Error('Failed to load appointments');
        }
        
        const appointments = await response.json();
        console.log('Loaded appointments for doctor:', appointments);
        displayAllDoctorAppointments(appointments);
        
    } catch (error) {
        console.error('Error loading appointments:', error);
        const upcomingContainer = document.getElementById('doctorUpcomingAppointments');
        const previousContainer = document.getElementById('doctorPreviousAppointments');
        if (upcomingContainer) {
            upcomingContainer.innerHTML = '<p style="color: #ef4444; text-align: center; padding: 2rem;">Failed to load appointments. Please try again.</p>';
        }
        if (previousContainer) {
            previousContainer.innerHTML = '<p style="color: #ef4444; text-align: center; padding: 2rem;">Failed to load appointments. Please try again.</p>';
        }
    }
}

// Display all appointments with tabs
function displayAllDoctorAppointments(appointments) {
    const upcomingContainer = document.getElementById('doctorUpcomingAppointments');
    const previousContainer = document.getElementById('doctorPreviousAppointments');
    
    if (!upcomingContainer || !previousContainer) return;
    
    if (appointments.length === 0) {
        upcomingContainer.innerHTML = '<p style="color: #64748b; text-align: center; padding: 2rem;">No appointments scheduled.</p>';
        previousContainer.innerHTML = '<p style="color: #64748b; text-align: center; padding: 2rem;">No previous appointments.</p>';
        return;
    }
    
    // Helper function to parse appointment date and time safely
    function parseAppointmentDateTime(dateStr, timeStr) {
        if (!dateStr) return new Date();
        
        let cleanDateStr = dateStr.toString().trim();
        if (cleanDateStr.includes('T')) {
            cleanDateStr = cleanDateStr.split('T')[0];
        }
        if (cleanDateStr.includes(' ')) {
            cleanDateStr = cleanDateStr.split(' ')[0];
        }
        
        const dateParts = cleanDateStr.split('-');
        if (dateParts.length !== 3) return new Date();
        
        const year = parseInt(dateParts[0], 10);
        const month = parseInt(dateParts[1], 10);
        const day = parseInt(dateParts[2], 10);
        
        if (isNaN(year) || isNaN(month) || isNaN(day)) return new Date();
        
        let hour = 0, minute = 0, second = 0;
        
        if (timeStr) {
            let cleanTimeStr = timeStr.toString().trim();
            if (cleanTimeStr.includes('.')) {
                cleanTimeStr = cleanTimeStr.split('.')[0];
            }
            const timeParts = cleanTimeStr.split(':').map(part => parseInt(part, 10));
            hour = (timeParts[0] !== undefined && !isNaN(timeParts[0])) ? timeParts[0] : 0;
            minute = (timeParts[1] !== undefined && !isNaN(timeParts[1])) ? timeParts[1] : 0;
            second = (timeParts[2] !== undefined && !isNaN(timeParts[2])) ? timeParts[2] : 0;
        }
        
        return new Date(year, month - 1, day, hour, minute, second);
    }
    
    // Separate upcoming and previous appointments
    const now = new Date();
    const nowTimestamp = now.getTime();
    
    const upcoming = appointments.filter(apt => {
        const appointmentDateTime = parseAppointmentDateTime(apt.date, apt.time);
        const aptTimestamp = appointmentDateTime.getTime();
        return aptTimestamp > nowTimestamp;
    });
    
    const previous = appointments.filter(apt => {
        const appointmentDateTime = parseAppointmentDateTime(apt.date, apt.time);
        const aptTimestamp = appointmentDateTime.getTime();
        return aptTimestamp <= nowTimestamp;
    });
    
    // Sort upcoming by date (ascending)
    upcoming.sort((a, b) => {
        const dateA = parseAppointmentDateTime(a.date, a.time);
        const dateB = parseAppointmentDateTime(b.date, b.time);
        return dateA - dateB;
    });
    
    // Sort previous by date (descending - most recent first)
    previous.sort((a, b) => {
        const dateA = parseAppointmentDateTime(a.date, a.time);
        const dateB = parseAppointmentDateTime(b.date, b.time);
        return dateB - dateA;
    });
    
    // Display upcoming appointments
    if (upcoming.length === 0) {
        upcomingContainer.innerHTML = '<p style="color: #64748b; text-align: center; padding: 2rem;">No upcoming appointments.</p>';
    } else {
        upcomingContainer.innerHTML = upcoming.map(appointment => createDoctorAppointmentCard(appointment, true)).join('');
    }
    
    // Display previous appointments
    if (previous.length === 0) {
        previousContainer.innerHTML = '<p style="color: #64748b; text-align: center; padding: 2rem;">No previous appointments.</p>';
    } else {
        previousContainer.innerHTML = previous.map(appointment => createDoctorAppointmentCard(appointment, false)).join('');
    }
}

// Create appointment card for doctor view
function createDoctorAppointmentCard(appointment, isUpcoming) {
    const patientName = appointment.first_name && appointment.last_name 
        ? `${appointment.first_name} ${appointment.last_name}`
        : 'Patient';
    const patientEmail = appointment.email || 'No email provided';
    const patientPhone = appointment.phone || 'No phone provided';
    
    // Format date
    const dateStr = appointment.date ? appointment.date.toString().split('T')[0] : '';
    const [year, month, day] = dateStr.split('-');
    const formattedDate = dateStr ? `${month}/${day}/${year}` : 'N/A';
    
    // Format time
    const timeStr = appointment.time ? appointment.time.toString().substring(0, 8) : '';
    const formattedTime = timeStr || 'N/A';
    
    const appointmentType = appointment.appointment_type === 'online' ? 'Online' : 'In-Person';
    const typeIcon = appointment.appointment_type === 'online' ? 'fa-video' : 'fa-user-md';
    
    // Payment status
    let paymentStatusHtml = '';
    if (appointment.payment_id) {
        const paymentStatus = appointment.payment_status || 'pending';
        const statusColor = paymentStatus === 'paid' ? '#10b981' : paymentStatus === 'pending' ? '#f59e0b' : '#ef4444';
        const statusText = paymentStatus.charAt(0).toUpperCase() + paymentStatus.slice(1);
        paymentStatusHtml = `
            <div class="detail-item" style="display: flex; flex-direction: column; gap: 0.25rem;">
                <span class="detail-label" style="font-size: 0.75rem; font-weight: 600; color: #374151; text-transform: uppercase; letter-spacing: 0.05em;">Payment</span>
                <span class="detail-value" style="font-size: 0.9rem; color: ${statusColor}; font-weight: 500;">${statusText}</span>
            </div>
        `;
    }
    
    return `
        <div class="appointment-card" style="background: white; border: 2px solid #e2e8f0; border-radius: 12px; padding: 1.5rem; margin-bottom: 1rem; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
            <div class="appointment-header" style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 1rem;">
                <div class="appointment-info">
                    <h3 style="margin: 0 0 0.25rem 0; color: #1e293b; font-size: 1.1rem;">${patientName}</h3>
                    <p style="margin: 0; color: #64748b; font-size: 0.9rem;">${patientEmail}</p>
                </div>
                <span class="appointment-status status-${isUpcoming ? 'upcoming' : 'past'}" style="padding: 0.25rem 0.75rem; border-radius: 20px; font-size: 0.75rem; font-weight: 500; background: ${isUpcoming ? '#dcfce7' : '#f1f5f9'}; color: ${isUpcoming ? '#166534' : '#64748b'};">
                    ${isUpcoming ? 'Upcoming' : 'Completed'}
                </span>
            </div>
            
            <div class="appointment-details" style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 1rem;">
                <div class="detail-item" style="display: flex; flex-direction: column; gap: 0.25rem;">
                    <span class="detail-label" style="font-size: 0.75rem; font-weight: 600; color: #374151; text-transform: uppercase; letter-spacing: 0.05em;">Date</span>
                    <span class="detail-value" style="font-size: 0.9rem; color: #1e293b;">${formattedDate}</span>
                </div>
                <div class="detail-item" style="display: flex; flex-direction: column; gap: 0.25rem;">
                    <span class="detail-label" style="font-size: 0.75rem; font-weight: 600; color: #374151; text-transform: uppercase; letter-spacing: 0.05em;">Time</span>
                    <span class="detail-value" style="font-size: 0.9rem; color: #1e293b;">${formattedTime}</span>
                </div>
                <div class="detail-item" style="display: flex; flex-direction: column; gap: 0.25rem;">
                    <span class="detail-label" style="font-size: 0.75rem; font-weight: 600; color: #374151; text-transform: uppercase; letter-spacing: 0.05em;">Type</span>
                    <span class="detail-value" style="font-size: 0.9rem; color: #1e293b; display: flex; align-items: center; gap: 0.25rem;">
                        <i class="fas ${typeIcon}"></i>
                        ${appointmentType}
                    </span>
                </div>
                <div class="detail-item" style="display: flex; flex-direction: column; gap: 0.25rem;">
                    <span class="detail-label" style="font-size: 0.75rem; font-weight: 600; color: #374151; text-transform: uppercase; letter-spacing: 0.05em;">Phone</span>
                    <span class="detail-value" style="font-size: 0.9rem; color: #1e293b;">${patientPhone}</span>
                </div>
                ${paymentStatusHtml}
            </div>
            
            ${appointment.reason ? `
                <div style="margin-bottom: 1rem; padding: 0.75rem; background: #f8fafc; border-radius: 8px;">
                    <span style="font-size: 0.75rem; font-weight: 600; color: #374151; text-transform: uppercase; letter-spacing: 0.05em;">Reason</span>
                    <p style="margin: 0.5rem 0 0 0; color: #1e293b; font-size: 0.9rem;">${appointment.reason}</p>
                </div>
            ` : ''}
            
            ${!isUpcoming ? `
                <div class="appointment-actions" style="display: flex; gap: 0.5rem; margin-top: 1rem;">
                    <button class="btn-reminder" onclick="openReminderModal(${appointment.id}, '${patientName.replace(/'/g, "\\'")}', '${patientEmail}', '${dateStr}', '${formattedDate}', '${formattedTime}')" style="background: #667eea; color: white; border: none; padding: 0.5rem 1rem; border-radius: 6px; font-size: 0.875rem; cursor: pointer; transition: all 0.2s; flex: 1;">
                        <i class="fas fa-bell"></i> Set Follow-up Reminder
                    </button>
                    <button class="btn-prescription" onclick="openPrescriptionModal(${appointment.id}, ${appointment.user_id}, '${patientName.replace(/'/g, "\\'")}')" style="background: #10b981; color: white; border: none; padding: 0.5rem 1rem; border-radius: 6px; font-size: 0.875rem; cursor: pointer; transition: all 0.2s; flex: 1;">
                        <i class="fas fa-prescription"></i> Add Prescription/Remark
                    </button>
                </div>
            ` : ''}
        </div>
    `;
}

// Tab switching function for doctor appointments
window.showDoctorAppointmentTab = function(tabName) {
    const upcomingTab = document.getElementById('doctorUpcomingTab');
    const previousTab = document.getElementById('doctorPreviousTab');
    const upcomingSection = document.getElementById('doctorUpcomingSection');
    const previousSection = document.getElementById('doctorPreviousSection');
    
    if (tabName === 'upcoming') {
        if (upcomingTab) {
            upcomingTab.style.background = '#10b981';
            upcomingTab.style.color = 'white';
        }
        if (previousTab) {
            previousTab.style.background = '#f1f5f9';
            previousTab.style.color = '#64748b';
        }
        if (upcomingSection) upcomingSection.style.display = 'block';
        if (previousSection) previousSection.style.display = 'none';
    } else if (tabName === 'previous') {
        if (previousTab) {
            previousTab.style.background = '#10b981';
            previousTab.style.color = 'white';
        }
        if (upcomingTab) {
            upcomingTab.style.background = '#f1f5f9';
            upcomingTab.style.color = '#64748b';
        }
        if (previousSection) previousSection.style.display = 'block';
        if (upcomingSection) upcomingSection.style.display = 'none';
    }
};

// Reminder Modal Functions
let currentReminderAppointmentId = null;
let currentReminderPatientEmail = null;
let currentReminderAppointmentDate = null;

window.openReminderModal = function(appointmentId, patientName, patientEmail, originalDateStr, formattedDate, appointmentTime) {
    const modal = document.getElementById('reminderModal');
    if (!modal) return;
    
    currentReminderAppointmentId = appointmentId;
    currentReminderPatientEmail = patientEmail;
    currentReminderAppointmentDate = originalDateStr; // Store original YYYY-MM-DD format
    
    document.getElementById('reminderPatientName').value = patientName;
    document.getElementById('reminderAppointmentDate').value = `${formattedDate} at ${appointmentTime}`;
    document.getElementById('reminderDays').value = '';
    
    modal.style.display = 'flex';
};

window.closeReminderModal = function() {
    const modal = document.getElementById('reminderModal');
    if (modal) {
        modal.style.display = 'none';
        document.getElementById('reminderForm').reset();
        currentReminderAppointmentId = null;
        currentReminderPatientEmail = null;
        currentReminderAppointmentDate = null;
    }
};

// Handle reminder form submission
document.addEventListener('DOMContentLoaded', function() {
    const reminderForm = document.getElementById('reminderForm');
    if (reminderForm) {
        reminderForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const reminderDays = parseInt(document.getElementById('reminderDays').value);
            
            if (!reminderDays || reminderDays < 1 || reminderDays > 15) {
                alert('Please select a valid number of days (1-15).');
                return;
            }
            
            if (!currentReminderAppointmentId || !currentReminderPatientEmail) {
                alert('Error: Missing appointment information.');
                return;
            }
            
            // Get userData from localStorage
            const userDataRaw = localStorage.getItem('userData');
            let userData = null;
            try { 
                userData = userDataRaw ? JSON.parse(userDataRaw) : null; 
            } catch (e) {
                console.error('Error parsing userData:', e);
                alert('Error: Unable to get user information. Please try logging in again.');
                return;
            }
            
            if (!userData || !userData.userId) {
                alert('Error: User information not found. Please try logging in again.');
                return;
            }
            
            const doctorId = userData.userId;
            
            // Disable submit button
            const submitBtn = this.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Setting Reminder...';
            submitBtn.disabled = true;
            
            try {
                const response = await fetch(`http://localhost:3001/api/appointments/${currentReminderAppointmentId}/set-reminder`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        doctorId: doctorId,
                        patientEmail: currentReminderPatientEmail,
                        reminderDays: reminderDays,
                        appointmentDate: currentReminderAppointmentDate
                    })
                });
                
                if (response.ok) {
                    const result = await response.json();
                    alert('Reminder set successfully! The patient will receive reminder emails.');
                    closeReminderModal();
                    // Reload appointments to show updated status
                    if (userData && userData.userId) {
                        loadAllDoctorAppointments(userData.userId);
                    }
                } else {
                    const error = await response.json();
                    alert('Error setting reminder: ' + (error.message || 'Unknown error'));
                }
            } catch (error) {
                console.error('Error setting reminder:', error);
                alert('Error setting reminder. Please check if the server is running and try again.');
            } finally {
                // Re-enable submit button
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            }
        });
    }
    
    // Close reminder modal when clicking outside
    const reminderModal = document.getElementById('reminderModal');
    if (reminderModal) {
        window.onclick = function(event) {
            if (event.target === reminderModal) {
                closeReminderModal();
            }
            const prescriptionModal = document.getElementById('prescriptionModal');
            if (prescriptionModal && event.target === prescriptionModal) {
                closePrescriptionModal();
            }
        };
    }
    
    // Image preview for prescription
    const prescriptionImageInput = document.getElementById('prescriptionImage');
    if (prescriptionImageInput) {
        prescriptionImageInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    const preview = document.getElementById('prescriptionImagePreview');
                    const previewImg = document.getElementById('prescriptionImagePreviewImg');
                    if (preview && previewImg) {
                        previewImg.src = e.target.result;
                        preview.style.display = 'block';
                    }
                };
                reader.readAsDataURL(file);
            } else {
                const preview = document.getElementById('prescriptionImagePreview');
                if (preview) {
                    preview.style.display = 'none';
                }
            }
        });
    }
    
    // Handle prescription form submission
    const prescriptionForm = document.getElementById('prescriptionForm');
    if (prescriptionForm) {
        prescriptionForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            // Get userData from localStorage
            const userDataRaw = localStorage.getItem('userData');
            let userData = null;
            try { 
                userData = userDataRaw ? JSON.parse(userDataRaw) : null; 
            } catch (e) {
                console.error('Error parsing userData:', e);
                alert('Error: Unable to get user information. Please try logging in again.');
                return;
            }
            
            if (!userData || !userData.userId) {
                alert('Error: User information not found. Please try logging in again.');
                return;
            }
            
            const doctorId = userData.userId;
            const appointmentId = currentPrescriptionAppointmentId;
            const patientId = currentPrescriptionPatientId;
            
            if (!appointmentId || !patientId) {
                alert('Error: Missing appointment information.');
                return;
            }
            
            // Collect form data
            const formData = new FormData();
            formData.append('doctorId', doctorId);
            formData.append('patientId', patientId);
            formData.append('appointmentId', appointmentId);
            formData.append('remarks', document.getElementById('prescriptionRemarks').value || '');
            
            // Image file
            const imageFile = document.getElementById('prescriptionImage').files[0];
            if (imageFile) {
                formData.append('prescriptionImage', imageFile);
            }
            
            // Disable submit button
            const submitBtn = this.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';
            submitBtn.disabled = true;
            
            try {
                const response = await fetch(`http://localhost:3001/api/prescriptions`, {
                    method: 'POST',
                    body: formData
                });
                
                if (response.ok) {
                    const result = await response.json();
                    alert('Prescription saved successfully!');
                    closePrescriptionModal();
                    // Reload appointments to show updated status
                    if (userData && userData.userId) {
                        loadAllDoctorAppointments(userData.userId);
                    }
                } else {
                    const error = await response.json();
                    alert('Error saving prescription: ' + (error.message || 'Unknown error'));
                }
            } catch (error) {
                console.error('Error saving prescription:', error);
                alert('Error saving prescription. Please check if the server is running and try again.');
            } finally {
                // Re-enable submit button
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            }
        });
    }
});

// Prescription Modal Variables
let currentPrescriptionAppointmentId = null;
let currentPrescriptionPatientId = null;

window.openPrescriptionModal = function(appointmentId, patientId, patientName) {
    const modal = document.getElementById('prescriptionModal');
    if (!modal) return;
    
    currentPrescriptionAppointmentId = appointmentId;
    currentPrescriptionPatientId = patientId;
    
    document.getElementById('prescriptionPatientName').value = patientName;
    document.getElementById('prescriptionForm').reset();
    const preview = document.getElementById('prescriptionImagePreview');
    if (preview) preview.style.display = 'none';
    
    modal.style.display = 'flex';
};

window.closePrescriptionModal = function() {
    const modal = document.getElementById('prescriptionModal');
    if (modal) {
        modal.style.display = 'none';
        document.getElementById('prescriptionForm').reset();
        const preview = document.getElementById('prescriptionImagePreview');
        if (preview) preview.style.display = 'none';
        currentPrescriptionAppointmentId = null;
        currentPrescriptionPatientId = null;
    }
};
