/* Shared keyboard and deep-link behavior for the static tab interfaces. */
(() => {
  const groups = document.querySelectorAll('[role="tablist"]');
  groups.forEach(group => {
    const tabs = [...group.querySelectorAll('[role="tab"]')];
    const activateFromHash = () => {
      const id = decodeURIComponent(location.hash.slice(1));
      const target = tabs.find(tab => tab.getAttribute('aria-controls') === id);
      if (target && target.getAttribute('aria-selected') !== 'true') target.click();
    };
    const initialIndex = tabs.findIndex(tab => `#${tab.id}` === location.hash || `#${tab.dataset.tab}` === location.hash);
    if (initialIndex >= 0) tabs[initialIndex].click();

  tabs.forEach((tab, index) => {
      const panel = document.getElementById(tab.getAttribute('aria-controls'));
      if (panel) {
        panel.setAttribute('role', 'tabpanel');
        panel.setAttribute('aria-labelledby', tab.id);
        panel.setAttribute('aria-hidden', String(!panel.classList.contains('active')));
        panel.tabIndex = 0;
      }
      tab.addEventListener('keydown', event => {
        let next = null;
        if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
        if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
        if (event.key === 'Home') next = 0;
        if (event.key === 'End') next = tabs.length - 1;
        if (next === null) return;
        event.preventDefault();
        tabs[next].focus();
        tabs[next].click();
      });
    });
    activateFromHash();
    window.addEventListener('hashchange', activateFromHash);
  });
})();
