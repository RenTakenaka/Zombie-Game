import { Config } from './config.js';
class ProceduralAudioEngine {
            constructor(assetRegistry = null) {
                this.ctx = null;
                this.masterGain = null;
                this.noiseBuffer = null;
                this.windGain = null;
                this.windFilter = null;
                this.isMuted = false;
                this.volume = 0.75;
                this.assetRegistry = assetRegistry;
                this.soundPreloadStarted = false;
            }

            unlock() {
                if (!this.ctx) {
                    const AudioCtx = window.AudioContext || window.webkitAudioContext;
                    if (!AudioCtx) return;
                    this.ctx = new AudioCtx();
                    this.masterGain = this.ctx.createGain();
                    this.masterGain.gain.value = this.isMuted ? 0 : this.volume;
                    this.masterGain.connect(this.ctx.destination);
                    this._buildNoiseBuffer();
                    this._initWindChannel();
                }
                if (!this.soundPreloadStarted && this.assetRegistry) {
                    this.soundPreloadStarted = true;
                    this.assetRegistry.preloadSounds(this.ctx).catch((error) => {
                        console.error('Custom sound manifest could not be loaded; procedural audio remains active.', error);
                    });
                }
                if (this.ctx.state === 'suspended') {
                    this.ctx.resume().catch(() => {});
                }
            }

            _playCustomSound(key) {
                if (!this.assetRegistry || !this.ctx || this.isMuted) return false;
                return this.assetRegistry.playSound(key, this.ctx, this.masterGain);
            }

            _buildNoiseBuffer() {
                const sampleRate = this.ctx.sampleRate;
                const length = sampleRate * 2;
                this.noiseBuffer = this.ctx.createBuffer(1, length, sampleRate);
                const data = this.noiseBuffer.getChannelData(0);
                for (let i = 0; i < length; i++) {
                    data[i] = Math.random() * 2 - 1;
                }
            }

            _initWindChannel() {
                if (!this.ctx || !this.noiseBuffer) return;
                const src = this.ctx.createBufferSource();
                src.buffer = this.noiseBuffer;
                src.loop = true;

                this.windFilter = this.ctx.createBiquadFilter();
                this.windFilter.type = 'bandpass';
                this.windFilter.frequency.value = 260;
                this.windFilter.Q.value = 1.6;

                this.windGain = this.ctx.createGain();
                this.windGain.gain.value = 0.002;

                src.connect(this.windFilter);
                this.windFilter.connect(this.windGain);
                this.windGain.connect(this.masterGain);
                src.start();
            }

            setMuted(muted) {
                this.isMuted = muted;
                if (this.masterGain && this.ctx) {
                    this.masterGain.gain.setTargetAtTime(muted ? 0 : this.volume, this.ctx.currentTime, 0.03);
                }
            }

            toggleMute() {
                this.setMuted(!this.isMuted);
                return this.isMuted;
            }

