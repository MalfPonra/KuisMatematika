/**
 * MathQuest Pro 2026 - App Controller
 */
document.addEventListener('DOMContentLoaded', () => {
    // FIX UTAMA: Sinkronisasikan status UI tombol musik saat halaman dimuat
    if (typeof AppCore !== 'undefined' && typeof AppCore.syncMusicButtonUI === 'function') {
        AppCore.syncMusicButtonUI();
    }

    let timeLeft = 10;
    const timerBar = document.getElementById('timer-bar');
    const btnAudio = document.getElementById('btn-toggle-audio');
    
    if (btnAudio) {
        btnAudio.addEventListener('click', AppCore.toggleMusic);
    }

    // Aktifkan musik secara otomatis pada interaksi/klik pertama user di halaman (Bypass Autoplay Policy)
    document.body.addEventListener('click', () => {
        if (typeof AppCore !== 'undefined' && typeof AppCore.playBackgroundMusic === 'function') {
            AppCore.playBackgroundMusic();
        }
    }, { once: true }); // 'once: true' memastikan event listener ini langsung dihapus setelah sekali klik

    // Sinkronisasi data awal ke UI
    UIHandler.initStaticText(AppCore.state.username);
    UIHandler.updateScore(AppCore.state.score);
    UIHandler.updateLevelAccess(AppCore.state.levelUnlocked);
    AppCore.checkAchievements(AppCore.state.score);

    // Manajemen pengubahan nama pemain
    const navName = document.getElementById('nav-username');
    if (navName) {
        navName.addEventListener('blur', () => {
            const newName = navName.innerText.trim() || "Pemain";
            AppCore.state.username = newName;
            UIHandler.showToast(`Nama profil diperbarui: ${newName}`, "info");
        });

        navName.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                navName.blur();
            }
        });
    }

    // Klik Kartu Modul Game
    document.querySelectorAll('.game-card').forEach(card => {
        card.addEventListener('click', () => {
            const gameType = card.getAttribute('data-game');
            if (gameType === 'multiplication' && AppCore.state.levelUnlocked < 2) {
                UIHandler.showToast("🔒 Modul Terkunci! Kumpulkan 50 skor terlebih dahulu.", "error");
                return;
            }
            if (gameType === 'division' && AppCore.state.levelUnlocked < 3) {
                UIHandler.showToast("🔒 Modul Terkunci! Kumpulkan 75 skor terlebih dahulu.", "error");
                return;
            }
            launchGameSession(gameType); 
        });
    });

    // Tombol Mulai Kilat
    const quickPlay = document.getElementById('btn-quick-play');
    if (quickPlay) {
        quickPlay.addEventListener('click', () => {
            const types = ['addition', 'subtraction'];
            if (AppCore.state.levelUnlocked >= 2) types.push('multiplication');
            if (AppCore.state.levelUnlocked >= 3) types.push('division');
            
            launchGameSession(types[Math.floor(Math.random() * types.length)]);
        });
    }

    if (document.getElementById('btn-close-modal')) {
        document.getElementById('btn-close-modal').addEventListener('click', () => {
            if (window.quizTimerInterval) clearInterval(window.quizTimerInterval);
            UIHandler.closeModal();
        });
    }
    
    if (document.getElementById('btn-reset')) {
        document.getElementById('btn-reset').addEventListener('click', AppCore.resetData);
    }

    // Fungsi peluncur sesi kuis utama
    function launchGameSession(type) {
        AppCore.state.currentGameType = type; 
        const problem = MathEngine.getProblem(type, AppCore.state.score);
        AppCore.state.currentAnswer = problem.answer;
        UIHandler.openQuizModal(problem);
        window.startQuizCountdown();
    }

    // Fungsi timer global
    window.startQuizCountdown = function() {
        if (window.quizTimerInterval) clearInterval(window.quizTimerInterval);
        timeLeft = 10;
        if (timerBar) timerBar.style.width = '100%';

        window.quizTimerInterval = setInterval(() => {
            timeLeft -= 0.1;
            const percentage = (timeLeft / 10) * 100;
            if (timerBar) timerBar.style.width = `${percentage}%`;

            if (timeLeft <= 0) {
                clearInterval(window.quizTimerInterval);
                UIHandler.showToast("⏰ Waktu habis! Silakan coba sesi berikutnya.", "error");
                UIHandler.closeModal();
            }
        }, 100);
    };
});