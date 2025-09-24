// Research Radio - Cookie Management
// Handles GDPR compliance and user preferences

class CookieManager {
    constructor() {
        this.cookieConsent = null;
        this.init();
    }

    init() {
        // Check if user has already given consent
        this.cookieConsent = this.getCookie('cookieConsent');
        
        if (!this.cookieConsent) {
            this.showCookieBanner();
        }
    }

    showCookieBanner() {
        // Create cookie banner
        const banner = document.createElement('div');
        banner.id = 'cookie-banner';
        banner.innerHTML = `
            <div class="cookie-banner-content">
                <div class="cookie-text">
                    <h3>Research Radio uses cookies</h3>
                    <p>We use cookies to enhance your experience, analyze site traffic, and personalize content. 
                    By continuing to use this site, you consent to our use of cookies.</p>
                </div>
                <div class="cookie-buttons">
                    <button id="accept-cookies" class="cookie-btn accept">Accept All</button>
                    <button id="reject-cookies" class="cookie-btn reject">Essential Only</button>
                    <button id="cookie-settings" class="cookie-btn settings">Settings</button>
                </div>
            </div>
        `;

        // Add styles
        const style = document.createElement('style');
        style.textContent = `
            #cookie-banner {
                position: fixed;
                bottom: 0;
                left: 0;
                right: 0;
                background: var(--clr-bg);
                border-top: 2px solid var(--clr-accent);
                padding: var(--space-4);
                z-index: 1000;
                box-shadow: 0 -4px 12px rgba(0,0,0,0.1);
            }
            
            .cookie-banner-content {
                max-width: 1200px;
                margin: 0 auto;
                display: flex;
                align-items: center;
                gap: var(--space-4);
            }
            
            .cookie-text h3 {
                font-family: var(--ff-mono);
                font-size: 1rem;
                color: var(--clr-fg);
                margin-bottom: var(--space-1);
            }
            
            .cookie-text p {
                font-size: 0.875rem;
                color: var(--clr-muted);
                line-height: 1.4;
            }
            
            .cookie-buttons {
                display: flex;
                gap: var(--space-2);
                flex-shrink: 0;
            }
            
            .cookie-btn {
                padding: var(--space-2) var(--space-3);
                border: 1px solid var(--clr-border);
                background: var(--clr-bg);
                color: var(--clr-fg);
                font-family: var(--ff-mono);
                font-size: 0.875rem;
                cursor: pointer;
                transition: all var(--dur-normal);
            }
            
            .cookie-btn:hover {
                background: var(--clr-accent);
                color: var(--clr-bg);
            }
            
            .cookie-btn.accept {
                background: var(--clr-accent);
                color: var(--clr-bg);
            }
            
            .cookie-btn.reject {
                background: var(--clr-muted);
                color: var(--clr-bg);
            }
            
            @media (max-width: 768px) {
                .cookie-banner-content {
                    flex-direction: column;
                    text-align: center;
                }
                
                .cookie-buttons {
                    width: 100%;
                    justify-content: center;
                }
            }
        `;
        
        document.head.appendChild(style);
        document.body.appendChild(banner);

        // Add event listeners
        document.getElementById('accept-cookies').addEventListener('click', () => {
            this.setCookieConsent('all');
            this.hideBanner();
        });

        document.getElementById('reject-cookies').addEventListener('click', () => {
            this.setCookieConsent('essential');
            this.hideBanner();
        });

        document.getElementById('cookie-settings').addEventListener('click', () => {
            this.showCookieSettings();
        });
    }

