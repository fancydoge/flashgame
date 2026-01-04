// ==================== 快闪记忆游戏核心配置 ====================
const FLASH_CONFIG = {
    // 关卡配置 - 修正：sequenceLength 应该等于 cards 数量
    levels: {
        1: { 
            name: "初级记忆", 
            cards: 6, 
            sequenceLength: 6,  // 改为6，与cards数量一致
            memoryTime: 5000, 
            totalTime: 60,
            shape: "grid",
            rows: 2,
            cols: 3
        },
        2: { 
            name: "基础挑战", 
            cards: 8, 
            sequenceLength: 8,  // 改为8，与cards数量一致
            memoryTime: 5000, 
            totalTime: 60,
            shape: "grid",
            rows: 2,
            cols: 4
        },
        3: { 
            name: "进阶考验", 
            cards: 10, 
            sequenceLength: 10, // 改为10，与cards数量一致
            memoryTime: 4000, 
            totalTime: 60,
            shape: "grid",
            rows: 3,
            cols: 4
        },
        4: { 
            name: "高手阶段", 
            cards: 12, 
            sequenceLength: 12, // 改为12，与cards数量一致
            memoryTime: 4000, 
            totalTime: 60,
            shape: "grid",
            rows: 3,
            cols: 4
        },
        5: { 
            name: "大师记忆", 
            cards: 15, 
            sequenceLength: 15, // 改为15，与cards数量一致
            memoryTime: 3000, 
            totalTime: 60,
            shape: "grid",
            rows: 3,
            cols: 5
        },
        6: { 
            name: "极限挑战", 
            cards: 18, 
            sequenceLength: 18, // 改为18，与cards数量一致
            memoryTime: 3000, 
            totalTime: 60,
            shape: "grid",
            rows: 3,
            cols: 6
        }
    },
    
    // 当前关卡
    currentLevel: 1,
    
    // 已解锁关卡
    unlockedLevels: [1, 2, 3, 4, 5, 6],
    
    // 已通关的关卡
    completedLevels: [],
    
    // 最高分记录
    highScores: {},
    
    // 游戏总得分
    totalScore: 0
};

// 游戏状态
let flashGameState = {
    isMemorizing: false,
    isPlaying: false,
    isGameOver: false,
    
    cards: [],
    cardValues: [],
    availableCards: [],
    sequence: [],
    playerSequence: [],
    
    score: 0,
    combo: 0,
    maxCombo: 0,
    currentRound: 1,
    totalRounds: 1,  // 改为1轮，因为现在一次性匹配所有卡片
    
    timeLeft: 60,
    timerInterval: null,
    
    correctCards: 0,
    totalToMatch: 0,
    
    usedCardIndices: [],
    
    // 新增：跟踪当前轮次已匹配的卡片
    matchedThisRound: 0,
    sequenceCompletedThisRound: false
};

// DOM元素引用
let flashElements = {};

// ==================== 游戏初始化 ====================
function initFlashGame() {
    console.log('🎮 初始化快闪记忆游戏 - 修正版：一次性显示所有序列');
    
    // 获取DOM元素
    initFlashElements();
    
    if (!flashElements.gameBoard) {
        console.error('游戏板元素未找到！');
        return;
    }
    
    // 重置游戏状态
    resetFlashGame();
    
    // 创建游戏板
    createFlashGameBoard();
    
    // 更新UI显示
    updateFlashUI();
    
    // 绑定事件监听器
    setupFlashEventListeners();
    
    showFlashMessage('点击"开始游戏"按钮，先记忆所有卡片，然后按顺序点击！', 'info');
    
    // 播放开始音效
    if (window.AudioManager) {
        setTimeout(() => {
            window.AudioManager.playSfx('start');
        }, 500);
    }
}

function initFlashElements() {
    flashElements = {
        // 状态显示
        levelDisplay: document.getElementById('flash-level'),
        levelName: document.getElementById('flash-level-name'),
        scoreDisplay: document.getElementById('flash-score'),
        comboDisplay: document.getElementById('flash-combo'),
        timeDisplay: document.getElementById('flash-time'),
        roundDisplay: document.getElementById('flash-round'),
        
        // 控制按钮
        startBtn: document.getElementById('flash-start-btn'),
        levelSelectBtn: document.getElementById('flash-level-btn'),
        
        // 游戏板
        gameBoard: document.getElementById('flash-game-board'),
        sequenceBoard: document.getElementById('flash-sequence-board'),
        sequenceContainer: document.getElementById('flash-sequence-container'),
        
        // 消息显示
        gameMessage: document.getElementById('flash-game-message'),
        
        // 进度条
        progressFill: document.getElementById('flash-progress-fill'),
        progressPercent: document.getElementById('flash-progress-percent'),
        
        // 弹窗
        levelSelectPopup: document.getElementById('flash-level-popup'),
        levelPassPopup: document.getElementById('flash-level-pass-popup'),
        levelFailPopup: document.getElementById('flash-level-fail-popup'),
        gameCompletePopup: document.getElementById('flash-game-complete-popup'),
        closeLevelSelect: document.getElementById('flash-close-level'),
        levelGrid: document.getElementById('flash-level-grid'),
        
        // 形状指示器
        shapeIndicator: document.getElementById('shape-indicator'),
        currentShape: document.getElementById('current-shape'),
        
        // 关卡通过弹窗内容
        passedLevel: document.getElementById('flash-passed-level'),
        passedScore: document.getElementById('flash-passed-score'),
        passedCombo: document.getElementById('flash-passed-combo'),
        passedRating: document.getElementById('flash-passed-rating'),
        nextLevelPassBtn: document.getElementById('flash-next-level-pass-btn'),
        retryPassBtn: document.getElementById('flash-retry-pass-btn'),
        
        // 关卡失败弹窗内容
        failedScore: document.getElementById('flash-failed-score'),
        failedCombo: document.getElementById('flash-failed-combo'),
        failedTime: document.getElementById('flash-failed-time'),
        retryFailBtn: document.getElementById('flash-retry-fail-btn'),
        selectLevelFailBtn: document.getElementById('flash-select-level-fail-btn'),
        
        // 游戏通关弹窗内容
        totalScore: document.getElementById('flash-total-score'),
        averageRating: document.getElementById('flash-average-rating'),
        playAgainBtn: document.getElementById('flash-play-again-btn'),
        viewStatsBtn: document.getElementById('flash-view-stats-btn')
    };
}

