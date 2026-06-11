/**
 * MemeGuess Pro - Game Controller Logic
 * Core Engine, Sound Synth, Confetti Canvas, and LocalStorage State
 */

// Sound Synthesizer Class using Web Audio API
class CyberSynth {
    constructor() {
        this.ctx = null;
        this.enabled = localStorage.getItem('sfx_enabled') !== 'false';
    }

    init() {
        if (!this.ctx) {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    toggle() {
        this.enabled = !this.enabled;
        localStorage.setItem('sfx_enabled', this.enabled);
        return this.enabled;
    }

    playClick() {
        if (!this.enabled) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.exponentialRampToValueAtTime(200, now + 0.08);

        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.08);
    }

    playWrong() {
        if (!this.enabled) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(120, now);
        osc.frequency.linearRampToValueAtTime(80, now + 0.25);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(300, now);

        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.25);
    }

    playClose() {
        if (!this.enabled) return;
        this.init();
        const now = this.ctx.currentTime;
        
        // Double rising beep
        const playBeep = (freqStart, freqEnd, startTime, duration) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freqStart, startTime);
            osc.frequency.exponentialRampToValueAtTime(freqEnd, startTime + duration);
            
            gain.gain.setValueAtTime(0.08, startTime);
            gain.gain.exponentialRampToValueAtTime(0.005, startTime + duration);
            
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            
            osc.start(startTime);
            osc.stop(startTime + duration);
        };

        playBeep(350, 480, now, 0.12);
        playBeep(480, 680, now + 0.12, 0.16);
    }

    playDifficultyChange() {
        if (!this.enabled) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.3);

        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.005, now + 0.3);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.3);
    }

    playVictory() {
        if (!this.enabled) return;
        this.init();
        const now = this.ctx.currentTime;
        
        // C Major Arpeggio chime
        const notes = [
            { f: 523.25, t: 0.0 }, // C5
            { f: 659.25, t: 0.08 }, // E5
            { f: 783.99, t: 0.16 }, // G5
            { f: 1046.50, t: 0.24 } // C6
        ];

        notes.forEach(note => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            
            osc.type = 'sine';
            osc.frequency.setValueAtTime(note.f, now + note.t);
            
            gain.gain.setValueAtTime(0.08, now + note.t);
            gain.gain.exponentialRampToValueAtTime(0.001, now + note.t + 0.4);
            
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            
            osc.start(now + note.t);
            osc.stop(now + note.t + 0.4);
        });
    }
}

// Confetti Particle System
class ConfettiEngine {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.active = false;
        this.colors = ['#00f0ff', '#ff007f', '#39ff14', '#bd00ff', '#fff000', '#ff5e00'];
        
        window.addEventListener('resize', () => {
            if (this.active) {
                this.canvas.width = window.innerWidth;
                this.canvas.height = window.innerHeight;
            }
        });
    }

    start() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        this.canvas.classList.remove('hidden');
        this.particles = [];
        this.active = true;

        // Spawn particles
        for (let i = 0; i < 150; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height - this.canvas.height,
                size: Math.random() * 8 + 4,
                color: this.colors[Math.floor(Math.random() * this.colors.length)],
                speedX: Math.random() * 4 - 2,
                speedY: Math.random() * 5 + 3,
                rotation: Math.random() * 360,
                rotationSpeed: Math.random() * 4 - 2
            });
        }

        this.loop();
    }

    stop() {
        this.active = false;
        this.canvas.classList.add('hidden');
    }

    loop() {
        if (!this.active) return;
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        let finished = true;
        this.particles.forEach(p => {
            p.y += p.speedY;
            p.x += p.speedX;
            p.rotation += p.rotationSpeed;

            this.ctx.save();
            this.ctx.translate(p.x, p.y);
            this.ctx.rotate((p.rotation * Math.PI) / 180);
            this.ctx.fillStyle = p.color;
            this.ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
            this.ctx.restore();

            // Check if any particle is still on screen
            if (p.y < this.canvas.height) {
                finished = false;
            }
        });

        if (finished) {
            this.stop();
        } else {
            requestAnimationFrame(() => this.loop());
        }
    }
}

