import './index.css';
import { logoHtml } from './logos.js';
import { icon } from './icons.js';
import { BRAND, asperaAppIconSvg } from './brand.js';
import { formatZoomPercent, ZOOM_MAX, ZOOM_MIN, ZOOM_STEP } from './zoomPolicy.js';
import {
  MAX_APPS_TOTAL_CAP,
  MAX_APPS_TOTAL_DEFAULT,
  MAX_WARM_VIEWS_CAP,
  MAX_WARM_VIEWS_DEFAULT,
} from './services.js';
import {
  accelFromKeyEvent,
  findShortcutConflicts,
  formatAccel,
  groupedShortcutCatalog,
  migrateShortcutsMap,
  normalizeShortcutEntry,
} from './shortcutsConfig.js';
// Crash / error reporting is opt-in. Main process initializes Sentry only when
// Settings → Error reporting is enabled (see sentryMain.js). Do not bootstrap
// the renderer SDK here — that would send before the user opts in.

const els = {
  appsTop: document.getElementById('apps-top'),
  lockBtn: document.getElementById('lock-btn'),
  addAppBtn: document.getElementById('add-app-btn'),
  navBackBtn: document.getElementById('nav-back-btn'),
  navForwardBtn: document.getElementById('nav-forward-btn'),
  navReloadBtn: document.getElementById('nav-reload-btn'),
  navCopyLinkBtn: document.getElementById('nav-copy-link-btn'),
  asperaConnectBtn: document.getElementById('aspera-connect-btn'),
  zoomOutBtn: document.getElementById('zoom-out-btn'),
  zoomInBtn: document.getElementById('zoom-in-btn'),
  zoomResetBtn: document.getElementById('zoom-reset-btn'),
  emptyState: document.getElementById('empty-state'),
  emptyAddBtn: document.getElementById('empty-add-btn'),
  focusBtn: document.getElementById('focus-btn'),
  muteBtn: document.getElementById('mute-btn'),
  freeRamBtn: null,
  reloadBtn: document.getElementById('nav-reload-btn'),
  menuBtn: document.getElementById('menu-btn'),
  asperaAiBtn: document.getElementById('aspera-ai-btn'),
  notesBtn: document.getElementById('notes-btn'),
  chromeMenu: document.getElementById('app-chrome-menu'),
  downloadsBtn: document.getElementById('downloads-btn'),
  downloadBadge: document.getElementById('download-badge'),
  webSearchBtn: document.getElementById('web-search-btn'),
  extensionsBtn: document.getElementById('extensions-btn'),
  checkUpdatesBtn: document.getElementById('check-updates-btn'),
  searchBtn: document.getElementById('search-btn'),
  globalBadge: document.getElementById('global-badge'),
  notifBtn: document.getElementById('notif-btn'),
  notifCenter: document.getElementById('notif-center'),
  notifList: document.getElementById('notif-list'),
  notifClear: document.getElementById('notif-clear'),
  notifReadAll: document.getElementById('notif-read-all'),
  monitorBlock: document.getElementById('monitor-block'),
  monitorList: document.getElementById('monitor-list'),
  topBar: document.getElementById('top-bar'),
  hubRails: document.getElementById('hub-rails'),
  pinRail: document.getElementById('pin-rail'),
  settingsModal: document.getElementById('settings-modal'),
  settingsSave: document.getElementById('settings-save'),
  settingsClose: document.getElementById('settings-close'),
  shortcutsModal: document.getElementById('shortcuts-modal'),
  shortcutsSave: document.getElementById('shortcuts-save'),
  shortcutsClose: document.getElementById('shortcuts-close'),
  shortcutsList: document.getElementById('shortcuts-list'),
  searchModal: document.getElementById('search-modal'),
  searchInput: document.getElementById('search-input'),
  searchResults: document.getElementById('search-results'),
  lockScreen: document.getElementById('lock-screen'),
  lockPassword: document.getElementById('lock-password'),
  unlockBtn: document.getElementById('unlock-btn'),
  lockError: document.getElementById('lock-error'),
  catalogList: document.getElementById('catalog-list'),
  instanceList: document.getElementById('instance-list'),
  browseDownload: document.getElementById('browse-download'),
  notifIconSlot: document.querySelector('#notif-btn .icon-slot'),
  appMenu: document.getElementById('app-menu'),
  appMenuTitle: document.getElementById('app-menu-title'),
  appMenuEdit: document.getElementById('app-menu-edit'),
  appMenuHome: document.getElementById('app-menu-home'),
  appMenuReload: document.getElementById('app-menu-reload'),
  appMenuEnabled: document.getElementById('app-menu-enabled'),
  appMenuSound: document.getElementById('app-menu-sound'),
  appMenuNotifications: document.getElementById('app-menu-notifications'),
  appMenuWarm: document.getElementById('app-menu-warm'),
  editAppModal: document.getElementById('edit-app-modal'),
  editAppHeading: document.getElementById('edit-app-heading'),
  editAppLogo: document.getElementById('edit-app-logo'),
  editAppName: document.getElementById('edit-app-name'),
  editAppRemove: document.getElementById('edit-app-remove'),
  editAppSave: document.getElementById('edit-app-save'),
  editAppClose: document.getElementById('edit-app-close'),
  editAppClearSession: document.getElementById('edit-app-clear-session'),
  profilesModal: document.getElementById('profiles-modal'),
  profilesList: document.getElementById('profiles-list'),
  profilesCreate: document.getElementById('profiles-create'),
  profilesClose: document.getElementById('profiles-close'),
  profileNameModal: document.getElementById('profile-name-modal'),
  profileNameTitle: document.getElementById('profile-name-title'),
  profileNameInput: document.getElementById('profile-name-input'),
  profileNameOk: document.getElementById('profile-name-ok'),
  profileNameCancel: document.getElementById('profile-name-cancel'),
  profileNameX: document.getElementById('profile-name-x'),
  eaProfile: document.getElementById('ea-profile'),
  eaProfileAdd: document.getElementById('ea-profile-add'),
  customAppModal: document.getElementById('custom-app-modal'),
  customAppUrl: document.getElementById('custom-app-url'),
  customAppName: document.getElementById('custom-app-name'),
  customAppOk: document.getElementById('custom-app-ok'),
  customAppCancel: document.getElementById('custom-app-cancel'),
  customAppX: document.getElementById('custom-app-x'),
  findBar: document.getElementById('find-bar'),
  findInput: document.getElementById('find-input'),
  findStatus: document.getElementById('find-status'),
  findPrev: document.getElementById('find-prev'),
  findNext: document.getElementById('find-next'),
  findClose: document.getElementById('find-close'),
};

const SHORTCUT_DEFS = groupedShortcutCatalog();

let shortcutCaptureId = null;
let shortcutCaptureHandler = null;

let menuServiceId = null;
let editServiceId = null;
let dragServiceId = null;
let dragDidMove = false;
let dropTargetId = null;
let dropPlace = 'before';

function clearDropMarkers() {
  document.querySelectorAll('.app-tab.drop-before, .app-tab.drop-after').forEach((el) => {
    el.classList.remove('drop-before', 'drop-after');
  });
}

function orderFromDrop(sourceId, targetId, place) {
  const ids = (state.services || []).map((s) => s.id);
  const from = ids.indexOf(sourceId);
  const to = ids.indexOf(targetId);
  if (from < 0 || to < 0 || sourceId === targetId) return null;
  const next = ids.filter((id) => id !== sourceId);
  let insertAt = next.indexOf(targetId);
  if (place === 'after') insertAt += 1;
  next.splice(insertAt, 0, sourceId);
  return next;
}

function bindAppTabDrag(btn, service) {
  btn.draggable = true;

  btn.addEventListener('dragstart', (event) => {
    dragServiceId = service.id;
    dragDidMove = false;
    dropTargetId = null;
    btn.classList.add('dragging');
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', service.id);
    // Hide native tooltip while dragging.
    btn.removeAttribute('data-tooltip');
  });

  btn.addEventListener('dragend', () => {
    btn.classList.remove('dragging');
    clearDropMarkers();
    btn.dataset.tooltip = service.title || service.name;
    dragServiceId = null;
    dropTargetId = null;
  });

  btn.addEventListener('dragover', (event) => {
    if (!dragServiceId || dragServiceId === service.id) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    dragDidMove = true;
    const rect = btn.getBoundingClientRect();
    const place =
      event.clientX < rect.left + rect.width / 2 ? 'before' : 'after';
    clearDropMarkers();
    btn.classList.add(place === 'before' ? 'drop-before' : 'drop-after');
    dropTargetId = service.id;
    dropPlace = place;
  });

  btn.addEventListener('dragleave', () => {
    btn.classList.remove('drop-before', 'drop-after');
  });

  btn.addEventListener('drop', async (event) => {
    event.preventDefault();
    event.stopPropagation();
    const sourceId = dragServiceId || event.dataTransfer.getData('text/plain');
    const targetId = dropTargetId || service.id;
    const place = dropPlace || 'before';
    clearDropMarkers();
    const next = orderFromDrop(sourceId, targetId, place);
    dragServiceId = null;
    if (!next) return;
    await window.asperadock.reorder(next);
  });
}

function paintToolbarIcons() {
  if (els.downloadsBtn) els.downloadsBtn.innerHTML = icon('download');
  if (els.extensionsBtn) els.extensionsBtn.innerHTML = icon('puzzle');
  if (els.checkUpdatesBtn) els.checkUpdatesBtn.innerHTML = icon('sync');
  if (els.webSearchBtn) els.webSearchBtn.innerHTML = icon('search');
  if (els.notesBtn) els.notesBtn.innerHTML = icon('list');
  if (els.menuBtn) els.menuBtn.innerHTML = asperaAppIconSvg(24);
  if (els.lockBtn) els.lockBtn.innerHTML = icon('lock');
  if (els.addAppBtn) els.addAppBtn.innerHTML = icon('plus');
  if (els.navBackBtn) els.navBackBtn.innerHTML = icon('back');
  if (els.navForwardBtn) els.navForwardBtn.innerHTML = icon('forward');
  if (els.navReloadBtn) els.navReloadBtn.innerHTML = icon('reload');
  if (els.navCopyLinkBtn) els.navCopyLinkBtn.innerHTML = icon('link');
  if (els.asperaConnectBtn) els.asperaConnectBtn.innerHTML = icon('phone');
  if (els.zoomOutBtn) els.zoomOutBtn.innerHTML = icon('zoomOut');
  if (els.zoomInBtn) els.zoomInBtn.innerHTML = icon('zoomIn');
  if (els.notifIconSlot) els.notifIconSlot.innerHTML = icon('bell');
  if (els.appMenuEdit) els.appMenuEdit.innerHTML = icon('settings');
  if (els.appMenuHome) els.appMenuHome.innerHTML = icon('home');
  if (els.appMenuReload) els.appMenuReload.innerHTML = icon('sync');

  // Brand surfaces
  const chromeWordmark = document.getElementById('chrome-wordmark');
  if (chromeWordmark) chromeWordmark.src = BRAND.wordmarkUrl;
  const emptyBrand = document.getElementById('empty-brand');
  if (emptyBrand) emptyBrand.src = BRAND.wordmarkUrl;
  const lockBrand = document.getElementById('lock-brand');
  if (lockBrand) lockBrand.innerHTML = asperaAppIconSvg(48);
  const settingsHead = document.getElementById('settings-head-ico');
  const shortcutsHead = document.getElementById('shortcuts-head-ico');
  if (settingsHead) settingsHead.innerHTML = icon('settings');
  if (shortcutsHead) shortcutsHead.innerHTML = icon('keyboard');
  for (const slot of document.querySelectorAll('.chrome-menu-ico, .modal-head-ico')) {
    slot.innerHTML = icon(slot.dataset.ico);
  }
}

let state = {
  activeServiceId: null,
  warmIds: [],
  services: [],
  catalog: [],
  profiles: [],
  notifications: [],
  appMemory: {},
  unread: {},
  totalUnread: 0,
  settings: {},
  locked: false,
  nav: { canGoBack: false, canGoForward: false },
};

let draft = {};

const THEMES = ['light', 'dark', 'darkest', 'glossy', 'mint'];
const DARK_THEMES = ['dark', 'darkest'];

function applyChromeClasses() {
  const s = state.settings || {};
  const theme =
    s.theme === 'system'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light'
      : s.theme || 'system';

  for (const name of THEMES) {
    document.body.classList.toggle(`theme-${name}`, theme === name);
  }
  document.body.classList.toggle('theme-dark', DARK_THEMES.includes(theme));
  document.body.classList.toggle('theme-light', !DARK_THEMES.includes(theme));
  document.body.classList.toggle('wrap-tabs', s.wrapAppTabs === true);
  document.body.classList.add('layout-top');
  document.body.classList.remove('layout-left', 'layout-right');
  for (const size of ['compact', 'normal', 'large', 'huge']) {
    document.body.classList.toggle(`density-${size}`, (s.density || 'compact') === size);
  }
  for (const size of ['small', 'normal', 'large', 'huge']) {
    document.body.classList.toggle(
      `icon-size-${size}`,
      (s.appIconSize || 'small') === size,
    );
  }
  document.body.classList.toggle('hide-labels', !!s.hideAppLabels);
  document.body.classList.toggle('is-empty', !(state.services || []).length);
}

function makeAppIcon(service) {
  const el = document.createElement('span');
  el.className = 'app-icon has-logo';
  el.innerHTML = logoHtml(
    service.logo,
    (service.defaultName || service.name || '?').slice(0, 1),
    service.color,
  );
  return el;
}

