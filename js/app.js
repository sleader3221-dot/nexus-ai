/* ===================================================
   NexusAI - Main Application Controller
   Complete production-ready application logic
   =================================================== */

(function() {
  'use strict';

  const D = window.NexusData;
  const AI = window.NexusAI;
  const C = window.NexusCharts;

  let currentPage = 'dashboard';
  let allTransactions = [];

  // ========================================================
  // INITIALIZATION
  // ========================================================
  function init() {
    AI.runLoadingSequence(() => {
      document.getElementById('loading-screen').classList.add('hidden');
      document.getElementById('app').classList.remove('hidden');
      bootstrapApp();
    });
  }

  function bootstrapApp() {
    setupNavigation();
    setupTopBar();
    setupSidebar();
    setupThemeToggle();
    setupVoiceCommand();
    setupAlertsPanel();
    setupChatInterface();
    setupGlobalSearch();

    renderDashboard();
    AI.startKPIUpdater();
    startTickerAnimation();
    startFraudFeed();

    // Welcome toast
    setTimeout(() => AI.showToast('NexusAI initialized — All systems operational', 'success'), 800);
    setTimeout(() => AI.showToast('3 new fraud threats blocked in the last hour', 'warning', 4000), 2500);
  }

  // ========================================================
  // NAVIGATION
  // ========================================================
  function setupNavigation() {
    document.querySelectorAll('.nav-item').forEach(item => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        const page = item.dataset.page;
        if (page) navigateTo(page);
      });
    });

    // Card action buttons that navigate
    document.querySelectorAll('[data-page]').forEach(btn => {
      if (!btn.classList.contains('nav-item')) {
        btn.addEventListener('click', () => {
          const page = btn.dataset.page;
          if (page) navigateTo(page);
        });
      }
    });
  }

  function navigateTo(page) {
    if (currentPage === page) return;
    currentPage = page;

    // Update nav
    document.querySelectorAll('.nav-item').forEach(n => {
      n.classList.toggle('active', n.dataset.page === page);
    });

    // Hide all pages, show target
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    const target = document.getElementById('page-' + page);
    if (target) target.classList.add('active');

    // Update title
    const titles = {
      dashboard: { title: 'Command Center', breadcrumb: 'NexusAI / Dashboard' },
      portfolio: { title: 'Portfolio AI Optimizer', breadcrumb: 'NexusAI / Portfolio' },
      market: { title: 'Market Intelligence', breadcrumb: 'NexusAI / Market' },
      fraud: { title: 'AI Fraud Shield', breadcrumb: 'NexusAI / Fraud Detection' },
      sentiment: { title: 'Sentiment Radar', breadcrumb: 'NexusAI / Sentiment' },
      'ai-advisor': { title: 'NEXUS AI Advisor', breadcrumb: 'NexusAI / AI Advisor' },
      predictions: { title: 'Predictions Engine', breadcrumb: 'NexusAI / Predictions' },
      transactions: { title: 'Transaction Intelligence', breadcrumb: 'NexusAI / Transactions' },
      budget: { title: 'Smart Budget', breadcrumb: 'NexusAI / Budget' },
      compliance: { title: 'Compliance Intelligence', breadcrumb: 'NexusAI / Compliance' },
      esg: { title: 'ESG Intelligence', breadcrumb: 'NexusAI / ESG' },
      risk: { title: 'Risk Intelligence Matrix', breadcrumb: 'NexusAI / Risk' },
      reports: { title: 'AI Report Generator', breadcrumb: 'NexusAI / Reports' }
    };
    const info = titles[page] || { title: page, breadcrumb: 'NexusAI / ' + page };
    document.getElementById('page-title').textContent = info.title;
    document.getElementById('page-breadcrumb').textContent = info.breadcrumb;

    // Lazy render page content
    renderPage(page);

    // Close mobile sidebar
    document.getElementById('sidebar').classList.remove('mobile-open');
  }

  function renderPage(page) {
    const renders = {
      dashboard: renderDashboard,
      portfolio: renderPortfolio,
      market: renderMarket,
      fraud: renderFraud,
      sentiment: renderSentiment,
      'ai-advisor': renderAIAdvisor,
      predictions: renderPredictions,
      transactions: renderTransactions,
      budget: renderBudget,
      compliance: renderCompliance,
      esg: renderESG,
      risk: renderRisk,
      reports: renderReports
    };
    if (renders[page]) renders[page]();
  }

  // ========================================================
  // SIDEBAR
  // ========================================================
  function setupSidebar() {
    const toggle = document.getElementById('sidebar-toggle');
    const sidebar = document.getElementById('sidebar');
    if (toggle && sidebar) {
      toggle.addEventListener('click', () => {
        sidebar.classList.toggle('collapsed');
        const isCollapsed = sidebar.classList.contains('collapsed');
        document.querySelector('.logo-text').style.opacity = isCollapsed ? '0' : '1';
        document.querySelectorAll('.nav-group-label, .nav-badge, .sidebar-ai-status span, .health-score-widget').forEach(el => {
          el.style.opacity = isCollapsed ? '0' : '1';
        });
      });
    }

    const mobileBtn = document.getElementById('mobile-menu-btn');
    if (mobileBtn) {
      mobileBtn.addEventListener('click', () => {
        sidebar.classList.toggle('mobile-open');
      });
    }
  }

  // ========================================================
  // TOP BAR
  // ========================================================
  function setupTopBar() {
    // Time range buttons
    document.querySelectorAll('.time-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.time-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        C.initPortfolioChart(btn.dataset.range);
      });
    });
  }

  // ========================================================
  // TICKER
  // ========================================================
  function startTickerAnimation() {
    const container = document.getElementById('ticker-items');
    if (!container) return;

    function renderTicker() {
      const data = D.getTickerData();
      container.innerHTML = data.map(item => `
        <div class="ticker-item">
          <span class="t-sym">${item.sym}</span>
          <span class="t-val">$${item.price}</span>
          <span class="t-chg ${item.chg >= 0 ? 'up' : 'down'}">${item.chg >= 0 ? '▲' : '▼'} ${Math.abs(item.chg).toFixed(2)}%</span>
        </div>
      `).join('');
    }

    renderTicker();
    setInterval(renderTicker, 4000);
  }

  // ========================================================
  // THEME
  // ========================================================
  function setupThemeToggle() {
    const btn = document.getElementById('theme-toggle');
    if (!btn) return;
    btn.addEventListener('click', () => {
      document.body.classList.toggle('light-mode');
      const isLight = document.body.classList.contains('light-mode');
      document.getElementById('theme-icon').innerHTML = isLight
        ? '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>'
        : '<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>';
      AI.showToast(`Switched to ${isLight ? 'Light' : 'Dark'} mode`, 'info', 2000);
    });
  }

  // ========================================================
  // VOICE COMMAND
  // ========================================================
  function setupVoiceCommand() {
    const btn = document.getElementById('voice-btn');
    const overlay = document.getElementById('voice-overlay');
    const cancel = document.getElementById('voice-cancel');
    const chatVoice = document.getElementById('chat-voice-btn');

    function startVoice() {
      overlay.classList.add('active');
      if ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window) {
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        const recognition = new SR();
        recognition.lang = 'en-US';
        recognition.onresult = (e) => {
          const transcript = e.results[0][0].transcript;
          overlay.classList.remove('active');
          navigateTo('ai-advisor');
          setTimeout(() => {
            const input = document.getElementById('chat-input');
            if (input) {
              input.value = transcript;
              sendChatMessage(transcript);
            }
          }, 500);
        };
        recognition.onerror = () => overlay.classList.remove('active');
        recognition.onend = () => { if (overlay.classList.contains('active')) overlay.classList.remove('active'); };
        recognition.start();
      } else {
        setTimeout(() => {
          overlay.classList.remove('active');
          AI.showToast('Voice recognition requires Chrome or Edge browser', 'warning');
        }, 2000);
      }
    }

    if (btn) btn.addEventListener('click', startVoice);
    if (chatVoice) chatVoice.addEventListener('click', startVoice);
    if (cancel) cancel.addEventListener('click', () => overlay.classList.remove('active'));
  }

  // ========================================================
  // ALERTS PANEL
  // ========================================================
  function setupAlertsPanel() {
    const btn = document.getElementById('alerts-btn');
    const panel = document.getElementById('alerts-panel');
    const overlay = document.getElementById('panel-overlay');
    const closeBtn = document.getElementById('close-alerts-panel');

    function openPanel() {
      panel.classList.add('open');
      overlay.classList.add('active');
      renderAlertsPanel();
    }
    function closePanel() {
      panel.classList.remove('open');
      overlay.classList.remove('active');
    }

    if (btn) btn.addEventListener('click', openPanel);
    if (closeBtn) closeBtn.addEventListener('click', closePanel);
    if (overlay) overlay.addEventListener('click', closePanel);
  }

  function renderAlertsPanel() {
    const container = document.getElementById('alerts-panel-content');
    if (!container) return;
    const alerts = D.getAlerts();
    container.innerHTML = alerts.map(a => `
      <div class="alert-item" style="cursor:pointer">
        <div class="alert-dot ${a.level}"></div>
        <div class="alert-content">
          <div class="alert-title">${a.title}</div>
          <div class="alert-desc">${a.desc}</div>
          <div style="font-size:0.65rem;color:var(--t-muted);margin-top:0.3rem;">${a.time}</div>
        </div>
      </div>
    `).join('');
  }

  // ========================================================
  // GLOBAL SEARCH
  // ========================================================
  function setupGlobalSearch() {
    const search = document.getElementById('global-search');
    if (!search) return;
    search.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && search.value.trim()) {
        const query = search.value.trim();
        search.value = '';
        navigateTo('ai-advisor');
        setTimeout(() => sendChatMessage(query), 500);
      }
    });
    // Keyboard shortcut
    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        search.focus();
      }
    });
  }

  // ========================================================
  // DASHBOARD PAGE
  // ========================================================
  function renderDashboard() {
    C.initSparklines();
    C.initPortfolioChart('1m');
    C.initAllocationChart();
    C.initMarketHeatmap();
    C.initFraudChart();
    C.initSentimentGauge();
    renderAIInsights();
    renderRecentTransactions();
    renderAlertsWidget();
  }

  function renderAIInsights() {
    const container = document.getElementById('ai-insights-list');
    if (!container) return;
    const insights = D.getAIInsights();
    container.innerHTML = insights.map(ins => `
      <div class="ai-insight-item">
        <div class="insight-header">
          <span class="insight-type ${ins.type}">${ins.type.toUpperCase()}</span>
          <span class="insight-conf">Conf: ${ins.conf}</span>
        </div>
        <div class="insight-text">${ins.text}</div>
      </div>
    `).join('');
  }

  function renderRecentTransactions() {
    const container = document.getElementById('recent-transactions');
    if (!container) return;
    allTransactions = D.getTransactions(50);
    const recent = allTransactions.slice(0, 6);
    container.innerHTML = recent.map(tx => `
      <div class="tx-item">
        <div class="tx-icon" style="background:${tx.type === 'income' ? 'var(--c-teal-dim)' : tx.type === 'transfer' ? 'var(--c-purple-dim)' : 'var(--c-red-dim)'}">${tx.icon}</div>
        <div class="tx-info">
          <div class="tx-name">${tx.name}</div>
          <div class="tx-cat">${tx.date}</div>
        </div>
        <div class="tx-amount ${tx.type === 'income' ? 'income' : 'expense'}">${tx.amount}</div>
      </div>
    `).join('');
  }

  function renderAlertsWidget() {
    const container = document.getElementById('alerts-list');
    if (!container) return;
    const alerts = D.getAlerts().slice(0, 3);
    container.innerHTML = alerts.map(a => `
      <div class="alert-item">
        <div class="alert-dot ${a.level}"></div>
        <div class="alert-content">
          <div class="alert-title">${a.title}</div>
          <div class="alert-desc">${a.desc}</div>
        </div>
        <div class="alert-time">${a.time}</div>
      </div>
    `).join('');
  }

  // ========================================================
  // PORTFOLIO PAGE
  // ========================================================
  function renderPortfolio() {
    C.initEfficientFrontierChart();
    renderHoldingsTable();
    renderPortfolioMetrics();
    renderRecommendations();
    setupPortfolioOptimizer();
  }

  function renderHoldingsTable() {
    const tbody = document.getElementById('holdings-tbody');
    if (!tbody) return;
    const holdings = D.getHoldings();
    tbody.innerHTML = holdings.map(h => `
      <tr>
        <td>
          <div style="font-weight:700;color:var(--t-primary);font-family:var(--font-mono)">${h.sym}</div>
          <div style="font-size:0.68rem;color:var(--t-muted)">${D.ASSETS.find(a => a.sym === h.sym)?.name || ''}</div>
        </td>
        <td style="font-family:var(--font-mono)">${h.weight}</td>
        <td style="font-family:var(--font-mono)">${h.value}</td>
        <td class="${h.returnVal >= 0 ? 'positive' : 'negative'}" style="font-family:var(--font-mono);font-weight:700">${h.return}</td>
        <td><span class="ai-score-pill ${h.aiLevel}">${h.aiScore}</span></td>
      </tr>
    `).join('');
  }

  function renderPortfolioMetrics() {
    const container = document.getElementById('portfolio-metrics-row');
    if (!container) return;
    const metrics = D.getPortfolioMetrics();
    container.innerHTML = metrics.map(m => `
      <div class="metric-card">
        <div class="metric-label">${m.label}</div>
        <div class="metric-value">${m.value}</div>
        <div class="metric-sub">${m.sub}</div>
      </div>
    `).join('');
  }

  function renderRecommendations() {
    const container = document.getElementById('recommendations-grid');
    if (!container) return;
    const recs = D.getRecommendations();
    container.innerHTML = recs.map(r => `
      <div class="rec-card">
        <span class="rec-action-badge ${r.action}">${r.action.toUpperCase()}</span>
        <div class="rec-asset">${r.asset}</div>
        <div class="rec-reason">${r.reason}</div>
        <div class="rec-confidence">AI Confidence: ${r.conf}</div>
      </div>
    `).join('');
  }

  function setupPortfolioOptimizer() {
    const btn = document.getElementById('optimize-portfolio-btn');
    if (!btn) return;
    btn.addEventListener('click', () => {
      btn.disabled = true;
      btn.innerHTML = `<svg class="spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:16px;height:16px"><path d="M21 12a9 9 0 11-3-6.7"/></svg> Optimizing...`;

      // Add spin CSS
      if (!document.getElementById('spin-style')) {
        const style = document.createElement('style');
        style.id = 'spin-style';
        style.textContent = '@keyframes spin { to { transform: rotate(360deg); } } .spin { animation: spin 1s linear infinite; }';
        document.head.appendChild(style);
      }

      setTimeout(() => {
        btn.disabled = false;
        btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:16px;height:16px"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg> Run AI Optimization`;
        AI.showToast('Portfolio optimization complete — +1.2% projected Sharpe improvement', 'success');
        renderHoldingsTable();
        renderRecommendations();
        C.initEfficientFrontierChart();
      }, 2500);
    });
  }

  // ========================================================
  // MARKET INTELLIGENCE PAGE
  // ========================================================
  function renderMarket() {
    C.initCandlestickChart('NVDA');
    C.initVolumeChart('NVDA');
    C.initCorrelationMatrix();
    renderMarketMovers();
    renderAIPatterns();
    renderAssetSelector();
  }

  function renderAssetSelector() {
    const container = document.getElementById('asset-selector');
    if (!container) return;
    const assets = ['AAPL', 'MSFT', 'NVDA', 'GOOGL', 'BTC', 'ETH'];
    container.innerHTML = assets.map((sym, i) => `
      <button class="asset-btn ${i === 2 ? 'active' : ''}" data-sym="${sym}">${sym}</button>
    `).join('');
    container.querySelectorAll('.asset-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        container.querySelectorAll('.asset-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        C.initCandlestickChart(btn.dataset.sym);
        C.initVolumeChart(btn.dataset.sym);
      });
    });
  }

  function renderMarketMovers() {
    const container = document.getElementById('market-movers');
    if (!container) return;
    const movers = D.getMarketMovers();
    container.innerHTML = movers.map(m => `
      <div class="mover-item">
        <div>
          <div class="mover-sym">${m.sym}</div>
          <div class="mover-name">${m.name}</div>
        </div>
        <div>
          <div style="font-family:var(--font-mono);font-size:0.8rem;color:var(--t-primary);text-align:right">$${m.price.toFixed(2)}</div>
          <div class="mover-chg ${m.chg >= 0 ? 'up' : 'down'}">${m.chg >= 0 ? '▲' : '▼'} ${Math.abs(m.chg).toFixed(2)}%</div>
        </div>
      </div>
    `).join('');
  }

  function renderAIPatterns() {
    const container = document.getElementById('ai-patterns');
    if (!container) return;
    const patterns = D.getAIPatterns();
    container.innerHTML = patterns.map(p => `
      <div class="pattern-item">
        <div class="pattern-name">${p.name}</div>
        <div class="pattern-asset">on ${p.asset}</div>
        <div class="pattern-signal">
          <span style="width:8px;height:8px;border-radius:50%;background:${p.signal === 'buy' ? 'var(--c-teal)' : 'var(--c-red)'};display:inline-block"></span>
          <span style="font-size:0.7rem;color:${p.signal === 'buy' ? 'var(--c-teal)' : 'var(--c-red)'};font-weight:700;text-transform:uppercase">${p.signal}</span>
          <span style="font-size:0.65rem;color:var(--t-muted);margin-left:auto">Conf: ${p.conf}</span>
        </div>
        <div style="font-size:0.7rem;color:var(--t-muted);margin-top:0.25rem">${p.desc}</div>
      </div>
    `).join('');
  }

  // ========================================================
  // FRAUD SHIELD PAGE
  // ========================================================
  function renderFraud() {
    C.initFraudStreamChart();
    C.initFraudCategoriesChart();
  }

  function startFraudFeed() {
    const feed = document.getElementById('fraud-feed');
    if (!feed) return;

    function addFraudEvent() {
      const event = D.generateFraudEvent();
      const div = document.createElement('div');
      div.className = 'fraud-event';
      div.innerHTML = `
        <div class="fraud-event-dot ${event.status}"></div>
        <div class="fe-type">${event.status.toUpperCase()}</div>
        <div class="fe-desc">${event.desc}</div>
        <div class="fe-amount ${event.status}">${event.status === 'blocked' ? '$' + event.amount.toLocaleString() : '$' + event.amount.toLocaleString()}</div>
        <div class="fe-time">${event.time}</div>
      `;
      feed.insertBefore(div, feed.firstChild);
      if (feed.children.length > 20) feed.removeChild(feed.lastChild);
    }

    // Initial events
    for (let i = 0; i < 8; i++) setTimeout(() => addFraudEvent(), i * 100);
    setInterval(() => {
      addFraudEvent();
      if (Math.random() > 0.85) {
        AI.showToast('🛡️ Fraud blocked: $' + D.randInt(500, 50000).toLocaleString() + ' transaction flagged', 'warning', 3000);
      }
    }, 3500);
  }

  // ========================================================
  // SENTIMENT RADAR PAGE
  // ========================================================
  function renderSentiment() {
    C.initSentimentTimelineChart();
    C.initSentimentRadarChart();
    renderAssetSentimentMap();
    renderNewsFeed();
    renderWordCloud();
  }

  function renderAssetSentimentMap() {
    const container = document.getElementById('sentiment-asset-map');
    if (!container) return;
    const data = D.getAssetSentiment();
    container.innerHTML = data.map(item => {
      const isBull = item.score >= 60;
      return `
        <div class="smap-item" style="border-color:${isBull ? 'rgba(0,245,212,0.3)' : 'rgba(239,35,60,0.3)'};background:${isBull ? 'rgba(0,245,212,0.05)' : 'rgba(239,35,60,0.05)'}">
          <div class="smap-sym" style="color:${isBull ? 'var(--c-teal)' : 'var(--c-red)'}">${item.sym}</div>
          <div class="smap-score" style="color:var(--t-secondary)">Score: ${item.score}/100</div>
          <div style="font-size:0.68rem;color:${item.trend >= 0 ? 'var(--c-teal)' : 'var(--c-red)'};margin-top:0.2rem">${item.trend >= 0 ? '▲' : '▼'} ${Math.abs(item.trend).toFixed(1)}%</div>
        </div>
      `;
    }).join('');
  }

  function renderNewsFeed() {
    const container = document.getElementById('ai-news-feed');
    if (!container) return;
    const news = D.getNewsItems();
    container.innerHTML = news.map(n => `
      <div class="news-item">
        <div class="news-title">${n.title}</div>
        <div class="news-meta">
          <span class="news-source">${n.source}</span>
          <span class="news-sentiment ${n.sentiment}">${n.sentiment.toUpperCase()}</span>
        </div>
      </div>
    `).join('');
  }

  function renderWordCloud() {
    const container = document.getElementById('word-cloud');
    if (!container) return;
    const words = D.getWordCloudData();
    const colors = ['#00f5d4', '#7b5ea7', '#f72585', '#ff9f1c', '#4895ef', '#06d6a0'];
    container.innerHTML = words.map(w => {
      const size = 0.65 + (w.weight / 10) * 0.7;
      const color = D.sample(colors);
      return `
        <span class="word-cloud-tag" style="font-size:${size}rem;background:${color}22;color:${color};border:1px solid ${color}44;">${w.word}</span>
      `;
    }).join('');
  }

  // ========================================================
  // AI ADVISOR CHAT
  // ========================================================
  function renderAIAdvisor() {
    setupSuggestedQueries();
  }

  function setupChatInterface() {
    const sendBtn = document.getElementById('send-btn');
    const input = document.getElementById('chat-input');

    if (sendBtn) sendBtn.addEventListener('click', () => {
      const msg = input.value.trim();
      if (msg) { sendChatMessage(msg); input.value = ''; input.style.height = 'auto'; }
    });

    if (input) {
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          const msg = input.value.trim();
          if (msg) { sendChatMessage(msg); input.value = ''; input.style.height = 'auto'; }
        }
      });
      input.addEventListener('input', () => {
        input.style.height = 'auto';
        input.style.height = Math.min(input.scrollHeight, 120) + 'px';
      });
    }
  }

  function setupSuggestedQueries() {
    document.querySelectorAll('.sq-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const query = btn.dataset.query;
        if (query) sendChatMessage(query);
      });
    });
  }

  function sendChatMessage(text) {
    const container = document.getElementById('chat-messages');
    if (!container) return;

    // Remove welcome if present
    const welcome = container.querySelector('.chat-welcome');
    if (welcome) welcome.remove();

    // User message
    const userDiv = document.createElement('div');
    userDiv.className = 'chat-message user';
    userDiv.innerHTML = `
      <div class="msg-avatar user-avatar-sm">U</div>
      <div>
        <div class="msg-bubble">${escapeHtml(text)}</div>
        <div class="msg-time">${new Date().toLocaleTimeString('en-US', {hour:'2-digit',minute:'2-digit'})}</div>
      </div>
    `;
    container.appendChild(userDiv);
    container.scrollTop = container.scrollHeight;

    // AI thinking
    const thinking = AI.showAIThinking('chat-messages');

    // AI response after delay
    const thinkTime = D.randInt(1200, 2800);
    setTimeout(() => {
      if (thinking) thinking.remove();

      const response = AI.processNLQuery(text);
      const aiDiv = document.createElement('div');
      aiDiv.className = 'chat-message ai';
      aiDiv.innerHTML = `
        <div class="msg-avatar ai-avatar">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:14px;height:14px"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
        </div>
        <div>
          <div class="msg-bubble">${AI.renderMarkdown(response)}</div>
          <div class="msg-time">NEXUS AI · ${new Date().toLocaleTimeString('en-US', {hour:'2-digit',minute:'2-digit'})}</div>
        </div>
      `;
      // Add AI table styles if needed
      if (!document.getElementById('ai-table-style')) {
        const style = document.createElement('style');
        style.id = 'ai-table-style';
        style.textContent = `
          .ai-table { border-collapse: collapse; width: 100%; margin: 0.5rem 0; font-size: 0.75rem; }
          .ai-table td { padding: 0.4rem 0.6rem; border: 1px solid var(--c-border); color: var(--t-secondary); }
          .ai-table tr:first-child td { font-weight: 700; color: var(--t-primary); background: var(--c-bg-glass-light); }
          .msg-bubble h3, .msg-bubble h4 { color: var(--t-primary); margin: 0.5rem 0 0.25rem; font-size: 0.85rem; }
          .msg-bubble ul { padding-left: 1rem; margin: 0.3rem 0; }
          .msg-bubble li { color: var(--t-secondary); margin-bottom: 0.2rem; }
          .msg-bubble strong { color: var(--c-teal); }
        `;
        document.head.appendChild(style);
      }
      container.appendChild(aiDiv);
      container.scrollTop = container.scrollHeight;
    }, thinkTime);
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  // ========================================================
  // PREDICTIONS ENGINE PAGE
  // ========================================================
  function renderPredictions() {
    C.initPredictionChart('7d');
    renderScenarios();
    renderPredictionModels();
    setupPredictionControls();
  }

  function renderScenarios() {
    const container = document.getElementById('scenarios-list');
    if (!container) return;
    const scenarios = D.getScenarios();
    container.innerHTML = scenarios.map(s => `
      <div class="scenario-item" style="border-color:${s.color}33;background:${s.color}08">
        <div class="scenario-name" style="color:var(--t-primary)">${s.name}</div>
        <div class="scenario-prob">Probability: ${s.prob}</div>
        <div class="scenario-return" style="color:${parseFloat(s.return) >= 0 ? 'var(--c-teal)' : 'var(--c-red)'}">${s.return}</div>
        <div style="font-size:0.68rem;color:var(--t-muted);margin-top:0.25rem">${s.desc}</div>
      </div>
    `).join('');
  }

  function renderPredictionModels() {
    const container = document.getElementById('predictions-models-row');
    if (!container) return;
    const models = D.getPredictionModels();
    container.innerHTML = models.map(m => `
      <div class="model-card">
        <div class="model-name">${m.name}</div>
        <div class="model-accuracy">
          <span style="color:var(--t-secondary);font-size:0.75rem">Accuracy</span>
          <span class="model-acc-val">${m.accuracy}%</span>
        </div>
        <div class="model-acc-bar"><div class="model-acc-fill" style="width:${m.accuracy}%"></div></div>
        <div style="font-size:0.72rem;color:var(--t-muted);margin-top:0.5rem">${m.desc}</div>
        <div style="font-size:0.65rem;color:var(--t-muted);margin-top:0.3rem;font-family:var(--font-mono)">Last trained: ${m.trainDate}</div>
      </div>
    `).join('');
  }

  function setupPredictionControls() {
    const container = document.getElementById('prediction-horizon');
    if (!container) return;
    const horizons = ['1d', '7d', '30d', '90d'];
    container.innerHTML = horizons.map((h, i) => `
      <button class="pred-btn ${i === 1 ? 'active' : ''}" data-horizon="${h}">${h.toUpperCase()}</button>
    `).join('');
    container.querySelectorAll('.pred-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        container.querySelectorAll('.pred-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        C.initPredictionChart(btn.dataset.horizon);
      });
    });

    const runBtn = document.getElementById('run-predictions-btn');
    if (runBtn) {
      runBtn.addEventListener('click', () => {
        runBtn.disabled = true;
        const orig = runBtn.innerHTML;
        runBtn.innerHTML = `<svg class="spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:16px;height:16px"><path d="M21 12a9 9 0 11-3-6.7"/></svg> Running Models...`;
        setTimeout(() => {
          runBtn.disabled = false;
          runBtn.innerHTML = orig;
          C.initPredictionChart(document.querySelector('.pred-btn.active')?.dataset.horizon || '7d');
          renderScenarios();
          AI.showToast('Predictions updated — Models agree: 87% confidence on bull case', 'success');
        }, 2200);
      });
    }
  }

  // ========================================================
  // TRANSACTIONS PAGE
  // ========================================================
  function renderTransactions() {
    C.initSpendingChart();
    C.initCashflowChart();
    allTransactions = D.getTransactions(50);
    renderTransactionsTable(allTransactions);
    setupTransactionFilters();
  }

  function renderTransactionsTable(txs) {
    const tbody = document.getElementById('transactions-tbody');
    if (!tbody) return;
    const riskColors = { low: 'var(--c-teal)', medium: 'var(--c-orange)', high: 'var(--c-red)' };
    tbody.innerHTML = txs.map(tx => `
      <tr>
        <td style="font-family:var(--font-mono);font-size:0.75rem">${tx.date}</td>
        <td>
          <div style="display:flex;align-items:center;gap:0.5rem">
            <span style="font-size:1.1rem">${tx.icon}</span>
            <div>
              <div style="font-weight:600;color:var(--t-primary)">${tx.name}</div>
              <div style="font-size:0.65rem;color:var(--t-muted)">${tx.id}</div>
            </div>
          </div>
        </td>
        <td>
          <span style="font-size:0.72rem;padding:2px 8px;border-radius:99px;background:var(--c-bg-glass-light);border:1px solid var(--c-border)">${tx.category}</span>
        </td>
        <td class="${tx.type === 'income' ? 'positive' : tx.type === 'expense' ? 'negative' : ''}" style="font-family:var(--font-mono);font-weight:700">${tx.amount}</td>
        <td>
          <span style="font-size:0.7rem;padding:2px 8px;border-radius:99px;background:${tx.status === 'completed' ? 'var(--c-teal-dim)' : 'var(--c-orange-dim)'};color:${tx.status === 'completed' ? 'var(--c-teal)' : 'var(--c-orange)'}">${tx.status}</span>
        </td>
        <td>
          <span style="display:flex;align-items:center;gap:0.3rem;font-size:0.7rem;color:${riskColors[tx.aiRisk]}">
            <span style="width:6px;height:6px;border-radius:50%;background:${riskColors[tx.aiRisk]};display:inline-block"></span>
            ${tx.aiRisk.toUpperCase()} (${tx.riskScore})
          </span>
        </td>
      </tr>
    `).join('');
  }

  function setupTransactionFilters() {
    const search = document.getElementById('tx-search');
    const catFilter = document.getElementById('tx-category-filter');
    const exportBtn = document.getElementById('export-tx-btn');

    function filterTxs() {
      let filtered = [...allTransactions];
      if (search && search.value) {
        const q = search.value.toLowerCase();
        filtered = filtered.filter(tx => tx.name.toLowerCase().includes(q) || tx.id.toLowerCase().includes(q));
      }
      if (catFilter && catFilter.value) {
        filtered = filtered.filter(tx => tx.type === catFilter.value || tx.category === catFilter.value);
      }
      renderTransactionsTable(filtered);
    }

    if (search) search.addEventListener('input', filterTxs);
    if (catFilter) catFilter.addEventListener('change', filterTxs);
    if (exportBtn) exportBtn.addEventListener('click', () => {
      const csv = 'Date,Description,Category,Amount,Status,AI Risk\n' +
        allTransactions.map(tx => `${tx.date},"${tx.name}",${tx.category},${tx.amount},${tx.status},${tx.aiRisk}`).join('\n');
      const blob = new Blob([csv], {type:'text/csv'});
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'nexusai_transactions.csv';
      a.click();
      URL.revokeObjectURL(url);
      AI.showToast('Transactions exported as CSV', 'success', 2000);
    });
  }

  // ========================================================
  // BUDGET PAGE
  // ========================================================
  function renderBudget() {
    renderBudgetOverview();
    C.initBudgetChart();
    C.initSavingsChart();
    renderBudgetRecommendations();
  }

  function renderBudgetOverview() {
    const container = document.getElementById('budget-overview');
    if (!container) return;
    const budget = D.getBudgetData();
    container.innerHTML = budget.map(b => {
      const pct = Math.round((b.actual / b.budgeted) * 100);
      const over = b.actual > b.budgeted;
      return `
        <div class="budget-card">
          <div style="display:flex;align-items:center;gap:0.5rem;margin-bottom:0.4rem">
            <span style="font-size:1.3rem">${b.icon}</span>
            <div>
              <div class="budget-category">${b.category}</div>
              <div style="font-size:0.9rem;font-weight:700;color:var(--t-primary)">$${b.actual.toLocaleString()}</div>
            </div>
          </div>
          <div style="font-size:0.68rem;color:var(--t-muted)">Budget: $${b.budgeted.toLocaleString()}</div>
          <div class="budget-bar-row">
            <div class="budget-bar-outer">
              <div class="budget-bar-inner" style="width:${Math.min(pct, 100)}%;background:${over ? 'var(--c-red)' : b.color}"></div>
            </div>
            <span class="budget-pct" style="color:${over ? 'var(--c-red)' : 'var(--c-teal)'}">${pct}%</span>
          </div>
        </div>
      `;
    }).join('');
  }

  function renderBudgetRecommendations() {
    const container = document.getElementById('budget-recommendations');
    if (!container) return;
    const recs = D.getBudgetRecommendations();
    const typeColors = { warning: 'var(--c-orange)', opportunity: 'var(--c-teal)', info: 'var(--c-blue)' };
    const typeIcons = { warning: '⚠️', opportunity: '💡', info: 'ℹ️' };
    container.innerHTML = `
      <div class="card-header"><h2 class="card-title"><div class="ai-spark-icon"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg></div>AI Budget Recommendations</h2></div>
      <div style="display:flex;flex-direction:column;gap:0.75rem;margin-top:0.5rem">
        ${recs.map(r => `
          <div style="padding:1rem;border-radius:10px;border:1px solid ${typeColors[r.type]}44;background:${typeColors[r.type]}08">
            <div style="display:flex;align-items:center;gap:0.5rem;margin-bottom:0.4rem">
              <span>${typeIcons[r.type]}</span>
              <span style="font-weight:700;font-size:0.85rem;color:var(--t-primary)">${r.title}</span>
            </div>
            <div style="font-size:0.78rem;color:var(--t-secondary);line-height:1.5">${r.desc}</div>
          </div>
        `).join('')}
      </div>
    `;
  }

  // ========================================================
  // COMPLIANCE PAGE
  // ========================================================
  function renderCompliance() {
    renderComplianceGrid();
    C.initComplianceCharts();
    renderComplianceIssues();
  }

  function renderComplianceGrid() {
    const container = document.getElementById('compliance-grid');
    if (!container) return;
    const data = D.getComplianceData();
    container.innerHTML = data.map(c => `
      <div class="compliance-card" style="border-color:${c.color}33">
        <div style="display:flex;align-items:center;justify-content:space-between">
          <div class="compliance-framework">${c.framework} — ${c.name}</div>
          <span style="font-size:0.65rem;padding:2px 8px;border-radius:99px;background:${c.status === 'compliant' ? 'var(--c-teal-dim)' : 'var(--c-orange-dim)'};color:${c.status === 'compliant' ? 'var(--c-teal)' : 'var(--c-orange)'}">
            ${c.status.toUpperCase()}
          </span>
        </div>
        <div class="compliance-score" style="color:${c.color}">${c.score}%</div>
        <div class="compliance-status-bar">
          <div class="compliance-status-fill" style="width:${c.score}%;background:${c.color}"></div>
        </div>
        <div class="compliance-details">${c.details}</div>
      </div>
    `).join('');
  }

  function renderComplianceIssues() {
    const container = document.getElementById('compliance-issues');
    if (!container) return;
    const issues = D.getComplianceIssues();
    container.innerHTML = issues.map(issue => `
      <div class="issue-item">
        <span class="issue-severity ${issue.severity}">${issue.severity.toUpperCase()}</span>
        <div class="issue-content">
          <div class="issue-title">${issue.title}</div>
          <div class="issue-desc">${issue.desc}</div>
        </div>
        <button class="issue-action" onclick="window.NexusAI.showToast('Action initiated for: ${issue.title}', 'info', 2500)">${issue.action}</button>
      </div>
    `).join('');
  }

  // ========================================================
  // ESG PAGE
  // ========================================================
  function renderESG() {
    renderESGOverview();
    C.initESGCharts();
    renderESGHoldings();
  }

  function renderESGOverview() {
    const container = document.getElementById('esg-overview');
    if (!container) return;
    const esg = D.getESGData();
    const items = [
      { ...esg.overall },
      { ...esg.environmental },
      { ...esg.social },
      { ...esg.governance }
    ];
    container.innerHTML = items.map(item => `
      <div class="esg-card" style="border-color:${item.color}33">
        <div class="esg-label">${item.label}</div>
        <div class="esg-score" style="color:${item.color}">${item.score}</div>
        <div class="esg-grade">${item.grade}</div>
        <div style="margin-top:0.5rem;height:4px;background:var(--c-border);border-radius:99px;overflow:hidden">
          <div style="height:100%;width:${item.score}%;background:${item.color};border-radius:99px;transition:width 1s ease"></div>
        </div>
      </div>
    `).join('');
  }

  function renderESGHoldings() {
    const container = document.getElementById('esg-holdings');
    if (!container) return;
    const esg = D.getESGData();
    container.innerHTML = `
      <div class="card-header"><h2 class="card-title">ESG Scores by Holding</h2></div>
      <div style="overflow-x:auto;margin-top:0.75rem">
        <table class="holdings-table">
          <thead>
            <tr>
              <th>Asset</th>
              <th>ESG Total</th>
              <th>Environmental</th>
              <th>Social</th>
              <th>Governance</th>
              <th>Rating</th>
            </tr>
          </thead>
          <tbody>
            ${esg.holdings.map(h => `
              <tr>
                <td>
                  <div style="font-weight:700;color:var(--t-primary);font-family:var(--font-mono)">${h.sym}</div>
                  <div style="font-size:0.68rem;color:var(--t-muted)">${h.name}</div>
                </td>
                <td>
                  <div style="display:flex;align-items:center;gap:0.5rem">
                    <div style="height:4px;width:60px;background:var(--c-border);border-radius:99px;overflow:hidden">
                      <div style="height:100%;width:${h.esg}%;background:${h.esg >= 80 ? 'var(--c-teal)' : h.esg >= 60 ? 'var(--c-orange)' : 'var(--c-red)'};border-radius:99px"></div>
                    </div>
                    <span style="font-family:var(--font-mono);font-size:0.78rem;color:var(--t-primary)">${h.esg}</span>
                  </div>
                </td>
                <td style="font-family:var(--font-mono)">${h.env}</td>
                <td style="font-family:var(--font-mono)">${h.soc}</td>
                <td style="font-family:var(--font-mono)">${h.gov}</td>
                <td><span class="ai-score-pill ${h.esg >= 80 ? 'high' : h.esg >= 60 ? 'medium' : 'low'}">${h.rating}</span></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  // ========================================================
  // RISK PAGE
  // ========================================================
  function renderRisk() {
    renderRiskOverview();
    C.initMonteCarlo();
    renderRiskHeatmap();
    renderStressTests();
  }

  function renderRiskOverview() {
    const container = document.getElementById('risk-overview');
    if (!container) return;
    const risk = D.getRiskData();
    container.innerHTML = risk.metrics.map(m => `
      <div class="metric-card" style="border-color:${m.color}33">
        <div class="metric-label">${m.label}</div>
        <div class="metric-value" style="color:${m.color}">${m.value}</div>
        <div class="metric-sub">${m.sub}</div>
      </div>
    `).join('');
  }

  function renderRiskHeatmap() {
    const container = document.getElementById('risk-heatmap');
    if (!container) return;
    const risk = D.getRiskData();
    const levelColors = {
      Critical: '#ef233c', High: '#ff9f1c', Medium: '#ffd60a', Low: '#00f5d4'
    };
    const levelBg = {
      Critical: 'rgba(239,35,60,0.2)', High: 'rgba(255,159,28,0.2)', Medium: 'rgba(255,214,10,0.2)', Low: 'rgba(0,245,212,0.1)'
    };
    container.innerHTML = risk.heatmapData.map(item => `
      <div class="rh-cell" style="background:${levelBg[item.level]};color:${levelColors[item.level]}" title="${item.risk}: ${item.level}">
        <span style="font-size:0.6rem;font-weight:700">${item.risk.split(' ')[0]}</span>
        <span style="font-size:0.55rem;opacity:0.8">${item.level}</span>
      </div>
    `).join('');
  }

  function renderStressTests() {
    const container = document.getElementById('stress-test-panel');
    if (!container) return;
    const risk = D.getRiskData();
    container.innerHTML = `
      <div class="card-header" style="margin-bottom:1rem">
        <h2 class="card-title">Stress Test Scenarios</h2>
        <div style="font-size:0.75rem;color:var(--t-muted)">Historical crisis simulations on current portfolio</div>
      </div>
      <div style="overflow-x:auto">
        <table class="data-table">
          <thead>
            <tr>
              <th>Scenario</th>
              <th>Portfolio Impact</th>
              <th>Probability</th>
              <th>Recovery Time</th>
              <th>Risk Level</th>
            </tr>
          </thead>
          <tbody>
            ${risk.stressTests.map(s => {
              const impact = parseFloat(s.portfolioImpact);
              const severity = impact < -25 ? 'high' : impact < -15 ? 'medium' : 'low';
              return `
                <tr>
                  <td style="font-weight:600;color:var(--t-primary)">${s.scenario}</td>
                  <td class="negative" style="font-family:var(--font-mono);font-weight:700">${s.portfolioImpact}</td>
                  <td style="font-family:var(--font-mono)">${s.probability}</td>
                  <td style="color:var(--t-secondary)">${s.recoveryTime}</td>
                  <td><span class="ai-score-pill ${severity}">${severity.toUpperCase()}</span></td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  // ========================================================
  // REPORTS PAGE
  // ========================================================
  function renderReports() {
    const container = document.getElementById('reports-grid');
    if (!container) return;
    const reports = D.getReportTypes();
    container.innerHTML = reports.map(r => `
      <div class="report-card" onclick="generateReport('${r.title}')">
        <div class="report-icon" style="background:${r.bgColor}">
          <span style="font-size:1.8rem">${r.icon}</span>
        </div>
        <div class="report-title">${r.title}</div>
        <div class="report-desc">${r.desc}</div>
        <div class="report-meta">
          <span class="report-pages">${r.pages} · PDF/XLSX</span>
          <button class="generate-btn" onclick="event.stopPropagation();generateReport('${r.title}')">Generate</button>
        </div>
      </div>
    `).join('');
  }

  window.generateReport = function(title) {
    AI.showToast(`Generating: ${title}...`, 'info', 2000);
    setTimeout(() => {
      AI.showToast(`${title} ready for download`, 'success', 4000);
    }, 2200);
  };

  // ========================================================
  // PORTFOLIO CHART EXPORT
  // ========================================================
  document.addEventListener('click', (e) => {
    if (e.target.closest('#export-portfolio-chart')) {
      const canvas = document.getElementById('portfolio-chart');
      if (canvas) {
        const link = document.createElement('a');
        link.download = 'nexusai_portfolio_chart.png';
        link.href = canvas.toDataURL();
        link.click();
        AI.showToast('Chart exported as PNG', 'success', 2000);
      }
    }
  });

  // ========================================================
  // START
  // ========================================================
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
