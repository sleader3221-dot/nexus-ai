/* ===================================================
   NexusAI - Charts Engine
   Advanced Chart.js configurations for all charts
   =================================================== */

window.NexusCharts = (function() {
  'use strict';

  const D = window.NexusData;
  const charts = {};

  // ---- GLOBAL DEFAULTS ----
  Chart.defaults.color = 'rgba(240, 244, 255, 0.5)';
  Chart.defaults.borderColor = 'rgba(255, 255, 255, 0.07)';
  Chart.defaults.font.family = "'Outfit', sans-serif";
  Chart.defaults.plugins.legend.display = false;

  const TOOLTIP_STYLE = {
    backgroundColor: '#161f30',
    borderColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    titleColor: '#f0f4ff',
    bodyColor: 'rgba(240,244,255,0.7)',
    padding: 12,
    cornerRadius: 10,
    displayColors: true,
    boxWidth: 8,
    boxHeight: 8,
    boxPadding: 4
  };

  function destroyChart(id) {
    if (charts[id]) { charts[id].destroy(); delete charts[id]; }
  }

  // ---- SPARKLINES ----
  function drawSparkline(id, data, color) {
    const canvas = document.getElementById(id);
    if (!canvas) return;
    destroyChart(id);
    charts[id] = new Chart(canvas, {
      type: 'line',
      data: {
        labels: data.map((_, i) => i),
        datasets: [{ data, borderColor: color, borderWidth: 1.5, pointRadius: 0, tension: 0.4, fill: false }]
      },
      options: {
        responsive: false,
        animation: false,
        plugins: { legend: { display: false }, tooltip: { enabled: false } },
        scales: { x: { display: false }, y: { display: false } }
      }
    });
  }

  function initSparklines() {
    const D2 = window.NexusData;
    drawSparkline('spark-portfolio', D2.generateTimeSeries(20, 100, 0.03, 0.003), '#00f5d4');
    drawSparkline('spark-revenue', D2.generateTimeSeries(20, 100, 0.04, 0.002), '#7b5ea7');
    drawSparkline('spark-risk', D2.generateTimeSeries(20, 30, 0.05, -0.002), '#ff9f1c');
    drawSparkline('spark-fraud', D2.generateTimeSeries(20, 800, 0.06, 0.004), '#ef233c');
    drawSparkline('spark-ai', D2.generateTimeSeries(20, 10000, 0.04, 0.01), '#f72585');
  }

  // ---- PORTFOLIO PERFORMANCE CHART ----
  function initPortfolioChart(range='1m') {
    destroyChart('portfolio-chart');
    const canvas = document.getElementById('portfolio-chart');
    if (!canvas) return;

    const data = D.getPortfolioHistory(range);
    const labels = data.dates.map(d => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));

    // Create gradient
    const ctx = canvas.getContext('2d');
    const grad1 = ctx.createLinearGradient(0, 0, 0, 220);
    grad1.addColorStop(0, 'rgba(0,245,212,0.25)');
    grad1.addColorStop(1, 'rgba(0,245,212,0)');

    charts['portfolio-chart'] = new Chart(canvas, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'NexusAI Portfolio',
            data: data.portfolio,
            borderColor: '#00f5d4',
            backgroundColor: grad1,
            borderWidth: 2.5,
            pointRadius: 0,
            pointHoverRadius: 5,
            tension: 0.4,
            fill: true
          },
          {
            label: 'S&P 500',
            data: data.sp500,
            borderColor: '#7b5ea7',
            backgroundColor: 'transparent',
            borderWidth: 1.5,
            borderDash: [4, 4],
            pointRadius: 0,
            tension: 0.4,
            fill: false
          },
          {
            label: 'Benchmark',
            data: data.benchmark,
            borderColor: '#f72585',
            backgroundColor: 'transparent',
            borderWidth: 1.5,
            borderDash: [8, 3],
            pointRadius: 0,
            tension: 0.4,
            fill: false
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 600, easing: 'easeOutQuart' },
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            ...TOOLTIP_STYLE,
            callbacks: {
              label: ctx => ` ${ctx.dataset.label}: $${ctx.raw.toLocaleString('en-US', {maximumFractionDigits: 0})}`
            }
          }
        },
        scales: {
          x: {
            grid: { color: 'rgba(255,255,255,0.04)' },
            ticks: { maxTicksLimit: 8, font: { size: 10 } }
          },
          y: {
            grid: { color: 'rgba(255,255,255,0.04)' },
            ticks: {
              font: { size: 10 },
              callback: v => '$' + (v >= 1e6 ? (v/1e6).toFixed(1) + 'M' : v >= 1e3 ? (v/1e3).toFixed(0) + 'K' : v)
            }
          }
        }
      }
    });
  }

  // ---- ALLOCATION DONUT ----
  function initAllocationChart() {
    destroyChart('allocation-chart');
    const canvas = document.getElementById('allocation-chart');
    if (!canvas) return;

    const alloc = D.getAllocation();
    charts['allocation-chart'] = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: alloc.map(a => a.label),
        datasets: [{
          data: alloc.map(a => a.value),
          backgroundColor: alloc.map(a => a.color),
          hoverBackgroundColor: alloc.map(a => a.color + 'cc'),
          borderWidth: 2,
          borderColor: '#0d1220',
          hoverOffset: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '72%',
        animation: { animateRotate: true, duration: 1000 },
        plugins: {
          legend: { display: false },
          tooltip: {
            ...TOOLTIP_STYLE,
            callbacks: {
              label: ctx => ` ${ctx.label}: $${ctx.raw.toLocaleString()} (${alloc[ctx.dataIndex].pct}%)`
            }
          }
        }
      }
    });

    // Render legend
    const legend = document.getElementById('allocation-legend');
    if (legend) {
      legend.innerHTML = alloc.slice(0, 6).map(a => `
        <div style="display:flex;align-items:center;justify-content:space-between;font-size:0.72rem;">
          <div style="display:flex;align-items:center;gap:0.4rem;">
            <div style="width:8px;height:8px;border-radius:50%;background:${a.color};flex-shrink:0"></div>
            <span style="color:var(--t-secondary)">${a.label}</span>
          </div>
          <span style="color:var(--t-primary);font-weight:600;font-family:var(--font-mono)">${a.pct}%</span>
        </div>
      `).join('');
    }
  }

  // ---- MARKET HEATMAP ----
  function initMarketHeatmap() {
    const container = document.getElementById('market-heatmap');
    if (!container) return;

    function renderHeatmap() {
      const data = D.getHeatmapData();
      container.innerHTML = data.map(s => {
        const isPos = s.chg >= 0;
        const intensity = Math.min(Math.abs(s.chg) / 4, 1);
        const bg = isPos
          ? `rgba(0, 245, 212, ${0.15 + intensity * 0.35})`
          : `rgba(239, 35, 60, ${0.15 + intensity * 0.35})`;
        return `
          <div class="heatmap-cell" style="background:${bg};border:1px solid ${bg.replace('rgb', 'rgb').replace(')', ', 0.6)')}">
            <div class="hm-sym">${s.sym}</div>
            <div class="hm-chg">${isPos ? '+' : ''}${s.chg.toFixed(2)}%</div>
          </div>
        `;
      }).join('');
    }

    renderHeatmap();
    setInterval(() => {
      // Update with slight random changes
      const cells = container.querySelectorAll('.hm-chg');
      cells.forEach(cell => {
        const current = parseFloat(cell.textContent);
        const newVal = current + D.rand(-0.2, 0.2);
        const isPos = newVal >= 0;
        cell.textContent = (isPos ? '+' : '') + newVal.toFixed(2) + '%';
        cell.style.color = isPos ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.9)';
      });
    }, 5000);
  }

  // ---- FRAUD DASHBOARD CHART ----
  function initFraudChart() {
    destroyChart('fraud-chart');
    const canvas = document.getElementById('fraud-chart');
    if (!canvas) return;

    const hist = D.getFraudStreamHistory(20);
    charts['fraud-chart'] = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: hist.dates.map(d => d.toLocaleTimeString('en-US', {hour: '2-digit', minute: '2-digit'})),
        datasets: [
          {
            label: 'Blocked',
            data: hist.blocked,
            backgroundColor: 'rgba(0,245,212,0.7)',
            borderRadius: 4
          },
          {
            label: 'Detected',
            data: hist.detected,
            backgroundColor: 'rgba(239,35,60,0.7)',
            borderRadius: 4
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 400 },
        plugins: {
          legend: { display: false },
          tooltip: { ...TOOLTIP_STYLE, mode: 'index' }
        },
        scales: {
          x: { stacked: true, grid: { display: false }, ticks: { maxTicksLimit: 5, font: { size: 10 } } },
          y: { stacked: true, grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { font: { size: 10 } } }
        }
      }
    });
  }

  // ---- SENTIMENT GAUGE ----
  function initSentimentGauge() {
    destroyChart('sentiment-gauge');
    const canvas = document.getElementById('sentiment-gauge');
    if (!canvas) return;

    const score = 72;
    charts['sentiment-gauge'] = new Chart(canvas, {
      type: 'doughnut',
      data: {
        datasets: [{
          data: [score, 100 - score],
          backgroundColor: ['#00f5d4', 'rgba(255,255,255,0.05)'],
          borderWidth: 0,
          hoverOffset: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '78%',
        rotation: -90,
        circumference: 180,
        animation: { duration: 1200 },
        plugins: {
          legend: { display: false },
          tooltip: { enabled: false }
        }
      }
    });

    // Render breakdown
    const breakdown = document.getElementById('sentiment-breakdown');
    if (breakdown) {
      const items = [
        { label: 'Bullish', value: 72, color: '#00f5d4' },
        { label: 'Neutral', value: 18, color: '#ff9f1c' },
        { label: 'Bearish', value: 10, color: '#ef233c' }
      ];
      breakdown.innerHTML = items.map(item => `
        <div class="sb-item">
          <span class="sb-label">${item.label}</span>
          <div class="sb-bar"><div class="sb-fill" style="width:${item.value}%;background:${item.color}"></div></div>
          <span class="sb-val">${item.value}%</span>
        </div>
      `).join('');
    }
  }

  // ---- EFFICIENT FRONTIER ----
  function initEfficientFrontierChart() {
    destroyChart('frontier-chart');
    const canvas = document.getElementById('frontier-chart');
    if (!canvas) return;

    const frontier = D.getEfficientFrontier();
    const current = NexusAI.getPortfolioPosition();
    const optimal = NexusAI.getOptimalPosition();

    charts['frontier-chart'] = new Chart(canvas, {
      type: 'scatter',
      data: {
        datasets: [
          {
            label: 'Efficient Frontier',
            data: frontier,
            borderColor: '#00f5d4',
            backgroundColor: 'rgba(0,245,212,0.08)',
            showLine: true,
            tension: 0.4,
            pointRadius: 0,
            borderWidth: 2
          },
          {
            label: 'Current Portfolio',
            data: [current],
            backgroundColor: '#f72585',
            borderColor: '#f72585',
            pointRadius: 8,
            pointHoverRadius: 10,
            borderWidth: 2
          },
          {
            label: 'AI Optimal',
            data: [optimal],
            backgroundColor: '#00f5d4',
            borderColor: '#00f5d4',
            pointRadius: 8,
            pointHoverRadius: 10,
            borderWidth: 2,
            pointStyle: 'star'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 800 },
        plugins: {
          legend: { display: false },
          tooltip: {
            ...TOOLTIP_STYLE,
            callbacks: {
              label: ctx => `${ctx.dataset.label}: Risk ${ctx.parsed.x.toFixed(1)}%, Return ${ctx.parsed.y.toFixed(1)}%`
            }
          }
        },
        scales: {
          x: {
            title: { display: true, text: 'Risk (Std Dev %)', font: { size: 10 } },
            grid: { color: 'rgba(255,255,255,0.04)' },
            ticks: { font: { size: 10 } }
          },
          y: {
            title: { display: true, text: 'Expected Return (%)', font: { size: 10 } },
            grid: { color: 'rgba(255,255,255,0.04)' },
            ticks: { font: { size: 10 } }
          }
        }
      }
    });
  }

  // ---- FRAUD STREAM CHART ----
  function initFraudStreamChart() {
    destroyChart('fraud-stream-chart');
    const canvas = document.getElementById('fraud-stream-chart');
    if (!canvas) return;

    const hist = D.getFraudStreamHistory(60);
    const ctx = canvas.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 0, 220);
    grad.addColorStop(0, 'rgba(239,35,60,0.3)');
    grad.addColorStop(1, 'rgba(239,35,60,0)');

    charts['fraud-stream-chart'] = new Chart(canvas, {
      type: 'line',
      data: {
        labels: hist.dates.map(d => d.toLocaleTimeString()),
        datasets: [
          {
            label: 'Blocked',
            data: hist.blocked,
            borderColor: '#00f5d4',
            backgroundColor: 'rgba(0,245,212,0.1)',
            borderWidth: 2,
            pointRadius: 0,
            tension: 0.4,
            fill: true
          },
          {
            label: 'Detected (Pending)',
            data: hist.detected,
            borderColor: '#ef233c',
            backgroundColor: grad,
            borderWidth: 2,
            pointRadius: 0,
            tension: 0.4,
            fill: true
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 400 },
        interaction: { mode: 'index' },
        plugins: {
          legend: { display: false },
          tooltip: { ...TOOLTIP_STYLE, mode: 'index' }
        },
        scales: {
          x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { maxTicksLimit: 8, font: { size: 10 } } },
          y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { font: { size: 10 } } }
        }
      }
    });

    // Live update
    let updateFraud = setInterval(() => {
      const fraudCanvas = document.getElementById('fraud-stream-chart');
      if (!fraudCanvas || !charts['fraud-stream-chart']) { clearInterval(updateFraud); return; }
      const c = charts['fraud-stream-chart'];
      c.data.datasets[0].data.push(D.randInt(12, 35));
      c.data.datasets[0].data.shift();
      c.data.datasets[1].data.push(D.randInt(2, 8));
      c.data.datasets[1].data.shift();
      c.data.labels.push(new Date().toLocaleTimeString());
      c.data.labels.shift();
      c.update('none');
    }, 3000);
  }

  // ---- FRAUD CATEGORIES ----
  function initFraudCategoriesChart() {
    destroyChart('fraud-categories-chart');
    const canvas = document.getElementById('fraud-categories-chart');
    if (!canvas) return;

    const cats = D.getFraudCategories();
    charts['fraud-categories-chart'] = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: cats.map(c => c.label),
        datasets: [{
          data: cats.map(c => c.value),
          backgroundColor: ['#00f5d4','#7b5ea7','#f72585','#ff9f1c','#4895ef','#06d6a0'],
          borderWidth: 2,
          borderColor: '#0d1220',
          hoverOffset: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '65%',
        animation: { duration: 800 },
        plugins: {
          legend: { display: true, position: 'bottom', labels: { font: { size: 10 }, padding: 10, boxWidth: 10 } },
          tooltip: { ...TOOLTIP_STYLE, callbacks: { label: ctx => ` ${ctx.label}: ${ctx.raw}%` } }
        }
      }
    });
  }

  // ---- SENTIMENT TIMELINE ----
  function initSentimentTimelineChart() {
    destroyChart('sentiment-timeline-chart');
    const canvas = document.getElementById('sentiment-timeline-chart');
    if (!canvas) return;

    const data = D.getSentimentData();
    const ctx = canvas.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 0, 200);
    grad.addColorStop(0, 'rgba(0,245,212,0.25)');
    grad.addColorStop(1, 'rgba(0,245,212,0)');

    charts['sentiment-timeline-chart'] = new Chart(canvas, {
      type: 'line',
      data: {
        labels: data.dates.map(d => d.toLocaleDateString('en-US', {month:'short',day:'numeric'})),
        datasets: [{
          data: data.timeline,
          borderColor: '#00f5d4',
          backgroundColor: grad,
          borderWidth: 2,
          pointRadius: 0,
          tension: 0.4,
          fill: true
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 600 },
        plugins: { legend: { display: false }, tooltip: { ...TOOLTIP_STYLE, callbacks: { label: ctx => ` Sentiment: ${ctx.raw.toFixed(1)}/100` } } },
        scales: {
          x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { maxTicksLimit: 6, font: { size: 10 } } },
          y: { min: 0, max: 100, grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { font: { size: 10 } } }
        }
      }
    });
  }

  // ---- SENTIMENT RADAR ----
  function initSentimentRadarChart() {
    destroyChart('sentiment-radar-chart');
    const canvas = document.getElementById('sentiment-radar-chart');
    if (!canvas) return;

    const data = D.getSentimentData();
    charts['sentiment-radar-chart'] = new Chart(canvas, {
      type: 'radar',
      data: {
        labels: ['Social Media', 'News', 'Analyst Reports', 'Options Flow', 'Insider Trading', 'Technical'],
        datasets: [{
          data: data.radarData,
          borderColor: '#7b5ea7',
          backgroundColor: 'rgba(123,94,167,0.2)',
          pointBackgroundColor: '#7b5ea7',
          pointRadius: 4,
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 800 },
        plugins: { legend: { display: false }, tooltip: { ...TOOLTIP_STYLE } },
        scales: {
          r: {
            grid: { color: 'rgba(255,255,255,0.06)' },
            angleLines: { color: 'rgba(255,255,255,0.06)' },
            ticks: { display: false },
            pointLabels: { font: { size: 10 }, color: 'rgba(240,244,255,0.6)' }
          }
        }
      }
    });
  }

  // ---- SPENDING CHART ----
  function initSpendingChart() {
    destroyChart('spending-chart');
    const canvas = document.getElementById('spending-chart');
    if (!canvas) return;

    const spending = D.getSpendingByCategory();
    charts['spending-chart'] = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: spending.map(s => s.label),
        datasets: [{
          data: spending.map(s => s.value),
          backgroundColor: spending.map(s => s.color),
          borderWidth: 2,
          borderColor: '#111827',
          hoverOffset: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '70%',
        animation: { duration: 800 },
        plugins: {
          legend: { display: true, position: 'right', labels: { font: { size: 10 }, padding: 8, boxWidth: 10 } },
          tooltip: { ...TOOLTIP_STYLE, callbacks: { label: ctx => ` ${ctx.label}: $${ctx.raw.toLocaleString()}` } }
        }
      }
    });
  }

  // ---- CASHFLOW CHART ----
  function initCashflowChart() {
    destroyChart('cashflow-chart');
    const canvas = document.getElementById('cashflow-chart');
    if (!canvas) return;

    const cf = D.getCashFlowData();
    charts['cashflow-chart'] = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: cf.labels,
        datasets: [
          {
            label: 'Inflows',
            data: cf.inflows,
            backgroundColor: 'rgba(0,245,212,0.8)',
            borderRadius: 6,
            borderSkipped: false
          },
          {
            label: 'Outflows',
            data: cf.outflows,
            backgroundColor: 'rgba(239,35,60,0.7)',
            borderRadius: 6,
            borderSkipped: false
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 600 },
        plugins: {
          legend: { display: true, position: 'top', labels: { font: { size: 10 }, boxWidth: 10, padding: 10 } },
          tooltip: {
            ...TOOLTIP_STYLE,
            callbacks: { label: ctx => ` ${ctx.dataset.label}: $${ctx.raw.toLocaleString()}` }
          }
        },
        scales: {
          x: { grid: { display: false }, ticks: { font: { size: 10 } } },
          y: {
            grid: { color: 'rgba(255,255,255,0.04)' },
            ticks: { font: { size: 10 }, callback: v => '$' + (v/1000).toFixed(0) + 'K' }
          }
        }
      }
    });
  }

  // ---- BUDGET CHART ----
  function initBudgetChart() {
    destroyChart('budget-chart');
    const canvas = document.getElementById('budget-chart');
    if (!canvas) return;

    const budget = D.getBudgetData();
    charts['budget-chart'] = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: budget.map(b => b.category),
        datasets: [
          {
            label: 'Budgeted',
            data: budget.map(b => b.budgeted),
            backgroundColor: 'rgba(123,94,167,0.6)',
            borderRadius: 4
          },
          {
            label: 'Actual',
            data: budget.map(b => b.actual),
            backgroundColor: budget.map(b => b.actual > b.budgeted ? 'rgba(239,35,60,0.8)' : 'rgba(0,245,212,0.8)'),
            borderRadius: 4
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 600 },
        plugins: {
          legend: { display: true, position: 'top', labels: { font: { size: 10 }, boxWidth: 10, padding: 8 } },
          tooltip: { ...TOOLTIP_STYLE, callbacks: { label: ctx => ` ${ctx.dataset.label}: $${ctx.raw.toLocaleString()}` } }
        },
        scales: {
          x: { grid: { display: false }, ticks: { font: { size: 9 } } },
          y: {
            grid: { color: 'rgba(255,255,255,0.04)' },
            ticks: { font: { size: 10 }, callback: v => '$' + (v/1000).toFixed(0) + 'K' }
          }
        }
      }
    });
  }

  // ---- SAVINGS PROJECTION CHART ----
  function initSavingsChart() {
    destroyChart('savings-chart');
    const canvas = document.getElementById('savings-chart');
    if (!canvas) return;

    const data = D.getSavingsProjection();
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const ctx = canvas.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 0, 200);
    grad.addColorStop(0, 'rgba(0,245,212,0.3)');
    grad.addColorStop(1, 'rgba(0,245,212,0)');

    charts['savings-chart'] = new Chart(canvas, {
      type: 'line',
      data: {
        labels: months,
        datasets: [
          {
            label: 'AI Projected Savings',
            data: data.projected,
            borderColor: '#00f5d4',
            backgroundColor: grad,
            borderWidth: 2.5,
            pointRadius: 3,
            tension: 0.4,
            fill: true
          },
          {
            label: 'Target',
            data: data.target,
            borderColor: '#7b5ea7',
            backgroundColor: 'transparent',
            borderWidth: 1.5,
            borderDash: [5, 5],
            pointRadius: 0,
            tension: 0.4,
            fill: false
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 600 },
        plugins: {
          legend: { display: true, position: 'top', labels: { font: { size: 10 }, boxWidth: 10, padding: 8 } },
          tooltip: { ...TOOLTIP_STYLE, callbacks: { label: ctx => ` ${ctx.dataset.label}: $${ctx.raw.toLocaleString()}` } }
        },
        scales: {
          x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { font: { size: 10 } } },
          y: {
            grid: { color: 'rgba(255,255,255,0.04)' },
            ticks: { font: { size: 10 }, callback: v => '$' + (v/1000).toFixed(0) + 'K' }
          }
        }
      }
    });
  }

  // ---- COMPLIANCE CHARTS ----
  function initComplianceCharts() {
    destroyChart('compliance-chart');
    const canvas = document.getElementById('compliance-chart');
    if (!canvas) return;

    const data = D.generateTimeSeries(12, 88, 0.03, 0.005).map(v => Math.min(100, v));
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

    charts['compliance-chart'] = new Chart(canvas, {
      type: 'line',
      data: {
        labels: months,
        datasets: [{
          data,
          borderColor: '#4895ef',
          backgroundColor: 'rgba(72,149,239,0.1)',
          borderWidth: 2,
          pointRadius: 3,
          tension: 0.4,
          fill: true
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 600 },
        plugins: { legend: { display: false }, tooltip: { ...TOOLTIP_STYLE, callbacks: { label: ctx => ` Compliance Score: ${ctx.raw.toFixed(1)}%` } } },
        scales: {
          x: { grid: { display: false }, ticks: { font: { size: 10 } } },
          y: { min: 80, max: 100, grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { font: { size: 10 } } }
        }
      }
    });

    destroyChart('compliance-risk-chart');
    const canvas2 = document.getElementById('compliance-risk-chart');
    if (!canvas2) return;

    const compliance = D.getComplianceData();
    charts['compliance-risk-chart'] = new Chart(canvas2, {
      type: 'radar',
      data: {
        labels: compliance.map(c => c.framework),
        datasets: [{
          data: compliance.map(c => c.score),
          borderColor: '#4895ef',
          backgroundColor: 'rgba(72,149,239,0.15)',
          pointBackgroundColor: '#4895ef',
          pointRadius: 4,
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 800 },
        plugins: { legend: { display: false }, tooltip: { ...TOOLTIP_STYLE, callbacks: { label: ctx => ` ${ctx.label}: ${ctx.raw}%` } } },
        scales: {
          r: {
            min: 80, max: 100,
            grid: { color: 'rgba(255,255,255,0.06)' },
            angleLines: { color: 'rgba(255,255,255,0.06)' },
            ticks: { display: false },
            pointLabels: { font: { size: 10 }, color: 'rgba(240,244,255,0.6)' }
          }
        }
      }
    });
  }

  // ---- ESG CHARTS ----
  function initESGCharts() {
    destroyChart('esg-chart');
    const canvas = document.getElementById('esg-chart');
    if (!canvas) return;

    const esg = D.getESGData();
    charts['esg-chart'] = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: esg.holdings.map(h => h.sym),
        datasets: [{
          data: esg.holdings.map(h => h.esg),
          backgroundColor: esg.holdings.map(h => h.esg >= 80 ? 'rgba(0,245,212,0.8)' : h.esg >= 60 ? 'rgba(255,159,28,0.8)' : 'rgba(239,35,60,0.8)'),
          borderRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 600 },
        plugins: { legend: { display: false }, tooltip: { ...TOOLTIP_STYLE, callbacks: { label: ctx => ` ESG Score: ${ctx.raw}/100` } } },
        scales: {
          x: { grid: { display: false }, ticks: { font: { size: 10 } } },
          y: { min: 0, max: 100, grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { font: { size: 10 } } }
        }
      }
    });

    destroyChart('esg-radar-chart');
    const canvas2 = document.getElementById('esg-radar-chart');
    if (!canvas2) return;

    charts['esg-radar-chart'] = new Chart(canvas2, {
      type: 'radar',
      data: {
        labels: ['Carbon Footprint', 'Water Usage', 'Diversity', 'Labor Practices', 'Board Independence', 'Transparency'],
        datasets: [{
          data: [82, 76, 88, 71, 84, 79],
          borderColor: '#06d6a0',
          backgroundColor: 'rgba(6,214,160,0.15)',
          pointBackgroundColor: '#06d6a0',
          pointRadius: 4,
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 800 },
        plugins: { legend: { display: false }, tooltip: { ...TOOLTIP_STYLE } },
        scales: {
          r: {
            min: 50, max: 100,
            grid: { color: 'rgba(255,255,255,0.06)' },
            angleLines: { color: 'rgba(255,255,255,0.06)' },
            ticks: { display: false },
            pointLabels: { font: { size: 9 }, color: 'rgba(240,244,255,0.6)' }
          }
        }
      }
    });
  }

  // ---- MONTE CARLO ----
  function initMonteCarlo() {
    destroyChart('monte-carlo-chart');
    const canvas = document.getElementById('monte-carlo-chart');
    if (!canvas) return;

    const riskData = D.getRiskData();
    const colors = ['#00f5d4','#7b5ea7','#f72585','#ff9f1c','#4895ef','#06d6a0','#ffd60a','#ef233c'];
    const labels = Array.from({length: 180}, (_, i) => i + 1);

    charts['monte-carlo-chart'] = new Chart(canvas, {
      type: 'line',
      data: {
        labels,
        datasets: riskData.monteCarloSeries.map((series, i) => ({
          data: series,
          borderColor: colors[i % colors.length],
          backgroundColor: 'transparent',
          borderWidth: 1,
          pointRadius: 0,
          tension: 0.3,
          opacity: 0.6
        }))
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 1000 },
        interaction: { mode: 'nearest', intersect: false },
        plugins: { legend: { display: false }, tooltip: { enabled: false } },
        scales: {
          x: {
            grid: { color: 'rgba(255,255,255,0.04)' },
            ticks: { maxTicksLimit: 6, font: { size: 10 }, callback: v => 'Day ' + v }
          },
          y: {
            grid: { color: 'rgba(255,255,255,0.04)' },
            ticks: { font: { size: 10 }, callback: v => '$' + (v/1e6).toFixed(2) + 'M' }
          }
        }
      }
    });
  }

  // ---- PREDICTION CHART ----
  function initPredictionChart(horizon='7d') {
    destroyChart('prediction-chart');
    const canvas = document.getElementById('prediction-chart');
    if (!canvas) return;

    const pred = D.getPredictionData(horizon);
    const histCount = pred.historical.length;
    const predCount = pred.predicted.length;

    const allLabels = [
      ...pred.histDates.map(d => d.toLocaleDateString('en-US', {month:'short',day:'numeric'})),
      ...pred.predDates.slice(1).map(d => d.toLocaleDateString('en-US', {month:'short',day:'numeric'}))
    ];

    const ctx = canvas.getContext('2d');
    const gradUpper = ctx.createLinearGradient(0, 0, 0, 220);
    gradUpper.addColorStop(0, 'rgba(123,94,167,0.2)');
    gradUpper.addColorStop(1, 'rgba(123,94,167,0)');

    charts['prediction-chart'] = new Chart(canvas, {
      type: 'line',
      data: {
        labels: allLabels,
        datasets: [
          {
            label: 'Historical',
            data: [...pred.historical, ...Array(predCount - 1).fill(null)],
            borderColor: '#00f5d4',
            backgroundColor: 'rgba(0,245,212,0.05)',
            borderWidth: 2,
            pointRadius: 0,
            tension: 0.4,
            fill: true
          },
          {
            label: 'AI Prediction',
            data: [...Array(histCount - 1).fill(null), pred.historical[histCount - 1], ...pred.predicted.slice(1)],
            borderColor: '#7b5ea7',
            backgroundColor: 'transparent',
            borderWidth: 2.5,
            borderDash: [6, 3],
            pointRadius: 0,
            tension: 0.4,
            fill: false
          },
          {
            label: 'Upper Band',
            data: [...Array(histCount - 1).fill(null), pred.historical[histCount - 1], ...pred.upper.slice(1)],
            borderColor: 'rgba(123,94,167,0.4)',
            backgroundColor: gradUpper,
            borderWidth: 1,
            borderDash: [3, 3],
            pointRadius: 0,
            tension: 0.4,
            fill: '+1'
          },
          {
            label: 'Lower Band',
            data: [...Array(histCount - 1).fill(null), pred.historical[histCount - 1], ...pred.lower.slice(1)],
            borderColor: 'rgba(123,94,167,0.4)',
            backgroundColor: 'transparent',
            borderWidth: 1,
            borderDash: [3, 3],
            pointRadius: 0,
            tension: 0.4,
            fill: false
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 800 },
        plugins: {
          legend: { display: false },
          tooltip: {
            ...TOOLTIP_STYLE,
            callbacks: {
              label: ctx => ctx.raw !== null ? ` ${ctx.dataset.label}: $${ctx.raw.toLocaleString('en-US', {maximumFractionDigits: 0})}` : null,
              filter: item => item.raw !== null
            }
          }
        },
        scales: {
          x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { maxTicksLimit: 8, font: { size: 10 } } },
          y: {
            grid: { color: 'rgba(255,255,255,0.04)' },
            ticks: { font: { size: 10 }, callback: v => '$' + (v/1e6).toFixed(2) + 'M' }
          }
        }
      }
    });
  }

  // ---- CANDLESTICK SIMULATION (line OHLC style) ----
  function initCandlestickChart(sym='NVDA') {
    destroyChart('candlestick-chart');
    const canvas = document.getElementById('candlestick-chart');
    if (!canvas) return;

    const data = D.getCandlestickData(sym, 60);

    charts['candlestick-chart'] = new Chart(canvas, {
      type: 'line',
      data: {
        labels: data.map(d => d.t.toLocaleTimeString('en-US', {hour:'2-digit',minute:'2-digit'})),
        datasets: [
          {
            label: 'Close',
            data: data.map(d => d.c),
            borderColor: '#00f5d4',
            backgroundColor: 'rgba(0,245,212,0.05)',
            borderWidth: 2,
            pointRadius: 0,
            tension: 0.2,
            fill: true
          },
          {
            label: 'High',
            data: data.map(d => d.h),
            borderColor: 'rgba(0,245,212,0.3)',
            backgroundColor: 'transparent',
            borderWidth: 1,
            borderDash: [2, 2],
            pointRadius: 0,
            tension: 0.2,
            fill: false
          },
          {
            label: 'Low',
            data: data.map(d => d.l),
            borderColor: 'rgba(239,35,60,0.3)',
            backgroundColor: 'transparent',
            borderWidth: 1,
            borderDash: [2, 2],
            pointRadius: 0,
            tension: 0.2,
            fill: false
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 400 },
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            ...TOOLTIP_STYLE,
            callbacks: {
              label: ctx => ` ${ctx.dataset.label}: $${ctx.raw.toFixed(2)}`
            }
          }
        },
        scales: {
          x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { maxTicksLimit: 8, font: { size: 10 } } },
          y: {
            grid: { color: 'rgba(255,255,255,0.04)' },
            ticks: { font: { size: 10 }, callback: v => '$' + v.toFixed(2) }
          }
        }
      }
    });
  }

  // ---- VOLUME CHART ----
  function initVolumeChart(sym='NVDA') {
    destroyChart('volume-chart');
    const canvas = document.getElementById('volume-chart');
    if (!canvas) return;

    const data = D.getCandlestickData(sym, 30);
    const avgVol = data.reduce((a, d) => a + d.v, 0) / data.length;

    charts['volume-chart'] = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: data.map(d => d.t.toLocaleTimeString('en-US', {hour:'2-digit',minute:'2-digit'})),
        datasets: [{
          data: data.map(d => d.v),
          backgroundColor: data.map(d => d.v > avgVol * 1.5 ? 'rgba(247,37,133,0.8)' : d.c >= d.o ? 'rgba(0,245,212,0.6)' : 'rgba(239,35,60,0.6)'),
          borderRadius: 3
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 400 },
        plugins: { legend: { display: false }, tooltip: { ...TOOLTIP_STYLE, callbacks: { label: ctx => ` Volume: ${(ctx.raw/1e6).toFixed(2)}M` } } },
        scales: {
          x: { grid: { display: false }, ticks: { maxTicksLimit: 6, font: { size: 10 } } },
          y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { font: { size: 10 }, callback: v => (v/1e6).toFixed(0) + 'M' } }
        }
      }
    });
  }

  // ---- CORRELATION MATRIX ----
  function initCorrelationMatrix() {
    const container = document.getElementById('correlation-matrix');
    if (!container) return;

    const { assets, matrix } = D.getCorrelationMatrix();

    function corrColor(val) {
      if (val >= 0.8) return 'rgba(0,245,212,0.8)';
      if (val >= 0.6) return 'rgba(0,245,212,0.4)';
      if (val >= 0.4) return 'rgba(123,94,167,0.4)';
      if (val >= 0.2) return 'rgba(255,159,28,0.3)';
      return 'rgba(239,35,60,0.3)';
    }

    let html = '';
    // Header row
    html += '<div class="cm-cell" style="background:transparent;font-weight:700;color:var(--t-muted);font-size:0.62rem"></div>';
    assets.forEach(a => { html += `<div class="cm-cell" style="background:transparent;font-weight:700;color:var(--t-muted);font-size:0.65rem">${a}</div>`; });
    // Data rows
    matrix.forEach((row, i) => {
      html += `<div class="cm-cell" style="background:transparent;font-weight:700;color:var(--t-muted);font-size:0.65rem">${assets[i]}</div>`;
      row.forEach((val, j) => {
        html += `<div class="cm-cell" style="background:${corrColor(val)};color:rgba(255,255,255,0.9)">${val.toFixed(2)}</div>`;
      });
    });

    container.style.gridTemplateColumns = `repeat(${assets.length + 1}, 1fr)`;
    container.innerHTML = html;
  }

  // ---- PUBLIC ----
  return {
    initSparklines,
    initPortfolioChart,
    initAllocationChart,
    initMarketHeatmap,
    initFraudChart,
    initSentimentGauge,
    initEfficientFrontierChart,
    initFraudStreamChart,
    initFraudCategoriesChart,
    initSentimentTimelineChart,
    initSentimentRadarChart,
    initSpendingChart,
    initCashflowChart,
    initBudgetChart,
    initSavingsChart,
    initComplianceCharts,
    initESGCharts,
    initMonteCarlo,
    initPredictionChart,
    initCandlestickChart,
    initVolumeChart,
    initCorrelationMatrix,
    destroyChart
  };
})();
