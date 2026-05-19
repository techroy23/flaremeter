const SpeedTest = window.SpeedTest;

let engine = null;
let historyChart = null;
let GAUGE_MAX = 100;

const gaugeConfig = {
    size: 200,
    needleLength: 85,
    needleWidth: 4,
    minValue: 0,
    maxValue: () => GAUGE_MAX,
    startAngle: -135,
    endAngle: 135,
    ticks: 10
};

const latencyData = [];
const jitterData = [];

function createGauge(containerId, color) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';
    
    const width = gaugeConfig.size;
    const height = gaugeConfig.size;
    const radius = width / 2 - 10;

    const svg = d3.select(container)
        .append('svg')
        .attr('width', width)
        .attr('height', height)
        .attr('viewBox', `0 0 ${width} ${height}`);

    const g = svg.append('g')
        .attr('transform', `translate(${width / 2}, ${height / 2})`);

    const valueScale = d3.scaleLinear()
        .domain([gaugeConfig.minValue, GAUGE_MAX])
        .range([gaugeConfig.startAngle, gaugeConfig.endAngle]);

    const backgroundArc = d3.arc()
        .innerRadius(radius - 12)
        .outerRadius(radius)
        .startAngle((gaugeConfig.startAngle * Math.PI) / 180)
        .endAngle((gaugeConfig.endAngle * Math.PI) / 180);

    g.append('path')
        .attr('d', backgroundArc)
        .attr('fill', '#1e293b');

    const tickGroup = g.append('g').attr('class', 'ticks');
    const labelGroup = g.append('g').attr('class', 'labels');

    const needleGroup = g.append('g')
        .attr('class', 'needle-group')
        .attr('transform', `rotate(${gaugeConfig.startAngle})`);

    needleGroup.append('path')
        .attr('d', `M ${-gaugeConfig.needleWidth / 2} 0 L 0 ${-gaugeConfig.needleLength} L ${gaugeConfig.needleWidth / 2} 0 L 0 8 Z`)
        .attr('fill', color);

    needleGroup.append('circle')
        .attr('r', 6)
        .attr('fill', '#0f172a')
        .attr('stroke', color)
        .attr('stroke-width', 2);

    function updateTicks() {
        const ticks = 10;
        const tickValues = d3.range(ticks + 1).map(d => (d / ticks) * GAUGE_MAX);
        
        tickGroup.selectAll('.tick-line').remove();
        tickGroup.selectAll('.tick-line')
            .data(tickValues)
            .enter()
            .append('line')
            .attr('class', 'tick-line')
            .attr('x1', d => Math.cos((valueScale(d) - 90) * Math.PI / 180) * (radius + 5))
            .attr('y1', d => Math.sin((valueScale(d) - 90) * Math.PI / 180) * (radius + 5))
            .attr('x2', d => Math.cos((valueScale(d) - 90) * Math.PI / 180) * (radius + (d % 2 === 0 ? 16 : 12)))
            .attr('y2', d => Math.sin((valueScale(d) - 90) * Math.PI / 180) * (radius + (d % 2 === 0 ? 16 : 12)))
            .attr('stroke', '#475569')
            .attr('stroke-width', d => d % 2 === 0 ? 2 : 1);

        labelGroup.selectAll('.tick-label').remove();
        labelGroup.selectAll('.tick-label')
            .data(tickValues.filter((_, i) => i % 2 === 0))
            .enter()
            .append('text')
            .attr('class', 'tick-label')
            .attr('x', d => Math.cos((valueScale(d) - 90) * Math.PI / 180) * (radius - 28))
            .attr('y', d => Math.sin((valueScale(d) - 90) * Math.PI / 180) * (radius - 28))
            .attr('text-anchor', 'middle')
            .attr('dominant-baseline', 'middle')
            .attr('fill', '#94a3b8')
            .attr('font-size', '11px')
            .attr('font-weight', '500')
            .text(d => Math.round(d));
    }

    updateTicks();

    return { svg, g, needleGroup, valueScale, updateTicks, color, containerId };
}

let downloadGauge, uploadGauge;

