// ================================================================
//  RESEARCH RADIO - AUTOMATED TEST SUITE
//  Comprehensive testing for all functionality
// ================================================================

class ResearchRadioTestSuite {
    constructor() {
        this.results = {
            total: 0,
            passed: 0,
            failed: 0,
            warnings: 0,
            rounds: 3,
            currentRound: 0,
            startTime: null,
            endTime: null
        };
        
        this.testQueue = [];
        this.currentTest = 0;
        this.isRunning = false;
    }

    // ================================================================
    //  TEST CONFIGURATION
    // ================================================================
    
    getConfig() {
        return {
            timeout: 5000,
            delay: 100,
            rounds: 3,
            retries: 2
        };
    }

    // ================================================================
    //  LOGGING SYSTEM
    // ================================================================
    
    log(message, type = 'info') {
        const timestamp = new Date().toLocaleTimeString();
        const colors = {
            info: '#0f0',
            warning: '#ff0',
            error: '#f00',
            success: '#0f0'
        };
        
        console.log(`[${timestamp}] ${message}`);
        
        // Also log to DOM if test suite is running
        if (this.isRunning && document.getElementById('testLog')) {
            const logElement = document.getElementById('testLog');
            const logEntry = document.createElement('div');
            logEntry.innerHTML = `[${timestamp}] ${message}`;
            logEntry.style.color = colors[type] || '#0f0';
            logElement.appendChild(logEntry);
            logElement.scrollTop = logElement.scrollHeight;
        }
    }

    // ================================================================
    //  TEST DEFINITIONS
    // ================================================================
    
    getTestDefinitions() {
        return {
            // Core Functionality Tests
            core: [
                {
                    name: 'Page Load Test',
                    description: 'Verify all essential elements load correctly',
                    test: () => this.testPageLoad(),
                    critical: true
                },
                {
                    name: 'Database Loading Test',
                    description: 'Verify database loads with required data',
                    test: () => this.testDatabaseLoading(),
                    critical: true
                },
                {
                    name: 'Modal System Test',
                    description: 'Test modal opening and closing functionality',
                    test: () => this.testModalSystem(),
                    critical: true
                },
                {
                    name: 'Navigation Test',
                    description: 'Test navigation between different sections',
                    test: () => this.testNavigation(),
                    critical: false
                },
                {
                    name: 'Content Rendering Test',
                    description: 'Verify content renders correctly',
                    test: () => this.testContentRendering(),
                    critical: true
                }
            ],
            
            // Theme & UI Tests
            theme: [
                {
                    name: 'Dark Mode Toggle Test',
                    description: 'Test dark mode activation and styling',
                    test: () => this.testDarkMode(),
                    critical: true
                },
                {
                    name: 'Light Mode Toggle Test',
                    description: 'Test light mode activation and styling',
                    test: () => this.testLightMode(),
                    critical: true
                },
                {
                    name: 'Theme Persistence Test',
                    description: 'Verify theme persists across page reloads',
                    test: () => this.testThemePersistence(),
                    critical: false
                },
                {
                    name: 'CSS Variables Test',
                    description: 'Verify CSS custom properties work correctly',
                    test: () => this.testCSSVariables(),
                    critical: false
                },
                {
                    name: 'Scrollbar Styling Test',
                    description: 'Test custom scrollbar styling',
                    test: () => this.testScrollbarStyling(),
                    critical: false
                }
            ],
            
            // Game Functionality Tests
            game: [
                {
                    name: 'Game Initialization Test',
                    description: 'Test Space Impact game initialization',
                    test: () => this.testGameInitialization(),
                    critical: true
                },
                {
                    name: 'Game Controls Test',
                    description: 'Test game control responsiveness',
                    test: () => this.testGameControls(),
                    critical: true
                },
                {
                    name: 'Fullscreen Test',
                    description: 'Test fullscreen functionality',
                    test: () => this.testFullscreen(),
                    critical: false
                },
                {
                    name: 'Game State Test',
                    description: 'Test game state management',
                    test: () => this.testGameState(),
                    critical: true
                },
                {
                    name: 'SVG Rendering Test',
                    description: 'Test SVG sprite rendering',
                    test: () => this.testSVGRendering(),
                    critical: true
                }
            ],
            
            // Sensor System Tests
            sensor: [
                {
                    name: 'Webcam Access Test',
                    description: 'Test webcam initialization and access',
                    test: () => this.testWebcamAccess(),
                    critical: true
                },
                {
                    name: 'Effect Application Test',
                    description: 'Test video effect application',
                    test: () => this.testEffectApplication(),
                    critical: true
                },
                {
                    name: 'Parameter Controls Test',
                    description: 'Test effect parameter controls',
                    test: () => this.testParameterControls(),
                    critical: true
                },
                {
                    name: 'Download Functionality Test',
                    description: 'Test frame download functionality',
                    test: () => this.testDownloadFunctionality(),
                    critical: true
                },
                {
                    name: 'Computer Vision Test',
                    description: 'Test computer vision features',
                    test: () => this.testComputerVision(),
                    critical: false
                }
            ],
            
            // Content Management Tests
            content: [
                {
                    name: 'Journal Modal Test',
                    description: 'Test journal entry modals',
                    test: () => this.testJournalModals(),
                    critical: true
                },
                {
                    name: 'Project Modal Test',
                    description: 'Test project modals',
                    test: () => this.testProjectModals(),
                    critical: true
                },
                {
                    name: 'Input Modal Test',
                    description: 'Test input modals',
                    test: () => this.testInputModals(),
                    critical: true
                },
                {
                    name: 'Signal Animation Test',
                    description: 'Test animated signal generation',
                    test: () => this.testSignalAnimation(),
                    critical: false
                },
                {
                    name: 'Content Data Test',
                    description: 'Test content data integrity',
                    test: () => this.testContentData(),
                    critical: true
                }
            ],
            
            // Admin System Tests
            admin: [
                {
                    name: 'Admin Access Test',
                    description: 'Test hidden admin system access',
                    test: () => this.testAdminAccess(),
                    critical: false
                },
                {
                    name: 'Database Save Test',
                    description: 'Test database saving functionality',
                    test: () => this.testDatabaseSave(),
                    critical: false
                },
                {
                    name: 'Content CRUD Test',
                    description: 'Test content create/read/update/delete',
                    test: () => this.testContentCRUD(),
                    critical: false
                },
                {
                    name: 'Keyboard Shortcuts Test',
                    description: 'Test admin keyboard shortcuts',
                    test: () => this.testKeyboardShortcuts(),
                    critical: false
                },
                {
                    name: 'Admin UI Test',
                    description: 'Test admin interface elements',
                    test: () => this.testAdminUI(),
                    critical: false
                }
            ],
            
            // Responsive Design Tests
            responsive: [
                {
                    name: 'Mobile Layout Test',
                    description: 'Test mobile device layout',
                    test: () => this.testMobileLayout(),
                    critical: true
                },
                {
                    name: 'Tablet Layout Test',
                    description: 'Test tablet device layout',
                    test: () => this.testTabletLayout(),
                    critical: true
                },
                {
                    name: 'Desktop Layout Test',
                    description: 'Test desktop layout',
                    test: () => this.testDesktopLayout(),
                    critical: true
                },
                {
                    name: 'Touch Controls Test',
                    description: 'Test touch control functionality',
                    test: () => this.testTouchControls(),
                    critical: false
                },
                {
                    name: 'Viewport Adaptation Test',
                    description: 'Test viewport adaptation',
                    test: () => this.testViewportAdaptation(),
                    critical: true
                }
            ]
        };
    }

