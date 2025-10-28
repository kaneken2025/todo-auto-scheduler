const ACTIVE_TAB_KEY = 'todo-auto-active-tab';

let currentTabId: string | null = null;

export function initMultiTabDetection(): boolean {
  currentTabId = `tab_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  
  const activeTab = localStorage.getItem(ACTIVE_TAB_KEY);
  
  if (activeTab && activeTab !== currentTabId) {
    return false;
  }
  
  localStorage.setItem(ACTIVE_TAB_KEY, currentTabId);
  
  window.addEventListener('beforeunload', () => {
    if (localStorage.getItem(ACTIVE_TAB_KEY) === currentTabId) {
      localStorage.removeItem(ACTIVE_TAB_KEY);
    }
  });
  
  window.addEventListener('storage', (e) => {
    if (e.key === ACTIVE_TAB_KEY && e.newValue !== currentTabId) {
      window.dispatchEvent(new CustomEvent('multi-tab-detected'));
    }
  });
  
  return true;
}

export function getCurrentTabId(): string | null {
  return currentTabId;
}