function resetFlashGame() {
    // 清除计时器
    if (flashGameState.timerInterval) {
        clearInterval(flashGameState.timerInterval);
        flashGameState.timerInterval = null;
    }
    
    const level = FLASH_CONFIG.levels[FLASH_CONFIG.currentLevel];
    
    // 重置游戏状态 - 注意：totalRounds改为1
    flashGameState = {
        isMemorizing: false,
        isPlaying: false,
        isGameOver: false,
        cards: [],
        cardValues: [],
        availableCards: [],
        sequence: [],
        playerSequence: [],
        score: 0,
        combo: 0,
        maxCombo: 0,
        currentRound: 1,
        totalRounds: 1,  // 只有1轮
        timeLeft: level.totalTime,
        timerInterval: null,
        correctCards: 0,
        totalToMatch: level.sequenceLength,  // 需要匹配的总数等于序列长度
        usedCardIndices: [],
        matchedThisRound: 0,
        sequenceCompletedThisRound: false
    };
    
    // 启用开始按钮
    if (flashElements.startBtn) {
        flashElements.startBtn.disabled = false;
        flashElements.startBtn.innerHTML = '<i class="fas fa-play"></i> 开始游戏';
    }
}

// ==================== 游戏板创建 ====================
function createFlashGameBoard() {
    if (!flashElements.gameBoard) return;
    
    const level = FLASH_CONFIG.levels[FLASH_CONFIG.currentLevel];
    const numCards = level.cards;
    const shapeType = "grid"; // 所有关卡都使用网格
    
    console.log(`创建游戏板: ${numCards}张卡片, 形状: ${shapeType}`);
    
    // 清空游戏板
    flashElements.gameBoard.innerHTML = '';
    
    // 移除所有形状类
    flashElements.gameBoard.className = 'game-board';
    
    // 添加网格类
    flashElements.gameBoard.classList.add('shape-grid');
    
    // 隐藏形状指示器（因为都是网格）
    if (flashElements.shapeIndicator) {
        flashElements.shapeIndicator.style.display = 'none';
    }
    
    // 设置网格布局
    setupGridLayout(numCards, level.cols, level.rows);
    
    // 清空序列显示
    if (flashElements.sequenceContainer) {
        flashElements.sequenceContainer.innerHTML = '<div class="sequence-empty">游戏开始后显示序列</div>';
    }
    
    // 重置卡片数组
    flashGameState.cards = [];
    flashGameState.cardValues = [];
    flashGameState.availableCards = [];
    
    // 生成不重复的图片索引
    const usedIndices = [];
    const maxDogImages = 20;
    
    for (let i = 0; i < numCards; i++) {
        let randomIndex;
        let attempts = 0;
        
        do {
            randomIndex = Math.floor(Math.random() * maxDogImages) + 1;
            attempts++;
        } while (usedIndices.includes(randomIndex) && attempts < 50 && usedIndices.length < maxDogImages);
        
        usedIndices.push(randomIndex);
        flashGameState.cardValues.push(randomIndex);
        flashGameState.availableCards.push(i);
    }
    
    console.log(`生成的卡片值: ${flashGameState.cardValues}`);
    
    // 创建卡片元素
    for (let i = 0; i < numCards; i++) {
        const imgIndex = flashGameState.cardValues[i];
        const imgPath = `./assets/images/cards/dog${imgIndex}.png`;
        
        // 创建卡片元素
        const card = document.createElement('div');
        card.className = 'card';
        card.dataset.cardId = i;
        card.dataset.cardValue = imgIndex;
        
        card.innerHTML = `
            <div class="card-inner">
                <div class="card-front">
                    <img src="./assets/images/cards/back.png" alt="卡片背面" class="card-back-img">
                </div>
                <div class="card-back">
                    <img src="${imgPath}" alt="狗头NFT" class="nft-image">
                </div>
            </div>
        `;
        
        // 添加到游戏板
        flashElements.gameBoard.appendChild(card);
        flashGameState.cards.push(card);
        
        // 添加点击事件
        card.addEventListener('click', () => handleCardClick(card));
        
        // 处理图片加载错误
        const img = card.querySelector('.nft-image');
        img.onerror = function() {
            this.src = createFallbackImage();
        };
    }
    
    // 调整卡片大小
    adjustFlashCardsSize();
}

function setupGridLayout(numCards, cols, rows) {
    const gameBoard = flashElements.gameBoard;
    
    // 设置网格布局
    gameBoard.style.display = 'grid';
    gameBoard.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
    gameBoard.style.gridTemplateRows = `repeat(${rows}, 1fr)`;
    gameBoard.style.gap = '12px';
    gameBoard.style.justifyItems = 'center';
    gameBoard.style.alignItems = 'center';
    gameBoard.style.width = '100%';
    gameBoard.style.minHeight = '400px';
    gameBoard.style.padding = '15px';
    gameBoard.style.boxSizing = 'border-box';
}