    // ================================================================
    //  CORE TEST IMPLEMENTATIONS
    // ================================================================
    
    async testPageLoad() {
        try {
            const startTime = performance.now();
            
            // Check essential elements
            const requiredElements = [
                'openingModal', 'hubContent', 'gameContainer',
                'sensorModal', 'footer', 'themeToggle'
            ];
            
            const missingElements = requiredElements.filter(id => !document.getElementById(id));
            
            if (missingElements.length > 0) {
                return {
                    status: 'fail',
                    details: `Missing elements: ${missingElements.join(', ')}`,
                    critical: true
                };
            }
            
            // Check if scripts loaded
            const requiredScripts = ['main.js', 'sensor-effects.js', 'sensor-controls.js'];
            const loadedScripts = Array.from(document.scripts).map(s => s.src.split('/').pop());
            const missingScripts = requiredScripts.filter(script => !loadedScripts.includes(script));
            
            if (missingScripts.length > 0) {
                return {
                    status: 'warning',
                    details: `Missing scripts: ${missingScripts.join(', ')}`,
                    critical: false
                };
            }
            
            const loadTime = performance.now() - startTime;
            
            return {
                status: 'pass',
                details: `All elements loaded in ${loadTime.toFixed(2)}ms`,
                critical: true
            };
            
        } catch (error) {
            return {
                status: 'fail',
                details: `Error: ${error.message}`,
                critical: true
            };
        }
    }
    