function makeAppTab(service, index) {
  const unread = state.unread?.[service.id] || 0;
  const cfg = service.config || {};
  const muted = !!state.settings?.muted || cfg.allowSounds === false;
  const sleeping = !state.warmIds.includes(service.id);
  const btn = document.createElement('div');
  btn.className = 'app-tab';
  btn.setAttribute('role', 'button');
  btn.tabIndex = 0;
  btn.dataset.id = service.id;
  btn.style.setProperty('--app-accent', service.color || '#64748b');
  const fromLabel = service.sourceName
    ? `Link from ${service.sourceName}`
    : service.linkTab || service.isCustom
      ? 'Opened from link'
      : '';
  btn.dataset.tooltip = fromLabel
    ? `${service.title || service.name} · ${fromLabel}`
    : service.title || service.name;
  btn.setAttribute(
    'aria-label',
    `${btn.dataset.tooltip}${index < 9 ? ` — Ctrl+${index + 1}` : ''}`,
  );
  if (service.id === state.activeServiceId) btn.classList.add('active');
  if (state.warmIds.includes(service.id)) btn.classList.add('warm');
  else btn.classList.add('sleep');
  if (cfg.enabled === false) btn.classList.add('disabled');
  if (muted) btn.classList.add('muted');
  if (service.linkTab || service.isCustom) btn.classList.add('link-tab');

  const iconStack = document.createElement('span');
  iconStack.className = 'app-icon-stack';
  const logo = makeAppIcon(service);

  if (service.linkTab || service.isCustom) {
    const linkMark = document.createElement('span');
    linkMark.className = 'app-mark link-mark';
    linkMark.title = fromLabel || 'Opened from link';
    linkMark.innerHTML = icon('link');
    logo.appendChild(linkMark);
  }

  if (unread > 0 && cfg.displayUnreadInTab !== false) {
    const badge = document.createElement('span');
    badge.className = 'app-badge';
    badge.textContent = unread > 99 ? '99+' : String(unread);
    logo.appendChild(badge);
  }

  if (muted) {
    const muteMark = document.createElement('span');
    muteMark.className = 'app-mark mute';
    muteMark.innerHTML = icon('mute');
    logo.appendChild(muteMark);
  }

  if (sleeping && cfg.enabled !== false) {
    const sleepDot = document.createElement('span');
    sleepDot.className = 'app-mark sleep-dot';
    logo.appendChild(sleepDot);
  }

  iconStack.appendChild(logo);

  // Warm status is a read-only indicator; toggling lives in the right-click
  // menu so it can't be flipped accidentally while switching apps.
  if (cfg.keepWarm === true) {
    const warmMark = document.createElement('span');
    warmMark.className = 'app-mark warm-mark';
    warmMark.innerHTML = icon('flame');
    warmMark.title = 'Kept warm — instant switch, full speed';
    logo.appendChild(warmMark);
  }
  btn.appendChild(iconStack);

  if (cfg.showNameInTab !== false && !state.settings?.hideAppLabels) {
    const label = document.createElement('span');
    label.className = 'app-label';
    label.textContent = service.name;
    btn.appendChild(label);
  }

  // Close control — temporary Hub link / custom tabs only (catalog apps: right-click → Remove).
  if (service.linkTab || service.isCustom) {
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'app-tab-close';
    closeBtn.title = 'Close tab';
    closeBtn.setAttribute('aria-label', closeBtn.title);
    closeBtn.textContent = '×';
    closeBtn.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      closeAppTab(service);
    });
    btn.appendChild(closeBtn);
  }

  btn.addEventListener('click', () => {
    if (dragDidMove) {
      dragDidMove = false;
      return;
    }
    if (cfg.enabled === false) {
      openEditApp(service.id);
      return;
    }
    window.asperadock.activate(service.id);
  });
  btn.addEventListener('keydown', (event) => {
    if (event.target !== btn || !['Enter', ' '].includes(event.key)) return;
    event.preventDefault();
    btn.click();
  });
  btn.addEventListener('auxclick', (event) => {
    // Middle-click closes temporary link tabs only (browser convention).
    if (event.button !== 1) return;
    if (!service.linkTab && !service.isCustom) return;
    event.preventDefault();
    event.stopPropagation();
    closeAppTab(service);
  });
  btn.addEventListener('contextmenu', (event) => {
    event.preventDefault();
    event.stopPropagation();
    openAppMenu(service, event.clientX, event.clientY);
  });
  bindAppTabDrag(btn, service);
  return btn;
}

async function closeAppTab(service) {
  if (!service?.id) return;
  const isLink = !!(service.linkTab || service.isCustom);
  if (
    !isLink &&
    !confirm(
      `Remove ${service.title || service.name}? Login data for this instance stays until you clear the session.`,
    )
  ) {
    return;
  }
  await window.asperadock.removeService(service.id);
}

function renderApps() {
  const list = state.services || [];
  els.appsTop.innerHTML = '';
  list.forEach((service, index) => {
    els.appsTop.appendChild(makeAppTab(service, index));
  });
}

function renderEmptyState() {
  const empty = !(state.services || []).length;
  els.emptyState.classList.toggle('hidden', !empty || state.locked);
  paintAppVersion();
}

function paintAppVersion() {
  const version = state.appVersion || '';
  const dev = state.isPackaged === false;
  const label = version ? (dev ? `Version ${version} (dev)` : `Version ${version}`) : '';
  const short = version ? (dev ? `v${version}·dev` : `v${version}`) : '';
  const full = version
    ? (dev ? `Aspera Hub ${version} (dev)` : `Aspera Hub ${version}`)
    : 'Aspera Hub';

  const emptyVer = document.getElementById('empty-version');
  if (emptyVer) emptyVer.textContent = label || 'Version …';

  const chip = document.getElementById('settings-app-version');
  if (chip) {
    chip.textContent = short || 'v…';
    chip.title = full;
  }

  const running = document.getElementById('settings-running-version');
  if (running) running.textContent = full;

  const menuVer = document.getElementById('chrome-menu-version');
  if (menuVer) {
    menuVer.textContent = '';
    menuVer.append(document.createTextNode(full));
    const site = document.createElement('span');
    site.className = 'chrome-menu-site';
    site.textContent = 'asperahub.com';
    menuVer.appendChild(site);
  }
}

function openAsperaWebsite(event) {
  event?.preventDefault?.();
  window.asperadock.openExternal?.('https://asperahub.com');
}

function renderChromeActions() {
  const s = state.settings || {};
  const folder = String(s.downloadPath || '').trim();
  if (els.downloadsBtn) {
    els.downloadsBtn.title = folder
      ? `Recent downloads\n${folder}`
      : 'Recent downloads';
  }

  const unseen = Number(state.downloadUnseen) || 0;
  if (els.downloadBadge) {
    els.downloadBadge.textContent = unseen > 99 ? '99+' : String(unseen);
    els.downloadBadge.classList.toggle('hidden', unseen <= 0);
  }

  const nav = state.nav || {};
  if (els.navBackBtn) {
    els.navBackBtn.disabled = !nav.canGoBack || state.locked;
  }
  if (els.navForwardBtn) {
    els.navForwardBtn.disabled = !nav.canGoForward || state.locked;
  }
  if (els.navReloadBtn) {
    els.navReloadBtn.disabled = !!state.locked || !state.activeServiceId;
  }
  const zoomFactor = Number(nav.zoomFactor);
  const zoom = Number.isFinite(zoomFactor) && zoomFactor > 0 ? zoomFactor : 1;
  const zoomLabel = formatZoomPercent(zoom);
  const zoomDisabled = !!state.locked || !state.activeServiceId;
  if (els.zoomOutBtn) {
    els.zoomOutBtn.disabled = zoomDisabled || zoom <= ZOOM_MIN + 0.001;
  }
  if (els.zoomInBtn) {
    els.zoomInBtn.disabled = zoomDisabled || zoom >= ZOOM_MAX - 0.001;
  }
  if (els.zoomResetBtn) {
    els.zoomResetBtn.disabled = zoomDisabled;
    els.zoomResetBtn.textContent = zoomLabel;
    els.zoomResetBtn.title = `Zoom ${zoomLabel} — click to reset to 100% (Ctrl+0)`;
    els.zoomResetBtn.setAttribute('aria-label', `Reset zoom (currently ${zoomLabel})`);
  }

  const total = state.totalUnread || 0;
  if (total > 0) {
    els.globalBadge.classList.remove('hidden');
    els.globalBadge.textContent = total > 99 ? '99+' : String(total);
  } else {
    els.globalBadge.classList.add('hidden');
  }
  renderHubRails();
}

async function navigateActive(action) {
  const id = state?.activeServiceId;
  if (!id || state.locked) return;
  await window.asperadock.appNavigate?.(id, action);
}

async function changeActiveZoom({ delta = 0, exact = null } = {}) {
  if (state?.locked || !state?.activeServiceId) return;
  const result = await window.asperadock.changeZoom?.(
    exact != null ? { exact } : { delta },
  );
  if (!result?.ok) return;
  const zoomFactor = Number(result.zoomFactor);
  state = {
    ...state,
    nav: {
      ...(state.nav || {}),
      zoomFactor: Number.isFinite(zoomFactor) ? zoomFactor : 1,
    },
  };
  renderChromeActions();
}

function makeHubChip({
  name,
  accountLabel,
  unread,
  color,
  pinned = false,
  onClick,
  onContext,
  onPin,
  onUnpin,
}) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = `hub-chip${pinned ? ' hub-chip-pin' : ''}`;
  const tip = accountLabel ? `${name} · ${accountLabel}` : name;
  btn.title = pinned
    ? `${tip}\nClick name to open · click Unpin to remove`
    : `${tip}\nClick to open · Pin to keep in Hub (up to 10 — not WhatsApp’s 3)`;
  const dot = document.createElement('span');
  dot.className = 'hub-chip-dot';
  dot.style.background = color || '#94a3b8';
  dot.textContent = String(name || '?').slice(0, 1).toUpperCase();
  const text = document.createElement('span');
  text.className = 'hub-chip-text';
  text.textContent = name || 'Chat';
  btn.append(dot, text);
  if (unread > 0) {
    const badge = document.createElement('span');
    badge.className = 'hub-chip-badge';
    badge.textContent = unread > 99 ? '99+' : String(unread);
    btn.appendChild(badge);
  }
  if (onPin && !pinned) {
    const pinBtn = document.createElement('span');
    pinBtn.className = 'hub-chip-pin-btn';
    pinBtn.title = 'Pin in Aspera Hub (up to 10)';
    pinBtn.textContent = 'Pin';
    pinBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      onPin();
    });
    btn.appendChild(pinBtn);
  }
  if (onUnpin && pinned) {
    const unpinBtn = document.createElement('span');
    unpinBtn.className = 'hub-chip-unpin-btn';
    unpinBtn.title = 'Unpin from Aspera Hub';
    unpinBtn.textContent = 'Unpin';
    unpinBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      onUnpin();
    });
    btn.appendChild(unpinBtn);
  }
  btn.addEventListener('click', onClick);
  if (onContext) btn.addEventListener('contextmenu', onContext);
  return btn;
}

function renderHubRails() {
  if (!els.hubRails || !els.pinRail) return;
  const pins = state.pinnedPeople || [];
  // Optional pin row — hidden by default so the app bar stays short.
  const showPinBar = state.settings?.showPinBar === true;
  els.hubRails.classList.toggle('hidden', !showPinBar);
  if (!showPinBar) {
    els.pinRail.innerHTML = '';
    return;
  }

  els.pinRail.innerHTML = '';
  if (!pins.length) {
    const empty = document.createElement('span');
    empty.className = 'hub-chip-empty';
    empty.textContent = 'Right-click a chat in WhatsApp/Arattai → Pin with Aspera Hub';
    empty.title =
      'Hub pins are separate from WhatsApp (max 3) and Arattai pins. You can pin up to 10 here.';
    els.pinRail.appendChild(empty);
    return;
  }
  for (const pin of pins) {
    els.pinRail.appendChild(
      makeHubChip({
        name: pin.name,
        accountLabel: getServiceById(pin.serviceId)?.title || pin.appId,
        color: getServiceById(pin.serviceId)?.color,
        pinned: true,
        onClick: async () => {
          const result = await window.asperadock.openInboxChat?.({
            serviceId: pin.serviceId,
            name: pin.name,
            chatKey: pin.chatKey,
            nativeId: pin.nativeId || '',
          });
          if (result && result.ok === false && result.error) alert(result.error);
        },
        onUnpin: async () => {
          await window.asperadock.unpinPerson?.(pin.id);
        },
        onContext: async (e) => {
          e.preventDefault();
          await window.asperadock.unpinPerson?.(pin.id);
        },
      }),
    );
  }
}

