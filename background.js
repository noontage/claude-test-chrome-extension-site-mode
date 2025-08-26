// デフォルト設定
const DEFAULT_CONFIG = {
  levels: {
    danger: {
      name: '危険',
      priority: 1,
      color: 'rgba(255, 0, 0, 0.8)',
      duration: 2,
      count: 3,
      domains: ['example\\.com']
    },
    warning: {
      name: '警告',
      priority: 2,
      color: 'rgba(255, 165, 0, 0.6)',
      duration: 2,
      count: 3,
      domains: ['warn\\.example\\.com']
    },
    info: {
      name: '情報',
      priority: 3,
      color: 'rgba(0, 100, 255, 0.6)',
      duration: 2,
      count: 3,
      domains: ['info\\.example\\.com']
    },
    unknown: {
      name: '不明',
      priority: 4,
      color: 'rgba(128, 128, 128, 0.5)',
      duration: 2,
      count: 3,
      domains: ['unk\\.example\\.com']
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
    enabled: false,
    rules: []
  }
};

// 初期化時にデフォルト設定を保存
chrome.runtime.onInstalled.addListener(async () => {
  const result = await chrome.storage.sync.get(['securityConfig']);
  if (!result.securityConfig) {
    await chrome.storage.sync.set({ securityConfig: DEFAULT_CONFIG });
  }
  
  // ヘッダールールを初期化
  await updateHeaderRules();
});

// ヘッダールールを更新
async function updateHeaderRules() {
  const result = await chrome.storage.sync.get(['securityConfig']);
  const config = result.securityConfig;
  
  if (!config || !config.headers || !config.headers.enabled) {
    // すべてのルールを削除
    await chrome.declarativeNetRequest.updateDynamicRules({
      removeRuleIds: await getAllRuleIds()
    });
    return;
  }
  
  // 既存のルールをクリア
  const existingRuleIds = await getAllRuleIds();
  
  // 新しいルールを作成
  const newRules = config.headers.rules.map((rule, index) => ({
    id: index + 1,
    priority: 1,
    action: {
      type: 'modifyHeaders',
      requestHeaders: [{
        header: rule.headerName,
        operation: 'set',
        value: rule.headerValue
      }]
    },
    condition: {
      urlFilter: rule.urlPattern,
      resourceTypes: ['main_frame', 'sub_frame', 'xmlhttprequest']
    }
  }));
  
  // ルールを更新
  await chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds: existingRuleIds,
    addRules: newRules
  });
}

// すべてのルールIDを取得
async function getAllRuleIds() {
  const rules = await chrome.declarativeNetRequest.getDynamicRules();
  return rules.map(rule => rule.id);
}

// 設定変更時にヘッダールールを更新
chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === 'sync' && changes.securityConfig) {
    updateHeaderRules();
  }
});