    async testDatabaseLoading() {
        try {
            if (typeof window.db === 'undefined' || !window.db) {
                return {
                    status: 'fail',
                    details: 'Database not loaded',
                    critical: true
                };
            }
            
            const requiredKeys = ['journalEntries', 'projects', 'currentInput', 'about'];
            const missingKeys = requiredKeys.filter(key => !window.db[key]);
            
            if (missingKeys.length > 0) {
                return {
                    status: 'fail',
                    details: `Missing data keys: ${missingKeys.join(', ')}`,
                    critical: true
                };
            }
            
            const journalCount = window.db.journalEntries?.length || 0;
            const projectCount = window.db.projects?.length || 0;
            const inputCount = window.db.currentInput?.length || 0;
            
            return {
                status: 'pass',
                details: `Loaded: ${journalCount} journals, ${projectCount} projects, ${inputCount} inputs`,
                critical: true
            };
            
        } catch (error) {
            return {
                status: 'fail',
                details: `Error: ${error.message}`,
                critical: true
            };
        }
    }
    
    async testModalSystem() {
        try {
            const openingModal = document.getElementById('openingModal');
            if (!openingModal) {
                return {
                    status: 'fail',
                    details: 'Opening modal not found',
                    critical: true
                };
            }
            
            // Test modal visibility
            const isVisible = openingModal.style.display !== 'none' && 
                            !openingModal.classList.contains('hidden');
            
            if (!isVisible) {
                return {
                    status: 'warning',
                    details: 'Modal not visible (may be intentional)',
                    critical: false
                };
            }
            
            // Test modal content
            const modalContent = openingModal.querySelector('.modal-content');
            if (!modalContent) {
                return {
                    status: 'fail',
                    details: 'Modal content not found',
                    critical: true
                };
            }
            
            return {
                status: 'pass',
                details: 'Modal system working correctly',
                critical: true
            };
            
        } catch (error) {
            return {
                status: 'fail',
                details: `Error: ${error.message}`,
                critical: true
            };
        }
    }
    
    async testDarkMode() {
        try {
            const themeToggle = document.getElementById('themeToggle');
            if (!themeToggle) {
                return {
                    status: 'fail',
                    details: 'Theme toggle not found',
                    critical: true
                };
            }
            
            // Get initial state
            const initialState = document.body.classList.contains('dark-mode');
            
            // Click to toggle to dark mode
            themeToggle.click();
            await new Promise(resolve => setTimeout(resolve, 100));
            
            const isDark = document.body.classList.contains('dark-mode');
            
            if (isDark) {
                return {
                    status: 'pass',
                    details: 'Dark mode activated successfully',
                    critical: true
                };
            } else {
                return {
                    status: 'fail',
                    details: 'Dark mode not activated',
                    critical: true
                };
            }
            
        } catch (error) {
            return {
                status: 'fail',
                details: `Error: ${error.message}`,
                critical: true
            };
        }
    }
    
    async testLightMode() {
        try {
            const themeToggle = document.getElementById('themeToggle');
            if (!themeToggle) {
                return {
                    status: 'fail',
                    details: 'Theme toggle not found',
                    critical: true
                };
            }
            
            // Ensure we're in dark mode first
            if (!document.body.classList.contains('dark-mode')) {
                themeToggle.click();
                await new Promise(resolve => setTimeout(resolve, 100));
            }
            
            // Toggle to light mode
            themeToggle.click();
            await new Promise(resolve => setTimeout(resolve, 100));
            
            const isLight = !document.body.classList.contains('dark-mode');
            
            if (isLight) {
                return {
                    status: 'pass',
                    details: 'Light mode activated successfully',
                    critical: true
                };
            } else {
                return {
                    status: 'fail',
                    details: 'Light mode not activated',
                    critical: true
                };
            }
            
        } catch (error) {
            return {
                status: 'fail',
                details: `Error: ${error.message}`,
                critical: true
            };
        }
    }
    
    async testGameInitialization() {
        try {
            const gameContainer = document.getElementById('gameContainer');
            if (!gameContainer) {
                return {
                    status: 'fail',
                    details: 'Game container not found',
                    critical: true
                };
            }
            
            const gameCanvas = gameContainer.querySelector('canvas');
            if (!gameCanvas) {
                return {
                    status: 'fail',
                    details: 'Game canvas not found',
                    critical: true
                };
            }
            
            // Check if game is initialized
            if (typeof window.initGame === 'function') {
                try {
                    window.initGame();
                    return {
                        status: 'pass',
                        details: 'Game initialized successfully',
                        critical: true
                    };
                } catch (error) {
                    return {
                        status: 'fail',
                        details: `Game init error: ${error.message}`,
                        critical: true
                    };
                }
            } else {
                return {
                    status: 'warning',
                    details: 'Game init function not available',
                    critical: false
                };
            }
            
        } catch (error) {
            return {
                status: 'fail',
                details: `Error: ${error.message}`,
                critical: true
            };
        }
    }
    