function createFallbackImage() {
    return 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgdmlld0JveD0iMCAwIDEwMCAxMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjEwMCIgaGVpZ2h0PSIxMDAiIGZpbGw9IiNmZmYiIHJ4PSI4Ii8+PHBhdGggZD0iTTYwIDQwYzAgMTEtOSAyMC0yMCAyMFMyMCA1MSAyMCA0MCAyOSAyMCA0MCAyMHMyMCA5IDIwIDIweiIgZmlsbD0iIzY2NiIvPjxjaXJjbGUgY3g9IjM1IiBjeT0iMzciIHI9IjQiIGZpbGw9IiNmZmYiLz48Y2lyY2xlIGN4PSI0NSIgY3k9IjM3IiByPSI0IiBmaWxsPSIjZmZmIi8+PHBhdGggZD0iTTM1IDUwYzAgMCA1IDUgMTAgNXMxMC01IDEwLTUiIHN0cm9rZT0iIzY2NiIgc3Ryb2tlLXdpZHRoPSIyIiBmaWxsPSJub25lIi8+PHBhdGggZD0iTTMwIDY1bC01LTEwTTcwIDY1bDUtMTAiIHN0cm9rZT0iIzY2NiIgc3Ryb2tlLXdpZHRoPSIzIi8+PC9zdmc+';
}

function adjustFlashCardsSize() {
    if (!flashElements.gameBoard || flashGameState.cards.length === 0) return;
    
    const cards = flashGameState.cards;
    const level = FLASH_CONFIG.levels[FLASH_CONFIG.currentLevel];
    const numCards = level.cards;
    
    // 计算卡片大小 - 根据卡片数量调整
    let cardWidth, cardHeight;
    
    if (numCards <= 6) {
        cardWidth = 110;
        cardHeight = 147;
    } else if (numCards <= 8) {
        cardWidth = 100;
        cardHeight = 133;
    } else if (numCards <= 12) {
        cardWidth = 90;
        cardHeight = 120;
    } else if (numCards <= 15) {
        cardWidth = 80;
        cardHeight = 107;
    } else {
        cardWidth = 70;
        cardHeight = 93;
    }
    
    console.log(`📐 卡片尺寸: ${cardWidth}px x ${cardHeight}px, 卡片数量: ${numCards}`);
    
    // 应用尺寸到所有卡片
    cards.forEach(card => {
        card.style.width = `${cardWidth}px`;
        card.style.height = `${cardHeight}px`;
        
        // 调整内部元素
        const cardInner = card.querySelector('.card-inner');
        if (cardInner) {
            cardInner.style.width = `${cardWidth}px`;
            cardInner.style.height = `${cardHeight}px`;
        }
        
        // 调整图片大小
        const nftImage = card.querySelector('.nft-image');
        if (nftImage) {
            nftImage.style.width = `${cardWidth * 0.85}px`;
            nftImage.style.height = `${cardHeight * 0.85}px`;
        }
    });
}

// ==================== 游戏核心逻辑 ====================
function startFlashGame() {
    if (flashGameState.isPlaying) return;
    
    console.log('开始新游戏 - 一次性匹配所有卡片');
    
    const level = FLASH_CONFIG.levels[FLASH_CONFIG.currentLevel];
    
    // 重置游戏状态
    flashGameState.isPlaying = true;
    flashGameState.isGameOver = false;
    flashGameState.timeLeft = level.totalTime;
    flashGameState.currentRound = 1;
    flashGameState.score = 0;
    flashGameState.combo = 0;
    flashGameState.maxCombo = 0;
    flashGameState.correctCards = 0;
    flashGameState.totalToMatch = level.sequenceLength;  // 需要匹配所有卡片
    flashGameState.usedCardIndices = [];
    flashGameState.playerSequence = [];
    flashGameState.matchedThisRound = 0;
    flashGameState.sequenceCompletedThisRound = false;
    
    // 重置所有卡片状态
    flashGameState.cards.forEach(card => {
        card.classList.remove('flipped', 'matched', 'wrong');
        card.style.pointerEvents = 'none'; // 记忆阶段不可点击
    });
    
    // 重置可用卡片列表
    flashGameState.availableCards = Array.from({length: flashGameState.cards.length}, (_, i) => i);
    
    // 更新UI
    updateFlashUI();
    showFlashMessage('准备开始记忆阶段...', 'info');
    
    // 禁用开始按钮
    if (flashElements.startBtn) {
        flashElements.startBtn.disabled = true;
        flashElements.startBtn.innerHTML = '<i class="fas fa-play"></i> 游戏中...';
    }
    
    // 播放开始音效
    if (window.AudioManager) {
        window.AudioManager.playSfx('start');
    }
    
    // 开始记忆阶段
    startMemoryPhase();
}

function startMemoryPhase() {
    flashGameState.isMemorizing = true;
    
    const level = FLASH_CONFIG.levels[FLASH_CONFIG.currentLevel];
    
    // 翻开所有卡片
    flashGameState.cards.forEach(card => {
        card.classList.add('flipped');
    });
    
    showFlashMessage(`记忆所有卡片位置和内容 (${level.memoryTime/1000}秒)`, 'warning');
    
    // 播放提示音效
    if (window.AudioManager) {
        window.AudioManager.playSfx('flip');
    }
    
    // 记忆时间结束后进入挑战阶段
    setTimeout(() => {
        endMemoryPhase();
    }, level.memoryTime);
}

