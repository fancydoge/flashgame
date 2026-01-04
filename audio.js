// audio.js - 音频管理器（简化版）
window.AudioManager = {
    // 音频元素
    bgmAudio: null,
    soundEnabled: true,
    bgmEnabled: true,
    volume: 0.7,
    
    // 音效文件映射
    sfxFiles: {
        'click': './assets/sounds/sfx/click.mp3',
        'flip': './assets/sounds/sfx/flip.mp3',
        'match': './assets/sounds/sfx/match.mp3',
        'mismatch': './assets/sounds/sfx/mismatch.mp3',
        'win': './assets/sounds/sfx/win.mp3',
        'fail': './assets/sounds/sfx/fail.mp3',
        'start': './assets/sounds/sfx/start.mp3',
        'warning': './assets/sounds/sfx/warning.mp3',
        'timeout': './assets/sounds/sfx/timeout.mp3'
    },
    
    // 初始化音频
    initializeAudio: function() {
        try {
            // 创建背景音乐
            this.bgmAudio = new Audio('./assets/sounds/bgm/game-bgm.mp3');
            this.bgmAudio.loop = true;
            this.bgmAudio.volume = this.volume * 0.5;
            this.bgmAudio.preload = 'auto';
            
            console.log('🎵 音频管理器初始化完成');
            return true;
        } catch (error) {
            console.warn('音频初始化失败:', error);
            return false;
        }
    },
    
    // 播放音效 - 简单直接的方法
    playSfx: function(sfxName) {
        if (!this.soundEnabled || !this.sfxFiles[sfxName]) return;
        
        try {
            const audio = new Audio(this.sfxFiles[sfxName]);
            audio.volume = this.volume;
            audio.play().catch(e => {
                // 静默处理播放失败
                console.log('播放音效失败（静默）:', e.name);
            });
        } catch (error) {
            console.warn('播放音效失败:', error);
        }
    },
    
    // 播放/暂停背景音乐
    toggleBGM: function() {
        if (!this.bgmAudio) return;
        
        if (this.bgmEnabled) {
            this.bgmAudio.play().catch(e => {
                console.log('播放背景音乐失败:', e);
                if (window.showAudioStatus) {
                    window.showAudioStatus('点击游戏区域后背景音乐会自动播放');
                }
            });
        } else {
            this.bgmAudio.pause();
        }
    },
    
    // 切换音效开关
    toggleSound: function() {
        this.soundEnabled = !this.soundEnabled;
        return this.soundEnabled;
    },
    
    // 切换背景音乐开关
    toggleBGMState: function() {
        this.bgmEnabled = !this.bgmEnabled;
        if (this.bgmAudio) {
            if (this.bgmEnabled) {
                this.bgmAudio.play().catch(e => console.log('播放背景音乐失败:', e));
            } else {
                this.bgmAudio.pause();
            }
        }
        return this.bgmEnabled;
    },
    
    // 设置音量
    setVolume: function(value) {
        this.volume = value;
        if (this.bgmAudio) {
            this.bgmAudio.volume = value * 0.5;
        }
    }
};

// DOM加载完成后初始化音频控制
document.addEventListener('DOMContentLoaded', function() {
    const soundToggle = document.getElementById('sound-toggle');
    const bgmToggle = document.getElementById('bgm-toggle');
    const volumeSlider = document.getElementById('volume-slider');
    
    if (soundToggle) {
        soundToggle.addEventListener('click', function() {
            const enabled = window.AudioManager.toggleSound();
            this.innerHTML = enabled ? '<i class="fas fa-volume-up"></i>' : '<i class="fas fa-volume-mute"></i>';
            this.title = enabled ? '音效开关' : '音效已关闭';
            
            if (window.showAudioStatus) {
                window.showAudioStatus(enabled ? '音效已开启' : '音效已关闭');
            }
        });
    }
    
    if (bgmToggle) {
        bgmToggle.addEventListener('click', function() {
            const enabled = window.AudioManager.toggleBGMState();
            this.innerHTML = enabled ? '<i class="fas fa-music"></i>' : '<i class="fas fa-music-slash"></i>';
            this.title = enabled ? '背景音乐开关' : '背景音乐已关闭';
            
            if (window.showAudioStatus) {
                window.showAudioStatus(enabled ? '背景音乐已开启' : '背景音乐已关闭');
            }
        });
    }
    
    if (volumeSlider) {
        volumeSlider.addEventListener('input', function() {
            const volume = parseFloat(this.value);
            window.AudioManager.setVolume(volume);
            
            if (window.showAudioStatus) {
                window.showAudioStatus(`音量: ${Math.round(volume * 100)}%`);
            }
        });
    }
});