// Game Configuration & Database Constants
const DIFFICULTY_CONFIG = {
    easy: { min: 1, max: 50, label: 'EASY' },
    medium: { min: 1, max: 100, label: 'MEDIUM' },
    hard: { min: 1, max: 500, label: 'HARD' }
};

const MEME_VAULT = [
    { id: 'accurate', name: 'Accurate (Victory)', category: 'accurate', imageUrl: 'assets/memes/accurate.jpg', description: 'Rajinikanth congratulates the winner!', emoji: '🎯' },
    { id: 'very_close', name: 'Very Close', category: 'very_close', imageUrl: 'assets/memes/very_close.jpg', description: 'Dhanush looking closely from auto-rickshaw.', emoji: '🔥' },
    { id: 'low', name: 'Low', category: 'low', imageUrl: 'assets/memes/low.jpg', description: 'Genelia looking skeptical and disappointed.', emoji: '📈' },
    { id: 'too_low', name: 'Too Low', category: 'too_low', imageUrl: 'assets/memes/too_low.jpg', description: 'Dhanush crying emotional breakdown.', emoji: '⬇️' },
    { id: 'high', name: 'High', category: 'high', imageUrl: 'assets/memes/high.jpg', description: 'Disappointed cricket fan.', emoji: '📉' },
    { id: 'too_high', name: 'Too High', category: 'too_high', imageUrl: 'assets/memes/too_high.jpg', description: 'Vijay: Thambi Keelaerangu Pha (Brother, go down!).', emoji: '⬆️' }
];

// App/Game State Management
const gameState = {
    difficulty: 'easy',
    secretNumber: null,
    currentScore: 100,
    attempts: 0,
    history: [],
    unlockedMemes: new Set(),
    bestScores: {
        easy: null,
        medium: null,
        hard: null
    }
};

// Instantiate Helpers
const synth = new CyberSynth();
const confetti = new ConfettiEngine('confetti-canvas');

// DOM Elements cache
const DOM = {
    guessInput: document.getElementById('guess-input'),
    guessForm: document.getElementById('guess-form'),
    submitBtn: document.getElementById('submit-btn'),
    alertBox: document.getElementById('alert-box'),
    soundToggle: document.getElementById('sound-toggle'),
    soundIcon: document.getElementById('sound-icon'),
    resetStats: document.getElementById('reset-stats'),
    
    // Difficulty
    diffEasy: document.getElementById('diff-easy'),
    diffMedium: document.getElementById('diff-medium'),
    diffHard: document.getElementById('diff-hard'),
    currentRangeText: document.getElementById('current-range-text'),
    
    // Stats displays
    statCurrentScore: document.getElementById('stat-current-score'),
    statAttempts: document.getElementById('stat-attempts'),
    statDifficulty: document.getElementById('stat-difficulty'),
    statMemesUnlocked: document.getElementById('stat-memes-unlocked'),
    statBestScore: document.getElementById('stat-best-score'),
    guessHistoryList: document.getElementById('guess-history-list'),
    
    // Reaction screen
    memeIdleState: document.getElementById('meme-idle-state'),
    memeActiveState: document.getElementById('meme-active-state'),
    reactionEmoji: document.getElementById('reaction-emoji'),
    reactionText: document.getElementById('reaction-text'),
    reactionMemeImage: document.getElementById('reaction-meme-image'),
    
    // Vault
    memeGalleryGrid: document.getElementById('meme-gallery-grid'),
    vaultBadgeCount: document.getElementById('vault-badge-count'),
    filterTabs: document.querySelectorAll('.filter-tab'),
    
    // Victory Modal
    victoryModal: document.getElementById('victory-modal'),
    closeModal: document.getElementById('close-modal'),
    vSecretNumber: document.getElementById('v-secret-number'),
    vFinalScore: document.getElementById('v-final-score'),
    vAttempts: document.getElementById('v-attempts'),
    vDifficulty: document.getElementById('v-difficulty'),
    playAgainBtn: document.getElementById('play-again-btn'),
    
    // Adjusters
    adjustDown5: document.getElementById('adjust-down-5'),
    adjustDown1: document.getElementById('adjust-down-1'),
    adjustUp1: document.getElementById('adjust-up-1'),
    adjustUp5: document.getElementById('adjust-up-5')
};

// Initialize Application
function initialize() {
    loadSavedState();
    setupAmbientParticles();
    bindEventListeners();
    startNewGame(gameState.difficulty, false); // start first game silently
    renderVault('all');
}