function endMemoryPhase() {
    flashGameState.isMemorizing = false;
    
    // 翻回所有卡片
    flashGameState.cards.forEach(card => {
        card.classList.remove('flipped');
        card.style.pointerEvents = 'auto'; // 现在可以点击了
    });
    
    // 生成挑战序列
    generateChallengeSequence();
    
    // 显示挑战序列
    displayChallengeSequence();
    
    showFlashMessage('记忆结束！按照右侧显示的完整序列点击所有卡片', 'info');
    
    // 开始计时器
    startFlashTimer();
    
    // 播放开始音效
    if (window.AudioManager) {
        window.AudioManager.playSfx('flip');
    }
}

function generateChallengeSequence() {
    const level = FLASH_CONFIG.levels[FLASH_CONFIG.currentLevel];
    const sequenceLength = level.sequenceLength;
    
    console.log(`生成挑战序列，长度: ${sequenceLength}（所有卡片都需要匹配）`);
    
    // 重置序列和已使用的卡片索引
    flashGameState.sequence = [];
    flashGameState.usedCardIndices = [];
    
    // 创建一个包含所有卡片索引的数组
    const allCardsIndices = Array.from({length: flashGameState.cards.length}, (_, i) => i);
    
    // 随机打乱数组以创建随机序列
    const shuffledIndices = [...allCardsIndices].sort(() => Math.random() - 0.5);
    
    // 取前sequenceLength个作为序列
    flashGameState.sequence = shuffledIndices.slice(0, sequenceLength);
    flashGameState.usedCardIndices = [...flashGameState.sequence];
    
    console.log('生成的挑战序列（所有卡片索引）:', flashGameState.sequence);
    console.log('需要匹配的卡片总数:', flashGameState.totalToMatch);
}

function displayChallengeSequence() {
    if (!flashElements.sequenceContainer) return;
    
    // 清空序列显示
    flashElements.sequenceContainer.innerHTML = '';
    
    const sequenceLength = flashGameState.sequence.length;
    
    if (sequenceLength === 0) {
        flashElements.sequenceContainer.innerHTML = '<div class="sequence-empty">没有序列数据</div>';
        return;
    }
    
    // 计算网格列数
    const cols = Math.min(3, sequenceLength);
    
    // 创建序列网格
    const gridContainer = document.createElement('div');
    gridContainer.className = 'sequence-grid';
    gridContainer.style.display = 'grid';
    gridContainer.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
    gridContainer.style.gap = '8px';
    gridContainer.style.width = '100%';
    gridContainer.style.justifyItems = 'center';
    gridContainer.style.maxHeight = '350px';
    gridContainer.style.overflowY = 'auto';
    gridContainer.style.paddingRight = '5px';
    
    // 显示所有序列卡片
    flashGameState.sequence.forEach((cardIndex, sequenceIndex) => {
        const cardValue = flashGameState.cardValues[cardIndex];
        const imgPath = `./assets/images/cards/dog${cardValue}.png`;
        
        const sequenceCard = document.createElement('div');
        sequenceCard.className = 'sequence-card';
        sequenceCard.dataset.sequenceIndex = sequenceIndex;
        sequenceCard.dataset.cardIndex = cardIndex;
        
        sequenceCard.innerHTML = `
            <div class="sequence-card-content">
                <div class="sequence-number">${sequenceIndex + 1}</div>
                <img src="${imgPath}" alt="狗头NFT" class="sequence-image"
                     onerror="this.src='${createFallbackImage()}'">
                <div class="sequence-status" id="sequence-status-${sequenceIndex}">
                    <i class="fas fa-question"></i>
                </div>
            </div>
        `;
        
        gridContainer.appendChild(sequenceCard);
    });
    
    flashElements.sequenceContainer.appendChild(gridContainer);
    
    // 更新进度条
    updateProgressBar();
    
    // 显示提示信息
    showFlashMessage(`需要按顺序点击 ${sequenceLength} 张卡片`, 'info');
}

function handleCardClick(card) {
    if (!flashGameState.isPlaying || 
        flashGameState.isMemorizing || 
        flashGameState.isGameOver) {
        return;
    }
    
    // 如果卡片已经被匹配，不能再点击
    if (card.classList.contains('matched')) {
        if (window.AudioManager) {
            window.AudioManager.playSfx('mismatch');
        }
        showFlashMessage('这张卡片已经匹配过了！', 'error');
        return;
    }
    
    const cardIndex = parseInt(card.dataset.cardId);
    const currentStep = flashGameState.playerSequence.length;
    const expectedCardIndex = flashGameState.sequence[currentStep];
    
    console.log(`点击卡片: ${cardIndex}, 期望卡片: ${expectedCardIndex}, 当前步骤: ${currentStep}/${flashGameState.sequence.length}`);
    
    // 播放点击音效
    if (window.AudioManager) {
        window.AudioManager.playSfx('click');
    }
    
    // 翻开卡片
    card.classList.add('flipped');
    
    // 检查是否匹配
    if (cardIndex === expectedCardIndex) {
        // 正确匹配
        handleCorrectMatch(card, currentStep);
    } else {
        // 匹配错误
        handleWrongMatch(card);
    }
}

