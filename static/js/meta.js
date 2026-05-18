window.fetchServerInfo = function() {
    return fetch('https://speed.cloudflare.com/meta', { mode: 'cors', credentials: 'omit' })
        .then(r => r.json())
        .then(data => ({
            location: data.colo?.iata || 'CF',
            isp: data.asOrganization || 'Cloudflare',
            pop: data.colo?.city || data.colo?.region || 'Unknown'
        }))
        .catch(() => ({ location: 'CF', isp: 'Cloudflare', pop: 'Unavailable' }));
};

window.updateServerDisplay = function(info) {
    if (!info) return;
    const locEl = document.getElementById('serverLocation');
    const popEl = document.getElementById('serverPop');
    if (locEl) locEl.textContent = info.location || '--';
    if (popEl) popEl.textContent = info.pop || '--';
};

window.fetchServerInfo().then(info => {
    window.updateServerDisplay(info);
    const el = document.getElementById('serverInfo');
    if (el) el.classList.replace('opacity-0', 'opacity-100');
});