// Load configurations from Local Storage
function loadSavedState() {
    // Sound settings
    updateSoundUI(synth.enabled);

    // High Scores
    const savedScores = localStorage.getItem('memeguess_best_scores');
    if (savedScores) {
        try {
            gameState.bestScores = JSON.parse(savedScores);
        } catch (e) {
            console.error('Failed to parse high scores:', e);
        }
    }

    // Unlocked Memes
    const savedMemes = localStorage.getItem('memeguess_unlocked_memes');
    if (savedMemes) {
        try {
            const list = JSON.parse(savedMemes);
            list.forEach(m => gameState.unlockedMemes.add(m));
        } catch (e) {
            console.error('Failed to parse unlocked memes:', e);
        }
    }
}

// Generate background matrix floating particles
function setupAmbientParticles() {
    const container = document.getElementById('particle-container');
    if (!container) return;

    const count = 40;
    for (let i = 0; i < count; i++) {
        const p = document.createElement('div');
        p.classList.add('bg-particle');
        
        // Random styles
        const size = Math.random() * 3 + 1;
        p.style.width = `${size}px`;
        p.style.height = `${size}px`;
        p.style.left = `${Math.random() * 100}%`;
        p.style.top = `${Math.random() * 100}%`;
        p.style.position = 'absolute';
        p.style.background = Math.random() > 0.5 ? 'var(--neon-blue)' : 'var(--neon-pink)';
        p.style.borderRadius = '50%';
        p.style.opacity = Math.random() * 0.35 + 0.15;
        p.style.boxShadow = `0 0 8px ${p.style.background}`;
        
        // Floating movement keyframe styles
        p.style.animation = `float-particle ${Math.random() * 10 + 10}s linear infinite`;
        p.style.animationDelay = `${Math.random() * -10}s`;
        
        container.appendChild(p);
    }

    // Dynamic style sheet for particle floats to avoid bloated CSS
    const style = document.createElement('style');
    style.innerHTML = `
        @keyframes float-particle {
            0% { transform: translateY(0) translateX(0); }
            50% { transform: translateY(-30px) translateX(15px); }
            100% { transform: translateY(-60px) translateX(0); }
        }
    `;
    document.head.appendChild(style);
}

// Update the sound icon & button UI
function updateSoundUI(enabled) {
    DOM.soundIcon.textContent = enabled ? '🔊' : '🔇';
    DOM.soundToggle.querySelector('.button-text').textContent = enabled ? 'SFX ON' : 'SFX OFF';
    if (enabled) {
        DOM.soundToggle.classList.add('primary-glow');
        DOM.soundToggle.classList.remove('primary-glow-pink');
    } else {
        DOM.soundToggle.classList.remove('primary-glow');
        DOM.soundToggle.classList.add('primary-glow-pink');
    }
}