function handleCorrectMatch(card, stepIndex) {
    // 标记为已匹配
    card.classList.add('matched');
    card.style.pointerEvents = 'none';
    
    // 从可用卡片中移除
    const cardIndex = parseInt(card.dataset.cardId);
    flashGameState.availableCards = flashGameState.availableCards.filter(idx => idx !== cardIndex);
    
    // 更新序列状态
    const statusEl = document.getElementById(`sequence-status-${stepIndex}`);
    if (statusEl) {
        statusEl.innerHTML = '<i class="fas fa-check" style="color: #4CAF50;"></i>';
        statusEl.classList.add('completed');
    }
    
    // 更新游戏状态
    flashGameState.playerSequence.push(cardIndex);
    flashGameState.correctCards++;
    flashGameState.combo++;
    flashGameState.matchedThisRound++;
    
    // 计算得分
    const basePoints = 100;
    const comboBonus = Math.min(flashGameState.combo * 15, 100);
    const timeBonus = Math.floor(flashGameState.timeLeft / 2);
    
    flashGameState.score += basePoints + comboBonus + timeBonus;
    
    // 更新最高连击
    if (flashGameState.combo > flashGameState.maxCombo) {
        flashGameState.maxCombo = flashGameState.combo;
    }
    
    // 播放正确音效
    if (window.AudioManager) {
        window.AudioManager.playSfx('match');
    }
    
    // 更新UI
    updateFlashUI();
    updateProgressBar();
    
    // 显示匹配进度
    const remaining = flashGameState.sequence.length - flashGameState.playerSequence.length;
    showFlashMessage(`正确！还需要点击 ${remaining} 张卡片`, 'success');
    
    // 重要：检查是否完成了整个序列
    console.log(`匹配进度: ${flashGameState.playerSequence.length}/${flashGameState.sequence.length}`);
    
    if (flashGameState.playerSequence.length >= flashGameState.sequence.length) {
        console.log('✅ 完成所有卡片匹配！');
        flashGameState.sequenceCompletedThisRound = true;
        
        // 播放通关音效
        if (window.AudioManager) {
            window.AudioManager.playSfx('win');
        }
        
        // 加分奖励
        const perfectBonus = flashGameState.combo === flashGameState.sequence.length ? 500 : 0;
        const timeBonus = Math.floor(flashGameState.timeLeft * 3);
        
        flashGameState.score += perfectBonus + timeBonus;
        
        // 显示完成消息
        let message = `完美通关！`;
        if (perfectBonus > 0) {
            message += ` +${perfectBonus}完美奖励`;
        }
        if (timeBonus > 0) {
            message += ` +${timeBonus}时间奖励`;
        }
        showFlashMessage(message, 'success');
        
        // 延迟执行通关逻辑，给玩家反馈时间
        setTimeout(() => {
            completeLevel();
        }, 1500);
    }
}

function handleWrongMatch(card) {
    // 中断连击
    flashGameState.combo = 0;
    
    // 标记为错误
    card.classList.add('wrong');
    
    // 播放错误音效
    if (window.AudioManager) {
        window.AudioManager.playSfx('mismatch');
    }
    
    // 短暂显示后翻回去
    setTimeout(() => {
        if (flashGameState.isPlaying && !flashGameState.isGameOver) {
            card.classList.remove('flipped', 'wrong');
        }
    }, 1000);
    
    showFlashMessage('卡片不对！请重新尝试', 'error');
    
    // 更新UI
    updateFlashUI();
}

// ==================== 计时器 ====================
function startFlashTimer() {
    if (flashGameState.timerInterval) {
        clearInterval(flashGameState.timerInterval);
    }
    
    flashGameState.timerInterval = setInterval(() => {
        if (flashGameState.timeLeft > 0 && flashGameState.isPlaying && !flashGameState.isMemorizing) {
            flashGameState.timeLeft--;
            updateFlashUI();
            
            // 最后10秒警告
            if (flashGameState.timeLeft <= 10) {
                if (flashElements.timeDisplay) {
                    flashElements.timeDisplay.classList.add('time-warning');
                }
                
                if (flashGameState.timeLeft <= 5) {
                    showFlashMessage(`最后${flashGameState.timeLeft}秒！`, 'error');
                    
                    // 播放警告音效
                    if (window.AudioManager && flashGameState.timeLeft <= 3) {
                        window.AudioManager.playSfx('warning');
                    }
                }
            }
        } else if (flashGameState.timeLeft <= 0) {
            clearInterval(flashGameState.timerInterval);
            endGameDueToTime(); // 时间到
        }
    }, 1000);
}

// ==================== 游戏结束处理 ====================
function endGameDueToTime() {
    if (flashGameState.isGameOver) return;
    
    flashGameState.isGameOver = true;
    flashGameState.isPlaying = false;
    
    // 清除计时器
    if (flashGameState.timerInterval) {
        clearInterval(flashGameState.timerInterval);
        flashGameState.timerInterval = null;
    }
    
    // 禁用所有卡片
    flashGameState.cards.forEach(card => {
        card.style.pointerEvents = 'none';
    });
    
    // 播放失败音效
    if (window.AudioManager) {
        window.AudioManager.playSfx('timeout');
    }
    
    showFlashMessage('时间到！游戏结束', 'error');
    
    // 启用开始按钮
    if (flashElements.startBtn) {
        flashElements.startBtn.disabled = false;
        flashElements.startBtn.innerHTML = '<i class="fas fa-play"></i> 重新开始';
    }
    
    // 显示失败弹窗
    setTimeout(() => {
        showLevelFailPopup();
    }, 1000);
}

function showLevelFailPopup() {
    console.log('显示失败弹窗');
    
    // 更新失败弹窗内容
    if (flashElements.failedScore) {
        flashElements.failedScore.textContent = flashGameState.score;
    }
    
    if (flashElements.failedCombo) {
        flashElements.failedCombo.textContent = flashGameState.maxCombo;
    }
    
    if (flashElements.failedTime) {
        flashElements.failedTime.textContent = 0;
    }
    
    // 显示失败弹窗
    if (flashElements.levelFailPopup) {
        flashElements.levelFailPopup.style.display = 'flex';
        console.log('失败弹窗已显示');
    } else {
        console.error('失败弹窗元素未找到');
    }
}

