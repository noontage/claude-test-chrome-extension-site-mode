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
  }
};

// 初期化時にデフォルト設定を保存
chrome.runtime.onInstalled.addListener(async () => {
  const result = await chrome.storage.sync.get(['securityConfig']);
  if (!result.securityConfig) {
    await chrome.storage.sync.set({ securityConfig: DEFAULT_CONFIG });
  }
});