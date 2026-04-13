class FastingTracker {
    constructor() {
        this.currentFast = null;
        this.timer = null;
        this.deferredPrompt = null;
        this.showTimeRemaining = false;
        this.notifications = new NotificationManager();
        this.achievements = new AchievementManager();
        this.quotes = new QuoteManager();

        // Constants for unit conversions
        this.KG_TO_LBS = 2.20462;
        this.LBS_TO_KG = 1 / 2.20462;

        // Fasting milestones with health benefits and motivational milestones
        this.milestones = [
            { hours: 6, title: 'First Steps', description: 'You\'ve moved past the easy part — real progress starts now', icon: '👣', motivational: true },
            { hours: 12, title: 'Ketosis Begins', description: 'Your body starts producing ketones for energy', icon: '🔥' },
            { hours: 15, title: 'Halfway Hero', description: 'If your goal is a day, you\'re past the halfway mark — keep pushing', icon: '🏃', motivational: true },
            { hours: 18, title: 'Fat Burning Mode', description: 'Increased fat oxidation and metabolic flexibility', icon: '⚡' },
            { hours: 24, title: 'Autophagy Activation', description: 'Cellular cleanup and regeneration processes begin', icon: '🔄' },
            { hours: 30, title: 'Mental Fortitude', description: 'You\'ve pushed past a full day — your willpower is stronger than your cravings', icon: '🧠', motivational: true },
            { hours: 36, title: 'Deep Ketosis', description: 'Enhanced mental clarity and stable energy levels', icon: '💡' },
            { hours: 42, title: 'The Answer', description: '42 hours in — you\'re unlocking a deeper connection with your body', icon: '🌟', motivational: true },
            { hours: 48, title: 'Growth Hormone Boost', description: 'Significant increase in growth hormone production', icon: '💪' },
            { hours: 60, title: 'Unstoppable', description: 'Most people can\'t imagine going this long — you\'re proving what\'s possible', icon: '🚀', motivational: true },
            { hours: 72, title: 'Immune System Reset', description: 'Stem cell regeneration and immune system renewal', icon: '🛡️' },
            { hours: 84, title: 'Beyond Limits', description: 'You\'ve surpassed 3.5 days — few have the discipline to reach this point', icon: '🏔️', motivational: true },
            { hours: 96, title: 'Enhanced Autophagy', description: 'Peak cellular repair and regeneration', icon: '✨' },
            { hours: 120, title: 'Five Day Champion', description: 'Five full days — you\'ve demonstrated extraordinary commitment to your health', icon: '🏆', motivational: true },
            { hours: 168, title: 'Complete System Reset', description: 'Maximum benefits of extended fasting achieved', icon: '👑' }
        ];

        this.initializeElements();
        this.renderMilestones();
        this.loadState();
        this.setupEventListeners();
        this.setupPWAPrompt();
        this.updateDisplay();
        this.quotes.displayDailyQuote();
    }

    initializeElements() {
        this.elements = {
            // Existing elements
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
            dismissBtn: document.getElementById('dismissBtn'),

            // New elements
            timerToggle: document.getElementById('timerToggle'),
            progressCircle: document.getElementById('progressCircle'),
            currentMilestone: document.getElementById('currentMilestone'),
            milestoneText: document.getElementById('milestoneText'),
            safetyWarning: document.getElementById('safetyWarning'),
            warningMessage: document.getElementById('warningMessage'),
            fastingReason: document.getElementById('fastingReason'),
            savedReasons: document.getElementById('savedReasons'),
            reasonText: document.getElementById('reasonText'),
            currentWeight: document.getElementById('currentWeight'),
            weightUnit: document.getElementById('weightUnit'),
            recordWeightBtn: document.getElementById('recordWeightBtn'),
            weightHistory: document.getElementById('weightHistory'),
            achievementsGrid: document.getElementById('achievementsGrid'),
            milestonesList: document.getElementById('milestonesList'),
            quoteText: document.getElementById('quoteText'),
            refreshQuote: document.getElementById('refreshQuote'),

            // Milestone countdown elements
            milestoneCountdown: document.getElementById('milestoneCountdown'),
            countdownTimer: document.getElementById('countdownTimer'),
            countdownMilestone: document.getElementById('countdownMilestone'),

            // Weight graph elements
            weightGraphContainer: document.getElementById('weightGraphContainer'),
            weightChart: document.getElementById('weightChart'),
            weightChange: document.getElementById('weightChange'),
            weightTrend: document.getElementById('weightTrend')
        };
    }

    setupEventListeners() {
        // Existing event listeners
        this.elements.startBtn.addEventListener('click', () => this.startFast());

        // Dynamic pause/resume button handler
        this.elements.pauseBtn.addEventListener('click', () => {
            const action = this.elements.pauseBtn.getAttribute('data-action');
            if (action === 'pause') {
                this.pauseFast();
            } else if (action === 'resume') {
                this.resumeFast();
            }
        });

        this.elements.endBtn.addEventListener('click', () => this.endFast());
        this.elements.goalHours.addEventListener('input', () => this.updateGoal());
        this.elements.installBtn.addEventListener('click', () => this.installApp());
        this.elements.dismissBtn.addEventListener('click', () => this.dismissInstallPrompt());

        // New event listeners
        this.elements.timerToggle.addEventListener('click', () => this.toggleTimerDisplay());
        this.elements.recordWeightBtn.addEventListener('click', () => this.recordWeight());
        this.elements.weightUnit.addEventListener('click', () => this.toggleWeightUnit());
        this.elements.refreshQuote.addEventListener('click', () => this.quotes.refreshQuote());

        // Quick goal buttons
        document.querySelectorAll('.goal-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.setQuickGoal(parseInt(e.target.dataset.hours)));
        });

        // Fasting reason save
        this.elements.fastingReason.addEventListener('blur', () => this.saveFastingReason());

        // Prevent app reload on pull-down
        document.addEventListener('touchstart', this.handleTouchStart.bind(this), { passive: false });
        document.addEventListener('touchmove', this.handleTouchMove.bind(this), { passive: false });
    }

    setupPWAPrompt() {
        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            this.deferredPrompt = e;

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

    setQuickGoal(hours) {
        this.elements.goalHours.value = hours;
        this.updateGoal();
        this.updateQuickGoalButtons();
        this.showSafetyWarning(hours);
    }

    updateQuickGoalButtons() {
        const currentGoal = parseInt(this.elements.goalHours.value);
        document.querySelectorAll('.goal-btn').forEach(btn => {
            btn.classList.remove('active', 'warning');
            const btnHours = parseInt(btn.dataset.hours);
            if (btnHours === currentGoal) {
                btn.classList.add('active');
            }
            if (btnHours > 72) {
                btn.classList.add('warning');
            }
        });
    }

    showSafetyWarning(hours) {
        const warningElement = this.elements.safetyWarning;
        let message = '';

        if (hours >= 168) { // 7 days
            message = 'Extended fasts of 7+ days should only be done under direct medical supervision. Consider your experience level and health status.';
            warningElement.style.display = 'block';
        } else if (hours >= 72) { // 3 days
            message = 'Fasts longer than 3 days require careful monitoring. Ensure adequate electrolyte balance and consider medical consultation.';
            warningElement.style.display = 'block';
        } else if (hours >= 48) { // 2 days
            message = 'Listen to your body during extended fasts. Stop if you experience dizziness, severe fatigue, or other concerning symptoms.';
            warningElement.style.display = 'block';
        } else {
            warningElement.style.display = 'none';
            return;
        }

        this.elements.warningMessage.textContent = message;
    }

    toggleTimerDisplay() {
        this.showTimeRemaining = !this.showTimeRemaining;
        this.elements.timerToggle.textContent = this.showTimeRemaining ? 'Time Fasted' : 'Time Left';
        this.elements.timerToggle.classList.toggle('active', this.showTimeRemaining);
        this.updateDisplay();
    }

    toggleWeightUnit() {
        const currentUnit = this.elements.weightUnit.textContent;
        const newUnit = currentUnit === 'kg' ? 'lbs' : 'kg';
        this.elements.weightUnit.textContent = newUnit;
        localStorage.setItem('weightUnit', newUnit);
        this.loadWeightHistory(); // Refresh display with new unit
    }

    recordWeight() {
        const weight = parseFloat(this.elements.currentWeight.value);
        const unit = this.elements.weightUnit.textContent;

        if (!weight || weight <= 0) {
            this.showToast('Please enter a valid weight', 'error');
            return;
        }

        const weightRecord = {
            weight,
            unit,
            date: new Date().toISOString(),
            timestamp: Date.now()
        };

        let weightHistory = [];
        try {
            weightHistory = JSON.parse(localStorage.getItem('weightHistory')) || [];
        } catch (error) {
            console.warn('Error loading weight history for update:', error);
        }

        weightHistory.unshift(weightRecord);
        weightHistory = weightHistory.slice(0, 50); // Keep last 50 records

        try {
            localStorage.setItem('weightHistory', JSON.stringify(weightHistory));
        } catch (error) {
            console.error('Error saving weight history:', error);
            this.showToast('Error saving weight record', 'error');
            return;
        }
        this.elements.currentWeight.value = '';
        this.loadWeightHistory();
        this.showToast('Weight recorded successfully!', 'success');

        if (navigator.vibrate) {
            navigator.vibrate(100);
        }
    }

    loadWeightHistory() {
        let weightHistory = [];
        try {
            weightHistory = JSON.parse(localStorage.getItem('weightHistory')) || [];
        } catch (error) {
            console.warn('Error loading weight history:', error);
        }

        const currentUnit = this.elements.weightUnit.textContent;

        if (weightHistory.length === 0) {
            this.elements.weightHistory.innerHTML = '<p class="empty-state">No weight records yet</p>';
            this.elements.weightGraphContainer.style.display = 'none';
            return;
        }

        // Show weight graph if we have 2 or more entries
        if (weightHistory.length >= 2) {
            this.elements.weightGraphContainer.style.display = 'block';
            this.updateWeightGraph(weightHistory, currentUnit);
        } else {
            this.elements.weightGraphContainer.style.display = 'none';
        }

        this.elements.weightHistory.innerHTML = weightHistory.slice(0, 10).map((record, index) => {
            let displayWeight = record.weight;

            // Convert units if necessary
            if (record.unit !== currentUnit) {
                if (currentUnit === 'lbs' && record.unit === 'kg') {
                    displayWeight = (record.weight * this.KG_TO_LBS).toFixed(1);
                } else if (currentUnit === 'kg' && record.unit === 'lbs') {
                    displayWeight = (record.weight * this.LBS_TO_KG).toFixed(1);
                }
            }

            const date = new Date(record.date);
            return `
                <div class="weight-entry">
                    <div class="weight-entry-content">
                        <div class="weight-date">${date.toLocaleDateString()} ${date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
                        <div class="weight-value">${displayWeight} ${currentUnit}</div>
                    </div>
                    <button class="delete-btn" data-type="weight" data-index="${index}" title="Delete this weight record">×</button>
                </div>
            `;
        }).join('');

        // Attach delete handlers
        this.elements.weightHistory.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.deleteWeightRecord(parseInt(btn.dataset.index));
            });
        });
    }

    updateWeightGraph(weightHistory, currentUnit) {
        const canvas = this.elements.weightChart;
        const ctx = canvas.getContext('2d');

        // Set canvas size for high DPI displays
        const rect = canvas.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        ctx.scale(dpr, dpr);

        // Clear canvas
        ctx.clearRect(0, 0, rect.width, rect.height);

        // Prepare data (last 10 entries, newest first)
        const data = weightHistory.slice(0, 10).reverse().map(record => {
            let weight = record.weight;

            // Convert units if necessary
            if (record.unit !== currentUnit) {
                if (currentUnit === 'lbs' && record.unit === 'kg') {
                    weight = weight * this.KG_TO_LBS;
                } else if (currentUnit === 'kg' && record.unit === 'lbs') {
                    weight = weight * this.LBS_TO_KG;
                }
            }

            return {
                weight: weight,
                date: new Date(record.date),
                timestamp: record.timestamp
            };
        });

        if (data.length < 2) return;

        // Calculate bounds
        const weights = data.map(d => d.weight);
        const minWeight = Math.min(...weights);
        const maxWeight = Math.max(...weights);
        const weightRange = maxWeight - minWeight;
        const padding = Math.max(weightRange * 0.1, 0.5); // At least 0.5 unit padding

        const yMin = minWeight - padding;
        const yMax = maxWeight + padding;

        // Chart dimensions
        const chartPadding = 30;
        const chartWidth = rect.width - (chartPadding * 2);
        const chartHeight = rect.height - (chartPadding * 2);

        // Draw grid lines
        ctx.strokeStyle = '#e5e7eb';
        ctx.lineWidth = 1;

        // Horizontal grid lines
        for (let i = 0; i <= 4; i++) {
            const y = chartPadding + (chartHeight * i / 4);
            ctx.beginPath();
            ctx.moveTo(chartPadding, y);
            ctx.lineTo(chartPadding + chartWidth, y);
            ctx.stroke();
        }

        // Draw the line chart
        ctx.strokeStyle = '#2563eb';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        ctx.beginPath();
        data.forEach((point, index) => {
            const x = chartPadding + (chartWidth * index / (data.length - 1));
            const y = chartPadding + chartHeight - ((point.weight - yMin) / (yMax - yMin) * chartHeight);

            if (index === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        });
        ctx.stroke();

        // Draw data points
        ctx.fillStyle = '#2563eb';
        data.forEach((point, index) => {
            const x = chartPadding + (chartWidth * index / (data.length - 1));
            const y = chartPadding + chartHeight - ((point.weight - yMin) / (yMax - yMin) * chartHeight);

            ctx.beginPath();
            ctx.arc(x, y, 4, 0, 2 * Math.PI);
            ctx.fill();
        });

        // Update stats
        const firstWeight = data[0].weight;
        const lastWeight = data[data.length - 1].weight;
        const change = lastWeight - firstWeight;

        // Improved precision for small changes
        const precision = Math.abs(change) < 1 ? 2 : 1;
        this.elements.weightChange.textContent = `${change > 0 ? '+' : ''}${change.toFixed(precision)} ${currentUnit}`;

        // Semantic coloring: weight loss is positive (green), weight gain is negative (red)
        this.elements.weightChange.className = `stat-value ${change < 0 ? 'positive' : change > 0 ? 'negative' : 'neutral'}`;

        // Calculate trend
        const trend = this.calculateWeightTrend(data);
        this.elements.weightTrend.textContent = trend.text;
        this.elements.weightTrend.className = `stat-value ${trend.class}`;
    }

    calculateWeightTrend(data) {
        if (data.length < 3) {
            return { text: 'Stable', class: 'neutral' };
        }

        // Simple linear regression to find trend
        const n = data.length;
        const sumX = data.reduce((sum, _, i) => sum + i, 0);
        const sumY = data.reduce((sum, d) => sum + d.weight, 0);
        const sumXY = data.reduce((sum, d, i) => sum + (i * d.weight), 0);
        const sumXX = data.reduce((sum, _, i) => sum + (i * i), 0);

        const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);

        if (Math.abs(slope) < 0.05) {
            return { text: 'Stable', class: 'neutral' };
        } else if (slope > 0) {
            return { text: 'Increasing', class: 'negative' };  // Weight increasing = negative trend
        } else {
            return { text: 'Decreasing', class: 'positive' }; // Weight decreasing = positive trend
        }
    }

    saveFastingReason() {
        const reason = this.elements.fastingReason.value.trim();
        if (reason) {
            localStorage.setItem('fastingReason', reason);
            this.elements.savedReasons.style.display = 'block';
            this.elements.reasonText.textContent = reason;
            this.elements.fastingReason.style.display = 'none';
        } else {
            this.elements.savedReasons.style.display = 'none';
            this.elements.fastingReason.style.display = 'block';
        }
    }

    startFast() {
        const now = new Date();
        const goalHours = parseInt(this.elements.goalHours.value) || 24;

        this.currentFast = {
            startTime: now.getTime(),
            pausedTime: 0,
            goalHours: goalHours,
            status: 'active',
            notifiedMilestones: []
        };

        this.saveState();
        this.startTimer();
        this.updateButtons();
        this.updateStatus();
        this.notifications.requestPermission();

        if (navigator.vibrate) {
            navigator.vibrate(100);
        }

        // Show current milestone
        this.elements.currentMilestone.style.display = 'block';
        this.updateMilestones();
        this.showToast('Fast started! Stay hydrated and listen to your body.', 'success');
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

            // Check achievements
            this.achievements.checkAchievements(totalDuration, this.currentFast.goalHours);

            // Save to history
            this.saveFastToHistory(this.currentFast.startTime, endTime, totalDuration);

            this.currentFast = null;
            this.stopTimer();
            this.updateButtons();
            this.updateStatus();
            this.updateProgress();
            this.displayHistory();
            this.saveState();

            // Hide milestone display
            this.elements.currentMilestone.style.display = 'none';
            this.updateMilestones();

            if (navigator.vibrate) {
                navigator.vibrate([200, 100, 200, 100, 200]);
            }

            this.showCompletionMessage(totalDuration);
        }
    }

    showCompletionMessage(duration) {
        const hours = Math.floor(duration / (1000 * 60 * 60));
        const minutes = Math.floor((duration % (1000 * 60 * 60)) / (1000 * 60));

        this.elements.statusTitle.textContent = 'Fast Completed! 🎉';
        this.elements.timerLabel.textContent = `You fasted for ${hours}h ${minutes}m`;
        this.elements.statusCard.className = 'status-card completed';

        this.showToast(`Congratulations! You completed ${hours}h ${minutes}m of fasting!`, 'success');

        setTimeout(() => {
            this.updateStatus();
        }, 5000);
    }

    updateDisplay() {
        if (this.currentFast) {
            const elapsed = this.getCurrentElapsedTime();
            const goalMilliseconds = this.currentFast.goalHours * 60 * 60 * 1000;

            if (this.showTimeRemaining) {
                const remaining = Math.max(0, goalMilliseconds - elapsed);
                this.elements.timer.textContent = this.formatTime(remaining);
            } else {
                this.elements.timer.textContent = this.formatTime(elapsed);
            }

            this.updateProgress();
            this.updateCircularProgress(elapsed, goalMilliseconds);
            this.updateMilestones();
            this.checkMilestoneNotifications(elapsed);
        }
    }

    updateCircularProgress(elapsed, goal) {
        const progressCircle = this.elements.progressCircle;
        const radius = 88;
        const circumference = 2 * Math.PI * radius;
        const progress = Math.min(elapsed / goal, 1);
        const offset = circumference - (progress * circumference);

        progressCircle.style.strokeDashoffset = offset;

        // Change color based on progress
        if (progress >= 1) {
            progressCircle.setAttribute('stroke', '#7c3aed'); // Purple when complete
        } else if (progress >= 0.75) {
            progressCircle.setAttribute('stroke', '#10b981'); // Green when close
        } else {
            progressCircle.setAttribute('stroke', '#2563eb'); // Blue default
        }
    }

    renderMilestones() {
        this.elements.milestonesList.innerHTML = this.milestones.map(milestone => {
            const classes = ['milestone-item'];
            if (milestone.motivational) classes.push('motivational');
            return `
                <div class="${classes.join(' ')}" data-hours="${milestone.hours}">
                    <div class="milestone-time">${milestone.hours} Hours</div>
                    <div class="milestone-benefit">
                        <strong>${milestone.title}</strong>
                        <p>${milestone.description}</p>
                    </div>
                </div>
            `;
        }).join('');
    }

    updateMilestones() {
        const milestoneItems = document.querySelectorAll('.milestone-item');
        const elapsed = this.currentFast ? this.getCurrentElapsedTime() : 0;
        const elapsedHours = elapsed / (1000 * 60 * 60);

        milestoneItems.forEach(item => {
            const hours = parseInt(item.dataset.hours);
            item.classList.remove('reached', 'current');

            if (elapsedHours >= hours) {
                item.classList.add('reached');
            } else if (this.currentFast) {
                // Find the next milestone
                const nextMilestone = this.milestones.find(m => m.hours > elapsedHours);
                if (nextMilestone && hours === nextMilestone.hours) {
                    item.classList.add('current');

                    // Update current milestone display
                    this.elements.milestoneText.textContent = `Next: ${nextMilestone.title}`;
                }
            }
        });

        // If no current fast, clear milestone display
        if (!this.currentFast) {
            this.elements.milestoneText.textContent = 'Starting your journey';
            this.elements.milestoneCountdown.style.display = 'none';
        } else {
            // Update countdown timer for next milestone
            this.updateMilestoneCountdown(elapsedHours);
        }
    }

    updateMilestoneCountdown(elapsedHours) {
        // Find the next upcoming milestone
        const nextMilestone = this.milestones.find(m => m.hours > elapsedHours);

        if (nextMilestone) {
            const hoursToNext = nextMilestone.hours - elapsedHours;
            const millisecondsToNext = hoursToNext * 60 * 60 * 1000;

            // Show countdown if it's within reasonable time (next 72 hours)
            if (hoursToNext <= 72) {
                this.elements.milestoneCountdown.style.display = 'block';
                this.elements.countdownTimer.textContent = this.formatTime(millisecondsToNext);
                this.elements.countdownMilestone.textContent = nextMilestone.title;
            } else {
                this.elements.milestoneCountdown.style.display = 'none';
            }
        } else {
            // No more milestones
            this.elements.milestoneCountdown.style.display = 'none';
        }
    }

    checkMilestoneNotifications(elapsed) {
        if (!this.currentFast) return;

        const elapsedHours = elapsed / (1000 * 60 * 60);

        this.milestones.forEach(milestone => {
            if (elapsedHours >= milestone.hours &&
                !this.currentFast.notifiedMilestones.includes(milestone.hours)) {

                this.currentFast.notifiedMilestones.push(milestone.hours);
                this.saveState();

                this.notifications.showMilestone(milestone);
                this.showToast(`Milestone reached: ${milestone.title}!`, 'success');
            }
        });
    }

    showToast(message, type = 'info') {
        // Create toast notification
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;

        document.body.appendChild(toast);

        // Auto remove after 3 seconds
        setTimeout(() => {
            toast.style.animation = 'slideUp 0.3s ease';
            setTimeout(() => {
                if (document.body.contains(toast)) {
                    document.body.removeChild(toast);
                }
            }, 300);
        }, 3000);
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

    startTimer() {
        this.stopTimer();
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
            this.elements.pauseBtn.textContent = 'Pause Fast';
        } else if (this.currentFast.status === 'active') {
            this.elements.startBtn.style.display = 'none';
            this.elements.pauseBtn.style.display = 'block';
            this.elements.endBtn.style.display = 'block';
            this.elements.pauseBtn.textContent = 'Pause Fast';
            // Remove onclick to prevent conflicts - use addEventListener instead
            this.elements.pauseBtn.setAttribute('data-action', 'pause');
        } else if (this.currentFast.status === 'paused') {
            this.elements.startBtn.style.display = 'none';
            this.elements.pauseBtn.style.display = 'block';
            this.elements.pauseBtn.textContent = 'Resume Fast';
            this.elements.endBtn.style.display = 'block';
            // Set data attribute for action type
            this.elements.pauseBtn.setAttribute('data-action', 'resume');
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
            } else if (this.currentFast.status === 'paused') {
                this.elements.statusTitle.textContent = 'Fast Paused ⏸️';
                this.elements.timerLabel.textContent = goalText + ' (Paused)';
                this.elements.statusCard.className = 'status-card paused';
            }
        }
    }

    updateGoal() {
        const goalHours = parseInt(this.elements.goalHours.value) || 24;
        this.showSafetyWarning(goalHours);
        this.updateQuickGoalButtons();

        if (this.currentFast) {
            this.currentFast.goalHours = goalHours;
            this.saveState();
            this.updateProgress();
            this.updateStatus();
        }
    }

    // Save and load methods
    saveState() {
        localStorage.setItem('currentFast', JSON.stringify(this.currentFast));
    }

    loadState() {
        try {
            const saved = localStorage.getItem('currentFast');
            if (saved) {
                this.currentFast = JSON.parse(saved);
                if (this.currentFast && this.currentFast.status === 'active') {
                    this.startTimer();
                }

                // Ensure UI is synchronized with loaded state
                this.updateButtons();
                this.updateStatus();
                if (this.currentFast) {
                    this.elements.currentMilestone.style.display = 'block';
                    this.updateMilestones();
                }
            }
        } catch (error) {
            console.warn('Error loading fast state from localStorage:', error);
            this.currentFast = null;
        }

        try {
            // Load weight unit preference
            const savedUnit = localStorage.getItem('weightUnit') || 'kg';
            this.elements.weightUnit.textContent = savedUnit;

            // Load fasting reason
            const savedReason = localStorage.getItem('fastingReason');
            if (savedReason) {
                this.elements.reasonText.textContent = savedReason;
                this.elements.savedReasons.style.display = 'block';
                this.elements.fastingReason.style.display = 'none';
            }

            this.displayHistory();
            this.loadWeightHistory();
            this.achievements.loadAchievements();
            this.updateQuickGoalButtons();
        } catch (error) {
            console.warn('Error loading app state:', error);
        }
    }

    saveFastToHistory(startTime, endTime, duration) {
        let history = JSON.parse(localStorage.getItem('fastHistory')) || [];

        const fastRecord = {
            startTime,
            endTime,
            duration,
            goalHours: this.currentFast.goalHours,
            date: new Date(startTime).toISOString(),
            achievements: this.achievements.getUnlockedAchievements()
        };

        history.unshift(fastRecord);
        history = history.slice(0, 20);
        localStorage.setItem('fastHistory', JSON.stringify(history));
    }

    deleteFastRecord(index) {
        if (!confirm('Are you sure you want to delete this fast record?')) return;
        try {
            let history = JSON.parse(localStorage.getItem('fastHistory')) || [];
            if (index >= 0 && index < history.length) {
                history.splice(index, 1);
                localStorage.setItem('fastHistory', JSON.stringify(history));
                this.displayHistory();
                this.showToast('Fast record deleted', 'info');
            }
        } catch (error) {
            console.error('Error deleting fast record:', error);
            this.showToast('Error deleting record', 'error');
        }
    }

    deleteWeightRecord(index) {
        if (!confirm('Are you sure you want to delete this weight record?')) return;
        try {
            let weightHistory = JSON.parse(localStorage.getItem('weightHistory')) || [];
            if (index >= 0 && index < weightHistory.length) {
                weightHistory.splice(index, 1);
                localStorage.setItem('weightHistory', JSON.stringify(weightHistory));
                this.loadWeightHistory();
                this.showToast('Weight record deleted', 'info');
            }
        } catch (error) {
            console.error('Error deleting weight record:', error);
            this.showToast('Error deleting record', 'error');
        }
    }

    displayHistory() {
        let history = [];
        try {
            history = JSON.parse(localStorage.getItem('fastHistory')) || [];
        } catch (error) {
            console.warn('Error loading fast history:', error);
        }

        if (history.length === 0) {
            this.elements.historyList.innerHTML = '<p class="empty-state">No fasts recorded yet</p>';
            return;
        }

        this.elements.historyList.innerHTML = history.map((fast, index) => {
            const date = new Date(fast.startTime);
            const duration = this.formatTime(fast.duration);
            const goalHours = fast.goalHours || 24;
            const achievedHours = (fast.duration / (1000 * 60 * 60)).toFixed(1);
            const goalMet = parseFloat(achievedHours) >= goalHours;

            return `
                <div class="history-item ${goalMet ? 'goal-met' : ''}">
                    <div class="history-item-content">
                        <div class="history-date">${date.toLocaleDateString()} ${date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
                        <div class="history-duration">${duration} (${achievedHours}h / ${goalHours}h goal) ${goalMet ? '✅' : ''}</div>
                    </div>
                    <button class="delete-btn" data-type="fast" data-index="${index}" title="Delete this fast record">×</button>
                </div>
            `;
        }).join('');

        // Attach delete handlers
        this.elements.historyList.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.deleteFastRecord(parseInt(btn.dataset.index));
            });
        });
    }

    // PWA methods remain the same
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
                this.deferredPrompt = null;
                this.hideInstallPrompt();
            });
        }
    }

    dismissInstallPrompt() {
        this.hideInstallPrompt();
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
}

