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
        
        // ヘッダー設定を読み込み
        if (config.headers) {
            document.getElementById('headers-enabled').checked = config.headers.enabled;
            loadHeaderRules(config.headers.rules);
        }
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
        },
        headers: {
            enabled: document.getElementById('headers-enabled').checked,
            rules: getHeaderRules()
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

// ヘッダールールを読み込み
function loadHeaderRules(rules) {
    const container = document.getElementById('header-rules-list');
    container.innerHTML = '';
    
    if (rules && rules.length > 0) {
        rules.forEach((rule, index) => {
            addHeaderRuleToUI(rule, index);
        });
    } else {
        // デフォルトで1つのルールを追加
        addHeaderRuleToUI({
            name: 'サンプルルール',
            urlPattern: '*://example.com/*',
            headerName: 'X-MY-HEADER',
            headerValue: 'foo'
        }, 0);
    }
}

// UIにヘッダールールを追加
function addHeaderRuleToUI(rule, index) {
    const container = document.getElementById('header-rules-list');
    const ruleDiv = document.createElement('div');
    ruleDiv.className = 'header-rule';
    ruleDiv.innerHTML = `
        <div class="rule-header">
            <div class="form-group" style="margin-bottom: 15px;">
                <label>ルール名</label>
                <input type="text" class="rule-name" value="${rule.name || ''}" placeholder="マイルール">
                <div class="help-text">このルールの識別名</div>
            </div>
        </div>
        <div class="header-rule-row">
            <div class="form-group">
                <label>URLパターン</label>
                <input type="text" class="url-pattern" value="${rule.urlPattern || ''}" placeholder="*://example.com/*">
                <div class="help-text">例: *://example.com/*, *://*.google.com/*</div>
            </div>
            <div class="form-group">
                <label>ヘッダー名</label>
                <input type="text" class="header-name" value="${rule.headerName || ''}" placeholder="X-MY-HEADER">
            </div>
            <div class="form-group">
                <label>ヘッダー値</label>
                <input type="text" class="header-value" value="${rule.headerValue || ''}" placeholder="foo">
            </div>
            <button type="button" class="remove-rule-button">${rule.name ? '🗑️ ' + rule.name + 'を削除' : '🗑️ 削除'}</button>
        </div>
    `;
    
    // ルール名の変更時に削除ボタンのテキストを更新
    const nameInput = ruleDiv.querySelector('.rule-name');
    const removeButton = ruleDiv.querySelector('.remove-rule-button');
    
    nameInput.addEventListener('input', () => {
        const name = nameInput.value.trim();
        removeButton.textContent = name ? `🗑️ ${name}を削除` : '🗑️ 削除';
    });
    
    // 削除ボタンのイベントリスナー
    removeButton.addEventListener('click', () => {
        ruleDiv.remove();
    });
    
    container.appendChild(ruleDiv);
}

// 現在のヘッダールールを取得
function getHeaderRules() {
    const rules = [];
    const ruleElements = document.querySelectorAll('.header-rule');
    
    ruleElements.forEach(element => {
        const name = element.querySelector('.rule-name').value.trim();
        const urlPattern = element.querySelector('.url-pattern').value.trim();
        const headerName = element.querySelector('.header-name').value.trim();
        const headerValue = element.querySelector('.header-value').value.trim();
        
        if (urlPattern && headerName && headerValue) {
            rules.push({
                name: name || 'ルール',
                urlPattern,
                headerName,
                headerValue
            });
        }
    });
    
    return rules;
}

// ページ読み込み時に設定を読み込み
document.addEventListener('DOMContentLoaded', loadSettings);

// 保存ボタンのイベントリスナー
document.addEventListener('DOMContentLoaded', () => {
    document.querySelector('.save-button').addEventListener('click', saveConfig);
    
    // ヘッダールール追加ボタン
    document.getElementById('add-header-rule').addEventListener('click', () => {
        addHeaderRuleToUI({
            name: '新しいルール',
            urlPattern: '*://example.com/*',
            headerName: 'X-MY-HEADER',
            headerValue: 'foo'
        }, Date.now());
    });
});