// Admin System Debug Script
// Run this in your browser console to test admin functionality

console.log('🔧 Research Radio Admin Debug Script');
console.log('=====================================');

// Test 1: Check if admin modal exists
function testAdminModal() {
    const adminModal = document.getElementById('adminModal');
    if (adminModal) {
        console.log('✅ Admin modal found in DOM');
        return true;
    } else {
        console.log('❌ Admin modal NOT found in DOM');
        return false;
    }
}

// Test 2: Check if admin CSS is loaded
function testAdminCSS() {
    const adminModal = document.getElementById('adminModal');
    if (adminModal) {
        const styles = window.getComputedStyle(adminModal);
        if (styles.display === 'none') {
            console.log('✅ Admin modal is hidden (display: none)');
            return true;
        } else {
            console.log('❌ Admin modal is visible (should be hidden)');
            return false;
        }
    }
    return false;
}

// Test 3: Check if admin JavaScript functions exist
function testAdminJS() {
    const functions = [
        'handleAdminKeyPress',
        'toggleAdmin',
        'loadAdminData',
        'setupAdminEventListeners'
    ];
    
    let allExist = true;
    functions.forEach(func => {
        if (typeof window[func] === 'function') {
            console.log(`✅ Function ${func} exists`);
        } else {
            console.log(`❌ Function ${func} missing`);
            allExist = false;
        }
    });
    
    return allExist;
}

// Test 4: Check if database is loaded
function testDatabase() {
    if (typeof window.db !== 'undefined') {
        console.log('✅ Database loaded');
        console.log(`   - Journal entries: ${window.db.journalEntries.length}`);
        console.log(`   - Current inputs: ${window.db.currentInput.length}`);
        console.log(`   - Projects: ${window.db.projects.length}`);
        return true;
    } else {
        console.log('❌ Database not loaded');
        return false;
    }
}

// Test 5: Simulate admin key sequence
function testAdminKeySequence() {
    console.log('Testing admin key sequence...');
    
    // Simulate typing A-D-M-I-N
    const keys = ['KeyA', 'KeyD', 'KeyM', 'KeyI', 'KeyN'];
    
    keys.forEach((key, index) => {
        setTimeout(() => {
            const event = new KeyboardEvent('keydown', { code: key });
            document.dispatchEvent(event);
            console.log(`Pressed: ${key}`);
        }, index * 100);
    });
    
    setTimeout(() => {
        const adminModal = document.getElementById('adminModal');
        if (adminModal && adminModal.classList.contains('is-open')) {
            console.log('✅ Admin modal opened successfully');
        } else {
            console.log('❌ Admin modal did not open');
        }
    }, 600);
}

// Test 6: Check admin forms
function testAdminForms() {
    const forms = [
        'journal-form',
        'input-form', 
        'project-form'
    ];
    
    let allFormsExist = true;
    forms.forEach(formId => {
        const form = document.getElementById(formId);
        if (form) {
            console.log(`✅ Form ${formId} exists`);
        } else {
            console.log(`❌ Form ${formId} missing`);
            allFormsExist = false;
        }
    });
    
    return allFormsExist;
}

// Run all tests
function runAllTests() {
    console.log('\n🧪 Running Admin System Tests...');
    console.log('================================');
    
    const results = {
        modal: testAdminModal(),
        css: testAdminCSS(),
        js: testAdminJS(),
        database: testDatabase(),
        forms: testAdminForms()
    };
    
    console.log('\n📊 Test Results:');
    console.log('================');
    Object.entries(results).forEach(([test, passed]) => {
        console.log(`${passed ? '✅' : '❌'} ${test.toUpperCase()}: ${passed ? 'PASS' : 'FAIL'}`);
    });
    
    const allPassed = Object.values(results).every(result => result);
    console.log(`\n${allPassed ? '🎉 ALL TESTS PASSED!' : '⚠️  SOME TESTS FAILED'}`);
    
    return results;
}

// Quick admin access test
function quickAdminTest() {
    console.log('🚀 Quick Admin Access Test');
    console.log('Type A-D-M-I-N on your keyboard now...');
    testAdminKeySequence();
}

// Export functions for manual testing
window.adminDebug = {
    testModal: testAdminModal,
    testCSS: testAdminCSS,
    testJS: testAdminJS,
    testDatabase: testDatabase,
    testKeySequence: testAdminKeySequence,
    testForms: testAdminForms,
    runAll: runAllTests,
    quickTest: quickAdminTest
};

console.log('\n🛠️  Available debug functions:');
console.log('=============================');
console.log('adminDebug.runAll() - Run all tests');
console.log('adminDebug.quickTest() - Test admin key sequence');
console.log('adminDebug.testModal() - Test admin modal');
console.log('adminDebug.testCSS() - Test admin CSS');
console.log('adminDebug.testJS() - Test admin JavaScript');
console.log('adminDebug.testDatabase() - Test database');
console.log('adminDebug.testForms() - Test admin forms');

// Auto-run tests
setTimeout(() => {
    console.log('\n🔄 Auto-running tests in 2 seconds...');
    runAllTests();
}, 2000);
