document.addEventListener('DOMContentLoaded', function() {
    const urlParams = new URLSearchParams(window.location.search);
    const doctorId = urlParams.get('id');
    
    const loadingMessage = document.getElementById('loadingMessage');
    const doctorProfile = document.getElementById('doctorProfile');
    const errorMessage = document.getElementById('errorMessage');
    
    if (!doctorId) {
        showError();
        return;
    }
    
    loadDoctorProfile(doctorId);
    
    async function loadDoctorProfile(id) {
        try {
            const response = await fetch(`http://localhost:3001/api/doctors?userId=${id}`);
            if (!response.ok) {
                throw new Error('Failed to fetch doctor profile');
            }
            
            const doctor = await response.json();
            
            if (!doctor || !doctor.name) {
                showError();
                return;
            }
            
            displayDoctorProfile(doctor);
            loadRatings(id);
            
        } catch (error) {
            console.error('Error loading doctor profile:', error);
            showError();
        }
    }
    
    async function loadRatings(doctorId) {
        try {
            // Load rating stats
            const statsResponse = await fetch(`http://localhost:3001/api/doctors/${doctorId}/ratings/stats`);
            const statsData = await statsResponse.json();
            
            if (statsData.success) {
                displayRatingStats(statsData.stats);
            }
            
            // Load reviews
            const reviewsResponse = await fetch(`http://localhost:3001/api/doctors/${doctorId}/ratings`);
            const reviewsData = await reviewsResponse.json();
            
            if (reviewsData.success) {
                displayReviews(reviewsData.ratings);
            }
        } catch (error) {
            console.error('Error loading ratings:', error);
        }
    }
    
    function displayRatingStats(stats) {
        const ratingStatsDiv = document.getElementById('ratingStats');
        const averageRating = parseFloat(stats.average);
        const totalRatings = stats.total || 0;
        const distribution = stats.distribution || { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
        
        // Generate star display
        const fullStars = Math.floor(averageRating);
        const hasHalfStar = (averageRating % 1) >= 0.5;
        let starsHTML = '';
        for (let i = 0; i < 5; i++) {
            if (i < fullStars) {
                starsHTML += '<i class="fas fa-star" style="color: #fbbf24; font-size: 1.5rem;"></i>';
            } else if (i === fullStars && hasHalfStar) {
                starsHTML += '<i class="fas fa-star-half-alt" style="color: #fbbf24; font-size: 1.5rem;"></i>';
            } else {
                starsHTML += '<i class="far fa-star" style="color: #e2e8f0; font-size: 1.5rem;"></i>';
            }
        }
        
        const totalRatingsCount = Object.values(distribution).reduce((a, b) => a + b, 0);
        
        ratingStatsDiv.innerHTML = `
            <div style="text-align: center;">
                <div style="font-size: 3rem; font-weight: 700; color: #1e293b; margin-bottom: 0.5rem;">${averageRating}</div>
                <div style="margin-bottom: 0.5rem;">
                    ${starsHTML}
                </div>
                <div style="color: #64748b; font-size: 0.9rem;">Based on ${totalRatings} ${totalRatings === 1 ? 'review' : 'reviews'}</div>
            </div>
            <div style="flex: 1;">
                <h4 style="margin-bottom: 1rem; color: #374151;">Rating Distribution</h4>
                ${[5, 4, 3, 2, 1].map(rating => {
                    const count = distribution[rating] || 0;
                    const percentage = totalRatingsCount > 0 ? (count / totalRatingsCount * 100) : 0;
                    return `
                        <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.5rem;">
                            <span style="min-width: 60px; color: #64748b; font-size: 0.9rem;">${rating} star${rating > 1 ? 's' : ''}</span>
                            <div style="flex: 1; height: 8px; background: #e2e8f0; border-radius: 4px; overflow: hidden;">
                                <div style="height: 100%; width: ${percentage}%; background: #fbbf24; transition: width 0.3s ease;"></div>
                            </div>
                            <span style="min-width: 40px; text-align: right; color: #64748b; font-size: 0.85rem;">${count}</span>
                        </div>
                    `;
                }).join('')}
            </div>
        `;
    }
    
    function displayReviews(reviews) {
        const reviewsListDiv = document.getElementById('reviewsList');
        
        if (!reviews || reviews.length === 0) {
            reviewsListDiv.innerHTML = `
                <div style="text-align: center; padding: 2rem; color: #64748b;">
                    <i class="fas fa-comment-slash" style="font-size: 2rem; margin-bottom: 0.5rem; opacity: 0.5;"></i>
                    <p>No reviews yet</p>
                </div>
            `;
            return;
        }
        
        reviewsListDiv.innerHTML = reviews.map(review => {
            const starsHTML = Array(5).fill(0).map((_, i) => 
                i < review.rating 
                    ? '<i class="fas fa-star" style="color: #fbbf24;"></i>'
                    : '<i class="far fa-star" style="color: #e2e8f0;"></i>'
            ).join('');
            
            const reviewDate = new Date(review.created_at).toLocaleDateString('en-US', { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
            });
            
            return `
                <div style="border: 1px solid #e2e8f0; border-radius: 8px; padding: 1.5rem; margin-bottom: 1rem; background: #f8fafc;">
                    <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 0.75rem;">
                        <div>
                            <div style="font-weight: 600; color: #1e293b; margin-bottom: 0.25rem;">${review.patient_name}</div>
                            <div style="display: flex; gap: 0.25rem; margin-bottom: 0.5rem;">
                                ${starsHTML}
                            </div>
                        </div>
                        <div style="color: #94a3b8; font-size: 0.85rem;">${reviewDate}</div>
                    </div>
                    ${review.review ? `
                        <div style="color: #374151; line-height: 1.6;">${review.review}</div>
                    ` : '<div style="color: #94a3b8; font-style: italic;">No review text provided</div>'}
                </div>
            `;
        }).join('');
    }
    
    function displayDoctorProfile(doctor) {
        // Update doctor information
        document.getElementById('doctorName').textContent = doctor.name;
        document.getElementById('doctorSpecialization').textContent = doctor.specialization || 'General Practice';
        document.getElementById('doctorEmail').textContent = doctor.email || 'Not provided';
        document.getElementById('doctorPhone').textContent = doctor.phone || 'Not provided';
        document.getElementById('doctorAddress').textContent = doctor.address || 'Not provided';
        document.getElementById('doctorQualifications').textContent = doctor.qualifications || 'Not specified';
        document.getElementById('doctorEducation').textContent = doctor.education || 'Not specified';
        
        // Set profile picture if available
        const avatarImg = document.getElementById('doctorAvatar');
        const avatarPlaceholder = document.getElementById('doctorAvatarPlaceholder');
        
        if (doctor.profile_picture) {
            avatarImg.src = `http://localhost:3001${doctor.profile_picture}`;
            avatarImg.style.display = 'block';
            avatarPlaceholder.style.display = 'none';
        } else {
            avatarImg.style.display = 'none';
            avatarPlaceholder.style.display = 'flex';
        }
        
        // Show the profile
        loadingMessage.style.display = 'none';
        doctorProfile.style.display = 'block';
    }
    
    function showError() {
        loadingMessage.style.display = 'none';
        errorMessage.style.display = 'block';
    }
});
