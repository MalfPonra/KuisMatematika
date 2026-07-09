/**
 * MathQuest Pro 2026 - Core State Engine (Audio Sync Edition)
 */
const AppCore = (() => {
    const DEFAULT_STATE = {
        score: 0,
        username: "Poundra Al Fasya",
        currentGameType: null,
        currentAnswer: null,
        levelUnlocked: 1
    };

    const savedData = localStorage.getItem('math_quest_pro_v2026');
    const localState = savedData ? JSON.parse(savedData) : DEFAULT_STATE;

    // ==========================================================================
    // LOGIKA AUDIO SESUAI NYAWA KODEMU
    // ==========================================================================
    const bgMusic = new Audio('chopinno9.mp3');
    bgMusic.loop = true;

    // Ambil status audio terakhir dari localStorage (default '1' alias aktif jika belum ada)
    let musicEnabled = localStorage.getItem('trash-music-enabled') !== '0';

    const playBackgroundMusic = () => {
        if (!musicEnabled || !bgMusic) return;
        try {
            // Set volume dari localStorage atau default ke 0.25 biar ramah di telinga
            bgMusic.volume = Number(localStorage.getItem('trash-music-volume') || 0.25);
            
            const p = bgMusic.play();
            if (p && p.catch) p.catch(() => {});
        } catch (e) {
            // Abaikan error autoplay browser jika user belum melakukan interaksi klik
        }
    };

    const pauseBackgroundMusic = () => {
        if (!bgMusic) return;
        bgMusic.pause();
    };

    const toggleMusic = () => {
        musicEnabled = !musicEnabled;
        localStorage.setItem('trash-music-enabled', musicEnabled ? '1' : '0');
        
        const toggleMusicBtn = document.getElementById('btn-toggle-audio');
        if (!toggleMusicBtn) return;

        if (musicEnabled) {
            playBackgroundMusic();
            toggleMusicBtn.textContent = '🎵 Musik: On';
            toggleMusicBtn.classList.add('active');
            UIHandler.showToast("🔊 Musik latar diaktifkan", "info");
        } else {
            pauseBackgroundMusic();
            toggleMusicBtn.textContent = '🎵 Musik: Off';
            toggleMusicBtn.classList.remove('active');
            UIHandler.showToast("🔇 Musik latar dimatikan", "info");
        }
    };

    // Fungsi otomatis untuk sinkronisasi teks tombol saat pertama kali aplikasi dimuat
    const syncMusicButtonUI = () => {
        const toggleMusicBtn = document.getElementById('btn-toggle-audio');
        if (!toggleMusicBtn) return;

        if (musicEnabled) {
            toggleMusicBtn.textContent = '🎵 Musik: On';
            toggleMusicBtn.classList.add('active');
            // Coba putar otomatis, kalau diblokir autoplay nanti akan menyala begitu user klik apapun
            playBackgroundMusic(); 
        } else {
            toggleMusicBtn.textContent = '🎵 Musik: Off';
            toggleMusicBtn.classList.remove('active');
        }
    };

    // ==========================================================================
    // INTI ENGINE GAME
    // ==========================================================================
    const runBadgeCheck = (currentScore) => {
        if (currentScore >= 10) UIHandler.unlockBadge(1);

        if (currentScore >= 50) {
            UIHandler.unlockBadge(2);
            if (localState.levelUnlocked < 2) {
                localState.levelUnlocked = 2;
                UIHandler.updateLevelAccess(2);
            }
        }
        // Tambahan untuk mendeteksi kunci Pembagian di skor 75
        if (currentScore >= 75) {
            if (localState.levelUnlocked < 3) {
                localState.levelUnlocked = 3;
                UIHandler.updateLevelAccess(3);
            }
        }

        if (currentScore >= 100) UIHandler.unlockBadge(3);
    };

    const stateHandler = {
        set(target, property, value) {
            target[property] = value;
            if (property === 'score') {
                UIHandler.updateScore(value);
                runBadgeCheck(value);
            }
            if (property === 'levelUnlocked') {
                UIHandler.updateLevelAccess(value);
            }
            localStorage.setItem('math_quest_pro_v2026', JSON.stringify(target));
            return true;
        }
    };

    const state = new Proxy(localState, stateHandler);

   const checkPlayerAnswer = (selectedOption) => {
        if (window.quizTimerInterval) clearInterval(window.quizTimerInterval);
        
        // Ambil tipe game yang sedang aktif secara aman sebelum state berubah
        const activeGameType = state.currentGameType || 'addition';
        
        if (Number(selectedOption) === Number(state.currentAnswer)) {
            UIHandler.showToast("🎉 HEBAT! Jawaban kamu benar (+10 Poin)", "success");
            state.score += 10; // Ini akan memicu update skor & lencana
            
            // Loop kontinu: buat soal baru setelah jeda 1 detik
            setTimeout(() => {
                // FIX UTAMA: Gunakan activeGameType agar tipenya terkunci murni 
                const nextProblem = MathEngine.getProblem(activeGameType, state.score);
                state.currentAnswer = nextProblem.answer;
                UIHandler.openQuizModal(nextProblem);
                if (typeof window.startQuizCountdown === 'function') {
                    window.startQuizCountdown();
                }
            }, 1000);
            
        } else {
            UIHandler.showToast("❌ Salah hitung! Coba periksa lagi jawabanmu.", "error");
            if (typeof window.startQuizCountdown === 'function') {
                window.startQuizCountdown();
            }
        }
    };

    const resetData = () => {
        UIHandler.showToast("♻️ Menghapus progres... Halaman akan dimuat ulang.", "info");
        setTimeout(() => {
            localStorage.removeItem('math_quest_pro_v2026');
            window.location.reload();
        }, 1500);
    };

    return { 
        state, 
        resetData,
        checkAchievements: runBadgeCheck,
        checkPlayerAnswer,
        toggleMusic,
        syncMusicButtonUI,
        playBackgroundMusic
    };
})();