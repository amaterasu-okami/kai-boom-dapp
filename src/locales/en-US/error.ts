export default {
  'error.create.videoUploadFailed': 'Video upload failed',
  'error.create.videoRequired': 'Video is required',
  'error.auth.userNotAuthenticated': 'User not authenticated, please connect wallet first',
  'error.file.validationFailed': 'File validation failed',
  "error.bindWalletNonceError.message": "Failed to bind wallet",
  "error.bindWalletNonceError.connectWallet": "Please connect your wallet first",
  "error.switchNetworkError.message": "Failed to switch network",
  "error.switchNetworkError.switchManually": "Please manually switch network",
  "error.signMessageError.message": "Failed to sign message",
  "error.signMessageError.getPayloadFailed": "Failed to get payload",
  "error.loginError.message": "Login failed",
  "error.pleaseTryAgainLater": "Please try again later",

  "error.create.coinNameRequired": "Coin name is required",
  "error.create.tickerRequired": "Ticker is required",
  "error.create.userRejectedTransaction": "Transaction was rejected by user",
  "error.create.insufficientFunds": "Insufficient funds to create token",
  "error.create.chainSwitchFailed": "Failed to switch to the correct network",
  "error.create.chainSwitchRejected": "Network switch was rejected by user",
  
  // Video validation errors
  "error.create.video.durationInvalid": "Video duration must be between 1 second and 3 minutes",
  "error.create.video.resolutionTooLow": "Video minimum resolution: 420p",
  "error.create.video.loadFailed": "Failed to load video for validation",
  "error.create.video.tooLarge": "Video file is too large. Maximum size: 500MB",
  "error.create.recordedVideoUploadFailed": "Failed to upload recorded video. You can try re-uploading manually.",
  "error.create.loadDraftsFailed": "Failed to load drafts",
  "error.create.restoreDraftFailed": "Failed to restore draft",
  "error.create.deleteDraftFailed": "Failed to delete draft",

  // Avatar upload errors
  "error.avatar.uploadFailed": "Avatar upload failed",
  "error.avatar.notLoggedIn": "Please connect your wallet and sign message to upload avatar",
  "error.avatar.invalidFormat": "You can only upload JPG/PNG/WEBP file!",
  "error.avatar.tooLarge": "Image must smaller than 5MB!",
  
  // Username errors
  "error.username.required": "Username cannot be empty",
  "error.username.updateFailed": "Failed to update username",

  // Authentication errors
  "error.auth.unauthorized": "Please complete wallet authentication to access this feature",
  
  // Video errors
  "error.video.fetchFailed": "Failed to load video",
  
  // Follow/unfollow errors
  "error.follow": "Failed to follow",
  "error.unfollow": "Failed to unfollow",

  // File service errors
  "error.file.uploadFailed": "File upload failed",
  "error.file.noFileUrl": "Upload failed, no file URL returned",
  "error.file.avatarUploadFailed": "Avatar upload failed",
  "error.file.presignedUploadFailed": "Presigned URL upload failed",
  "error.file.typeNotSupported": "File type not supported",
  "error.file.videoUploadRetrying": "Video upload failed, trying fallback method...",
}