// Notification Manager
class NotificationManager {
    constructor() {
        this.permission = 'default';
    }

    async requestPermission() {
        if ('Notification' in window) {
            this.permission = await Notification.requestPermission();
        }
    }

    showMilestone(milestone) {
        if (this.permission === 'granted') {
            try {
                // Send to service worker for better PWA compatibility
                if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
                    navigator.serviceWorker.controller.postMessage({
                        type: 'SHOW_MILESTONE_NOTIFICATION',
                        milestone: milestone
                    });
                } else {
                    // Fallback to direct notification
                    const notification = new Notification(`FastTrack - ${milestone.title}`, {
                        body: milestone.description,
                        icon: '/icons/icon-192.png',
                        badge: '/icons/icon-72.png',
                        tag: 'milestone',
                        requireInteraction: false,
                        silent: false
                    });

                    setTimeout(() => notification.close(), 5000);
                }
            } catch (error) {
                console.warn('Error showing notification:', error);
            }
        }
    }
}

// Achievement Manager
class AchievementManager {
    constructor() {
        this.achievements = {
            'first-fast': { title: 'First Fast', description: 'Complete your first fasting session', icon: '🌱', unlocked: false },
            'day-warrior': { title: 'Day Warrior', description: 'Fast for 24 hours', icon: '⚡', unlocked: false },
            'autophagy-master': { title: 'Autophagy Master', description: 'Reach 72 hours of fasting', icon: '🔥', unlocked: false },
            'week-champion': { title: 'Week Champion', description: 'Complete a 7-day fast', icon: '👑', unlocked: false },
            'goal-crusher': { title: 'Goal Crusher', description: 'Reach your fasting goal 5 times', icon: '🎯', unlocked: false },
            'consistency-king': { title: 'Consistency King', description: 'Complete 10 fasting sessions', icon: '⭐', unlocked: false }
        };
    }

