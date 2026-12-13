window.fetchServerInfo = function() {
    return fetch('https://speed.cloudflare.com/meta', { mode: 'cors', credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(10000) })
        .then(r => {
            if (!r.ok) throw new Error('Metadata unavailable');
            return r.json();
        })
        .then(data => ({
            location: data.colo?.iata || 'CF',
            server: data.colo?.city || 'CF Edge',
            clientIp: data.clientIp || '--',
            isp: data.asOrganization || 'Cloudflare'
        }))
        .catch(() => ({ location: 'CF', server: 'Unavailable', clientIp: '--', isp: 'Unknown' }));
};

window.updateServerDisplay = function(info) {
    if (!info) return;
    const locEl = document.getElementById('serverLocation');
    const serverEl = document.getElementById('serverPop');
    const clientEl = document.getElementById('clientIp');
    const ispEl = document.getElementById('serverIsp');
    if (locEl) locEl.textContent = info.location || '--';
    if (serverEl) serverEl.textContent = info.server || '--';
    if (clientEl) clientEl.textContent = info.clientIp || '--';
    if (ispEl) ispEl.textContent = info.isp || 'Unknown';
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.fetchServerInfo().then(info => {
            window.updateServerDisplay(info);
            const el = document.getElementById('serverInfo');
            if (el) el.classList.replace('opacity-0', 'opacity-100');
        });
    });
} else {
    window.fetchServerInfo().then(info => {
        window.updateServerDisplay(info);
        const el = document.getElementById('serverInfo');
        if (el) el.classList.replace('opacity-0', 'opacity-100');
    });
}