// Bind Page Events
function bindEventListeners() {
    // Sound Button
    DOM.soundToggle.addEventListener('click', () => {
        const enabled = synth.toggle();
        updateSoundUI(enabled);
        synth.playClick();
    });

    // Reset statistics button
    DOM.resetStats.addEventListener('click', () => {
        synth.playClick();
        if (confirm('Are you sure you want to reset all high scores and gallery unlocks?')) {
            localStorage.removeItem('memeguess_best_scores');
            localStorage.removeItem('memeguess_unlocked_memes');
            gameState.bestScores = { easy: null, medium: null, hard: null };
            gameState.unlockedMemes.clear();
            localStorage.setItem('memeguess_unlocked_memes', JSON.stringify([]));
            
            // Re-render
            updateDashboardStats();
            renderVault('all');
            showAlert('Statistics and Gallery successfully wiped!', 'info');
        }
    });

    // Difficulty switch buttons
    const handleDifficultyChange = (difficulty, element) => {
        if (gameState.difficulty === difficulty) return;
        
        // Remove active state
        document.querySelectorAll('.diff-btn').forEach(btn => btn.classList.remove('active'));
        element.classList.add('active');

        // Set state roles for accessibility
        document.querySelectorAll('.diff-btn').forEach(btn => btn.setAttribute('aria-checked', 'false'));
        element.setAttribute('aria-checked', 'true');

        synth.playDifficultyChange();
        startNewGame(difficulty, true);
    };

    DOM.diffEasy.addEventListener('click', (e) => handleDifficultyChange('easy', DOM.diffEasy));
    DOM.diffMedium.addEventListener('click', (e) => handleDifficultyChange('medium', DOM.diffMedium));
    DOM.diffHard.addEventListener('click', (e) => handleDifficultyChange('hard', DOM.diffHard));

    // Guess Form Submit
    DOM.guessForm.addEventListener('submit', (e) => {
        e.preventDefault();
        submitGuess();
    });

    // Adjusters
    DOM.adjustDown5.addEventListener('click', () => adjustGuess(-5));
    DOM.adjustDown1.addEventListener('click', () => adjustGuess(-1));
    DOM.adjustUp1.addEventListener('click', () => adjustGuess(1));
    DOM.adjustUp5.addEventListener('click', () => adjustGuess(5));

    // Close Victory Modal
    DOM.closeModal.addEventListener('click', () => {
        synth.playClick();
        hideVictoryModal();
    });

    DOM.victoryModal.addEventListener('click', (e) => {
        if (e.target === DOM.victoryModal) {
            hideVictoryModal();
        }
    });

    // Modal Play Again Button
    DOM.playAgainBtn.addEventListener('click', () => {
        synth.playDifficultyChange();
        hideVictoryModal();
        startNewGame(gameState.difficulty, true);
    });

    // Meme gallery filter tabs
    DOM.filterTabs.forEach(tab => {
        tab.addEventListener('click', (e) => {
            synth.playClick();
            DOM.filterTabs.forEach(t => {
                t.classList.remove('active');
                t.setAttribute('aria-selected', 'false');
            });
            tab.classList.add('active');
            tab.setAttribute('aria-selected', 'true');
            
            const filterVal = tab.getAttribute('data-filter');
            renderVault(filterVal);
        });
    });

    // Accessibility support: key listeners on modal closing
    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !DOM.victoryModal.classList.contains('hidden')) {
            hideVictoryModal();
        }
    });
}

// Modify Current Guess inputs
function adjustGuess(amount) {
    synth.playClick();
    const minVal = parseInt(DOM.guessInput.min) || 1;
    const maxVal = parseInt(DOM.guessInput.max) || 50;
    
    let currentVal = parseInt(DOM.guessInput.value);
    if (isNaN(currentVal)) {
        currentVal = Math.round((minVal + maxVal) / 2); // default to midpoint if blank
    } else {
        currentVal = Math.max(minVal, Math.min(maxVal, currentVal + amount));
    }
    
    DOM.guessInput.value = currentVal;
    DOM.guessInput.focus();
}

// Launch a fresh game cycle
function startNewGame(difficulty, playEffects = true) {
    const config = DIFFICULTY_CONFIG[difficulty];
    gameState.difficulty = difficulty;
    
    // Generate new secret number
    gameState.secretNumber = Math.floor(Math.random() * (config.max - config.min + 1)) + config.min;
    gameState.currentScore = 100;
    gameState.attempts = 0;
    gameState.history = [];
    
    // Debug helper - console logging
    console.log(`[SYS DECRYPT] Mode: ${difficulty.toUpperCase()} | Range: ${config.min}-${config.max} | Decrypt Code: ${gameState.secretNumber}`);

    // Update Input limits
    DOM.guessInput.min = config.min;
    DOM.guessInput.max = config.max;
    DOM.guessInput.placeholder = `${config.min} – ${config.max}`;
    DOM.guessInput.value = '';
    
    // Update dashboard labels
    DOM.currentRangeText.textContent = `${config.min} – ${config.max}`;
    
    // Reset glow indicator classes on panel
    const consoleCard = document.querySelector('.console-card');
    consoleCard.className = 'console-card glass-panel'; // clear out colored glow rings

    // Reset reaction panels back to idle
    DOM.memeActiveState.classList.add('hidden');
    DOM.memeIdleState.classList.remove('hidden');
    hideAlert();
    
    // Re-draw history list and stats
    updateDashboardStats();
    renderHistory();
    
    if (playEffects) {
        DOM.guessInput.focus();
    }
}

