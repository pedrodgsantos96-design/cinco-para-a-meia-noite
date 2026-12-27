// Guarda o jogo no aparelho: da segunda vez abre rápido e até sem internet.
// Os arquivos grandes levam a versão no nome, então nunca se misturam com os de outra versão.
const GAVETA = 'cinco-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys()
	.then(todas => Promise.all(todas.filter(g => g.startsWith('cinco-') && g !== GAVETA).map(g => caches.delete(g))))
	.then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
	const u = new URL(e.request.url);
	if (e.request.method !== 'GET' || u.origin !== location.origin) return;
	const grande = /\/jogo-/.test(u.pathname);
	e.respondWith(caches.open(GAVETA).then(async g => {
		const busca = async () => {
			const r = await fetch(e.request);
			if (r.status === 200) e.waitUntil(g.put(e.request, r.clone()).catch(() => {}));
			return r;
		};
		const tem = await g.match(e.request);
		if (grande) return tem || busca();
		return busca().catch(erro => { if (tem) return tem; throw erro; });
	}));
});
