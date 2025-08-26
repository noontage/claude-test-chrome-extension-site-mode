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
      // アニメーション終了後にレベルインジケーターを表示
      showLevelIndicator(levelConfig);
      return;
    }
    
    element.style.opacity = '1';
    
    setTimeout(() => {
      element.style.opacity = '0';
      currentBlink++;
      
      if (currentBlink < count) {
        setTimeout(blink, duration / 2);
      } else {
        setTimeout(() => {
          element.remove();
          // アニメーション終了後にレベルインジケーターを表示
          showLevelIndicator(levelConfig);
        }, duration / 2);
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

// レベルインジケーターを表示
function showLevelIndicator(levelConfig) {
  // 既存のインジケーターを削除
  removeLevelIndicator();
  
  // まず光の集中アニメーションを作成
  createLightGatheringAnimation(levelConfig);
}

// パーティクルエフェクトを作成
function createLightGatheringAnimation(levelConfig) {
  const particleContainer = document.createElement('div');
  particleContainer.id = 'light-gathering-effect';
  particleContainer.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    pointer-events: none;
    z-index: 10000;
  `;
  
  // CSSアニメーションを追加
  if (!document.getElementById('particle-animation-styles')) {
    const styleSheet = document.createElement('style');
    styleSheet.id = 'particle-animation-styles';
    styleSheet.textContent = `
      @keyframes particleGather {
        0% {
          opacity: 1;
          transform: scale(1);
        }
        100% {
          opacity: 0;
          transform: scale(0);
        }
      }
      
      @keyframes indicatorAppear {
        0% {
          opacity: 0;
          transform: scale(0.5);
        }
        100% {
          opacity: 1;
          transform: scale(1);
        }
      }
    `;
    document.head.appendChild(styleSheet);
  }
  
  document.body.appendChild(particleContainer);
  
  // パーティクルを生成
  createParticles(particleContainer, levelConfig);
  
  // アニメーション終了後にインジケーターを表示
  setTimeout(() => {
    particleContainer.remove();
    showActualIndicator(levelConfig);
  }, 700); // 0.35秒 + 少し余裕
}

// パーティクルを生成
function createParticles(container, levelConfig) {
  const particleCount = 20;
  const targetX = window.innerWidth - 40; // 右下の位置
  const targetY = window.innerHeight - 40;
  
  for (let i = 0; i < particleCount; i++) {
    const particle = document.createElement('div');
    
    // ボタン付近にランダムな開始位置を設定
    const buttonArea = 200; // ボタン周辺200px範囲
    const startX = targetX - buttonArea/2 + Math.random() * buttonArea;
    const startY = targetY - buttonArea/2 + Math.random() * buttonArea;
    
    // パーティクルのスタイル（半透明に）
    particle.style.cssText = `
      position: absolute;
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: ${levelConfig.color};
      box-shadow: 0 0 10px ${levelConfig.color};
      left: ${startX}px;
      top: ${startY}px;
      pointer-events: none;
      opacity: 0.6;
    `;
    
    container.appendChild(particle);
    
    // パーティクルのアニメーション
    animateParticle(particle, startX, startY, targetX, targetY, i * 17.5); // 0.35秒 / 20個
  }
}

// 個別のパーティクルをアニメーション
function animateParticle(particle, startX, startY, targetX, targetY, delay) {
  setTimeout(() => {
    const duration = 350; // 0.35秒に変更
    const startTime = Date.now();
    
    function animate() {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // イージング関数（ease-in-out）
      const easeProgress = progress < 0.5 
        ? 2 * progress * progress 
        : 1 - Math.pow(-2 * progress + 2, 2) / 2;
      
      // 位置を計算
      const currentX = startX + (targetX - startX) * easeProgress;
      const currentY = startY + (targetY - startY) * easeProgress;
      
      // スケールとオパシティを計算（後半で小さくなって消える）
      const scale = progress > 0.8 ? (1 - progress) * 5 : 1;
      const baseOpacity = 0.6; // 半透明をベースに
      const opacity = progress > 0.8 ? baseOpacity * (1 - progress) * 5 : baseOpacity;
      
      particle.style.left = currentX + 'px';
      particle.style.top = currentY + 'px';
      particle.style.transform = `scale(${scale})`;
      particle.style.opacity = opacity;
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    }
    
    animate();
  }, delay);
}

// 実際のインジケーターを表示
function showActualIndicator(levelConfig, skipAnimation = false) {
  console.log("HEY - showing indicator for:", levelConfig.name, "skipAnimation:", skipAnimation);
  const indicator = document.createElement('div');
  indicator.id = 'security-level-indicator';
  indicator.className = 'security-level-indicator';
  indicator.textContent = levelConfig.name;
  
  // スタイルを設定
  const animationStyle = skipAnimation ? 
    'opacity: 1; transform: scale(1);' : 
    'opacity: 0; transform: scale(0.5); animation: indicatorAppear 0.5s ease-out forwards;';
    
  indicator.style.cssText = `
    position: fixed;
    bottom: 20px;
    right: 20px;
    background: ${levelConfig.color};
    color: white;
    padding: 8px 16px;
    border-radius: 20px;
    font-size: 14px;
    font-weight: bold;
    z-index: 10000;
    cursor: pointer;
    box-shadow: 0 2px 8px rgba(0,0,0,0.3);
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255,255,255,0.2);
    ${animationStyle}
  `;
  
  // クリックで削除
  indicator.addEventListener('click', () => {
    indicator.remove();
  });
  
  document.body.appendChild(indicator);
  console.log("Indicator added to DOM");
}

// レベルインジケーターを削除
function removeLevelIndicator() {
  const existing = document.getElementById('security-level-indicator');
  if (existing) {
    existing.remove();
  }
  
  // 光のエフェクトも削除
  const lightEffect = document.getElementById('light-gathering-effect');
  if (lightEffect) {
    lightEffect.remove();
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
  
  // 3. 同じであればボタンのみ表示（2回目以降）
  if (currentLevel === previousLevel) {
    console.log('same level detected:', currentLevel);
    if (currentLevel !== 'none' && config && config.levels[currentLevel]) {
      removeLevelIndicator();
      console.log('showing indicator for same level:', config.levels[currentLevel].name);
      showActualIndicator(config.levels[currentLevel], true); // アニメーションスキップ
    }
    return;
  }
  
  // 4. レベルが前回と異なればアニメーションを実施
  removeFogBorder();
  removeLevelIndicator();
  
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
    removeLevelIndicator();
    
    // 現在のレベルを取得してアニメーション実行
    const currentUrl = window.location.href;
    const currentLevel = getSecurityLevel(currentUrl);
    
    if (currentLevel && currentLevel !== 'none') {
      createFogBorder(currentLevel);
    }
  }
});
