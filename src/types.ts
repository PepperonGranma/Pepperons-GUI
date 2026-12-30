export type NavId = 'studio' | 'video' | 'audio' | 'control' | 'display' | 'recording' | 'options' | 'profiles' | 'appearance' | 'guide'

export interface CliOption {
  constraints?: import('../electron/command-constraints.mjs').CliConstraints
  name: string
  short?: string
  valueHint: string
  kind: 'boolean' | 'value'
  optionalValue?: boolean
  category: string
  description: string
  runtimeAvailable?: boolean
  source?: 'runtime' | 'fallback'
}

export interface RuntimeStatus {
  installed: boolean
  installedVersion: string
  latestVersion: string
  releaseUrl: string
  source: string
  path: string
  options: CliOption[]
}

/** The newest published Pepperon GUI release. latestVersion is '' when GitHub gave no answer. */
export interface AppUpdateStatus {
  currentVersion: string
  latestVersion: string
  releaseUrl: string
  updateAvailable: boolean
}

export interface Device {
  serial: string
  state: string
  model: string
  product: string
  transportId: string
  connection: 'USB' | 'Wi-Fi'
  usable?: boolean
}

export type SessionStatus = 'offline' | 'starting' | 'live' | 'applying' | 'restarting' | 'reconnecting' | 'stopping' | 'disconnected' | 'error'

export interface SessionState {
  running: boolean
  status: SessionStatus
  pid?: number
  startedAt?: number
  stoppedAt?: number
  code?: number | null
  error?: string
  generation?: number
  desiredArgs?: string[]
  appliedArgs?: string[]
  activeSerial?: string
  recordingPath?: string
  reason?: string
  // Disconnected and waiting to reconnect when the phone returns.
  awaitingDevice?: boolean
}

export interface DeviceHardwareInfo {
  manufacturer?: string
  model?: string
  product?: string
  device?: string
  abi?: string
  androidVersion?: string
  sdk?: number
  buildId?: string
}

export interface DisplayMode {
  id?: number
  width?: number
  height?: number
  refreshRate?: number
}

export interface DisplayCapabilities {
  physicalWidth?: number
  physicalHeight?: number
  currentWidth?: number
  currentHeight?: number
  densityDpi?: number
  currentRefreshRate?: number
  supportedRefreshRates: number[]
  maxRefreshRate?: number
  orientation?: string
  displayIds: number[]
  modes: DisplayMode[]
}

export interface MediaEncoder {
  codec: string
  name: string
}

export interface VideoCapabilities {
  codecs: string[]
  encoders: MediaEncoder[]
  reported: boolean
}

export interface AudioCapabilities {
  forwardingSupported?: boolean
  supportMessage: string
  codecs: string[]
  encoders: MediaEncoder[]
  reported: boolean
}

export interface CameraInfo {
  id: string
  facing?: 'front' | 'back' | 'external' | 'unknown'
  sizes: string[]
  frameRates: number[]
  highSpeed?: boolean
  torchSupported?: boolean
}

export interface CameraCapabilities {
  reported: boolean
  cameras: CameraInfo[]
  message: string
}

export interface DeviceCapabilities {
  serial: string
  capturedAt: number
  cacheKey: string
  hardware: DeviceHardwareInfo
  display: DisplayCapabilities
  video: VideoCapabilities
  audio: AudioCapabilities
  camera: CameraCapabilities
  warnings: string[]
}

export type LiveSettingKey = 'showTouches' | 'stayAwake'

export interface LiveSettingChange {
  key: LiveSettingKey
  value: boolean
}

export interface ApplyConfigurationRequest {
  args: string[]
  liveChanges?: LiveSettingChange[]
  reason?: string
  autoReconnect?: boolean
}

export interface ApplyConfigResult {
  accepted: boolean
  generation: number
  restartScheduled: boolean
  state: SessionState
}

export interface LogEntry {
  id: number
  time: string
  level: 'info' | 'error' | 'command' | 'success'
  text: string
}

