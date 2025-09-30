import { DEBUG } from '@/constants/env';
import { useState, useEffect, useCallback, useRef } from 'react';

export interface VideoPerformanceMetrics {
	// Real-time video metrics
	currentBitrate: number; // Mbps
	averageBitrate: number; // Mbps
	bufferHealth: number; // seconds
	stallEvents: number;
	rebufferTime: number; // total seconds spent rebuffering

	// Quality metrics
	droppedFrames: number;
	totalFrames: number;
	frameDropRate: number; // percentage

	// Network-derived metrics
	effectiveSpeed: number; // Mbps based on actual video performance
	qualityScore: number; // 0-100 based on overall performance

	// Timestamps
	sessionDuration: number; // seconds
	lastUpdate: number;
}

export function useVideoPerformanceMonitor(videoElement: HTMLVideoElement | null, isActive: boolean) {
	const [metrics, setMetrics] = useState<VideoPerformanceMetrics>({
		currentBitrate: 0,
		averageBitrate: 0,
		bufferHealth: 0,
		stallEvents: 0,
		rebufferTime: 0,
		droppedFrames: 0,
		totalFrames: 0,
		frameDropRate: 0,
		effectiveSpeed: 0,
		qualityScore: 0,
		sessionDuration: 0,
		lastUpdate: Date.now(),
	});

	const sessionStartRef = useRef<number>(Date.now());
	const lastBufferCheckRef = useRef<number>(0);
	const stallStartRef = useRef<number | null>(null);
	const bitrateHistoryRef = useRef<number[]>([]);
	const bufferHistoryRef = useRef<number[]>([]);

	// Calculate effective network speed based on video performance
	const calculateEffectiveSpeed = useCallback((currentBitrate: number, bufferHealth: number, stallEvents: number): number => {
		// Base speed on current bitrate
		let effectiveSpeed = currentBitrate;

		// Adjust based on buffer health
		if (bufferHealth < 2) {
			effectiveSpeed *= 0.7; // Reduce if buffer is low
		} else if (bufferHealth > 10) {
			effectiveSpeed *= 1.2; // Increase if buffer is healthy
		}

		// Penalize for stall events
		const stallPenalty = Math.max(0, 1 - (stallEvents * 0.1));
		effectiveSpeed *= stallPenalty;

		return Math.max(0, effectiveSpeed);
	}, []);

	// Calculate quality score based on multiple factors
	const calculateQualityScore = useCallback((metrics: VideoPerformanceMetrics): number => {
		let score = 100;

		// Penalize for stalls (major impact)
		score -= metrics.stallEvents * 15;

		// Penalize for rebuffering time
		score -= (metrics.rebufferTime / metrics.sessionDuration) * 30;

		// Penalize for frame drops
		score -= metrics.frameDropRate * 20;

		// Penalize for low buffer health
		if (metrics.bufferHealth < 2) {
			score -= 20;
		} else if (metrics.bufferHealth < 5) {
			score -= 10;
		}

		// Bonus for consistent bitrate
		const bitrateVariance = bitrateHistoryRef.current.length > 1 ?
			Math.sqrt(bitrateHistoryRef.current.reduce((sum, rate, i, arr) => {
				const avg = arr.reduce((a, b) => a + b) / arr.length;
				return sum + Math.pow(rate - avg, 2);
			}, 0) / bitrateHistoryRef.current.length) : 0;

		if (bitrateVariance < 0.5) {
			score += 10; // Bonus for stable bitrate
		};

		return Math.max(0, Math.min(100, score));
	}, []);

	// Monitor video performance
	useEffect(() => {
		if (!videoElement || !isActive) return;

		const monitorPerformance = () => {
			try {
				const currentTime = Date.now();
				const sessionDuration = (currentTime - sessionStartRef.current) / 1000;

				// Get buffer information
				let bufferHealth = 0;
				if (videoElement.buffered.length > 0) {
					const currentVideoTime = videoElement.currentTime;
					const bufferedEnd = videoElement.buffered.end(videoElement.buffered.length - 1);
					bufferHealth = Math.max(0, bufferedEnd - currentVideoTime);
				};

				// Detect stalls (when video should be playing but isn't progressing)
				const isStalled = !videoElement.paused && !videoElement.ended &&
					videoElement.readyState < 3 && bufferHealth < 0.1;

				let newStallEvents = metrics.stallEvents;
				let newRebufferTime = metrics.rebufferTime;

				if (isStalled && stallStartRef.current === null) {
					// Stall started
					stallStartRef.current = currentTime;
					newStallEvents += 1;
					DEBUG && console.log('📹 [VIDEO-PERF] Stall detected, total stalls:', newStallEvents);
				} else if (!isStalled && stallStartRef.current !== null) {
					// Stall ended
					const stallDuration = (currentTime - stallStartRef.current) / 1000;
					newRebufferTime += stallDuration;
					stallStartRef.current = null;
					DEBUG && console.log('📹 [VIDEO-PERF] Stall ended, duration:', stallDuration.toFixed(2) + 's');
				}

				// Estimate current bitrate based on buffer fill rate
				const bufferFillRate = bufferHealth - lastBufferCheckRef.current;
				const timeDelta = 1; // 1 second interval
				let currentBitrate = 0;

				if (bufferFillRate > 0 && videoElement.videoWidth && videoElement.videoHeight) {
					// Rough bitrate estimation based on resolution and buffer fill
					const pixelsPerSecond = videoElement.videoWidth * videoElement.videoHeight * 30; // Assume 30fps
					const estimatedBitsPerPixel = 0.1; // Conservative estimate
					currentBitrate = (pixelsPerSecond * estimatedBitsPerPixel) / 1000000; // Convert to Mbps

					// Adjust based on buffer fill rate
					currentBitrate *= Math.max(0.5, Math.min(2, bufferFillRate + 1));
				}

				// Update bitrate history
				if (currentBitrate > 0) {
					bitrateHistoryRef.current.push(currentBitrate);
					if (bitrateHistoryRef.current.length > 30) { // Keep last 30 measurements
						bitrateHistoryRef.current.shift();
					}
				}

				// Update buffer history
				bufferHistoryRef.current.push(bufferHealth);
				if (bufferHistoryRef.current.length > 30) {
					bufferHistoryRef.current.shift();
				}

				// Calculate average bitrate
				const averageBitrate = bitrateHistoryRef.current.length > 0 ?
					bitrateHistoryRef.current.reduce((a, b) => a + b) / bitrateHistoryRef.current.length : 0;

				// Get frame drop information (if available)
				let droppedFrames = 0;
				let totalFrames = 0;
				let frameDropRate = 0;

				if ('getVideoPlaybackQuality' in videoElement) {
					const quality = (videoElement as any).getVideoPlaybackQuality();
					droppedFrames = quality.droppedVideoFrames || 0;
					totalFrames = quality.totalVideoFrames || 0;
					frameDropRate = totalFrames > 0 ? (droppedFrames / totalFrames) * 100 : 0;
				}

				// Calculate effective speed and quality score
				const effectiveSpeed = calculateEffectiveSpeed(currentBitrate, bufferHealth, newStallEvents);

				const newMetrics: VideoPerformanceMetrics = {
					currentBitrate,
					averageBitrate,
					bufferHealth,
					stallEvents: newStallEvents,
					rebufferTime: newRebufferTime,
					droppedFrames,
					totalFrames,
					frameDropRate,
					effectiveSpeed,
					qualityScore: 0, // Will be calculated below
					sessionDuration,
					lastUpdate: currentTime,
				};

				newMetrics.qualityScore = calculateQualityScore(newMetrics);

				setMetrics(newMetrics);
				lastBufferCheckRef.current = bufferHealth;

				// Log performance summary every 10 seconds
				if (sessionDuration > 0 && Math.floor(sessionDuration) % 10 === 0) {
					DEBUG && console.log('📹 [VIDEO-PERF] Performance summary:', {
						effectiveSpeed: effectiveSpeed.toFixed(2) + ' Mbps',
						qualityScore: newMetrics.qualityScore.toFixed(0) + '/100',
						stallEvents: newStallEvents,
						bufferHealth: bufferHealth.toFixed(1) + 's',
						frameDropRate: frameDropRate.toFixed(2) + '%',
					});
				};

			} catch (error) {
				DEBUG && console.error('📹 [VIDEO-PERF] Monitoring error:', error);
			}
		}

		// Monitor every second
		const interval = setInterval(monitorPerformance, 1000);

		// Initial measurement
		monitorPerformance();

		return () => {
			clearInterval(interval);
		}
	}, [videoElement, isActive, metrics.stallEvents, metrics.rebufferTime, calculateEffectiveSpeed, calculateQualityScore]);

	// Reset metrics when video changes
	useEffect(() => {
		sessionStartRef.current = Date.now();
		stallStartRef.current = null;
		lastBufferCheckRef.current = 0;
		bitrateHistoryRef.current = [];
		bufferHistoryRef.current = [];

		setMetrics({
			currentBitrate: 0,
			averageBitrate: 0,
			bufferHealth: 0,
			stallEvents: 0,
			rebufferTime: 0,
			droppedFrames: 0,
			totalFrames: 0,
			frameDropRate: 0,
			effectiveSpeed: 0,
			qualityScore: 0,
			sessionDuration: 0,
			lastUpdate: Date.now(),
		});
	}, [videoElement]);

	return {
		metrics,
		// Helper functions
		getNetworkSpeedEstimate: () => metrics.effectiveSpeed,
		getQualityAssessment: () => {
			if (metrics.qualityScore >= 90) return 'excellent'
			if (metrics.qualityScore >= 75) return 'good'
			if (metrics.qualityScore >= 60) return 'fair'
			return 'poor'
		},
		isPerformingWell: () => metrics.qualityScore >= 75 && metrics.stallEvents < 2,
	}
}
