let currentConfig = null;

// 現在のタブ情報を取得
async function getCurrentTab() {
    const [tab] = await chrome.tabs.query({active: true, currentWindow: true});
    return tab;
}

// セキュリティレベルを判定
function getSecurityLevel(url, config) {
    const levels = ['danger', 'warning', 'info', 'unknown'];
    
    for (const level of levels) {
        const levelConfig = config.levels[level];
        for (const domain of levelConfig.domains) {
            try {
                const regex = new RegExp(domain, 'i');
                if (regex.test(url)) {
                    return level;
                }
            } catch (e) {
                console.warn(`Invalid regex: ${domain}`);
            }
        }
    }
    return 'none';
}

// UI更新
async function updateUI() {
    const tab = await getCurrentTab();
    const result = await chrome.storage.sync.get(['securityConfig']);
    currentConfig = result.securityConfig;
    
    if (currentConfig && tab) {
        const level = getSecurityLevel(tab.url, currentConfig);
        const levelConfig = currentConfig.levels[level];
        
        document.getElementById('current-level').textContent = levelConfig.name;
        document.getElementById('current-url').textContent = new URL(tab.url).hostname;
        
        const badge = document.getElementById('current-badge');
        const colors = {
            danger: '#dc3545',
            warning: '#ffc107',
            info: '#17a2b8',
            unknown: '#6c757d',
            none: '#28a745'
        };
        badge.style.background = colors[level];
    }
}

// 設定ページを開く
function openOptions() {
    chrome.runtime.openOptionsPage();
}

// ページを更新
async function refreshPage() {
    const tab = await getCurrentTab();
    chrome.tabs.reload(tab.id);
    window.close();
}

// テストアニメーション実行
async function testAnimation() {
    const tab = await getCurrentTab();
    chrome.tabs.sendMessage(tab.id, {action: 'testAnimation'});
    window.close();
}

// 初期化とイベントリスナー
document.addEventListener('DOMContentLoaded', () => {
    updateUI();
    
    // イベントリスナーを設定
    const buttons = document.querySelectorAll('.actions button');
    buttons[0].addEventListener('click', openOptions);  // 設定ボタン
    buttons[1].addEventListener('click', refreshPage);  // 更新ボタン
    document.querySelector('.test-button').addEventListener('click', testAnimation);
});