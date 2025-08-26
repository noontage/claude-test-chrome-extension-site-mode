let config = null;

// 設定を読み込み
async function loadConfig() {
  const result = await chrome.storage.sync.get(['securityConfig']);
  config = result.securityConfig;
}

// URLのセキュリティレベルを判定
function getSecurityLevel(url) {
  if (!config) return 'none';
  
  // 優先度順でチェック（危険 > 警告 > 情報 > 不明）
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
        console.warn(`Invalid regex pattern: ${domain}`);
      }
    }
  }
  
  return 'none';
}

// フォグボーダーを作成
function createFogBorder(level) {
  const levelConfig = config.levels[level];
  if (!levelConfig || !levelConfig.color) return;
  
  const fogBorder = document.createElement('div');
  fogBorder.id = 'security-fog-border';
  fogBorder.className = 'security-fog-border';
  
  // 色を動的に設定
  const color = levelConfig.color;
  fogBorder.style.boxShadow = `
    inset 0 0 50px 10px ${color},
    inset 0 0 100px 20px ${color.replace('0.8', '0.6').replace('0.6', '0.4').replace('0.5', '0.3')},
    inset 0 0 150px 40px ${color.replace('0.8', '0.4').replace('0.6', '0.2').replace('0.5', '0.15')},
    inset 0 0 200px 60px ${color.replace('0.8', '0.2').replace('0.6', '0.1').replace('0.5', '0.1')}
  `;
  
  document.body.appendChild(fogBorder);
  
  // アニメーション実行
  setTimeout(() => {
    startBlinkAnimation(fogBorder, levelConfig);
  }, 100);
}

// 点滅アニメーション実行
function startBlinkAnimation(element, levelConfig) {
  const duration = levelConfig.duration * 1000; // 秒をミリ秒に変換
  const count = levelConfig.count;
  let currentBlink = 0;
  
  function blink() {
    if (currentBlink >= count) {
      element.remove();
      return;
    }
    
    element.style.opacity = '1';
    
    setTimeout(() => {
      element.style.opacity = '0';
      currentBlink++;
      
      if (currentBlink < count) {
        setTimeout(blink, duration / 2);
      } else {
        setTimeout(() => element.remove(), duration / 2);
      }
    }, duration / 2);
  }
  
  blink();
}

// 既存のボーダーを削除
function removeFogBorder() {
  const existing = document.getElementById('security-fog-border');
  if (existing) {
    existing.remove();
  }
}

// メイン処理
async function checkAndAlert() {
  await loadConfig();
  
  // 1. 開いているURLのレベルを判定
  const currentUrl = window.location.href;
  const currentLevel = getSecurityLevel(currentUrl);
  
  // 2. 以前のレベルを取得
  let previousLevel = null;
  try {
    const result = await chrome.storage.local.get(['previousSecurityLevel']);
    previousLevel = result.previousSecurityLevel || null;
  } catch (e) {
    // Chrome storage が使えない場合は無視
  }
  
  // 3. 同じであればそこで終了
  console.log(currentUrl, previousLevel, currentLevel);
  if (currentLevel === previousLevel) {
    console.log('end');
    return;
  }
  
  // 4. レベルが前回と異なればアニメーションを実施
  removeFogBorder();
  
  if (currentLevel !== 'none') {
    createFogBorder(currentLevel);
  }
  
  // 5. 新しいレベルを保存
  try {
    await chrome.storage.local.set({ previousSecurityLevel: currentLevel });
  } catch (e) {
    // Chrome storage が使えない場合は無視
  }
}

// 初期化
checkAndAlert();

// SPA対応（履歴変更検知）
let lastUrl = location.href;
new MutationObserver(() => {
  const url = location.href;
  if (url !== lastUrl) {
    lastUrl = url;
    setTimeout(checkAndAlert, 100);
  }
}).observe(document, { subtree: true, childList: true });

// 設定変更時の再読み込み
chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === 'sync' && changes.securityConfig) {
    checkAndAlert();
  }
});

// テストアニメーション用のメッセージリスナー
chrome.runtime.onMessage.addListener(async (request, sender, sendResponse) => {
  if (request.action === 'testAnimation') {
    await loadConfig();
    removeFogBorder();
    
    // 現在のレベルを取得してアニメーション実行
    const currentUrl = window.location.href;
    const currentLevel = getSecurityLevel(currentUrl);
    
    if (currentLevel && currentLevel !== 'none') {
      createFogBorder(currentLevel);
    }
  }
});