function completeLevel() {
    console.log('✅ 通关关卡！');
    
    if (flashGameState.isGameOver) return;
    
    flashGameState.isGameOver = true;
    flashGameState.isPlaying = false;
    
    // 清除计时器
    if (flashGameState.timerInterval) {
        clearInterval(flashGameState.timerInterval);
        flashGameState.timerInterval = null;
    }
    
    // 禁用所有卡片
    flashGameState.cards.forEach(card => {
        card.style.pointerEvents = 'none';
    });
    
    // 计算评分
    const rating = calculateRating();
    
    // 检查是否打破记录
    const levelKey = FLASH_CONFIG.currentLevel;
    const currentHighScore = FLASH_CONFIG.highScores[levelKey] || 0;
    const isNewHighScore = flashGameState.score > currentHighScore;
    
    if (isNewHighScore) {
        FLASH_CONFIG.highScores[levelKey] = flashGameState.score;
        console.log(`🎉 新纪录！第${levelKey}关: ${flashGameState.score}分`);
    }
    
    // 记录通关
    if (!FLASH_CONFIG.completedLevels.includes(levelKey)) {
        FLASH_CONFIG.completedLevels.push(levelKey);
        console.log('已通关关卡:', FLASH_CONFIG.completedLevels);
    }
    
    // 添加到总得分
    FLASH_CONFIG.totalScore += flashGameState.score;
    
    // 启用开始按钮
    if (flashElements.startBtn) {
        flashElements.startBtn.disabled = false;
        flashElements.startBtn.innerHTML = '<i class="fas fa-play"></i> 重新开始';
    }
    
    // 显示关卡通过弹窗
    console.log('显示通关弹窗...');
    setTimeout(() => {
        showLevelPassPopup(rating);
    }, 1000);
}

function calculateRating() {
    const level = FLASH_CONFIG.levels[FLASH_CONFIG.currentLevel];
    const maxPossibleScore = level.sequenceLength * 250; // 调整计算方式，因为现在只有一轮
    
    const scorePercentage = (flashGameState.score / maxPossibleScore) * 100;
    
    if (scorePercentage >= 90) return '★★★★★';
    if (scorePercentage >= 70) return '★★★★';
    if (scorePercentage >= 50) return '★★★';
    if (scorePercentage >= 30) return '★★';
    return '★';
}

function showLevelPassPopup(rating) {
    console.log('调用showLevelPassPopup函数');
    
    if (!flashElements.levelPassPopup) {
        console.error('关卡通过弹窗元素未找到！');
        return;
    }
    
    // 更新弹窗内容
    if (flashElements.passedLevel) {
        const levelNumber = FLASH_CONFIG.currentLevel;
        const levelName = FLASH_CONFIG.levels[levelNumber].name;
        flashElements.passedLevel.textContent = `第${levelNumber}关 (${levelName})`;
    }
    
    if (flashElements.passedScore) {
        flashElements.passedScore.textContent = flashGameState.score;
    }
    
    if (flashElements.passedCombo) {
        flashElements.passedCombo.textContent = flashGameState.maxCombo;
    }
    
    if (flashElements.passedRating) {
        flashElements.passedRating.textContent = rating;
    }
    
    // 更新下一关按钮文本
    const nextLevel = FLASH_CONFIG.currentLevel + 1;
    if (flashElements.nextLevelPassBtn && FLASH_CONFIG.levels[nextLevel]) {
        const nextLevelName = FLASH_CONFIG.levels[nextLevel].name;
        flashElements.nextLevelPassBtn.innerHTML = `<i class="fas fa-arrow-right"></i> 进入第${nextLevel}关 (${nextLevelName})`;
        flashElements.nextLevelPassBtn.disabled = false;
        flashElements.nextLevelPassBtn.dataset.nextLevel = nextLevel;
    } else if (flashElements.nextLevelPassBtn) {
        // 已经是最后一关，所有关卡都完成了
        flashElements.nextLevelPassBtn.innerHTML = `<i class="fas fa-trophy"></i> 查看通关结果`;
        flashElements.nextLevelPassBtn.disabled = false;
        flashElements.nextLevelPassBtn.dataset.nextLevel = '';
    }
    
    // 显示弹窗
    console.log('显示弹窗...');
    flashElements.levelPassPopup.style.display = 'flex';
}

function showGameCompletePopup() {
    console.log('显示游戏通关弹窗');
    
    if (!flashElements.gameCompletePopup) return;
    
    // 计算总关卡数
    const totalLevels = Object.keys(FLASH_CONFIG.levels).length;
    
    // 计算平均评分
    let totalStars = 0;
    for (let i = 1; i <= totalLevels; i++) {
        if (FLASH_CONFIG.highScores[i]) {
            if (FLASH_CONFIG.highScores[i] > 3000) totalStars += 5;
            else if (FLASH_CONFIG.highScores[i] > 2000) totalStars += 4;
            else if (FLASH_CONFIG.highScores[i] > 1000) totalStars += 3;
            else if (FLASH_CONFIG.highScores[i] > 500) totalStars += 2;
            else totalStars += 1;
        } else {
            totalStars += 3;
        }
    }
    
    const averageStars = Math.round(totalStars / totalLevels);
    const averageRating = '★'.repeat(Math.min(5, Math.max(1, averageStars)));
    
    // 更新弹窗内容
    if (flashElements.totalScore) {
        flashElements.totalScore.textContent = FLASH_CONFIG.totalScore;
    }
    
    if (flashElements.averageRating) {
        flashElements.averageRating.textContent = averageRating;
    }
    
    // 显示弹窗
    flashElements.gameCompletePopup.style.display = 'flex';
}

