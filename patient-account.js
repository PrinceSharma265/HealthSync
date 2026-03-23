'use strict';

document.addEventListener('DOMContentLoaded', function() {
    // Get user data from localStorage
    const userDataRaw = localStorage.getItem('userData');
    let userData = null;
    try { 
        userData = userDataRaw ? JSON.parse(userDataRaw) : null; 
    } catch (e) {
        console.error('Error parsing user data:', e);
    }

    // Verify this is actually a patient account
    if (!userData || userData.profileType !== 'patient') {
        console.log('Not a patient account, redirecting to login');
        localStorage.clear();
        window.location.href = 'login.html';
        return;
    }

    console.log('Loaded user data:', userData);

    // Initialize the form with current user data
    loadUserData();
    
    // Set up event listeners
    setupEventListeners();
});

async function loadUserData() {
    const userDataRaw = localStorage.getItem('userData');
    const userData = userDataRaw ? JSON.parse(userDataRaw) : null;
    
    if (!userData || !userData.userId) {
        showError('User data not found. Please log in again.');
        return;
    }

    // First, populate from localStorage (for quick display)
    document.getElementById('firstName').value = userData.firstName || '';
    document.getElementById('lastName').value = userData.lastName || '';
    document.getElementById('email').value = userData.email || '';
    document.getElementById('phone').value = userData.phone || '';
    document.getElementById('gender').value = userData.gender || '';
    document.getElementById('age').value = userData.age || '';
    document.getElementById('dateOfBirth').value = userData.dateOfBirth || '';
    document.getElementById('medicalHistory').value = userData.medicalHistory || '';

    // Then fetch latest data from server to ensure we have the most up-to-date info
    try {
        const response = await fetch(`http://localhost:3001/api/user/${userData.userId}`);
        if (response.ok) {
            const serverData = await response.json();
            console.log('Fetched latest data from server:', serverData);
            
            // Update form with server data
            document.getElementById('firstName').value = serverData.firstName || '';
            document.getElementById('lastName').value = serverData.lastName || '';
            document.getElementById('email').value = serverData.email || '';
            document.getElementById('phone').value = serverData.phone || '';
            document.getElementById('gender').value = serverData.gender || '';
            document.getElementById('age').value = serverData.age || '';
            document.getElementById('dateOfBirth').value = serverData.dateOfBirth || '';
            
            // Update localStorage with server data
            const updatedUserData = {
                ...userData,
                firstName: serverData.firstName,
                lastName: serverData.lastName,
                email: serverData.email,
                phone: serverData.phone,
                gender: serverData.gender,
                age: serverData.age,
                dateOfBirth: serverData.dateOfBirth,
                profilePicture: serverData.profilePicture
            };
            localStorage.setItem('userData', JSON.stringify(updatedUserData));
            
            // Reload profile picture if it exists
            if (serverData.profilePicture) {
                loadProfilePicture();
            }
            
            // Reload profile picture
            loadProfilePicture();
        } else {
            console.warn('Could not fetch latest data from server, using localStorage data');
        }
    } catch (error) {
        console.error('Error fetching user data from server:', error);
        // Continue with localStorage data if server fetch fails
    }

    // Load profile picture if exists
    loadProfilePicture();
}

function loadProfilePicture() {
    const userData = JSON.parse(localStorage.getItem('userData'));
    const img = document.getElementById('profilePicture');
    const placeholder = document.getElementById('profilePicturePlaceholder');
    
    // Try to load from server data first
    if (userData && userData.profilePicture) {
        img.src = `http://localhost:3001${userData.profilePicture}`;
        img.classList.remove('hidden');
        placeholder.classList.add('hidden');
    } else {
        // Fallback to localStorage
        const profilePicture = localStorage.getItem('profilePicture');
        if (profilePicture) {
            img.src = profilePicture;
            img.classList.remove('hidden');
            placeholder.classList.add('hidden');
        }
    }
}