    checkAchievements(duration, goalHours) {
        const hours = duration / (1000 * 60 * 60);
        const history = JSON.parse(localStorage.getItem('fastHistory')) || [];
        const completedFasts = history.length;
        const goalMeetCount = history.filter(f => (f.duration / (1000 * 60 * 60)) >= (f.goalHours || 24)).length;

        // Check various achievements
        if (!this.achievements['first-fast'].unlocked) {
            this.unlockAchievement('first-fast');
        }

        if (hours >= 24 && !this.achievements['day-warrior'].unlocked) {
            this.unlockAchievement('day-warrior');
        }

        if (hours >= 72 && !this.achievements['autophagy-master'].unlocked) {
            this.unlockAchievement('autophagy-master');
        }

        if (hours >= 168 && !this.achievements['week-champion'].unlocked) {
            this.unlockAchievement('week-champion');
        }

        if (goalMeetCount >= 5 && !this.achievements['goal-crusher'].unlocked) {
            this.unlockAchievement('goal-crusher');
        }

        if (completedFasts >= 10 && !this.achievements['consistency-king'].unlocked) {
            this.unlockAchievement('consistency-king');
        }

        this.saveAchievements();
        this.displayAchievements();
    }

    unlockAchievement(achievementId) {
        this.achievements[achievementId].unlocked = true;

        // Visual feedback
        const achievementElement = document.querySelector(`[data-achievement="${achievementId}"]`);
        if (achievementElement) {
            achievementElement.classList.remove('locked');
            achievementElement.classList.add('unlocked');
        }

        // Show notification
        const achievement = this.achievements[achievementId];
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification(`Achievement Unlocked: ${achievement.title}`, {
                body: achievement.description,
                icon: '/icons/icon-192.png'
            });
        }

