import * as THREE from 'three';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

const PROJECT_ROOT = new URL('../../', import.meta.url);
const MANIFEST_URL = new URL('../../assets/manifest.json', import.meta.url);

export class AssetRegistry {
    constructor() {
        this.manifest = null;
        this.models = new Map();
        this.textures = new THREE.TextureLoader();
        this.gltf = new GLTFLoader();
        this.soundBuffers = new Map();
        this.onError = (message, error) => console.error(message, error);
        this.ready = this._loadManifest();
    }

    async _loadManifest() {
        const response = await fetch(MANIFEST_URL);
        if (!response.ok) {
            throw new Error(`Could not load asset manifest (${response.status} ${response.statusText})`);
        }

        const manifest = await response.json();
        if (!manifest || typeof manifest !== 'object' ||
            !manifest.models || typeof manifest.models !== 'object' ||
            !manifest.sounds || typeof manifest.sounds !== 'object' ||
            !Array.isArray(manifest.textures)) {
            throw new TypeError('Asset manifest must define models, sounds, and a textures array');
        }
        manifest.textures.forEach((entry) => {
            if (!entry || typeof entry.id !== 'string' || typeof entry.path !== 'string' ||
                (entry.name !== undefined && typeof entry.name !== 'string') ||
                (entry.category !== undefined && typeof entry.category !== 'string')) {
                throw new TypeError('Each texture entry must define string id/path fields and optional string name/category fields');
            }
        });
        Object.entries(manifest.models).forEach(([category, models]) => {
            if (!models || typeof models !== 'object' || Array.isArray(models)) {
                throw new TypeError(`Invalid model category in asset manifest: ${category}`);
            }
        });
        Object.entries(manifest.sounds).forEach(([category, sounds]) => {
            if (!sounds || typeof sounds !== 'object' || Array.isArray(sounds)) {
                throw new TypeError(`Invalid sound category in asset manifest: ${category}`);
            }
        });
        this.manifest = manifest;
        return manifest;
    }

    _url(path) {
        return new URL(path, PROJECT_ROOT);
    }

    resolvePath(path) {
        return this._url(path).href;
    }

    _reportError(message, error) {
        this.onError(message, error);
    }

    async loadModel(category, id) {
        let url = null;
        try {
            await this.ready;
            const definition = this.manifest.models[category] && this.manifest.models[category][id];
            if (definition === undefined || definition === null) return null;

            const config = typeof definition === 'string' ? { path: definition } : definition;
            if (!config || typeof config.path !== 'string' || !config.path.trim()) {
                this._reportError(`Invalid model entry: models.${category}.${id}`, new TypeError('Model path is required'));
                return null;
            }
            const position = config.position || [0, 0, 0];
            const rotation = config.rotationDegrees || [0, 0, 0];
            const scale = config.scale === undefined ? 1 : config.scale;
            const isVector3 = (value) => Array.isArray(value) && value.length === 3 && value.every(Number.isFinite);
            const validScale = (Array.isArray(scale) && isVector3(scale) && scale.every((value) => value > 0)) ||
                (typeof scale === 'number' && Number.isFinite(scale) && scale > 0);
            if (!isVector3(position) || !isVector3(rotation) || !validScale) {
                this._reportError(`Invalid transform in model entry: models.${category}.${id}`, new TypeError('Model transforms must use finite 3D vectors and a positive scale'));
                return null;
            }

            url = this._url(config.path).href;
            const extension = new URL(url).pathname.split('.').pop().toLowerCase();
            if (!['fbx', 'gltf', 'glb'].includes(extension)) {
                throw new TypeError(`Unsupported model format ".${extension}". Use FBX, glTF, or GLB.`);
            }
            let request = this.models.get(url);
            if (!request) {
                let loader = this.gltf;
                if (extension === 'fbx') {
                    const manager = new THREE.LoadingManager();
                    if (config.texture) {
                        const textureUrl = this.resolvePath(config.texture);
                        manager.setURLModifier((resourceUrl) =>
                            /\.(png|jpe?g|webp)$/i.test(new URL(resourceUrl, url).pathname)
                                ? textureUrl
                                : resourceUrl
                        );
                    }
                    loader = new FBXLoader(manager);
                }
                request = loader.loadAsync(url).then((loaded) => ({
                    scene: loaded.scene || loaded,
                    animations: loaded.animations || []
                })).catch((error) => {
                    this.models.delete(url);
                    this._reportError(`Could not load model from ${config.path}; using the procedural model instead.`, error);
                    return null;
                });
                this.models.set(url, request);
            }
            const loaded = await request;
            if (!loaded) return null;
            const scene = SkeletonUtils.clone(loaded.scene);
            if (config.texture) {
                try {
                    const texture = await this.loadTexture(config.texture);
                    scene.traverse((object) => {
                        if (!object.isMesh) return;
                        const materials = Array.isArray(object.material) ? object.material : [object.material];
                        const mappedMaterials = materials.map((material) => {
                            const mapped = material.clone();
                            mapped.color.set(0xffffff);
                            mapped.map = texture;
                            mapped.needsUpdate = true;
                            return mapped;
                        });
                        object.material = Array.isArray(object.material) ? mappedMaterials : mappedMaterials[0];
                    });
                } catch (error) {
                    this._reportError(`Could not load texture "${config.texture}" for model "${category}/${id}".`, error);
                }
            }
            scene.position.set(position[0], position[1], position[2]);
            scene.rotation.set(
                THREE.MathUtils.degToRad(rotation[0]),
                THREE.MathUtils.degToRad(rotation[1]),
                THREE.MathUtils.degToRad(rotation[2])
            );
            if (Array.isArray(scale)) scene.scale.set(scale[0], scale[1], scale[2]);
            else scene.scale.setScalar(scale);
            return { scene, animations: loaded.animations, config };
        } catch (error) {
            if (url) this.models.delete(url);
            this._reportError(`Could not load model "${category}/${id}"; using the procedural model instead.`, error);
            return null;
        }
    }

    async loadTexture(path, { colorSpace = 'srgb' } = {}) {
        const texture = await this.textures.loadAsync(this._url(path).href);
        if (colorSpace === 'srgb') texture.colorSpace = THREE.SRGBColorSpace;
        return texture;
    }

    listTextures() {
        return this.manifest ? this.manifest.textures : [];
    }

    async preloadSounds(context) {
        await this.ready;
        const entries = [];
        Object.entries(this.manifest.sounds).forEach(([category, sounds]) => {
            Object.entries(sounds).forEach(([name, path]) => {
                if (typeof path !== 'string' || !path.trim()) {
                    throw new TypeError(`Sound entry sounds.${category}.${name} must be a non-empty path string`);
                }
                entries.push([`${category}.${name}`, path]);
            });
        });

        await Promise.all(entries.map(async ([key, path]) => {
            if (this.soundBuffers.has(key)) return;
            try {
                const response = await fetch(this._url(path));
                if (!response.ok) throw new Error(`HTTP ${response.status} ${response.statusText}`);
                const buffer = await response.arrayBuffer();
                this.soundBuffers.set(key, await context.decodeAudioData(buffer));
            } catch (error) {
                this._reportError(`Could not load sound "${key}" from ${path}; procedural audio will be used.`, error);
            }
        }));
    }

    playSound(key, context, output) {
        const buffer = this.soundBuffers.get(key);
        if (!buffer || !context || !output) return false;
        const source = context.createBufferSource();
        source.buffer = buffer;
        source.connect(output);
        source.start();
        return true;
    }
}