// ==================== UI更新 ====================
function updateFlashUI() {
    const level = FLASH_CONFIG.levels[FLASH_CONFIG.currentLevel];
    
    // 更新关卡显示
    if (flashElements.levelDisplay) {
        flashElements.levelDisplay.textContent = `关卡: ${FLASH_CONFIG.currentLevel}/6`;
    }
    
    if (flashElements.levelName) {
        flashElements.levelName.textContent = level.name;
    }
    
    // 更新分数显示
    if (flashElements.scoreDisplay) {
        flashElements.scoreDisplay.textContent = flashGameState.score;
    }
    
    // 更新连击显示
    if (flashElements.comboDisplay) {
        flashElements.comboDisplay.textContent = flashGameState.combo;
        
        // 高连击特效
        if (flashGameState.combo >= 3) {
            flashElements.comboDisplay.classList.add('combo-high');
        } else {
            flashElements.comboDisplay.classList.remove('combo-high');
        }
    }
    
    // 更新时间显示
    if (flashElements.timeDisplay) {
        flashElements.timeDisplay.textContent = `${flashGameState.timeLeft}s`;
        
        // 重置警告状态
        if (flashGameState.timeLeft > 10) {
            flashElements.timeDisplay.classList.remove('time-warning');
        }
    }
    
    // 更新轮次显示 - 修改为显示匹配进度
    if (flashElements.roundDisplay) {
        if (flashGameState.sequence.length > 0) {
            flashElements.roundDisplay.textContent = `${flashGameState.playerSequence.length}/${flashGameState.sequence.length}`;
        } else {
            flashElements.roundDisplay.textContent = "0/0";
        }
    }
    
    // 更新进度百分比
    if (flashElements.progressPercent) {
        const progress = flashGameState.sequence.length > 0 ? 
            Math.round((flashGameState.playerSequence.length / flashGameState.sequence.length) * 100) : 0;
        flashElements.progressPercent.textContent = `${progress}%`;
    }
}

function updateProgressBar() {
    if (!flashElements.progressFill || !flashElements.progressPercent) return;
    
    const progress = flashGameState.sequence.length > 0 ? 
        (flashGameState.playerSequence.length / flashGameState.sequence.length) * 100 : 0;
    const percent = Math.round(progress);
    
    flashElements.progressFill.style.width = `${progress}%`;
    flashElements.progressPercent.textContent = `${percent}%`;
}

function showFlashMessage(text, type = 'info') {
    if (flashElements.gameMessage) {
        flashElements.gameMessage.innerHTML = `<i class="fas fa-info-circle"></i> ${text}`;
        flashElements.gameMessage.style.color = type === 'error' ? '#f44336' : 
                                               type === 'success' ? '#4CAF50' : 
                                               type === 'warning' ? '#FF9800' : '#2196F3';
    }
}

