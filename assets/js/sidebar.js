// Expandable navigation menu
document.addEventListener('DOMContentLoaded', function () {
  const toggle = document.getElementById('sidebar-toggle');
  const menu = document.getElementById('sidebar');
  if (!toggle || !menu) return;
  const connectMenus = Array.from(document.querySelectorAll('.connect-menu'));

  function closeConnectMenus() {
    connectMenus.forEach(function (item) { item.open = false; });
  }

  function closeMenu(restoreFocus) {
    if (menu.hidden) return;
    closeConnectMenus();
    menu.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open navigation');
    if (restoreFocus) toggle.focus();
  }

  connectMenus.forEach(function (item) {
    item.addEventListener('toggle', function () {
      if (item.open) {
        connectMenus.forEach(function (other) {
          if (other !== item) other.open = false;
        });
      }
    });
    item.addEventListener('focusout', function (event) {
      if (!item.contains(event.relatedTarget)) item.open = false;
    });
  });

  toggle.addEventListener('click', function () {
    if (!menu.hidden) {
      closeMenu(false);
      return;
    }
    menu.hidden = false;
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Close navigation');
    const first = Array.from(menu.querySelectorAll('a[href]:not([tabindex="-1"]), button:not([disabled])'))
      .find(function (element) { return element.getClientRects().length; });
    if (first) first.focus();
  });

  document.addEventListener('keydown', function (event) {
    const activeConnect = connectMenus.find(function (item) {
      return item.open && item.contains(event.target);
    });
    if (activeConnect && (event.key === 'Escape' || event.key === '/' || event.key === '?' ||
        ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k'))) {
      activeConnect.open = false;
      activeConnect.querySelector('summary').focus();
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
      }
    }
  }, true);

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && !menu.hidden) {
      event.preventDefault();
      event.stopImmediatePropagation();
      closeMenu(true);
    }
  });

  document.addEventListener('keydown', function (event) {
    if (!menu.hidden && (event.key === '/' || event.key === '?' ||
        ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k'))) {
      closeMenu(true);
    }
  }, true);

  document.addEventListener('pointerdown', function (event) {
    connectMenus.forEach(function (item) {
      if (!item.contains(event.target)) item.open = false;
    });
    if (!menu.hidden && !menu.contains(event.target) && !toggle.contains(event.target)) {
      closeMenu(false);
    }
  });

  menu.addEventListener('focusout', function (event) {
    if (!menu.contains(event.relatedTarget) && event.relatedTarget !== toggle) {
      closeMenu(false);
    }
  });

  toggle.addEventListener('focusout', function (event) {
    if (!menu.contains(event.relatedTarget)) closeMenu(false);
  });

  window.matchMedia('(min-width: 900px)').addEventListener('change', function () {
    const focusInConnect = connectMenus.some(function (item) {
      return item.open && item.contains(document.activeElement);
    });
    closeConnectMenus();
    closeMenu(menu.contains(document.activeElement));
    if (focusInConnect) toggle.focus();
  });
});
