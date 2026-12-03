import { chooseProjectFolder, getProjectFolderName } from './core/generated-file-store.js';

const body = document.body;
const loadingScreen = document.getElementById('workbench-loading');
const loadingMessage = document.getElementById('workbench-loading-message');
const outputLocation = document.getElementById('workbench-output-location');
const folderButton = document.getElementById('btn-project-folder');
const views = {
    game: {
        button: document.getElementById('nav-game'),
        panel: null
    },
    assetBuilder: {
        button: document.getElementById('nav-asset-builder'),
        panel: document.getElementById('panel-asset-builder'),
        frame: document.getElementById('frame-asset-builder'),
        src: './tools/asset-builder.html'
    },
    mapBuilder: {
        button: document.getElementById('nav-map-builder'),
        panel: document.getElementById('panel-map-builder'),
        frame: document.getElementById('frame-map-builder'),
        src: './tools/map-builder.html'
    },
    combatLab: {
        button: document.getElementById('nav-combat-lab'),
        panel: document.getElementById('panel-combat-lab'),
        frame: document.getElementById('frame-combat-lab'),
        src: './tools/combat-lab.html'
    },
    assetFoundry: {
        button: document.getElementById('nav-asset-foundry'),
        panel: document.getElementById('panel-asset-foundry'),
        frame: document.getElementById('frame-asset-foundry'),
        src: './tools/asset-foundry.html'
    }
};

let gameReady = false;

function hideLoadingScreen() {
    gameReady = true;
    loadingScreen.classList.add('is-hidden');
    window.setTimeout(() => loadingScreen.remove(), 300);
}

function showToolPanel(view) {
    Object.values(views).forEach((entry) => {
        if (entry.panel) entry.panel.hidden = entry !== view;
        entry.button.setAttribute('aria-pressed', String(entry === view));
    });

    body.classList.toggle('workbench-tool-mode', Boolean(view.panel));

    if (view.frame && !view.frame.dataset.loaded) {
        const loading = view.panel.querySelector('.tool-loading');
        loading.hidden = false;
        view.frame.addEventListener('load', () => {
            view.frame.dataset.loaded = 'true';
            loading.hidden = true;
        }, { once: true });
        view.frame.src = view.src;
    }
}

Object.values(views).forEach((view) => {
    view.button.addEventListener('click', () => {
        if (window.SurvivalGame && window.SurvivalGame.engine) {
            window.SurvivalGame.engine.input.exitLock();
        }
        showToolPanel(view);
    });
});

folderButton.addEventListener('click', async () => {
    try {
        if (!window.confirm('Choose the Zombie Survival project root folder. Exports will be saved under assets/generated/.')) {
            return;
        }
        const folderName = await chooseProjectFolder();
        outputLocation.textContent = folderName
            ? `OUTPUT: ${folderName}\\assets\\generated`
            : 'DIRECT SAVE UNAVAILABLE · EXPORTS DOWNLOAD TO YOUR BROWSER';
    } catch (error) {
        if (error.name === 'AbortError') return;
        outputLocation.textContent = `FOLDER ERROR: ${error.message}`;
        console.error('Could not select the generated-assets folder:', error);
    }
});

getProjectFolderName()
    .then((folderName) => {
        if (folderName) outputLocation.textContent = `OUTPUT: ${folderName}\\assets\\generated`;
    })
    .catch((error) => {
        outputLocation.textContent = `FOLDER STATUS ERROR: ${error.message}`;
        console.error('Could not read the selected generated-assets folder:', error);
    });

window.addEventListener('survivalengine:ready', hideLoadingScreen, { once: true });
window.addEventListener('error', (event) => {
    if (gameReady) return;
    loadingMessage.textContent = `Startup issue: ${event.message || 'The game could not initialize.'}`;
});

if (window.SurvivalGame) hideLoadingScreen();

window.setTimeout(() => {
    if (!gameReady) loadingMessage.textContent = 'Still loading the game engine…';
}, 12000);
