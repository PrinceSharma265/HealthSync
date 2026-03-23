// Authentication Utility Functions
// This file provides utility functions for checking login status and getting dashboard URLs

/**
 * Get the dashboard URL based on user's login status and profile type
 * @returns {string} URL to redirect to (dashboard if logged in, homepage if not)
 */
function getHealthSyncHomeUrl() {
    try {
        const userDataRaw = localStorage.getItem('userData');
        if (!userDataRaw) {
            return 'index.html'; // Not logged in, go to homepage
        }

        const userData = JSON.parse(userDataRaw);
        if (!userData || !userData.profileType) {
            return 'index.html'; // Invalid user data, go to homepage
        }

        // User is logged in, redirect to their dashboard
        if (userData.profileType === 'patient') {
            return 'patient.html';
        } else if (userData.profileType === 'doctor') {
            return 'doctor.html';
        } else if (userData.profileType === 'admin') {
            return 'admin-contact.html';
        }

        return 'index.html'; // Unknown profile type, go to homepage
    } catch (error) {
        console.error('Error checking login status:', error);
        return 'index.html'; // Error, go to homepage
    }
}

/**
 * Check if user is logged in
 * @returns {boolean} True if user is logged in
 */
function isLoggedIn() {
    try {
        const userDataRaw = localStorage.getItem('userData');
        if (!userDataRaw) {
            return false;
        }

        const userData = JSON.parse(userDataRaw);
        return userData && userData.profileType && (userData.profileType === 'patient' || userData.profileType === 'doctor' || userData.profileType === 'admin');
    } catch (error) {
        return false;
    }
}

/**
 * Get user's profile type
 * @returns {string|null} 'patient', 'doctor', or null if not logged in
 */
function getUserProfileType() {
    try {
        const userDataRaw = localStorage.getItem('userData');
        if (!userDataRaw) {
            return null;
        }

        const userData = JSON.parse(userDataRaw);
        return userData?.profileType || null;
    } catch (error) {
        return null;
    }
}