// ==================== 事件监听器 ====================
function setupFlashEventListeners() {
    console.log('设置事件监听器');
    
    // 开始游戏按钮
    if (flashElements.startBtn) {
        flashElements.startBtn.addEventListener('click', () => {
            console.log('开始游戏按钮被点击');
            if (window.AudioManager) {
                window.AudioManager.playSfx('click');
            }
            startFlashGame();
        });
    }
    
    // 关卡选择按钮
    if (flashElements.levelSelectBtn && flashElements.levelSelectPopup) {
        flashElements.levelSelectBtn.addEventListener('click', () => {
            console.log('选关按钮被点击');
            if (window.AudioManager) {
                window.AudioManager.playSfx('click');
            }
            initFlashLevelSelect();
            flashElements.levelSelectPopup.style.display = 'block';
        });
    }
    
    // 关闭关卡选择
    if (flashElements.closeLevelSelect && flashElements.levelSelectPopup) {
        flashElements.closeLevelSelect.addEventListener('click', () => {
            if (window.AudioManager) {
                window.AudioManager.playSfx('click');
            }
            flashElements.levelSelectPopup.style.display = 'none';
        });
    }
    
    // 下一关按钮（关卡通过弹窗）
    if (flashElements.nextLevelPassBtn) {
        flashElements.nextLevelPassBtn.addEventListener('click', function() {
            console.log('点击下一关按钮');
            if (window.AudioManager) {
                window.AudioManager.playSfx('click');
            }
            
            // 关闭弹窗
            flashElements.levelPassPopup.style.display = 'none';
            
            // 获取存储的下一关key
            const nextLevel = this.dataset.nextLevel;
            
            if (nextLevel && nextLevel !== '') {
                // 进入下一关
                FLASH_CONFIG.currentLevel = parseInt(nextLevel);
                const levelNumber = FLASH_CONFIG.currentLevel;
                const level = FLASH_CONFIG.levels[levelNumber];
                
                console.log(`➡️ 进入第${levelNumber}关: ${level.name}`);
                
                // 重新初始化游戏
                resetFlashGame();
                createFlashGameBoard();
                updateFlashUI();
                
                showFlashMessage(`进入第${levelNumber}关: ${level.name}`, 'success');
            } else {
                // 已经是最后一关，显示通关弹窗
                showGameCompletePopup();
            }
        });
    }
    
    // 重新挑战按钮（关卡通过弹窗）
    if (flashElements.retryPassBtn) {
        flashElements.retryPassBtn.addEventListener('click', () => {
            console.log('点击重新挑战按钮');
            if (window.AudioManager) {
                window.AudioManager.playSfx('click');
            }
            flashElements.levelPassPopup.style.display = 'none';
            
            // 重新开始当前关卡
            resetFlashGame();
            createFlashGameBoard();
            updateFlashUI();
            
            const level = FLASH_CONFIG.levels[FLASH_CONFIG.currentLevel];
            const levelNumber = FLASH_CONFIG.currentLevel;
            showFlashMessage(`重新开始第${levelNumber}关: ${level.name}`, 'info');
        });
    }
    
    // 重新挑战按钮（关卡失败弹窗）
    if (flashElements.retryFailBtn) {
        flashElements.retryFailBtn.addEventListener('click', () => {
            console.log('点击失败弹窗的重新挑战按钮');
            if (window.AudioManager) {
                window.AudioManager.playSfx('click');
            }
            flashElements.levelFailPopup.style.display = 'none';
            
            // 重新开始当前关卡
            resetFlashGame();
            createFlashGameBoard();
            updateFlashUI();
            
            const level = FLASH_CONFIG.levels[FLASH_CONFIG.currentLevel];
            const levelNumber = FLASH_CONFIG.currentLevel;
            showFlashMessage(`重新开始第${levelNumber}关: ${level.name}`, 'info');
        });
    }
    
    // 选择关卡按钮（关卡失败弹窗）
    if (flashElements.selectLevelFailBtn) {
        flashElements.selectLevelFailBtn.addEventListener('click', () => {
            console.log('点击失败弹窗的选择关卡按钮');
            if (window.AudioManager) {
                window.AudioManager.playSfx('click');
            }
            flashElements.levelFailPopup.style.display = 'none';
            
            // 显示关卡选择面板
            initFlashLevelSelect();
            if (flashElements.levelSelectPopup) {
                flashElements.levelSelectPopup.style.display = 'block';
            }
        });
    }
    
    // 重新开始游戏按钮（游戏通关弹窗）
    if (flashElements.playAgainBtn) {
        flashElements.playAgainBtn.addEventListener('click', () => {
            console.log('点击重新开始按钮');
            if (window.AudioManager) {
                window.AudioManager.playSfx('click');
            }
            flashElements.gameCompletePopup.style.display = 'none';
            
            // 重置游戏到第一关
            FLASH_CONFIG.currentLevel = 1;
            FLASH_CONFIG.completedLevels = [];
            FLASH_CONFIG.totalScore = 0;
            FLASH_CONFIG.highScores = {};
            
            // 重新初始化游戏
            resetFlashGame();
            createFlashGameBoard();
            updateFlashUI();
            
            showFlashMessage('游戏已重置，从第一关开始！', 'success');
        });
    }
    
    // 查看统计按钮
    if (flashElements.viewStatsBtn) {
        flashElements.viewStatsBtn.addEventListener('click', () => {
            if (window.AudioManager) {
                window.AudioManager.playSfx('click');
            }
            alert('统计功能暂未开放，敬请期待！');
        });
    }
    
    // 窗口大小改变时调整卡片大小
    window.addEventListener('resize', () => {
        if (flashGameState.cards.length > 0) {
            adjustFlashCardsSize();
        }
    });
}

// ==================== 关卡选择面板 ====================
function initFlashLevelSelect() {
    if (!flashElements.levelGrid) return;
    
    flashElements.levelGrid.innerHTML = '';
    
    // 生成所有关卡按钮
    for (let levelNum = 1; levelNum <= Object.keys(FLASH_CONFIG.levels).length; levelNum++) {
        const level = FLASH_CONFIG.levels[levelNum];
        
        const levelBtn = document.createElement('button');
        levelBtn.className = 'level-btn';
        
        const isCompleted = FLASH_CONFIG.completedLevels.includes(levelNum);
        const isCurrent = FLASH_CONFIG.currentLevel === levelNum;
        
        if (isCurrent) {
            levelBtn.classList.add('current');
        }
        
        if (isCompleted) {
            levelBtn.classList.add('completed');
        }
        
        // 添加高分显示
        const highScore = FLASH_CONFIG.highScores[levelNum] || 0;
        
        // 按钮内容
        levelBtn.innerHTML = `
            <i class="fas fa-brain"></i>
            <span>${levelNum}</span>
            <small>${level.name}</small>
            ${highScore > 0 ? `<span class="level-score">${highScore}</span>` : ''}
            ${isCompleted ? '<span class="completed-badge">✓</span>' : ''}
        `;
        
        // 添加点击事件
        levelBtn.addEventListener('click', () => {
            console.log(`选择第${levelNum}关`);
            if (window.AudioManager) {
                window.AudioManager.playSfx('click');
            }
            
            // 更新当前关卡
            FLASH_CONFIG.currentLevel = levelNum;
            
            // 关闭关卡选择面板
            if (flashElements.levelSelectPopup) {
                flashElements.levelSelectPopup.style.display = 'none';
            }
            
            // 重新开始游戏
            resetFlashGame();
            createFlashGameBoard();
            updateFlashUI();
            
            showFlashMessage(`开始第${levelNum}关: ${level.name}`, 'info');
        });
        
        flashElements.levelGrid.appendChild(levelBtn);
    }
}

// ==================== 启动游戏 ====================
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 快闪记忆游戏 - 一次性显示所有序列版本加载完成');
    
    // 延迟初始化以确保DOM完全加载
    setTimeout(() => {
        if (document.getElementById('flash-game-container')) {
            console.log('检测到快闪记忆游戏页面，开始初始化...');
            initFlashGame();
        } else {
            console.log('未检测到快闪记忆游戏容器，可能是原版游戏页面');
        }
    }, 500);
});