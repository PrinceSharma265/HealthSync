'use strict';

document.addEventListener('DOMContentLoaded', function() {
    // Simple hamburger menu toggle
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

    // Load patient data from localStorage or fetch from server
    const userDataRaw = localStorage.getItem('userData');
    let userData = null;
    try { userData = userDataRaw ? JSON.parse(userDataRaw) : null; } catch (_) {}
    
    // Verify this is actually a patient account
    if (userData && userData.profileType !== 'patient') {
        console.log('Not a patient account, redirecting to login');
        localStorage.clear();
        window.location.href = 'login.html';
        return;
    }
    
    console.log('Loaded userData from localStorage:', userData);
    console.log('User data includes:', {
        firstName: userData?.firstName,
        lastName: userData?.lastName,
        email: userData?.email,
        phone: userData?.phone,
        gender: userData?.gender,
        age: userData?.age,
        dateOfBirth: userData?.dateOfBirth
    });

    const patientName = document.getElementById('patientName');
    const patientEmail = document.getElementById('patientEmail');
    const patientPhone = document.getElementById('patientPhone');
    const patientDob = document.getElementById('patientDob');
    const patientDobRow = document.getElementById('patientDobRow');

    // Function to display user data
    function displayUserData(data) {
        console.log('Displaying user data:', data);
        const fullName = [data.firstName, data.lastName].filter(Boolean).join(' ');
        console.log('Full name:', fullName);
        console.log('Email:', data.email);
        console.log('Phone:', data.phone);
        console.log('Gender:', data.gender);
        console.log('Age:', data.age);
        console.log('Date of Birth:', data.dateOfBirth);
        
        const patientDob = document.getElementById('patientDob');
        const patientDobRow = document.getElementById('patientDobRow');
        const patientAge = document.getElementById('patientAge');
        const patientAgeRow = document.getElementById('patientAgeRow');
        const patientGender = document.getElementById('patientGender');
        const patientGenderRow = document.getElementById('patientGenderRow');
        
        console.log('Found elements:', {
            patientDob: !!patientDob,
            patientDobRow: !!patientDobRow,
            patientAge: !!patientAge,
            patientAgeRow: !!patientAgeRow,
            patientGender: !!patientGender,
            patientGenderRow: !!patientGenderRow
        });
        
        if (patientName) {
            patientName.textContent = fullName || '-';
            console.log('Set patientName to:', patientName.textContent);
        }
        if (patientEmail) {
            patientEmail.textContent = data.email || '-';
            console.log('Set patientEmail to:', patientEmail.textContent);
        }
        if (patientPhone) {
            patientPhone.textContent = data.phone || '-';
            console.log('Set patientPhone to:', patientPhone.textContent);
        }
        
        // Display Date of Birth
        if (data.dateOfBirth) {
            if (patientDob) {
                try {
                    // Format the date for display
                    const dobDate = new Date(data.dateOfBirth);
                    if (!isNaN(dobDate.getTime())) {
                        const formattedDate = dobDate.toLocaleDateString('en-US', { 
                            year: 'numeric', 
                            month: 'long', 
                            day: 'numeric' 
                        });
                        patientDob.textContent = formattedDate;
                        console.log('Set patientDob to:', formattedDate);
                    } else {
                        patientDob.textContent = data.dateOfBirth;
                    }
                } catch (e) {
                    patientDob.textContent = data.dateOfBirth;
                }
            }
            if (patientDobRow) {
                patientDobRow.style.display = 'flex';
                console.log('Showing DOB row');
            }
        }
        
        // Display Age
        if (data.age) {
            if (patientAge) {
                patientAge.textContent = data.age + ' years';
                console.log('Set patientAge to:', data.age + ' years');
            }
            if (patientAgeRow) {
                patientAgeRow.style.display = 'flex';
                console.log('Showing Age row');
            }
        } else if (data.dateOfBirth) {
            // Calculate age from DOB if age is not provided
            try {
                const dobDate = new Date(data.dateOfBirth);
                if (!isNaN(dobDate.getTime())) {
                    const today = new Date();
                    let calculatedAge = today.getFullYear() - dobDate.getFullYear();
                    const monthDiff = today.getMonth() - dobDate.getMonth();
                    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dobDate.getDate())) {
                        calculatedAge--;
                    }
                    if (patientAge) {
                        patientAge.textContent = calculatedAge + ' years';
                        console.log('Set calculated age to:', calculatedAge + ' years');
                    }
                    if (patientAgeRow) {
                        patientAgeRow.style.display = 'flex';
                        console.log('Showing Age row (calculated)');
                    }
                }
            } catch (e) {
                console.error('Error calculating age:', e);
            }
        }
        
        // Display Gender
        if (data.gender) {
            if (patientGender) {
                const genderText = data.gender.charAt(0).toUpperCase() + data.gender.slice(1);
                patientGender.textContent = genderText;
                console.log('Set patientGender to:', genderText);
            }
            if (patientGenderRow) {
                patientGenderRow.style.display = 'flex';
                console.log('Showing Gender row');
            }
        }
    }

    // Always try to fetch latest data from server if we have userId
    // But only if profilePicture is not already in localStorage (to avoid overwriting after upload)
    if (userData && userData.userId) {
        // If we just uploaded a profile picture, don't fetch immediately
        // Otherwise, fetch latest data from server
        if (!userData.profilePicture) {
            console.log('Fetching latest user data from server...');
            fetchUserDataFromServer(userData.userId);
        } else {
            // We have profilePicture, but still fetch to get latest data (it will preserve profilePicture)
            console.log('Fetching latest user data from server (with existing profile picture)...');
            fetchUserDataFromServer(userData.userId);
        }
    } else if (userData && userData.firstName && userData.lastName) {
        // Fallback to localStorage if no userId
        displayUserData(userData);
    } else {
        // If no localStorage data, try to fetch from server
        console.log('No user data in localStorage, please login again');
        // You could redirect to login page here if needed
    }

    // Function to fetch user data from server
    async function fetchUserDataFromServer(userId) {
        try {
            // Try the patient endpoint first, then fallback to user endpoint
            let response = await fetch(`http://localhost:3001/api/patient/${userId}`);
            if (!response.ok) {
                // Fallback to generic user endpoint
                response = await fetch(`http://localhost:3001/api/user/${userId}`);
            }
            
            if (response.ok) {
                const serverUserData = await response.json();
                console.log('Fetched user data from server:', serverUserData);
                
                // Preserve profilePicture from localStorage if server doesn't have it yet
                // (in case of race condition where upload just happened)
                if (userData && userData.profilePicture && !serverUserData.profilePicture) {
                    console.log('Preserving profilePicture from localStorage:', userData.profilePicture);
                    serverUserData.profilePicture = userData.profilePicture;
                }
                
                // Update localStorage with complete data
                localStorage.setItem('userData', JSON.stringify(serverUserData));
                
                // Update the userData variable
                userData = serverUserData;
                
                // Display the data
                displayUserData(serverUserData);
                
                // Load profile picture after server data is fetched
                loadProfilePicture(serverUserData);
            } else {
                console.error('Failed to fetch user data from server:', response.status);
                if (userData) {
                    displayUserData(userData);
                }
            }
        } catch (error) {
            console.error('Error fetching user data:', error);
            if (userData) {
                displayUserData(userData);
            }
        }
    }

    // Avatar display - load from server data
    const avatarImg = document.getElementById('patientAvatar');
    const avatarPlaceholder = document.getElementById('avatarPlaceholder');
    const avatarInput = document.getElementById('avatarInput');
    const changeAvatarBtn = document.getElementById('changeAvatarBtn');
    const removeAvatarBtn = document.getElementById('removeAvatarBtn');

    // Function to load profile picture
    function loadProfilePicture(data) {
        console.log('Loading profile picture. data.profilePicture:', data?.profilePicture);
        if (data && data.profilePicture && avatarImg && avatarPlaceholder) {
            const profilePicUrl = `http://localhost:3001${data.profilePicture}`;
            console.log('Setting profile picture URL:', profilePicUrl);
            avatarImg.src = profilePicUrl;
            avatarImg.style.display = 'block';
            avatarPlaceholder.style.display = 'none';
            if (removeAvatarBtn) removeAvatarBtn.style.display = 'block';
            
            // Handle image load error
            avatarImg.onerror = function() {
                console.error('Failed to load profile picture:', profilePicUrl);
                avatarImg.style.display = 'none';
                avatarPlaceholder.style.display = 'flex';
                if (removeAvatarBtn) removeAvatarBtn.style.display = 'none';
            };
        } else if (avatarImg && avatarPlaceholder) {
            // Fallback to localStorage if server data not available
            const savedAvatar = localStorage.getItem('patientAvatar');
            if (savedAvatar) {
                avatarImg.src = savedAvatar;
                avatarImg.style.display = 'block';
                avatarPlaceholder.style.display = 'none';
                if (removeAvatarBtn) removeAvatarBtn.style.display = 'block';
            } else {
                // No profile picture available
                avatarImg.style.display = 'none';
                avatarPlaceholder.style.display = 'flex';
                if (removeAvatarBtn) removeAvatarBtn.style.display = 'none';
            }
        }
    }

    // Load profile picture initially (will be updated when server data is fetched)
    if (userData) {
        loadProfilePicture(userData);
    }

    if (changeAvatarBtn && avatarInput) {
        changeAvatarBtn.addEventListener('click', function(e) {
            e.preventDefault();
            avatarInput.click();
        });
        avatarInput.addEventListener('change', async function() {
            const file = avatarInput.files && avatarInput.files[0];
            if (!file) return;
            
            // Validate file type
            if (!file.type.startsWith('image/')) {
                alert('Please select a valid image file.');
                return;
            }
            
            // Validate file size (max 5MB)
            if (file.size > 5 * 1024 * 1024) {
                alert('Image size must be less than 5MB.');
                return;
            }
            
            // Show preview immediately
            const reader = new FileReader();
            reader.onload = function(ev) {
                const dataUrl = ev.target && ev.target.result;
                if (typeof dataUrl === 'string') {
                    if (avatarImg && avatarPlaceholder) {
                        avatarImg.src = dataUrl;
                        avatarImg.style.display = 'block';
                        avatarPlaceholder.style.display = 'none';
                    }
                    if (removeAvatarBtn) removeAvatarBtn.style.display = 'block';
                }
            };
            reader.readAsDataURL(file);
            
            // Upload to server
            try {
                const userData = JSON.parse(localStorage.getItem('userData'));
                if (!userData || !userData.userId) {
                    alert('User data not found. Please log in again.');
                    return;
                }
                
                const formData = new FormData();
                formData.append('profilePicture', file);
                formData.append('firstName', userData.firstName || '');
                formData.append('lastName', userData.lastName || '');
                formData.append('email', userData.email || '');
                formData.append('phone', userData.phone || '');
                formData.append('gender', userData.gender || '');
                formData.append('age', userData.age || '');
                formData.append('dateOfBirth', userData.dateOfBirth || '');
                
                const response = await fetch(`http://localhost:3001/api/patient/${userData.userId}/update`, {
                    method: 'PUT',
                    body: formData
                });
                
                if (!response.ok) {
                    const errorData = await response.json();
                    throw new Error(errorData.message || 'Failed to upload profile picture');
                }
                
                const result = await response.json();
                console.log('Profile picture uploaded:', result);
                
                // Update localStorage with server response
                if (result.patient) {
                    const updatedUserData = {
                        ...userData,
                        profilePicture: result.patient.profilePicture
                    };
                    localStorage.setItem('userData', JSON.stringify(updatedUserData));
                    
                    // Update the global userData variable
                    userData = updatedUserData;
                    
                    // Update the image source to use server path and ensure it's displayed
                    if (result.patient.profilePicture) {
                        const profilePicUrl = `http://localhost:3001${result.patient.profilePicture}`;
                        if (avatarImg && avatarPlaceholder) {
                            avatarImg.src = profilePicUrl;
                            avatarImg.style.display = 'block';
                            avatarPlaceholder.style.display = 'none';
                            if (removeAvatarBtn) removeAvatarBtn.style.display = 'block';
                        }
                    }
                }
                
                console.log('Profile picture updated successfully!');
            } catch (error) {
                console.error('Error uploading profile picture:', error);
                alert('Failed to upload profile picture: ' + error.message);
                // Revert to placeholder on error
                if (avatarImg && avatarPlaceholder) {
                    avatarImg.style.display = 'none';
                    avatarPlaceholder.style.display = 'flex';
                }
            }
        });
    }

    // Remove avatar functionality
    if (removeAvatarBtn) {
        removeAvatarBtn.addEventListener('click', async function(e) {
            e.preventDefault();
            
            if (!confirm('Are you sure you want to remove your profile picture?')) {
                return;
            }
            
            try {
                const userData = JSON.parse(localStorage.getItem('userData'));
                if (!userData || !userData.userId) {
                    alert('User data not found. Please log in again.');
                    return;
                }
                
                const formData = new FormData();
                formData.append('removeProfilePicture', 'true');
                formData.append('firstName', userData.firstName || '');
                formData.append('lastName', userData.lastName || '');
                formData.append('email', userData.email || '');
                formData.append('phone', userData.phone || '');
                formData.append('gender', userData.gender || '');
                formData.append('age', userData.age || '');
                formData.append('dateOfBirth', userData.dateOfBirth || '');
                
                const response = await fetch(`http://localhost:3001/api/patient/${userData.userId}/update`, {
                    method: 'PUT',
                    body: formData
                });
                
                if (!response.ok) {
                    throw new Error('Failed to remove profile picture');
                }
                
                const result = await response.json();
                
                // Update localStorage
                if (result.patient) {
                    const updatedUserData = {
                        ...userData,
                        profilePicture: null
                    };
                    localStorage.setItem('userData', JSON.stringify(updatedUserData));
                }
                
                localStorage.removeItem('patientAvatar');
                if (avatarImg && avatarPlaceholder) {
                    avatarImg.style.display = 'none';
                    avatarPlaceholder.style.display = 'flex';
                }
                removeAvatarBtn.style.display = 'none';
                
                console.log('Profile picture removed successfully!');
            } catch (error) {
                console.error('Error removing profile picture:', error);
                alert('Failed to remove profile picture. Please try again.');
            }
        });
    }

    // Search doctors - fetch from backend and render with Book button
    const searchBtn = document.getElementById('searchBtn');
    const searchInput = document.getElementById('doctorSearch');
    const results = document.getElementById('searchResults');
    
    // Load doctors function
    async function loadDoctors() {
            try {
                const resp = await fetch('http://localhost:3001/api/doctors');
            if (!resp.ok) throw new Error('Failed to fetch doctors');
            const doctors = await resp.json();
            displayDoctors(doctors);
        } catch (err) {
            console.error('Error loading doctors:', err);
            results.innerHTML = '<p style="color:#ef4444;">Failed to load doctors. Please try again.</p>';
        }
    }
    
    // Display doctors function
    function displayDoctors(doctors) {
        if (doctors.length === 0) {
            results.innerHTML = '<p style="color:#64748b; text-align:center; padding:2rem;">No doctors available at the moment.</p>';
                    return;
                }
        
        results.innerHTML = doctors.map(doctor => {
            const ratingStats = doctor.rating_stats || { average: '0.0', total: 0 };
            const averageRating = parseFloat(ratingStats.average);
            const totalRatings = ratingStats.total || 0;
            
            // Generate star display
            const fullStars = Math.floor(averageRating);
            const hasHalfStar = (averageRating % 1) >= 0.5;
            let starsHTML = '';
            for (let i = 0; i < 5; i++) {
                if (i < fullStars) {
                    starsHTML += '<i class="fas fa-star" style="color: #fbbf24;"></i>';
                } else if (i === fullStars && hasHalfStar) {
                    starsHTML += '<i class="fas fa-star-half-alt" style="color: #fbbf24;"></i>';
                } else {
                    starsHTML += '<i class="far fa-star" style="color: #e2e8f0;"></i>';
                }
            }
            
            return `
            <div class="feature-card" style="text-align:left; cursor:pointer;" onclick="viewDoctorProfile(${doctor.id})">
                        <div style="display:flex; align-items:center; gap:0.75rem; margin-bottom:0.5rem;">
                            <div style="width:48px; height:48px; border-radius:50%; overflow:hidden; background:#f8fafc; display:flex; align-items:center; justify-content:center; border:2px solid #e2e8f0;">
                                ${doctor.profile_picture ? 
                                    `<img src="http://localhost:3001${doctor.profile_picture}" alt="${doctor.name}" style="width:100%; height:100%; object-fit:cover;" />` :
                                    `<div style="font-size:1.2rem; color:#9ca3af;"><i class="fas fa-user-md"></i></div>`
                                }
                            </div>
                            <div style="flex:1;">
                        <div style="font-weight:700; color:#1e293b;">${doctor.name}</div>
                        <div style="color:#64748b; font-size:0.9rem; margin-bottom:0.25rem;">${doctor.specialization || ''} • ${doctor.address || ''}</div>
                        ${totalRatings > 0 ? `
                            <div style="display:flex; align-items:center; gap:0.5rem; margin-top:0.25rem;">
                                <div style="display:flex; gap:0.1rem; font-size:0.85rem;">
                                    ${starsHTML}
                                </div>
                                <span style="color:#64748b; font-size:0.85rem; font-weight:600;">${averageRating}</span>
                                <span style="color:#94a3b8; font-size:0.75rem;">(${totalRatings} ${totalRatings === 1 ? 'review' : 'reviews'})</span>
                            </div>
                        ` : '<div style="color:#94a3b8; font-size:0.75rem; margin-top:0.25rem;">No ratings yet</div>'}
                            </div>
                        </div>
                <button class="btn btn-primary" data-book="${doctor.id}" onclick="event.stopPropagation(); bookAppointment(${doctor.id}, '${doctor.name}')">
                    <i class="fas fa-calendar-plus"></i> Book appointment
                </button>
                    </div>
                `;
        }).join('');
    }
    
    // Global functions for doctor interaction
    window.viewDoctorProfile = function(doctorId) {
        // Redirect to doctor profile page
        window.location.href = `doctor-profile.html?id=${doctorId}`;
    };
    
    window.bookAppointment = function(doctorId, doctorName) {
        // Redirect to appointment booking page
        window.location.href = `book-appointment.html?doctorId=${doctorId}&doctorName=${encodeURIComponent(doctorName)}`;
    };
    
    // Initialize search interface
    function initializeSearch() {
        // Show search prompt initially
        results.innerHTML = `
            <div style="text-align: center; padding: 3rem 1rem; color: #64748b;">
                <i class="fas fa-search" style="font-size: 3rem; margin-bottom: 1rem; opacity: 0.5;"></i>
                <h3 style="margin-bottom: 0.5rem; color: #374151;">Find Your Doctor</h3>
                <p style="margin-bottom: 1.5rem;">Search by doctor name, specialty, or location</p>
                <div style="display: flex; gap: 0.5rem; justify-content: center; flex-wrap: wrap;">
                    <span class="search-tag" onclick="searchBySpecialty('cardiology')">Cardiology</span>
                    <span class="search-tag" onclick="searchBySpecialty('dermatology')">Dermatology</span>
                    <span class="search-tag" onclick="searchBySpecialty('neurology')">Neurology</span>
                    <span class="search-tag" onclick="searchBySpecialty('pediatrics')">Pediatrics</span>
                    <span class="search-tag" onclick="searchBySpecialty('orthopedics')">Orthopedics</span>
                </div>
            </div>
        `;
        
        // Add CSS for search tags
        const style = document.createElement('style');
        style.textContent = `
            .search-tag {
                background: #f1f5f9;
                color: #475569;
                padding: 0.5rem 1rem;
                border-radius: 20px;
                cursor: pointer;
                transition: all 0.2s;
                font-size: 0.875rem;
                border: 1px solid #e2e8f0;
            }
            .search-tag:hover {
                background: #3b82f6;
                color: white;
                border-color: #3b82f6;
            }
        `;
        document.head.appendChild(style);
    }
    
    // Global function for specialty search
    window.searchBySpecialty = function(specialty) {
        searchInput.value = specialty;
        performSearch();
    };

    // Global function to show checkup section
    window.showCheckupSection = function() {
        console.log('Showing checkup section...');
        navigateToSection('checkup');
    };

    // Tab switching function
    window.showAppointmentTab = function(tabName) {
        console.log('Switching to tab:', tabName);
        
        // Update tab buttons
        const upcomingTab = document.getElementById('upcomingTab');
        const previousTab = document.getElementById('previousTab');
        const upcomingSection = document.getElementById('upcomingSection');
        const previousSection = document.getElementById('previousSection');
        
        if (tabName === 'upcoming') {
            // Update button styles
            upcomingTab.style.background = '#10b981';
            upcomingTab.style.color = 'white';
            previousTab.style.background = '#f1f5f9';
            previousTab.style.color = '#64748b';
            
            // Show/hide sections
            upcomingSection.style.display = 'block';
            previousSection.style.display = 'none';
        } else if (tabName === 'previous') {
            // Update button styles
            previousTab.style.background = '#10b981';
            previousTab.style.color = 'white';
            upcomingTab.style.background = '#f1f5f9';
            upcomingTab.style.color = '#64748b';
            
            // Show/hide sections
            previousSection.style.display = 'block';
            upcomingSection.style.display = 'none';
        }
    };
    
    // Perform search function
    async function performSearch() {
        const q = searchInput.value.trim();
        if (!q) {
            initializeSearch();
            return;
        }
        
        try {
            results.innerHTML = '<div style="text-align: center; padding: 2rem;"><i class="fas fa-spinner fa-spin" style="font-size: 2rem; color: #3b82f6;"></i><p style="margin-top: 1rem; color: #64748b;">Searching doctors...</p></div>';
            
            const resp = await fetch('http://localhost:3001/api/doctors');
            if (!resp.ok) throw new Error('Failed to fetch doctors');
            
            const doctors = await resp.json();
            
            // Split query into individual terms (words)
            const searchTerms = q.toLowerCase().split(/\s+/).filter(term => term.length > 0);
            
            const filtered = doctors.filter(d => {
                // Get all searchable text fields for this doctor
                const name = (d.name || '').toLowerCase();
                const spec = (d.specialization || '').toLowerCase();
                const addr = (d.address || '').toLowerCase();
                const allText = `${name} ${spec} ${addr}`;
                
                // Check if ALL search terms match somewhere in the doctor's data
                // Each term can match any field (name, specialization, or address)
                return searchTerms.every(term => {
                    return name.includes(term) || spec.includes(term) || addr.includes(term);
                });
            });
            
            if (filtered.length === 0) {
                results.innerHTML = `
                    <div style="text-align: center; padding: 3rem 1rem; color: #64748b;">
                        <i class="fas fa-user-md" style="font-size: 3rem; margin-bottom: 1rem; opacity: 0.5;"></i>
                        <h3 style="margin-bottom: 0.5rem; color: #374151;">No Doctors Found</h3>
                        <p style="margin-bottom: 1rem;">No doctors match your search for "${q}"</p>
                        <button class="btn btn-outline" onclick="searchInput.value=''; initializeSearch();">Clear Search</button>
                    </div>
                `;
                return;
            }
            
            displayDoctors(filtered);
            
        } catch (error) {
            console.error('Search error:', error);
            results.innerHTML = '<p style="color: #ef4444; text-align: center; padding: 2rem;">Failed to search doctors. Please try again.</p>';
        }
    }
    
    // Initialize search interface
    initializeSearch();
    
    if (searchBtn && searchInput && results) {
        searchBtn.addEventListener('click', performSearch);
        
        // Search as you type (with debounce)
        let searchTimeout;
        searchInput.addEventListener('input', function() {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                performSearch();
            }, 300);
        });
        
        // Search on Enter key
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                performSearch();
            }
        });
    }


    // Appointment Management Functions
    let currentRescheduleId = null;

    // Load patient appointments - Global function
    window.loadPatientAppointments = async function() {
        console.log('Loading patient appointments...');
        console.log('User data:', userData);
        
        const upcomingContainer = document.getElementById('upcomingAppointments');
        const previousContainer = document.getElementById('previousAppointments');
        
        if (!upcomingContainer || !previousContainer) {
            console.log('Containers not found');
            return;
        }

        // Show loading state
        upcomingContainer.innerHTML = `
            <div class="loading-state">
                <i class="fas fa-spinner fa-spin"></i>
                <p>Loading appointments...</p>
            </div>
        `;
        previousContainer.innerHTML = '';

        // If no user data, show empty state
        if (!userData || !userData.userId) {
            console.log('No user data available');
            upcomingContainer.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-exclamation-triangle"></i>
                    <h3>Please log in</h3>
                    <p>You need to be logged in to view your appointments.</p>
                </div>
            `;
            previousContainer.innerHTML = '';
            return;
        }

        try {
            console.log('Fetching appointments for user ID:', userData.userId);
            const response = await fetch(`http://localhost:3001/api/patient/${userData.userId}/appointments`);
            console.log('Response status:', response.status);
            
            if (!response.ok) {
                const errorText = await response.text();
                console.error('Response error:', errorText);
                throw new Error(`Failed to load appointments: ${response.status}`);
            }

            const appointments = await response.json();
            console.log('Fetched appointments:', appointments);
            
            if (appointments.length === 0) {
                // Show empty state for no appointments
                upcomingContainer.innerHTML = `
                    <div class="empty-state">
                        <i class="fas fa-calendar-times"></i>
                        <h3>No appointments scheduled</h3>
                        <p>You don't have any appointments yet. Book one to get started!</p>
                    </div>
                `;
                previousContainer.innerHTML = `
                    <div class="empty-state">
                        <i class="fas fa-history"></i>
                        <h3>No previous appointments</h3>
                        <p>Your appointment history will appear here.</p>
                    </div>
                `;
            } else {
                displayPatientAppointments(appointments);
            }

        } catch (error) {
            console.error('Error loading appointments:', error);
            upcomingContainer.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-exclamation-triangle"></i>
                    <h3>Unable to load appointments</h3>
                    <p>Please check your connection and try again.</p>
                </div>
            `;
            previousContainer.innerHTML = '';
        }
    }

    // Show sample appointments for testing
    function showSampleAppointments() {
        const upcomingContainer = document.getElementById('upcomingAppointments');
        const previousContainer = document.getElementById('previousAppointments');
        
        if (!upcomingContainer || !previousContainer) return;

        // Sample upcoming appointments
        const upcomingAppointments = [
            {
                id: 1,
                first_name: 'John',
                last_name: 'Smith',
                email: 'john.smith@hospital.com',
                phone: '555-0123',
                date: '2024-01-15',
                time: '10:00:00',
                reason: 'Regular checkup'
            },
            {
                id: 2,
                first_name: 'Sarah',
                last_name: 'Johnson',
                email: 'sarah.johnson@clinic.com',
                phone: '555-0456',
                date: '2024-01-20',
                time: '14:30:00',
                reason: 'Follow-up consultation'
            }
        ];

        // Sample previous appointments
        const previousAppointments = [
            {
                id: 3,
                first_name: 'Michael',
                last_name: 'Brown',
                email: 'michael.brown@medical.com',
                phone: '555-0789',
                date: '2023-12-10',
                time: '09:00:00',
                reason: 'Annual physical'
            }
        ];

        // Display upcoming appointments
        if (upcomingAppointments.length === 0) {
            upcomingContainer.innerHTML = `
                <div class="empty-state" style="padding: 2rem 1rem;">
                    <i class="fas fa-calendar-check" style="font-size: 2rem; margin-bottom: 0.5rem; opacity: 0.5;"></i>
                    <p style="margin: 0; color: #64748b;">No upcoming appointments</p>
                </div>
            `;
        } else {
            upcomingContainer.innerHTML = upcomingAppointments.map(appointment => createAppointmentCard(appointment, true)).join('');
        }

        // Display previous appointments
        if (previousAppointments.length === 0) {
            previousContainer.innerHTML = `
                <div class="empty-state" style="padding: 2rem 1rem;">
                    <i class="fas fa-history" style="font-size: 2rem; margin-bottom: 0.5rem; opacity: 0.5;"></i>
                    <p style="margin: 0; color: #64748b;">No previous appointments</p>
                </div>
            `;
        } else {
            previousContainer.innerHTML = previousAppointments.map(appointment => createAppointmentCard(appointment, false)).join('');
        }
    }

    // Helper function to parse appointment date and time safely
    function parseAppointmentDateTime(dateStr, timeStr) {
        if (!dateStr) {
            console.warn('parseAppointmentDateTime: No date provided');
            return new Date();
        }
        
        try {
            // IMPORTANT: The date from database might be in UTC format (2025-12-07T18:30:00.000Z)
            // We need to extract ONLY the date part (YYYY-MM-DD) and ignore the time/timezone
            // Then combine it with the separate time field to create a local date
            
            let cleanDateStr = dateStr.toString().trim();
            
            // Extract just the date part (YYYY-MM-DD) - ignore everything after 'T'
            if (cleanDateStr.includes('T')) {
                cleanDateStr = cleanDateStr.split('T')[0];
            }
            // Also handle space-separated dates
            if (cleanDateStr.includes(' ')) {
                cleanDateStr = cleanDateStr.split(' ')[0];
            }
            
            const dateParts = cleanDateStr.split('-');
            if (dateParts.length !== 3) {
                console.error('parseAppointmentDateTime: Invalid date format:', dateStr);
                return new Date();
            }
            
            const year = parseInt(dateParts[0], 10);
            const month = parseInt(dateParts[1], 10);
            const day = parseInt(dateParts[2], 10);
            
            if (isNaN(year) || isNaN(month) || isNaN(day) || year < 2000 || month < 1 || month > 12 || day < 1 || day > 31) {
                console.error('parseAppointmentDateTime: Invalid date components:', { year, month, day, original: dateStr });
                return new Date();
            }
            
            let hour = 0, minute = 0, second = 0;
            
            if (timeStr) {
                // Extract time part, handle various formats: "09:30:00", "09:30:00.000", "09:30", etc.
                let cleanTimeStr = timeStr.toString().trim();
                
                // Remove milliseconds if present
                if (cleanTimeStr.includes('.')) {
                    cleanTimeStr = cleanTimeStr.split('.')[0];
                }
                
                const timeParts = cleanTimeStr.split(':').map(part => parseInt(part, 10));
                hour = (timeParts[0] !== undefined && !isNaN(timeParts[0])) ? timeParts[0] : 0;
                minute = (timeParts[1] !== undefined && !isNaN(timeParts[1])) ? timeParts[1] : 0;
                second = (timeParts[2] !== undefined && !isNaN(timeParts[2])) ? timeParts[2] : 0;
                
                // Validate time components
                if (hour < 0 || hour > 23) {
                    console.warn('parseAppointmentDateTime: Invalid hour:', hour, 'setting to 0');
                    hour = 0;
                }
                if (minute < 0 || minute > 59) {
                    console.warn('parseAppointmentDateTime: Invalid minute:', minute, 'setting to 0');
                    minute = 0;
                }
                if (second < 0 || second > 59) {
                    console.warn('parseAppointmentDateTime: Invalid second:', second, 'setting to 0');
                    second = 0;
                }
            }
            
            // Create date in LOCAL timezone using the date and time components
            // This ensures we're comparing dates in the same timezone (local)
            // month is 0-indexed in JavaScript Date constructor
            const result = new Date(year, month - 1, day, hour, minute, second);
            
            // Validate the created date
            if (isNaN(result.getTime())) {
                console.error('parseAppointmentDateTime: Invalid date created from:', { dateStr, timeStr, year, month, day, hour, minute, second });
                return new Date();
            }
            
            return result;
        } catch (error) {
            console.error('parseAppointmentDateTime: Error parsing date:', error, { dateStr, timeStr });
            return new Date();
        }
    }

    // Display patient appointments
    function displayPatientAppointments(appointments) {
        console.log('Displaying appointments:', appointments);
        console.log('Appointments length:', appointments.length);
        
        const upcomingContainer = document.getElementById('upcomingAppointments');
        const previousContainer = document.getElementById('previousAppointments');
        
        console.log('Upcoming container:', upcomingContainer);
        console.log('Previous container:', previousContainer);
        
        if (!upcomingContainer || !previousContainer) {
            console.log('Containers not found');
            return;
        }
        
        // Check if containers are visible
        console.log('Upcoming container display:', window.getComputedStyle(upcomingContainer).display);
        console.log('Previous container display:', window.getComputedStyle(previousContainer).display);
        console.log('Upcoming container parent display:', window.getComputedStyle(upcomingContainer.parentElement).display);

        if (appointments.length === 0) {
            console.log('No appointments to display');
            upcomingContainer.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-calendar-times"></i>
                    <h3>No appointments scheduled</h3>
                    <p>You don't have any appointments yet. Book one to get started!</p>
                </div>
            `;
            previousContainer.innerHTML = '';
            return;
        }

        // Sort appointments by date and time
        appointments.sort((a, b) => {
            // Handle ISO date format
            const dateAStr = a.date.toString();
            const dateBStr = b.date.toString();
            
            const dateA = dateAStr.includes('T') && dateAStr.includes('Z') 
                ? new Date(`${dateAStr.split('T')[0]}T${a.time}`)
                : new Date(`${a.date}T${a.time}`);
            const dateB = dateBStr.includes('T') && dateBStr.includes('Z')
                ? new Date(`${dateBStr.split('T')[0]}T${b.time}`)
                : new Date(`${b.date}T${b.time}`);
            
            return dateA - dateB;
        });

        // Separate upcoming and previous appointments
        // Use a single 'now' timestamp for all comparisons to ensure consistency
        const now = new Date();
        const nowTimestamp = now.getTime();
        
        console.log('=== APPOINTMENT FILTERING ===');
        console.log('Current time:', now.toLocaleString());
        console.log('Current timestamp:', nowTimestamp);
        console.log('Current date components:', {
            year: now.getFullYear(),
            month: now.getMonth() + 1,
            day: now.getDate(),
            hour: now.getHours(),
            minute: now.getMinutes(),
            second: now.getSeconds()
        });
        console.log('---');
        
        const upcoming = appointments.filter(apt => {
            // Parse appointment date and time using helper function
            const appointmentDateTime = parseAppointmentDateTime(apt.date, apt.time);
            const aptTimestamp = appointmentDateTime.getTime();
            
            // Compare: appointment is upcoming if it's in the future
            const isUpcoming = aptTimestamp > nowTimestamp;
            
            console.log(`Appointment ID: ${apt.id}`);
            console.log('  Raw date:', apt.date, 'Raw time:', apt.time);
            console.log('  Parsed date components:', {
                year: appointmentDateTime.getFullYear(),
                month: appointmentDateTime.getMonth() + 1,
                day: appointmentDateTime.getDate(),
                hour: appointmentDateTime.getHours(),
                minute: appointmentDateTime.getMinutes(),
                second: appointmentDateTime.getSeconds()
            });
            console.log('  Parsed timestamp:', aptTimestamp);
            console.log('  Current timestamp:', nowTimestamp);
            console.log('  Difference (ms):', aptTimestamp - nowTimestamp);
            console.log('  Is upcoming:', isUpcoming);
            console.log('  ---');
            
            return isUpcoming;
        });
        
        const previous = appointments.filter(apt => {
            // Parse appointment date and time using helper function
            const appointmentDateTime = parseAppointmentDateTime(apt.date, apt.time);
            const aptTimestamp = appointmentDateTime.getTime();
            
            // Compare: appointment is previous if it's in the past or now
            const isPrevious = aptTimestamp <= nowTimestamp;
            
            return isPrevious;
        });

        console.log('Upcoming appointments:', upcoming.length);
        console.log('Previous appointments:', previous.length);

        // Display upcoming appointments
        if (upcoming.length === 0) {
            upcomingContainer.innerHTML = `
                <div class="empty-state" style="padding: 2rem 1rem;">
                    <i class="fas fa-calendar-check" style="font-size: 2rem; margin-bottom: 0.5rem; opacity: 0.5;"></i>
                    <p style="margin: 0; color: #64748b;">No upcoming appointments</p>
                </div>
            `;
        } else {
            console.log('Rendering upcoming appointments');
            const upcomingHTML = upcoming.map(appointment => createAppointmentCard(appointment, true)).join('');
            console.log('Upcoming HTML:', upcomingHTML);
            upcomingContainer.innerHTML = upcomingHTML;
            console.log('Upcoming container after setting HTML:', upcomingContainer.innerHTML);
        }

        // Display previous appointments
        if (previous.length === 0) {
            previousContainer.innerHTML = `
                <div class="empty-state" style="padding: 2rem 1rem;">
                    <i class="fas fa-history" style="font-size: 2rem; margin-bottom: 0.5rem; opacity: 0.5;"></i>
                    <p style="margin: 0; color: #64748b;">No previous appointments</p>
                </div>
            `;
        } else {
            console.log('Rendering previous appointments');
            const previousHTML = previous.map(appointment => createAppointmentCard(appointment, false)).join('');
            console.log('Previous HTML:', previousHTML);
            previousContainer.innerHTML = previousHTML;
            console.log('Previous container after setting HTML:', previousContainer.innerHTML);
        }
    }

    // Create appointment card
    function createAppointmentCard(appointment, isUpcoming) {
        console.log('Creating appointment card for:', appointment, 'isUpcoming:', isUpcoming);
        
        // Handle cases where doctor info might not be available
        const doctorName = appointment.first_name && appointment.last_name 
            ? `Dr. ${appointment.first_name} ${appointment.last_name}`
            : appointment.doctor || 'Dr. Unknown';
        const doctorEmail = appointment.email || 'No email provided';
        const doctorPhone = appointment.phone || 'No phone provided';
        
        console.log('Doctor info:', { doctorName, doctorEmail, doctorPhone });
        
        return `
            <div class="appointment-card" style="background: white; border: 2px solid #e2e8f0; border-radius: 12px; padding: 1.5rem; margin-bottom: 1rem; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                <div class="appointment-header" style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 1rem;">
                    <div class="appointment-info">
                        <h3 style="margin: 0 0 0.25rem 0; color: #1e293b; font-size: 1.1rem;">${doctorName}</h3>
                        <p style="margin: 0; color: #64748b; font-size: 0.9rem;">${doctorEmail}</p>
                    </div>
                    <span class="appointment-status status-${isUpcoming ? 'upcoming' : 'past'}" style="padding: 0.25rem 0.75rem; border-radius: 20px; font-size: 0.75rem; font-weight: 500; background: ${isUpcoming ? '#dcfce7' : '#f1f5f9'}; color: ${isUpcoming ? '#166534' : '#64748b'};">
                        ${isUpcoming ? 'Upcoming' : 'Completed'}
                    </span>
                </div>
                
                <div class="appointment-details" style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 1rem;">
                    <div class="detail-item" style="display: flex; flex-direction: column; gap: 0.25rem;">
                        <span class="detail-label" style="font-size: 0.75rem; font-weight: 600; color: #374151; text-transform: uppercase; letter-spacing: 0.05em;">Date</span>
                        <span class="detail-value" style="font-size: 0.9rem; color: #1e293b;">${new Date(appointment.date).toLocaleDateString()}</span>
                    </div>
                    <div class="detail-item" style="display: flex; flex-direction: column; gap: 0.25rem;">
                        <span class="detail-label" style="font-size: 0.75rem; font-weight: 600; color: #374151; text-transform: uppercase; letter-spacing: 0.05em;">Time</span>
                        <span class="detail-value" style="font-size: 0.9rem; color: #1e293b;">${appointment.time}</span>
                    </div>
                    <div class="detail-item" style="display: flex; flex-direction: column; gap: 0.25rem;">
                        <span class="detail-label" style="font-size: 0.75rem; font-weight: 600; color: #374151; text-transform: uppercase; letter-spacing: 0.05em;">Type</span>
                        <span class="detail-value" style="font-size: 0.9rem; color: #1e293b; display: flex; align-items: center; gap: 0.25rem;">
                            <i class="fas fa-${appointment.appointment_type === 'online' ? 'video' : 'user-md'}"></i>
                            ${appointment.appointment_type === 'online' ? 'Online' : 'In-Person'}
                        </span>
                    </div>
                    <div class="detail-item" style="display: flex; flex-direction: column; gap: 0.25rem;">
                        <span class="detail-label" style="font-size: 0.75rem; font-weight: 600; color: #374151; text-transform: uppercase; letter-spacing: 0.05em;">Appointment ID</span>
                        <span class="detail-value" style="font-size: 0.9rem; color: #1e293b;">#${appointment.id}</span>
                    </div>
                </div>
                
                ${appointment.reason ? `
                    <div style="margin-bottom: 1rem;">
                        <span class="detail-label">Reason for Visit</span>
                        <p style="margin: 0.25rem 0 0 0; color: #64748b;">${appointment.reason}</p>
                    </div>
                ` : ''}
                
                <div class="appointment-actions" style="display: flex; gap: 0.5rem; margin-top: 1rem;">
                    ${isUpcoming ? `
                        ${appointment.appointment_type === 'online' ? `
                            <button class="btn-chat" onclick="openChat(${appointment.id})" style="background: #10b981; color: white; border: none; padding: 0.5rem 1rem; border-radius: 6px; font-size: 0.875rem; cursor: pointer; transition: all 0.2s;">
                                <i class="fas fa-comments"></i> Chat
                            </button>
                        ` : ''}
                        <button class="btn-reschedule" onclick="openRescheduleModal(${appointment.id})" style="background: #3b82f6; color: white; border: none; padding: 0.5rem 1rem; border-radius: 6px; font-size: 0.875rem; cursor: pointer; transition: all 0.2s;">
                            <i class="fas fa-calendar-alt"></i> Reschedule
                        </button>
                        <button class="btn-cancel" onclick="cancelAppointment(${appointment.id})" style="background: #ef4444; color: white; border: none; padding: 0.5rem 1rem; border-radius: 6px; font-size: 0.875rem; cursor: pointer; transition: all 0.2s;">
                            <i class="fas fa-times"></i> Cancel
                        </button>
                    ` : `
                        <div id="rating-section-${appointment.id}" style="width: 100%;">
                            <button class="btn-rate" onclick="openRatingModal(${appointment.id}, ${appointment.doctor_user_id})" style="background: #667eea; color: white; border: none; padding: 0.5rem 1rem; border-radius: 6px; font-size: 0.875rem; cursor: pointer; transition: all 0.2s;">
                                <i class="fas fa-star"></i> Rate & Review
                            </button>
                        </div>
                    `}
                </div>
            </div>
        `;
    }

    // Open chat for online appointments
    window.openChat = function(appointmentId) {
        console.log('Opening chat for appointment ID:', appointmentId);
        window.location.href = `chat.html?appointmentId=${appointmentId}`;
    };

    // Open reschedule modal
    window.openRescheduleModal = function(appointmentId) {
        try {
            console.log('Opening reschedule modal for appointment ID:', appointmentId);
            currentRescheduleId = appointmentId;
            const modal = document.getElementById('rescheduleModal');
            const form = document.getElementById('rescheduleForm');
            
            if (!modal) {
                console.error('Reschedule modal not found!');
                return;
            }
            
            if (!form) {
                console.error('Reschedule form not found!');
                return;
            }
            
            // Reset form
            form.reset();
            
            // Set minimum date to today
            const today = new Date().toISOString().split('T')[0];
            const dateInput = document.getElementById('rescheduleDate');
            if (dateInput) {
                dateInput.min = today;
            }
            
            // Store the current appointment data for use in time slot loading
            window.currentRescheduleAppointment = null;
            
            // Find and store the appointment data
            if (userData && userData.userId) {
                console.log('Fetching appointments for user:', userData.userId);
                fetch(`http://localhost:3001/api/patient/${userData.userId}/appointments`)
                    .then(response => {
                        console.log('Appointments fetch response:', response.status);
                        return response.json();
                    })
                    .then(appointments => {
                        console.log('All appointments:', appointments);
                        window.currentRescheduleAppointment = appointments.find(apt => apt.id === appointmentId);
                        console.log('Stored appointment for reschedule:', window.currentRescheduleAppointment);
                        
                        if (!window.currentRescheduleAppointment) {
                            console.error('Appointment not found with ID:', appointmentId);
                        }
                    })
                    .catch(error => {
                        console.error('Error fetching appointment data:', error);
                    });
            } else {
                console.error('User data not available:', userData);
            }
            
            // Show modal
            modal.style.display = 'block';
            console.log('Modal should be visible now');
            
            // Load time slots when modal opens
            setTimeout(() => {
                const timeSelect = document.getElementById('rescheduleTime');
                if (timeSelect) {
                    generateFallbackTimeSlots(timeSelect);
                }
            }, 500);
            
        } catch (error) {
            console.error('Error opening reschedule modal:', error);
            alert('Error opening reschedule modal: ' + error.message);
        }
    };

    // Close reschedule modal
    window.closeRescheduleModal = function() {
        const modal = document.getElementById('rescheduleModal');
        modal.style.display = 'none';
        currentRescheduleId = null;
    };

    // Cancel appointment
    window.cancelAppointment = async function(appointmentId) {
        if (!confirm('Are you sure you want to cancel this appointment? This action cannot be undone.')) {
            return;
        }

        try {
            const response = await fetch(`http://localhost:3001/api/appointments/${appointmentId}`, {
                method: 'DELETE'
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to cancel appointment');
            }

            alert('Appointment cancelled successfully');
            loadPatientAppointments(); // Reload appointments

        } catch (error) {
            console.error('Error cancelling appointment:', error);
            alert('Failed to cancel appointment. Please try again.');
        }
    };

    // Submit reschedule function
    window.submitReschedule = async function() {
        console.log('Submit reschedule called!');
        
        if (!currentRescheduleId) {
            console.error('No current reschedule ID');
            return;
        }

        const date = document.getElementById('rescheduleDate').value;
        const time = document.getElementById('rescheduleTime').value;

        console.log('Form values:', { date, time });

        if (!date || !time) {
            alert('Please select both date and time');
            return;
        }

        try {
            console.log('Submitting reschedule request:', {
                appointmentId: currentRescheduleId,
                date: date,
                time: time
            });

            const response = await fetch(`http://localhost:3001/api/appointments/${currentRescheduleId}/reschedule`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ date, time })
            });

            console.log('Reschedule response status:', response.status);

            if (!response.ok) {
                const errorData = await response.json();
                console.error('Reschedule error:', errorData);
                throw new Error(errorData.message || 'Failed to reschedule appointment');
            }

            const result = await response.json();
            console.log('Reschedule success:', result);

            alert('Appointment rescheduled successfully');
            closeRescheduleModal();
            loadPatientAppointments(); // Reload appointments

        } catch (error) {
            console.error('Error rescheduling appointment:', error);
            alert('Failed to reschedule appointment: ' + error.message);
        }
    };

    // Handle date change for time slots
    document.addEventListener('DOMContentLoaded', function() {

        // Load time slots when date changes
        const rescheduleDate = document.getElementById('rescheduleDate');
        if (rescheduleDate) {
            rescheduleDate.addEventListener('change', function() {
                console.log('Date changed in reschedule modal:', this.value);
                console.log('Current reschedule appointment:', window.currentRescheduleAppointment);
                
                // Always try to load time slots, with fallback if no appointment data
                setTimeout(() => {
                    loadRescheduleTimeSlots();
                }, 200);
            });
        } else {
            console.error('Reschedule date input not found!');
        }
    });

    // Load time slots for rescheduling
    async function loadRescheduleTimeSlots() {
        const date = document.getElementById('rescheduleDate').value;
        const timeSelect = document.getElementById('rescheduleTime');
        
        console.log('=== LOADING TIME SLOTS ===');
        console.log('Date selected:', date);
        console.log('Time select element:', timeSelect);
        
        if (!date) {
            console.log('No date selected, showing placeholder');
            timeSelect.innerHTML = '<option value="">Select a date first</option>';
            return;
        }

        // Use the stored appointment data
        const currentAppointment = window.currentRescheduleAppointment;
        
        if (!currentAppointment) {
            console.log('No appointment data available, using fallback time slots');
            generateFallbackTimeSlots(timeSelect);
            return;
        }

        console.log('Using stored appointment for reschedule:', currentAppointment);

        try {
            // Check if doctor_user_id exists
            let doctorId = currentAppointment.doctor_user_id;
            console.log('Doctor ID from appointment:', doctorId);
            
            if (!doctorId) {
                // If no doctor_user_id, generate time slots manually
                console.log('No doctor_user_id found, generating fallback time slots');
                generateFallbackTimeSlots(timeSelect);
                return;
            }

            console.log('Fetching schedule for doctor ID:', doctorId, 'date:', date);
            const scheduleResponse = await fetch(`http://localhost:3001/api/doctor/${doctorId}/schedule?date=${date}`);
            
            if (!scheduleResponse.ok) {
                console.error('Schedule API failed:', scheduleResponse.status, scheduleResponse.statusText);
                throw new Error(`Failed to load schedule: ${scheduleResponse.status}`);
            }
            
            const scheduleData = await scheduleResponse.json();
            console.log('Schedule data received:', scheduleData);

            timeSelect.innerHTML = '<option value="">Select time</option>';
            
            if (scheduleData.timeSlots && scheduleData.timeSlots.length > 0) {
                scheduleData.timeSlots.forEach(slot => {
                    const option = document.createElement('option');
                    option.value = slot.time;
                    option.textContent = slot.displayTime;
                    option.disabled = !slot.available;
                    timeSelect.appendChild(option);
                });
                console.log('Time slots loaded from API:', scheduleData.timeSlots.length);
            } else {
                console.log('No time slots from API, using fallback');
                generateFallbackTimeSlots(timeSelect);
            }

        } catch (error) {
            console.error('Error loading time slots from API:', error);
            console.log('Falling back to manual time slot generation');
            // Fallback to manual generation
            generateFallbackTimeSlots(timeSelect);
        }
    }

    // Fallback function to generate time slots when doctor_user_id is not available
    function generateFallbackTimeSlots(timeSelect) {
        console.log('Generating fallback time slots');
        console.log('Time select element:', timeSelect);
        
        if (!timeSelect) {
            console.error('Time select element not found!');
            return;
        }
        
        timeSelect.innerHTML = '<option value="">Select time</option>';
        
        // Generate time slots from 9 AM to 5 PM, 30-minute intervals
        const startHour = 9;
        const endHour = 17;
        let slotCount = 0;
        
        for (let hour = startHour; hour < endHour; hour++) {
            for (let minute = 0; minute < 60; minute += 30) {
                const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}:00`;
                const displayTime = `${hour}:${minute.toString().padStart(2, '0')} ${hour >= 12 ? 'PM' : 'AM'}`;
                
                const option = document.createElement('option');
                option.value = timeString;
                option.textContent = displayTime;
                timeSelect.appendChild(option);
                slotCount++;
            }
        }
        
        console.log(`Generated ${slotCount} fallback time slots`);
        console.log('Time select options after generation:', timeSelect.options.length);
        console.log('Time select innerHTML after generation:', timeSelect.innerHTML);
    }

    // Navigation function with URL history support - Global scope
    // Logout function
    window.logout = function() {
        if (confirm('Are you sure you want to log out?')) {
            // Clear all localStorage data
            localStorage.clear();
            
            // Redirect to login page
            window.location.href = 'login.html';
        }
    };

    window.navigateToSection = function(targetId) {
        console.log('Navigating to section:', targetId);
        
        // Update URL without page reload
        const newUrl = `${window.location.pathname}#${targetId}`;
        window.history.pushState({ section: targetId }, '', newUrl);
        
        // Close hamburger menu
        const leftHamburgerToggle = document.getElementById('leftHamburgerToggle');
        const leftHamburgerNav = document.getElementById('leftHamburgerNav');
        if (leftHamburgerToggle && leftHamburgerNav) {
            leftHamburgerNav.classList.remove('active');
            leftHamburgerToggle.classList.remove('active');
        }
        
        // Show the target section
        showSection(targetId);
    };

    // Function to show a specific section
    function showSection(targetId) {
        // Hide all sections
        document.querySelectorAll('.section').forEach(section => {
            section.style.display = 'none';
        });
        
        // Show target section
        const targetSection = document.getElementById(targetId);
        if (targetSection) {
            targetSection.style.display = 'block';
            console.log('Section displayed:', targetId);
            
            // Load specific content based on section
            if (targetId === 'checkup') {
                console.log('Loading patient appointments...');
                loadPatientAppointments();
            } else if (targetId === 'prescriptions' && userData && userData.userId) {
                console.log('Loading patient prescriptions...');
                loadPatientPrescriptions(userData.userId);
            }
        } else {
            console.error('Section not found:', targetId);
            // Show main section as fallback
            const mainSection = document.getElementById('account');
            if (mainSection) {
                mainSection.style.display = 'block';
            }
        }
    }

    // Handle browser back/forward buttons
    window.addEventListener('popstate', function(event) {
        console.log('Popstate event:', event.state);
        
        if (event.state && event.state.section) {
            // User navigated back/forward to a specific section
            showSection(event.state.section);
        } else {
            // Check URL hash
            const hash = window.location.hash.substring(1);
            if (hash) {
                showSection(hash);
            } else {
                // Default to account section
                showSection('account');
            }
        }
    });

    // Handle initial page load - check URL hash
    window.addEventListener('load', function() {
        const hash = window.location.hash.substring(1);
        if (hash) {
            showSection(hash);
        } else {
            // Default to account section
            showSection('account');
        }
    });

    // Rating functionality
    let currentRatingData = { appointmentId: null, doctorUserId: null };

    // Open rating modal
    window.openRatingModal = async function(appointmentId, doctorUserId) {
        currentRatingData = { appointmentId, doctorUserId };
        const modal = document.getElementById('ratingModal');
        modal.style.display = 'block';
        
        // Reset form
        document.getElementById('selectedRating').value = '0';
        document.getElementById('reviewText').value = '';
        resetStars();
        
        // Check if already rated
        try {
            const userData = JSON.parse(localStorage.getItem('userData'));
            const response = await fetch(`http://localhost:3001/api/ratings/check?appointment_id=${appointmentId}&patient_user_id=${userData.userId}`);
            const data = await response.json();
            
            if (data.has_rated && data.rating) {
                // Pre-fill with existing rating
                document.getElementById('selectedRating').value = data.rating.rating;
                document.getElementById('reviewText').value = data.rating.review || '';
                highlightStars(data.rating.rating);
            }
        } catch (error) {
            console.error('Error checking existing rating:', error);
        }
        
        // Star rating interaction
        const stars = document.querySelectorAll('.star-icon');
        stars.forEach((star, index) => {
            star.addEventListener('mouseenter', () => highlightStars(index + 1));
            star.addEventListener('click', () => {
                document.getElementById('selectedRating').value = index + 1;
                highlightStars(index + 1);
            });
        });
        
        document.querySelector('.star-rating').addEventListener('mouseleave', () => {
            const currentRating = parseInt(document.getElementById('selectedRating').value);
            if (currentRating > 0) {
                highlightStars(currentRating);
            } else {
                resetStars();
            }
        });
    };

    // Close rating modal
    window.closeRatingModal = function() {
        document.getElementById('ratingModal').style.display = 'none';
        currentRatingData = { appointmentId: null, doctorUserId: null };
    };

    // Highlight stars up to rating
    function highlightStars(rating) {
        const stars = document.querySelectorAll('.star-icon');
        stars.forEach((star, index) => {
            if (index < rating) {
                star.style.color = '#fbbf24';
            } else {
                star.style.color = '#e2e8f0';
            }
        });
    }

    // Reset stars
    function resetStars() {
        const stars = document.querySelectorAll('.star-icon');
        stars.forEach(star => {
            star.style.color = '#e2e8f0';
        });
    }

    // Submit rating
    window.submitRating = async function() {
        const rating = parseInt(document.getElementById('selectedRating').value);
        const review = document.getElementById('reviewText').value.trim();
        
        if (rating === 0) {
            alert('Please select a rating');
            return;
        }
        
        try {
            const userData = JSON.parse(localStorage.getItem('userData'));
            
            const response = await fetch('http://localhost:3001/api/ratings', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    doctor_user_id: currentRatingData.doctorUserId,
                    patient_user_id: userData.userId,
                    rating: rating,
                    review: review || null,
                    appointment_id: currentRatingData.appointmentId
                })
            });
            
            const data = await response.json();
            
            if (data.success) {
                alert('Thank you for your rating!');
                closeRatingModal();
                // Reload appointments to show updated rating status
                loadPatientAppointments();
            } else {
                alert('Failed to submit rating. Please try again.');
            }
        } catch (error) {
            console.error('Error submitting rating:', error);
            alert('An error occurred. Please try again.');
        }
    };

    // Close modal when clicking outside
    window.onclick = function(event) {
        const ratingModal = document.getElementById('ratingModal');
        if (event.target === ratingModal) {
            closeRatingModal();
        }
    };
    
    // Load patient prescriptions
    async function loadPatientPrescriptions(patientId) {
        const prescriptionsList = document.getElementById('prescriptionsList');
        if (!prescriptionsList) return;
        
        try {
            const response = await fetch(`http://localhost:3001/api/prescriptions/patient/${patientId}`);
            if (!response.ok) {
                throw new Error('Failed to load prescriptions');
            }
            
            const prescriptions = await response.json();
            displayPrescriptions(prescriptions);
        } catch (error) {
            console.error('Error loading prescriptions:', error);
            prescriptionsList.innerHTML = '<p style="color: #ef4444; text-align: center; padding: 2rem;">Failed to load prescriptions. Please try again.</p>';
        }
    }
    
    // Display prescriptions
    function displayPrescriptions(prescriptions) {
        const prescriptionsList = document.getElementById('prescriptionsList');
        if (!prescriptionsList) return;
        
        if (prescriptions.length === 0) {
            prescriptionsList.innerHTML = '<p style="color: #64748b; text-align: center; padding: 2rem;">No prescriptions available.</p>';
            return;
        }
        
        prescriptionsList.innerHTML = prescriptions.map(prescription => createPrescriptionCard(prescription)).join('');
    }
    
    // Create prescription card
    function createPrescriptionCard(prescription) {
        const doctorName = prescription.doctor_name || prescription.doctor || 'Doctor';
        const appointmentDate = prescription.date ? new Date(prescription.date).toLocaleDateString() : 'N/A';
        const appointmentTime = prescription.time ? prescription.time.substring(0, 5) : '';
        
        return `
            <div class="appointment-card" style="background: white; border: 2px solid #e2e8f0; border-radius: 12px; padding: 1.5rem; margin-bottom: 1rem; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                <div class="appointment-header" style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 1rem;">
                    <div class="appointment-info">
                        <h3 style="margin: 0 0 0.25rem 0; color: #1e293b; font-size: 1.1rem;">${doctorName}</h3>
                        <p style="margin: 0; color: #64748b; font-size: 0.9rem;">${appointmentDate} ${appointmentTime ? 'at ' + appointmentTime : ''}</p>
                    </div>
                </div>
                
                ${prescription.prescription_image ? `
                    <div style="margin-bottom: 1rem;">
                        <label style="font-size: 0.75rem; font-weight: 600; color: #374151; text-transform: uppercase; letter-spacing: 0.05em; display: block; margin-bottom: 0.5rem;">Prescription Image</label>
                        <img src="http://localhost:3001${prescription.prescription_image}" alt="Prescription" style="max-width: 100%; border-radius: 8px; border: 2px solid #e2e8f0; cursor: pointer;" onclick="window.open('http://localhost:3001${prescription.prescription_image}', '_blank')" />
                    </div>
                ` : ''}
                
                ${prescription.remarks ? `
                    <div style="padding: 0.75rem; background: #f8fafc; border-radius: 8px;">
                        <label style="font-size: 0.75rem; font-weight: 600; color: #374151; text-transform: uppercase; letter-spacing: 0.05em; display: block; margin-bottom: 0.5rem;">Remarks</label>
                        <p style="margin: 0; color: #1e293b; font-size: 0.9rem; white-space: pre-wrap;">${prescription.remarks}</p>
                    </div>
                ` : ''}
            </div>
        `;
    }

});
