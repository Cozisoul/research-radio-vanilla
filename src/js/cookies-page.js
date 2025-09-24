// Cookies Page - Standalone functionality
// Handles theme toggle and datetime for cookies page

document.addEventListener('DOMContentLoaded', function() {
    console.log('Cookies page loaded');
    
    // Initialize theme from localStorage (same as main page)
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.body.classList.remove('light-mode', 'dark-mode');
    document.body.classList.add(savedTheme + '-mode');
    
    // Update theme toggle icon
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        const icon = themeToggle.querySelector('.material-icons');
        if (icon) {
            icon.textContent = savedTheme === 'dark' ? 'light_mode' : 'dark_mode';
        }
        
        // Add event listener
        themeToggle.addEventListener('click', handleThemeToggle);
    }
    
    // Initialize datetime
    initializeDateTime();
    
    // Initialize cookie buttons
    initializeCookieButtons();
});

function handleThemeToggle() {
    // Get current theme
    const isCurrentlyDark = document.body.classList.contains('dark-mode');
    
    // Remove both classes first
    document.body.classList.remove('light-mode', 'dark-mode');
    
    // Toggle to opposite theme
    if (isCurrentlyDark) {
        document.body.classList.add('light-mode');
        localStorage.setItem('theme', 'light');
    } else {
        document.body.classList.add('dark-mode');
        localStorage.setItem('theme', 'dark');
    }
    
    // Update theme toggle icon
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        const icon = themeToggle.querySelector('.material-icons');
        if (icon) {
            // Show opposite icon (if now dark, show light icon)
            const isNowDark = document.body.classList.contains('dark-mode');
            icon.textContent = isNowDark ? 'light_mode' : 'dark_mode';
        }
    }
    
    // Show message about theme sync
    showMessage('Theme updated - will sync with main page');
}

function initializeDateTime() {
    const liveDataComponent = document.getElementById('live-data-component');
    if (!liveDataComponent) return;
    
    function updateDateTime() {
        const now = new Date();
        // Get Johannesburg time (UTC+2)
        const johannesburgTime = new Date(now.getTime() + (2 * 60 * 60 * 1000));
        const year = johannesburgTime.getFullYear();
        const month = String(johannesburgTime.getMonth() + 1).padStart(2, '0');
        const day = String(johannesburgTime.getDate()).padStart(2, '0');
        const hours = String(johannesburgTime.getHours()).padStart(2, '0');
        const minutes = String(johannesburgTime.getMinutes()).padStart(2, '0');
        const seconds = String(johannesburgTime.getSeconds()).padStart(2, '0');
        
        const datetime = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
        liveDataComponent.innerHTML = `JOHANNESBURG - ${datetime} SAST`;
    }
    
    // Update immediately and then every second
    updateDateTime();
    setInterval(updateDateTime, 1000);
}

function initializeCookieButtons() {
    // Accept all cookies
    const acceptBtn = document.getElementById('accept-cookies');
    if (acceptBtn) {
        acceptBtn.addEventListener('click', () => {
            setCookieConsent('all');
            showMessage('All cookies accepted');
        });
    }
    
    // Reject non-essential cookies
    const rejectBtn = document.getElementById('reject-cookies');
    if (rejectBtn) {
        rejectBtn.addEventListener('click', () => {
            setCookieConsent('essential');
            showMessage('Only essential cookies accepted');
        });
    }
    
    // Clear all data
    const clearBtn = document.getElementById('clear-data');
    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            clearAllData();
            showMessage('All data cleared');
        });
    }
}

function setCookieConsent(level) {
    localStorage.setItem('cookieConsent', level);
    console.log('Cookie consent set to:', level);
}

function clearAllData() {
    // Clear localStorage
    localStorage.clear();
    
    // Clear cookies
    document.cookie.split(";").forEach(function(c) { 
        document.cookie = c.replace(/^ +/, "").replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/"); 
    });
    
    console.log('All data cleared');
}

function showMessage(message) {
    // Create a temporary message
    const messageDiv = document.createElement('div');
    messageDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--clr-accent);
        color: var(--clr-bg);
        padding: var(--space-2) var(--space-3);
        border-radius: 4px;
        font-family: var(--ff-mono);
        font-size: 0.875rem;
        z-index: 1000;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
    `;
    messageDiv.textContent = message;
    
    document.body.appendChild(messageDiv);
    
    // Remove after 3 seconds
    setTimeout(() => {
        if (messageDiv.parentNode) {
            messageDiv.parentNode.removeChild(messageDiv);
        }
    }, 3000);
}