function createChart(containerId, lineColor, label) {
    const container = document.getElementById(containerId);
    if (!container) return null;

    const containerWidth = 140;
    const height = 40;
    const margin = { top: 2, right: 2, bottom: 14, left: 2 };
    const innerWidth = containerWidth - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    const svg = d3.select(container)
        .append('svg')
        .attr('width', '100%')
        .attr('height', height)
        .attr('viewBox', `0 0 ${containerWidth} ${height}`)
        .attr('preserveAspectRatio', 'xMidYMid meet');

    const g = svg.append('g')
        .attr('transform', `translate(${margin.left}, ${margin.top})`);

    const xScale = d3.scaleLinear()
        .domain([0, 1])
        .range([0, innerWidth]);

    const yScale = d3.scaleLinear()
        .domain([0, 100])
        .range([innerHeight, 0]);

    const line = d3.line()
        .x((d, i) => xScale(i))
        .y(d => yScale(Math.min(d, 100)))
        .curve(d3.curveMonotoneX);

    g.append('path')
        .attr('class', 'data-line')
        .attr('fill', 'none')
        .attr('stroke', lineColor)
        .attr('stroke-width', 1.5)
        .attr('opacity', 0.8);

    g.append('circle')
        .attr('class', 'current-dot')
        .attr('r', 2.5)
        .attr('fill', lineColor)
        .attr('cx', innerWidth)
        .attr('cy', innerHeight / 2);

    g.append('text')
        .attr('class', 'min-label')
        .attr('x', 2)
        .attr('y', innerHeight + 11)
        .attr('fill', '#64748b')
        .attr('font-size', '7px')
        .attr('font-family', 'monospace');

    g.append('text')
        .attr('class', 'max-label')
        .attr('x', innerWidth - 2)
        .attr('y', innerHeight + 11)
        .attr('text-anchor', 'end')
        .attr('fill', '#64748b')
        .attr('font-size', '7px')
        .attr('font-family', 'monospace');

    return {
        g,
        xScale,
        yScale,
        line,
        innerWidth: innerWidth,
        update: function(data) {
            if (data.length === 0) return;

            const maxVal = Math.max(...data, 1);
            yScale.domain([0, maxVal * 1.2]);
            
            const dataLen = Math.max(data.length, 1);
            xScale.domain([0, dataLen - 1]);
            xScale.range([0, this.innerWidth]);

            g.select('.data-line')
                .datum(data)
                .attr('d', line);

            const currentVal = data[data.length - 1];
            g.select('.current-dot')
                .attr('cx', xScale(data.length - 1))
                .attr('cy', yScale(currentVal));

            g.select('.min-label')
                .text(`min: ${Math.min(...data).toFixed(0)}`);

            g.select('.max-label')
                .text(`max: ${Math.max(...data).toFixed(0)}`);
        }
    };
}

let downloadChart, uploadChart;

function initGauges() {
    downloadGauge = createGauge('downloadGauge', '#22c55e');
    uploadGauge = createGauge('uploadGauge', '#3b82f6');
    downloadChart = createChart('downloadChart', '#f59e0b', 'Latency');
    uploadChart = createChart('uploadChart', '#8b5cf6', 'Jitter');
}

function formatSpeedMbps(bps) {
    return (bps / 1e6).toFixed(2);
}

function getSpeedUnit(bps) {
    if (bps >= 1e9) return 'Gbps';
    if (bps >= 1e6) return 'Mbps';
    if (bps >= 1e3) return 'kbps';
    return 'bps';
}

function formatSpeed(bps) {
    if (bps == null) return '--';
    const kbps = bps / 1e3;
    const mbps = bps / 1e6;
    const gbps = bps / 1e9;
    const tbps = bps / 1e12;
    
    if (tbps >= 1) return tbps.toFixed(2);
    if (gbps >= 1) return gbps.toFixed(2);
    if (mbps >= 1) return mbps.toFixed(1);
    return kbps.toFixed(0);
}

function formatLatency(ms) {
    if (ms == null) return '--';
    return ms.toFixed(0);
}

function formatDate(timestamp) {
    const date = new Date(timestamp);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function initChart() {
    const ctx = document.getElementById('historyChart').getContext('2d');
    historyChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [
                {
                    label: 'Download',
                    data: [],
                    borderColor: '#22c55e',
                    backgroundColor: 'rgba(34, 197, 94, 0.1)',
                    fill: true,
                    tension: 0.4,
                    pointRadius: 0,
                    pointHoverRadius: 4
                },
                {
                    label: 'Upload',
                    data: [],
                    borderColor: '#3b82f6',
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    fill: true,
                    tension: 0.4,
                    pointRadius: 0,
                    pointHoverRadius: 4
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { intersect: false, mode: 'index' },
            plugins: {
                legend: {
                    position: 'top',
                    labels: { color: '#64748b', font: { size: 11 }, boxWidth: 12 }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { color: '#1e293b' },
                    ticks: { color: '#64748b', font: { size: 10 }, callback: v => v + ' Mbps' }
                },
                x: {
                    grid: { color: '#1e293b' },
                    ticks: { color: '#64748b', font: { size: 10 }, maxRotation: 0 }
                }
            }
        }
    });
}