function relativeTime(at) {
  const diff = Math.max(0, Date.now() - at);
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

function renderNotificationCenter() {
  const items = state.notifications || [];
  els.notifList.innerHTML = '';
  if (!items.length) {
    els.notifList.innerHTML = '<p class="notif-empty">No new notifications</p>';
  } else {
    for (const item of items) {
      const service = getServiceById(item.serviceId);
      const row = document.createElement('button');
      row.type = 'button';
      row.className = 'notif-row';
      const logo = document.createElement('span');
      logo.className = 'app-icon has-logo notif-logo';
      logo.innerHTML = logoHtml(
        service?.logo,
        (item.title || '?').slice(0, 1),
        service?.color,
      );
      const text = document.createElement('span');
      text.className = 'notif-text';
      text.innerHTML = `<strong>${item.title}</strong><span>${item.body}</span>`;
      const time = document.createElement('span');
      time.className = 'notif-time';
      time.textContent = relativeTime(item.at);
      row.append(logo, text, time);
      row.addEventListener('click', async () => {
        closeNotificationCenter();
        if (item.serviceId) await window.asperadock.activate(item.serviceId);
      });
      els.notifList.appendChild(row);
    }
  }

  const monitorOn = !!state.settings?.consumptionMonitor;
  els.monitorBlock.classList.toggle('hidden', !monitorOn);
  if (!monitorOn) return;

  const memory = state.appMemory || {};
  const rows = (state.services || [])
    .map((service) => ({ service, mb: memory[service.id] || 0 }))
    .filter((row) => row.mb > 0)
    .sort((a, b) => b.mb - a.mb);

  els.monitorList.innerHTML = '';
  if (!rows.length) {
    els.monitorList.innerHTML = '<p class="notif-empty">No apps loaded</p>';
    return;
  }
  const peak = rows[0].mb;
  for (const { service, mb } of rows) {
    const row = document.createElement('div');
    row.className = 'monitor-row';
    row.innerHTML = `
      <span class="monitor-name">${service.name}</span>
      <span class="monitor-bar"><i style="width:${Math.max(6, Math.round((mb / peak) * 100))}%"></i></span>
      <span class="monitor-value">${mb} MB</span>`;
    els.monitorList.appendChild(row);
  }
}

/** Report measured chrome size so the BrowserView never overlaps wrapped rows. */
let lastChromeReport = '';
function reportChromeSize() {
  if (!els.topBar) return;
  // Find is a floating child window above the guest — never resize chrome for it.
  const top = Math.round(els.topBar.getBoundingClientRect().height);
  const key = `0:0:${top}`;
  if (key === lastChromeReport) return;
  lastChromeReport = key;
  window.asperadock.setChromeSize?.({
    top,
    left: 0,
    right: 0,
  });
}

function renderCatalog() {
  if (!els.catalogList) return;
  els.catalogList.innerHTML = '';
  for (const app of state.catalog || []) {
    const row = document.createElement('div');
    row.className = 'catalog-row';

    const logo = document.createElement('span');
    logo.className = 'app-icon has-logo';
    logo.innerHTML = logoHtml(app.logo, app.name.slice(0, 1), app.color);

    const meta = document.createElement('div');
    meta.className = 'catalog-meta';
    meta.innerHTML = `<strong>${app.title}</strong><span>${app.count}/${app.max} · dock ${app.totalApps || 0}/${app.maxTotal || 10}</span>`;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'primary';
    const totalFull = (app.totalApps || 0) >= (app.maxTotal || 10);
    btn.textContent = !app.canAdd ? (totalFull ? 'Dock full' : 'Max') : 'Add';
    btn.disabled = !app.canAdd;
    btn.addEventListener('click', async () => {
      const result = await window.asperadock.addService(app.appId);
      if (!result.ok) alert(result.error || 'Could not add app');
    });

    row.append(logo, meta, btn);
    els.catalogList.appendChild(row);
  }
}

function renderInstances() {
  if (!els.instanceList) return;
  els.instanceList.innerHTML = '';
  if (!(state.services || []).length) {
    els.instanceList.innerHTML =
      '<p class="hint-text">No apps yet — add one above.</p>';
    return;
  }

  const heading = document.createElement('h4');
  heading.className = 'instance-heading';
  heading.textContent = 'Installed';
  els.instanceList.appendChild(heading);

  for (const service of state.services) {
    const row = document.createElement('div');
    row.className = 'instance-row';

    const logo = makeAppIcon(service);
  const label = document.createElement('span');
  label.innerHTML = `${service.title || service.name}<small class="instance-profile">${service.profileName || 'Primary'}</small>`;

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'danger-btn';
    remove.title = 'Remove app';
    remove.innerHTML = icon('trash');
    remove.addEventListener('click', async () => {
      if (
        confirm(
          `Remove ${service.title || service.name}? Login data for this instance stays until you clear the session.`,
        )
      ) {
        await window.asperadock.removeService(service.id);
      }
    });

    row.append(logo, label, remove);
    els.instanceList.appendChild(row);
  }
}

function refreshAiRouteHint() {
  const el = document.getElementById('ai-route-hint');
  if (!el) return;
  const order = state.ai?.routeOrder || [];
  const providers = state.ai?.providers || [];
  const custom = state.ai?.routeIsDefault === false;
  if (!order.length) {
    const anyEnabled = providers.some((p) => p.enabled !== false);
    el.textContent = anyEnabled
      ? 'No API keys on enabled providers — save a key, or enable a provider that already has one.'
      : 'All providers are disabled — enable at least one in the failover order.';
    return;
  }
  const names = order.map((id) => {
    const p = providers.find((x) => x.id === id);
    return p?.name || id;
  });
  const prefix = custom ? 'Your failover order' : 'Default failover';
  el.textContent =
    names.length === 1
      ? `${prefix}: ${names[0]} only (used until it fails).`
      : `${prefix}: ${names.join(' → ')}.`;
}

async function applyAiProviderRoute(next) {
  const result = await window.asperadock.aiSetRoute?.(next);
  if (!result?.ok) {
    alert(result?.error || 'Could not update AI failover order');
    return;
  }
  state = (await window.asperadock.getState?.()) || state;
  renderAiProviderKeys();
  refreshAiRouteHint();
}

async function moveAiProvider(providerId, delta) {
  const order = [...(state.ai?.providerOrder || [])];
  const idx = order.indexOf(providerId);
  if (idx < 0) return;
  const next = idx + delta;
  if (next < 0 || next >= order.length) return;
  const copy = [...order];
  const [item] = copy.splice(idx, 1);
  copy.splice(next, 0, item);
  await applyAiProviderRoute({
    order: copy,
    disabledIds: state.ai?.disabledProviders || [],
  });
}

async function setAiProviderEnabled(providerId, enabled) {
  const disabled = new Set(state.ai?.disabledProviders || []);
  if (enabled) disabled.delete(providerId);
  else disabled.add(providerId);
  await applyAiProviderRoute({
    order: state.ai?.providerOrder || [],
    disabledIds: [...disabled],
  });
}

/** Providers currently showing the key input (new key or edit). */
const aiKeyEditMode = new Set();

function readAiExtraLanguages() {
  const a = String(document.getElementById('set-ai-extra-1')?.value || '').trim();
  const b = String(document.getElementById('set-ai-extra-2')?.value || '').trim();
  const out = [];
  for (const id of [a, b]) {
    if (!id || id === 'en' || out.includes(id)) continue;
    out.push(id);
    if (out.length >= 2) break;
  }
  return out;
}

/** Hide a language already chosen in the other extra select. */
function syncAiExtraLanguageOptions() {
  const sel1 = document.getElementById('set-ai-extra-1');
  const sel2 = document.getElementById('set-ai-extra-2');
  if (!sel1 || !sel2) return;
  const v1 = String(sel1.value || '');
  const v2 = String(sel2.value || '');
  for (const opt of sel1.options) {
    if (!opt.value) {
      opt.hidden = false;
      continue;
    }
    opt.hidden = !!v2 && opt.value === v2;
  }
  for (const opt of sel2.options) {
    if (!opt.value) {
      opt.hidden = false;
      continue;
    }
    opt.hidden = !!v1 && opt.value === v1;
  }
}

function renderAiProviderKeys() {
  const root = document.getElementById('ai-provider-keys');
  if (!root) return;
  const providers = state.ai?.providers || [];
  root.replaceChildren();

  for (const provider of providers) {
    const row = document.createElement('div');
    row.className = 'ai-provider-key-row';
    row.dataset.providerId = provider.id;
    if (provider.enabled === false) row.classList.add('is-disabled');

    const head = document.createElement('div');
    head.className = 'ai-provider-key-head';

    const titleWrap = document.createElement('div');
    titleWrap.className = 'ai-provider-key-title-wrap';
    const enableLabel = document.createElement('label');
    enableLabel.className = 'ai-provider-enable';
    enableLabel.title = 'Use this provider in failover';
    const enable = document.createElement('input');
    enable.type = 'checkbox';
    enable.checked = provider.enabled !== false;
    enable.setAttribute('aria-label', `Enable ${provider.name} in failover`);
    enable.addEventListener('change', () => {
      setAiProviderEnabled(provider.id, enable.checked).catch(() => {});
    });
    const title = document.createElement('div');
    title.className = 'ai-provider-key-title';
    title.textContent = provider.name;
    enableLabel.append(enable, title);
    titleWrap.append(enableLabel);

    const controls = document.createElement('div');
    controls.className = 'ai-provider-route-controls';
    const upBtn = document.createElement('button');
    upBtn.type = 'button';
    upBtn.className = 'ghost-btn ai-route-move';
    upBtn.textContent = '↑';
    upBtn.title = 'Try earlier';
    upBtn.setAttribute('aria-label', `Move ${provider.name} earlier`);
    upBtn.disabled = provider.routeIndex === 0;
    upBtn.addEventListener('click', () => {
      moveAiProvider(provider.id, -1).catch(() => {});
    });
    const downBtn = document.createElement('button');
    downBtn.type = 'button';
    downBtn.className = 'ghost-btn ai-route-move';
    downBtn.textContent = '↓';
    downBtn.title = 'Try later';
    downBtn.setAttribute('aria-label', `Move ${provider.name} later`);
    downBtn.disabled = provider.routeIndex >= providers.length - 1;
    downBtn.addEventListener('click', () => {
      moveAiProvider(provider.id, 1).catch(() => {});
    });
    const badge = document.createElement('div');
    badge.className = 'ai-provider-key-badge';
    if (provider.enabled === false) {
      badge.textContent = 'Disabled';
    } else if (!provider.configured) {
      badge.textContent = provider.tryOrdinal
        ? `Tried ${provider.tryOrdinal} · needs key`
        : 'Needs key';
    } else if (provider.tryOrdinal) {
      badge.textContent =
        provider.tryOrdinal === '1st'
          ? `Tried ${provider.tryOrdinal} · first`
          : `Tried ${provider.tryOrdinal}`;
    } else {
      badge.textContent = 'In order';
    }
    controls.append(upBtn, downBtn, badge);
    head.append(titleWrap, controls);

    const status = document.createElement('p');
    status.className = 'ai-provider-key-status';
    const editing = aiKeyEditMode.has(provider.id);
    if (provider.configured && !editing) {
      status.classList.add('is-saved');
      status.textContent = 'API key saved';
    } else if (provider.configured && editing) {
      status.textContent = 'Enter a new key to replace the saved one.';
    } else {
      status.textContent = 'No API key saved';
    }

    const hint = document.createElement('p');
    hint.className = 'ai-provider-key-hint';
    hint.textContent = provider.keyHint || '';

    const actions = document.createElement('div');
    actions.className = 'ai-provider-key-actions';

    if (provider.configured && !editing) {
      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'ghost-btn';
      editBtn.textContent = 'Edit';
      editBtn.addEventListener('click', () => {
        aiKeyEditMode.add(provider.id);
        renderAiProviderKeys();
      });
      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.className = 'ghost-btn';
      deleteBtn.textContent = 'Delete';
      deleteBtn.addEventListener('click', async () => {
        if (!confirm(`Delete the saved API key for ${provider.name}?`)) return;
        await window.asperadock.aiClearKey?.(provider.id);
        aiKeyEditMode.delete(provider.id);
        state = (await window.asperadock.getState?.()) || state;
        renderAiProviderKeys();
        refreshAiRouteHint();
      });
      actions.append(editBtn, deleteBtn);
    } else {
      const input = document.createElement('input');
      input.type = 'password';
      input.autocomplete = 'off';
      input.placeholder = provider.configured
        ? 'Paste new API key'
        : 'Paste API key';
      input.setAttribute('aria-label', `${provider.name} API key`);

      const saveBtn = document.createElement('button');
      saveBtn.type = 'button';
      saveBtn.className = 'ghost-btn';
      saveBtn.textContent = 'Save';
      saveBtn.addEventListener('click', async () => {
        const apiKey = input.value || '';
        if (!apiKey.trim()) {
          alert('Paste an API key first.');
          return;
        }
        const result = await window.asperadock.aiSetKey?.(provider.id, apiKey);
        if (!result?.ok) {
          alert(result?.error || 'Could not save API key');
          return;
        }
        aiKeyEditMode.delete(provider.id);
        input.value = '';
        state = (await window.asperadock.getState?.()) || state;
        renderAiProviderKeys();
        refreshAiRouteHint();
      });

      actions.append(input, saveBtn);

      if (provider.configured && editing) {
        const cancelBtn = document.createElement('button');
        cancelBtn.type = 'button';
        cancelBtn.className = 'ghost-btn';
        cancelBtn.textContent = 'Cancel';
        cancelBtn.addEventListener('click', () => {
          aiKeyEditMode.delete(provider.id);
          renderAiProviderKeys();
        });
        actions.append(cancelBtn);
      }
    }

    if (provider.configured) {
      const modelWrap = document.createElement('div');
      modelWrap.className = 'ai-provider-model';
      const modelLabel = document.createElement('label');
      modelLabel.className = 'ai-provider-model-label';
      modelLabel.textContent = 'Model';
      const modelRow = document.createElement('div');
      modelRow.className = 'ai-provider-model-row';
      const select = document.createElement('select');
      select.setAttribute('aria-label', `${provider.name} model`);
      const autoOpt = document.createElement('option');
      autoOpt.value = 'auto';
      autoOpt.textContent = 'Auto (best available for this key)';
      select.appendChild(autoOpt);
      const selected = provider.selectedModel || 'auto';
      const models = Array.isArray(provider.availableModels)
        ? provider.availableModels
        : [];
      let hasSelected = selected === 'auto';
      for (const m of models) {
        const opt = document.createElement('option');
        opt.value = m.id;
        opt.textContent = m.name && m.name !== m.id ? `${m.name} (${m.id})` : m.id;
        select.appendChild(opt);
        if (m.id === selected) hasSelected = true;
      }
      if (selected !== 'auto' && !hasSelected) {
        const opt = document.createElement('option');
        opt.value = selected;
        opt.textContent = selected;
        select.appendChild(opt);
      }
      select.value = selected || 'auto';
      select.addEventListener('change', async () => {
        const result = await window.asperadock.aiSetModel?.(
          provider.id,
          select.value,
        );
        if (!result?.ok) {
          alert(result?.error || 'Could not save model');
          return;
        }
        state = (await window.asperadock.getState?.()) || state;
        renderAiProviderKeys();
      });
      const refreshBtn = document.createElement('button');
      refreshBtn.type = 'button';
      refreshBtn.className = 'ghost-btn';
      refreshBtn.textContent = provider.modelsLive ? 'Refresh models' : 'Load models';
      refreshBtn.addEventListener('click', async () => {
        refreshBtn.disabled = true;
        refreshBtn.textContent = 'Loading…';
        try {
          const result = await window.asperadock.aiListModels?.(provider.id);
          if (result && result.ok === false && result.error) {
            alert(
              `Could not load live models for ${provider.name}.\n${result.error}\n\nShowing catalog fallback.`,
            );
          }
          state = (await window.asperadock.getState?.()) || state;
          renderAiProviderKeys();
        } catch (error) {
          alert(String(error?.message || error));
          refreshBtn.disabled = false;
          refreshBtn.textContent = 'Load models';
        }
      });
      modelRow.append(select, refreshBtn);
      modelWrap.append(modelLabel, modelRow);
      row.append(head, status, hint, actions, modelWrap);
    } else {
      row.append(head, status, hint, actions);
    }
    root.appendChild(row);
  }

  const resetBtn = document.getElementById('ai-reset-route-btn');
  if (resetBtn && !resetBtn.dataset.bound) {
    resetBtn.dataset.bound = '1';
    resetBtn.addEventListener('click', async () => {
      const result = await window.asperadock.aiResetRoute?.();
      if (!result?.ok) {
        alert(result?.error || 'Could not reset failover order');
        return;
      }
      state = (await window.asperadock.getState?.()) || state;
      renderAiProviderKeys();
      refreshAiRouteHint();
    });
  }
  if (resetBtn) {
    resetBtn.disabled = state.ai?.routeIsDefault !== false;
    resetBtn.title =
      state.ai?.routeIsDefault === false
        ? 'Restore built-in Gemini → … → Anthropic order and re-enable all'
        : 'Already using the default failover order';
  }

  refreshAiRouteHint();
}

const SETTINGS_DRAWER_WIDTH = 720;
const EDIT_DRAWER_WIDTH = 440;

function showSettingsPanel(panelId = 'general') {
  const id = panelId || 'general';
  document.querySelectorAll('.settings-nav-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.settingsPanel === id);
  });
  document.querySelectorAll('.settings-panel').forEach((panel) => {
    const on = panel.dataset.panel === id;
    panel.classList.toggle('active', on);
    if (on) panel.removeAttribute('hidden');
    else panel.setAttribute('hidden', '');
  });
  const body = document.querySelector('#settings-modal .settings-body');
  if (body) body.scrollTop = 0;
}

