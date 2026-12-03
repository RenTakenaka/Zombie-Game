import * as THREE from 'three';
import { ITEM_DB } from '../data/items.js';

const smoothStep = (value) => {
    const t = THREE.MathUtils.clamp(value, 0, 1);
    return t * t * (3 - 2 * t);
};

export function createWeaponModel(weaponId) {
    const root = new THREE.Group();
    root.name = `weapon-${weaponId}`;
    const materials = {
        dark: new THREE.MeshStandardMaterial({ color: 0x18212a, roughness: 0.42, metalness: 0.58 }),
        steel: new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.34, metalness: 0.72 }),
        bright: new THREE.MeshStandardMaterial({ color: 0xdbe4ea, roughness: 0.28, metalness: 0.78 }),
        wood: new THREE.MeshStandardMaterial({ color: 0x754321, roughness: 0.82, metalness: 0.04 }),
        grip: new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.9, metalness: 0.02 }),
        accent: new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.42, metalness: 0.58 }),
        brass: new THREE.MeshStandardMaterial({ color: 0xc49a46, roughness: 0.36, metalness: 0.72 }),
        glass: new THREE.MeshStandardMaterial({
            color: 0x38bdf8,
            roughness: 0.18,
            metalness: 0.1,
            emissive: 0x075985,
            emissiveIntensity: 0.45
        }),
        shell: new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.46, metalness: 0.18 })
    };
    const box = (name, size, material, position, rotation = [0, 0, 0]) => {
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
        mesh.name = name;
        mesh.position.set(...position);
        mesh.rotation.set(...rotation);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        root.add(mesh);
        return mesh;
    };
    const cylinder = (name, radiusTop, radiusBottom, length, material, position, rotation = [0, 0, 0], segments = 10) => {
        const mesh = new THREE.Mesh(
            new THREE.CylinderGeometry(radiusTop, radiusBottom, length, segments),
            material
        );
        mesh.name = name;
        mesh.position.set(...position);
        mesh.rotation.set(...rotation);
        mesh.castShadow = true;
        root.add(mesh);
        return mesh;
    };
    const anchor = (name, position) => {
        const point = new THREE.Object3D();
        point.name = name;
        point.position.set(...position);
        root.add(point);
        return point;
    };

    const isMelee = ['axe', 'knife', 'sword'].includes(weaponId);
    if (weaponId === 'axe') {
        cylinder('axe-handle', 0.024, 0.03, 0.52, materials.wood, [0, -0.02, 0]);
        box('axe-head', [0.24, 0.22, 0.065], materials.steel, [0.055, 0.25, 0]);
        box('axe-edge', [0.035, 0.19, 0.078], materials.bright, [0.18, 0.25, 0]);
        box('axe-collar', [0.075, 0.08, 0.075], materials.accent, [0, 0.15, 0]);
    } else if (weaponId === 'knife' || weaponId === 'sword') {
        const isSword = weaponId === 'sword';
        const bladeLength = isSword ? 0.58 : 0.24;
        const handleLength = isSword ? 0.19 : 0.11;
        box('blade', [isSword ? 0.072 : 0.055, bladeLength, 0.026], materials.steel, [0, bladeLength * 0.47, 0]);
        box('blade-edge', [0.012, bladeLength * 0.82, 0.009], materials.bright, [0.028, bladeLength * 0.47, 0.018]);
        box('guard', [isSword ? 0.22 : 0.11, 0.035, 0.055], materials.brass, [0, -0.02, 0]);
        box('handle', [0.052, handleLength, 0.06], materials.grip, [0, -0.12, 0]);
        if (isSword) {
            const tip = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.14, 4), materials.steel);
            tip.name = 'blade-tip';
            tip.position.set(0, bladeLength * 0.92, 0);
            root.add(tip);
        }
    } else {
        const isPistol = weaponId === 'pistol';
        const isSniper = weaponId === 'sniper_rifle';
        const isShotgun = weaponId === 'shotgun';
        const isMachineGun = weaponId === 'machine_gun';
        const barrelLength = isPistol ? 0.22 : (isSniper ? 0.72 : (isShotgun ? 0.55 : 0.48));
        box('receiver', [isPistol ? 0.105 : 0.14, 0.105, isPistol ? 0.22 : 0.34], materials.dark, [0, 0.015, -0.06]);
        box('upper-receiver', [isPistol ? 0.09 : 0.13, 0.05, isPistol ? 0.18 : 0.30], materials.accent, [0, 0.083, -0.07]);
        cylinder('barrel', 0.018, 0.024, barrelLength, materials.steel, [0, 0.045, -0.12 - barrelLength * 0.5], [Math.PI / 2, 0, 0], 10);
        box('muzzle-brake', [0.05, 0.045, 0.055], materials.bright, [0, 0.045, -0.15 - barrelLength]);
        box('grip', [isPistol ? 0.072 : 0.09, isPistol ? 0.17 : 0.16, 0.095], materials.grip, [0, -0.105, 0.045], [0.16, 0, 0]);

        if (isPistol) {
            box('pistol-slide', [0.096, 0.045, 0.19], materials.steel, [0, 0.105, -0.055]);
            box('pistol-magazine', [0.058, 0.12, 0.07], materials.dark, [0, -0.19, 0.045]);
            box('pistol-sight', [0.025, 0.025, 0.035], materials.bright, [0, 0.14, -0.12]);
        } else {
            box('stock', [0.12, 0.13, 0.25], materials.grip, [0, -0.005, 0.24]);
            box('foregrip', [0.075, 0.14, 0.08], materials.grip, [0, -0.09, -0.22]);
            box('rail', [0.07, 0.018, 0.32], materials.steel, [0, 0.12, -0.08]);
            if (isSniper) {
                cylinder('scope-body', 0.035, 0.035, 0.22, materials.dark, [0, 0.19, -0.06], [Math.PI / 2, 0, 0], 12);
                cylinder('scope-lens', 0.036, 0.036, 0.012, materials.glass, [0, 0.19, -0.18], [Math.PI / 2, 0, 0], 12);
                const bolt = box('bolt-handle', [0.09, 0.035, 0.055], materials.steel, [0.09, 0.075, 0.015]);
                bolt.userData.basePosition = bolt.position.clone();
            } else if (isShotgun) {
                const pump = box('pump-slide', [0.085, 0.085, 0.22], materials.wood, [0, -0.035, -0.30]);
                pump.userData.basePosition = pump.position.clone();
            } else if (isMachineGun) {
                cylinder('drum-magazine', 0.14, 0.14, 0.10, materials.dark, [0, -0.15, -0.02], [Math.PI / 2, 0, 0], 12);
                box('suppressor', [0.065, 0.065, 0.22], materials.dark, [0, 0.045, -0.63]);
            } else {
                box('magazine', [0.075, 0.19, 0.11], materials.dark, [0, -0.14, -0.025]);
            }
        }
    }

    const rightGrip = isMelee
        ? [0, weaponId === 'axe' ? -0.18 : -0.12, 0]
        : [0.035, -0.045, 0.04];
    const leftGrip = isMelee
        ? [0, weaponId === 'axe' ? 0.12 : 0.0, 0]
        : [weaponId === 'pistol' ? -0.18 : -0.025, -0.035, weaponId === 'pistol' ? 0.03 : -0.27];
    anchor('RightGrip', rightGrip);
    anchor('LeftGrip', leftGrip);
    anchor('MuzzleAnchor', isMelee ? [0, 0, 0] : [0, 0.045, -0.18 - (weaponId === 'pistol' ? 0.22 : (weaponId === 'sniper_rifle' ? 0.72 : (weaponId === 'shotgun' ? 0.55 : 0.48)))]);
    anchor('EjectionAnchor', isMelee ? [0, 0, 0] : [0.09, 0.08, -0.02]);
    return root;
}