// Perform Guess submissions
function submitGuess() {
    const rawValue = DOM.guessInput.value;
    const guessVal = parseInt(rawValue);
    const config = DIFFICULTY_CONFIG[gameState.difficulty];

    // 1. Validation
    if (rawValue.trim() === '' || isNaN(guessVal) || guessVal < config.min || guessVal > config.max) {
        triggerValidationFailure(`Input must be a valid integer between ${config.min} and ${config.max}.`);
        return;
    }

    hideAlert();
    gameState.attempts++;

    // Calculate details
    const difference = guessVal - gameState.secretNumber;
    const absDiff = Math.abs(difference);
    const rangeSize = config.max - config.min + 1;
    const pctDiff = absDiff / rangeSize;

    let category = '';
    let text = '';
    let emoji = '';
    let glowClass = '';

    // Proximity Category Mapping
    if (difference === 0) {
        category = 'accurate';
        text = 'ACCURATE!';
        emoji = '🎯';
        glowClass = 'primary-glow-green';
    } else if (pctDiff <= 0.05) {
        category = 'very_close';
        text = 'VERY CLOSE!';
        emoji = '🔥';
        glowClass = 'primary-glow-purple';
    } else if (difference < 0) {
        // Guess is low
        if (pctDiff <= 0.15) {
            category = 'low';
            text = 'LOW';
            emoji = '📈';
            glowClass = 'primary-glow';
        } else {
            category = 'too_low';
            text = 'TOO LOW!';
            emoji = '⬇️';
            glowClass = 'primary-glow-orange';
        }
    } else {
        // Guess is high
        if (pctDiff <= 0.15) {
            category = 'high';
            text = 'HIGH';
            emoji = '📉';
            glowClass = 'primary-glow-yellow';
        } else {
            category = 'too_high';
            text = 'TOO HIGH!';
            emoji = '⬆️';
            glowClass = 'primary-glow-pink';
        }
    }

    // Deduct Score
    if (category !== 'accurate') {
        gameState.currentScore = Math.max(0, gameState.currentScore - 5);
        synth.playWrong();
    } else {
        synth.playVictory();
    }

    // Add to history
    gameState.history.unshift({
        guess: guessVal,
        category: category,
        difference: difference
    });
    if (gameState.history.length > 5) {
        gameState.history.pop();
    }

    // Unlock Meme in Vault
    unlockMemeCategory(category);

    // Update Console panel glow border matching the category
    const consoleCard = document.querySelector('.console-card');
    consoleCard.className = `console-card glass-panel ${glowClass}`;

    // Update Displays
    updateDashboardStats();
    renderHistory();
    displayReaction(category, text, emoji);

    // Check Victory condition
    if (category === 'accurate') {
        triggerVictory();
    } else {
        // Clear input field for next guess
        DOM.guessInput.value = '';
        DOM.guessInput.focus();
        
        // If score hit 0, show game over alert or encourage to keep guessing
        if (gameState.currentScore === 0) {
            showAlert('Score is 0! The decryption code remains scrambled. Keep guessing to crack it!', 'warn');
        }
    }
}

// Display Reaction Meme
function displayReaction(category, text, emoji) {
    DOM.memeIdleState.classList.add('hidden');
    DOM.memeActiveState.classList.remove('hidden');

    DOM.reactionEmoji.textContent = emoji;
    DOM.reactionText.textContent = text;
    
    // Dynamically update bubble class matching category color
    const speechBubble = DOM.reactionBubbleSpeech || document.getElementById('reaction-speech-bubble');
    speechBubble.className = `meme-bubble-speech ${category}`;

    // Load meme image asset
    const memeData = MEME_VAULT.find(m => m.category === category);
    if (memeData) {
        // Set image source and trigger animation reload
        DOM.reactionMemeImage.src = memeData.imageUrl;
        DOM.reactionMemeImage.alt = memeData.description;
        
        // Force element reflow to reset keyframe slide/pop animations
        const container = DOM.reactionMemeImage.parentElement;
        container.style.animation = 'none';
        container.offsetHeight; // trigger reflow
        container.style.animation = 'meme-in 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)';
    }
}

// Invalid Guess Warnings
function triggerValidationFailure(message) {
    synth.playWrong();
    
    // Shake elements
    DOM.guessInput.classList.add('shake-element');
    const consoleCard = document.querySelector('.console-card');
    consoleCard.classList.add('shake-element');

    setTimeout(() => {
        DOM.guessInput.classList.remove('shake-element');
        consoleCard.classList.remove('shake-element');
    }, 450);

    showAlert(message, 'error');
}

