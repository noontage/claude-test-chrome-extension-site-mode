// 設定を読み込んで表示
async function loadSettings() {
    const result = await chrome.storage.sync.get(['securityConfig']);
    const config = result.securityConfig;
    
    if (config) {
        // 各レベルの設定を入力フィールドに反映
        ['danger', 'warning', 'info', 'unknown'].forEach(level => {
            const levelConfig = config.levels[level];
            document.getElementById(`${level}-duration`).value = levelConfig.duration;
            document.getElementById(`${level}-count`).value = levelConfig.count;
            document.getElementById(`${level}-domains`).value = levelConfig.domains.join('\n');
        });
    }
}

// 設定を保存
async function saveConfig() {
    const config = {
        levels: {
            danger: {
                name: '危険',
                priority: 1,
                color: 'rgba(255, 0, 0, 0.8)',
                duration: parseFloat(document.getElementById('danger-duration').value),
                count: parseInt(document.getElementById('danger-count').value),
                domains: document.getElementById('danger-domains').value.split('\n').filter(d => d.trim())
            },
            warning: {
                name: '警告',
                priority: 2,
                color: 'rgba(255, 165, 0, 0.6)',
                duration: parseFloat(document.getElementById('warning-duration').value),
                count: parseInt(document.getElementById('warning-count').value),
                domains: document.getElementById('warning-domains').value.split('\n').filter(d => d.trim())
            },
            info: {
                name: '情報',
                priority: 3,
                color: 'rgba(0, 100, 255, 0.6)',
                duration: parseFloat(document.getElementById('info-duration').value),
                count: parseInt(document.getElementById('info-count').value),
                domains: document.getElementById('info-domains').value.split('\n').filter(d => d.trim())
            },
            unknown: {
                name: '不明',
                priority: 4,
                color: 'rgba(128, 128, 128, 0.5)',
                duration: parseFloat(document.getElementById('unknown-duration').value),
                count: parseInt(document.getElementById('unknown-count').value),
                domains: document.getElementById('unknown-domains').value.split('\n').filter(d => d.trim())
            },
            none: {
                name: '該当なし',
                priority: 5,
                color: null,
                duration: 0,
                count: 0,
                domains: []
            }
        }
    };

    await chrome.storage.sync.set({ securityConfig: config });
    
    const status = document.getElementById('status');
    status.textContent = '設定が保存されました！';
    status.className = 'status success';
    status.style.display = 'block';
    
    setTimeout(() => {
        status.style.display = 'none';
    }, 3000);
}

// ページ読み込み時に設定を読み込み
document.addEventListener('DOMContentLoaded', loadSettings);

// 保存ボタンのイベントリスナー
document.addEventListener('DOMContentLoaded', () => {
    document.querySelector('.save-button').addEventListener('click', saveConfig);
});