            setMasterVolume(vol) {
                this.volume = Math.max(0, Math.min(1, vol));
                if (this.masterGain && this.ctx && !this.isMuted) {
                    this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.03);
                }
            }

            _playNoiseBurst({ duration = 0.08, filterType = 'lowpass', startFreq = 400, endFreq = 120, gain = 0.25 }) {
                if (!this.ctx || !this.noiseBuffer || this.isMuted) return;
                const now = this.ctx.currentTime;
                const src = this.ctx.createBufferSource();
                src.buffer = this.noiseBuffer;

                const filter = this.ctx.createBiquadFilter();
                filter.type = filterType;
                filter.frequency.setValueAtTime(startFreq, now);
                filter.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);

                const env = this.ctx.createGain();
                env.gain.setValueAtTime(0.001, now);
                env.gain.linearRampToValueAtTime(gain, now + 0.008);
                env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

                src.connect(filter);
                filter.connect(env);
                env.connect(this.masterGain);
                src.start(now);
                src.stop(now + duration + 0.02);
            }

            _playTone({ type = 'sine', startFreq = 440, endFreq = 220, duration = 0.12, gain = 0.2 }) {
                if (!this.ctx || this.isMuted) return;
                const now = this.ctx.currentTime;
                const osc = this.ctx.createOscillator();
                osc.type = type;
                osc.frequency.setValueAtTime(startFreq, now);
                osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);

                const env = this.ctx.createGain();
                env.gain.setValueAtTime(0.001, now);
                env.gain.linearRampToValueAtTime(gain, now + 0.01);
                env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

                osc.connect(env);
                env.connect(this.masterGain);
                osc.start(now);
                osc.stop(now + duration + 0.02);
            }

            playFootstep(intensity = 1.0, isSprinting = false) {
                if (this._playCustomSound(isSprinting ? 'player.footstep_sprint' : 'player.footstep')) return;
                const pitchJitter = 0.9 + Math.random() * 0.22;
                const gain = Math.min(0.45, (isSprinting ? 0.30 : 0.18) * intensity);
                this._playNoiseBurst({
                    duration: isSprinting ? 0.09 : 0.11,
                    filterType: 'lowpass',
                    startFreq: (isSprinting ? 520 : 360) * pitchJitter,
                    endFreq: 95,
                    gain
                });
                this._playTone({
                    type: 'triangle',
                    startFreq: 95 * pitchJitter,
                    endFreq: 42,
                    duration: 0.07,
                    gain: gain * 0.65
                });
            }

            playLandThud(impactSpeed = 5.0) {
                if (this._playCustomSound('player.land')) return;
                const factor = Math.min(1.6, Math.max(0.35, impactSpeed / 7.5));
                this._playNoiseBurst({
                    duration: 0.16,
                    filterType: 'lowpass',
                    startFreq: 310 * factor,
                    endFreq: 65,
                    gain: 0.34 * factor
                });
                this._playTone({
                    type: 'sine',
                    startFreq: 88,
                    endFreq: 34,
                    duration: 0.15,
                    gain: 0.30 * factor
                });
            }

            playJumpEffort() {
                if (this._playCustomSound('player.jump')) return;
                this._playNoiseBurst({ duration: 0.08, filterType: 'bandpass', startFreq: 320, endFreq: 520, gain: 0.14 });
                this._playTone({ type: 'sine', startFreq: 110, endFreq: 165, duration: 0.08, gain: 0.12 });
            }

            playPickupSound() {
                if (this._playCustomSound('loot.pickup')) return;
                this._playTone({ type: 'sine', startFreq: 520, endFreq: 780, duration: 0.09, gain: 0.16 });
            }

            playDropSound() {
                if (this._playCustomSound('loot.drop')) return;
                this._playNoiseBurst({ duration: 0.07, filterType: 'lowpass', startFreq: 280, endFreq: 110, gain: 0.16 });
            }

            playClickSound(freq = 620) {
                if (this._playCustomSound('ui.click')) return;
                this._playTone({ type: 'triangle', startFreq: freq, endFreq: freq * 0.85, duration: 0.035, gain: 0.08 });
            }

            playConsumeSound(type = 'food') {
                if (this._playCustomSound(`player.consume_${type}`)) return;
                if (type === 'water') {
                    this._playTone({ type: 'sine', startFreq: 360, endFreq: 540, duration: 0.14, gain: 0.16 });
                } else if (type === 'medical') {
                    this._playNoiseBurst({ duration: 0.14, filterType: 'bandpass', startFreq: 950, endFreq: 620, gain: 0.14 });
                } else {
                    this._playNoiseBurst({ duration: 0.12, filterType: 'lowpass', startFreq: 650, endFreq: 240, gain: 0.16 });
                }
            }

            playFlashlightClick(isOn) {
                if (this._playCustomSound('player.flashlight_click')) return;
                this._playTone({
                    type: 'square',
                    startFreq: isOn ? 880 : 620,
                    endFreq: isOn ? 1120 : 440,
                    duration: 0.04,
                    gain: 0.09
                });
            }

            playScannerBeep() {
                if (this._playCustomSound('loot.scanner_beep')) return;
                this._playTone({ type: 'sine', startFreq: 980, endFreq: 1480, duration: 0.14, gain: 0.16 });
            }

            playMeleeSwing(direction = 'leftToRight') {
                if (this._playCustomSound('weapons.melee_swing')) return;
                const pitch = direction === 'leftToRight' ? 1 : 0.82;
                this._playNoiseBurst({
                    duration: 0.18,
                    filterType: 'bandpass',
                    startFreq: 1750 * pitch,
                    endFreq: 260 * pitch,
                    gain: 0.2
                });
                this._playTone({
                    type: 'triangle',
                    startFreq: 440 * pitch,
                    endFreq: 160 * pitch,
                    duration: 0.14,
                    gain: 0.07
                });
            }

            playMeleeImpact() {
                if (this._playCustomSound('weapons.melee_impact')) return;
                this._playNoiseBurst({ duration: 0.09, filterType: 'lowpass', startFreq: 720, endFreq: 120, gain: 0.2 });
                this._playTone({ type: 'triangle', startFreq: 180, endFreq: 72, duration: 0.11, gain: 0.13 });
            }

            playGunshot(weaponId = 'pistol') {
                if (this._playCustomSound(`weapons.${weaponId}_fire`)) return;
                const pitchByWeapon = {
                    pistol: [220, 48, 0.12],
                    assault_rifle: [185, 42, 0.10],
                    sniper_rifle: [145, 32, 0.19],
                    shotgun: [125, 30, 0.17],
                    machine_gun: [195, 40, 0.11]
                };
                const [startFreq, endFreq, duration] = pitchByWeapon[weaponId] || pitchByWeapon.pistol;
                this._playNoiseBurst({
                    duration,
                    filterType: 'lowpass',
                    startFreq: startFreq * 5,
                    endFreq: startFreq,
                    gain: weaponId === 'sniper_rifle' || weaponId === 'shotgun' ? 0.38 : 0.27
                });
                this._playTone({
                    type: 'sawtooth',
                    startFreq,
                    endFreq,
                    duration,
                    gain: weaponId === 'sniper_rifle' || weaponId === 'shotgun' ? 0.25 : 0.18
                });
            }

            playReload(isComplete = false) {
                if (this._playCustomSound(isComplete ? 'weapons.reload_finish' : 'weapons.reload_start')) return;
                this._playNoiseBurst({
                    duration: isComplete ? 0.045 : 0.07,
                    filterType: 'highpass',
                    startFreq: isComplete ? 1800 : 1250,
                    endFreq: 420,
                    gain: 0.1
                });
                this._playTone({
                    type: 'square',
                    startFreq: isComplete ? 720 : 540,
                    endFreq: isComplete ? 980 : 360,
                    duration: 0.055,
                    gain: 0.07
                });
            }

            playHitTick(isLethal = false) {
                if (this._playCustomSound(isLethal ? 'weapons.hit_lethal' : 'weapons.hit')) return;
                this._playTone({
                    type: 'triangle',
                    startFreq: isLethal ? 1180 : 820,
                    endFreq: isLethal ? 620 : 430,
                    duration: 0.075,
                    gain: 0.12
                });
            }

            playFurnitureInteract(style = 'hinge', isOpen = true) {
                if (this._playCustomSound('furniture.interact')) return;
                const base = isOpen ? 210 : 165;
                this._playNoiseBurst({ duration: 0.10, filterType: 'lowpass', startFreq: 480, endFreq: 160, gain: 0.16 });
                this._playTone({ type: 'triangle', startFreq: base, endFreq: isOpen ? base * 1.25 : base * 0.78, duration: 0.09, gain: 0.13 });
            }

            playWaterDispense() {
                if (this._playCustomSound('furniture.water_dispense')) return;
                this._playNoiseBurst({ duration: 0.22, filterType: 'bandpass', startFreq: 680, endFreq: 1150, gain: 0.14 });
                this._playTone({ type: 'sine', startFreq: 320, endFreq: 560, duration: 0.18, gain: 0.13 });
            }

            playGeneratorToggle(isOn) {
                if (this._playCustomSound(isOn ? 'furniture.generator_on' : 'furniture.generator_off')) return;
                if (isOn) {
                    this._playNoiseBurst({ duration: 0.28, filterType: 'lowpass', startFreq: 260, endFreq: 95, gain: 0.24 });
                    this._playTone({ type: 'sawtooth', startFreq: 55, endFreq: 110, duration: 0.32, gain: 0.18 });
                } else {
                    this._playTone({ type: 'sawtooth', startFreq: 105, endFreq: 38, duration: 0.26, gain: 0.16 });
                }
            }

            playSwitchClick(isOn = true) {
                if (this._playCustomSound('furniture.switch_click')) return;
                this._playTone({
                    type: 'square',
                    startFreq: isOn ? 720 : 480,
                    endFreq: isOn ? 920 : 360,
                    duration: 0.04,
                    gain: 0.09
                });
            }

            playHurtSound() {
                if (!this.ctx || this.isMuted) return;
                this._playTone({ type: 'sawtooth', startFreq: 165, endFreq: 58, duration: 0.22, gain: 0.34 });
            }

            updateListener(position, forward, up) {
                if (!this.ctx || !this.ctx.listener) return;
                const l = this.ctx.listener;
                if (l.positionX) {
                    l.positionX.value = position.x;
                    l.positionY.value = position.y;
                    l.positionZ.value = position.z;
                    l.forwardX.value = forward.x;
                    l.forwardY.value = forward.y;
                    l.forwardZ.value = forward.z;
                    l.upX.value = up.x;
                    l.upY.value = up.y;
                    l.upZ.value = up.z;
                }
            }

            playZombieGroan(pitchScale = 1.0, sourcePos = null) {
                if (!this.ctx || this.isMuted) return;
                if (sourcePos && this.ctx.createPanner) {
                    const now = this.ctx.currentTime;
                    const osc = this.ctx.createOscillator();
                    const gain = this.ctx.createGain();
                    const panner = this.ctx.createPanner();
                    panner.panningModel = 'HRTF';
                    panner.distanceModel = 'inverse';
                    panner.refDistance = 3;
                    panner.maxDistance = 38;
                    panner.positionX.value = sourcePos.x;
                    panner.positionY.value = sourcePos.y + 1.4;
                    panner.positionZ.value = sourcePos.z;
                    osc.type = 'sawtooth';
                    osc.frequency.setValueAtTime(105 * pitchScale, now);
                    osc.frequency.exponentialRampToValueAtTime(65 * pitchScale, now + 0.45);
                    gain.gain.setValueAtTime(0.24, now);
                    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
                    osc.connect(gain);
                    gain.connect(panner);
                    panner.connect(this.masterGain);
                    osc.start(now);
                    osc.stop(now + 0.47);
                    return;
                }
                this._playTone({
                    type: 'sawtooth',
                    startFreq: 105 * pitchScale,
                    endFreq: 68 * pitchScale,
                    duration: 0.42,
                    gain: 0.14
                });
            }

            updateContinuous(dt, { speed, stamina }) {
                if (!this.ctx || !this.windGain || !this.windFilter || this.isMuted) return;
                const now = this.ctx.currentTime;
                const speedFactor = Math.min(1, speed / Config.SPRINT_SPEED);
                const targetGain = 0.002 + speedFactor * 0.022;
                const targetFreq = 220 + speedFactor * 420 + (stamina < 30 ? 90 : 0);
                this.windGain.gain.setTargetAtTime(targetGain, now, 0.12);
                this.windFilter.frequency.setTargetAtTime(targetFreq, now, 0.12);
            }
        }

        /* ============================================================================
         * SECTION 03: ITEM DATABASE, RARITY TIERS & LOCATION LOOT TABLES
         * Description: Defines LOOT_RARITY_TIERS (probabilistic drop multipliers for
         *              survival balance), ITEM_DB (16 categorized survival items with
         *              inline SVG icons), and LOCATION_LOOT_TABLES (Testing Grounds,
         *              Hospital, Police Station, and Residential House profiles).
         * Key Classes / Exports: LOOT_RARITY_TIERS, ITEM_DB, LOCATION_LOOT_TABLES
         * Dependencies: None
         * ============================================================================ */

export { ProceduralAudioEngine };