function loadHistory() {
    let history = [];
    try {
        history = JSON.parse(localStorage.getItem('speedtest_history') || '[]');
    } catch (e) {
        localStorage.removeItem('speedtest_history');
    }
    renderResultsList(history);
    updateChart(history);
}

function updateChart(history) {
    if (!historyChart) return;
    
    const last10 = history.slice(0, 10).reverse();
    historyChart.data.labels = last10.map(h => formatDate(h.timestamp));
    historyChart.data.datasets[0].data = last10.map(h => parseFloat(formatSpeedMbps(h.download)));
    historyChart.data.datasets[1].data = last10.map(h => parseFloat(formatSpeedMbps(h.upload)));
    historyChart.update();
}

function renderResultsList(history) {
    const container = document.getElementById('resultsList');
    if (history.length === 0) {
        container.innerHTML = '<div class="text-slate-600 text-center py-8 text-sm">No tests performed yet</div>';
        return;
    }

    container.innerHTML = history.slice(0, 5).map((item, i) => `
        <div class="bg-slate-800/50 rounded-xl p-3 border border-slate-700/30 ${i === 0 ? 'ring-1 ring-emerald-500/30' : ''}">
            <div class="text-xs text-slate-500 mb-2">${formatDate(item.timestamp)}</div>
            <div class="grid grid-cols-4 gap-2 text-center">
                <div>
                    <div class="text-xl font-bold text-green-400">${formatSpeed(item.download)}</div>
                    <div class="text-[10px] text-slate-500">${getSpeedUnit(item.download)} ↓</div>
                </div>
                <div>
                    <div class="text-xl font-bold text-blue-400">${formatSpeed(item.upload)}</div>
                    <div class="text-[10px] text-slate-500">${getSpeedUnit(item.upload)} ↑</div>
                </div>
                <div>
                    <div class="text-xl font-bold text-amber-400">${formatLatency(item.latency)}</div>
                    <div class="text-[10px] text-slate-500">Ping</div>
                </div>
                <div>
                    <div class="text-xl font-bold text-violet-400">${formatLatency(item.jitter)}</div>
                    <div class="text-[10px] text-slate-500">Jitter</div>
                </div>
            </div>
        </div>
    `).join('');
}

function saveResult(summary) {
    let history = [];
    try {
        history = JSON.parse(localStorage.getItem('speedtest_history') || '[]');
    } catch (e) {
        history = [];
    }
    history.unshift({
        download: summary.download,
        upload: summary.upload,
        latency: summary.latency,
        jitter: summary.jitter,
        timestamp: Date.now()
    });
    try {
        localStorage.setItem('speedtest_history', JSON.stringify(history.slice(0, 50)));
    } catch (e) {
        // Storage might be full or disabled
    }
}

function updateResults(results) {
    const summary = results.getSummary();
    
    document.getElementById('downloadSpeed').textContent = formatSpeed(summary.download);
    document.getElementById('downloadUnit').textContent = getSpeedUnit(summary.download);
    document.getElementById('uploadSpeed').textContent = formatSpeed(summary.upload);
    document.getElementById('uploadUnit').textContent = getSpeedUnit(summary.upload);
    document.getElementById('latencyVal').textContent = formatLatency(summary.latency);
    document.getElementById('jitterVal').textContent = formatLatency(summary.jitter);

    latencyData.push(summary.latency);
    jitterData.push(summary.jitter);

    updateGaugeNeedle(downloadGauge, parseFloat(formatSpeed(summary.download)));
    updateGaugeNeedle(uploadGauge, parseFloat(formatSpeed(summary.upload)));

    if (downloadChart) downloadChart.update(latencyData);
    if (uploadChart) uploadChart.update(jitterData);
}

function resetGauges() {
    latencyData.length = 0;
    jitterData.length = 0;
    GAUGE_MAX = 100;

    downloadGauge.needleGroup.attr('transform', `rotate(${gaugeConfig.startAngle})`);
    uploadGauge.needleGroup.attr('transform', `rotate(${gaugeConfig.startAngle})`);

    downloadGauge.valueScale.domain([0, GAUGE_MAX]);
    downloadGauge.updateTicks();
    uploadGauge.valueScale.domain([0, GAUGE_MAX]);
    uploadGauge.updateTicks();

    if (downloadChart) downloadChart.update([]);
    if (uploadChart) uploadChart.update([]);
}