function setupEventListeners() {
    // Profile picture upload
    const profilePictureInput = document.getElementById('profilePictureInput');
    profilePictureInput.addEventListener('change', handleProfilePictureUpload);

    // Form submission
    const accountForm = document.getElementById('accountForm');
    accountForm.addEventListener('submit', handleFormSubmission);

    // Real-time validation
    setupRealTimeValidation();

    // Password validation
    const newPassword = document.getElementById('newPassword');
    const confirmPassword = document.getElementById('confirmPassword');
    
    confirmPassword.addEventListener('input', function() {
        if (newPassword.value !== confirmPassword.value) {
            confirmPassword.setCustomValidity('Passwords do not match');
        } else {
            confirmPassword.setCustomValidity('');
        }
    });

    // Auto-calculate age from Date of Birth
    const dateOfBirthInput = document.getElementById('dateOfBirth');
    const ageInput = document.getElementById('age');
    
    if (dateOfBirthInput && ageInput) {
        dateOfBirthInput.addEventListener('change', function() {
            if (this.value) {
                const dobDate = new Date(this.value);
                const today = new Date();
                let age = today.getFullYear() - dobDate.getFullYear();
                const monthDiff = today.getMonth() - dobDate.getMonth();
                
                // Adjust age if birthday hasn't occurred this year
                if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dobDate.getDate())) {
                    age--;
                }
                
                // Set the calculated age
                ageInput.value = age;
                
                // Validate age is reasonable
                if (age < 0 || age > 120) {
                    ageInput.setCustomValidity('Please enter a valid date of birth');
                } else {
                    ageInput.setCustomValidity('');
                }
            }
        });
    }
}

function setupRealTimeValidation() {
    // Email validation
    const emailInput = document.getElementById('email');
    emailInput.addEventListener('blur', function() {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (this.value && !emailRegex.test(this.value)) {
            this.setCustomValidity('Please enter a valid email address');
        } else {
            this.setCustomValidity('');
        }
    });

    // Phone validation
    const phoneInput = document.getElementById('phone');
    phoneInput.addEventListener('blur', function() {
        const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
        if (this.value && !phoneRegex.test(this.value.replace(/[\s\-\(\)]/g, ''))) {
            this.setCustomValidity('Please enter a valid phone number');
        } else {
            this.setCustomValidity('');
        }
    });

    // Age validation
    const ageInput = document.getElementById('age');
    ageInput.addEventListener('blur', function() {
        const age = parseInt(this.value);
        if (this.value && (isNaN(age) || age < 1 || age > 120)) {
            this.setCustomValidity('Please enter a valid age (1-120)');
        } else {
            this.setCustomValidity('');
        }
    });

    // Password strength validation
    const newPasswordInput = document.getElementById('newPassword');
    newPasswordInput.addEventListener('input', function() {
        const password = this.value;
        if (password.length > 0 && password.length < 6) {
            this.setCustomValidity('Password must be at least 6 characters long');
        } else {
            this.setCustomValidity('');
        }
    });
}

async function handleProfilePictureUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
        showError('Please select a valid image file.');
        return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
        showError('Image size must be less than 5MB.');
        return;
    }

    // Show preview immediately
    const reader = new FileReader();
    reader.onload = function(e) {
        const img = document.getElementById('profilePicture');
        const placeholder = document.getElementById('profilePicturePlaceholder');
        
        img.src = e.target.result;
        img.classList.remove('hidden');
        placeholder.classList.add('hidden');
    };
    reader.readAsDataURL(file);

    // Upload to server
    try {
        const userData = JSON.parse(localStorage.getItem('userData'));
        if (!userData || !userData.userId) {
            showError('User data not found. Please log in again.');
            return;
        }

        const formData = new FormData();
        formData.append('profilePicture', file);
        formData.append('firstName', document.getElementById('firstName').value);
        formData.append('lastName', document.getElementById('lastName').value);
        formData.append('email', document.getElementById('email').value);
        formData.append('phone', document.getElementById('phone').value);
        formData.append('gender', document.getElementById('gender').value);
        formData.append('age', document.getElementById('age').value);
        formData.append('dateOfBirth', document.getElementById('dateOfBirth').value || '');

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
        }
        
        showSuccess('Profile picture updated successfully!');
    } catch (error) {
        console.error('Error uploading profile picture:', error);
        showError(error.message || 'Failed to upload profile picture. Please try again.');
    }
}