        // Vibration feedback
        if (navigator.vibrate) {
            navigator.vibrate([100, 50, 100, 50, 200]);
        }
    }

    displayAchievements() {
        const grid = document.getElementById('achievementsGrid');
        grid.innerHTML = Object.entries(this.achievements).map(([id, achievement]) => {
            return `
                <div class="achievement ${achievement.unlocked ? 'unlocked' : 'locked'}" data-achievement="${id}">
                    <div class="achievement-icon">${achievement.icon}</div>
                    <div class="achievement-info">
                        <h4>${achievement.title}</h4>
                        <p>${achievement.description}</p>
                    </div>
                </div>
            `;
        }).join('');
    }

    loadAchievements() {
        try {
            const saved = JSON.parse(localStorage.getItem('achievements')) || {};
            Object.keys(saved).forEach(key => {
                if (this.achievements[key]) {
                    this.achievements[key].unlocked = saved[key].unlocked;
                }
            });
            this.displayAchievements();
        } catch (error) {
            console.warn('Error loading achievements:', error);
            this.displayAchievements();
        }
    }

    saveAchievements() {
        localStorage.setItem('achievements', JSON.stringify(this.achievements));
    }

    getUnlockedAchievements() {
        return Object.entries(this.achievements)
            .filter(([id, achievement]) => achievement.unlocked)
            .map(([id, achievement]) => id);
    }
}

