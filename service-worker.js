if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('service-worker.js');
}

browser.runtime.onInstalled.addListener(() => {
  browser.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });
});