export interface StudioConfig {
  serial: string
  videoEnabled: boolean
  videoSource: 'display' | 'camera'
  videoCodec: 'h264' | 'h265' | 'av1' | 'vp8' | 'vp9'
  videoEncoder: string
  videoBitRate: string
  maxSize: string
  maxFps: string
  videoBuffer: string
  crop: string
  /** Video decoding on the computer (scrcpy 5.0+). 'auto' passes no flag. */
  hwdec: 'auto' | 'disabled' | 'd3d11va' | 'vaapi' | 'videotoolbox'
  audioEnabled: boolean
  audioCodec: 'opus' | 'aac' | 'flac' | 'raw'
  audioEncoder: string
  audioSource: string
  audioBitRate: string
  audioBuffer: string
  audioDup: boolean
  controlEnabled: boolean
  keyboard: 'sdk' | 'uhid' | 'aoa' | 'disabled'
  mouse: 'sdk' | 'uhid' | 'aoa' | 'disabled'
  gamepad: 'disabled' | 'uhid' | 'aoa'
  clipboardSync: boolean
  showTouches: boolean
  stayAwake: boolean
  turnScreenOff: boolean
  powerOffOnClose: boolean
  windowTitle: string
  windowWidth: string
  windowHeight: string
  windowX: string
  windowY: string
  alwaysOnTop: boolean
  borderless: boolean
  fullscreen: boolean
  disableScreensaver: boolean
  recordingEnabled: boolean
  recordPath: string
  recordFormat: 'mp4' | 'mkv' | 'm4a' | 'mka' | 'opus' | 'aac' | 'flac' | 'wav'
  noPlayback: boolean
  timeLimit: string
  cameraId: string
  cameraFacing: 'front' | 'back' | 'external' | ''
  cameraSize: string
  cameraFps: string
  cameraTorch: boolean
  newDisplay: boolean
  displayId: string
  displayOrientation: string
  newDisplaySize: string
  newDisplayDpi: string
  destroyDisplayContent: boolean
  displayDecorations: boolean
  autoStartOnConnect: boolean
  autoReconnect: boolean
  extras: Record<string, boolean | string>
}

export interface ThemeSettings {
  mode: 'dark' | 'light'
  accent: string
  mint: string
  pink: string
  surface: string
  lightSurface: string
  radius: number
  density: 'cozy' | 'compact'
  pattern: boolean
  /** How much the interface animates. 'off' also disables pointer tilt. */
  motion: 'full' | 'subtle' | 'off'
  /** Colour wash behind the pages: drifting, still, or none. */
  backdrop: 'aurora' | 'static' | 'none'
  /** 3D tilt of the showpiece elements (phone, previews) toward the pointer. */
  tilt: boolean
  /** Soft light that follows the pointer across cards. */
  spotlight: boolean
  /** Strength of glows and the backdrop, 0–100. */
  glow: number
}

export interface SavedProfile {
  id: string
  name: string
  description: string
  config: StudioConfig
  updatedAt: number
}

export interface AppSettings {
  minimizeToTray: boolean
  closeToTray: boolean
}

export interface StudioApi {
  getAppSettings(): Promise<AppSettings>
  setAppSetting(key: keyof AppSettings, value: boolean): Promise<AppSettings>
  getWindowState(): Promise<{ maximized: boolean }>
  windowAction(action: 'minimize' | 'toggle-maximize' | 'close'): Promise<void>
  onWindowState(callback: (state: { maximized: boolean }) => void): () => void
  getRuntimeStatus(): Promise<RuntimeStatus>
  getAppUpdate(): Promise<AppUpdateStatus>
  chooseRuntime(): Promise<RuntimeStatus | null>
  installRuntime(): Promise<RuntimeStatus>
  /** null when adb could not list devices, which is not the same as no devices. */
  listDevices(): Promise<Device[] | null>
  getDeviceCapabilities(serial: string, force?: boolean): Promise<DeviceCapabilities>
  start(request: ApplyConfigurationRequest): Promise<SessionState>
  applyConfig(request: ApplyConfigurationRequest): Promise<ApplyConfigResult>
  stop(): Promise<SessionState>
  retry(): Promise<SessionState>
  getSessionState(): Promise<SessionState>
  validateArgs(args: string[]): Promise<{ valid: true; args: string[] }>
  reportDevicePresence(serial: string, present: boolean): Promise<SessionState>
  runScrcpyAction(args: string[]): Promise<{ code: number; output: string }>
  adbAction(action: string, payload: Record<string, unknown>): Promise<{ code: number; output: string }>
  chooseRecordingPath(format: string): Promise<string>
  /** Resolves to the saved path, or '' when the dialog was cancelled. */
  exportProfiles(contents: string): Promise<string>
  /** Resolves to the chosen file's text, or null when the dialog was cancelled. */
  importProfiles(): Promise<string | null>
  openExternal(url: string): Promise<boolean>
  /** `alert` marks a failure the person should hear about at once, not only in the activity log. */
  onLog(callback: (payload: Omit<LogEntry, 'id' | 'time'> & { alert?: boolean }) => void): () => void
  onState(callback: (payload: SessionState) => void): () => void
  onInstallProgress(callback: (payload: { progress: number; message: string }) => void): () => void
  /** Called every few seconds to check the attached devices, on time even while the window is hidden. */
  onDevicePoll(callback: () => void): () => void
}

declare global {
  interface Window {
    scrcpyStudio?: StudioApi
  }
}