function openAiSettings() {
  openSettings('ai');
}

function fillSettingsForm() {
  const s = state.settings || {};
  draft = { ...s };
  const set = (id, value) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (el.type === 'checkbox') el.checked = !!value;
    else el.value = value ?? '';
  };

  set('set-theme', s.theme || 'system');
  set('set-density', s.density || 'compact');
  set('set-app-icon-size', s.appIconSize || 'small');
  set('set-hide-labels', s.hideAppLabels);
  set('set-wrap-tabs', s.wrapAppTabs === true);
  set('set-show-pin-bar', s.showPinBar === true);
  set(
    'set-max-apps',
    Math.min(
      MAX_APPS_TOTAL_CAP,
      Math.max(MAX_APPS_TOTAL_DEFAULT, Number(s.maxAppsTotal) || MAX_APPS_TOTAL_DEFAULT),
    ),
  );
  set('set-auto-hide-menu', s.autoHideMenuBar !== false);
  set('set-active-title', String(!!s.showActiveInTitle));
  set('set-focus-clear-badges', s.focusClearsBadges);
  set('set-download-path', s.downloadPath || '');
  set('set-open-folder', s.openFolderOnDownload);
  set('set-open-file', s.openFileOnDownload);
  set('set-autostart', String(!!s.autoStart));
  set('set-display', s.displayBehaviour || 'taskbar');
  set('set-close', s.closeBehaviour || 'quit');
  set('set-always-top', s.alwaysOnTop);
  set('set-tray-unread', s.trayUnreadIndicator);
  set('set-flash', s.flashTaskbar);
  set('set-confirm-quit', s.confirmQuit);
  set('set-lock-enabled', String(!!s.lockEnabled));
  set('set-lock-password', '');
  set('set-lock-idle', s.lockOnSystemIdle);
  set('set-whatsapp-safe-mode', s.whatsappSafeMode !== false);
  set('set-ai-enabled', s.aiEnabled !== false);
  set('set-ai-language', s.aiLanguage || 'en');
  {
    const extras = Array.isArray(s.aiExtraLanguages)
      ? s.aiExtraLanguages
      : Array.isArray(s.ai?.extraLanguages)
        ? s.ai.extraLanguages
        : ['hi', 'mr'];
    set('set-ai-extra-1', extras[0] || '');
    set('set-ai-extra-2', extras[1] || '');
    syncAiExtraLanguageOptions();
  }
  aiKeyEditMode.clear();
  renderAiProviderKeys();
  set('set-zoho-crm-enabled', s.zohoCrmEnabled !== false);
  set('set-zoho-crm-dc', s.zohoCrmDc || s.zohoCrm?.dc || 'in');
  paintZohoCrmStatus(s.zohoCrm);
  set(
    'set-zoho-crm-fleet-url',
    s.zohoCrmFleetUrl || s.zohoCrm?.fleetUrl || '',
  );
  set(
    'set-zoho-crm-fleet-token',
    s.zohoCrm?.hasFleetToken ? '[configured]' : '',
  );
  set('set-zoho-crm-client-id', s.zohoCrm?.hasClientId ? '[configured]' : '');
  set('set-zoho-crm-client-secret', s.zohoCrm?.hasClientSecret ? '[configured]' : '');
  set('set-zoho-crm-refresh', s.zohoCrm?.hasRefreshToken ? '[configured]' : '');
  set('set-zoho-crm-grant', '');
  setZohoCrmFeedback('');
  set('set-proxy-mode', s.proxyMode || 'none');
  set('set-proxy-rules', s.proxyRules || '');
  set('set-proxy-bypass', s.proxyBypass ?? '<local>');
  set('set-hibernate', s.hibernateMinutes ?? 30);
  set('set-max-warm', Math.min(MAX_WARM_VIEWS_CAP, s.maxWarmViews ?? MAX_WARM_VIEWS_DEFAULT));
  set('set-low-memory', s.lowMemoryMode === true);
  set('set-consumption', s.consumptionMonitor);
  set('set-error-reporting', s.errorReportingEnabled === true);
  set('set-error-target', s.errorReportTarget || 'none');
  set('set-sentry-dsn', s.sentryDsn || '');
  set('set-error-repo', s.errorReportGithubRepo || '');
  set('set-error-token', s.errorReportGithubToken || '');
  set('set-error-url', s.errorReportUrl || '');
  set('set-auto-update', s.autoUpdateEnabled !== false);
  set('set-auto-download', s.autoUpdateDownload !== false);
  set('set-auto-install', s.autoUpdateInstall === true);
  set('set-update-channel', s.updateChannel || 'stable');
  set('set-update-url', s.updateFeedUrl || '');
  set('set-hw-accel', s.hardwareAcceleration === true);
  set('set-hidpi', s.hiDpiSupport !== false);
  set('set-media-keys', s.mediaKeys !== false);
  set('set-links', s.linkHandling || 'ask');
  set(
    'set-spell',
    Array.isArray(s.spellChecker) ? s.spellChecker[0] : s.spellChecker || 'en-US',
  );
  set('set-hide-notif-body', s.hideNotificationContent);

  renderCatalog();
  renderInstances();
}

function readSettingsForm() {
  const val = (id) => document.getElementById(id).value;
  const checked = (id) => document.getElementById(id).checked;
  const patch = {
    theme: val('set-theme'),
    density: val('set-density'),
    appIconSize: val('set-app-icon-size'),
    appsPosition: 'top',
    hideAppLabels: checked('set-hide-labels'),
    wrapAppTabs: checked('set-wrap-tabs'),
    showPinBar: checked('set-show-pin-bar'),
    maxAppsTotal: Math.min(
      MAX_APPS_TOTAL_CAP,
      Math.max(
        MAX_APPS_TOTAL_DEFAULT,
        Number(val('set-max-apps')) || MAX_APPS_TOTAL_DEFAULT,
      ),
    ),
    autoHideMenuBar: checked('set-auto-hide-menu'),
    showActiveInTitle: val('set-active-title') === 'true',
    focusClearsBadges: checked('set-focus-clear-badges'),
    downloadPath: val('set-download-path'),
    openFolderOnDownload: checked('set-open-folder'),
    openFileOnDownload: checked('set-open-file'),
    autoStart: val('set-autostart') === 'true',
    displayBehaviour: val('set-display'),
    closeBehaviour: val('set-close'),
    alwaysOnTop: checked('set-always-top'),
    trayUnreadIndicator: checked('set-tray-unread'),
    flashTaskbar: checked('set-flash'),
    confirmQuit: checked('set-confirm-quit'),
    lockEnabled: val('set-lock-enabled') === 'true',
    lockOnSystemIdle: checked('set-lock-idle'),
    whatsappSafeMode: checked('set-whatsapp-safe-mode'),
    aiEnabled: checked('set-ai-enabled'),
    aiLanguage: val('set-ai-language'),
    aiExtraLanguages: readAiExtraLanguages(),
    zohoCrmEnabled: checked('set-zoho-crm-enabled'),
    zohoCrmDc: val('set-zoho-crm-dc') || 'in',
    zohoCrmFleetUrl: val('set-zoho-crm-fleet-url').trim(),
    proxyMode: val('set-proxy-mode'),
    proxyRules: val('set-proxy-rules').trim(),
    proxyBypass: val('set-proxy-bypass').trim() || '<local>',
    hibernateMinutes: Number(val('set-hibernate')) || 2,
    maxWarmViews: Math.min(
      MAX_WARM_VIEWS_CAP,
      Math.max(1, Number(val('set-max-warm')) || MAX_WARM_VIEWS_DEFAULT),
    ),
    lowMemoryMode: checked('set-low-memory'),
    consumptionMonitor: checked('set-consumption'),
    errorReportingEnabled: checked('set-error-reporting'),
    errorReportTarget: val('set-error-target'),
    sentryDsn: val('set-sentry-dsn').trim(),
    errorReportGithubRepo: val('set-error-repo').trim(),
    errorReportGithubToken: val('set-error-token').trim(),
    errorReportUrl: val('set-error-url').trim(),
    autoUpdateEnabled: checked('set-auto-update'),
    autoUpdateDownload: checked('set-auto-download'),
    autoUpdateInstall: checked('set-auto-install'),
    updateChannel: val('set-update-channel'),
    updateFeedUrl: val('set-update-url').trim(),
    hardwareAcceleration: checked('set-hw-accel'),
    hiDpiSupport: checked('set-hidpi'),
    mediaKeys: checked('set-media-keys'),
    linkHandling: val('set-links'),
    spellChecker: [val('set-spell') || 'en-US'],
    hideNotificationContent: checked('set-hide-notif-body'),
  };
  const password = val('set-lock-password');
  if (password) patch.lockPassword = password;
  return patch;
}

function stopShortcutCapture({ restore = true } = {}) {
  if (shortcutCaptureHandler) {
    window.removeEventListener('keydown', shortcutCaptureHandler, true);
    shortcutCaptureHandler = null;
  }
  const activeId = shortcutCaptureId;
  shortcutCaptureId = null;
  if (restore && activeId) {
    const btn = els.shortcutsList?.querySelector(`[data-bind="${activeId}"]`);
    if (btn) {
      btn.classList.remove('recording');
      const entry = normalizeShortcutEntry(
        activeId,
        readShortcutsForm().shortcuts[activeId],
      );
      btn.textContent = formatAccel(entry.accel, { kind: entry.kind });
      btn.title = 'Click to set a new shortcut';
    }
  }
}

