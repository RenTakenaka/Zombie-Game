const LOOT_RARITY_TIERS = Object.freeze({
            common: {
                id: 'common',
                label: 'Common',
                weightMult: 1.00,
                color: '#94a3b8',
                description: 'Standard everyday supplies & basic materials (100% base tendency).'
            },
            uncommon: {
                id: 'uncommon',
                label: 'Uncommon',
                weightMult: 0.52,
                color: '#34d399',
                description: 'Useful tools and tactical lights (52% spawn tendency).'
            },
            rare: {
                id: 'rare',
                label: 'Rare',
                weightMult: 0.22,
                color: '#38bdf8',
                description: 'Specialized medical kits, scanners & field dossiers (22% spawn tendency).'
            },
            epic: {
                id: 'epic',
                label: 'Exceptional',
                weightMult: 0.09,
                color: '#c084fc',
                description: 'Very scarce specialized equipment (9% spawn tendency).'
            }
        });

        const ITEM_DB = Object.freeze({
            test_scanner: {
                id: 'test_scanner',
                name: 'Zone Diagnostic Scanner',
                category: 'utility',
                rarity: 'rare',
                locationTags: ['testing_grounds'],
                maxStack: 1,
                weight: 0.7,
                usable: true,
                useLabel: 'PULSE LOOT RADAR',
                hint: '[LMB] Pulse Nearby Surface Loot Nodes (35m)',
                description: 'Calibration transceiver built for the Testing Grounds. Emits an RF pulse that highlights surface loot within 35 meters.',
                stats: { Range: '35 m', Cooldown: 'Instant', SpawnZone: 'Testing Grounds' },
                accentColor: '#38bdf8',
                svg: `<svg viewBox="0 0 24 24" fill="none" stroke="#fbbf24" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="w-full h-full">
                        <rect x="6" y="4" width="12" height="16" rx="2" fill="rgba(251,191,36,0.16)"/>
                        <circle cx="12" cy="11" r="3" stroke="#38bdf8"/>
                        <path d="M12 2v2M9 17h6"/>
                      </svg>`
            },
            trauma_kit: {
                id: 'trauma_kit',
                name: 'Field Trauma Kit',
                category: 'medical',
                rarity: 'rare',
                locationTags: ['testing_grounds', 'hospital'],
                maxStack: 2,
                weight: 1.1,
                usable: true,
                consumeType: 'medical',
                useLabel: 'APPLY TRAUMA KIT',
                hint: '[LMB] Heal (+55 Health, +20 Stamina)',
                description: 'Comprehensive emergency surgical & hemostatic kit stocked in Hospitals and Testing Grounds medical bays.',
                vitals: { health: 55, stamina: 20 },
                stats: { Health: '+55', Stamina: '+20', SpawnZone: 'Hospital / Med Bay' },
                accentColor: '#38bdf8',
                svg: `<svg viewBox="0 0 24 24" fill="none" stroke="#f43f5e" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="w-full h-full">
                        <rect x="3" y="5" width="18" height="14" rx="3" fill="rgba(244,63,94,0.2)"/>
                        <path d="M12 9v6M9 12h6" stroke="#fda4af" stroke-width="2.2"/>
                      </svg>`
            },
            saline_iv: {
                id: 'saline_iv',
                name: 'Sterile Saline IV Pack',
                category: 'medical',
                rarity: 'rare',
                locationTags: ['hospital'],
                maxStack: 3,
                weight: 0.6,
                usable: true,
                consumeType: 'water',
                useLabel: 'INFUSE SALINE',
                hint: '[LMB] Infuse (+25 Health, +45 Thirst)',
                description: 'Hospital-grade isotonic saline solution for rapid clinical rehydration and shock recovery.',
                vitals: { health: 25, thirst: 45 },
                stats: { Health: '+25', Thirst: '+45', SpawnZone: 'Hospital' },
                accentColor: '#38bdf8',
                svg: `<svg viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="w-full h-full">
                        <rect x="6" y="3" width="12" height="14" rx="3" fill="rgba(56,189,248,0.2)"/>
                        <path d="M12 17v4M9 9h6"/>
                      </svg>`
            },
            bandage: {
                id: 'bandage',
                name: 'Sterile Gauze Roll',
                category: 'medical',
                rarity: 'common',
                locationTags: ['hospital', 'residential', 'testing_grounds'],
                maxStack: 5,
                weight: 0.2,
                usable: true,
                consumeType: 'medical',
                useLabel: 'WRAP WOUNDS',
                hint: '[LMB] Apply Bandage (+25 Health)',
                description: 'Compressed sterile cotton bandage found in clinics, residential bathrooms, and field kits.',
                vitals: { health: 25 },
                stats: { Health: '+25', Type: 'First Aid', SpawnZone: 'Hospital / House' },
                accentColor: '#94a3b8',
                svg: `<svg viewBox="0 0 24 24" fill="none" stroke="#fb7185" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="w-full h-full">
                        <rect x="4" y="7" width="16" height="10" rx="3" fill="rgba(251,113,133,0.18)"/>
                        <path d="M12 10v4M10 12h4"/>
                      </svg>`
            },
            test_mre: {
                id: 'test_mre',
                name: 'Field Ration MRE',
                category: 'consumable',
                rarity: 'common',
                locationTags: ['testing_grounds', 'police'],
                maxStack: 4,
                weight: 0.65,
                usable: true,
                consumeType: 'food',
                useLabel: 'EAT RATION',
                hint: '[LMB] Eat Ration (+45 Hunger, +15 Thirst)',
                description: 'Vacuum-sealed self-heating field meal issued to Testing Grounds personnel and patrol units.',
                vitals: { hunger: 45, thirst: 15, stamina: 12 },
                stats: { Hunger: '+45', Thirst: '+15', SpawnZone: 'Testing Grounds' },
                accentColor: '#94a3b8',
                svg: `<svg viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="w-full h-full">
                        <rect x="5" y="3" width="14" height="18" rx="2" fill="rgba(245,158,11,0.2)"/>
                        <path d="M8 8h8M8 12h8M8 16h5"/>
                      </svg>`
            },
            beans: {
                id: 'beans',
                name: 'Canned Provisions',
                category: 'consumable',
                rarity: 'common',
                locationTags: ['residential'],
                maxStack: 4,
                weight: 0.5,
                usable: true,
                consumeType: 'food',
                useLabel: 'EAT PROVISIONS',
                hint: '[LMB] Eat (+35 Hunger, +10 Thirst)',
                description: 'Standard civilian pantry canned food commonly scavenged inside residential kitchens.',
                vitals: { hunger: 35, thirst: 10 },
                stats: { Hunger: '+35', Thirst: '+10', SpawnZone: 'Residential' },
                accentColor: '#94a3b8',
                svg: `<svg viewBox="0 0 24 24" fill="none" stroke="#fbbf24" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="w-full h-full">
                        <ellipse cx="12" cy="6" rx="6" ry="2.5"/>
                        <path d="M6 6v12c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5V6" fill="rgba(251,191,36,0.18)"/>
                      </svg>`
            },
            canteen: {
                id: 'canteen',
                name: 'Water Canteen',
                category: 'consumable',
                rarity: 'common',
                locationTags: ['residential', 'testing_grounds'],
                maxStack: 4,
                weight: 0.8,
                usable: true,
                consumeType: 'water',
                useLabel: 'DRINK WATER',
                hint: '[LMB] Drink (+35 Thirst)',
                description: 'Reusable civilian hydration bottle found in residential homes and field packs.',
                vitals: { thirst: 35, stamina: 10 },
                stats: { Thirst: '+35', Stamina: '+10', SpawnZone: 'Residential' },
                accentColor: '#94a3b8',
                svg: `<svg viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="w-full h-full">
                        <path d="M10 2h4v3h-4z"/>
                        <rect x="6" y="5" width="12" height="16" rx="4" fill="rgba(56,189,248,0.2)"/>
                      </svg>`
            },
            soda_can: {
                id: 'soda_can',
                name: 'Electrolyte Energy Can',
                category: 'consumable',
                rarity: 'common',
                locationTags: ['residential', 'testing_grounds', 'police'],
                maxStack: 6,
                weight: 0.35,
                usable: true,
                consumeType: 'water',
                useLabel: 'DRINK SODA',
                hint: '[LMB] Drink (+22 Thirst, +18 Stamina)',
                description: 'Caffeinated isotonic beverage stored in breakroom refrigerators and desk drawers.',
                vitals: { thirst: 22, stamina: 18 },
                stats: { Thirst: '+22', Stamina: '+18', SpawnZone: 'Fridge / Desk' },
                accentColor: '#94a3b8',
                svg: `<svg viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="w-full h-full">
                        <rect x="7" y="4" width="10" height="16" rx="2" fill="rgba(56,189,248,0.22)"/>
                        <path d="M7 8h10M7 16h10"/>
                      </svg>`
            },
            painkillers: {
                id: 'painkillers',
                name: 'Analgesic Blister Pack',
                category: 'medical',
                rarity: 'uncommon',
                locationTags: ['hospital', 'residential', 'testing_grounds'],
                maxStack: 4,
                weight: 0.15,
                usable: true,
                consumeType: 'medical',
                useLabel: 'TAKE TABLETS',
                hint: '[LMB] Take (+20 Health, +10 Stamina)',
                description: 'Fast-acting clinical painkillers commonly stocked in wall-mounted medical cabinets.',
                vitals: { health: 20, stamina: 10 },
                stats: { Health: '+20', Stamina: '+10', SpawnZone: 'Med Cabinet' },
                accentColor: '#34d399',
                svg: `<svg viewBox="0 0 24 24" fill="none" stroke="#fb7185" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="w-full h-full">
                        <rect x="6" y="3" width="12" height="18" rx="2" fill="rgba(251,113,133,0.18)"/>
                        <circle cx="10" cy="8" r="1"/><circle cx="14" cy="8" r="1"/>
                        <circle cx="10" cy="12" r="1"/><circle cx="14" cy="12" r="1"/>
                        <circle cx="10" cy="16" r="1"/><circle cx="14" cy="16" r="1"/>
                      </svg>`
            },
            flashlight: {
                id: 'flashlight',
                name: 'Tactical LED Flashlight',
                category: 'tool',
                rarity: 'uncommon',
                locationTags: ['testing_grounds', 'police'],
                maxStack: 1,
                weight: 0.6,
                usable: true,
                useLabel: 'TOGGLE BEAM',
                hint: '[LMB / F] Toggle Beam · [Q] Drop',
                description: 'High-lumen aluminum torch used by Police patrols and Testing Grounds technicians.',
                stats: { Output: '1,200 lm', Beam: 'SpotLight', SpawnZone: 'Police / Bench' },
                accentColor: '#34d399',
                svg: `<svg viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="w-full h-full">
                        <path d="M18 6L6 18M15 3l6 6-3 3-6-6 3-3z" fill="rgba(56,189,248,0.2)"/>
                        <path d="M3 15l6 6"/>
                      </svg>`
            },
            polymer_plate: {
                id: 'polymer_plate',
                name: 'Composite Test Plate',
                category: 'resource',
                rarity: 'common',
                locationTags: ['testing_grounds'],
                maxStack: 10,
                weight: 0.45,
                usable: false,
                hint: 'Testing Grounds Ballistic Material',
                description: 'Standardized ballistic polymer coupon used for armor & barricade durability trials in the Testing Grounds.',
                stats: { Material: 'Ballistic Polymer', StackMax: '10', SpawnZone: 'Testing Grounds' },
                accentColor: '#94a3b8',
                svg: `<svg viewBox="0 0 24 24" fill="none" stroke="#a78bfa" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="w-full h-full">
                        <polygon points="12 3 21 8 21 16 12 21 3 16 3 8 12 3" fill="rgba(167,139,250,0.2)"/>
                        <path d="M12 12l9-4.5M12 12v9M12 12L3 7.5"/>
                      </svg>`
            },
            intel_folder: {
                id: 'intel_folder',
                name: 'Encrypted Field Dossier',
                category: 'utility',
                rarity: 'rare',
                locationTags: ['testing_grounds', 'police'],
                maxStack: 1,
                weight: 0.3,
                usable: true,
                useLabel: 'AUDIT UNSEARCHED CONTAINERS',
                hint: '[LMB] Reveal Unsearched Containers in Zone',
                description: 'Classified logistics manifest listing unsearched storage containers within the local compound.',
                stats: { Function: 'Container Audit', Range: '40 m', SpawnZone: 'Filing Cabinet' },
                accentColor: '#38bdf8',
                svg: `<svg viewBox="0 0 24 24" fill="none" stroke="#fbbf24" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="w-full h-full">
                        <path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" fill="rgba(251,191,36,0.2)"/>
                        <path d="M8 12h8M8 15h5"/>
                      </svg>`
            },
            axe: {
                id: 'axe',
                name: 'Survival Wood Axe',
                category: 'weapon',
                weaponId: 'axe',
                weaponType: 'melee',
                rarity: 'uncommon',
                locationTags: ['testing_grounds', 'police'],
                maxStack: 1,
                weight: 1.8,
                usable: false,
                hint: '[LMB] Heavy cleave · [Q] Drop',
                description: 'A two-handed field axe with a wide, stamina-heavy cleave.',
                stats: { Damage: '68', Range: '2.25 m', Handling: 'Heavy cleave' },
                accentColor: '#f59e0b',
                svg: `<svg viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="w-full h-full"><path d="M12 21V7M12 10l5-5 3 3-5 5M12 10 8 6 5 9l4 4"/></svg>`
            },
            knife: {
                id: 'knife',
                name: 'Utility Combat Knife',
                category: 'weapon',
                weaponId: 'knife',
                weaponType: 'melee',
                rarity: 'common',
                locationTags: ['testing_grounds', 'police'],
                maxStack: 1,
                weight: 0.55,
                usable: false,
                hint: '[LMB] Fast slash · [Q] Drop',
                description: 'A compact field knife with a fast, short-range slash.',
                stats: { Damage: '32', Range: '1.70 m', Handling: 'Fast slash' },
                accentColor: '#cbd5e1',
                svg: `<svg viewBox="0 0 24 24" fill="none" stroke="#cbd5e1" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="w-full h-full"><path d="m14 3 7 7-9 5-4-4 6-8ZM8 11l-5 9 9-5"/></svg>`
            },
            sword: {
                id: 'sword',
                name: 'Salvaged Survivor Sword',
                category: 'weapon',
                weaponId: 'sword',
                weaponType: 'melee',
                rarity: 'rare',
                locationTags: ['testing_grounds', 'police'],
                maxStack: 1,
                weight: 1.45,
                usable: false,
                hint: '[LMB] Alternating left/right sweep · [Q] Drop',
                description: 'A balanced salvaged blade designed for alternating sweeping strikes.',
                stats: { Damage: '48', Range: '2.50 m', Handling: 'Alternating arc' },
                accentColor: '#38bdf8',
                svg: `<svg viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="w-full h-full"><path d="m15 3 6 6-10 8-4-4 8-10ZM7 13l-4 8 8-4M13 5l6 6"/></svg>`
            },
            pistol: {
                id: 'pistol',
                name: 'Sidearm P-10',
                category: 'weapon',
                weaponId: 'pistol',
                weaponType: 'firearm',
                rarity: 'rare',
                locationTags: ['testing_grounds', 'police'],
                maxStack: 1,
                weight: 1.1,
                usable: false,
                hint: '[LMB] Semi-auto · [R] Reload · [Q] Drop',
                description: 'A compact semi-automatic sidearm. Uses pistol ammunition.',
                stats: { Damage: '28', Magazine: '12', 'Fire mode': 'Semi-auto' },
                accentColor: '#60a5fa',
                svg: `<svg viewBox="0 0 24 24" fill="none" stroke="#60a5fa" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="w-full h-full"><path d="M3 8h13l3 3h2v3h-8l-2 5H8l1-5H3zM16 8V5h4v3"/></svg>`
            },
            assault_rifle: {
                id: 'assault_rifle',
                name: 'Carbine AR-4',
                category: 'weapon',
                weaponId: 'assault_rifle',
                weaponType: 'firearm',
                rarity: 'rare',
                locationTags: ['testing_grounds', 'police'],
                maxStack: 1,
                weight: 3.2,
                usable: false,
                hint: '[Hold LMB] Automatic fire · [R] Reload · [Q] Drop',
                description: 'A versatile automatic carbine with a 30-round magazine.',
                stats: { Damage: '23', Magazine: '30', 'Fire mode': 'Automatic' },
                accentColor: '#38bdf8',
                svg: `<svg viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="w-full h-full"><path d="M2 9h12l2 2h6v3h-7l-2 2H9l-2-2H2zM5 9V6h4v3M10 16v3M17 11V8h3"/></svg>`
            },
            sniper_rifle: {
                id: 'sniper_rifle',
                name: 'Longshot SR-70',
                category: 'weapon',
                weaponId: 'sniper_rifle',
                weaponType: 'firearm',
                rarity: 'epic',
                locationTags: ['testing_grounds', 'police'],
                maxStack: 1,
                weight: 4.1,
                usable: false,
                hint: '[LMB] Precision shot · [R] Reload · [Q] Drop',
                description: 'A high-damage precision rifle with a slow bolt cycle. No aim-down-sights.',
                stats: { Damage: '96', Magazine: '5', 'Fire mode': 'Bolt action' },
                accentColor: '#c084fc',
                svg: `<svg viewBox="0 0 24 24" fill="none" stroke="#c084fc" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="w-full h-full"><path d="M2 11h20v2H2zM5 11V8h4v3M10 13v4M16 11V7h5v4M18 7V5"/></svg>`
            },
            shotgun: {
                id: 'shotgun',
                name: 'Breacher SG-8',
                category: 'weapon',
                weaponId: 'shotgun',
                weaponType: 'firearm',
                rarity: 'rare',
                locationTags: ['testing_grounds', 'police'],
                maxStack: 1,
                weight: 3.6,
                usable: false,
                hint: '[LMB] 8-pellet spread · [R] Reload · [Q] Drop',
                description: 'A pump-action breacher with a wide eight-pellet spread.',
                stats: { Damage: '13 / pellet', Magazine: '6', 'Fire mode': 'Pump action' },
                accentColor: '#f97316',
                svg: `<svg viewBox="0 0 24 24" fill="none" stroke="#f97316" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="w-full h-full"><path d="M2 10h20v2H2zM5 10V7h4v3M11 12v4M7 12v3M17 10V7h4v3"/></svg>`
            },
            machine_gun: {
                id: 'machine_gun',
                name: 'Suppressor MG-9',
                category: 'weapon',
                weaponId: 'machine_gun',
                weaponType: 'firearm',
                rarity: 'epic',
                locationTags: ['testing_grounds', 'police'],
                maxStack: 1,
                weight: 5.2,
                usable: false,
                hint: '[Hold LMB] Sustained automatic fire · [R] Reload · [Q] Drop',
                description: 'A heavy automatic weapon with a large drum magazine and high recoil bloom.',
                stats: { Damage: '19', Magazine: '75', 'Fire mode': 'Automatic' },
                accentColor: '#a78bfa',
                svg: `<svg viewBox="0 0 24 24" fill="none" stroke="#a78bfa" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="w-full h-full"><path d="M2 8h12l2 2h6v3h-7l-2 2h-4l-2-2H2zM5 8V5h4v3M10 15v4M16 10V7h5"/><circle cx="12" cy="17" r="2.5"/></svg>`
            },
            pistol_ammo: {
                id: 'pistol_ammo',
                name: 'Pistol Ammunition',
                category: 'ammo',
                ammoType: 'pistol',
                ammoAmount: 36,
                rarity: 'common',
                locationTags: ['testing_grounds', 'police'],
                maxStack: 6,
                weight: 0.35,
                usable: true,
                useLabel: 'LOAD PISTOL AMMO',
                hint: '[LMB] Add 36 pistol rounds to reserve',
                description: 'A compact box of game ammunition for the P-10 sidearm.',
                stats: { Ammunition: '+36', Compatible: 'P-10' },
                accentColor: '#60a5fa',
                svg: `<svg viewBox="0 0 24 24" fill="none" stroke="#60a5fa" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="w-full h-full"><path d="M4 8h16v12H4zM7 8V4h3v4M14 8V4h3v4M7 13h10"/></svg>`
            },
            rifle_ammo: {
                id: 'rifle_ammo',
                name: 'Rifle Ammunition',
                category: 'ammo',
                ammoType: 'rifle',
                ammoAmount: 60,
                rarity: 'uncommon',
                locationTags: ['testing_grounds', 'police'],
                maxStack: 6,
                weight: 0.7,
                usable: true,
                useLabel: 'LOAD RIFLE AMMO',
                hint: '[LMB] Add 60 rifle rounds to reserve',
                description: 'A box of game ammunition shared by the AR-4 and MG-9.',
                stats: { Ammunition: '+60', Compatible: 'AR-4 / MG-9' },
                accentColor: '#38bdf8',
                svg: `<svg viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="w-full h-full"><path d="M3 7h18v13H3zM6 7V3h3v4M11 7V3h3v4M16 7V3h3v4M6 12h12"/></svg>`
            },
            precision_ammo: {
                id: 'precision_ammo',
                name: 'Precision Ammunition',
                category: 'ammo',
                ammoType: 'precision',
                ammoAmount: 15,
                rarity: 'rare',
                locationTags: ['testing_grounds', 'police'],
                maxStack: 6,
                weight: 0.45,
                usable: true,
                useLabel: 'LOAD PRECISION AMMO',
                hint: '[LMB] Add 15 precision rounds to reserve',
                description: 'A compact case of game ammunition for the SR-70.',
                stats: { Ammunition: '+15', Compatible: 'SR-70' },
                accentColor: '#c084fc',
                svg: `<svg viewBox="0 0 24 24" fill="none" stroke="#c084fc" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="w-full h-full"><path d="M4 8h16v12H4zM7 8V3h3v5M14 8V3h3v5M7 13h10"/></svg>`
            },
            shotgun_shells: {
                id: 'shotgun_shells',
                name: 'Shotgun Shells',
                category: 'ammo',
                ammoType: 'shells',
                ammoAmount: 18,
                rarity: 'uncommon',
                locationTags: ['testing_grounds', 'police'],
                maxStack: 6,
                weight: 0.6,
                usable: true,
                useLabel: 'LOAD SHOTGUN SHELLS',
                hint: '[LMB] Add 18 shells to reserve',
                description: 'A box of game ammunition for the SG-8.',
                stats: { Ammunition: '+18', Compatible: 'SG-8' },
                accentColor: '#f97316',
                svg: `<svg viewBox="0 0 24 24" fill="none" stroke="#f97316" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="w-full h-full"><path d="M4 7h16v13H4zM7 7V4h3v3M14 7V4h3v3M7 12h10M7 16h10"/></svg>`
            }
        });

        const LOCATION_LOOT_TABLES = Object.freeze({
            testing_grounds: {
                id: 'testing_grounds',
                label: 'Testing Grounds',
                accent: '#fbbf24',
                containerSpawnChanceMult: 1.0,
                rarityBias: { common: 1.0, uncommon: 0.85, rare: 0.65, epic: 0.45 },
                description: 'Controlled evaluation compound. Common supplies appear steadily while specialized gear is scarce.',
                entries: [
                    { itemId: 'polymer_plate', baseWeight: 45, minQty: 1, maxQty: 3 },
                    { itemId: 'bandage',       baseWeight: 40, minQty: 1, maxQty: 2 },
                    { itemId: 'soda_can',      baseWeight: 38, minQty: 1, maxQty: 2 },
                    { itemId: 'canteen',       baseWeight: 35, minQty: 1, maxQty: 1 },
                    { itemId: 'test_mre',      baseWeight: 32, minQty: 1, maxQty: 2 },
                    { itemId: 'painkillers',   baseWeight: 26, minQty: 1, maxQty: 2 },
                    { itemId: 'flashlight',    baseWeight: 24, minQty: 1, maxQty: 1 },
                    { itemId: 'trauma_kit',    baseWeight: 20, minQty: 1, maxQty: 1 },
                    { itemId: 'test_scanner',  baseWeight: 18, minQty: 1, maxQty: 1 },
                    { itemId: 'intel_folder',  baseWeight: 16, minQty: 1, maxQty: 1 },
                    { itemId: 'knife',         baseWeight: 15, minQty: 1, maxQty: 1 },
                    { itemId: 'axe',           baseWeight: 9,  minQty: 1, maxQty: 1 },
                    { itemId: 'pistol',        baseWeight: 7,  minQty: 1, maxQty: 1 },
                    { itemId: 'pistol_ammo',   baseWeight: 16, minQty: 1, maxQty: 2 },
                    { itemId: 'rifle_ammo',    baseWeight: 9,  minQty: 1, maxQty: 1 },
                    { itemId: 'shotgun_shells',baseWeight: 7,  minQty: 1, maxQty: 1 },
                ]
            },
            hospital: {
                id: 'hospital',
                label: 'Hospital / Clinic',
                accent: '#f43f5e',
                containerSpawnChanceMult: 0.92,
                rarityBias: { common: 1.0, uncommon: 0.8, rare: 0.9, epic: 0.0 },
                description: 'Medical facilities spawn sterile bandages and painkillers, with occasional trauma kits and rare saline IV packs.',
                entries: [
                    { itemId: 'bandage',     baseWeight: 55, minQty: 1, maxQty: 3 },
                    { itemId: 'painkillers', baseWeight: 38, minQty: 1, maxQty: 2 },
                    { itemId: 'trauma_kit',  baseWeight: 25, minQty: 1, maxQty: 1 },
                    { itemId: 'saline_iv',   baseWeight: 20, minQty: 1, maxQty: 1 }
                ]
            },
            police: {
                id: 'police',
                label: 'Police Station',
                accent: '#60a5fa',
                containerSpawnChanceMult: 0.85,
                rarityBias: { common: 1.0, uncommon: 0.9, rare: 0.5, epic: 0.65 },
                description: 'Law enforcement stations contain field supplies, medical items, and utility equipment.',
                entries: [
                    { itemId: 'soda_can',     baseWeight: 32, minQty: 1, maxQty: 2 },
                    { itemId: 'flashlight',   baseWeight: 30, minQty: 1, maxQty: 1 },
                    { itemId: 'test_mre',     baseWeight: 25, minQty: 1, maxQty: 1 },
                    { itemId: 'intel_folder', baseWeight: 20, minQty: 1, maxQty: 1 },
                    { itemId: 'knife',        baseWeight: 14, minQty: 1, maxQty: 1 },
                    { itemId: 'sword',        baseWeight: 7,  minQty: 1, maxQty: 1 },
                    { itemId: 'pistol',       baseWeight: 14, minQty: 1, maxQty: 1 },
                    { itemId: 'assault_rifle',baseWeight: 5,  minQty: 1, maxQty: 1 },
                    { itemId: 'sniper_rifle', baseWeight: 2,  minQty: 1, maxQty: 1 },
                    { itemId: 'shotgun',      baseWeight: 8,  minQty: 1, maxQty: 1 },
                    { itemId: 'machine_gun',  baseWeight: 2,  minQty: 1, maxQty: 1 },
                    { itemId: 'pistol_ammo',  baseWeight: 18, minQty: 1, maxQty: 2 },
                    { itemId: 'rifle_ammo',   baseWeight: 12, minQty: 1, maxQty: 2 },
                    { itemId: 'precision_ammo',baseWeight: 5, minQty: 1, maxQty: 1 },
                    { itemId: 'shotgun_shells',baseWeight: 10, minQty: 1, maxQty: 2 },
                ]
            },
            residential: {
                id: 'residential',
                label: 'Residential House',
                accent: '#34d399',
                containerSpawnChanceMult: 0.95,
                rarityBias: { common: 1.1, uncommon: 0.65, rare: 0.15, epic: 0.0 },
                description: 'Civilian homes spawn canned food, water canteens, basic medical supplies, and utility items.',
                entries: [
                    { itemId: 'beans',       baseWeight: 45, minQty: 1, maxQty: 2 },
                    { itemId: 'canteen',     baseWeight: 40, minQty: 1, maxQty: 1 },
                    { itemId: 'soda_can',    baseWeight: 35, minQty: 1, maxQty: 2 },
                    { itemId: 'bandage',     baseWeight: 30, minQty: 1, maxQty: 2 },
                    { itemId: 'painkillers', baseWeight: 22, minQty: 1, maxQty: 1 },
                ]
            }
        });

        /* ============================================================================
         * SECTION 04: INVENTORY & HOTBAR STATE ENGINE (InventorySystem)
         * Description: Manages the 32-slot player inventory (0..7 Quick-Access Hotbar,
         *              8..31 Main Backpack), auto-stacking, slot swaps, half-stack
         *              splitting, Shift+Click quick transfers, and item consumption.
         * Key Classes / Exports: InventorySystem
         * Dependencies: Config, ITEM_DB
         * ============================================================================ */

export { LOOT_RARITY_TIERS, ITEM_DB, LOCATION_LOOT_TABLES };
