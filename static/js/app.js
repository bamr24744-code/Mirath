// ============================================
// Main Application Entry Point
// ============================================

/**
 * دالة التهيئة الرئيسية - تُنفذ عند تحميل الصفحة
 */
async function init() {
    console.log('🚀 بدء تشغيل محاكي المواريث...');
    
    try {
        // 1. عرض شاشة التحميل
        showInitialLoading();
        
        // 2. جلب بيانات الورثة من API
        await loadHeirsData();
        
        // 3. جلب القضايا التجريبية
        await loadSampleCases();
        
        // 4. عرض الخطوة الأولى
        renderCurrentStep();
        
        console.log('✅ تم تشغيل التطبيق بنجاح');
    } catch (error) {
        console.error('❌ خطأ في التهيئة:', error);
        showErrorMessage('فشل في تحميل البيانات. تأكد من تشغيل الخادم.');
    }
}

/**
 * عرض شاشة التحميل الأولية
 */
function showInitialLoading() {
    const container = document.getElementById('app-container');
    container.innerHTML = `
        <div class="loading-screen">
            <div class="loading-spinner"></div>
            <h2>جاري تحميل محاكي المواريث...</h2>
            <p>يرجى الانتظار</p>
        </div>
    `;
}

/**
 * عرض رسالة خطأ
 */
function showErrorMessage(message) {
    const container = document.getElementById('app-container');
    container.innerHTML = `
        <div class="error-screen">
            <i class="fas fa-exclamation-triangle"></i>
            <h2>حدث خطأ</h2>
            <p>${message}</p>
            <button onclick="location.reload()" class="btn-primary">
                <i class="fas fa-redo"></i> إعادة المحاولة
            </button>
        </div>
    `;
}

/**
 * جلب بيانات الورثة من الخادم
 */
async function loadHeirsData() {
    try {
        const response = await fetch('/api/heirs');
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        
        const result = await response.json();
        if (result.status === 'success') {
            appState.heirsData = result.data;
            console.log('✅ تم تحميل بيانات الورثة');
        } else {
            throw new Error(result.message);
        }
    } catch (error) {
        console.error('خطأ في جلب بيانات الورثة:', error);
        throw error;
    }
}

/**
 * جلب القضايا التجريبية
 */
async function loadSampleCases() {
    try {
        const response = await fetch('/api/sample-cases');
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        
        const result = await response.json();
        if (result.status === 'success') {
            appState.sampleCases = result.data.cases || [];
            console.log(`✅ تم تحميل ${appState.sampleCases.length} قضية تجريبية`);
        }
    } catch (error) {
        console.warn('⚠️ تعذر تحميل القضايا التجريبية:', error.message);
        appState.sampleCases = [];
    }
}

/**
 * جعل الدوال متاحة عالمياً (لأنها تُستدعى من onclick في HTML)
 */
window.goToStep = goToStep;
window.goToNextStep = goToNextStep;
window.handleFinancialChange = handleFinancialChange;
window.goToPreviousStep = goToPreviousStep;
window.resetAll = resetAll;
window.loadSampleCase = loadSampleCase;
window.handleHeirToggle = handleHeirToggle;
window.handleHeirCount = handleHeirCount;
window.calculateAndShowResults = calculateAndShowResults;
window.saveCurrentCase = saveCurrentCase;

/**
 * بدء التطبيق عند تحميل الصفحة
 */
document.addEventListener('DOMContentLoaded', init);