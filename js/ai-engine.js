/* ===================================================
   NexusAI - AI Engine
   Simulated AI processing, scoring, and intelligence
   =================================================== */

window.NexusAI = (function() {
  'use strict';

  const D = window.NexusData;

  // ---- MARKDOWN RENDERER (simple) ----
  function renderMarkdown(text) {
    return text
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/^### (.+)$/gm, '<h4>$1</h4>')
      .replace(/^## (.+)$/gm, '<h3>$1</h3>')
      .replace(/^# (.+)$/gm, '<h2>$1</h2>')
      .replace(/^• (.+)$/gm, '<li>$1</li>')
      .replace(/^- (.+)$/gm, '<li>$1</li>')
      .replace(/(<li>.*<\/li>\n?)+/g, match => `<ul>${match}</ul>`)
      .replace(/\|(.+)\|/g, (match) => {
        const cells = match.split('|').filter(c => c.trim());
        if (cells.every(c => c.trim().match(/^[-: ]+$/))) return '';
        const isHeader = false;
        return '<tr>' + cells.map(c => `<td>${c.trim()}</td>`).join('') + '</tr>';
      })
      .replace(/((<tr>.*<\/tr>\n?)+)/g, match => `<table class="ai-table">${match}</table>`)
      .replace(/\n\n/g, '<br><br>')
      .replace(/\n/g, '<br>');
  }

  // ---- PARTICLE SYSTEM ----
  function initParticles(containerId, count=40) {
    const container = document.getElementById(containerId);
    if (!container) return;
    for (let i = 0; i < count; i++) {
      const p = document.createElement('div');
      p.style.cssText = `
        position: absolute;
        width: ${D.rand(2, 5)}px;
        height: ${D.rand(2, 5)}px;
        border-radius: 50%;
        background: ${D.sample(['#00f5d4', '#7b5ea7', '#f72585'])};
        left: ${D.rand(0, 100)}%;
        top: ${D.rand(0, 100)}%;
        opacity: ${D.rand(0.1, 0.6)};
        animation: particleFloat ${D.rand(4, 8)}s ease-in-out ${D.rand(0, 4)}s infinite alternate;
      `;
      container.appendChild(p);
    }
    // Add CSS for particle animation
    if (!document.getElementById('particle-style')) {
      const style = document.createElement('style');
      style.id = 'particle-style';
      style.textContent = `
        @keyframes particleFloat {
          from { transform: translateY(0) scale(1); opacity: 0.3; }
          to { transform: translateY(-${D.rand(20, 60)}px) scale(1.5); opacity: 0.7; }
        }
      `;
      document.head.appendChild(style);
    }
  }

  // ---- LOADING SEQUENCE ----
  function runLoadingSequence(onComplete) {
    const bar = document.getElementById('loading-bar');
    const status = document.getElementById('loading-status');
    const steps = [
      { pct: 15, msg: 'Initializing AI Neural Network...' },
      { pct: 30, msg: 'Loading Market Data Feeds...' },
      { pct: 45, msg: 'Calibrating Fraud Detection Models...' },
      { pct: 60, msg: 'Processing Portfolio Analytics...' },
      { pct: 75, msg: 'Connecting Real-Time Data Streams...' },
      { pct: 88, msg: 'Running Compliance Checks...' },
      { pct: 95, msg: 'Optimizing AI Parameters...' },
      { pct: 100, msg: 'NexusAI Ready.' }
    ];

    initParticles('loading-particles');

    let i = 0;
    function nextStep() {
      if (i >= steps.length) {
        setTimeout(onComplete, 400);
        return;
      }
      const step = steps[i++];
      if (bar) bar.style.width = step.pct + '%';
      if (status) status.textContent = step.msg;
      setTimeout(nextStep, D.rand(200, 600));
    }
    setTimeout(nextStep, 300);
  }

  // ---- TOAST NOTIFICATIONS ----
  function showToast(message, type='success', duration=3500) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const icons = { success: '✓', warning: '!', error: '✕', info: 'i' };
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<div class="toast-icon">${icons[type] || '●'}</div><span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.animation = 'toastIn 0.35s reverse';
      setTimeout(() => toast.remove(), 350);
    }, duration);
  }

  // ---- AI THINKING ANIMATION ----
  function showAIThinking(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return null;
    const div = document.createElement('div');
    div.className = 'chat-message ai thinking-msg';
    div.innerHTML = `
      <div class="msg-avatar ai-avatar">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:14px;height:14px"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
      </div>
      <div class="ai-thinking"><span></span><span></span><span></span></div>
    `;
    container.appendChild(div);
    container.scrollTop = container.scrollHeight;
    return div;
  }

  // ---- AI SCORE CALCULATOR ----
  function calculateRiskScore(portfolio) {
    let score = 100;
    const techWeight = 0.54; // example
    if (techWeight > 0.4) score -= (techWeight - 0.4) * 50;
    score = Math.max(0, Math.min(100, score));
    return score;
  }

  function calculateHealthScore() {
    const riskScore = 23; // low risk
    const complianceScore = 94.7;
    const fraudScore = 99.97;
    const portfolioPerf = 12.4; // % above benchmark

    const health = (
      (100 - riskScore) * 0.3 +
      complianceScore * 0.25 +
      Math.min(100, fraudScore) * 0.25 +
      Math.min(100, portfolioPerf * 3) * 0.2
    );
    return Math.round(health);
  }

  // ---- SENTIMENT ANALYSIS SIMULATION ----
  function analyzeSentiment(text) {
    const positiveWords = ['bull', 'growth', 'profit', 'gain', 'up', 'increase', 'positive', 'surge', 'rally'];
    const negativeWords = ['bear', 'loss', 'decline', 'down', 'decrease', 'negative', 'crash', 'fall'];
    const lower = text.toLowerCase();
    let score = 50;
    positiveWords.forEach(w => { if (lower.includes(w)) score += 8; });
    negativeWords.forEach(w => { if (lower.includes(w)) score -= 8; });
    return Math.max(0, Math.min(100, score));
  }

  // ---- FRAUD DETECTION SIMULATION ----
  function detectFraud(transaction) {
    let riskScore = 0;
    if (transaction.amount > 50000) riskScore += 30;
    if (transaction.amount > 10000) riskScore += 15;
    const hour = new Date().getHours();
    if (hour < 6 || hour > 22) riskScore += 20;
    riskScore += D.rand(0, 35);
    return {
      score: Math.min(100, riskScore),
      level: riskScore > 70 ? 'high' : riskScore > 40 ? 'medium' : 'low',
      blocked: riskScore > 75,
      reason: riskScore > 50 ? 'Behavioral anomaly detected' : 'Transaction within normal parameters'
    };
  }

  // ---- PORTFOLIO OPTIMIZER ----
  function optimizePortfolio(assets, targetReturn=0.12) {
    // Simplified Markowitz optimization simulation
    const weights = assets.map(() => D.rand(0.05, 0.25));
    const sum = weights.reduce((a, b) => a + b, 0);
    const normalized = weights.map(w => parseFloat((w / sum).toFixed(4)));
    return {
      weights: normalized,
      expectedReturn: D.rand(8, 18),
      expectedRisk: D.rand(8, 20),
      sharpeRatio: D.rand(1.5, 3.5)
    };
  }

  // ---- NATURAL LANGUAGE PROCESSING ----
  function processNLQuery(query) {
    return D.getAIResponse(query);
  }

  // ---- RENDER MARKDOWN ----
  function renderAIMessage(text) {
    return renderMarkdown(text);
  }

  // ---- VALUE AT RISK ----
  function calculateVaR(portfolioValue, confidence=0.95, horizon=1) {
    const annualVol = 0.143;
    const dailyVol = annualVol / Math.sqrt(252);
    const zScore = confidence === 0.99 ? 2.326 : 1.645;
    const var1d = portfolioValue * dailyVol * zScore * Math.sqrt(horizon);
    return {
      var: var1d,
      cvar: var1d * 1.4,
      formatted: D.formatCurrency(Math.round(var1d))
    };
  }

  // ---- KPI UPDATER (real-time simulation) ----
  function startKPIUpdater() {
    let aiOps = 14832;
    setInterval(() => {
      aiOps += D.randInt(1, 15);
      const el = document.getElementById('kpi-ai-ops-val');
      if (el) el.textContent = aiOps.toLocaleString();

      // Randomly update fraud count
      const fraudEl = document.getElementById('kpi-fraud-val');
      if (fraudEl) {
        const current = parseInt(fraudEl.textContent.replace(/,/g, ''));
        if (Math.random() > 0.7) fraudEl.textContent = (current + D.randInt(0, 3)).toLocaleString();
      }

      // Update blocked count on fraud page
      const blockedEl = document.getElementById('fraud-blocked-val');
      if (blockedEl) {
        const current = parseInt(blockedEl.textContent.replace(/,/g, ''));
        if (Math.random() > 0.6) blockedEl.textContent = (current + D.randInt(0, 2)).toLocaleString();
      }
    }, 2000);
  }

  // ---- EFFICIENCY FRONTIER LABELS ----
  function getPortfolioPosition() {
    return { x: 12.3, y: 15.8, label: 'Current Portfolio' };
  }
  function getOptimalPosition() {
    return { x: 10.1, y: 14.2, label: 'AI Optimal' };
  }

  return {
    initParticles,
    runLoadingSequence,
    showToast,
    showAIThinking,
    calculateRiskScore,
    calculateHealthScore,
    analyzeSentiment,
    detectFraud,
    optimizePortfolio,
    processNLQuery,
    renderAIMessage,
    calculateVaR,
    startKPIUpdater,
    getPortfolioPosition,
    getOptimalPosition,
    renderMarkdown
  };
})();