function startShortcutCapture(id, button) {
  stopShortcutCapture({ restore: true });
  shortcutCaptureId = id;
  button.classList.add('recording');
  button.textContent = 'Press keys…';
  button.title = 'Press the new shortcut (Esc to cancel)';

  shortcutCaptureHandler = (event) => {
    if (shortcutCaptureId !== id) return;
    event.preventDefault();
    event.stopPropagation();
    if (event.key === 'Escape') {
      stopShortcutCapture({ restore: true });
      return;
    }
    if (event.key === 'Backspace' || event.key === 'Delete') {
      // Reset this shortcut to its default accel.
      const defaults = migrateShortcutsMap({});
      button.dataset.accel = defaults[id].accel;
      button.classList.remove('recording');
      button.textContent = formatAccel(defaults[id].accel, {
        kind: defaults[id].kind,
      });
      stopShortcutCapture({ restore: false });
      validateShortcutsForm();
      return;
    }
    const accel = accelFromKeyEvent(event);
    if (!accel) return;
    button.dataset.accel = accel;
    button.classList.remove('recording');
    const kind = normalizeShortcutEntry(id, { enabled: true, accel }).kind;
    button.textContent = formatAccel(accel, { kind });
    button.title = 'Click to set a new shortcut';
    stopShortcutCapture({ restore: false });
    validateShortcutsForm();
  };
  window.addEventListener('keydown', shortcutCaptureHandler, true);
}

function validateShortcutsForm() {
  const { shortcuts } = readShortcutsForm();
  const conflicts = findShortcutConflicts(shortcuts);
  const err = document.getElementById('shortcuts-error');
  els.shortcutsList?.querySelectorAll('.shortcut-row').forEach((row) => {
    row.classList.remove('conflict');
  });
  if (!conflicts.length) {
    if (err) err.textContent = '';
    if (els.shortcutsSave) els.shortcutsSave.disabled = false;
    return true;
  }
  for (const c of conflicts) {
    for (const id of [c.a, c.b]) {
      if (!id || id === 'reserved') continue;
      const row = els.shortcutsList?.querySelector(`[data-shortcut-row="${id}"]`);
      row?.classList.add('conflict');
    }
  }
  if (err) {
    const first = conflicts[0];
    err.textContent = first.reserved
      ? `“${formatAccel(first.accel)}” is reserved by the system. Choose another.`
      : `Conflict: two actions share the same keys. Change one of them.`;
  }
  if (els.shortcutsSave) els.shortcutsSave.disabled = true;
  return false;
}

function fillShortcutsForm() {
  stopShortcutCapture({ restore: false });
  const map = migrateShortcutsMap(state.settings?.shortcuts || {});
  els.shortcutsList.innerHTML = '';

  const hint = document.createElement('p');
  hint.className = 'hint-text shortcuts-hint';
  hint.textContent =
    'Click a key combo to change it. Use Ctrl/Alt/Shift + a key. Esc cancels, Backspace resets to default.';
  els.shortcutsList.appendChild(hint);

  const err = document.createElement('p');
  err.id = 'shortcuts-error';
  err.className = 'error shortcuts-error';
  els.shortcutsList.appendChild(err);

  for (const group of SHORTCUT_DEFS) {
    const rule = document.createElement('div');
    rule.className = 'section-rule';
    rule.innerHTML = `<span>${group.group}</span>`;
    els.shortcutsList.appendChild(rule);

    const grid = document.createElement('div');
    grid.className = 'shortcut-grid';
    for (const item of group.items) {
      const entry = map[item.id] || normalizeShortcutEntry(item.id, true);
      const row = document.createElement('div');
      row.className = 'shortcut-row';
      row.dataset.shortcutRow = item.id;
      row.innerHTML = `
        <input type="checkbox" data-shortcut="${item.id}" ${entry.enabled ? 'checked' : ''} />
        <span class="shortcut-label">
          <span class="shortcut-label-text">${item.label}</span>
          ${item.hint ? `<span class="shortcut-hint">${item.hint}</span>` : ''}
        </span>
        <button type="button" class="shortcut-bind" data-bind="${item.id}" data-accel="${entry.accel}" title="Click to set a new shortcut">${formatAccel(entry.accel, { kind: entry.kind })}</button>`;
      grid.appendChild(row);
    }
    els.shortcutsList.appendChild(grid);
  }

  els.shortcutsList.querySelectorAll('[data-bind]').forEach((btn) => {
    btn.addEventListener('click', (event) => {
      event.preventDefault();
      startShortcutCapture(btn.dataset.bind, btn);
    });
  });
  els.shortcutsList.querySelectorAll('input[data-shortcut]').forEach((input) => {
    input.addEventListener('change', () => validateShortcutsForm());
  });
  validateShortcutsForm();
}

function readShortcutsForm() {
  const base = migrateShortcutsMap(state.settings?.shortcuts || {});
  for (const input of els.shortcutsList.querySelectorAll('input[data-shortcut]')) {
    const id = input.dataset.shortcut;
    const btn = els.shortcutsList.querySelector(`[data-bind="${id}"]`);
    base[id] = {
      enabled: !!input.checked,
      accel: btn?.dataset.accel || base[id].accel,
    };
  }
  return { shortcuts: migrateShortcutsMap(base) };
}

function anyOverlayOpen() {
  return (
    !els.settingsModal.classList.contains('hidden') ||
    !els.searchModal.classList.contains('hidden') ||
    !els.editAppModal.classList.contains('hidden') ||
    !els.profilesModal?.classList.contains('hidden') ||
    !els.profileNameModal?.classList.contains('hidden') ||
    !els.customAppModal?.classList.contains('hidden') ||
    !els.shortcutsModal.classList.contains('hidden') ||
    state.locked
  );
}

/** Rambox-style overlays: keep guest app visible whenever possible. */
function syncOverlayFromModals() {
  const lockedOpen = !!state.locked;
  const fullOpen =
    lockedOpen ||
    !els.searchModal.classList.contains('hidden') ||
    !els.shortcutsModal.classList.contains('hidden') ||
    !els.profileNameModal?.classList.contains('hidden') ||
    !els.customAppModal?.classList.contains('hidden');
  const drawerOpen =
    !els.settingsModal.classList.contains('hidden') ||
    !els.editAppModal.classList.contains('hidden') ||
    !els.profilesModal?.classList.contains('hidden');

  if (fullOpen) {
    window.asperadock.setOverlay({ open: true, mode: 'full' });
    return;
  }
  if (drawerOpen) {
    const settingsOpen = !els.settingsModal.classList.contains('hidden');
    const drawerWidth = settingsOpen ? SETTINGS_DRAWER_WIDTH : EDIT_DRAWER_WIDTH;
    window.asperadock.setOverlay({
      open: true,
      mode: 'drawer',
      rightInset: Math.min(drawerWidth, Math.round(window.innerWidth * 0.94)),
    });
    return;
  }
  window.asperadock.setOverlay({ open: false });
}

function closeAppMenu() {
  menuServiceId = null;
  // Keep legacy in-page node hidden; real menu is a floating child window.
  els.appMenu?.classList.add('hidden');
  window.asperadock.closeAppMenu?.();
}

function openAppMenu(service, x, y) {
  menuServiceId = service.id;
  els.appMenu?.classList.add('hidden');
  // Guest WebContentsView always paints above dock HTML — float a child window
  // so the menu sits on top without shifting/resizing the running app (Rambox).
  window.asperadock.openAppMenu?.({
    serviceId: service.id,
    x,
    y,
    dark: document.body.classList.contains('theme-dark'),
  });
}

function getServiceById(id) {
  return (state.services || []).find((s) => s.id === id) || null;
}

function openEditApp(id) {
  const service = getServiceById(id);
  if (!service) return;
  closeAppMenu();
  editServiceId = id;
  const cfg = service.config || {};

  els.editAppHeading.textContent = `Edit ${service.name}`;
  els.editAppLogo.innerHTML = logoHtml(
    service.logo,
    service.name.slice(0, 1),
    service.color,
  );
  els.editAppName.value = service.name;
  els.editAppName.dataset.defaultName = service.defaultName || service.name;

  const urlField = document.getElementById('ea-url-field');
  const urlInput = document.getElementById('ea-url');
  if (urlField && urlInput) {
    if (service.isCustom || service.appId === 'custom') {
      urlField.classList.remove('hidden');
      urlInput.value = service.url || '';
    } else {
      urlField.classList.add('hidden');
      urlInput.value = '';
    }
  }

  const setChk = (elId, value) => {
    document.getElementById(elId).checked = !!value;
  };
  setChk('ea-enabled', cfg.enabled !== false);
  setChk('ea-show-name', cfg.showNameInTab !== false);
  setChk('ea-sounds', cfg.allowSounds !== false);
  setChk('ea-notifications', cfg.allowNotifications !== false);
  setChk('ea-hide-body', !!cfg.hideNotificationContent);
  setChk('ea-unread-tab', cfg.displayUnreadInTab !== false);
  setChk('ea-unread-global', cfg.includeUnreadInGlobal !== false);
  setChk('ea-start-hibernated', !!cfg.startHibernated);
  setChk('ea-mobile', !!cfg.forceMobile);
  setChk('ea-no-basic-auth', !!cfg.preventBasicAuth);

  document.getElementById('ea-hibernate').value = cfg.hibernateMinutes ?? 0;
  document.getElementById('ea-autowake').value = cfg.autoWakeMinutes ?? 0;
  document.getElementById('ea-inject-js').value = cfg.injectJs || '';
  document.getElementById('ea-inject-css').value = cfg.injectCss || '';
  document.getElementById('ea-stylish').value = cfg.stylishUrl || '';
  document.getElementById('ea-ua').value = cfg.userAgent || '';

  const spell = document.getElementById('ea-spell');
  if (!cfg.spellChecker) spell.value = 'default';
  else spell.value = Array.isArray(cfg.spellChecker) ? cfg.spellChecker[0] : cfg.spellChecker;

  fillProfileSelect(service.profileId);
  els.editAppModal.classList.remove('hidden');
  syncOverlayFromModals();
}

function fillProfileSelect(selectedId) {
  if (!els.eaProfile) return;
  const profiles = state.profiles || [];
  els.eaProfile.innerHTML = '';
  for (const profile of profiles) {
    const opt = document.createElement('option');
    opt.value = profile.id;
    opt.textContent = profile.name;
    if (profile.id === selectedId) opt.selected = true;
    els.eaProfile.appendChild(opt);
  }
}

function closeEditApp() {
  els.editAppModal.classList.add('hidden');
  editServiceId = null;
  syncOverlayFromModals();
}

async function saveEditApp() {
  if (!editServiceId) return;
  const spellVal = document.getElementById('ea-spell').value;
  const patch = {
    name: (els.editAppName.value || '').trim().slice(0, 10),
    title: (els.editAppName.value || '').trim().slice(0, 10),
    profileId: els.eaProfile?.value || undefined,
    enabled: document.getElementById('ea-enabled').checked,
    showNameInTab: document.getElementById('ea-show-name').checked,
    allowSounds: document.getElementById('ea-sounds').checked,
    allowNotifications: document.getElementById('ea-notifications').checked,
    hideNotificationContent: document.getElementById('ea-hide-body').checked,
    displayUnreadInTab: document.getElementById('ea-unread-tab').checked,
    includeUnreadInGlobal: document.getElementById('ea-unread-global').checked,
    hibernateMinutes: Number(document.getElementById('ea-hibernate').value) || 0,
    startHibernated: document.getElementById('ea-start-hibernated').checked,
    autoWakeMinutes: Number(document.getElementById('ea-autowake').value) || 0,
    injectJs: document.getElementById('ea-inject-js').value,
    injectCss: document.getElementById('ea-inject-css').value,
    stylishUrl: document.getElementById('ea-stylish').value.trim(),
    userAgent: document.getElementById('ea-ua').value.trim(),
    forceMobile: document.getElementById('ea-mobile').checked,
    preventBasicAuth: document.getElementById('ea-no-basic-auth').checked,
    spellChecker: spellVal === 'default' ? null : [spellVal],
    // One Hub-wide link rule — clear any old per-app override.
    linkHandling: null,
  };
  const urlInput = document.getElementById('ea-url');
  const service = getServiceById(editServiceId);
  if (service && (service.isCustom || service.appId === 'custom') && urlInput) {
    patch.url = urlInput.value.trim();
  }
  const result = await window.asperadock.saveAppConfig(editServiceId, patch);
  if (!result?.ok) {
    alert(result?.error || 'Could not save app');
    return;
  }
  closeEditApp();
}

function renderProfiles() {
  if (!els.profilesList) return;
  els.profilesList.innerHTML = '';
  const profiles = state.profiles || [];
  if (!profiles.length) {
    els.profilesList.innerHTML = '<p class="hint-text">No profiles yet.</p>';
    return;
  }

  for (const profile of profiles) {
    const row = document.createElement('div');
    row.className = 'profile-row';

    const meta = document.createElement('div');
    meta.className = 'profile-meta';
    const apps = (state.services || []).filter((s) => s.profileId === profile.id);
    const appNames = apps.map((s) => s.name).join(', ') || 'No apps';
    meta.innerHTML = `<strong>${profile.name}</strong><span>${profile.appCount || 0} app${(profile.appCount || 0) === 1 ? '' : 's'} · ${appNames}</span>`;

    const actions = document.createElement('div');
    actions.className = 'profile-actions';

    const renameBtn = document.createElement('button');
    renameBtn.type = 'button';
    renameBtn.className = 'icon-btn';
    renameBtn.title = 'Rename';
    renameBtn.innerHTML = icon('pencil');
    renameBtn.addEventListener('click', async () => {
      const name = await askProfileName({
        title: 'Rename profile',
        initial: profile.name,
      });
      if (!name || name === profile.name) return;
      const result = await window.asperadock.renameProfile(profile.id, name);
      if (!result.ok) alert(result.error || 'Could not rename');
    });

    const trashBtn = document.createElement('button');
    trashBtn.type = 'button';
    trashBtn.className = 'icon-btn danger-btn';
    trashBtn.title = profile.locked ? 'Primary cannot be deleted' : 'Delete profile';
    trashBtn.disabled = !!profile.locked || (profile.appCount || 0) > 0;
    trashBtn.innerHTML = icon('trash');
    trashBtn.addEventListener('click', async () => {
      if (
        !confirm(
          `Delete profile “${profile.name}”? Its login data will be cleared.`,
        )
      ) {
        return;
      }
      const result = await window.asperadock.deleteProfile(profile.id);
      if (!result.ok) alert(result.error || 'Could not delete');
    });

    actions.append(renameBtn, trashBtn);
    row.append(meta, actions);
    els.profilesList.appendChild(row);
  }
}