async function removeProfilePicture() {
    const img = document.getElementById('profilePicture');
    const placeholder = document.getElementById('profilePicturePlaceholder');
    
    img.classList.add('hidden');
    placeholder.classList.remove('hidden');
    
    // Remove from server
    try {
        const userData = JSON.parse(localStorage.getItem('userData'));
        if (!userData || !userData.userId) {
            showError('User data not found. Please log in again.');
            return;
        }

        // Create a form with empty file to indicate removal
        const formData = new FormData();
        formData.append('firstName', document.getElementById('firstName').value);
        formData.append('lastName', document.getElementById('lastName').value);
        formData.append('email', document.getElementById('email').value);
        formData.append('phone', document.getElementById('phone').value);
        formData.append('gender', document.getElementById('gender').value);
        formData.append('age', document.getElementById('age').value);
        formData.append('dateOfBirth', document.getElementById('dateOfBirth').value || '');
        formData.append('removeProfilePicture', 'true');

        const response = await fetch(`http://localhost:3001/api/patient/${userData.userId}/update`, {
            method: 'PUT',
            body: formData
        });

        if (!response.ok) {
            throw new Error('Failed to remove profile picture');
        }

        const result = await response.json();
        if (result.patient) {
            const updatedUserData = {
                ...userData,
                profilePicture: null
            };
            localStorage.setItem('userData', JSON.stringify(updatedUserData));
        }
        
        localStorage.removeItem('profilePicture');
        showSuccess('Profile picture removed successfully!');
    } catch (error) {
        console.error('Error removing profile picture:', error);
        showError('Failed to remove profile picture. Please try again.');
    }
}

function handleFormSubmission(event) {
    event.preventDefault();
    
    // Clear any previous error messages
    hideMessages();
    
    const formData = new FormData(event.target);
    const updateData = {
        firstName: formData.get('firstName').trim(),
        lastName: formData.get('lastName').trim(),
        email: formData.get('email').trim(),
        phone: formData.get('phone').trim(),
        gender: formData.get('gender'),
        age: parseInt(formData.get('age')),
        dateOfBirth: formData.get('dateOfBirth') || null,
        medicalHistory: formData.get('medicalHistory').trim() || null
    };

    // Validate required fields
    const requiredFields = ['firstName', 'lastName', 'email', 'phone', 'gender', 'age'];
    const missingFields = requiredFields.filter(field => !updateData[field]);
    
    if (missingFields.length > 0) {
        showError(`Please fill in all required fields: ${missingFields.join(', ')}`);
        return;
    }

    // Validate field lengths
    if (updateData.firstName.length < 2) {
        showError('First name must be at least 2 characters long.');
        return;
    }
    
    if (updateData.lastName.length < 2) {
        showError('Last name must be at least 2 characters long.');
        return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(updateData.email)) {
        showError('Please enter a valid email address.');
        return;
    }

    // Validate phone format
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    const cleanPhone = updateData.phone.replace(/[\s\-\(\)]/g, '');
    if (!phoneRegex.test(cleanPhone)) {
        showError('Please enter a valid phone number.');
        return;
    }

    // Validate age
    if (isNaN(updateData.age) || updateData.age < 1 || updateData.age > 120) {
        showError('Please enter a valid age (1-120).');
        return;
    }

    // Check if password is being changed
    const currentPassword = formData.get('currentPassword');
    const newPassword = formData.get('newPassword');
    const confirmPassword = formData.get('confirmPassword');

    if (newPassword || confirmPassword) {
        if (!currentPassword) {
            showError('Please enter your current password to change it.');
            return;
        }
        if (newPassword !== confirmPassword) {
            showError('New passwords do not match.');
            return;
        }
        if (newPassword.length < 6) {
            showError('New password must be at least 6 characters long.');
            return;
        }
        updateData.currentPassword = currentPassword;
        updateData.newPassword = newPassword;
    }

    // Validate date of birth if provided
    if (updateData.dateOfBirth) {
        const birthDate = new Date(updateData.dateOfBirth);
        const today = new Date();
        const ageFromBirth = today.getFullYear() - birthDate.getFullYear();
        
        if (birthDate > today) {
            showError('Date of birth cannot be in the future.');
            return;
        }
        
        if (ageFromBirth > 120) {
            showError('Please enter a valid date of birth.');
            return;
        }
    }

    // Show loading state
    const submitBtn = event.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';
    submitBtn.disabled = true;

    // Update account
    updateAccount(updateData)
        .then((result) => {
            showSuccess('Account updated successfully!');
            // Update localStorage with server response data (which includes dateOfBirth)
            if (result && result.patient) {
                updateLocalStorage(result.patient);
            } else {
                // Fallback to form data if server response doesn't have patient object
                updateLocalStorage(updateData);
            }
        })
        .catch(error => {
            console.error('Error updating account:', error);
            showError(error.message || 'Failed to update account. Please try again.');
        })
        .finally(() => {
            // Reset button state
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        });
}

