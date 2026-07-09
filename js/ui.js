/**
 * MathQuest Pro 2026 - UI Handler (Anti-Crash Edition)
 */
const UIHandler = (() => {
    const dom = {
        scoreText: document.getElementById('stat-score'),
        xpBar: document.getElementById('xp-bar'),
        xpPercent: document.getElementById('progress-percent'),
        multStatus: document.getElementById('status-mult'),
        modal: document.getElementById('quiz-modal'),
        question: document.getElementById('question-text'),
        options: document.getElementById('options-container'),
        navName: document.getElementById('nav-username'),
        toastContainer: document.getElementById('toast-container')
    };

    // Notifikasi Toast Melayang (Pengganti alert() biar animasi tidak freeze)
    const showToast = (message, type = 'info') => {
        if (!dom.toastContainer) return;
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerText = message;
        
        dom.toastContainer.appendChild(toast);
        setTimeout(() => toast.classList.add('show'), 50);
        
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 400);
        }, 2500);
    };

    const updateScore = (score) => {
        if (dom.scoreText) dom.scoreText.innerText = score;
        const percent = Math.min((score / 100) * 100, 100);
        if (dom.xpBar) dom.xpBar.style.width = `${percent}%`;
        if (dom.xpPercent) dom.xpPercent.innerText = `${Math.floor(percent)}%`;
    };

   const updateLevelAccess = (level) => {
        const multStatus = document.getElementById('status-mult');
        const divStatus = document.getElementById('status-div');

        if (level >= 2 && multStatus) {
            multStatus.innerText = "Terbuka ✨";
            multStatus.style.color = "#22d3ee";
        }
        if (level >= 3 && divStatus) {
            divStatus.innerText = "Terbuka ✨";
            divStatus.style.color = "#22d3ee";
        }
    };
    const unlockBadge = (id) => {
        const el = document.getElementById(`badge-${id}`);
        if (el) el.classList.add('unlocked');
    };

    
    const openQuizModal = (problemData) => {
        if (!dom.question || !dom.options || !dom.modal) return;
        dom.question.innerText = problemData.question;
        dom.options.innerHTML = '';

        problemData.options.forEach(opt => {
            const btn = document.createElement('button');
            btn.className = 'option-btn';
            btn.innerText = opt;
            
            // PERBAIKAN UTAMA: Gunakan callback dinamis agar browser mencari 
            // fungsi checkPlayerAnswer saat tombol DIKLIK, bukan saat tombol dibuat.
            btn.addEventListener('click', () => {
                if (typeof AppCore !== 'undefined' && typeof AppCore.checkPlayerAnswer === 'function') {
                    AppCore.checkPlayerAnswer(opt);
                } else {
                    console.error("AppCore.checkPlayerAnswer belum siap!");
                }
            });
            
            dom.options.appendChild(btn);
        });
        dom.modal.classList.add('active');
    };

    const closeModal = () => {
        if (dom.modal) dom.modal.classList.remove('active');
    };

    const initStaticText = (name) => {
        if (dom.navName && !dom.navName.matches(':focus')) {
            dom.navName.innerText = name;
        }
    };

    return { 
        updateScore, 
        updateLevelAccess, 
        unlockBadge, 
        openQuizModal, 
        closeModal, 
        initStaticText, 
        showToast 
    };
})();