// Show/Hide Alert Banners
function showAlert(message, type) {
    DOM.alertBox.textContent = message;
    DOM.alertBox.className = `alert-box alert-${type}`;
    DOM.alertBox.classList.remove('hidden');
}

function hideAlert() {
    DOM.alertBox.classList.add('hidden');
}

// Add feedback categorization triggers for styling alerts
const styleAlertsSheet = document.createElement('style');
styleAlertsSheet.innerHTML = `
    .alert-error { background: rgba(255, 0, 127, 0.15); border-color: rgba(255, 0, 127, 0.3); color: #ff66a3; }
    .alert-info { background: rgba(0, 240, 255, 0.15); border-color: rgba(0, 240, 255, 0.3); color: #66e3ff; }
    .alert-warn { background: rgba(255, 240, 0, 0.15); border-color: rgba(255, 240, 0, 0.3); color: #ffe666; }
    
    /* Category styles for speech bubble texts */
    .meme-bubble-speech.accurate { border-color: var(--neon-green); color: var(--neon-green); background: rgba(57, 255, 20, 0.08); }
    .meme-bubble-speech.very_close { border-color: var(--neon-purple); color: var(--neon-purple); background: rgba(189, 0, 255, 0.08); }
    .meme-bubble-speech.low { border-color: var(--neon-blue); color: var(--neon-blue); background: rgba(0, 240, 255, 0.08); }
    .meme-bubble-speech.too_low { border-color: var(--neon-orange); color: var(--neon-orange); background: rgba(255, 94, 0, 0.08); }
    .meme-bubble-speech.high { border-color: var(--neon-yellow); color: var(--neon-yellow); background: rgba(255, 240, 0, 0.08); }
    .meme-bubble-speech.too_high { border-color: var(--neon-pink); color: var(--neon-pink); background: rgba(255, 0, 127, 0.08); }
`;
document.head.appendChild(styleAlertsSheet);

// Vault unlocking routines
function unlockMemeCategory(category) {
    if (!gameState.unlockedMemes.has(category)) {
        gameState.unlockedMemes.add(category);
        
        // Save to local storage
        localStorage.setItem(
            'memeguess_unlocked_memes', 
            JSON.stringify(Array.from(gameState.unlockedMemes))
        );
        
        // Trigger a notification alert or visual cue in future
        console.log(`[SYS STORAGE] Unlocked meme: ${category}`);
        renderVault(document.querySelector('.filter-tab.active')?.getAttribute('data-filter') || 'all');
    }
}

// Render the historical guess badges
function renderHistory() {
    DOM.guessHistoryList.innerHTML = '';
    
    if (gameState.history.length === 0) {
        const li = document.createElement('li');
        li.className = 'history-empty';
        li.textContent = 'No guesses made yet';
        DOM.guessHistoryList.appendChild(li);
        return;
    }

    gameState.history.forEach(item => {
        const li = document.createElement('li');
        // Class map based on Category
        const cClass = item.category.replace('_', '-');
        li.className = `history-item ${cClass}`;
        
        // Direction Arrow Emoji
        let arrow = '';
        if (item.category === 'accurate') arrow = '🎯';
        else if (item.difference < 0) arrow = '↑'; // need to go up
        else arrow = '↓'; // need to go down

        li.innerHTML = `
            <span class="h-val">${item.guess}</span>
            <span class="h-indicator">${arrow}</span>
        `;
        DOM.guessHistoryList.appendChild(li);
    });
}

// Update the Dashboard stats
function updateDashboardStats() {
    // Current difficulty and score
    DOM.statCurrentScore.textContent = gameState.currentScore;
    DOM.statAttempts.textContent = gameState.attempts;
    DOM.statDifficulty.textContent = DIFFICULTY_CONFIG[gameState.difficulty].label;
    DOM.statMemesUnlocked.textContent = `${gameState.unlockedMemes.size} / 6`;
    DOM.vaultBadgeCount.textContent = `${gameState.unlockedMemes.size} / 6 UNLOCKED`;

    // Best Score
    const best = gameState.bestScores[gameState.difficulty];
    DOM.statBestScore.textContent = best !== null ? best : '--';
}

