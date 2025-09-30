import { useState } from 'react';
import { useNetworkDetector } from '@/hooks/useNetworkDetector';
import { DEBUG } from '@/constants/env';

interface NetworkStatusProps {
	showInProduction?: boolean;
	position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'custom';
	compact?: boolean;
}

export function NetworkStatus({
	showInProduction = true,
	position = 'top-right',
	compact = false
}: NetworkStatusProps) {
	const [isExpanded, setIsExpanded] = useState<boolean>(false);
	const [showDetails, setShowDetails] = useState<boolean>(false); // Start collapsed for compact mode

	const { networkInfo, networkStats, isDetecting, detectNetwork, detectionHistory } = useNetworkDetector();

	// Only show in development mode
	if (!DEBUG) {
		return null;
	};

	const getQualityColor = (quality: string) => {
		switch (quality) {
			case 'excellent': return 'text-green-400 bg-green-500/20 border-green-500/30';
			case 'good': return 'text-blue-400 bg-blue-500/20 border-blue-500/30';
			case 'fair': return 'text-yellow-400 bg-yellow-500/20 border-yellow-500/30';
			case 'poor': return 'text-red-400 bg-red-500/20 border-red-500/30';
			case 'offline': return 'text-gray-400 bg-gray-500/20 border-gray-500/30';
			default: return 'text-gray-400 bg-gray-500/20 border-gray-500/30';
		};
	};

	const getQualityIcon = (quality: string) => {
		switch (quality) {
			case 'excellent': return '🚀';
			case 'good': return '✅';
			case 'fair': return '⚠️';
			case 'poor': return '🐌';
			case 'offline': return '❌';
			default: return '📡';
		};
	};

	const getConnectionIcon = (type: string) => {
		switch (type) {
			case 'wifi': return '📶';
			case 'cellular': return '📱';
			case 'ethernet': return '🔌';
			case 'bluetooth': return '🔵';
			default: return '🌐';
		};
	};

	const positionClasses = {
		'top-left': 'top-4 left-4',
		'top-right': 'top-4 right-4',
		'bottom-left': 'bottom-4 left-4',
		'bottom-right': 'bottom-4 right-4',
		'custom': '', // No positioning classes for custom
	};

	const formatSpeed = (speed: number) => {
		if (speed >= 1000) return `${(speed / 1000).toFixed(1)}Gbps`;
		if (speed >= 1) return `${speed.toFixed(1)}Mbps`;
		return `${(speed * 1000).toFixed(0)}Kbps`;
	};

	const formatLatency = (latency: number) => {
		return `${Math.round(latency)}ms`;
	};

	if (compact) {
		return (
			<div className={position === 'custom' ? '' : `fixed ${positionClasses[position]} z-50`}>
				{/* Ultra Compact Badge */}
				<button
					onClick={() => setIsExpanded(!isExpanded)}
					className={`flex items-center gap-1 px-2 py-1 rounded-md border backdrop-blur-sm transition-all text-xs font-medium ${getQualityColor(networkInfo.quality)}`}
				>
					<span className="text-xs">{getQualityIcon(networkInfo.quality)}</span>
					<span>{formatSpeed(networkInfo.downloadSpeed || networkInfo.downlink)}</span>
					{isDetecting ? (
						<div className="w-2.5 h-2.5 border border-current border-t-transparent rounded-full animate-spin"></div>
					) : (
						<svg
							className={`w-3 h-3 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
							fill="none"
							stroke="currentColor"
							viewBox="0 0 24 24"
						>
							<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
						</svg>
					)}
				</button>

				{/* Expanded Panel */}
				{isExpanded && (
					<div className="absolute top-full right-0 mt-1 bg-black/95 backdrop-blur-sm border border-gray-700 rounded-lg p-3 text-white w-64 z-50 shadow-xl">
						{/* Header */}
						<div className="flex items-center justify-between mb-2">
							<div className="flex items-center gap-1.5">
								<span className="text-sm">{getQualityIcon(networkInfo.quality)}</span>
								<span className="text-sm font-medium">Network</span>
							</div>
							<div className="flex items-center gap-1">
								<button
									onClick={() => setShowDetails(!showDetails)}
									className="text-xs px-1.5 py-0.5 bg-gray-700 hover:bg-gray-600 rounded transition-colors"
								>
									{showDetails ? '−' : '+'}
								</button>
								<button
									onClick={detectNetwork}
									disabled={isDetecting}
									className="text-xs px-1.5 py-0.5 bg-blue-600 hover:bg-blue-700 rounded transition-colors disabled:opacity-50"
									title="Test network speed (uses ~7MB data)"
								>
									{isDetecting ? '...' : 'Test'}
								</button>
							</div>
						</div>

						{/* Main Stats */}
						<div className="grid grid-cols-2 gap-2 mb-2">
							<div>
								<div className="text-gray-400 text-xs">Speed</div>
								<div className="text-sm font-bold text-green-400">
									{formatSpeed(networkInfo.downloadSpeed || networkInfo.downlink)}
								</div>
							</div>
							<div>
								<div className="text-gray-400 text-xs">Latency</div>
								<div className="text-sm font-bold text-blue-400">
									{formatLatency(networkInfo.latency || networkInfo.rtt)}
								</div>
							</div>
						</div>

						{/* Quality */}
						<div className={`p-1.5 rounded text-xs mb-2 ${getQualityColor(networkInfo.quality)}`}>
							<div className="font-medium">{networkInfo.quality.toUpperCase()}</div>
							<div className="opacity-90 text-xs">{networkInfo.recommendation}</div>
						</div>

						{/* Detailed Stats */}
						{showDetails && (
							<div className="pt-2 border-t border-gray-700 space-y-2">
								{/* Data Usage Warning */}
								<div className="text-xs p-2 bg-orange-500/10 border border-orange-500/20 rounded">
									<div className="text-orange-400 font-medium mb-1">⚠️ Data Usage</div>
									<div className="text-orange-300">
										Speed tests use ~7MB data (1MB + 2MB + 4MB chunks from your video CDN)
									</div>
								</div>

								{/* CDN Info */}
								<div className="text-xs">
									<div className="text-blue-400 font-medium mb-1">📹 Video CDN</div>
									<div className="space-y-0.5">
										<div className="flex justify-between">
											<span className="text-gray-400">CDN:</span>
											<span>AWS S3</span>
										</div>
										<div className="flex justify-between">
											<span className="text-gray-400">Region:</span>
											<span>Hong Kong</span>
										</div>
										<div className="flex justify-between">
											<span className="text-gray-400">Quality:</span>
											<span className={
												networkInfo.downloadSpeed >= 25 ? 'text-green-400' :
													networkInfo.downloadSpeed >= 10 ? 'text-blue-400' :
														networkInfo.downloadSpeed >= 5 ? 'text-yellow-400' : 'text-red-400'
											}>
												{networkInfo.downloadSpeed >= 25 ? '4K' :
													networkInfo.downloadSpeed >= 10 ? '1080p' :
														networkInfo.downloadSpeed >= 5 ? '720p' :
															networkInfo.downloadSpeed >= 1.5 ? '480p' : '360p'}
											</span>
										</div>
									</div>
								</div>

								{/* Connection Details */}
								<div className="grid grid-cols-2 gap-2 text-xs">
									<div>
										<span className="text-gray-400">Type:</span>
										<span className="ml-1">{networkInfo.effectiveType.toUpperCase()}</span>
									</div>
									<div>
										<span className="text-gray-400">Status:</span>
										<span className="ml-1">{networkInfo.isOnline ? '🟢' : '🔴'}</span>
									</div>
								</div>

								{/* Speed History */}
								{detectionHistory.length > 1 && (
									<div className="text-xs">
										<div className="text-gray-400 mb-1">History</div>
										<div className="flex items-end gap-0.5 h-6">
											{detectionHistory.slice(-12).map((speed, i) => (
												<div
													key={i}
													className="bg-blue-500 rounded-sm flex-1 min-w-[1px]"
													style={{
														height: `${Math.max(8, (speed / Math.max(...detectionHistory)) * 100)}%`
													}}
													title={`${speed.toFixed(1)} Mbps`}
												/>
											))}
										</div>
									</div>
								)}
							</div>
						)}
					</div>
				)}
			</div>
		)
	}

	return (
		<div className={position === 'custom' ? '' : `fixed ${positionClasses[position]} z-50`}>
			<div className={`bg-black/90 backdrop-blur-sm border border-gray-700 rounded-lg p-3 text-white transition-all ${isExpanded ? 'w-80' : 'w-72'}`}>
				{/* Header */}
				<div className="flex items-center justify-between mb-3">
					<div className="flex items-center gap-2">
						<span className="text-lg">{getQualityIcon(networkInfo.quality)}</span>
						<span className="font-semibold">Network Status</span>
						{isDetecting && (
							<div className="w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
						)}
					</div>
					<div className="flex items-center gap-2">
						<button
							onClick={() => setShowDetails(!showDetails)}
							className="px-2 py-1 bg-gray-700 hover:bg-gray-600 rounded text-xs"
						>
							{showDetails ? 'Less' : 'More'}
						</button>
						<button
							onClick={detectNetwork}
							disabled={isDetecting}
							className="px-2 py-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 rounded text-xs"
						>
							{isDetecting ? 'Testing...' : 'Test'}
						</button>
					</div>
				</div>

				{/* Main Stats */}
				<div className="grid grid-cols-2 gap-4 mb-3">
					<div className="space-y-1">
						<div className="text-gray-400 text-xs">Download Speed</div>
						<div className="text-lg font-bold text-green-400">
							{formatSpeed(networkInfo.downloadSpeed || networkInfo.downlink)}
						</div>
					</div>
					<div className="space-y-1">
						<div className="text-gray-400 text-xs">Latency</div>
						<div className="text-lg font-bold text-blue-400">
							{formatLatency(networkInfo.latency || networkInfo.rtt)}
						</div>
					</div>
				</div>

				{/* Quality Assessment */}
				<div className={`p-3 rounded-lg border mb-3 ${getQualityColor(networkInfo.quality)}`}>
					<div className="flex items-center gap-2 mb-1">
						<span className="font-medium">Quality: {networkInfo.quality.toUpperCase()}</span>
					</div>
					<div className="text-xs opacity-90">{networkInfo.recommendation}</div>
				</div>

				{/* Connection Details */}
				<div className="grid grid-cols-3 gap-3 text-xs mb-3">
					<div>
						<div className="text-gray-400">Type</div>
						<div className="font-medium flex items-center gap-1">
							{getConnectionIcon(networkInfo.connectionType)}
							{networkInfo.effectiveType.toUpperCase()}
						</div>
					</div>
					<div>
						<div className="text-gray-400">Status</div>
						<div className="font-medium">
							{networkInfo.isOnline ? '🟢 Online' : '🔴 Offline'}
						</div>
					</div>
					<div>
						<div className="text-gray-400">Data Saver</div>
						<div className="font-medium">
							{networkInfo.saveData ? '🟡 On' : '🟢 Off'}
						</div>
					</div>
				</div>

				{/* Detailed Stats */}
				{showDetails && (
					<div className="space-y-3 pt-3 border-t border-gray-700">
						<div className="grid grid-cols-2 gap-3 text-xs">
							<div>
								<div className="text-gray-400">Average Speed</div>
								<div className="font-medium">{formatSpeed(networkStats.averageSpeed)}</div>
							</div>
							<div>
								<div className="text-gray-400">Peak Speed</div>
								<div className="font-medium">{formatSpeed(networkStats.peakSpeed)}</div>
							</div>
							<div>
								<div className="text-gray-400">Stability</div>
								<div className="font-medium">{Math.round(networkStats.stabilityScore)}%</div>
							</div>
							<div>
								<div className="text-gray-400">Reliability</div>
								<div className="font-medium">{Math.round(networkStats.reliabilityScore)}%</div>
							</div>
						</div>

						{/* Video Streaming Optimization Info */}
						<div className="pt-2 border-t border-gray-600">
							<div className="text-blue-400 text-xs font-medium mb-2">📹 Your Video CDN Analysis</div>
							<div className="space-y-1 text-xs">
								<div className="flex justify-between">
									<span className="text-gray-400">CDN:</span>
									<span>AWS S3 (ap-east-1)</span>
								</div>
								<div className="flex justify-between">
									<span className="text-gray-400">Test Method:</span>
									<span>Range requests</span>
								</div>
								<div className="flex justify-between">
									<span className="text-gray-400">Test Sizes:</span>
									<span>1MB, 2MB, 4MB chunks</span>
								</div>
								<div className="flex justify-between">
									<span className="text-gray-400">Source:</span>
									<span>Actual video files</span>
								</div>
								<div className="flex justify-between">
									<span className="text-gray-400">Region:</span>
									<span>Hong Kong</span>
								</div>
								<div className="flex justify-between">
									<span className="text-gray-400">Recommended Quality:</span>
									<span className={
										networkInfo.downloadSpeed >= 25 ? 'text-green-400' :
											networkInfo.downloadSpeed >= 10 ? 'text-blue-400' :
												networkInfo.downloadSpeed >= 5 ? 'text-yellow-400' : 'text-red-400'
									}>
										{networkInfo.downloadSpeed >= 25 ? '4K Ultra' :
											networkInfo.downloadSpeed >= 10 ? '1080p HD' :
												networkInfo.downloadSpeed >= 5 ? '720p HD' :
													networkInfo.downloadSpeed >= 1.5 ? '480p SD' : '360p Low'}
									</span>
								</div>
							</div>
						</div>

						{/* Speed History Chart */}
						{detectionHistory.length > 1 && (
							<div>
								<div className="text-gray-400 text-xs mb-2">Speed History</div>
								<div className="flex items-end gap-1 h-8">
									{detectionHistory.slice(-10).map((speed, index) => (
										<div
											key={index}
											className="bg-blue-500 rounded-t"
											style={{
												height: `${Math.max(10, (speed / Math.max(...detectionHistory)) * 100)}%`,
												width: '8px',
											}}
											title={`${formatSpeed(speed)}`}
										/>
									))}
								</div>
							</div>
						)}

						<div className="text-gray-500 text-xs">
							Last updated: {new Date(networkInfo.lastUpdated).toLocaleTimeString()}
							{' • '}
							Tests: {networkInfo.measurementCount}
						</div>
					</div>
				)}
			</div>
		</div>
	);
};
