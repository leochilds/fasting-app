class FastingTracker {
    constructor() {
        this.currentFast = null;
        this.timer = null;
        this.deferredPrompt = null;

        this.initializeElements();
        this.loadState();
        this.setupEventListeners();
        this.setupPWAPrompt();
        this.updateDisplay();
    }

    initializeElements() {
        this.elements = {
            statusCard: document.getElementById('statusCard'),
            statusTitle: document.getElementById('statusTitle'),
            timer: document.getElementById('timer'),
            timerLabel: document.getElementById('timerLabel'),
            startBtn: document.getElementById('startBtn'),
            pauseBtn: document.getElementById('pauseBtn'),
            endBtn: document.getElementById('endBtn'),
            goalHours: document.getElementById('goalHours'),
            progressFill: document.getElementById('progressFill'),
            progressText: document.getElementById('progressText'),
            historyList: document.getElementById('historyList'),
            installPrompt: document.getElementById('installPrompt'),
            installBtn: document.getElementById('installBtn'),
            dismissBtn: document.getElementById('dismissBtn')
        };
    }

    setupEventListeners() {
        this.elements.startBtn.addEventListener('click', () => this.startFast());
        this.elements.pauseBtn.addEventListener('click', () => this.pauseFast());
        this.elements.endBtn.addEventListener('click', () => this.endFast());
        this.elements.goalHours.addEventListener('input', () => this.updateGoal());
        this.elements.installBtn.addEventListener('click', () => this.installApp());
        this.elements.dismissBtn.addEventListener('click', () => this.dismissInstallPrompt());

        // Prevent app reload on pull-down
        document.addEventListener('touchstart', this.handleTouchStart.bind(this), { passive: false });
        document.addEventListener('touchmove', this.handleTouchMove.bind(this), { passive: false });
    }

    setupPWAPrompt() {
        // PWA install prompt
        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            this.deferredPrompt = e;

            // Show install prompt after 30 seconds if not already installed
            setTimeout(() => {
                if (!this.isInstalled()) {
                    this.showInstallPrompt();
                }
            }, 30000);
        });

        window.addEventListener('appinstalled', () => {
            this.hideInstallPrompt();
            this.deferredPrompt = null;
        });
    }

    isInstalled() {
        return window.matchMedia && window.matchMedia('(display-mode: standalone)').matches;
    }

    showInstallPrompt() {
        this.elements.installPrompt.style.display = 'block';
    }

    hideInstallPrompt() {
        this.elements.installPrompt.style.display = 'none';
    }

    installApp() {
        if (this.deferredPrompt) {
            this.deferredPrompt.prompt();
            this.deferredPrompt.userChoice.then((choiceResult) => {
                if (choiceResult.outcome === 'accepted') {
                    console.log('User accepted the install prompt');
                }
                this.deferredPrompt = null;
                this.hideInstallPrompt();
            });
        }
    }

    dismissInstallPrompt() {
        this.hideInstallPrompt();
        // Don't show again for 24 hours
        localStorage.setItem('installPromptDismissed', Date.now().toString());
    }

    handleTouchStart(e) {
        this.touchStartY = e.touches[0].clientY;
    }

    handleTouchMove(e) {
        if (this.touchStartY <= 10 && e.touches[0].clientY > this.touchStartY) {
            e.preventDefault();
        }
    }

    startFast() {
        const now = new Date();
        const goalHours = parseInt(this.elements.goalHours.value) || 24;

        this.currentFast = {
            startTime: now.getTime(),
            pausedTime: 0,
            goalHours: goalHours,
            status: 'active'
        };

        this.saveState();
        this.startTimer();
        this.updateButtons();
        this.updateStatus();

        // Vibration feedback if available
        if (navigator.vibrate) {
            navigator.vibrate(100);
        }
    }

    pauseFast() {
        if (this.currentFast && this.currentFast.status === 'active') {
            this.currentFast.status = 'paused';
            this.currentFast.pausedAt = new Date().getTime();
            this.saveState();
            this.stopTimer();
            this.updateButtons();
            this.updateStatus();

            if (navigator.vibrate) {
                navigator.vibrate([100, 50, 100]);
            }
        }
    }

    resumeFast() {
        if (this.currentFast && this.currentFast.status === 'paused') {
            const pauseDuration = new Date().getTime() - this.currentFast.pausedAt;
            this.currentFast.pausedTime += pauseDuration;
            this.currentFast.status = 'active';
            delete this.currentFast.pausedAt;

            this.saveState();
            this.startTimer();
            this.updateButtons();
            this.updateStatus();
        }
    }

    endFast() {
        if (this.currentFast) {
            const endTime = new Date().getTime();
            const totalDuration = endTime - this.currentFast.startTime - this.currentFast.pausedTime;

            // Save to history
            this.saveFastToHistory(this.currentFast.startTime, endTime, totalDuration);

            this.currentFast = null;
            this.stopTimer();
            this.updateButtons();
            this.updateStatus();
            this.updateProgress();
            this.displayHistory();
            this.saveState();

            if (navigator.vibrate) {
                navigator.vibrate([200, 100, 200, 100, 200]);
            }

            // Show completion message
            this.showCompletionMessage(totalDuration);
        }
    }

    showCompletionMessage(duration) {
        const hours = Math.floor(duration / (1000 * 60 * 60));
        const minutes = Math.floor((duration % (1000 * 60 * 60)) / (1000 * 60));

        // Temporarily update the status to show completion
        this.elements.statusTitle.textContent = 'Fast Completed! 🎉';
        this.elements.timerLabel.textContent = `You fasted for ${hours}h ${minutes}m`;
        this.elements.statusCard.className = 'status-card completed';

        // Reset after 5 seconds
        setTimeout(() => {
            this.updateStatus();
        }, 5000);
    }

    startTimer() {
        this.stopTimer(); // Clear any existing timer
        this.timer = setInterval(() => {
            this.updateDisplay();
        }, 1000);
    }

    stopTimer() {
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
    }

    getCurrentElapsedTime() {
        if (!this.currentFast) return 0;

        const now = new Date().getTime();
        let elapsed = now - this.currentFast.startTime - this.currentFast.pausedTime;

        if (this.currentFast.status === 'paused' && this.currentFast.pausedAt) {
            elapsed = this.currentFast.pausedAt - this.currentFast.startTime - this.currentFast.pausedTime;
        }

        return Math.max(0, elapsed);
    }

    formatTime(milliseconds) {
        const totalSeconds = Math.floor(milliseconds / 1000);
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;

        return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }

    updateDisplay() {
        if (this.currentFast) {
            const elapsed = this.getCurrentElapsedTime();
            this.elements.timer.textContent = this.formatTime(elapsed);
            this.updateProgress();
        }
    }

    updateProgress() {
        if (this.currentFast) {
            const elapsed = this.getCurrentElapsedTime();
            const goalMilliseconds = this.currentFast.goalHours * 60 * 60 * 1000;
            const progress = Math.min(100, (elapsed / goalMilliseconds) * 100);

            this.elements.progressFill.style.width = `${progress}%`;
            this.elements.progressText.textContent = `${Math.floor(progress)}%`;
        } else {
            this.elements.progressFill.style.width = '0%';
            this.elements.progressText.textContent = '0%';
        }
    }

    updateButtons() {
        if (!this.currentFast) {
            this.elements.startBtn.style.display = 'block';
            this.elements.pauseBtn.style.display = 'none';
            this.elements.endBtn.style.display = 'none';
        } else if (this.currentFast.status === 'active') {
            this.elements.startBtn.style.display = 'none';
            this.elements.pauseBtn.style.display = 'block';
            this.elements.endBtn.style.display = 'block';
        } else if (this.currentFast.status === 'paused') {
            this.elements.startBtn.style.display = 'none';
            this.elements.pauseBtn.style.display = 'block';
            this.elements.pauseBtn.textContent = 'Resume Fast';
            this.elements.pauseBtn.onclick = () => this.resumeFast();
            this.elements.endBtn.style.display = 'block';
        }
    }

    updateStatus() {
        if (!this.currentFast) {
            this.elements.statusTitle.textContent = 'Start Your Fast';
            this.elements.timer.textContent = '00:00:00';
            this.elements.timerLabel.textContent = 'Click to begin fasting';
            this.elements.statusCard.className = 'status-card';
        } else {
            const goalText = `Goal: ${this.currentFast.goalHours} hours`;

            if (this.currentFast.status === 'active') {
                this.elements.statusTitle.textContent = 'Fasting in Progress 🌊';
                this.elements.timerLabel.textContent = goalText;
                this.elements.statusCard.className = 'status-card fasting';
                this.elements.pauseBtn.textContent = 'Pause Fast';
                this.elements.pauseBtn.onclick = () => this.pauseFast();
            } else if (this.currentFast.status === 'paused') {
                this.elements.statusTitle.textContent = 'Fast Paused ⏸️';
                this.elements.timerLabel.textContent = goalText + ' (Paused)';
                this.elements.statusCard.className = 'status-card paused';
            }
        }
    }

    updateGoal() {
        if (this.currentFast) {
            this.currentFast.goalHours = parseInt(this.elements.goalHours.value) || 24;
            this.saveState();
            this.updateProgress();
            this.updateStatus();
        }
    }

    saveFastToHistory(startTime, endTime, duration) {
        let history = JSON.parse(localStorage.getItem('fastHistory')) || [];

        const fastRecord = {
            startTime,
            endTime,
            duration,
            goalHours: this.currentFast.goalHours,
            date: new Date(startTime).toISOString()
        };

        history.unshift(fastRecord); // Add to beginning
        history = history.slice(0, 20); // Keep last 20 fasts

        localStorage.setItem('fastHistory', JSON.stringify(history));
    }

    displayHistory() {
        const history = JSON.parse(localStorage.getItem('fastHistory')) || [];

        if (history.length === 0) {
            this.elements.historyList.innerHTML = '<p class="empty-state">No fasts recorded yet</p>';
            return;
        }

        this.elements.historyList.innerHTML = history.map(fast => {
            const date = new Date(fast.startTime);
            const duration = this.formatTime(fast.duration);
            const goalHours = fast.goalHours || 24;
            const achievedHours = (fast.duration / (1000 * 60 * 60)).toFixed(1);

            return `
                <div class="history-item">
                    <div class="history-date">${date.toLocaleDateString()} ${date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
                    <div class="history-duration">${duration} (${achievedHours}h / ${goalHours}h goal)</div>
                </div>
            `;
        }).join('');
    }

    saveState() {
        localStorage.setItem('currentFast', JSON.stringify(this.currentFast));
    }

    loadState() {
        const saved = localStorage.getItem('currentFast');
        if (saved) {
            this.currentFast = JSON.parse(saved);

            // Resume timer if fast was active
            if (this.currentFast && this.currentFast.status === 'active') {
                this.startTimer();
            }
        }

        // Load goal
        const savedGoal = localStorage.getItem('defaultGoalHours');
        if (savedGoal) {
            this.elements.goalHours.value = savedGoal;
        }

        this.displayHistory();
    }

    // Save goal as default
    saveDefaultGoal() {
        localStorage.setItem('defaultGoalHours', this.elements.goalHours.value);
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.fastingTracker = new FastingTracker();

    // Save goal changes as default after a delay
    document.getElementById('goalHours').addEventListener('input', () => {
        clearTimeout(window.goalSaveTimeout);
        window.goalSaveTimeout = setTimeout(() => {
            window.fastingTracker.saveDefaultGoal();
        }, 2000);
    });
});

// Background app refresh detection
let isVisible = true;
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        isVisible = false;
    } else {
        isVisible = true;
        // Refresh display when app becomes visible
        if (window.fastingTracker) {
            window.fastingTracker.updateDisplay();
        }
    }
});

// Handle app being brought back from background
window.addEventListener('focus', () => {
    if (window.fastingTracker && !isVisible) {
        window.fastingTracker.updateDisplay();
    }
    isVisible = true;
});