function openProfiles() {
  closeAppMenu();
  closeChromeMenu();
  closeNotificationCenter();
  closeSettings();
  closeEditApp();
  renderProfiles();
  els.profilesModal.classList.remove('hidden');
  syncOverlayFromModals();
}

function closeProfiles() {
  els.profilesModal.classList.add('hidden');
  syncOverlayFromModals();
}

/** Rambox-style centered name dialog. Resolves to trimmed name or null. */
let profileNameResolver = null;

function closeProfileNameModal(result = null) {
  if (!els.profileNameModal) return;
  els.profileNameModal.classList.add('hidden');
  const resolve = profileNameResolver;
  profileNameResolver = null;
  syncOverlayFromModals();
  if (resolve) resolve(result);
}

function askProfileName({ title = 'New profile', initial = '' } = {}) {
  return new Promise((resolve) => {
    // Cancel any previous waiter.
    if (profileNameResolver) profileNameResolver(null);
    profileNameResolver = resolve;
    els.profileNameTitle.textContent = title;
    els.profileNameInput.value = initial || '';
    els.profileNameInput.placeholder = "Profile's name";
    els.profileNameModal.classList.remove('hidden');
    syncOverlayFromModals();
    requestAnimationFrame(() => {
      els.profileNameInput.focus();
      els.profileNameInput.select();
    });
  });
}

async function createProfilePrompt(defaultName = '') {
  const name = await askProfileName({
    title: 'New profile',
    initial: defaultName && defaultName !== 'Profile' ? defaultName : '',
  });
  if (!name) return null;
  const result = await window.asperadock.createProfile(name);
  if (!result.ok) {
    alert(result.error || 'Could not create profile');
    return null;
  }
  return result.profile;
}

function openSettings(panelId = 'general') {
  closeAppMenu();
  closeChromeMenu();
  fillSettingsForm();
  showSettingsPanel(panelId);
  els.settingsModal.classList.remove('hidden');
  syncOverlayFromModals();
}

function openAppsSettings() {
  openSettings('apps');
}

function openShortcuts() {
  closeAppMenu();
  closeChromeMenu();
  fillShortcutsForm();
  els.shortcutsModal.classList.remove('hidden');
  syncOverlayFromModals();
}

function closeShortcuts() {
  stopShortcutCapture({ restore: false });
  els.shortcutsModal.classList.add('hidden');
  syncOverlayFromModals();
}

function closeNotificationCenter() {
  els.notifCenter?.classList.add('hidden');
  window.asperadock.closeNotifCenter?.();
}

function openNotificationCenter() {
  closeAppMenu();
  els.notifCenter?.classList.add('hidden');
  const btn = els.notifBtn?.getBoundingClientRect?.();
  window.asperadock.openNotifCenter?.({
    x: btn ? btn.right : window.innerWidth - 16,
    y: btn ? btn.bottom + 6 : 64,
    align: 'right',
    dark: document.body.classList.contains('theme-dark'),
  });
}

function toggleNotificationCenter() {
  closeAppMenu();
  els.notifCenter?.classList.add('hidden');
  const btn = els.notifBtn?.getBoundingClientRect?.();
  window.asperadock.toggleNotifCenter?.({
    x: btn ? btn.right : window.innerWidth - 16,
    y: btn ? btn.bottom + 6 : 64,
    align: 'right',
    dark: document.body.classList.contains('theme-dark'),
  });
}

function openDownloadShelf() {
  closeAppMenu();
  closeChromeMenu();
  closeNotificationCenter();
  const btn = els.downloadsBtn?.getBoundingClientRect?.();
  window.asperadock.openDownloadShelf?.({
    x: btn ? btn.right : window.innerWidth - 16,
    y: btn ? btn.bottom + 6 : 64,
    align: 'right',
    dark: document.body.classList.contains('theme-dark'),
  });
}

function toggleDownloadShelf() {
  closeAppMenu();
  closeChromeMenu();
  closeNotificationCenter();
  const btn = els.downloadsBtn?.getBoundingClientRect?.();
  window.asperadock.toggleDownloadShelf?.({
    x: btn ? btn.right : window.innerWidth - 16,
    y: btn ? btn.bottom + 6 : 64,
    align: 'right',
    dark: document.body.classList.contains('theme-dark'),
  });
}

function closeChromeMenu() {
  els.chromeMenu?.classList.add('hidden');
  window.asperadock.closeChromeMenu?.();
}

function openChromeMenu() {
  closeAppMenu();
  els.chromeMenu?.classList.add('hidden');
  const btn = els.menuBtn?.getBoundingClientRect?.();
  window.asperadock.openChromeMenu?.({
    x: btn ? btn.right : window.innerWidth - 16,
    y: btn ? btn.bottom + 6 : 64,
    align: 'right',
    dark: document.body.classList.contains('theme-dark'),
  });
}

function toggleChromeMenu() {
  closeAppMenu();
  els.chromeMenu?.classList.add('hidden');
  const btn = els.menuBtn?.getBoundingClientRect?.();
  window.asperadock.toggleChromeMenu?.({
    x: btn ? btn.right : window.innerWidth - 16,
    y: btn ? btn.bottom + 6 : 64,
    align: 'right',
    dark: document.body.classList.contains('theme-dark'),
  });
}

async function ensureLockPasswordConfigured() {
  if (state.settings?.lockEnabled && state.settings?.hasLockPassword) {
    return true;
  }

  const password = window.prompt(
    'Set a password to lock Aspera Hub when you step away.\n\nEnter a new password:',
  );
  if (password == null) return false;
  if (!String(password).trim()) {
    alert('Password cannot be empty.');
    return false;
  }
  const confirm = window.prompt('Confirm password:');
  if (confirm == null) return false;
  if (password !== confirm) {
    alert('Passwords do not match.');
    return false;
  }
  await window.asperadock.saveSettings({
    lockEnabled: true,
    lockPassword: password,
  });
  return true;
}

async function lockHubFromUi() {
  if (state.locked) return;
  const ready = await ensureLockPasswordConfigured();
  if (!ready) return;
  const result = await window.asperadock.lock();
  if (!result?.ok) {
    if (result?.needSetup) {
      alert('Set a lock password in Settings → Security, then try again.');
      openSettings('security');
      return;
    }
    alert(result?.error || 'Could not lock Aspera Hub.');
  }
}

function handleChromeAction(action) {
  if (action === 'web-search') {
    openWebSearch();
    return;
  }
  if (action === 'notes') {
    openNotes();
    return;
  }
  if (action === 'search') openSearch();
  if (action === 'settings') openSettings();
  if (action === 'ai-settings') openAiSettings();
  if (action === 'profiles') openProfiles();
  if (action === 'shortcuts') openShortcuts();
  if (action === 'lock') lockHubFromUi();
  if (action === 'add-app') openAppsSettings();
  if (action === 'catch-up') {
    window.asperadock.aiCatchUp?.({
      dark: document.body.classList.contains('theme-dark'),
    });
  }
  if (action === 'aspera-ai' || action === 'summarize') {
    window.asperadock.aiOpenInbox?.({
      dark: document.body.classList.contains('theme-dark'),
    });
  }
  if (action === 'check-updates') {
    runUpdateCheck();
  }
  if (action === 'website') {
    openAsperaWebsite();
  }
}

function closeSettings() {
  els.settingsModal.classList.add('hidden');
  syncOverlayFromModals();
}

let searchChatTimer = null;
let searchChatToken = 0;

function openSearch() {
  closeAppMenu();
  closeChromeMenu();
  els.searchModal.classList.remove('hidden');
  els.searchInput.value = '';
  renderSearch('');
  els.searchInput.focus();
  syncOverlayFromModals();
}

function closeSearch() {
  els.searchModal.classList.add('hidden');
  if (searchChatTimer) {
    clearTimeout(searchChatTimer);
    searchChatTimer = null;
  }
  syncOverlayFromModals();
}

function appendSearchSection(label) {
  const li = document.createElement('li');
  li.className = 'search-section';
  li.textContent = label;
  els.searchResults.appendChild(li);
}

function renderSearch(query) {
  const q = query.trim().toLowerCase();
  const matches = (state.services || []).filter((s) => {
    const hay = `${s.name} ${s.title || ''} ${s.appId || ''}`.toLowerCase();
    return !q || hay.includes(q);
  });
  els.searchResults.innerHTML = '';
  appendSearchSection('Apps');
  if (!matches.length) {
    const empty = document.createElement('li');
    empty.className = 'search-empty';
    empty.textContent = 'No matching apps';
    els.searchResults.appendChild(empty);
  } else {
    matches.forEach((service, index) => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      if (index === 0 && !q) btn.classList.add('active');
      btn.innerHTML = `${logoHtml(service.logo, (service.name || '?').slice(0, 1), service.color)}<span>${service.title || service.name}</span>`;
      btn.querySelector('svg')?.classList.add('search-logo');
      btn.addEventListener('click', async () => {
        await window.asperadock.activate(service.id);
        closeSearch();
      });
      li.appendChild(btn);
      els.searchResults.appendChild(li);
    });
  }

  appendSearchSection('Chats');
  const chatPlaceholder = document.createElement('li');
  chatPlaceholder.className = 'search-empty';
  chatPlaceholder.dataset.role = 'chat-results';
  chatPlaceholder.textContent = q
    ? 'Searching names & message text across open accounts…'
    : 'Search chat names or recent message text in WhatsApp & Arattai';
  els.searchResults.appendChild(chatPlaceholder);

  if (searchChatTimer) clearTimeout(searchChatTimer);
  const token = ++searchChatToken;
  if (!q) return;
  searchChatTimer = setTimeout(async () => {
    try {
      const result = await window.asperadock.searchChats?.(query.trim());
      if (token !== searchChatToken) return;
      const chats = result?.chats || [];
      const host = els.searchResults.querySelector('[data-role="chat-results"]');
      if (!host) return;
      if (!chats.length) {
        host.textContent =
          'No matching chats or recent message text in open accounts. Open the chat (or keep it in the list) and try a shorter phrase.';
        return;
      }
      host.remove();
      for (const chat of chats) {
        const li = document.createElement('li');
        const btn = document.createElement('button');
        btn.type = 'button';
        const matchLabel =
          chat.match === 'message'
            ? 'Message'
            : chat.match === 'preview'
              ? 'Recent message'
              : 'Chat';
        btn.innerHTML = logoHtml(
          chat.logo,
          (chat.name || '?').slice(0, 1),
          chat.color,
        );
        const span = document.createElement('span');
        const title = document.createElement('strong');
        title.style.fontWeight = '700';
        title.textContent = chat.name || 'Chat';
        const meta = document.createElement('small');
        meta.style.cssText = 'display:block;opacity:.65;font-weight:500';
        meta.textContent = [chat.accountLabel, matchLabel].filter(Boolean).join(' · ');
        span.append(title, meta);
        if (chat.snippet) {
          const snip = document.createElement('small');
          snip.style.cssText =
            'display:block;opacity:.75;font-weight:500;margin-top:2px';
          snip.textContent = chat.snippet;
          span.appendChild(snip);
        }
        btn.appendChild(span);
        btn.querySelector('svg')?.classList.add('search-logo');
        btn.addEventListener('click', async () => {
          await window.asperadock.openInboxChat?.({
            serviceId: chat.serviceId,
            name: chat.name,
            chatKey: chat.chatKey,
          });
          closeSearch();
        });
        li.appendChild(btn);
        els.searchResults.appendChild(li);
      }
    } catch {
      const host = els.searchResults.querySelector('[data-role="chat-results"]');
      if (host && token === searchChatToken) {
        host.textContent = 'Chat search unavailable';
      }
    }
  }, 220);
}

function renderLock() {
  if (state.locked) {
    els.lockScreen.classList.remove('hidden');
    els.lockPassword.value = '';
    els.lockError.textContent = '';
    els.lockPassword.focus();
    syncOverlayFromModals();
  } else {
    els.lockScreen.classList.add('hidden');
    syncOverlayFromModals();
  }
}

function render() {
  applyChromeClasses();
  renderApps();
  renderEmptyState();
  renderChromeActions();
  paintAppVersion();
  renderLock();
  if (!els.settingsModal.classList.contains('hidden')) {
    renderCatalog();
    renderInstances();
  }
  if (!els.profilesModal?.classList.contains('hidden')) renderProfiles();
  requestAnimationFrame(reportChromeSize);
}

function runUpdateCheck() {
  setUpdateStatus('Checking for updates…');
  return Promise.resolve(window.asperadock.updateCheck?.())
    .catch((err) => setUpdateStatus(`Update error: ${err?.message || err}`))
    .finally(() => refreshUpdateStatus());
}

