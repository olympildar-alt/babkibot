const LEVELS = [
    { name: "Novice of Freedom", reward: "☕ A guilt-free coffee break" },
    { name: "Coin Keeper", reward: "🎵 Listen to your favorite album uninterrupted" },
    { name: "Debt Slayer", reward: "🚶 A long, relaxing walk in the park" },
    { name: "Budget Guardian", reward: "🎬 Watch a movie you love" },
    { name: "Captain of Control", reward: "🍳 Cook a special meal for yourself" },
    { name: "Major of Savings", reward: "🛁 A home spa evening (long bath/shower)" },
    { name: "Colonel of Credit", reward: "📖 Read a book for an hour" },
    { name: "General of Gold", reward: "📵 A day without checking social media" },
    { name: "Titan of Transactions", reward: "😴 Sleep in an extra hour" },
    { name: "Legend of Liberty", reward: "🎉 Absolute Freedom Celebration!" }
];

const STATE_KEY = 'debt_rpg_state';

let state = {
    totalDebt: 0,
    paidAmount: 0,
    isSetup: false,
    history: []
};

// DOM Elements
const setupScreen = document.getElementById('setup-screen');
const gameScreen = document.getElementById('game-screen');
const totalDebtInput = document.getElementById('total-debt-input');
const startBtn = document.getElementById('start-btn');
const currentLevelName = document.getElementById('current-level-name');
const progressBar = document.getElementById('progress-bar');
const progressText = document.getElementById('progress-text');
const paidAmountEl = document.getElementById('paid-amount');
const remainingAmountEl = document.getElementById('remaining-amount');
const paymentInput = document.getElementById('payment-input');
const payBtn = document.getElementById('pay-btn');
const rewardModal = document.getElementById('reward-modal');
const rewardText = document.getElementById('reward-text');
const closeRewardBtn = document.getElementById('close-reward-btn');
const historyList = document.getElementById('history-list');

// Init
function init() {
    const savedState = localStorage.getItem(STATE_KEY);
    if (savedState) {
        state = JSON.parse(savedState);
    }

    if (state.isSetup) {
        showGameScreen();
    } else {
        showSetupScreen();
    }
}

function saveState() {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
}

function showSetupScreen() {
    setupScreen.style.display = 'flex';
    gameScreen.style.display = 'none';
}

function showGameScreen() {
    setupScreen.style.display = 'none';
    gameScreen.style.display = 'flex';
    updateUI();
}

startBtn.addEventListener('click', () => {
    const amount = parseFloat(totalDebtInput.value);
    if (amount > 0) {
        state.totalDebt = amount;
        state.paidAmount = 0;
        state.isSetup = true;
        state.history = [];
        saveState();
        showGameScreen();
    } else {
        alert("Please enter a valid amount.");
    }
});

payBtn.addEventListener('click', () => {
    const amount = parseFloat(paymentInput.value);
    if (amount > 0) {
        const oldLevel = getCurrentLevel();
        state.paidAmount += amount;
        if (state.paidAmount > state.totalDebt) state.paidAmount = state.totalDebt;
        
        // Add to history
        state.history.unshift({
            date: new Date().toLocaleDateString(),
            amount: amount
        });
        
        saveState();
        updateUI();
        
        const newLevel = getCurrentLevel();
        if (newLevel > oldLevel) {
            showReward(newLevel);
        }
        
        paymentInput.value = '';
    }
});

function getCurrentLevel() {
    if (state.totalDebt === 0) return 0;
    const percentage = (state.paidAmount / state.totalDebt) * 100;
    // Level 1 is 10%, Level 10 is 100%
    // So level = floor(percentage / 10)
    // But we want to show current level user is working ON or completed?
    // Let's say: 0-9% = Level 0 (Working on 1), 10-19% = Level 1 completed.
    let level = Math.floor(percentage / 10);
    if (level > 10) level = 10;
    return level;
}

function updateUI() {
    const percentage = Math.min(100, (state.paidAmount / state.totalDebt) * 100);
    const levelIndex = getCurrentLevel(); // 0 to 10
    
    // Display logic:
    // If levelIndex is 0, we are working on Level 1.
    // If levelIndex is 1, we completed Level 1, working on Level 2.
    
    let displayLevelIndex = levelIndex; 
    if (displayLevelIndex >= 10) displayLevelIndex = 9; // Cap at max index for array
    
    // If we have 0%, we are "Novice". If we have 10%, we completed "Novice".
    // Let's show the NEXT level name as the target? 
    // Or show current status.
    // "Current Rank: [Rank Name]"
    
    let currentRankName = levelIndex === 0 ? "Debtor" : LEVELS[levelIndex - 1].name;
    if (levelIndex === 10) currentRankName = LEVELS[9].name; // Max rank

    currentLevelName.textContent = `Rank: ${currentRankName}`;
    progressBar.style.width = `${percentage}%`;
    progressText.textContent = `${percentage.toFixed(1)}% Freedom`;
    
    paidAmountEl.textContent = state.paidAmount.toLocaleString();
    remainingAmountEl.textContent = (state.totalDebt - state.paidAmount).toLocaleString();

    // Update History
    renderHistory();
}

function renderHistory() {
    historyList.innerHTML = '';
    state.history.slice(0, 5).forEach(item => {
        const div = document.createElement('div');
        div.className = 'history-item';
        div.innerHTML = `
            <span>${item.date}</span>
            <span style="color: var(--accent-color)">+${item.amount.toLocaleString()}</span>
        `;
        historyList.appendChild(div);
    });
}

function showReward(level) {
    // level is 1 to 10
    const reward = LEVELS[level - 1];
    rewardText.textContent = `You reached Level ${level}!\n\nReward Unlocked:\n${reward.reward}`;
    rewardModal.style.display = 'flex';
    triggerConfetti();
}

closeRewardBtn.addEventListener('click', () => {
    rewardModal.style.display = 'none';
});

function triggerConfetti() {
    if (window.confetti) {
        window.confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 }
        });
    }
}

// Start
init();