    async testSensorSystem() {
        try {
            // Check if sensor modules are loaded
            if (!window.SensorEffects || !window.SensorControls) {
                return {
                    status: 'fail',
                    details: 'Sensor modules not loaded',
                    critical: true
                };
            }
            
            // Test effect functions
            const hasEffectFunctions = typeof window.SensorEffects.applyEffectToVideo === 'function';
            const hasControlFunctions = typeof window.SensorControls.initializeWebcams === 'function';
            const hasDownloadFunctions = typeof window.SensorControls.downloadWebcamFrame === 'function';
            
            if (hasEffectFunctions && hasControlFunctions && hasDownloadFunctions) {
                return {
                    status: 'pass',
                    details: 'All sensor functions available',
                    critical: true
                };
            } else {
                return {
                    status: 'fail',
                    details: 'Missing sensor functions',
                    critical: true
                };
            }
            
        } catch (error) {
            return {
                status: 'fail',
                details: `Error: ${error.message}`,
                critical: true
            };
        }
    }
    
    // ================================================================
    //  PLACEHOLDER TESTS (TO BE IMPLEMENTED)
    // ================================================================
    
    async testNavigation() {
        return { status: 'warning', details: 'Test not implemented', critical: false };
    }
    
    async testContentRendering() {
        return { status: 'warning', details: 'Test not implemented', critical: false };
    }
    
    async testThemePersistence() {
        return { status: 'warning', details: 'Test not implemented', critical: false };
    }
    
    async testCSSVariables() {
        return { status: 'warning', details: 'Test not implemented', critical: false };
    }
    
    async testScrollbarStyling() {
        return { status: 'warning', details: 'Test not implemented', critical: false };
    }
    
    async testGameControls() {
        return { status: 'warning', details: 'Test not implemented', critical: false };
    }
    
    async testFullscreen() {
        return { status: 'warning', details: 'Test not implemented', critical: false };
    }
    
    async testGameState() {
        return { status: 'warning', details: 'Test not implemented', critical: false };
    }
    
    async testSVGRendering() {
        return { status: 'warning', details: 'Test not implemented', critical: false };
    }
    
    async testWebcamAccess() {
        return { status: 'warning', details: 'Test not implemented', critical: false };
    }
    
    async testEffectApplication() {
        return { status: 'warning', details: 'Test not implemented', critical: false };
    }
    
    async testParameterControls() {
        return { status: 'warning', details: 'Test not implemented', critical: false };
    }
    
    async testDownloadFunctionality() {
        return { status: 'warning', details: 'Test not implemented', critical: false };
    }
    
    async testComputerVision() {
        return { status: 'warning', details: 'Test not implemented', critical: false };
    }
    
    async testJournalModals() {
        return { status: 'warning', details: 'Test not implemented', critical: false };
    }
    
    async testProjectModals() {
        return { status: 'warning', details: 'Test not implemented', critical: false };
    }
    
    async testInputModals() {
        return { status: 'warning', details: 'Test not implemented', critical: false };
    }
    
    async testSignalAnimation() {
        return { status: 'warning', details: 'Test not implemented', critical: false };
    }
    
    async testContentData() {
        return { status: 'warning', details: 'Test not implemented', critical: false };
    }
    
    async testAdminAccess() {
        return { status: 'warning', details: 'Test not implemented', critical: false };
    }
    
    async testDatabaseSave() {
        return { status: 'warning', details: 'Test not implemented', critical: false };
    }
    
    async testContentCRUD() {
        return { status: 'warning', details: 'Test not implemented', critical: false };
    }
    
    async testKeyboardShortcuts() {
        return { status: 'warning', details: 'Test not implemented', critical: false };
    }
    
    async testAdminUI() {
        return { status: 'warning', details: 'Test not implemented', critical: false };
    }
    
    async testMobileLayout() {
        return { status: 'warning', details: 'Test not implemented', critical: false };
    }
    
    async testTabletLayout() {
        return { status: 'warning', details: 'Test not implemented', critical: false };
    }
    
    async testDesktopLayout() {
        return { status: 'warning', details: 'Test not implemented', critical: false };
    }
    
    async testTouchControls() {
        return { status: 'warning', details: 'Test not implemented', critical: false };
    }
    
    async testViewportAdaptation() {
        return { status: 'warning', details: 'Test not implemented', critical: false };
    }

    // ================================================================
    //  TEST EXECUTION
    // ================================================================
    
