// Back Button Utility
// Handles back button functionality across all pages
// On profile dashboards (patient.html, doctor.html), shows logout confirmation

(function() {
    'use strict';

    // Check if current page is a profile dashboard AND we're on the main dashboard section (not in a sub-section)
    function isProfileDashboard() {
        const pathname = window.location.pathname;
        const isPatientOrDoctor = pathname.includes('patient.html') || pathname.includes('doctor.html');
        const isAdmin = pathname.includes('admin-contact.html');
        
        if (!isPatientOrDoctor && !isAdmin) {
            return false;
        }
        
        // Admin page is always considered main dashboard (no sub-sections)
        if (isAdmin) {
            return true;
        }
        
        // Check if we're in a section (appointments, settings, etc.)
        // If URL has a hash like #checkup or #settings, we're in a section, not main dashboard
        const hash = window.location.hash;
        if (hash && hash !== '#account' && hash !== '' && hash !== '#') {
            return false; // We're in a section, not main dashboard
        }
        
        // Check if a section is currently displayed (for single-page navigation)
        const checkupSection = document.getElementById('checkup');
        const settingsSection = document.getElementById('settings');
        const accountSection = document.getElementById('account');
        const appointmentsSection = document.getElementById('appointments');
        const profileSection = document.getElementById('profile');
        const mainContentGrid = document.querySelector('.main-content-grid');
        
        // For patient.html: If checkup or settings section is visible, we're not on main dashboard
        if (checkupSection && window.getComputedStyle(checkupSection).display !== 'none') {
            return false;
        }
        if (settingsSection && window.getComputedStyle(settingsSection).display !== 'none') {
            return false;
        }
        
        // For doctor.html: If settings section is visible, we're not on main dashboard
        // Also check if main content grid is hidden (which means settings is shown)
        if (mainContentGrid && window.getComputedStyle(mainContentGrid).display === 'none') {
            return false; // Main dashboard is hidden, so we're in settings
        }
        
        // If account section exists (patient.html), check if it's visible
        if (accountSection) {
            const accountDisplay = window.getComputedStyle(accountSection).display;
            if (accountDisplay === 'none') {
                return false; // Account section is hidden, so we're in another section
            }
        }
        
        return true; // We're on the main dashboard
    }

    // Create back button element
    function createBackButton() {
        const backButton = document.createElement('button');
        backButton.id = 'backButton';
        backButton.className = 'back-button';
        backButton.innerHTML = '<i class="fas fa-arrow-left"></i>';
        backButton.setAttribute('aria-label', 'Go back');
        
        // Add click handler
        backButton.addEventListener('click', handleBackClick);
        
        // Update title based on current state
        updateBackButtonTitle(backButton);
        
        return backButton;
    }

    // Update back button title based on current page state
    function updateBackButtonTitle(button) {
        if (isProfileDashboard()) {
            button.title = 'Logout';
        } else {
            button.title = 'Go back';
        }
    }

    // Handle back button click
    function handleBackClick(e) {
        e.preventDefault();
        e.stopPropagation(); // Prevent event bubbling
        
        // Check current state (may have changed if user navigated to a section)
        const isOnDashboard = isProfileDashboard();
        
        if (isOnDashboard) {
            // Show logout confirmation only on main dashboard
            showLogoutConfirmation();
        } else {
            // Normal back functionality for sections and other pages
            // For doctor/patient pages in settings section, go back to main dashboard
            const pathname = window.location.pathname;
            if ((pathname.includes('patient.html') || pathname.includes('doctor.html')) && 
                !isOnDashboard) {
                // We're in a section, navigate back to main dashboard
                navigateToMainDashboard();
            } else if (pathname.includes('admin-contact.html')) {
                // Admin page - show logout confirmation
                showLogoutConfirmation();
            } else {
                goBack();
            }
        }
    }
    
    // Navigate to main dashboard from a section
    function navigateToMainDashboard() {
        const pathname = window.location.pathname;
        if (pathname.includes('patient.html')) {
            // Show account section (main dashboard)
            const accountSection = document.getElementById('account');
            const checkupSection = document.getElementById('checkup');
            const settingsSection = document.getElementById('settings');
            
            if (accountSection) accountSection.style.display = 'block';
            if (checkupSection) checkupSection.style.display = 'none';
            if (settingsSection) settingsSection.style.display = 'none';
            
            // Update URL
            window.history.pushState({ section: 'account' }, '', 'patient.html#account');
        } else if (pathname.includes('doctor.html')) {
            // Show main dashboard
            const mainContent = document.querySelector('.main-content-grid');
            const settingsSection = document.getElementById('settings');
            
            if (mainContent) mainContent.style.display = 'grid';
            if (settingsSection) settingsSection.style.display = 'none';
            
            // Update URL
            window.history.pushState({ section: 'dashboard' }, '', 'doctor.html');
        }
    }

    // Normal back functionality
    function goBack() {
        const currentPage = window.location.pathname;
        
        // On login or signup pages, always go to homepage
        if (currentPage.includes('login.html') || currentPage.includes('signup.html')) {
            window.location.href = 'index.html';
            return;
        }
        
        // Check if there's history to go back to
        if (window.history.length > 1) {
            window.history.back();
        } else {
            // If no history, go to homepage
            window.location.href = 'index.html';
        }
    }

    // Show logout confirmation for profile dashboards
    function showLogoutConfirmation() {
        if (confirm('Do you want to log out?')) {
            // Clear localStorage
            localStorage.clear();
            // Replace current history entry to prevent going back
            window.history.replaceState(null, '', 'login.html');
            // Redirect to login page
            window.location.href = 'login.html';
        }
    }

    // Initialize back button when DOM is ready
    function init() {
        // Don't add back button only to index/homepage
        const currentPage = window.location.pathname;
        const excludePages = ['index.html', '/'];
        
        if (excludePages.some(page => currentPage.includes(page) && currentPage === page || currentPage === '/' + page)) {
            return;
        }

        // Create and add back button
        const backButton = createBackButton();
        document.body.appendChild(backButton);

        // Add CSS styles if not already added
        if (!document.getElementById('backButtonStyles')) {
            const style = document.createElement('style');
            style.id = 'backButtonStyles';
            style.textContent = `
                .back-button {
                    position: fixed;
                    top: 100px;
                    left: 20px;
                    width: 50px;
                    height: 50px;
                    background: rgba(255, 255, 255, 0.98);
                    backdrop-filter: blur(15px);
                    border: 2px solid rgba(102, 126, 234, 0.3);
                    border-radius: 50%;
                    color: #667eea;
                    font-size: 1.2rem;
                    cursor: pointer;
                    z-index: 999;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15), 0 0 0 1px rgba(255, 255, 255, 0.5);
                    transition: all 0.3s ease;
                }

                .back-button:hover {
                    background: linear-gradient(135deg, #667eea, #764ba2);
                    color: white;
                    border-color: rgba(255, 255, 255, 0.3);
                    transform: scale(1.1);
                    box-shadow: 0 6px 25px rgba(102, 126, 234, 0.4), 0 0 0 2px rgba(255, 255, 255, 0.2);
                }

                .back-button:active {
                    transform: scale(0.95);
                }

                /* Ensure visibility on white backgrounds */
                body:not([style*="gradient"]) .back-button {
                    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2), 0 0 0 1px rgba(102, 126, 234, 0.2);
                }

                @media (max-width: 768px) {
                    .back-button {
                        top: 90px;
                        left: 15px;
                        width: 45px;
                        height: 45px;
                        font-size: 1rem;
                    }
                }
            `;
            document.head.appendChild(style);
        }
    }

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // Handle login/signup pages - prevent going back to dashboard
    const currentPage = window.location.pathname;
    if (currentPage.includes('login.html') || currentPage.includes('signup.html')) {
        // Replace history state to prevent going back to dashboard
        window.history.replaceState(null, '', window.location.href);
        
        // Also handle browser back button on login/signup pages
        window.addEventListener('popstate', function(e) {
            // Always redirect to homepage instead of going back
            window.location.href = 'index.html';
        });
    }

    // Also handle browser back button for profile dashboards (only on main dashboard)
    // Check periodically if we're on main dashboard and handle browser back accordingly
    let isOnMainDashboard = isProfileDashboard();
    
    if (window.location.pathname.includes('patient.html') || window.location.pathname.includes('doctor.html')) {
        // Push initial state to enable popstate
        history.pushState(null, null, window.location.href);
        
        window.addEventListener('popstate', function(e) {
            // Check if we're still on main dashboard
            isOnMainDashboard = isProfileDashboard();
            
            if (isOnMainDashboard) {
                // Show logout confirmation only on main dashboard
                if (confirm('Do you want to log out?')) {
                    // Clear localStorage
                    localStorage.clear();
                    // Redirect to login page
                    window.location.href = 'login.html';
                } else {
                    // Push state back to prevent navigation
                    history.pushState(null, null, window.location.href);
                }
            } else {
                // We're in a section, allow normal back navigation
                // The section navigation will handle this
            }
        });
        
        // Monitor hash changes to update state
        window.addEventListener('hashchange', function() {
            isOnMainDashboard = isProfileDashboard();
            const backButton = document.getElementById('backButton');
            if (backButton) {
                updateBackButtonTitle(backButton);
            }
        });
        
        // Monitor section visibility changes (for patient.html and doctor.html)
        // Use MutationObserver to watch for section display changes
        const observer = new MutationObserver(function(mutations) {
            isOnMainDashboard = isProfileDashboard();
            const backButton = document.getElementById('backButton');
            if (backButton) {
                updateBackButtonTitle(backButton);
            }
        });
        
        // Observe section elements for style changes (both patient and doctor pages)
        const checkupSection = document.getElementById('checkup');
        const settingsSection = document.getElementById('settings');
        const accountSection = document.getElementById('account');
        const appointmentsSection = document.getElementById('appointments');
        const profileSection = document.getElementById('profile');
        const mainContentGrid = document.querySelector('.main-content-grid');
        
        if (checkupSection) {
            observer.observe(checkupSection, { attributes: true, attributeFilter: ['style'] });
        }
        if (settingsSection) {
            observer.observe(settingsSection, { attributes: true, attributeFilter: ['style'] });
        }
        if (accountSection) {
            observer.observe(accountSection, { attributes: true, attributeFilter: ['style'] });
        }
        if (appointmentsSection) {
            observer.observe(appointmentsSection, { attributes: true, attributeFilter: ['style'] });
        }
        if (profileSection) {
            observer.observe(profileSection, { attributes: true, attributeFilter: ['style'] });
        }
        if (mainContentGrid) {
            observer.observe(mainContentGrid, { attributes: true, attributeFilter: ['style'] });
        }
    }
})();