async function updateAccount(updateData) {
    const userData = JSON.parse(localStorage.getItem('userData'));
    
    console.log('Sending update data:', updateData);
    console.log('User ID:', userData.userId);
    
    try {
        const response = await fetch(`http://localhost:3001/api/patient/${userData.userId}/update`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(updateData)
        });

        console.log('Response status:', response.status);

        if (!response.ok) {
            const errorData = await response.json();
            console.log('Error response:', errorData);
            throw new Error(errorData.message || 'Failed to update account');
        }

        const result = await response.json();
        console.log('Account updated:', result);
        console.log('Patient data from server:', result.patient);
        return result;
    } catch (error) {
        console.error('Error updating account:', error);
        throw error;
    }
}

function updateLocalStorage(updateData) {
    const userData = JSON.parse(localStorage.getItem('userData'));
    
    // Update user data with new information
    userData.firstName = updateData.firstName;
    userData.lastName = updateData.lastName;
    userData.email = updateData.email;
    userData.phone = updateData.phone;
    userData.gender = updateData.gender;
    userData.age = updateData.age;
    userData.dateOfBirth = updateData.dateOfBirth;
    userData.medicalHistory = updateData.medicalHistory;
    
    // Save updated user data
    localStorage.setItem('userData', JSON.stringify(userData));
    
    console.log('LocalStorage updated with new user data');
}

function resetForm() {
    if (confirm('Are you sure you want to reset all changes? This will restore your original information.')) {
        loadUserData();
        showSuccess('Form reset to original values.');
    }
}

function showSuccess(message) {
    const successMessage = document.getElementById('successMessage');
    const errorMessage = document.getElementById('errorMessage');
    const successText = document.getElementById('successText');
    
    successText.textContent = message;
    successMessage.classList.remove('hidden');
    errorMessage.classList.add('hidden');
    
    // Hide after 5 seconds
    setTimeout(() => {
        successMessage.classList.add('hidden');
    }, 5000);
}

function hideMessages() {
    const successMessage = document.getElementById('successMessage');
    const errorMessage = document.getElementById('errorMessage');
    
    successMessage.classList.add('hidden');
    errorMessage.classList.add('hidden');
}

function showSuccess(message) {
    const successMessage = document.getElementById('successMessage');
    const errorMessage = document.getElementById('errorMessage');
    const successText = document.getElementById('successText');
    
    successText.textContent = message;
    successMessage.classList.remove('hidden');
    errorMessage.classList.add('hidden');
    
    // Hide after 5 seconds
    setTimeout(() => {
        successMessage.classList.add('hidden');
    }, 5000);
}

function showError(message) {
    const successMessage = document.getElementById('successMessage');
    const errorMessage = document.getElementById('errorMessage');
    const errorText = document.getElementById('errorText');
    
    errorText.textContent = message;
    errorMessage.classList.remove('hidden');
    successMessage.classList.add('hidden');
    
    // Hide after 5 seconds
    setTimeout(() => {
        errorMessage.classList.add('hidden');
    }, 5000);
}