    showCookieSettings() {
        // Create settings modal
        const modal = document.createElement('div');
        modal.id = 'cookie-settings-modal';
        modal.innerHTML = `
            <div class="cookie-modal-content">
                <h2>Cookie Settings</h2>
                <div class="cookie-category">
                    <h3>Essential Cookies</h3>
                    <p>These cookies are necessary for the website to function properly.</p>
                    <label class="cookie-toggle">
                        <input type="checkbox" checked disabled>
                        <span class="toggle-slider"></span>
                        Always Active
                    </label>
                </div>
                <div class="cookie-category">
                    <h3>Analytics Cookies</h3>
                    <p>Help us understand how visitors interact with our website.</p>
                    <label class="cookie-toggle">
                        <input type="checkbox" id="analytics-cookies">
                        <span class="toggle-slider"></span>
                        Analytics
                    </label>
                </div>
                <div class="cookie-category">
                    <h3>Preference Cookies</h3>
                    <p>Remember your settings and preferences.</p>
                    <label class="cookie-toggle">
                        <input type="checkbox" id="preference-cookies">
                        <span class="toggle-slider"></span>
                        Preferences
                    </label>
                </div>
                <div class="cookie-modal-buttons">
                    <button id="save-cookie-settings" class="cookie-btn accept">Save Settings</button>
                    <button id="close-cookie-settings" class="cookie-btn reject">Close</button>
                </div>
            </div>
        `;

        // Add modal styles
        const modalStyle = document.createElement('style');
        modalStyle.textContent = `
            #cookie-settings-modal {
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: rgba(0,0,0,0.8);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 2000;
            }
            
            .cookie-modal-content {
                background: var(--clr-bg);
                border: 2px solid var(--clr-accent);
                padding: var(--space-6);
                max-width: 500px;
                width: 90%;
                max-height: 80vh;
                overflow-y: auto;
            }
            
            .cookie-modal-content h2 {
                font-family: var(--ff-mono);
                color: var(--clr-fg);
                margin-bottom: var(--space-4);
            }
            
            .cookie-category {
                margin-bottom: var(--space-4);
                padding-bottom: var(--space-3);
                border-bottom: 1px solid var(--clr-border);
            }
            
            .cookie-category h3 {
                font-family: var(--ff-mono);
                color: var(--clr-fg);
                margin-bottom: var(--space-1);
            }
            
            .cookie-category p {
                color: var(--clr-muted);
                font-size: 0.875rem;
                margin-bottom: var(--space-2);
            }
            
            .cookie-toggle {
                display: flex;
                align-items: center;
                gap: var(--space-2);
                cursor: pointer;
            }
            
            .toggle-slider {
                width: 40px;
                height: 20px;
                background: var(--clr-muted);
                border-radius: 20px;
                position: relative;
                transition: background var(--dur-normal);
            }
            
            .toggle-slider::before {
                content: '';
                position: absolute;
                width: 16px;
                height: 16px;
                background: var(--clr-bg);
                border-radius: 50%;
                top: 2px;
                left: 2px;
                transition: transform var(--dur-normal);
            }
            
            .cookie-toggle input:checked + .toggle-slider {
                background: var(--clr-accent);
            }
            
            .cookie-toggle input:checked + .toggle-slider::before {
                transform: translateX(20px);
            }
            
            .cookie-modal-buttons {
                display: flex;
                gap: var(--space-2);
                justify-content: flex-end;
                margin-top: var(--space-4);
            }
        `;
        
        document.head.appendChild(modalStyle);
        document.body.appendChild(modal);

        // Add event listeners
        document.getElementById('save-cookie-settings').addEventListener('click', () => {
            const analytics = document.getElementById('analytics-cookies').checked;
            const preferences = document.getElementById('preference-cookies').checked;
            
            let consent = 'essential';
            if (analytics && preferences) consent = 'all';
            else if (analytics) consent = 'analytics';
            else if (preferences) consent = 'preferences';
            
            this.setCookieConsent(consent);
            this.hideBanner();
            this.hideModal();
        });

        document.getElementById('close-cookie-settings').addEventListener('click', () => {
            this.hideModal();
        });
    }

    setCookieConsent(level) {
        this.cookieConsent = level;
        this.setCookie('cookieConsent', level, 365);
        
        // Initialize based on consent level
        if (level === 'all' || level === 'analytics') {
            this.initAnalytics();
        }
        
        if (level === 'all' || level === 'preferences') {
            this.initPreferences();
        }
    }

    initAnalytics() {
        // Initialize analytics (placeholder)
        console.log('Analytics cookies enabled');
    }

    initPreferences() {
        // Initialize preference tracking
        console.log('Preference cookies enabled');
    }

    hideBanner() {
        const banner = document.getElementById('cookie-banner');
        if (banner) {
            banner.remove();
        }
    }

    hideModal() {
        const modal = document.getElementById('cookie-settings-modal');
        if (modal) {
            modal.remove();
        }
    }

    setCookie(name, value, days) {
        const expires = new Date();
        expires.setTime(expires.getTime() + (days * 24 * 60 * 60 * 1000));
        document.cookie = `${name}=${value};expires=${expires.toUTCString()};path=/;SameSite=Lax`;
    }

    getCookie(name) {
        const nameEQ = name + "=";
        const ca = document.cookie.split(';');
        for (let i = 0; i < ca.length; i++) {
            let c = ca[i];
            while (c.charAt(0) === ' ') c = c.substring(1, c.length);
            if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length);
        }
        return null;
    }

    deleteCookie(name) {
        document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;`;
    }
}

// Initialize cookie manager when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.cookieManager = new CookieManager();
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CookieManager;
}
