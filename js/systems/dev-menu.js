import { ITEM_DB } from '../data/items.js';

export class DevelopmentMenu {
    constructor({ lootManager, furnitureSystem, environment, assetRegistry, onRerollLoot, onSpawnItem, onGiveItem, onStateChange }) {
        this.lootManager = lootManager;
        this.furnitureSystem = furnitureSystem;
        this.environment = environment;
        this.assetRegistry = assetRegistry;
        this.onRerollLoot = onRerollLoot;
        this.onSpawnItem = onSpawnItem;
        this.onGiveItem = onGiveItem;
        this.onStateChange = onStateChange;
        this.isOpen = false;

        this.el = {
            root: document.getElementById('dev-menu'),
            open: document.getElementById('btn-dev-menu'),
            close: document.getElementById('btn-close-dev-menu'),
            resetLoot: document.getElementById('dev-reset-loot'),
            itemSelect: document.getElementById('dev-item-select'),
            quantity: document.getElementById('dev-item-quantity'),
            spawnItem: document.getElementById('dev-spawn-item'),
            giveItem: document.getElementById('dev-give-item'),
            timeDay: document.getElementById('dev-time-day'),
            timeNight: document.getElementById('dev-time-night'),
            timeCycle: document.getElementById('dev-time-cycle'),
            status: document.getElementById('dev-menu-status'),
            toolsTab: document.getElementById('dev-tab-tools'),
            texturesTab: document.getElementById('dev-tab-textures'),
            toolsPanel: document.getElementById('dev-tools-panel'),
            texturesPanel: document.getElementById('dev-textures-panel'),
            textureCategory: document.getElementById('dev-texture-category'),
            textureGrid: document.getElementById('dev-texture-grid'),
            texturePreviewTitle: document.getElementById('dev-texture-preview-title'),
            texturePreviewImage: document.getElementById('dev-texture-preview-image'),
            texturePreviewEmpty: document.getElementById('dev-texture-preview-empty'),
            texturePreviewDetails: document.getElementById('dev-texture-preview-details'),
            textureEmpty: document.getElementById('dev-texture-empty')
        };

        this.textureEntries = [];
        this._populateItems();
        this._bindEvents();
        this._loadTextures();
        this.refreshStatus();
    }

    _populateItems() {
        Object.values(ITEM_DB)
            .sort((a, b) => a.name.localeCompare(b.name))
            .forEach((item) => {
                const option = document.createElement('option');
                option.value = item.id;
                option.textContent = item.name;
                this.el.itemSelect.appendChild(option);
            });
    }

    _bindEvents() {
        this.el.open.addEventListener('click', () => this.toggle());
        this.el.close.addEventListener('click', () => this.close());
        this.el.root.addEventListener('click', (event) => {
            if (event.target === this.el.root) this.close();
        });
        this.el.resetLoot.addEventListener('click', () => {
            this.onRerollLoot();
            this.refreshStatus();
        });
        this.el.spawnItem.addEventListener('click', () => {
            this.onSpawnItem(this.el.itemSelect.value, this._getQuantity());
            this.refreshStatus();
        });
        this.el.giveItem.addEventListener('click', () => {
            this.onGiveItem(this.el.itemSelect.value, this._getQuantity());
            this.refreshStatus();
        });
        this.el.timeDay.addEventListener('click', () => {
            this.environment.setCycleEnabled(false);
            this.environment.setTimeOfDay(0.25);
        });
        this.el.timeNight.addEventListener('click', () => {
            this.environment.setCycleEnabled(false);
            this.environment.setTimeOfDay(0.75);
        });
        this.el.timeCycle.addEventListener('click', () => this.environment.setCycleEnabled(true));
        this.el.toolsTab.addEventListener('click', () => this._selectTab('tools'));
        this.el.texturesTab.addEventListener('click', () => this._selectTab('textures'));
        this.el.textureCategory.addEventListener('change', () => this._renderTextures());
    }

    _selectTab(tab) {
        const showTextures = tab === 'textures';
        this.el.toolsPanel.classList.toggle('hidden', showTextures);
        this.el.texturesPanel.classList.toggle('hidden', !showTextures);
        this.el.toolsTab.setAttribute('aria-pressed', String(!showTextures));
        this.el.texturesTab.setAttribute('aria-pressed', String(showTextures));
        this.el.toolsTab.className = showTextures
            ? 'rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 font-mono-tech text-[11px] font-bold text-slate-300'
            : 'rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3 py-2 font-mono-tech text-[11px] font-bold text-cyan-200';
        this.el.texturesTab.className = showTextures
            ? 'rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3 py-2 font-mono-tech text-[11px] font-bold text-cyan-200'
            : 'rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 font-mono-tech text-[11px] font-bold text-slate-300';
    }

