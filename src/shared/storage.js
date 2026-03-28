const MAX_THREAT_LOG = 100;
const MAX_SESSION_TURNS = 20;

const DEFAULT_SETTINGS = {
  domScannerEnabled: true,
  clipboardInterceptorEnabled: true,
  sessionMonitorEnabled: true,
  remediationMode: "HIGHLIGHT",
  confidenceThreshold: 0.65,
};

export const storage = {
  async getApiKey() {
    const result = await chrome.storage.local.get("apiKey");
    return result.apiKey ?? null;
  },

  async setApiKey(key) {
    await chrome.storage.local.set({ apiKey: key });
  },

  async getRemediationMode() {
    const result = await chrome.storage.local.get("remediationMode");
    return result.remediationMode ?? "HIGHLIGHT";
  },

  async setRemediationMode(mode) {
    await chrome.storage.local.set({ remediationMode: mode });
  },

  async logThreat(threat) {
    const result = await chrome.storage.local.get("threatLog");
    const threatLog = result.threatLog ?? [];
    threatLog.unshift(threat);
    if (threatLog.length > MAX_THREAT_LOG) {
      threatLog.length = MAX_THREAT_LOG;
    }
    // latestThreat is a write-once key the sidepanel watches via storage.onChanged
    await chrome.storage.local.set({ threatLog, latestThreat: threat });
  },

  async getThreats() {
    const result = await chrome.storage.local.get("threatLog");
    return result.threatLog ?? [];
  },

  async clearThreats() {
    await chrome.storage.local.set({ threatLog: [] });
  },

  async getSessionHistory(tabId) {
    const key = `session_${tabId}`;
    const result = await chrome.storage.local.get(key);
    return result[key] ?? [];
  },

  async appendSessionTurn(tabId, turn) {
    const key = `session_${tabId}`;
    const result = await chrome.storage.local.get(key);
    const turns = result[key] ?? [];
    turns.push(turn);
    if (turns.length > MAX_SESSION_TURNS) {
      turns.splice(0, turns.length - MAX_SESSION_TURNS);
    }
    await chrome.storage.local.set({ [key]: turns });
  },

  async clearSession(tabId) {
    const key = `session_${tabId}`;
    await chrome.storage.local.remove(key);
  },

  async getSettings() {
    const result = await chrome.storage.local.get("settings");
    return { ...DEFAULT_SETTINGS, ...(result.settings ?? {}) };
  },

  async setSettings(settings) {
    const current = await this.getSettings();
    await chrome.storage.local.set({ settings: { ...current, ...settings } });
  },
};