export class FirstPersonItemRig {
    constructor(camera) {
        this.root = new THREE.Group();
        this.root.position.set(0.23, -0.24, -0.45);
        this.root.visible = false;
        camera.add(this.root);

        this.actionGroup = new THREE.Group();
        this.actionGroup.scale.setScalar(0.82);
        this.propGroup = new THREE.Group();
        this.handGroup = new THREE.Group();
        this.root.add(this.actionGroup);
        this.actionGroup.add(this.propGroup, this.handGroup);

        this.flashlightOn = false;
        this.flashlightBattery = 100;
        this.spotLight = new THREE.SpotLight(0xfef9c3, 0, 32, THREE.MathUtils.degToRad(34), 0.45, 1.1);
        this.spotLight.position.set(0, 0.02, -0.15);
        const spotTarget = new THREE.Object3D();
        spotTarget.position.set(0, -0.02, -10);
        this.root.add(this.spotLight, spotTarget);
        this.spotLight.target = spotTarget;

        this.currentItemId = null;
        this.useTimer = 0;
        this.bobTimer = 0;
        this.supportHand = null;
        this.swordPivot = null;
        this.swordTrail = null;
        this.lastSwingDirection = null;
        this.combatWeaponId = null;
        this.combatWeaponRoot = null;
        this.weaponPose = null;
        this.combatTrail = null;
        this.leftCombatHand = null;
    }