    _loadTextures() {
        if (!this.assetRegistry) {
            this.el.textureEmpty.classList.remove('hidden');
            this.el.textureEmpty.textContent = 'The asset registry is unavailable.';
            return;
        }

        this.assetRegistry.ready.then(() => {
            this.textureEntries = this.assetRegistry.listTextures();
            const categories = [...new Set(this.textureEntries.map((entry) => entry.category || 'Uncategorized'))].sort();
            categories.forEach((category) => {
                const option = document.createElement('option');
                option.value = category;
                option.textContent = category;
                this.el.textureCategory.appendChild(option);
            });
            this._renderTextures();
        }).catch((error) => {
            console.error('Texture library could not read the asset manifest.', error);
            this.el.textureGrid.replaceChildren();
            this.el.textureEmpty.classList.remove('hidden');
            this.el.textureEmpty.textContent = 'The asset manifest could not be loaded. Check the browser console and assets/manifest.json.';
        });
    }

    _renderTextures() {
        this.el.textureGrid.replaceChildren();
        const selectedCategory = this.el.textureCategory.value;
        const entries = this.textureEntries.filter((entry) =>
            selectedCategory === 'all' || (entry.category || 'Uncategorized') === selectedCategory
        );

        if (entries.length === 0) {
            this.el.textureEmpty.classList.remove('hidden');
            this.el.textureEmpty.textContent = 'No textures are registered yet. Add image files under assets/textures/ and register them in assets/manifest.json to browse and preview them here.';
            this.el.texturePreviewImage.classList.add('hidden');
            this.el.texturePreviewEmpty.classList.remove('hidden');
            this.el.texturePreviewTitle.textContent = 'Texture Preview';
            this.el.texturePreviewDetails.textContent = '';
            return;
        }
        this.el.textureEmpty.classList.add('hidden');

        entries.forEach((entry) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'overflow-hidden rounded-lg border border-slate-700 bg-slate-900 text-left transition-colors hover:border-cyan-500/60';
            button.setAttribute('aria-label', `Preview ${entry.name || entry.id}`);
            const image = document.createElement('img');
            image.className = 'h-24 w-full bg-slate-800 object-cover';
            image.alt = '';
            image.loading = 'lazy';
            image.src = this.assetRegistry.resolvePath(entry.path);
            const label = document.createElement('span');
            label.className = 'block truncate px-2 py-1.5 text-[10px] text-slate-300';
            label.textContent = entry.name || entry.id;
            button.append(image, label);
            button.addEventListener('click', () => this._previewTexture(entry));
            this.el.textureGrid.appendChild(button);
        });
    }

    _previewTexture(entry) {
        this.el.texturePreviewTitle.textContent = entry.name || entry.id;
        this.el.texturePreviewDetails.textContent = entry.path;
        this.el.texturePreviewImage.alt = entry.name || entry.id;
        this.el.texturePreviewImage.src = this.assetRegistry.resolvePath(entry.path);
        this.el.texturePreviewImage.classList.remove('hidden');
        this.el.texturePreviewEmpty.classList.add('hidden');
        this.el.texturePreviewImage.onerror = () => {
            this.el.texturePreviewImage.classList.add('hidden');
            this.el.texturePreviewEmpty.textContent = `Could not load texture: ${entry.path}`;
            this.el.texturePreviewEmpty.classList.remove('hidden');
            console.error(`Texture preview failed to load: ${entry.path}`);
        };
        this.el.texturePreviewImage.onload = () => {
            this.el.texturePreviewEmpty.textContent = 'Select a registered texture to preview it.';
        };
    }

    _getQuantity() {
        const quantity = Number.parseInt(this.el.quantity.value, 10);
        return Number.isFinite(quantity) ? Math.max(1, Math.min(30, quantity)) : 1;
    }

    toggle() {
        if (this.isOpen) this.close();
        else this.openMenu();
    }

    openMenu() {
        if (this.isOpen) return;
        this.isOpen = true;
        this.el.root.classList.remove('hidden');
        this.el.root.setAttribute('aria-hidden', 'false');
        this.refreshStatus();
        if (this.onStateChange) this.onStateChange(true);
        this.el.close.focus();
    }

    close() {
        if (!this.isOpen) return;
        this.isOpen = false;
        this.el.root.classList.add('hidden');
        this.el.root.setAttribute('aria-hidden', 'true');
        if (this.onStateChange) this.onStateChange(false);
        this.el.open.focus();
    }

    refreshStatus() {
        const zoneId = 'zone_testing_grounds';
        const pickups = this.lootManager.pickups.filter((pickup) => pickup.zoneId === zoneId).length;
        const containers = this.furnitureSystem.furnitureList.filter(
            (furniture) => furniture.zoneId === zoneId && furniture.isContainer
        );
        const filledContainers = containers.filter((container) => container.slots.some(Boolean)).length;
        this.el.status.textContent =
            `Ground pickups: ${pickups} · Containers stocked: ${filledContainers}/${containers.length}`;
    }
}
