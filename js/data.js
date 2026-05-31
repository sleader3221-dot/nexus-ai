/* ===================================================
   NexusAI - Data Layer
   Realistic AI-simulated financial data engine
   =================================================== */

window.NexusData = (function() {
  'use strict';

  // ---- UTILITY ----
  function rand(min, max, dec=2) {
    return parseFloat((Math.random() * (max - min) + min).toFixed(dec));
  }
  function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
  function sample(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function formatCurrency(val, compact=false) {
    if (compact) {
      if (Math.abs(val) >= 1e9) return '$' + (val/1e9).toFixed(2) + 'B';
      if (Math.abs(val) >= 1e6) return '$' + (val/1e6).toFixed(2) + 'M';
      if (Math.abs(val) >= 1e3) return '$' + (val/1e3).toFixed(1) + 'K';
    }
    return '$' + val.toLocaleString('en-US', {minimumFractionDigits: 0, maximumFractionDigits: 0});
  }
  function formatPct(val) {
    return (val >= 0 ? '+' : '') + val.toFixed(2) + '%';
  }
  function generateTimeSeries(points, startVal, volatility=0.02, trend=0.001) {
    const series = [startVal];
    for (let i = 1; i < points; i++) {
      const change = series[i-1] * (trend + (Math.random() - 0.48) * volatility);
      series.push(Math.max(series[i-1] + change, startVal * 0.5));
    }
    return series;
  }
  function generateDates(points, intervalHours=24) {
    const dates = [];
    const now = Date.now();
    for (let i = points - 1; i >= 0; i--) {
      dates.push(new Date(now - i * intervalHours * 3600 * 1000));
    }
    return dates;
  }

  // ---- ASSETS ----
  const ASSETS = [
    { sym: 'AAPL', name: 'Apple Inc.', sector: 'Technology', price: 189.45, weight: 0.18, color: '#00f5d4' },
    { sym: 'MSFT', name: 'Microsoft Corp.', sector: 'Technology', price: 415.20, weight: 0.15, color: '#7b5ea7' },
    { sym: 'NVDA', name: 'NVIDIA Corp.', sector: 'Technology', price: 872.30, weight: 0.12, color: '#f72585' },
    { sym: 'GOOGL', name: 'Alphabet Inc.', sector: 'Communication', price: 175.80, weight: 0.10, color: '#ff9f1c' },
    { sym: 'AMZN', name: 'Amazon.com Inc.', sector: 'Consumer Disc.', price: 198.50, weight: 0.09, color: '#4895ef' },
    { sym: 'META', name: 'Meta Platforms', sector: 'Communication', price: 512.40, weight: 0.08, color: '#06d6a0' },
    { sym: 'TSLA', name: 'Tesla Inc.', sector: 'Consumer Disc.', price: 248.90, weight: 0.07, color: '#ef233c' },
    { sym: 'JPM', name: 'JPMorgan Chase', sector: 'Financials', price: 213.60, weight: 0.06, color: '#ffd60a' },
    { sym: 'BTC', name: 'Bitcoin', sector: 'Crypto', price: 67420.00, weight: 0.08, color: '#f48c06' },
    { sym: 'ETH', name: 'Ethereum', sector: 'Crypto', price: 3841.00, weight: 0.05, color: '#7b2d8b' },
    { sym: 'GLD', name: 'SPDR Gold ETF', sector: 'Commodities', price: 225.30, weight: 0.02, color: '#c9a84c' }
  ];

  // Simulate live price changes
  let livePrices = {};
  ASSETS.forEach(a => { livePrices[a.sym] = a.price; });

  function updateLivePrices() {
    ASSETS.forEach(a => {
      const change = livePrices[a.sym] * rand(-0.003, 0.003);
      livePrices[a.sym] = Math.max(livePrices[a.sym] + change, a.price * 0.8);
    });
  }
  setInterval(updateLivePrices, 3000);

  function getLivePrices() { return { ...livePrices }; }

  // ---- PORTFOLIO ----
  const PORTFOLIO_VALUE = 2847392;
  const portfolioHistory = generateTimeSeries(90, 2200000, 0.015, 0.0008);
  const sp500History = generateTimeSeries(90, 2200000, 0.012, 0.0005);
  const benchmarkHistory = generateTimeSeries(90, 2200000, 0.018, 0.0004);

  function getPortfolioHistory(range='1m') {
    const points = { '1d': 24, '1w': 7, '1m': 30, '3m': 90, '1y': 365, 'all': 500 };
    const n = Math.min(points[range] || 30, portfolioHistory.length);
    const slice = portfolioHistory.slice(-n);
    return {
      portfolio: slice,
      sp500: sp500History.slice(-n),
      benchmark: benchmarkHistory.slice(-n),
      dates: generateDates(n, range === '1d' ? 1 : 24)
    };
  }

  function getAllocation() {
    return ASSETS.map(a => ({
      label: a.sym,
      value: Math.round(PORTFOLIO_VALUE * a.weight),
      pct: (a.weight * 100).toFixed(1),
      color: a.color,
      sector: a.sector
    }));
  }

  function getHoldings() {
    return ASSETS.map(a => {
      const ret = rand(-5, 35);
      const aiScore = rand(60, 99);
      return {
        sym: a.sym,
        name: a.name,
        weight: (a.weight * 100).toFixed(1) + '%',
        value: formatCurrency(Math.round(PORTFOLIO_VALUE * a.weight), true),
        return: formatPct(ret),
        returnVal: ret,
        aiScore: aiScore.toFixed(0),
        aiLevel: aiScore >= 80 ? 'high' : aiScore >= 65 ? 'medium' : 'low'
      };
    });
  }

  function getPortfolioMetrics() {
    return [
      { label: 'Sharpe Ratio', value: '2.74', sub: 'Excellent risk-adj. return' },
      { label: 'Alpha (Annual)', value: '+8.3%', sub: 'vs S&P 500 benchmark' },
      { label: 'Beta', value: '0.87', sub: 'Lower market sensitivity' },
      { label: 'Max Drawdown', value: '-6.2%', sub: '90-day lookback period' }
    ];
  }

  function getRecommendations() {
    return [
      { action: 'buy', asset: 'NVDA', reason: 'Strong AI chip demand cycle. Revenue growth +122% YoY. Upgrade to 12% target allocation.', conf: '94.7%' },
      { action: 'hold', asset: 'AAPL', reason: 'iPhone 17 cycle stabilizing. Services revenue growing +18%. Maintain current 18% weight.', conf: '88.2%' },
      { action: 'buy', asset: 'BTC', reason: 'Post-halving accumulation phase. Institutional flows increasing. Target: $85K in 90d.', conf: '76.4%' },
      { action: 'sell', asset: 'TSLA', reason: 'EV margin compression ongoing. Competition intensifying. Reduce to 4% weight.', conf: '82.1%' },
      { action: 'buy', asset: 'JPM', reason: 'Rate environment favorable. Credit quality stable. Strong dividend yield.', conf: '79.8%' },
      { action: 'hold', asset: 'META', reason: 'Ad revenue recovery strong. AI infrastructure investment paying off. Hold position.', conf: '91.3%' }
    ];
  }

  // ---- MARKET DATA ----
  const SECTORS = [
    { sym: 'XLK', name: 'Technology', chg: rand(0.5, 3.8) },
    { sym: 'XLF', name: 'Financials', chg: rand(-0.5, 2.1) },
    { sym: 'XLV', name: 'Healthcare', chg: rand(-1.2, 1.8) },
    { sym: 'XLE', name: 'Energy', chg: rand(-2.1, 1.2) },
    { sym: 'XLY', name: 'Cons. Disc.', chg: rand(-0.3, 2.5) },
    { sym: 'XLP', name: 'Cons. Staples', chg: rand(-0.8, 0.9) },
    { sym: 'XLI', name: 'Industrials', chg: rand(-0.2, 1.7) },
    { sym: 'XLB', name: 'Materials', chg: rand(-1.5, 1.4) },
    { sym: 'XLC', name: 'Comm. Svcs.', chg: rand(0.2, 3.2) },
    { sym: 'XLRE', name: 'Real Estate', chg: rand(-1.8, 0.8) },
    { sym: 'XLU', name: 'Utilities', chg: rand(-0.9, 1.1) },
    { sym: 'GLD', name: 'Gold', chg: rand(-0.5, 1.5) }
  ];

  function getHeatmapData() { return SECTORS; }

  function getMarketMovers() {
    const movers = ASSETS.map(a => ({
      sym: a.sym,
      name: a.name,
      price: livePrices[a.sym] || a.price,
      chg: rand(-8, 12)
    }));
    movers.sort((a, b) => Math.abs(b.chg) - Math.abs(a.chg));
    return movers.slice(0, 8);
  }

  function getCandlestickData(sym, points=60) {
    let price = livePrices[sym] || 100;
    const data = [];
    for (let i = points; i >= 0; i--) {
      const open = price;
      const high = open * (1 + rand(0, 0.025));
      const low = open * (1 - rand(0, 0.025));
      const close = rand(low, high);
      const volume = randInt(1000000, 50000000);
      data.push({ t: new Date(Date.now() - i * 3600000), o: open, h: high, l: low, c: close, v: volume });
      price = close;
    }
    return data;
  }

  function getCorrelationMatrix() {
    const assets = ['AAPL', 'MSFT', 'NVDA', 'GOOGL', 'AMZN'];
    const matrix = [];
    for (let i = 0; i < assets.length; i++) {
      const row = [];
      for (let j = 0; j < assets.length; j++) {
        if (i === j) row.push(1.0);
        else {
          const base = i < 3 && j < 3 ? rand(0.6, 0.9) : rand(0.1, 0.7);
          row.push(parseFloat(base.toFixed(2)));
        }
      }
      matrix.push(row);
    }
    return { assets, matrix };
  }

  function getAIPatterns() {
    return [
      { name: 'Bull Flag', asset: 'NVDA', signal: 'buy', conf: '91%', desc: 'Strong momentum continuation pattern' },
      { name: 'Golden Cross', asset: 'BTC', signal: 'buy', conf: '85%', desc: '50-day MA crossed above 200-day MA' },
      { name: 'Head & Shoulders', asset: 'TSLA', signal: 'sell', conf: '78%', desc: 'Bearish reversal pattern forming' },
      { name: 'Ascending Triangle', asset: 'MSFT', signal: 'buy', conf: '83%', desc: 'Bullish breakout imminent' },
      { name: 'Double Bottom', asset: 'META', signal: 'buy', conf: '76%', desc: 'Strong support level established' }
    ];
  }

  // ---- FRAUD DATA ----
  const FRAUD_TYPES = ['Card Skimming', 'Account Takeover', 'Synthetic Identity', 'Phishing', 'Wire Fraud', 'Insider Threat', 'Money Laundering', 'Identity Theft'];
  const FRAUD_DESCRIPTIONS = [
    'Unusual login from {country} — behavioral biometrics mismatch',
    'Velocity check failed — 12 transactions in 3 minutes',
    'High-risk merchant category — card-not-present fraud pattern',
    'Device fingerprint anomaly — new device from {country}',
    'Transaction amount anomaly — 847% above average',
    'IP reputation score: 2/100 — known fraud proxy detected',
    'Account age < 30 days with $50K transfer attempt',
    'Multiple failed authentication — possible credential stuffing'
  ];
  const COUNTRIES = ['Russia', 'Nigeria', 'Romania', 'Unknown IP', 'Brazil', 'China'];

  function generateFraudEvent() {
    const isBlocked = Math.random() > 0.25;
    const isCritical = !isBlocked && Math.random() > 0.7;
    const amount = rand(500, 85000, 0);
    const desc = sample(FRAUD_DESCRIPTIONS).replace('{country}', sample(COUNTRIES));
    return {
      type: sample(FRAUD_TYPES),
      desc,
      amount,
      status: isCritical ? 'critical' : isBlocked ? 'blocked' : 'detected',
      time: new Date().toLocaleTimeString(),
      id: 'TX' + Math.random().toString(36).substr(2,8).toUpperCase()
    };
  }

  function getFraudStreamHistory(points=60) {
    const blocked = generateTimeSeries(points, 18, 0.3, 0.01).map(v => Math.round(v));
    const detected = generateTimeSeries(points, 5, 0.4, 0.005).map(v => Math.round(v));
    const dates = generateDates(points, 0.5);
    return { blocked, detected, dates };
  }

  function getFraudCategories() {
    return [
      { label: 'Card Fraud', value: 34 },
      { label: 'Account Takeover', value: 22 },
      { label: 'Synthetic ID', value: 18 },
      { label: 'Wire Fraud', value: 14 },
      { label: 'Phishing', value: 8 },
      { label: 'Other', value: 4 }
    ];
  }

  // ---- SENTIMENT DATA ----
  const NEWS_ITEMS = [
    { title: 'Federal Reserve signals potential rate cuts in Q3 2026, boosting equity markets', source: 'Bloomberg', sentiment: 'positive' },
    { title: 'NVIDIA reports record Q1 earnings, AI chip demand surges 185% YoY', source: 'Reuters', sentiment: 'positive' },
    { title: 'Bitcoin ETF sees $2.8B inflows in single week, institutional adoption accelerating', source: 'CoinDesk', sentiment: 'positive' },
    { title: 'Geopolitical tensions in Middle East raise oil price concerns for global markets', source: 'FT', sentiment: 'negative' },
    { title: 'Apple Vision Pro 2 launch drives services revenue expectations higher', source: 'WSJ', sentiment: 'positive' },
    { title: 'Banking sector faces regulatory scrutiny over AI lending practices', source: 'Bloomberg', sentiment: 'negative' },
    { title: 'ESG investing reaches $50T milestone as institutional mandates increase', source: 'Reuters', sentiment: 'neutral' },
    { title: 'Tech sector M&A activity at 5-year high as AI consolidation continues', source: 'FT', sentiment: 'positive' },
    { title: 'Inflation data shows cooling trend, markets respond positively', source: 'CNBC', sentiment: 'positive' },
    { title: 'Emerging markets face headwinds from strong dollar environment', source: 'Bloomberg', sentiment: 'negative' }
  ];

  function getNewsItems() { return NEWS_ITEMS; }

  function getSentimentData() {
    const timeline = generateTimeSeries(30, 55, 0.08, 0.005).map(v => Math.min(100, Math.max(0, v)));
    return {
      overall: Math.round(timeline[timeline.length - 1]),
      timeline,
      dates: generateDates(30),
      breakdown: [
        { label: 'Bullish', value: 72, color: '#00f5d4' },
        { label: 'Neutral', value: 18, color: '#ff9f1c' },
        { label: 'Bearish', value: 10, color: '#ef233c' }
      ],
      radarData: [65, 78, 82, 71, 69, 75]
    };
  }

  function getWordCloudData() {
    return [
      { word: 'AI', weight: 9 }, { word: 'Federal Reserve', weight: 7 }, { word: 'Earnings', weight: 8 },
      { word: 'Bitcoin', weight: 6 }, { word: 'Inflation', weight: 7 }, { word: 'Rate Cut', weight: 8 },
      { word: 'NVIDIA', weight: 9 }, { word: 'Growth', weight: 6 }, { word: 'Tech Rally', weight: 7 },
      { word: 'Bullish', weight: 8 }, { word: 'ESG', weight: 5 }, { word: 'IPO', weight: 4 },
      { word: 'Crypto', weight: 6 }, { word: 'Recession', weight: 4 }, { word: 'Innovation', weight: 7 }
    ];
  }

  function getAssetSentiment() {
    return ASSETS.slice(0, 8).map(a => ({
      sym: a.sym,
      score: randInt(35, 95),
      trend: rand(-8, 12),
      color: a.color
    }));
  }

  // ---- TRANSACTIONS ----
  const TX_NAMES = [
    { name: 'NVIDIA Corp Purchase', cat: 'investment', icon: '📈', type: 'income' },
    { name: 'AWS Cloud Services', cat: 'expense', icon: '☁️', type: 'expense' },
    { name: 'Goldman Sachs Dividend', cat: 'income', icon: '🏦', type: 'income' },
    { name: 'Bloomberg Terminal', cat: 'expense', icon: '📊', type: 'expense' },
    { name: 'Bitcoin Purchase', cat: 'investment', icon: '₿', type: 'expense' },
    { name: 'Apple Inc Dividend', cat: 'income', icon: '🍎', type: 'income' },
    { name: 'Office Rent Payment', cat: 'expense', icon: '🏢', type: 'expense' },
    { name: 'TSLA Options Premium', cat: 'income', icon: '⚡', type: 'income' },
    { name: 'Reuters Data Feed', cat: 'expense', icon: '📰', type: 'expense' },
    { name: 'Portfolio Rebalancing', cat: 'transfer', icon: '🔄', type: 'transfer' },
    { name: 'Microsoft Dividend', cat: 'income', icon: '🪟', type: 'income' },
    { name: 'Stripe Processing Fee', cat: 'expense', icon: '💳', type: 'expense' },
    { name: 'ETH Staking Reward', cat: 'income', icon: '💎', type: 'income' },
    { name: 'Legal & Compliance', cat: 'expense', icon: '⚖️', type: 'expense' },
    { name: 'Meta Stock Purchase', cat: 'investment', icon: '📱', type: 'expense' }
  ];

  function getTransactions(count=50) {
    const txs = [];
    for (let i = 0; i < count; i++) {
      const template = sample(TX_NAMES);
      const isIncome = template.type === 'income';
      const amount = rand(500, 85000, 2);
      const riskScore = rand(0, 100);
      const date = new Date(Date.now() - randInt(0, 90) * 86400000);
      txs.push({
        id: 'TX' + Math.random().toString(36).substr(2,8).toUpperCase(),
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        dateVal: date,
        name: template.name,
        category: template.cat,
        icon: template.icon,
        type: template.type,
        amount: (isIncome ? '+' : '-') + formatCurrency(amount),
        amountVal: isIncome ? amount : -amount,
        status: Math.random() > 0.05 ? 'completed' : 'pending',
        aiRisk: riskScore < 20 ? 'low' : riskScore < 60 ? 'medium' : 'high',
        riskScore: riskScore.toFixed(0)
      });
    }
    return txs.sort((a, b) => b.dateVal - a.dateVal);
  }

  // ---- BUDGET ----
  function getBudgetData() {
    return [
      { category: 'Operations', budgeted: 85000, actual: 72400, color: '#00f5d4', icon: '🏭' },
      { category: 'Technology', budgeted: 45000, actual: 51200, color: '#f72585', icon: '💻' },
      { category: 'Marketing', budgeted: 30000, actual: 24600, color: '#7b5ea7', icon: '📣' },
      { category: 'R&D', budgeted: 60000, actual: 58900, color: '#ff9f1c', icon: '🔬' },
      { category: 'Compliance', budgeted: 25000, actual: 22100, color: '#4895ef', icon: '⚖️' },
      { category: 'Personnel', budgeted: 120000, actual: 118500, color: '#06d6a0', icon: '👥' },
      { category: 'Infrastructure', budgeted: 35000, actual: 29800, color: '#ffd60a', icon: '🏗️' },
      { category: 'Misc', budgeted: 15000, actual: 11200, color: '#ef233c', icon: '📦' }
    ];
  }

  function getBudgetRecommendations() {
    return [
      { type: 'warning', title: 'Technology Overspend', desc: 'Technology budget exceeded by $6,200 (13.8%). Consider renegotiating cloud contracts or deferring non-critical upgrades to Q3.' },
      { type: 'opportunity', title: 'Operations Savings', desc: 'Operations running 14.8% under budget. Reallocate $12,600 to R&D for maximum ROI impact.' },
      { type: 'info', title: 'Q3 Budget Optimization', desc: 'AI analysis suggests 8.3% overall budget efficiency gain possible through vendor consolidation.' }
    ];
  }

  function getSavingsProjection() {
    return {
      projected: generateTimeSeries(12, 180000, 0.05, 0.015).map(v => Math.round(v)),
      target: Array.from({length: 12}, (_, i) => 150000 + i * 15000)
    };
  }

  // ---- COMPLIANCE ----
  function getComplianceData() {
    return [
      { framework: 'AML', name: 'Anti-Money Laundering', score: 96, status: 'compliant', color: '#00f5d4', details: '47 of 48 controls passing' },
      { framework: 'KYC', name: 'Know Your Customer', score: 98, status: 'compliant', color: '#06d6a0', details: '99 of 101 checks verified' },
      { framework: 'GDPR', name: 'Data Protection', score: 92, status: 'compliant', color: '#4895ef', details: 'Minor gap in retention policies' },
      { framework: 'SOX', name: 'Sarbanes-Oxley', score: 88, status: 'review', color: '#ff9f1c', details: '3 controls requiring attestation' },
      { framework: 'Basel III', name: 'Capital Requirements', score: 94, status: 'compliant', color: '#7b5ea7', details: 'Tier 1 capital ratio: 14.2%' },
      { framework: 'PCI-DSS', name: 'Payment Security', score: 97, status: 'compliant', color: '#f72585', details: 'Annual assessment passed' }
    ];
  }

  function getComplianceIssues() {
    return [
      { severity: 'medium', title: 'SOX Attestation Required', desc: 'Three internal controls require quarterly management attestation by June 30, 2026.', action: 'Resolve' },
      { severity: 'low', title: 'GDPR Data Retention Review', desc: 'Customer data retention policy needs update to align with EU AI Act requirements.', action: 'Update' },
      { severity: 'low', title: 'AML Transaction Threshold', desc: 'System flagged 2 transactions that require manual SAR review within 72 hours.', action: 'Review' },
      { severity: 'high', title: 'PEP Screening Update Needed', desc: 'Politically Exposed Person list requires weekly refresh — current data is 9 days old.', action: 'Update Now' }
    ];
  }

  // ---- ESG ----
  function getESGData() {
    return {
      overall: { score: 78, grade: 'A-', label: 'Overall ESG', color: '#00f5d4' },
      environmental: { score: 82, grade: 'A', label: 'Environmental', color: '#06d6a0' },
      social: { score: 74, grade: 'B+', label: 'Social', color: '#4895ef' },
      governance: { score: 79, grade: 'A-', label: 'Governance', color: '#7b5ea7' },
      holdings: ASSETS.map(a => ({
        sym: a.sym,
        name: a.name,
        esg: randInt(45, 95),
        env: randInt(40, 98),
        soc: randInt(50, 90),
        gov: randInt(55, 95),
        rating: ['AAA', 'AA', 'A', 'BBB', 'BB'][Math.floor(Math.random() * 5)]
      }))
    };
  }

  // ---- RISK ----
  function getRiskData() {
    return {
      metrics: [
        { label: 'Value at Risk (95%)', value: '$142,370', sub: 'Daily VaR — 1-day horizon', color: '#ff9f1c' },
        { label: 'Conditional VaR', value: '$198,520', sub: 'Expected shortfall at 95%', color: '#ef233c' },
        { label: 'Portfolio Beta', value: '0.87', sub: 'vs S&P 500 · Low market risk', color: '#4895ef' },
        { label: 'Volatility (Ann.)', value: '14.3%', sub: 'Annualized portfolio vol', color: '#7b5ea7' }
      ],
      monteCarloSeries: Array.from({length: 8}, () => generateTimeSeries(180, PORTFOLIO_VALUE, 0.02, rand(-0.002, 0.005))),
      heatmapData: (() => {
        const risks = ['Market', 'Credit', 'Liquidity', 'Operational', 'Regulatory', 'Cyber', 'Reputational', 'FX'];
        const levels = ['Critical', 'High', 'Medium', 'Low'];
        return risks.map(r => ({ risk: r, level: sample(levels), score: randInt(10, 90) }));
      })(),
      stressTests: [
        { scenario: '2008 Financial Crisis', portfolioImpact: '-31.4%', probability: '2.1%', recoveryTime: '18 months' },
        { scenario: 'COVID Crash (2020)', portfolioImpact: '-24.8%', probability: '3.7%', recoveryTime: '6 months' },
        { scenario: 'Tech Bubble Burst', portfolioImpact: '-19.2%', probability: '5.4%', recoveryTime: '12 months' },
        { scenario: 'Interest Rate Shock (+300bps)', portfolioImpact: '-8.7%', probability: '8.2%', recoveryTime: '4 months' },
        { scenario: 'Geopolitical Escalation', portfolioImpact: '-14.3%', probability: '6.1%', recoveryTime: '8 months' }
      ]
    };
  }

  // ---- PREDICTIONS ----
  function getPredictionData(horizon='7d') {
    const horiz = { '1d': 1, '7d': 7, '30d': 30, '90d': 90 };
    const days = horiz[horizon] || 7;
    const historical = generateTimeSeries(30, PORTFOLIO_VALUE * 0.9, 0.012, 0.0008);
    const predicted = generateTimeSeries(days + 1, historical[historical.length - 1], 0.015, 0.001);
    const upper = predicted.map(v => v * (1 + rand(0.02, 0.06)));
    const lower = predicted.map(v => v * (1 - rand(0.01, 0.04)));
    return {
      historical,
      predicted,
      upper,
      lower,
      histDates: generateDates(30),
      predDates: generateDates(days + 1, 24).map((d, i) => new Date(Date.now() + i * 86400000))
    };
  }

  function getScenarios() {
    return [
      { name: 'Bull Case', prob: '35%', return: '+18.4%', color: '#00f5d4', desc: 'Fed cuts rates, AI earnings beat' },
      { name: 'Base Case', prob: '45%', return: '+8.7%', color: '#7b5ea7', desc: 'Steady growth, inflation cooling' },
      { name: 'Bear Case', prob: '15%', return: '-6.2%', color: '#ff9f1c', desc: 'Rate hold, tech correction' },
      { name: 'Crash Scenario', prob: '5%', return: '-22.4%', color: '#ef233c', desc: 'Recession, credit crisis' }
    ];
  }

  function getPredictionModels() {
    return [
      { name: 'LSTM Neural Network', accuracy: 87.4, desc: 'Deep learning time series model trained on 10-year data', trainDate: '2026-03-15' },
      { name: 'Transformer Model', accuracy: 91.2, desc: 'Attention-based sequence model with multi-head self-attention', trainDate: '2026-04-01' },
      { name: 'XGBoost Ensemble', accuracy: 83.6, desc: 'Gradient boosted trees with 847 financial features', trainDate: '2026-04-20' }
    ];
  }

  // ---- AI INSIGHTS ----
  function getAIInsights() {
    return [
      { type: 'opportunity', text: 'NVDA position shows 94.7% confidence BUY signal. AI chip demand accelerating — upgrade allocation by 3%.', conf: '94.7%' },
      { type: 'warning', text: 'Portfolio correlation spike detected. Tech exposure at 54% exceeds optimal 40% — rebalancing recommended.', conf: '88.2%' },
      { type: 'alert', text: 'Unusual trading volume in BTC (3.2x average). Potential institutional accumulation or distribution event.', conf: '76.4%' },
      { type: 'info', text: 'Tax-loss harvesting opportunity: TSLA position showing $8,400 unrealized loss. Optimal harvest window: next 7 days.', conf: '91.3%' },
      { type: 'opportunity', text: 'Earnings season approaching for 4 portfolio holdings. Historical beat rate: 73%. Consider protective options.', conf: '82.1%' }
    ];
  }

  // ---- ALERTS ----
  function getAlerts() {
    return [
      { level: 'high', title: 'Fraud Alert: Blocked Transaction', desc: 'Suspicious $47,200 wire transfer to high-risk jurisdiction blocked at 14:32 UTC.', time: '2m ago' },
      { level: 'medium', title: 'Portfolio Rebalancing Needed', desc: 'NVDA weight at 14.8%, exceeding 12% target. AI recommends immediate rebalancing.', time: '15m ago' },
      { level: 'low', title: 'Compliance Update Available', desc: 'New AML regulatory guidance published. System auto-updating detection rules.', time: '1h ago' },
      { level: 'high', title: 'Market Volatility Spike', desc: 'VIX index jumped 28% in past hour. Portfolio stress test initiated automatically.', time: '2h ago' },
      { level: 'medium', title: 'Sentiment Shift Detected', desc: 'Social media sentiment for TSLA turned negative (score: 32). AI watching closely.', time: '3h ago' }
    ];
  }

  // ---- EFFICIENT FRONTIER ----
  function getEfficientFrontier() {
    const points = [];
    for (let risk = 5; risk <= 30; risk += 0.5) {
      const ret = -0.002 * risk * risk + 0.3 * risk + 2 + rand(-1, 1);
      points.push({ x: risk, y: Math.max(ret, 1) });
    }
    return points;
  }

  // ---- REPORTS ----
  function getReportTypes() {
    return [
      { title: 'Executive Portfolio Summary', desc: 'Comprehensive overview of portfolio performance, risk metrics, and AI recommendations.', pages: '12 pages', icon: '📊', color: '#00f5d4', bgColor: 'rgba(0,245,212,0.1)' },
      { title: 'AI Fraud Intelligence Report', desc: 'Detailed analysis of fraud patterns, blocked threats, and behavioral anomalies.', pages: '8 pages', icon: '🛡️', color: '#ef233c', bgColor: 'rgba(239,35,60,0.1)' },
      { title: 'Regulatory Compliance Audit', desc: 'Full compliance assessment across AML, KYC, GDPR, SOX, and Basel III frameworks.', pages: '24 pages', icon: '⚖️', color: '#4895ef', bgColor: 'rgba(72,149,239,0.1)' },
      { title: 'ESG Impact Assessment', desc: 'Environmental, Social, and Governance scoring with improvement recommendations.', pages: '16 pages', icon: '🌱', color: '#06d6a0', bgColor: 'rgba(6,214,160,0.1)' },
      { title: 'Market Intelligence Brief', desc: 'AI-generated market analysis with sentiment scores and sector rotation signals.', pages: '10 pages', icon: '📈', color: '#7b5ea7', bgColor: 'rgba(123,94,167,0.1)' },
      { title: 'Risk & Stress Test Report', desc: 'Monte Carlo simulations, VaR analysis, and scenario-based stress testing results.', pages: '18 pages', icon: '⚠️', color: '#ff9f1c', bgColor: 'rgba(255,159,28,0.1)' }
    ];
  }

  // ---- TICKER ----
  function getTickerData() {
    return ASSETS.slice(0, 8).map(a => ({
      sym: a.sym,
      price: (livePrices[a.sym] || a.price).toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2}),
      chg: rand(-5, 8)
    }));
  }

  // ---- AI ADVISOR RESPONSES ----
  const AI_RESPONSES = {
    portfolio: [
      "Based on my analysis of your {portfolioValue} portfolio, I've identified key optimization opportunities:\n\n**Risk Assessment:** Your current tech concentration at 54% exceeds optimal 40% allocation. This creates correlated downside risk.\n\n**Top Recommendations:**\n• Reduce NVDA from 14.8% → 12% (lock in gains)\n• Increase JPMC from 6% → 9% (rate environment favorable)\n• Add 2% emerging market ETF for geographic diversification\n\n**Expected Impact:** +1.2% risk-adjusted return (Sharpe: 2.74 → 3.1)\n\nWould you like me to execute this rebalancing?",
      "Your portfolio's **Sharpe Ratio of 2.74** significantly outperforms the S&P 500 benchmark (1.18). Here's what's driving performance:\n\n✅ **Strengths:** NVDA (+127%), META (+89%), BTC (+64%)\n⚠️ **Drag:** TSLA (-12%), XLU (-3.2%)\n\n**AI Insight:** Momentum factor is your strongest alpha driver. Consider increasing weight in high-momentum positions while maintaining risk limits.",
    ],
    market: [
      "**Market Intelligence Summary — {date}:**\n\n📊 **Macro Environment:** Risk-on mode. Fed signals rate cuts → growth assets favored.\n\n🔥 **Top Opportunities:**\n• **AI Infrastructure:** NVDA, AMD, SMCI showing institutional accumulation\n• **FinTech:** Stripe IPO catalyst driving sector rotation\n• **Crypto:** BTC post-halving accumulation phase — historically +180% avg in 12 months\n\n⚠️ **Risks to Watch:**\n• Geopolitical tensions affecting energy prices\n• Earnings expectations may be set too high for Q2\n\nWhat specific sector would you like deeper analysis on?",
    ],
    fraud: [
      "**Fraud Intelligence Brief:**\n\n🛡️ **24h Summary:** 247 threats blocked, $892K saved\n\n**Top Threat Vectors:**\n1. **Account Takeover (34%)** — Credential stuffing attacks from automated bots\n2. **Card-Not-Present Fraud (28%)** — E-commerce transaction anomalies\n3. **Synthetic Identity (22%)** — AI-generated fake identity documents\n\n**My Recommendation:** Enable enhanced biometric verification for transactions >$5,000. This alone could reduce fraud by additional 31%.\n\n**Emerging Threat:** We're seeing a new pattern of AI-generated deepfake voice calls targeting wealth management clients. I've updated detection rules to flag these.",
    ],
    esg: [
      "**ESG Portfolio Analysis:**\n\n🌍 **Overall Score: 78/100 (A-)**\n\n| Dimension | Score | Grade |\n|-----------|-------|-------|\n| Environmental | 82 | A |\n| Social | 74 | B+ |\n| Governance | 79 | A- |\n\n**Key Insights:**\n• NVDA leads with ESG score 94 (renewable energy commitments + diverse board)\n• TSLA surprisingly low (74) despite EV focus — labor practices concerns\n• JPM improving (82→87) due to climate finance commitments\n\n**Recommendation:** Replacing TSLA with Rivian would improve portfolio ESG by +4 points and align with institutional ESG mandates.",
    ],
    tax: [
      "**Tax Optimization Analysis:**\n\n💰 **Tax-Loss Harvesting Opportunities:**\n\n| Position | Unrealized Loss | Wash Sale Risk | Action |\n|----------|-----------------|-----------------|--------|\n| TSLA | -$8,400 | Low | Harvest now |\n| XLRE | -$2,100 | Medium | Wait 30d |\n\n**Estimated Tax Savings: $2,730** (assuming 32.5% capital gains rate)\n\n**Strategy:** Harvest TSLA loss now, replace with VW ADR for 30 days (similar exposure, no wash-sale violation), then re-enter TSLA if desired.\n\n**Q4 Planning:** Schedule quarterly review to systematically identify harvesting opportunities before year-end.",
    ],
    predictions: [
      "**Q4 2026 Predictions (90-Day Horizon):**\n\n📈 **Portfolio Projection:**\n• **Bull Case (35%):** +18.4% → Portfolio reaches $3.37M\n• **Base Case (45%):** +8.7% → Portfolio reaches $3.09M  \n• **Bear Case (15%):** -6.2% → Portfolio reaches $2.67M\n• **Crash (5%):** -22.4% → Portfolio reaches $2.21M\n\n**Model Confidence: 87.4% (LSTM) | 91.2% (Transformer)**\n\n**Key Catalysts:**\n• FOMC meeting (June 18) — Rate decision critical\n• Tech earnings season (July 15-28)\n• Bitcoin halving aftermath — Historical 6-month average: +127%\n\nRecommend positioning for base case while hedging tail risks with 5% options allocation.",
    ],
    default: [
      "I've analyzed your query using real-time portfolio data and market intelligence. Based on current conditions:\n\n**Key Finding:** Your portfolio is performing in the **top 12%** of comparable strategies this year.\n\n**My Analysis:**\n• Risk-adjusted returns are excellent (Sharpe: 2.74)\n• Diversification could be improved (tech concentration: 54%)\n• 3 fraud threats blocked in the past 24 hours\n• Compliance score: 94.7% across all frameworks\n\nWhat specific aspect would you like me to dive deeper on? I can analyze portfolio risk, market opportunities, compliance issues, or generate a comprehensive report.",
      "Excellent question! Let me pull the latest data from my models...\n\nBased on **real-time analysis** of 50,000+ data points:\n\n🎯 **Immediate Action Items:**\n1. Rebalance NVDA position (overweight by 2.8%)\n2. Review TSLA exposure (bearish signals emerging)\n3. ESG compliance review needed for Q2 reporting\n\n📊 **Market Context:** Current market conditions show risk-on sentiment (score: 72/100). Historical data suggests this environment favors growth over value by 3:1.\n\nWould you like me to execute any of these recommendations automatically?",
    ]
  };

  function getAIResponse(query) {
    query = query.toLowerCase();
    let responses;
    if (query.includes('portfolio') || query.includes('risk') || query.includes('rebalanc')) responses = AI_RESPONSES.portfolio;
    else if (query.includes('market') || query.includes('opportunit') || query.includes('sector')) responses = AI_RESPONSES.market;
    else if (query.includes('fraud') || query.includes('threat') || query.includes('secur')) responses = AI_RESPONSES.fraud;
    else if (query.includes('esg') || query.includes('environment') || query.includes('sustainab')) responses = AI_RESPONSES.esg;
    else if (query.includes('tax') || query.includes('harvest') || query.includes('loss')) responses = AI_RESPONSES.tax;
    else if (query.includes('predict') || query.includes('forecast') || query.includes('quarter')) responses = AI_RESPONSES.predictions;
    else responses = AI_RESPONSES.default;

    let response = sample(responses);
    response = response.replace('{portfolioValue}', '$2.85M');
    response = response.replace('{date}', new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }));
    return response;
  }

  // ---- SPENDING ANALYSIS ----
  function getSpendingByCategory() {
    return [
      { label: 'Operations', value: 72400, color: '#00f5d4' },
      { label: 'Technology', value: 51200, color: '#f72585' },
      { label: 'Personnel', value: 118500, color: '#7b5ea7' },
      { label: 'Marketing', value: 24600, color: '#ff9f1c' },
      { label: 'R&D', value: 58900, color: '#4895ef' },
      { label: 'Compliance', value: 22100, color: '#06d6a0' },
      { label: 'Other', value: 16500, color: '#ffd60a' }
    ];
  }

  function getCashFlowData() {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    return {
      labels: months,
      inflows: [320000, 385000, 410000, 392000, 445000, 384721],
      outflows: [280000, 310000, 355000, 370000, 395000, 363981]
    };
  }

  // ---- PUBLIC API ----
  return {
    // Formatting
    formatCurrency, formatPct, rand, randInt, sample,
    generateTimeSeries, generateDates,
    // Portfolio
    ASSETS, getLivePrices, PORTFOLIO_VALUE,
    getPortfolioHistory, getAllocation, getHoldings,
    getPortfolioMetrics, getRecommendations, getEfficientFrontier,
    // Market
    getHeatmapData, getMarketMovers, getCandlestickData,
    getCorrelationMatrix, getAIPatterns,
    // Fraud
    generateFraudEvent, getFraudStreamHistory, getFraudCategories,
    // Sentiment
    getNewsItems, getSentimentData, getWordCloudData, getAssetSentiment,
    // Transactions
    getTransactions,
    // Budget
    getBudgetData, getBudgetRecommendations, getSavingsProjection,
    // Compliance
    getComplianceData, getComplianceIssues,
    // ESG
    getESGData,
    // Risk
    getRiskData,
    // Predictions
    getPredictionData, getScenarios, getPredictionModels,
    // AI
    getAIInsights, getAlerts, getAIResponse, getReportTypes,
    // Ticker
    getTickerData,
    // Spending
    getSpendingByCategory, getCashFlowData
  };
})();
