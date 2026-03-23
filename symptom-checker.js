// Symptom Checker JavaScript
document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('symptomForm');
    const symptomsInput = document.getElementById('symptoms');
    const analyzeBtn = document.getElementById('analyzeBtn');
    const symptomTags = document.querySelectorAll('.symptom-tag');
    const resultSection = document.getElementById('resultSection');
    const predictionCard = document.getElementById('predictionCard');
    const predictionText = document.getElementById('predictionText');
    const doctorsSection = document.getElementById('doctorsSection');
    const doctorsList = document.getElementById('doctorsList');
    const errorMessage = document.getElementById('errorMessage');
    const errorText = document.getElementById('errorText');
    const infoMessage = document.getElementById('infoMessage');

    // Show info message
    infoMessage.classList.add('show');

    // Symptom tag click handler
    symptomTags.forEach(tag => {
        tag.addEventListener('click', function() {
            const symptom = this.dataset.symptom;
            const currentText = symptomsInput.value.trim();
            
            // Toggle active state
            this.classList.toggle('active');
            
            // Add or remove symptom from textarea
            if (this.classList.contains('active')) {
                if (currentText && !currentText.toLowerCase().includes(symptom.toLowerCase())) {
                    symptomsInput.value = currentText + (currentText ? ', ' : '') + symptom;
                } else if (!currentText) {
                    symptomsInput.value = symptom;
                }
            } else {
                // Remove symptom from textarea
                const regex = new RegExp(`\\b${symptom}\\b`, 'gi');
                symptomsInput.value = currentText.replace(regex, '').replace(/,\s*,/g, ',').replace(/^,\s*|,\s*$/g, '').trim();
            }
        });
    });

    // Form submission
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const symptoms = symptomsInput.value.trim();
        
        if (!symptoms) {
            showError('Please describe your symptoms');
            return;
        }

        setLoadingState(true);
        hideMessages();
        resultSection.classList.remove('show');

        try {
            const response = await fetch('http://localhost:3001/api/symptoms/analyze', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ symptoms }),
            });

            // Check if response is JSON
            const contentType = response.headers.get('content-type');
            if (!contentType || !contentType.includes('application/json')) {
                const text = await response.text();
                console.error('Server returned non-JSON response:', text);
                showError('Server error. Please make sure the server is running and try again.');
                setLoadingState(false);
                return;
            }

            const data = await response.json();

            if (response.ok) {
                // Display prediction with markdown formatting
                const prediction = data.prediction || 'Based on your symptoms, we recommend consulting with a healthcare professional.';
                // Convert markdown-style formatting to HTML
                const formattedPrediction = prediction
                    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') // Bold
                    .replace(/\n/g, '<br>') // Line breaks
                    .replace(/⚠️/g, '⚠️'); // Warning emoji
                predictionText.innerHTML = formattedPrediction;
                
                // Add severity badge if available
                if (data.severity) {
                    const severityColors = {
                        'high': '#dc2626',
                        'moderate': '#f59e0b',
                        'mild': '#10b981'
                    };
                    const severityLabels = {
                        'high': 'High Priority',
                        'moderate': 'Moderate',
                        'mild': 'Mild'
                    };
                    const severityColor = severityColors[data.severity] || '#64748b';
                    const severityLabel = severityLabels[data.severity] || data.severity;
                    
                    const severityBadge = document.createElement('div');
                    severityBadge.style.cssText = `
                        display: inline-block;
                        background: ${severityColor};
                        color: white;
                        padding: 0.4rem 0.8rem;
                        border-radius: 20px;
                        font-size: 0.85rem;
                        font-weight: 600;
                        margin-top: 1rem;
                    `;
                    severityBadge.textContent = `Severity: ${severityLabel}`;
                    predictionText.appendChild(severityBadge);
                }
                
                // Display recommended doctors
                if (data.recommendedDoctors && data.recommendedDoctors.length > 0) {
                    displayDoctors(data.recommendedDoctors);
                } else {
                    doctorsList.innerHTML = '<p style="color: #64748b;">No specific doctors found. Please search for doctors manually.</p>';
                }

                resultSection.classList.add('show');
            } else {
                showError(data.message || 'Failed to analyze symptoms. Please try again.');
            }
        } catch (error) {
            console.error('Error:', error);
            showError('Network error. Please check your connection and try again.');
        } finally {
            setLoadingState(false);
        }
    });

    function setLoadingState(loading) {
        if (loading) {
            analyzeBtn.classList.add('loading');
            analyzeBtn.innerHTML = '<i class="fas fa-spinner"></i> Analyzing...';
            analyzeBtn.disabled = true;
        } else {
            analyzeBtn.classList.remove('loading');
            analyzeBtn.innerHTML = '<i class="fas fa-brain"></i> Analyze Symptoms';
            analyzeBtn.disabled = false;
        }
    }

    function showError(message) {
        errorText.textContent = message;
        errorMessage.classList.add('show');
    }

    function hideMessages() {
        errorMessage.classList.remove('show');
    }

    function displayDoctors(doctors) {
        doctorsList.innerHTML = '';
        
        doctors.forEach(doctor => {
            const doctorCard = document.createElement('div');
            doctorCard.className = 'doctor-card';
            doctorCard.innerHTML = `
                <div class="doctor-name">${doctor.name}</div>
                <div class="doctor-specialty">${doctor.specialization || 'General Practice'}</div>
                <div class="doctor-info">
                    <i class="fas fa-envelope"></i> ${doctor.email || 'N/A'}<br>
                    <i class="fas fa-phone"></i> ${doctor.phone || 'N/A'}<br>
                    <i class="fas fa-map-marker-alt"></i> ${doctor.address || 'Address not provided'}
                </div>
                <button class="book-btn" onclick="bookAppointment(${doctor.id})">
                    <i class="fas fa-calendar-plus"></i> Book Appointment
                </button>
            `;
            doctorsList.appendChild(doctorCard);
        });
    }

    // Make bookAppointment function global
    window.bookAppointment = function(doctorId) {
        // Get user data
        const userDataRaw = localStorage.getItem('userData');
        if (!userDataRaw) {
            alert('Please login to book an appointment');
            window.location.href = 'login.html';
            return;
        }

        // Redirect to book appointment page with doctor ID
        window.location.href = `book-appointment.html?doctorId=${doctorId}`;
    };
});