    async runSingleTest(testDefinition, category) {
        try {
            this.log(`Running: ${testDefinition.name}`);
            
            const result = await Promise.race([
                testDefinition.test(),
                new Promise((_, reject) => 
                    setTimeout(() => reject(new Error('Test timeout')), this.getConfig().timeout)
                )
            ]);
            
            this.results.total++;
            
            if (result.status === 'pass') {
                this.results.passed++;
                this.log(`✅ ${testDefinition.name}: PASSED - ${result.details}`, 'success');
            } else if (result.status === 'fail') {
                this.results.failed++;
                this.log(`❌ ${testDefinition.name}: FAILED - ${result.details}`, 'error');
            } else {
                this.results.warnings++;
                this.log(`⚠️ ${testDefinition.name}: WARNING - ${result.details}`, 'warning');
            }
            
            return result;
            
        } catch (error) {
            this.results.total++;
            this.results.failed++;
            this.log(`❌ ${testDefinition.name}: ERROR - ${error.message}`, 'error');
            return { status: 'fail', details: error.message, critical: testDefinition.critical };
        }
    }
    
    async runCategoryTests(category, tests) {
        this.log(`\n=== Running ${category.toUpperCase()} Tests ===`);
        
        for (const testDefinition of tests) {
            await this.runSingleTest(testDefinition, category);
            await new Promise(resolve => setTimeout(resolve, this.getConfig().delay));
        }
    }
    
    async runAllTests() {
        this.isRunning = true;
        this.results.startTime = new Date();
        this.results.total = 0;
        this.results.passed = 0;
        this.results.failed = 0;
        this.results.warnings = 0;
        
        this.log(`🚀 Starting comprehensive test suite - ${this.results.rounds} rounds`);
        
        const testDefinitions = this.getTestDefinitions();
        
        for (let round = 1; round <= this.results.rounds; round++) {
            this.results.currentRound = round;
            this.log(`\n🔄 ROUND ${round}/${this.results.rounds}`);
            
            for (const category in testDefinitions) {
                await this.runCategoryTests(category, testDefinitions[category]);
            }
        }
        
        this.results.endTime = new Date();
        this.isRunning = false;
        
        this.displaySummary();
        return this.results;
    }
    
    async runQuickTest() {
        this.isRunning = true;
        this.results.startTime = new Date();
        this.results.total = 0;
        this.results.passed = 0;
        this.results.failed = 0;
        this.results.warnings = 0;
        this.results.rounds = 1;
        
        this.log('⚡ Running quick test suite');
        
        const quickTests = [
            { name: 'Page Load Test', test: () => this.testPageLoad(), critical: true },
            { name: 'Database Loading Test', test: () => this.testDatabaseLoading(), critical: true },
            { name: 'Dark Mode Test', test: () => this.testDarkMode(), critical: true },
            { name: 'Game Initialization Test', test: () => this.testGameInitialization(), critical: true },
            { name: 'Sensor System Test', test: () => this.testSensorSystem(), critical: true }
        ];
        
        for (const test of quickTests) {
            await this.runSingleTest(test, 'quick');
            await new Promise(resolve => setTimeout(resolve, 100));
        }
        
        this.results.endTime = new Date();
        this.isRunning = false;
        
        this.displaySummary();
        return this.results;
    }
    
    displaySummary() {
        const duration = this.results.endTime - this.results.startTime;
        const passRate = ((this.results.passed / this.results.total) * 100).toFixed(1);
        
        this.log(`\n📊 FINAL RESULTS:`);
        this.log(`Total Tests: ${this.results.total}`);
        this.log(`Passed: ${this.results.passed} ✅`);
        this.log(`Failed: ${this.results.failed} ❌`);
        this.log(`Warnings: ${this.results.warnings} ⚠️`);
        this.log(`Pass Rate: ${passRate}%`);
        this.log(`Duration: ${(duration / 1000).toFixed(2)}s`);
        this.log(`Rounds: ${this.results.currentRound}/${this.results.rounds}`);
        
        if (passRate >= 90) {
            this.log('🎉 EXCELLENT! Project is fully functional!', 'success');
        } else if (passRate >= 75) {
            this.log('👍 GOOD! Minor issues to address.', 'warning');
        } else {
            this.log('⚠️ NEEDS WORK! Several issues found.', 'error');
        }
        
        return {
            passRate: parseFloat(passRate),
            total: this.results.total,
            passed: this.results.passed,
            failed: this.results.failed,
            warnings: this.results.warnings,
            duration: duration
        };
    }
}

// Export for use in other scripts
window.ResearchRadioTestSuite = ResearchRadioTestSuite;
