import { DEBUG } from '@/constants/env';
import { useState, useEffect, useCallback } from 'react';

export interface NetworkInfo {
	// Basic connectivity
	isOnline: boolean;
	connectionType: string;
	effectiveType: '4g' | '3g' | '2g' | 'slow-2g' | 'unknown';

	// Speed and quality metrics
	downlink: number; // Mbps
	rtt: number; // Round trip time in ms
	saveData: boolean;

	// Custom measurements
	downloadSpeed: number; // Measured in Mbps
	uploadSpeed: number; // Measured in Mbps
	latency: number; // Ping in ms
	jitter: number; // Network stability
	packetLoss: number; // Percentage

	// Quality assessment
	quality: 'excellent' | 'good' | 'fair' | 'poor' | 'offline';
	recommendation: string;

	// Timestamps
	lastUpdated: number;
	measurementCount: number;
}

export interface NetworkStats {
	averageSpeed: number;
	peakSpeed: number;
	lowestSpeed: number;
	stabilityScore: number; // 0-100
	reliabilityScore: number; // 0-100
}

export function useNetworkDetector() {
	const [networkInfo, setNetworkInfo] = useState<NetworkInfo>({
		isOnline: true,
		connectionType: 'unknown',
		effectiveType: 'unknown',
		downlink: 0,
		rtt: 0,
		saveData: false,
		downloadSpeed: 0,
		uploadSpeed: 0,
		latency: 0,
		jitter: 0,
		packetLoss: 0,
		quality: 'unknown' as any,
		recommendation: 'Detecting network...',
		lastUpdated: Date.now(),
		measurementCount: 0,
	})

	const [networkStats, setNetworkStats] = useState<NetworkStats>({
		averageSpeed: 0,
		peakSpeed: 0,
		lowestSpeed: Infinity,
		stabilityScore: 0,
		reliabilityScore: 0,
	})

	const [isDetecting, setIsDetecting] = useState<boolean>(false);
	const [detectionHistory, setDetectionHistory] = useState<number[]>([]);

	// Measure download speed using your actual video infrastructure
	const measureDownloadSpeed = useCallback(async (): Promise<number> => {
		try {
			DEBUG && console.log('📡 [NETWORK] Starting speed test with your actual video CDN...')

			// Your actual video URLs for testing
			const testVideoUrls = [
				'https://vn-searchengine1.s3.ap-east-1.amazonaws.com/video/XE2DjGlogAA.mp4',
				'https://vn-searchengine1.s3.ap-east-1.amazonaws.com/video/lF90HiL_x4E.mp4',
				'https://vn-searchengine1.s3.ap-east-1.amazonaws.com/video/5VhmJaKV10c.mp4',
			]

			// Test different chunk sizes from your actual videos
			const chunkTests = [
				{ size: 1024 * 1024, label: '1MB chunk' },     // 1MB
				{ size: 2048 * 1024, label: '2MB chunk' },     // 2MB
				{ size: 4096 * 1024, label: '4MB chunk' },     // 4MB
			]

			const results: { size: number; speed: number; duration: number; source: string }[] = []

			// Test with actual video chunks from your CDN
			for (let i = 0; i < chunkTests.length; i++) {
				const test = chunkTests[i];
				const videoUrl = testVideoUrls[i % testVideoUrls.length]; // Rotate through videos

				try {
					DEBUG && console.log(`📡 [NETWORK] Testing ${test.label} from your video CDN...`);

					const startTime = performance.now();

					// Use Range header to download specific chunk size from actual video
					const response = await fetch(videoUrl, {
						method: 'GET',
						headers: {
							'Range': `bytes=0-${test.size - 1}`, // Download first N bytes
							'Cache-Control': 'no-cache',
							'Pragma': 'no-cache',
						}
					});

					if (!response.ok && response.status !== 206) { // 206 = Partial Content
						DEBUG && console.warn(`📡 [NETWORK] ${test.label} test failed: ${response.status}`);
						continue;
					};

					// Read the response as a stream to simulate video streaming
					const reader = response.body?.getReader();
					if (!reader) continue;

					let totalBytes = 0;
					let chunks = 0;

					while (true) {
						const { done, value } = await reader.read();
						if (done) break;

						totalBytes += value?.length || 0;
						chunks++;

						// Simulate video decoding overhead
						if (chunks % 20 === 0) {
							await new Promise(resolve => setTimeout(resolve, 2)); // Small delay for video processing
						}
					}

					const endTime = performance.now();
					const duration = (endTime - startTime) / 1000; // seconds
					const speedMbps = (totalBytes * 8) / (duration * 1000000); // Convert bytes to Mbps

					if (speedMbps > 0 && speedMbps < 1000) { // Sanity check
						results.push({
							size: test.size,
							speed: speedMbps,
							duration,
							source: videoUrl.split('/').pop() || 'unknown',
						});
						DEBUG && console.log(`📡 [NETWORK] ${test.label}: ${speedMbps.toFixed(2)} Mbps (${duration.toFixed(2)}s) from ${videoUrl.split('/').pop()}`);
					}

				} catch (testError) {
					DEBUG && console.error(`📡 [NETWORK] ${test.label} failed:`, testError);
					continue;
				}
			}

			if (results.length === 0) {
				DEBUG && console.warn('📡 [NETWORK] All video CDN tests failed, falling back to generic test');
				return await fallbackSpeedTest();
			}

			// Calculate weighted average (larger chunks are more representative)
			const totalWeight = results.reduce((sum, r) => sum + r.size, 0);
			const weightedSpeed = results.reduce((sum, r) => sum + (r.speed * r.size), 0) / totalWeight;

			DEBUG && console.log('📡 [NETWORK] Video CDN speed test complete:', {
				results: results.map(r => ({
					size: `${(r.size / 1024 / 1024).toFixed(1)}MB`,
					speed: `${r.speed.toFixed(2)} Mbps`,
					duration: `${r.duration.toFixed(2)}s`,
					source: r.source
				})),
				weightedAverage: weightedSpeed.toFixed(2) + ' Mbps',
				cdnRegion: 'ap-east-1 (Hong Kong)',
				testMethod: 'Range requests on actual videos',
			});

			return weightedSpeed;
		} catch (error) {
			DEBUG && console.error('📡 [NETWORK] Video CDN speed test failed, using fallback:', error);
			return await fallbackSpeedTest();
		}
	}, []);

	// Fallback speed test for when main test fails
	const fallbackSpeedTest = useCallback(async (): Promise<number> => {
		try {
			DEBUG && console.log('📡 [NETWORK] Running fallback speed test...');

			const startTime = performance.now();
			const response = await fetch('https://httpbin.org/bytes/512000', {
				cache: 'no-cache',
				headers: { 'Cache-Control': 'no-cache' }
			});

			if (!response.ok) return 0;

			await response.blob();
			const endTime = performance.now();

			const duration = (endTime - startTime) / 1000;
			const speedMbps = (500 * 8) / (duration * 1000); // 500KB to Mbps

			DEBUG && console.log('📡 [NETWORK] Fallback test result:', speedMbps.toFixed(2) + ' Mbps');
			return speedMbps;

		} catch (error) {
			DEBUG && console.error('📡 [NETWORK] Fallback test failed:', error);
			return 0;
		}
	}, []);

	// Measure latency using your actual infrastructure
	const measureLatency = useCallback(async (): Promise<{ latency: number; jitter: number }> => {
		try {
			const pings: number[] = [];
			const pingCount = 3; // Conservative ping count

			// Test endpoints for your actual infrastructure
			const testEndpoints = [
				{
					url: 'https://api.vn.com/search_web/search/video/query',
					name: 'VN API',
					method: 'HEAD',
				},
				{
					url: 'https://vn-searchengine1.s3.ap-east-1.amazonaws.com/video/XE2DjGlogAA.mp4',
					name: 'Video CDN (S3)',
					method: 'HEAD'
				},
			];

			for (const endpoint of testEndpoints) {
				for (let i = 0; i < pingCount; i++) {
					try {
						const startTime = performance.now();

						// Use HEAD request for minimal data transfer
						await fetch(endpoint.url, {
							method: endpoint.method,
							cache: 'no-cache',
							headers: {
								'Cache-Control': 'no-cache',
								'Pragma': 'no-cache'
							}
						});

						const endTime = performance.now();
						const latency = endTime - startTime;
						pings.push(latency);

						DEBUG && console.log(`📡 [NETWORK] Ping to ${endpoint.name}: ${latency.toFixed(2)}ms`);

						// Small delay between pings
						await new Promise(resolve => setTimeout(resolve, 300));
					} catch (pingError) {
						DEBUG && console.warn(`📡 [NETWORK] Ping failed for ${endpoint.name}:`, pingError);
						continue;
					}
				}
			}

			if (pings.length === 0) {
				console.warn('📡 [NETWORK] All latency tests failed');
				return {
					latency: 0,
					jitter: 0,
				};
			};

			const averageLatency = pings.reduce((a, b) => a + b) / pings.length;
			const jitter = Math.sqrt(
				pings.reduce((sum, ping) => sum + Math.pow(ping - averageLatency, 2), 0) / pings.length
			);

			DEBUG && console.log('📡 [NETWORK] Latency test complete:', {
				averageLatency: averageLatency.toFixed(2) + 'ms',
				jitter: jitter.toFixed(2) + 'ms',
				pings: pings.map(p => p.toFixed(2) + 'ms'),
				testEndpoints: testEndpoints.map(e => e.name)
			});

			return {
				latency: averageLatency,
				jitter,
			};
		} catch (error) {
			DEBUG && console.warn('📡 [NETWORK] Latency test failed:', error);
			return {
				latency: 0,
				jitter: 0,
			};
		}
	}, []);

	// Assess network quality based on metrics
	const assessNetworkQuality = useCallback((info: Partial<NetworkInfo>): { quality: NetworkInfo['quality']; recommendation: string } => {
		if (!info.isOnline) {
			return {
				quality: 'offline',
				recommendation: '❌ No internet connection',
			};
		};

		const speed = info.downloadSpeed || info.downlink || 0
		const latency = info.latency || info.rtt || 0

		if (speed >= 10 && latency < 50) {
			return {
				quality: 'excellent',
				recommendation: '🚀 Perfect for 4K video streaming',
			};
		} else if (speed >= 5 && latency < 100) {
			return {
				quality: 'good',
				recommendation: '✅ Great for HD video streaming',
			};
		} else if (speed >= 1.5 && latency < 200) {
			return {
				quality: 'fair',
				recommendation: '⚠️ Good for SD video, may buffer occasionally',
			};
		} else {
			return {
				quality: 'poor',
				recommendation: '🐌 Consider switching to data saver mode',
			};
		}
	}, []);

	// Comprehensive network detection
	const detectNetwork = useCallback(async () => {
		if (isDetecting) return;

		setIsDetecting(true);
		DEBUG && console.log('📡 [NETWORK] Starting comprehensive network detection...');

		try {
			// Get basic browser network info
			const connection = (navigator as any).connection || (navigator as any).mozConnection || (navigator as any).webkitConnection;

			// Measure actual performance
			const [downloadSpeed, { latency, jitter }] = await Promise.all([
				measureDownloadSpeed(),
				measureLatency(),
			]);

			// Update detection history
			setDetectionHistory(prev => [...prev.slice(-9), downloadSpeed]); // Keep last 10 measurements

			const newInfo: NetworkInfo = {
				isOnline: navigator.onLine,
				connectionType: connection?.type || 'unknown',
				effectiveType: connection?.effectiveType || 'unknown',
				downlink: connection?.downlink || downloadSpeed,
				rtt: connection?.rtt || latency,
				saveData: connection?.saveData || false,
				downloadSpeed,
				uploadSpeed: 0, // Would need separate test
				latency,
				jitter,
				packetLoss: 0, // Would need separate test
				quality: 'good',
				recommendation: '',
				lastUpdated: Date.now(),
				measurementCount: networkInfo.measurementCount + 1,
			};

			// Assess quality
			const assessment = assessNetworkQuality(newInfo);
			newInfo.quality = assessment.quality;
			newInfo.recommendation = assessment.recommendation;

			setNetworkInfo(newInfo);

			// Update stats
			setNetworkStats(prev => {
				const speeds = [...detectionHistory, downloadSpeed].filter(s => s > 0);
				return {
					averageSpeed: speeds.reduce((a, b) => a + b, 0) / speeds.length || 0,
					peakSpeed: Math.max(prev.peakSpeed, downloadSpeed),
					lowestSpeed: Math.min(prev.lowestSpeed === Infinity ? downloadSpeed : prev.lowestSpeed, downloadSpeed),
					stabilityScore: Math.max(0, 100 - (jitter * 2)), // Lower jitter = higher stability
					reliabilityScore: Math.max(0, 100 - (latency / 10)), // Lower latency = higher reliability
				}
			});

			DEBUG && console.log('📡 [NETWORK] Detection complete:', newInfo);
		} catch (error) {
			DEBUG && console.error('📡 [NETWORK] Detection failed:', error);
			setNetworkInfo(prev => ({
				...prev,
				quality: 'poor',
				recommendation: '❌ Network detection failed',
				lastUpdated: Date.now(),
			}));
		} finally {
			setIsDetecting(false);
		}
	}, [isDetecting, measureDownloadSpeed, measureLatency, assessNetworkQuality, networkInfo.measurementCount, detectionHistory]);

	// Get basic network info without data usage
	const getBasicNetworkInfo = useCallback(() => {
		const connection = (navigator as any).connection || (navigator as any).mozConnection || (navigator as any).webkitConnection;

		return {
			isOnline: navigator.onLine,
			connectionType: connection?.type || 'unknown',
			effectiveType: connection?.effectiveType || '4g',
			downlink: connection?.downlink || 0,
			rtt: connection?.rtt || 0,
			saveData: connection?.saveData || false,
		}
	}, []);

	// Manual-only detection to save user data
	useEffect(() => {
		// Only get basic browser network info on mount (no speed test)
		const basicInfo = getBasicNetworkInfo();
		setNetworkInfo(prev => ({
			...prev,
			...basicInfo,
			quality: 'fair' as const,
			recommendation: '📱 Tap "Test" to check your video streaming speed',
			lastUpdated: Date.now(),
		}));

		DEBUG && console.log('📡 [NETWORK] Basic network info loaded (no data used)');

		const handleOnline = () => {
			console.log('📡 [NETWORK] Connection restored')
			const basicInfo = getBasicNetworkInfo();
			setNetworkInfo(prev => ({
				...prev,
				...basicInfo,
				quality: 'fair' as const,
				recommendation: '📱 Tap "Test" to check your video streaming speed',
				lastUpdated: Date.now(),
			}));
		};

		const handleOffline = () => {
			console.log('📡 [NETWORK] Connection lost')
			setNetworkInfo(prev => ({
				...prev,
				isOnline: false,
				quality: 'offline',
				recommendation: '❌ No internet connection',
				lastUpdated: Date.now(),
			}));
		};

		window.addEventListener('online', handleOnline);
		window.addEventListener('offline', handleOffline);

		// No automatic speed testing to save user data
		// Users must manually trigger tests

		return () => {
			window.removeEventListener('online', handleOnline);
			window.removeEventListener('offline', handleOffline);
		};
	}, [getBasicNetworkInfo]);

	return {
		networkInfo,
		networkStats,
		isDetecting,
		detectNetwork,
		detectionHistory,
	}
}