function expandGaugeIfNeeded(value) {
    if (value > GAUGE_MAX * 0.85) {
        GAUGE_MAX = Math.ceil(value * 1.2);
        GAUGE_MAX = Math.ceil(GAUGE_MAX / 100) * 100;
        if (downloadGauge) {
            downloadGauge.valueScale.domain([0, GAUGE_MAX]);
            downloadGauge.updateTicks();
        }
        if (uploadGauge) {
            uploadGauge.valueScale.domain([0, GAUGE_MAX]);
            uploadGauge.updateTicks();
        }
    }
}

function updateGaugeNeedle(gaugeObj, value) {
    if (!gaugeObj || !gaugeObj.needleGroup || value == null) return;
    expandGaugeIfNeeded(value);
    const clampedValue = Math.min(Math.max(value, 0), GAUGE_MAX);
    const angle = gaugeObj.valueScale(clampedValue);
    if (typeof angle !== 'number' || isNaN(angle)) return;
    gaugeObj.needleGroup
        .transition()
        .duration(600)
        .delay(50)
        .ease(d3.easeCubicOut)
        .attr('transform', `rotate(${angle})`);
}

let currentServerInfo = { location: '--', isp: 'Cloudflare', pop: '--' };

window.startTest = function() {
    if (engine && engine.isRunning) return;

    const startBtn = document.getElementById('startBtn');
    startBtn.disabled = true;
    startBtn.textContent = 'Testing...';
    resetGauges();

    document.getElementById('downloadSpeed').textContent = '--';
    document.getElementById('uploadSpeed').textContent = '--';
    document.getElementById('latencyVal').textContent = '--';
    document.getElementById('jitterVal').textContent = '--';

    const serverInfoEl = document.getElementById('serverInfo');
    serverInfoEl.classList.remove('opacity-0');
    serverInfoEl.classList.add('opacity-100');
    
    const serverPopEl = document.getElementById('serverPop');
    if (serverPopEl && serverPopEl.textContent === '--') serverPopEl.textContent = '...';

    fetchServerInfo().then(info => {
        currentServerInfo = info;
        updateServerDisplay(info);
    });

    engine = new SpeedTest({
        autoStart: true,
        measurements: [
            { type: 'latency', numPackets: 1 },
            { type: 'download', bytes: 1e5, count: 1, bypassMinDuration: true },
            { type: 'latency', numPackets: 20 },
            { type: 'download', bytes: 1e5, count: 9 },
            { type: 'download', bytes: 1e6, count: 8 },
            { type: 'upload', bytes: 1e5, count: 8 },
            { type: 'upload', bytes: 1e6, count: 6 },
            { type: 'download', bytes: 1e7, count: 6 },
            { type: 'upload', bytes: 1e7, count: 4 },
            { type: 'download', bytes: 2.5e7, count: 4 },
            { type: 'upload', bytes: 2.5e7, count: 4 },
            { type: 'download', bytes: 1e8, count: 3 },
            { type: 'upload', bytes: 5e7, count: 3 },
            { type: 'download', bytes: 2.5e8, count: 2 }
        ]
    });

    engine.onResultsChange = ({ type }) => {
        updateResults(engine.results);
    };

    engine.onFinish = (results) => {
        const summary = results.getSummary();
        
        saveResult(summary);
        updateResults(results);
        
        loadHistory();

        startBtn.disabled = false;
        startBtn.textContent = 'Run Test';
    };

    engine.onError = (e) => {
        const serverPopEl = document.getElementById('serverPop');
        if (serverPopEl) serverPopEl.textContent = 'Error';
        startBtn.disabled = false;
        startBtn.textContent = 'Run Test';
    };
};

window.clearHistory = function() {
    localStorage.removeItem('speedtest_history');
    loadHistory();
    resetGauges();
    document.getElementById('downloadSpeed').textContent = '--';
    document.getElementById('uploadSpeed').textContent = '--';
    document.getElementById('latencyVal').textContent = '--';
    document.getElementById('jitterVal').textContent = '--';
};

document.addEventListener('DOMContentLoaded', () => {
    initGauges();
    initChart();
    loadHistory();
});