els.downloadsBtn?.addEventListener('click', () => {
  toggleDownloadShelf();
});
els.extensionsBtn?.addEventListener('click', () => {
  window.asperadock.openExtensions?.({
    dark: document.body.classList.contains('theme-dark'),
  });
});
els.checkUpdatesBtn?.addEventListener('click', () => {
  runUpdateCheck();
});
els.menuBtn.addEventListener('click', (event) => {
  event.stopPropagation();
  toggleChromeMenu();
});
els.asperaAiBtn?.addEventListener('click', (event) => {
  event.stopPropagation();
  closeChromeMenu();
  closeAppMenu();
  window.asperadock.aiOpenInbox?.({
    dark: document.body.classList.contains('theme-dark'),
    skill: 'summarize',
  });
});
els.webSearchBtn?.addEventListener('click', (event) => {
  event.stopPropagation();
  closeChromeMenu();
  closeAppMenu();
  openWebSearch();
});
els.notesBtn?.addEventListener('click', (event) => {
  event.stopPropagation();
  closeChromeMenu();
  closeAppMenu();
  openNotes();
});
els.settingsClose.addEventListener('click', closeSettings);
els.settingsModal?.querySelector('.settings-nav')?.addEventListener('click', (event) => {
  const btn = event.target.closest('[data-settings-panel]');
  if (!btn) return;
  showSettingsPanel(btn.dataset.settingsPanel);
});
els.lockBtn?.addEventListener('click', () => {
  lockHubFromUi();
});
els.asperaConnectBtn?.addEventListener('click', () => {
  window.asperadock.openAsperaConnect?.();
});
els.zoomOutBtn?.addEventListener('click', () => {
  changeActiveZoom({ delta: -ZOOM_STEP });
});
els.zoomInBtn?.addEventListener('click', () => {
  changeActiveZoom({ delta: ZOOM_STEP });
});
els.zoomResetBtn?.addEventListener('click', () => {
  changeActiveZoom({ exact: 1 });
});
els.navBackBtn?.addEventListener('click', () => navigateActive('back'));
els.navForwardBtn?.addEventListener('click', () => navigateActive('forward'));
els.navReloadBtn?.addEventListener('click', () => {
  window.asperadock.reloadActive?.();
});
els.navCopyLinkBtn?.addEventListener('click', async () => {
  const btn = els.navCopyLinkBtn;
  const result = await window.asperadock.copyActiveLink?.();
  if (!btn) return;
  const prevTitle = btn.getAttribute('title') || 'Copy link — current page URL';
  if (result?.ok) {
    btn.setAttribute('title', 'Copied!');
    btn.setAttribute('aria-label', 'Copied');
    setTimeout(() => {
      btn.setAttribute('title', prevTitle);
      btn.setAttribute('aria-label', 'Copy link');
    }, 1600);
  } else if (result?.error) {
    btn.setAttribute('title', result.error);
    setTimeout(() => btn.setAttribute('title', prevTitle), 2200);
  }
});
els.addAppBtn.addEventListener('click', openAppsSettings);
els.emptyAddBtn.addEventListener('click', openAppsSettings);

els.chromeMenu?.addEventListener('click', (event) => {
  const btn = event.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.dataset.action;
  closeChromeMenu();
  handleChromeAction(action);
  if (action === 'focus') window.asperadock.toggleFocus?.();
  if (action === 'mute') window.asperadock.toggleMute?.();
  if (action === 'reload') window.asperadock.reloadActive();
  if (action === 'back') navigateActive('back');
  if (action === 'forward') navigateActive('forward');
  if (action === 'home') {
    const id = state?.activeServiceId;
    if (id) window.asperadock.appNavigate?.(id, 'home');
  }
  if (action === 'free-ram') window.asperadock.hibernateBackground();
  if (action === 'copy-link') window.asperadock.copyActiveLink?.();
  if (action === 'about') window.asperadock.showAbout?.();
  if (action === 'aspera-connect') window.asperadock.openAsperaConnect?.();
  if (action === 'website') openAsperaWebsite();
});

document.getElementById('empty-website-link')?.addEventListener('click', openAsperaWebsite);
document.getElementById('settings-website-link')?.addEventListener('click', openAsperaWebsite);
document
  .getElementById('settings-general-website-link')
  ?.addEventListener('click', openAsperaWebsite);

function paintZohoCrmStatus(status) {
  const el = document.getElementById('zoho-crm-status');
  if (!el) return;
  if (status?.fleetLookup || status?.mode === 'fleet-lookup') {
    const synced = status.fleetSyncedAt
      ? ` · last connect ${new Date(status.fleetSyncedAt).toLocaleString()}`
      : '';
    el.textContent = `Status: Fleet token saved on this PC (Vercel)${synced}. If lookup fails, paste a fresh invite and Connect again.`;
    return;
  }
  if (status?.configured) {
    el.textContent = `Status: Connected locally (${status.dc || status.apiDomain || 'ready'}) — admin fallback`;
  } else {
    const needFleet = !status?.hasFleetToken || !status?.fleetUrl;
    el.textContent = needFleet
      ? 'Status: Not configured — set Fleet API URL + token, then Connect company fleet'
      : 'Status: Fleet token saved — click Connect company fleet (or add admin Zoho keys)';
  }
}

function setZohoCrmFeedback(text, isError = false) {
  const el = document.getElementById('zoho-crm-feedback');
  if (!el) return;
  el.textContent = text || '';
  el.style.color = isError ? '#b91c1c' : '';
}

function secretFieldValue(id) {
  const raw = String(document.getElementById(id)?.value || '').trim();
  if (!raw || raw === '[configured]') return '';
  return raw;
}

async function saveZohoCrmCredentials() {
  setZohoCrmFeedback('Saving…');
  try {
    const result = await window.asperadock.zohoCrmSave({
      enabled: document.getElementById('set-zoho-crm-enabled')?.checked !== false,
      dc: document.getElementById('set-zoho-crm-dc')?.value || 'in',
      fleetUrl: document.getElementById('set-zoho-crm-fleet-url')?.value || '',
      fleetToken: secretFieldValue('set-zoho-crm-fleet-token'),
      clientId: secretFieldValue('set-zoho-crm-client-id'),
      clientSecret: secretFieldValue('set-zoho-crm-client-secret'),
      refreshToken: secretFieldValue('set-zoho-crm-refresh'),
    });
    if (result?.ok === false) {
      setZohoCrmFeedback(result.error || 'Could not save.', true);
      return;
    }
    paintZohoCrmStatus(result);
    setZohoCrmFeedback(
      result?.configured
        ? 'Saved.'
        : 'Saved — Connect company fleet (recommended) or add admin refresh token.',
    );
    fillSettingsForm();
  } catch (err) {
    setZohoCrmFeedback(String(err?.message || err), true);
  }
}

async function pullZohoCrmFromFleet() {
  const tokenInput = document.getElementById('set-zoho-crm-fleet-token');
  const pasted = secretFieldValue('set-zoho-crm-fleet-token');
  // Password fields show dots for "[configured]" — Connect must get a fresh invite paste.
  if (!pasted) {
    setZohoCrmFeedback(
      'Clear the Fleet token field, paste a fresh one-time invite (ahf-inv_… from the fleet console), then click Connect company fleet again.',
      true,
    );
    tokenInput?.focus();
    tokenInput?.select?.();
    return;
  }
  if (!/^ahf-inv_/i.test(pasted) && !/^ahf_[a-f0-9]{16}_/i.test(pasted)) {
    setZohoCrmFeedback(
      'Paste a one-time invite from the fleet console (starts with ahf-inv_). The master fleet token will not work.',
      true,
    );
    return;
  }
  setZohoCrmFeedback('Connecting to company fleet…');
  try {
    const result = await window.asperadock.zohoCrmFleetPull({
      fleetUrl: document.getElementById('set-zoho-crm-fleet-url')?.value || '',
      fleetToken: pasted,
    });
    if (!result?.ok) {
      setZohoCrmFeedback(result?.error || 'Fleet connect failed.', true);
      return;
    }
    paintZohoCrmStatus(result);
    // Clear the invite from the password field after enroll (device token stays encrypted on disk).
    if (tokenInput) tokenInput.value = '';
    let msg =
      result?.message ||
      'Connected to company fleet. This PC is enrolled — Zoho secrets stay on Vercel.';
    if (result?.clipboardScrubbed) {
      msg += ' Invite cleared from clipboard on this PC.';
    }
    setZohoCrmFeedback(msg);
    fillSettingsForm();
  } catch (err) {
    setZohoCrmFeedback(String(err?.message || err), true);
  }
}

async function connectZohoCrmGrant() {
  const code = secretFieldValue('set-zoho-crm-grant');
  if (!code) {
    setZohoCrmFeedback('Paste a grant code first.', true);
    return;
  }
  setZohoCrmFeedback('Exchanging grant code…');
  try {
    const result = await window.asperadock.zohoCrmConnect({
      dc: document.getElementById('set-zoho-crm-dc')?.value || 'in',
      clientId: secretFieldValue('set-zoho-crm-client-id'),
      clientSecret: secretFieldValue('set-zoho-crm-client-secret'),
      code,
    });
    if (!result?.ok) {
      setZohoCrmFeedback(result?.error || 'Connect failed.', true);
      return;
    }
    setZohoCrmFeedback('Connected — refresh token stored encrypted.');
    fillSettingsForm();
  } catch (err) {
    setZohoCrmFeedback(String(err?.message || err), true);
  }
}

els.settingsSave.addEventListener('click', async () => {
  const patch = readSettingsForm();
  if (patch.lockEnabled && patch.lockPassword === undefined && !state.settings.lockEnabled) {
    const pwd = document.getElementById('set-lock-password').value;
    if (!pwd) {
      alert('Set a password to enable lock.');
      return;
    }
  }
  try {
    const result = await window.asperadock.saveSettings(patch);
    if (result && result.ok === false) {
      alert(result.error || 'Could not save settings.');
      return;
    }
    // Persist Zoho secrets separately (encrypted) when fields were edited.
    const hasSecretEdits =
      secretFieldValue('set-zoho-crm-fleet-token') ||
      secretFieldValue('set-zoho-crm-client-id') ||
      secretFieldValue('set-zoho-crm-client-secret') ||
      secretFieldValue('set-zoho-crm-refresh');
    if (hasSecretEdits || patch.zohoCrmFleetUrl) {
      await window.asperadock.zohoCrmSave({
        enabled: patch.zohoCrmEnabled !== false,
        dc: patch.zohoCrmDc || 'in',
        fleetUrl: patch.zohoCrmFleetUrl || '',
        fleetToken: secretFieldValue('set-zoho-crm-fleet-token'),
        clientId: secretFieldValue('set-zoho-crm-client-id'),
        clientSecret: secretFieldValue('set-zoho-crm-client-secret'),
        refreshToken: secretFieldValue('set-zoho-crm-refresh'),
      });
    }
    closeSettings();
  } catch (err) {
    alert(String(err?.message || err || 'Could not save settings.'));
  }
});

document.getElementById('zoho-crm-save-btn')?.addEventListener('click', () => {
  saveZohoCrmCredentials().catch(() => {});
});
document.getElementById('zoho-crm-fleet-pull-btn')?.addEventListener('click', () => {
  pullZohoCrmFromFleet().catch(() => {});
});
document.getElementById('zoho-crm-connect-btn')?.addEventListener('click', () => {
  connectZohoCrmGrant().catch(() => {});
});
document.getElementById('zoho-crm-test-btn')?.addEventListener('click', async () => {
  setZohoCrmFeedback('Testing…');
  try {
    await window.asperadock.saveSettings({
      zohoCrmEnabled: document.getElementById('set-zoho-crm-enabled')?.checked !== false,
      zohoCrmDc: document.getElementById('set-zoho-crm-dc')?.value || 'in',
    });
    if (
      secretFieldValue('set-zoho-crm-client-id') ||
      secretFieldValue('set-zoho-crm-client-secret') ||
      secretFieldValue('set-zoho-crm-refresh')
    ) {
      await saveZohoCrmCredentials();
    }
    const result = await window.asperadock.zohoCrmTest();
    if (!result?.ok) {
      setZohoCrmFeedback(result?.error || 'Test failed.', true);
      return;
    }
    setZohoCrmFeedback(result.message || 'Connected.');
  } catch (err) {
    setZohoCrmFeedback(String(err?.message || err), true);
  }
});
document.getElementById('zoho-crm-clear-btn')?.addEventListener('click', async () => {
  if (
    !confirm(
      'Clear Zoho CRM / company fleet from this PC?\n\nThis removes the Fleet API URL, device token, and any local Zoho keys stored here.',
    )
  ) {
    return;
  }
  try {
    await window.asperadock.zohoCrmClear();
    // Refresh state before painting — broadcast may not have landed yet.
    state = await window.asperadock.getState();
    setZohoCrmFeedback('Cleared fleet URL, device token, and local Zoho keys.');
    fillSettingsForm();
  } catch (err) {
    setZohoCrmFeedback(String(err?.message || err), true);
  }
});

els.shortcutsSave.addEventListener('click', async () => {
  stopShortcutCapture({ restore: true });
  if (!validateShortcutsForm()) return;
  try {
    const result = await window.asperadock.saveSettings(readShortcutsForm());
    if (result && result.ok === false) {
      alert(result.error || 'Could not save shortcuts.');
      return;
    }
    closeShortcuts();
  } catch (err) {
    alert(String(err?.message || err || 'Could not save shortcuts.'));
  }
});
els.shortcutsClose.addEventListener('click', () => {
  stopShortcutCapture({ restore: false });
  closeShortcuts();
});
els.shortcutsModal.addEventListener('click', (event) => {
  if (event.target === els.shortcutsModal) {
    stopShortcutCapture({ restore: false });
    closeShortcuts();
  }
});