// Quote Manager
class QuoteManager {
    constructor() {
        this.quotes = [
            "The groundwork for all happiness is good health. - Leigh Hunt",
            "Take care of your body. It's the only place you have to live. - Jim Rohn",
            "Health is a state of body. Wellness is a state of being. - J. Stanford",
            "Your body is precious. It is our vehicle for awakening. - Buddha",
            "He who conquers others is strong; he who conquers himself is mighty. - Lao Tzu",
            "The doctor of the future will give no medicine, but will interest patients in the care of the human frame, in diet, and in the cause and prevention of disease. - Thomas Edison",
            "Nothing will benefit human health and increase chances for survival of life on Earth as much as the evolution to a vegetarian diet. - Albert Einstein",
            "Fasting is the greatest remedy-- the physician within. - Philippus Paracelsus",
            "Everyone has a doctor in him; we just have to help him in his work. - Hippocrates",
            "The best of all medicines is resting and fasting. - Benjamin Franklin",
            "Humans live on one-quarter of what they eat; on the other three-quarters lives their doctor. - Egyptian pyramid inscription",
            "I fast for greater physical and mental efficiency. - Plato",
            "Instead of using medicine, rather fast a day. - Plutarch",
            "Discipline is the bridge between goals and accomplishment. - Jim Rohn",
            "Strength does not come from physical capacity. It comes from an indomitable will. - Mahatma Gandhi"
        ];

        this.currentQuoteIndex = this.getDailyQuoteIndex();
    }