// Vault Render
function renderVault(filterVal = 'all') {
    DOM.memeGalleryGrid.innerHTML = '';

    MEME_VAULT.forEach(meme => {
        // Check filter
        if (filterVal !== 'all' && meme.category !== filterVal) {
            return;
        }

        const isUnlocked = gameState.unlockedMemes.has(meme.category);
        const card = document.createElement('div');
        card.className = `gallery-card ${isUnlocked ? 'unlocked' : 'locked'}`;
        card.setAttribute('data-category', meme.category);

        if (isUnlocked) {
            card.innerHTML = `
                <div class="img-wrap">
                    <img src="${meme.imageUrl}" alt="${meme.description}">
                </div>
                <div class="card-footer">
                    <span class="card-title">${meme.emoji} ${meme.category.replace('_', ' ')}</span>
                    <span class="card-category">${meme.name}</span>
                </div>
            `;
            
            // Interaction to preview unlocked meme
            card.addEventListener('click', () => {
                synth.playClick();
                // Play sound corresponding to category to be playful
                if (meme.category === 'accurate') synth.playVictory();
                else if (meme.category === 'very_close') synth.playClose();
                else synth.playWrong();

                // Highlight/bounce animation in place
                card.style.animation = 'none';
                card.offsetHeight;
                card.style.animation = 'icon-bounce 0.6s ease';
                setTimeout(() => card.style.animation = '', 600);
            });

        } else {
            card.innerHTML = `
                <div class="img-wrap">
                    <img src="${meme.imageUrl}" alt="Locked Meme" style="filter: grayscale(1) blur(6px); opacity: 0.25;">
                    <div class="card-lock-overlay">
                        <span class="lock-icon">🔒</span>
                        <span class="lock-text">LOCKED</span>
                    </div>
                </div>
                <div class="card-footer">
                    <span class="card-title">UNKNOWN CATEGORY</span>
                    <span class="card-category">Make a ${meme.category.replace('_', ' ')} guess to unlock</span>
                </div>
            `;
        }

        DOM.memeGalleryGrid.appendChild(card);
    });
}

// Victory Unlocked Screens
function triggerVictory() {
    // 1. Fire Confetti
    confetti.start();

    // 2. Save best score
    const currentBest = gameState.bestScores[gameState.difficulty];
    if (currentBest === null || gameState.currentScore > currentBest) {
        gameState.bestScores[gameState.difficulty] = gameState.currentScore;
        localStorage.setItem('memeguess_best_scores', JSON.stringify(gameState.bestScores));
        
        // Pulse best score stat indicator visually
        DOM.statBestScore.classList.add('pulse-gold');
        setTimeout(() => DOM.statBestScore.classList.remove('pulse-gold'), 2000);
    }

    // 3. Load modal contents
    DOM.vSecretNumber.textContent = gameState.secretNumber;
    DOM.vFinalScore.textContent = gameState.currentScore;
    DOM.vAttempts.textContent = gameState.attempts;
    DOM.vDifficulty.textContent = DIFFICULTY_CONFIG[gameState.difficulty].label;
    
    // Reveal victory modal
    showVictoryModal();
}

function showVictoryModal() {
    DOM.victoryModal.classList.remove('hidden');
    DOM.victoryModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden'; // lock scroll
}

function hideVictoryModal() {
    DOM.victoryModal.classList.add('hidden');
    DOM.victoryModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = ''; // unlock scroll
    confetti.stop();
    startNewGame(gameState.difficulty, true);
}

// Pulse gold keyframe stylesheet injection
const styleGoldPulse = document.createElement('style');
styleGoldPulse.innerHTML = `
    .pulse-gold {
        animation: gold-glow-pulse 1s 2 alternate ease-in-out;
    }
    @keyframes gold-glow-pulse {
        0% { transform: scale(1); text-shadow: 0 0 10px rgba(255, 215, 0, 0.5); }
        100% { transform: scale(1.25); text-shadow: 0 0 25px rgba(255, 215, 0, 1); color: var(--neon-gold); }
    }
`;
document.head.appendChild(styleGoldPulse);

// Start Application on Load
window.addEventListener('DOMContentLoaded', initialize);