    _material(color, roughness = 0.48, metalness = 0.18, extra = {}) {
        return new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
    }

    _box(parent, size, material, position, rotation = null) {
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
        mesh.position.set(...position);
        if (rotation) mesh.rotation.set(...rotation);
        parent.add(mesh);
        return mesh;
    }

    _cylinder(parent, radiusTop, radiusBottom, height, material, position, rotation = null, segments = 10) {
        const mesh = new THREE.Mesh(
            new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments),
            material
        );
        mesh.position.set(...position);
        if (rotation) mesh.rotation.set(...rotation);
        parent.add(mesh);
        return mesh;
    }

    _clearGroup(group) {
        const geometries = new Set();
        const materials = new Set();
        group.traverse((object) => {
            if (!object.isMesh) return;
            geometries.add(object.geometry);
            const list = Array.isArray(object.material) ? object.material : [object.material];
            list.forEach((material) => materials.add(material));
        });
        while (group.children.length) group.remove(group.children[0]);
        geometries.forEach((geometry) => geometry.dispose());
        materials.forEach((material) => material.dispose());
    }

    _buildFlashlight() {
        const body = this._material(0x17212b, 0.3);
        const trim = this._material(0x64748b, 0.28);
        const glass = this._material(0x7dd3fc, 0.18, 0.18, { emissive: 0x0c4a6e, emissiveIntensity: 0.7 });
        this._cylinder(this.propGroup, 0.026, 0.026, 0.23, body, [0, 0, 0], [Math.PI / 2, 0, 0]);
        this._cylinder(this.propGroup, 0.039, 0.03, 0.055, trim, [0, 0, -0.13], [Math.PI / 2, 0, 0]);
        this._cylinder(this.propGroup, 0.027, 0.027, 0.008, glass, [0, 0, -0.162], [Math.PI / 2, 0, 0]);
        for (let i = 0; i < 3; i++) {
            this._cylinder(this.propGroup, 0.028, 0.028, 0.009, trim, [0, 0, 0.045 + i * 0.025], [Math.PI / 2, 0, 0]);
        }
        this._box(this.propGroup, [0.018, 0.012, 0.035], body, [0.027, 0, 0.035]);
    }

    _buildScanner() {
        const casing = this._material(0x78350f, 0.42);
        const edge = this._material(0xf59e0b, 0.35);
        const screen = this._material(0x082f49, 0.2, 0.18, { emissive: 0x0284c7, emissiveIntensity: 0.8 });
        const dark = this._material(0x17212b, 0.34);
        this._box(this.propGroup, [0.13, 0.18, 0.055], casing, [0, 0, 0]);
        this._box(this.propGroup, [0.095, 0.077, 0.008], screen, [0, 0.027, 0.032]);
        this._box(this.propGroup, [0.102, 0.009, 0.009], edge, [0, 0.075, 0.031]);
        this._box(this.propGroup, [0.018, 0.016, 0.008], edge, [-0.038, -0.052, 0.032]);
        this._box(this.propGroup, [0.018, 0.016, 0.008], edge, [0, -0.052, 0.032]);
        this._cylinder(this.propGroup, 0.006, 0.009, 0.12, dark, [0.04, 0.13, 0], [0, 0, -0.12], 8);
        this._cylinder(this.propGroup, 0.009, 0.009, 0.018, edge, [0.04, 0.072, 0]);
    }

    _buildSword() {
        const pivot = new THREE.Group();
        pivot.position.set(0.035, -0.13, 0.08);
        this.propGroup.add(pivot);
        this.swordPivot = pivot;

        const swordModel = new THREE.Group();
        swordModel.scale.setScalar(0.58);
        pivot.add(swordModel);

        const steel = this._material(0xd1d5db, 0.3, 0.32, {
            emissive: 0x263344,
            emissiveIntensity: 0.5
        });
        const edge = this._material(0xf8fafc, 0.26, 0.2, {
            emissive: 0x64748b,
            emissiveIntensity: 0.38
        });
        const gold = this._material(0xd6a747, 0.34, 0.58);
        const leather = this._material(0x713f12, 0.78, 0.12);
        const wrap = this._material(0x292524, 0.86, 0.08);

        this._box(swordModel, [0.075, 0.58, 0.026], steel, [0, 0.34, 0]);
        this._box(swordModel, [0.012, 0.51, 0.008], edge, [0, 0.34, 0.018]);
        this._box(swordModel, [0.012, 0.47, 0.008], edge, [-0.032, 0.34, 0]);
        this._box(swordModel, [0.012, 0.47, 0.008], edge, [0.032, 0.34, 0]);
        const point = new THREE.Mesh(new THREE.ConeGeometry(0.043, 0.14, 4), steel);
        point.position.y = 0.7;
        swordModel.add(point);

        this._box(swordModel, [0.25, 0.038, 0.062], gold, [0, 0.015, 0]);
        this._box(swordModel, [0.058, 0.028, 0.07], gold, [-0.092, 0.012, 0]);
        this._box(swordModel, [0.058, 0.028, 0.07], gold, [0.092, 0.012, 0]);
        this._cylinder(swordModel, 0.024, 0.027, 0.17, leather, [0, -0.09, 0], null, 8);
        for (let i = 0; i < 4; i++) {
            this._cylinder(swordModel, 0.028, 0.028, 0.012, wrap, [0, -0.14 + i * 0.03, 0], null, 8);
        }
        const pommel = new THREE.Mesh(new THREE.SphereGeometry(0.043, 10, 8), gold);
        pommel.position.y = -0.205;
        swordModel.add(pommel);

        const trailCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(-0.25, 0.25, 0.045),
            new THREE.Vector3(-0.2, 0.44, 0.045),
            new THREE.Vector3(0, 0.54, 0.045),
            new THREE.Vector3(0.2, 0.44, 0.045),
            new THREE.Vector3(0.25, 0.25, 0.045)
        ]);
        const trailMaterial = new THREE.MeshBasicMaterial({
            color: 0x9deaff,
            transparent: true,
            opacity: 0,
            depthWrite: false
        });
        this.swordTrail = new THREE.Mesh(new THREE.TubeGeometry(trailCurve, 24, 0.006, 6, false), trailMaterial);
        this.swordTrail.visible = false;
        swordModel.add(this.swordTrail);

        const shoulder = new THREE.Vector3(0.28, -0.31, 0.22).sub(pivot.position);
        this._addArmAndHand(pivot, 'right', shoulder, new THREE.Vector3());
    }

    _addArmAndHand(parent, side, shoulder, grip) {
        const group = new THREE.Group();
        group.position.copy(grip);
        parent.add(group);
        const sleeve = this._material(0x53624e, 0.9, 0.05);
        const cuff = this._material(0x647166, 0.82, 0.08);
        const glove = this._material(0x87938b, 0.82, 0.08);
        const seam = this._material(0xcbd5e1, 0.72, 0.1);
        const shoulderLocal = shoulder.clone().sub(grip);
        const direction = shoulderLocal.clone().negate();
        const length = direction.length();
        const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.064, length, 9), sleeve);
        forearm.position.copy(shoulderLocal.clone().multiplyScalar(0.5));
        forearm.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
        group.add(forearm);

        const cuffMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.038, 9), cuff);
        cuffMesh.position.copy(shoulderLocal.clone().multiplyScalar(0.08));
        cuffMesh.quaternion.copy(forearm.quaternion);
        group.add(cuffMesh);

        this._box(group, [0.096, 0.075, 0.082], glove, [0, 0, 0]);
        const sign = side === 'left' ? -1 : 1;
        for (let i = 0; i < 4; i++) {
            const finger = this._box(group, [0.016, 0.039, 0.034], glove, [-0.027 + i * 0.018, -0.038, 0.038]);
            finger.rotation.x = -0.18;
        }
        const thumb = this._box(group, [0.023, 0.048, 0.033], glove, [sign * 0.052, -0.003, 0.006]);
        thumb.rotation.z = sign * -0.55;
        this._box(group, [0.086, 0.008, 0.055], seam, [0, 0.032, 0.008]);
        for (let i = 0; i < 3; i++) {
            this._box(group, [0.005, 0.018, 0.018], seam, [-0.018 + i * 0.018, -0.02, 0.052]);
        }
        return group;
    }

    _buildHands(itemId) {
        if (itemId === 'test_sword') return;
        const grip = itemId === 'flashlight'
            ? new THREE.Vector3(0.035, -0.035, 0.07)
            : new THREE.Vector3(0.035, -0.025, 0.085);
        this._addArmAndHand(
            this.handGroup,
            'right',
            new THREE.Vector3(0.28, -0.31, 0.22),
            grip
        );
        this.supportHand = this._addArmAndHand(
            this.handGroup,
            'left',
            new THREE.Vector3(-0.28, -0.31, 0.22),
            new THREE.Vector3(-0.11, -0.13, 0.01)
        );
        this.supportHand.visible = itemId === 'test_scanner';
    }

    setCombatWeapon(weaponId, config = null) {
        if (this.combatWeaponId === weaponId && this.combatWeaponRoot) return;
        this._clearGroup(this.propGroup);
        this._clearGroup(this.handGroup);
        this.combatWeaponId = null;
        this.combatWeaponRoot = null;
        this.combatTrail = null;
        this.leftCombatHand = null;
        if (!weaponId || !config) return;

        this.combatWeaponId = weaponId;
        this.weaponPose = config.pose;
        this.root.visible = true;
        this.root.position.set(...config.pose.pos);
        this.root.rotation.set(...config.pose.rot);
        this.actionGroup.position.set(0, 0, 0);
        this.actionGroup.scale.setScalar(0.82);

        const model = createWeaponModel(weaponId);
        this.propGroup.add(model);
        this.combatWeaponRoot = model;
        const rightGrip = model.getObjectByName('RightGrip').position;
        const leftGrip = model.getObjectByName('LeftGrip').position;
        this._addArmAndHand(
            this.handGroup,
            'right',
            new THREE.Vector3(0.28, -0.31, 0.22),
            rightGrip
        );
        const leftHand = this._addArmAndHand(
            this.handGroup,
            'left',
            new THREE.Vector3(-0.28, -0.31, 0.22),
            leftGrip
        );
        leftHand.visible = weaponId !== 'knife' && weaponId !== 'pistol';
        this.leftCombatHand = leftHand;

        if (['axe', 'knife', 'sword'].includes(weaponId)) {
            const colors = { axe: 0xf59e0b, knife: 0xe2e8f0, sword: 0x38bdf8 };
            const curve = new THREE.CatmullRomCurve3([
                new THREE.Vector3(-0.22, 0.16, 0.045),
                new THREE.Vector3(-0.16, 0.34, 0.045),
                new THREE.Vector3(0, 0.45, 0.045),
                new THREE.Vector3(0.16, 0.34, 0.045),
                new THREE.Vector3(0.22, 0.16, 0.045)
            ]);
            const material = new THREE.MeshBasicMaterial({
                color: colors[weaponId],
                transparent: true,
                opacity: 0,
                depthWrite: false
            });
            this.combatTrail = new THREE.Mesh(
                new THREE.TubeGeometry(curve, 20, weaponId === 'axe' ? 0.012 : 0.007, 6, false),
                material
            );
            this.combatTrail.visible = false;
            model.add(this.combatTrail);
        }
    }

    getCombatMuzzleWorldPosition(out = new THREE.Vector3()) {
        const muzzle = this.combatWeaponRoot && this.combatWeaponRoot.getObjectByName('MuzzleAnchor');
        if (!muzzle) return this.root.getWorldPosition(out);
        muzzle.updateMatrixWorld(true);
        return muzzle.getWorldPosition(out);
    }

    setActiveItem(itemId) {
        if (this.currentItemId === itemId) return;
        this.currentItemId = itemId;
        const def = ITEM_DB[itemId];
        const isMelee = Boolean(def && def.weaponType === 'melee');
        const isWeapon = Boolean(def && def.weaponId);
        const supported = itemId === 'flashlight' || itemId === 'test_scanner' || isMelee || isWeapon;
        this.root.visible = Boolean(def && supported);

        this._clearGroup(this.propGroup);
        this._clearGroup(this.handGroup);
        this.supportHand = null;
        this.swordPivot = null;
        this.swordTrail = null;
        this.combatWeaponId = null;
        this.combatWeaponRoot = null;
        this.combatTrail = null;
        this.leftCombatHand = null;
        this.lastSwingDirection = null;
        this.useTimer = 0;

        if (itemId !== 'flashlight') {
            this.flashlightOn = false;
            this.spotLight.intensity = 0;
        }
        if (!supported) return;

        if (isWeapon) {
            this.root.position.set(0.23, -0.20, -0.42);
            this.root.rotation.set(0, 0, 0);
            return;
        }

        if (isMelee) {
            this._buildSword();
            this.root.position.set(0.2, -0.14, -0.72);
        } else {
            if (itemId === 'flashlight') this._buildFlashlight();
            else this._buildScanner();
            this._buildHands(itemId);
            this.root.position.set(0.23, -0.12, -0.45);
        }
    }

    toggleFlashlight() {
        if (this.currentItemId !== 'flashlight') return false;
        if (!this.flashlightOn && this.flashlightBattery <= 0) return false;
        this.flashlightOn = !this.flashlightOn;
        this.spotLight.intensity = this.flashlightOn ? 3.4 : 0;
        return this.flashlightOn;
    }

    rechargeFlashlight(amount = 100) {
        this.flashlightBattery = Math.min(100, this.flashlightBattery + amount);
    }

    triggerUseAnimation() {
        this.useTimer = 0.28;
    }

    update(dt, { speed, isSprinting, yawDelta, swingAnimation = null, combatAnimation = null }) {
        if (this.flashlightOn && this.currentItemId === 'flashlight') {
            this.flashlightBattery = Math.max(0, this.flashlightBattery - 2.2 * dt);
            if (this.flashlightBattery <= 0) {
                this.flashlightOn = false;
                this.spotLight.intensity = 0;
            } else if (this.flashlightBattery < 18) {
                this.spotLight.intensity = Math.random() > 0.15 ? 2.4 : 0.6;
            } else {
                this.spotLight.intensity = 3.4;
            }
        }
        if (!this.root.visible) return;
        if (speed > 0.35) this.bobTimer += dt * (isSprinting ? 11 : 8.2);
        const moving = speed > 0.35;
        const bobX = Math.cos(this.bobTimer) * (moving ? 0.012 : 0.002);
        const bobY = Math.abs(Math.sin(this.bobTimer)) * (moving ? -0.014 : -0.002);
        if (this.combatWeaponId && this.weaponPose) {
            const state = combatAnimation || {};
            const alpha = 1 - Math.exp(-dt * 18);
            const melee = ['axe', 'knife', 'sword'].includes(this.combatWeaponId);
            const attack = state.attack;
            let swing = 0;
            let trailOpacity = 0;
            if (melee && attack) {
                const sign = attack.direction === 'leftToRight' ? 1 : -1;
                const progress = smoothStep(attack.progress);
                if (attack.phase === 'windup') {
                    swing = sign * THREE.MathUtils.lerp(0, 0.56, progress);
                } else if (attack.phase === 'active') {
                    swing = THREE.MathUtils.lerp(sign * 0.56, -sign * 0.62, progress);
                    trailOpacity = Math.sin(progress * Math.PI) * 0.7;
                } else {
                    swing = THREE.MathUtils.lerp(-sign * 0.62, 0, progress);
                }
            }

            const recoil = Math.max(0, state.recoil || 0);
            const reloadPulse = state.reloading ? Math.sin(Math.PI * THREE.MathUtils.clamp(state.reloadProgress, 0, 1)) : 0;
            const aiming = Boolean(state.isAiming && !melee);
            const targetX = aiming ? 0.0 : this.weaponPose.pos[0];
            const targetY = aiming ? this.weaponPose.pos[1] + 0.045 : this.weaponPose.pos[1];
            const targetZ = aiming ? this.weaponPose.pos[2] + 0.06 : this.weaponPose.pos[2];
            const bobScale = aiming ? 0.22 : 1.0;
            this.root.position.x = THREE.MathUtils.lerp(
                this.root.position.x,
                targetX + bobX * bobScale + yawDelta * 0.16 * bobScale,
                alpha
            );
            this.root.position.y = THREE.MathUtils.lerp(
                this.root.position.y,
                targetY + bobY * bobScale - reloadPulse * 0.045,
                alpha
            );
            this.root.position.z = THREE.MathUtils.lerp(this.root.position.z, targetZ, alpha);
            this.actionGroup.position.x = THREE.MathUtils.lerp(this.actionGroup.position.x, 0, alpha);
            this.actionGroup.position.y = THREE.MathUtils.lerp(this.actionGroup.position.y, 0, alpha);
            this.actionGroup.position.z = THREE.MathUtils.lerp(
                this.actionGroup.position.z,
                melee ? -Math.sin(Math.abs(swing)) * 0.035 : -recoil * 0.055 - reloadPulse * 0.025,
                alpha
            );
            this.actionGroup.rotation.x = THREE.MathUtils.lerp(
                this.actionGroup.rotation.x,
                melee ? -0.06 - Math.sin(Math.abs(swing)) * 0.12 : recoil * 0.055 + reloadPulse * 0.2,
                alpha
            );
            this.actionGroup.rotation.y = THREE.MathUtils.lerp(
                this.actionGroup.rotation.y,
                melee ? (attack && attack.direction === 'leftToRight' ? -0.08 : 0.08) : 0,
                alpha
            );
            this.actionGroup.rotation.z = THREE.MathUtils.lerp(
                this.actionGroup.rotation.z,
                melee ? swing : reloadPulse * 0.11,
                alpha
            );
            if (this.combatTrail) {
                this.combatTrail.visible = trailOpacity > 0.025;
                this.combatTrail.material.opacity = trailOpacity;
            }
            const cyclePartName = state.cycleAction === 'pump'
                ? 'pump-slide'
                : state.cycleAction === 'bolt' ? 'bolt-handle' : null;
            if (cyclePartName && this.combatWeaponRoot) {
                const cyclePart = this.combatWeaponRoot.getObjectByName(cyclePartName);
                if (cyclePart && cyclePart.userData.basePosition) {
                    cyclePart.position.copy(cyclePart.userData.basePosition);
                    cyclePart.position.z += (state.cycleProgress || 0) * (state.cycleAction === 'pump' ? 0.07 : 0.025);
                    cyclePart.position.x += state.cycleAction === 'bolt' ? (state.cycleProgress || 0) * 0.045 : 0;
                }
            }
            return;
        }
        this.useTimer = Math.max(0, this.useTimer - dt);
        const usePulse = Math.sin((1 - this.useTimer / 0.28) * Math.PI) * Number(this.useTimer > 0);
        const swordHeld = Boolean(this.swordPivot);
        const idleAngle = -0.18;
        let targetAngle = idleAngle;
        let targetRotationX = -0.04;
        let trailOpacity = 0;
        let lunge = 0;

        if (swordHeld && swingAnimation) {
            this.lastSwingDirection = swingAnimation.direction;
            const sign = swingAnimation.direction === 'leftToRight' ? 1 : -1;
            const startAngle = idleAngle + sign * 0.48;
            const endAngle = idleAngle - sign * 0.54;
            const progress = smoothStep(swingAnimation.progress);
            if (swingAnimation.phase === 'windup') {
                targetAngle = THREE.MathUtils.lerp(idleAngle, startAngle, progress);
                targetRotationX = THREE.MathUtils.lerp(-0.04, 0.12, progress);
            } else if (swingAnimation.phase === 'active') {
                targetAngle = THREE.MathUtils.lerp(startAngle, endAngle, progress);
                targetRotationX = -0.06 - Math.sin(progress * Math.PI) * 0.12;
                trailOpacity = Math.sin(progress * Math.PI) * 0.42;
                lunge = Math.sin(progress * Math.PI) * 0.055;
            } else {
                targetAngle = THREE.MathUtils.lerp(endAngle, idleAngle, progress);
                targetRotationX = THREE.MathUtils.lerp(-0.04, -0.04, progress);
            }
        }

        this.root.position.x = THREE.MathUtils.lerp(this.root.position.x, (swordHeld ? 0.2 : 0.23) + bobX + yawDelta * 0.16, dt * 13);
        this.root.position.y = THREE.MathUtils.lerp(this.root.position.y, (swordHeld ? -0.14 : -0.12) + bobY - usePulse * 0.04, dt * 14);
        this.root.position.z = THREE.MathUtils.lerp(this.root.position.z, swordHeld ? -0.72 : -0.45, dt * 14);
        this.actionGroup.position.z = THREE.MathUtils.lerp(this.actionGroup.position.z, -lunge, dt * 18);
        this.actionGroup.rotation.x = THREE.MathUtils.lerp(this.actionGroup.rotation.x, -usePulse * 0.28, dt * 18);
        this.actionGroup.rotation.y = THREE.MathUtils.lerp(this.actionGroup.rotation.y, 0, dt * 18);
        this.actionGroup.rotation.z = THREE.MathUtils.lerp(this.actionGroup.rotation.z, 0, dt * 18);

        if (swordHeld) {
            this.swordPivot.rotation.z = THREE.MathUtils.lerp(this.swordPivot.rotation.z, targetAngle, dt * 22);
            this.swordPivot.rotation.x = THREE.MathUtils.lerp(this.swordPivot.rotation.x, targetRotationX, dt * 22);
            this.swordPivot.rotation.y = THREE.MathUtils.lerp(
                this.swordPivot.rotation.y,
                swingAnimation && swingAnimation.direction === 'leftToRight' ? -0.08 : 0.08,
                dt * 14
            );
            this.swordTrail.visible = trailOpacity > 0.02;
            this.swordTrail.material.opacity = trailOpacity;
            if (!swingAnimation) {
                this.swordPivot.rotation.y = THREE.MathUtils.lerp(this.swordPivot.rotation.y, 0, dt * 10);
            }
        }
    }
}
