import { APP_IDS, APP_TITLES, APP_SHORT_NAMES } from './suite-config.mjs';

export const SELECTOR_CONTRACT = {
  menuBar: 'header[data-testid="desktop-menu-bar"]',
  dock: 'nav[data-testid="desktop-dock"]',
  workspace: 'div[data-testid="desktop-workspace"]',
  windowPrefix: 'section[data-testid="window-',
  titlebarPrefix: 'div[data-testid="window-titlebar-',
  dockItemPrefix: 'button[data-testid="dock-item-',
  closeButton: 'button[aria-label="Fermer"]',
  minimizeButton: 'button[aria-label="Réduire"]',
  maximizeButton: 'button[aria-label="Agrandir"]',
  sysAdminMenuBtn: 'button[title="Ouvrir le Centre de Gouvernance par Rôle"]',
  finderSearchInput: 'input[placeholder="Filtrer un système..."]',
};

export const SHORTCUT_LABELS = {
  projects: 'Projets',
  team: 'Équipe',
  engines: 'Stack 3D',
  'ghost-shard': 'Labs R&D',
  terminal: 'Terminal',
  notes: 'Contact',
  admin: 'SysAdmin',
};

export function getAppMeta(appId) {
  const index = APP_IDS.indexOf(appId);
  return {
    appId,
    index,
    title: APP_TITLES[appId] || appId,
    shortName: APP_SHORT_NAMES[appId] || appId,
    shortcutLabel: SHORTCUT_LABELS[appId] || appId,
  };
}
