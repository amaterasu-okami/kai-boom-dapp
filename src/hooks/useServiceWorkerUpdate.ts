import { useEffect, useState } from 'react';

export function useServiceWorkerUpdate() {
	const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null);
	const [showReload, setShowReload] = useState(false);

	useEffect(() => {
		if ('serviceWorker' in navigator) {
			// Register service worker update handler
			navigator.serviceWorker.ready.then((registration) => {
				// Check for updates every 30 seconds in production
				if (process.env.NODE_ENV === 'production') {
					setInterval(() => {
						registration.update();
					}, 30000);
				};

				// Handle new service worker waiting
				const handleWaiting = () => {
					if (registration.waiting) {
						setWaitingWorker(registration.waiting);
						setShowReload(true);
					}
				};

				// Check if already waiting
				if (registration.waiting) {
					handleWaiting();
				};

				// Listen for new service workers
				registration.addEventListener('updatefound', () => {
					const newWorker = registration.installing;
					if (newWorker) {
						newWorker.addEventListener('statechange', () => {
							if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
								handleWaiting();
							}
						});
					}
				});
			});

			// Handle controller change (new service worker activated)
			let refreshing = false
			navigator.serviceWorker.addEventListener('controllerchange', () => {
				if (!refreshing) {
					refreshing = true;
					window.location.reload();
				}
			});
		}
	}, [])

	const updateServiceWorker = () => {
		if (waitingWorker) {
			// Tell waiting service worker to skip waiting
			waitingWorker.postMessage({ type: 'SKIP_WAITING' });
		};
	};

	return {
		showReload,
		updateServiceWorker,
	}
}