    getDailyQuoteIndex() {
        const today = new Date().toDateString();
        const savedDate = localStorage.getItem('quoteDate');

        if (savedDate !== today) {
            const newIndex = Math.floor(Math.random() * this.quotes.length);
            localStorage.setItem('quoteDate', today);
            localStorage.setItem('quoteIndex', newIndex.toString());
            return newIndex;
        }

        return parseInt(localStorage.getItem('quoteIndex')) || 0;
    }

    displayDailyQuote() {
        const quoteElement = document.getElementById('quoteText');
        if (quoteElement) {
            quoteElement.textContent = this.quotes[this.currentQuoteIndex];
        }
    }

    refreshQuote() {
        this.currentQuoteIndex = Math.floor(Math.random() * this.quotes.length);
        localStorage.setItem('quoteIndex', this.currentQuoteIndex.toString());
        this.displayDailyQuote();
    }
}

// CSS animations and styles are now in styles.css

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.fastingTracker = new FastingTracker();

    // Save goal changes as default after a delay
    document.getElementById('goalHours').addEventListener('input', () => {
        clearTimeout(window.goalSaveTimeout);
        window.goalSaveTimeout = setTimeout(() => {
            localStorage.setItem('defaultGoalHours', document.getElementById('goalHours').value);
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
        if (window.fastingTracker) {
            window.fastingTracker.updateDisplay();
        }
    }
});

window.addEventListener('focus', () => {
    if (window.fastingTracker && !isVisible) {
        window.fastingTracker.updateDisplay();
    }
    isVisible = true;
});