els.browseDownload.addEventListener('click', async () => {
  const result = await window.asperadock.pickDownloadDir();
  if (result.path) {
    document.getElementById('set-download-path').value = result.path;
  }
});

els.searchInput.addEventListener('input', () => renderSearch(els.searchInput.value));
els.searchInput.addEventListener('keydown', async (event) => {
  if (event.key === 'Escape') closeSearch();
  if (event.key === 'Enter') {
    const first = els.searchResults.querySelector('button');
    first?.click();
  }
});

els.searchModal.addEventListener('click', (event) => {
  if (event.target === els.searchModal) closeSearch();
});

els.settingsModal.addEventListener('click', (event) => {
  if (event.target === els.settingsModal) closeSettings();
});

els.unlockBtn.addEventListener('click', async () => {
  const result = await window.asperadock.unlock(els.lockPassword.value);
  if (!result.ok) els.lockError.textContent = result.error || 'Failed';
});

els.lockPassword.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') els.unlockBtn.click();
});

els.notifBtn.addEventListener('click', (event) => {
  event.stopPropagation();
  toggleNotificationCenter();
});
els.notifClear.addEventListener('click', async () => {
  await window.asperadock.clearNotifications?.();
});
els.notifReadAll.addEventListener('click', async () => {
  await window.asperadock.markAllRead?.();
});

window.addEventListener('resize', () => requestAnimationFrame(reportChromeSize));

window.asperadock.onOpenSettings(openSettings);
window.asperadock.onOpenAppsSettings?.(openAppsSettings);
window.asperadock.onOpenProfiles?.(openProfiles);
window.asperadock.onOpenSearch?.(openSearch);
window.asperadock.onOpenFind?.(openFindBar);
window.asperadock.onSyncOverlay?.(syncOverlayFromModals);
window.asperadock.onOpenEditApp?.((id) => {
  if (id) openEditApp(id);
});
window.asperadock.onConfirmRemoveApp?.((id) => {
  const service = (state.services || []).find((s) => s.id === id);
  if (!service) return;
  closeAppTab(service);
});
window.asperadock.onChromeAction?.(handleChromeAction);
window.asperadock.onOpenAiSettings?.(openAiSettings);
window.asperadock.onRequestLock?.(lockHubFromUi);

document.getElementById('ai-catch-up-btn')?.addEventListener('click', () => {
  window.asperadock.aiCatchUp?.({
    dark: document.body.classList.contains('theme-dark'),
  });
});
document.getElementById('set-ai-extra-1')?.addEventListener('change', () => {
  syncAiExtraLanguageOptions();
});
document.getElementById('set-ai-extra-2')?.addEventListener('change', () => {
  syncAiExtraLanguageOptions();
});

async function patchMenuFlag(key, checked) {
  if (!menuServiceId) return;
  await window.asperadock.saveAppConfig(menuServiceId, { [key]: checked });
}

els.appMenuEdit?.addEventListener('click', () => {
  if (menuServiceId) openEditApp(menuServiceId);
});
els.appMenuHome?.addEventListener('click', async () => {
  if (!menuServiceId) return;
  await window.asperadock.appNavigate(menuServiceId, 'home');
  closeAppMenu();
});
els.appMenuReload?.addEventListener('click', async () => {
  if (!menuServiceId) return;
  await window.asperadock.appNavigate(menuServiceId, 'reload');
});
els.appMenuEnabled?.addEventListener('change', () =>
  patchMenuFlag('enabled', els.appMenuEnabled.checked),
);
els.appMenuSound?.addEventListener('change', () =>
  patchMenuFlag('allowSounds', els.appMenuSound.checked),
);
els.appMenuNotifications?.addEventListener('change', () =>
  patchMenuFlag('allowNotifications', els.appMenuNotifications.checked),
);
els.appMenuWarm?.addEventListener('change', async () => {
  if (!menuServiceId) return;
  const desired = els.appMenuWarm.checked;
  els.appMenuWarm.disabled = true;
  const result = await window.asperadock.toggleKeepWarm?.(menuServiceId);
  els.appMenuWarm.disabled = false;
  if (result && !result.ok) {
    alert(result.error || 'Could not change warm-app selection.');
    els.appMenuWarm.checked = !desired;
  } else if (result && typeof result.keepWarm === 'boolean') {
    els.appMenuWarm.checked = result.keepWarm;
  }
});

els.editAppClose.addEventListener('click', closeEditApp);
els.editAppSave.addEventListener('click', saveEditApp);
els.editAppRemove.addEventListener('click', async () => {
  if (!editServiceId) return;
  const service = getServiceById(editServiceId);
  if (confirm(`Remove ${service?.title || service?.name || 'this app'}?`)) {
    await window.asperadock.removeService(editServiceId);
    closeEditApp();
  }
});
els.editAppClearSession?.addEventListener('click', async () => {
  if (!editServiceId) return;
  const service = getServiceById(editServiceId);
  const profileName = service?.profileName || 'this profile';
  const shared = (state.services || []).filter(
    (s) => s.profileId === service?.profileId,
  );
  const extra =
    shared.length > 1
      ? `\n\nAlso signs out: ${shared.map((s) => s.name).join(', ')}`
      : '';
  if (
    confirm(
      `Clear login data for profile “${profileName}”?${extra}`,
    )
  ) {
    await window.asperadock.clearSession(editServiceId);
  }
});

els.eaProfileAdd?.addEventListener('click', async () => {
  const profile = await createProfilePrompt('');
  if (!profile) return;
  fillProfileSelect(profile.id);
});

els.profilesClose?.addEventListener('click', closeProfiles);
els.profilesCreate?.addEventListener('click', async () => {
  const profile = await createProfilePrompt('');
  if (profile) renderProfiles();
});
els.profilesModal?.addEventListener('click', (event) => {
  if (event.target === els.profilesModal) closeProfiles();
});

function submitProfileName() {
  const name = (els.profileNameInput?.value || '').trim();
  if (!name) {
    els.profileNameInput?.focus();
    return;
  }
  closeProfileNameModal(name);
}

els.profileNameOk?.addEventListener('click', submitProfileName);
els.profileNameCancel?.addEventListener('click', () => closeProfileNameModal(null));
els.profileNameX?.addEventListener('click', () => closeProfileNameModal(null));
els.profileNameModal?.addEventListener('click', (event) => {
  if (event.target === els.profileNameModal) closeProfileNameModal(null);
});
els.profileNameInput?.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    event.preventDefault();
    submitProfileName();
  }
  if (event.key === 'Escape') {
    event.preventDefault();
    closeProfileNameModal(null);
  }
});

function openCustomAppModal() {
  alert('Custom apps are disabled — only the Aspera catalog is available.');
}

function closeCustomAppModal() {
  els.customAppModal?.classList.add('hidden');
  syncOverlayFromModals();
}

async function submitCustomApp() {
  alert('Custom apps are disabled — only the Aspera catalog is available.');
  closeCustomAppModal();
}

els.customAppOk?.addEventListener('click', submitCustomApp);
els.customAppCancel?.addEventListener('click', closeCustomAppModal);
els.customAppX?.addEventListener('click', closeCustomAppModal);
els.customAppModal?.addEventListener('click', (event) => {
  if (event.target === els.customAppModal) closeCustomAppModal();
});
els.customAppUrl?.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    event.preventDefault();
    if (!(els.customAppName?.value || '').trim()) {
      try {
        const host = new URL(
          els.customAppUrl.value.includes('://')
            ? els.customAppUrl.value
            : `https://${els.customAppUrl.value}`,
        ).hostname.replace(/^www\./, '');
        els.customAppName.value = host.slice(0, 10);
      } catch {
        // ignore
      }
    }
    submitCustomApp();
  }
  if (event.key === 'Escape') closeCustomAppModal();
});

function openFindBar() {
  // Keep legacy in-page bar hidden — guest WebContentsView covers it, so Find
  // is a floating popup that does not push the page down.
  els.findBar?.classList.add('hidden');
  window.asperadock.openFindBar?.({
    dark: document.body.classList.contains('theme-dark'),
  });
}

function closeFindBar() {
  els.findBar?.classList.add('hidden');
  window.asperadock.closeFindBar?.();
}

function openWebSearch() {
  window.asperadock.openWebSearch?.({
    dark: document.body.classList.contains('theme-dark'),
  });
}

function closeWebSearch() {
  window.asperadock.closeWebSearch?.();
}

function openNotes() {
  window.asperadock.openNotes?.({
    dark: document.body.classList.contains('theme-dark'),
  });
}

function closeNotes() {
  window.asperadock.closeNotes?.();
}

els.editAppModal.addEventListener('click', (event) => {
  if (event.target === els.editAppModal) closeEditApp();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    // Floating Find handles Escape in its own window / guest shortcut path.
    if (!els.customAppModal?.classList.contains('hidden')) closeCustomAppModal();
    else if (!els.profileNameModal?.classList.contains('hidden')) closeProfileNameModal(null);
    else if (!els.profilesModal?.classList.contains('hidden')) closeProfiles();
    else if (!els.editAppModal.classList.contains('hidden')) closeEditApp();
    else if (!els.shortcutsModal.classList.contains('hidden')) closeShortcuts();
    else if (!els.settingsModal.classList.contains('hidden')) closeSettings();
    else if (!els.searchModal.classList.contains('hidden')) closeSearch();
    else {
      closeFindBar();
      closeWebSearch();
      closeNotes();
      closeChromeMenu();
      closeNotificationCenter();
      closeAppMenu();
    }
  }
});

function installRendererErrorReporting() {
  const send = (kind, message, error = null, extra = null) => {
    try {
      window.asperadock.reportError?.({
        kind,
        message,
        error: error
          ? {
              name: error.name,
              message: error.message,
              stack: error.stack,
            }
          : null,
        source: 'renderer',
        extra,
      });
    } catch {
      // ignore
    }
  };

  window.addEventListener('error', (event) => {
    send('window-error', event.message || 'window error', event.error, {
      filename: event.filename,
      lineno: event.lineno,
      colno: event.colno,
    });
  });

  window.addEventListener('unhandledrejection', (event) => {
    const reason = event.reason;
    const error =
      reason instanceof Error
        ? reason
        : new Error(typeof reason === 'string' ? reason : JSON.stringify(reason));
    send('unhandledrejection', error.message, error);
  });

  // Heartbeat so main can detect UI freezes.
  setInterval(() => {
    window.asperadock.heartbeat?.();
  }, 2000);

  // Animation-frame watchdog: if rAF stalls, report a freeze from the UI side too.
  let lastFrame = performance.now();
  let freezeSentAt = 0;
  const tick = (now) => {
    const gap = now - lastFrame;
    lastFrame = now;
    if (gap > 12000 && now - freezeSentAt > 30000) {
      freezeSentAt = now;
      send('ui-freeze', `requestAnimationFrame stalled ${Math.round(gap)}ms`, null, {
        gapMs: Math.round(gap),
      });
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

document.getElementById('open-error-reports')?.addEventListener('click', () => {
  window.asperadock.openErrorReports?.();
});

function setUpdateStatus(text) {
  const el = document.getElementById('update-status-text');
  if (el) el.textContent = text;
}

async function refreshUpdateStatus() {
  try {
    const status = await window.asperadock.updateStatus?.();
    if (!status) return;
    if (status.pending) {
      const notes = String(status.pending.notes || '')
        .replace(/\s+/g, ' ')
        .trim();
      const shortNotes =
        notes.length > 110 ? `${notes.slice(0, 107).trim()}…` : notes;
      const head = status.pending.downloaded
        ? `Update ${status.pending.version} ready — restart to apply`
        : `Update ${status.pending.version} available`;
      setUpdateStatus(shortNotes ? `${head} · ${shortNotes}` : head);
    } else {
      setUpdateStatus(`Up to date · v${status.currentVersion} (${status.channel})`);
    }
  } catch {
    setUpdateStatus('');
  }
}

document.getElementById('check-updates')?.addEventListener('click', () => {
  runUpdateCheck();
});

window.asperadock.onUpdateEvent?.((data) => {
  if (!data) return;
  switch (data.event) {
    case 'checking':
      setUpdateStatus('Checking for updates…');
      break;
    case 'up-to-date':
      setUpdateStatus(`Up to date · v${data.version || ''}`);
      break;
    case 'available': {
      const notes = String(data.notes || '')
        .replace(/\s+/g, ' ')
        .trim();
      const shortNotes =
        notes.length > 90 ? `${notes.slice(0, 87).trim()}…` : notes;
      setUpdateStatus(
        shortNotes
          ? `Update ${data.version} available · ${shortNotes}`
          : `Update ${data.version} available — downloading…`,
      );
      break;
    }
    case 'download-progress':
      setUpdateStatus(`Downloading update… ${data.percent || 0}%`);
      break;
    case 'downloaded':
      setUpdateStatus(`Update ${data.version} ready — restart to apply`);
      break;
    case 'installing':
      setUpdateStatus('Installing update…');
      break;
    case 'error':
      setUpdateStatus(`Update error: ${data.message || 'unknown'}`);
      break;
    default:
      break;
  }
});

async function boot() {
  paintToolbarIcons();
  installRendererErrorReporting();
  state = await window.asperadock.getState();
  render();
  refreshUpdateStatus();
  window.asperadock.onState((next) => {
    state = next;
    render();
  });
  window.asperadock.onNavState?.((nav) => {
    state = {
      ...state,
      nav: nav || { canGoBack: false, canGoForward: false, zoomFactor: 1 },
    };
    renderChromeActions();
  });
  window.asperadock.onDownloadShelfAuto?.(() => {
    openDownloadShelf();
  });
}

boot();
