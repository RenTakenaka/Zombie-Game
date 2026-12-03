const DATABASE_NAME = 'zombie-survival-generated-files';
const STORE_NAME = 'handles';
const PROJECT_ROOT_KEY = 'project-root';

function openDatabase() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DATABASE_NAME, 1);
        request.onupgradeneeded = () => request.result.createObjectStore(STORE_NAME);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error || new Error('Could not open project folder storage.'));
    });
}

async function readProjectRoot() {
    const database = await openDatabase();
    return new Promise((resolve, reject) => {
        const request = database.transaction(STORE_NAME, 'readonly')
            .objectStore(STORE_NAME)
            .get(PROJECT_ROOT_KEY);
        request.onsuccess = () => {
            database.close();
            resolve(request.result || null);
        };
        request.onerror = () => {
            database.close();
            reject(request.error || new Error('Could not read the selected project folder.'));
        };
    });
}

export async function chooseProjectFolder() {
    if (typeof window.showDirectoryPicker !== 'function') return null;

    const handle = await window.showDirectoryPicker({ mode: 'readwrite' });
    const permission = await handle.queryPermission({ mode: 'readwrite' });
    if (permission !== 'granted') {
        const requestedPermission = await handle.requestPermission({ mode: 'readwrite' });
        if (requestedPermission !== 'granted') {
            throw new Error('Write permission was not granted for the selected project folder.');
        }
    }

    const database = await openDatabase();
    await new Promise((resolve, reject) => {
        const transaction = database.transaction(STORE_NAME, 'readwrite');
        transaction.objectStore(STORE_NAME).put(handle, PROJECT_ROOT_KEY);
        transaction.oncomplete = resolve;
        transaction.onerror = () => reject(transaction.error || new Error('Could not remember the selected project folder.'));
        transaction.onabort = () => reject(transaction.error || new Error('Could not save the selected project folder.'));
    });
    database.close();
    return handle.name;
}

export async function getProjectFolderName() {
    const handle = await readProjectRoot();
    return handle ? handle.name : null;
}

export async function saveGeneratedFile(folderParts, filename, data) {
    const root = await readProjectRoot();
    if (!root) return null;

    const permission = await root.queryPermission({ mode: 'readwrite' });
    if (permission !== 'granted') {
        throw new Error('Project-folder permission expired. Use “Choose Project Folder” again to grant access.');
    }

    const safeParts = folderParts.concat(filename);
    if (safeParts.some((part) => typeof part !== 'string' || !part.trim() || part === '.' || part === '..' || /[\\/]/.test(part))) {
        throw new TypeError('Generated file path contains an invalid folder or filename.');
    }

    let directory = await root.getDirectoryHandle('assets', { create: true });
    directory = await directory.getDirectoryHandle('generated', { create: true });
    for (const part of folderParts) {
        directory = await directory.getDirectoryHandle(part, { create: true });
    }

    const file = await directory.getFileHandle(filename, { create: true });
    const writable = await file.createWritable();
    await writable.write(data);
    await writable.close();

    return `assets/generated/${folderParts.concat(filename).join('/')}`;
}
