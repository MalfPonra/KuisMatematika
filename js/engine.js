/**
 * MathQuest Pro 2026 - Game Engine (Division Included & Cleaned)
 */
const MathEngine = (() => {
    // Fungsi pembantu untuk membuat angka acak
    const getRandom = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

    const generators = {
        addition: (score) => {
            // Makin tinggi skor, angka makin menantang
            const maxVal = score >= 50 ? 50 : 20;
            const a = getRandom(1, maxVal);
            const b = getRandom(1, maxVal);
            return { question: `${a} + ${b}`, correct: a + b };
        },
        subtraction: (score) => {
            const maxVal = score >= 50 ? 50 : 20;
            const a = getRandom(10, maxVal + 10);
            const b = getRandom(1, a); // Memastikan hasil tidak minus
            return { question: `${a} - ${b}`, correct: a - b };
        },
        multiplication: () => {
            const a = getRandom(1, 10);
            const b = getRandom(1, 9);
            return { question: `${a} × ${b}`, correct: a * b };
        },
        // TRIK RPL: Bikin pembagian yang hasilnya selalu bulat bersih
        division: () => {
            const hasilBagi = getRandom(1, 10); // Jawaban benar
            const pembagi = getRandom(1, 9);
            const angkaSoal = hasilBagi * pembagi; // Angka depan soal
            return { question: `${angkaSoal} ÷ ${pembagi}`, correct: hasilBagi };
        }
    };

    const generateOptions = (correctAnswer) => {
        const options = new Set();
        options.add(Number(correctAnswer));

        // Buat 3 pilihan jawaban palsu di sekitar jawaban asli
        let attempts = 0;
        while (options.size < 4 && attempts < 20) {
            const variance = getRandom(-3, 3); // Jarak angka lebih rapat biar menantang
            const fakeAnswer = Number(correctAnswer) + variance;
            if (fakeAnswer >= 1) { // Hasil pembagian minimal 1
                options.add(fakeAnswer);
            }
            attempts++;
        }

        // Jalur darurat jika gagal membuat variasi angka unik
        while (options.size < 4) {
            options.add(options.size + Number(correctAnswer) + 1);
        }

        // Acak urutan array pilihan jawaban
        return Array.from(options).sort(() => Math.random() - 0.5);
    };

    const getProblem = (type, currentScore) => {
        // Fallback otomatis jika tipe modul tidak terdefinisi dengan baik
        const activeType = generators[type] ? type : 'addition';
        const safeScore = Number(currentScore) || 0;

        try {
            const problem = generators[activeType](safeScore);
            return {
                question: problem.question,
                answer: Number(problem.correct),
                options: generateOptions(problem.correct)
            };
        } catch (error) {
            console.error("MathEngine Error:", error);
            // Return cadangan darurat super aman agar game TIDAK FREEZE
            return { question: "10 ÷ 2", answer: 5, options: [3, 4, 5, 6] };
        }
    };

    return { getProblem };
})();