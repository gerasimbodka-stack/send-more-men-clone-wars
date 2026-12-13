const cloneWars = (() => {
  const weapons = [
    ['cw_dc15', 'pulse', { range: [0, 130], dmg: [26, 34], mag: 32, rate: .15, burst: [3, 5], pause: [.55, .9], spread: .014 }],
    ['cw_rotary', 'pulsemg', { range: [0, 145], dmg: [22, 30], mag: 84, rate: .095, burst: [7, 11], pause: [.65, 1], spread: .021 }],
    ['cw_marksman', 'pulselr', { range: [15, 195], dmg: [46, 60], mag: 10, rate: .5, burst: [1, 2], pause: [.95, 1.4], spread: .006 }],
    ['cw_e5', 'pulse', { range: [0, 115], dmg: [21, 31], mag: 28, rate: .18, burst: [2, 4], pause: [.6, 1.15], spread: .023 }],
    ['cw_b2', 'pulsemg', { range: [0, 110], dmg: [29, 39], mag: 55, rate: .14, burst: [4, 7], pause: [.65, 1.1], spread: .02 }],
    ['cw_twin', 'pulsemg', { range: [0, 105], dmg: [20, 29], mag: 72, rate: .1, burst: [4, 8], pause: [.7, 1.15], spread: .021 }],
    ['cw_e5s', 'pulselr', { range: [15, 175], dmg: [37, 51], mag: 12, rate: .48, burst: [1, 2], pause: [.95, 1.3], spread: .009 }],
  ];

  const republic = {
    bolt: '#368dff', helm: '#e5ecf1', cloth: '#c7d4df', trim: '#2b66bc',
    trousers: '#bcc8d2', joint: '#202a35', eye: '#89c9ff',
  };
  const separatists = {
    bolt: '#ff3931', helm: '#bb996b', cloth: '#a1845e', trim: '#9b5b39',
    trousers: '#947857', joint: '#4d4438', eye: '#ffb971',
  };

  function palette(c) {
    return {
      cloth: [c.cloth], trousers: [c.trousers], wrap: c.joint, leather: c.joint,
      vest: c.cloth, skin: [c.joint], hair: [c.joint], helm: c.helm, trim: c.trim,
      eye: c.eye, plasma: c.bolt, shields: [{ f: c.helm, p: c.trim, pat: 'plain' }],
    };
  }

  function unit(key, name, share, role, persona, model, ranged, build, pal) {
    return {
      key, name, share, rank: role, persona, build, pal,
      gear: { helm: model, body: model, weapon: null, missile: ranged, shield: null },
      melee: 'fists', ranged, defence: {},
    };
  }

  function army(name, short, c, units, robot) {
    const orders = robot
      ? { cry: 'ADVANCE.', hold: 'HOLD POSITION.', move: 'MOVING TO GRID.', rally: 'REGROUP.' }
      : { cry: 'FOR THE REPUBLIC!', hold: 'HOLD THE LINE!', move: 'MOVE UP!', rally: 'ON ME!' };
    const lines = Object.fromEntries(
      Object.entries({ ...orders, cover: 'TAKING FIRE!', volley: 'FIRE!', kill: 'TARGET DOWN.', hurt: 'HIT!', die: '...', reload: 'CELL OUT.', snipe: 'MARKED.' })
        .map(([key, text]) => [key, [text]])
    );
    return {
      name, short, era: 'scifi', pool: false, banner: 'none', hud: c.trim, bolt: c.bolt,
      doctrine: 'attack', modern: 1, robot, cry: robot ? 'none' : 'out',
      form: 'loose', move: 'form', palette: palette(c), lines, units,
      victory: short + ' HOLD THE FIELD', defeat: short + ' WITHDRAW',
    };
  }

  function registerArmies(armies, ranged, melee) {
    const models = ['cw_clone', 'cw_b1', 'cw_b2'];
    for (const [id, base, changes] of weapons) {
      ranged[id] = { ...ranged[base], ...changes, key: id, tracer: 1, plasma: 1 };
    }
    melee.cw_jedi_blade = { ...melee.sabre, reach: 1.75, cut: .36, parry: .58, shDmg: 1.25 };
    melee.cw_sith_blade = { ...melee.sabre, reach: 1.8, cut: .48, parry: .45, shDmg: 1.5 };
    const [clone, b1, b2] = models;
    const jedi = hero('cw_jedi', 'JEDI VANGUARD', 'cw_jedi_blade', '#377cc8', 'disciplined');
    const sith = hero('cw_sith', 'SITH DUELIST', 'cw_sith_blade', '#b62f41', 'aggressive');
    armies.cw_republic = army('GALACTIC REPUBLIC', 'REPUBLIC', republic, [
      unit('cw_trooper', 'CLONE RIFLEMAN', .55, 'front', 'disciplined', clone, 'cw_dc15',
        { hp: 100, spd: 1.03 }, { trim: '#2b66bc' }),
      unit('cw_support', 'CLONE HEAVY GUNNER', .19, 'second', 'disciplined', clone, 'cw_rotary',
        { hp: 112, spd: .87, torso: 1.09 }, { trim: '#c1812b' }),
      unit('cw_scout', 'CLONE MARKSMAN', .09, 'skirm', 'sneaky', clone, 'cw_marksman',
        { hp: 83, spd: 1.12 }, { trim: '#4a7655' }),
      { ...unit('cw_grenadier', 'CLONE GRENADIER', .17, 'front', 'disciplined', clone, 'cw_dc15',
        { hp: 100, spd: .99 }, { trim: '#c95e39' }), gear: {
          helm: clone, body: clone, weapon: null, missile: 'cw_dc15', shield: null, nades: 2, pack: 1,
        } },
      { ...jedi, count: 0 },
    ], 0);
    armies.cw_cis = army('SEPARATIST DROID ARMY', 'SEPARATISTS', separatists, [
      unit('cw_battle_droid', 'B1 BATTLE DROID', .67, 'front', 'aggressive', b1, 'cw_e5',
        { hp: 70, spd: 1.04, hunch: .12, leg: 1.12, tw: .72, lw: .72 }),
      unit('cw_super_droid', 'B2 SUPER BATTLE DROID', .18, 'second', 'disciplined', b2, 'cw_b2',
        { hp: 152, spd: .81, sc: 1.12, rad: .49, torso: 1.15, tw: 1.3 },
        { helm: '#748494', cloth: ['#657687'], trousers: ['#5b6d7f'], trim: '#be4340' }),
      unit('cw_droid_sniper', 'B1 SNIPER DROID', .09, 'skirm', 'sneaky', b1, 'cw_e5s',
        { hp: 64, spd: 1.05, hunch: .1, leg: 1.12, tw: .72, lw: .72 },
        { helm: '#857b68', trim: '#cd8549' }),
      unit('cw_droideka', 'DROIDEKA', .06, 'second', 'disciplined', 'cw_droideka', 'cw_twin',
        { hp: 82, spd: .76, sc: 1.12, rad: .49, leg: .69, torso: 1.05, tw: 1.22 },
        { helm: '#91765d', cloth: ['#795e47'], trousers: ['#664f40'], trim: '#58d8fd' }),
      { ...sith, count: 0 },
    ], 1);
    armies.cw_jedi_order = army('JEDI ORDER', 'JEDI ORDER', republic, [jedi], 0);
    armies.cw_sith_order = army('SITH ORDER', 'SITH ORDER', separatists, [sith], 0);
  }

  function hero(key, name, blade, trim, persona) {
    return {
      key, name, count: 1, rank: 'front', persona, melee: blade, defence: { parry: .25 },
      build: { hp: 98, spd: 1.22, pow: 1.1, sc: 1.04 },
      gear: { helm: 'cw_adept', body: 'cw_adept', weapon: blade, missile: null, shield: null },
      pal: { helm: key === 'cw_jedi' ? '#85736b' : '#37323b', trim },
    };
  }

  // Original indexed pixel art. Coordinates are bound to animated head and torso joints.
  const shapes = {
    cw_clone: {
      head: ['..HHHH..','.HHHHHH.','HHLLLLHH','HHHATTHH','HAAAAAAH','HHHAHHHH','HHDADHHH','.HDADLH.','..DDDD..'],
      torso: ['.HHLHH.','HHHLHHH','HLHTHLH','DHHHHHD','.HAAAH.','.HHDHH.','..DDD..'],
    },
    cw_b1: {
      head: ['..HH....','.HHL....','.HHD....','.LHHH...','..HDHT..','..HLDTL.','...DDHHH','...HDDH.','...HD...','...DD...'],
      torso: ['...H...','..HDH..','..HTH..','...H...','..DHD..','..DHD..','...D...'],
    },
    cw_adept: {
      head: ['...DDD..','..DDHDD.','.DDHHHD.','.DHLALD.','.DHHHHD.','.DDHHDD.','..DDDD..'],
      torso: ['.DDDDDD.','DHDHHDHD','DHHDDHHD','.DHDDHD.','.DHHTHD.','.DTATDD.','..DHHDD.'],
    },
    cw_droideka: {
      head: ['.....DDD','...DDHHH','..DHHHHD','..HHHTAD','...DDTDD','....DD..'],
      torso: ['..DDDDD..','.DLHHHLD.','DLHHHHHLD','DHHDTDHD','DHDHHHDHD','.DHHHHHD.','..DHDHD..'],
    },
    cw_b2: {
      head: ['.HHHHHH.','HHHLLHHH','HHDHHHDH','HHDATAHH','HHDAAAHH','.HDDDDH.','..DDDD..'],
      torso: ['.HHHHHHH.','HHLHHHLHH','HDHHHHHDH','HDHHTHHDH','.DDHHHDD.','..HADAH..','...DDD...'],
    },
  };

  const wheel = [
    ['..DDDDD..','.DLHLHLD.','DHDDTDDHD','DHTDH DTHD','DHDDTDDHD','.DLHLHLD.','..DDDDD..'],
    ['..DDDDD..','.DHLHLHD.','DLDDTDDLD','DHDHTHDHD','DLDDTDDLD','.DHLHLHD.','..DDDDD..'],
    ['..DDDDD..','.DLHLHLD.','DHTDDDLHD','DHDHTHDHD','DH LDDTDHD','.DLHLHLD.','..DDDDD..'],
  ].map(frame => frame.map(row => row.replaceAll(' ', '')));

  function registerVisuals(heads, torsos, guns, held, grip, muzzle, rectangle) {
    function drawRow(row, color, mirror, left, y, layer) {
      for (let x = 0; x < row.length;) {
        const symbol = row[x];
        let end = x + 1;
        while (end < row.length && row[end] === symbol) end++;
        if (symbol !== '.') {
          rectangle(layer, left + (mirror ? row.length - end : x), y, end - x, 1, color[symbol]);
        }
        x = end;
      }
    }

    function colors(convert, pal) {
      return {
        H: convert(pal.helm), L: convert(pal.helmL), D: convert(pal.helmD),
        A: convert('#181e25'), T: convert(pal.trim),
      };
    }

    for (const [id, sprite] of Object.entries(shapes)) {
      heads[id] = (layer, x, y, facing, convert, pal) => {
        const color = colors(convert, pal);
        sprite.head.forEach((row, i) => drawRow(row, color, facing < 0, x - 4, y - 7 + i, layer));
      };
      heads[id].full = true;
      torsos[id] = (layer, x, y, pal, pose, convert, soldier) => {
        const color = colors(convert, pal);
        const travel = id === 'cw_droideka' ? soldier.cwRoll || 0 : 0;
        if (travel > .68) {
          const frame = wheel[Math.floor((soldier.cwWheel || 0) * wheel.length) % wheel.length];
          const origin = pose.hip;
          frame.forEach((row, i) => drawRow(row, color, soldier.dir < 0, Math.round(origin[0] - 4.5), Math.round(origin[1] - 8 + i), layer));
          return;
        }
        sprite.torso.forEach((row, i) => {
          const t = 1 - i / (sprite.torso.length - 1);
          drawRow(row, color, soldier.dir < 0, Math.round(x(t, 0) - row.length / 2), Math.round(y(t) + travel * t * 5), layer);
        });
      };
    }

    for (const [id, base] of weapons) {
      guns[id] = guns[base];
      held[id] = held[base];
      grip[id] = grip[base];
      muzzle[id] = muzzle[base];
    }
  }

  function armoryTab(id) {
    if (id === 'cw_republic' || id === 'cw_cis') return 'star wars';
    if (id === 'cw_jedi_order' || id === 'cw_sith_order') return 'force heroes';
    return null;
  }

  const bladeColors = { cw_jedi_blade: '#48aaff', cw_sith_blade: '#ff3449' };
  function drawBlade(layer, weapon, convert, stroke) {
    const color = bladeColors[weapon];
    if (!color) return false;
    stroke(layer, -4, 0, 2, 0, 2, convert('#353541'));
    stroke(layer, 2, 0, 18, 0, 3, convert(color), false);
    stroke(layer, 2, 0, 18, 0, 1, convert('#f5faff'), false);
    return true;
  }

  const energy = new WeakMap();
  const reflected = [];
  let stamp = -1;
  const heroProfiles = {
    cw_jedi: { capacity: 100, recharge: 25, delay: .65, cost: 31, interval: .19, arc: Math.cos(65 * Math.PI / 180), color: '#48aaff' },
    cw_sith: { capacity: 92, recharge: 23, delay: .75, cost: 34, interval: .22, arc: Math.cos(55 * Math.PI / 180), color: '#ff3449' },
  };
  const shieldProfile = { capacity: 105, recharge: 24, delay: 4, color: '#53dfff' };

  function charge(unit, profile, now, battleId) {
    let state = energy.get(unit);
    if (!state || state.battleId !== battleId) {
      state = { battleId, value: profile.capacity, time: now, last: -Infinity };
      energy.set(unit, state);
    }
    const elapsed = Math.max(0, now - Math.max(state.time, state.last + profile.delay));
    state.value = Math.min(profile.capacity, state.value + elapsed * profile.recharge);
    state.time = now;
    return state;
  }

  function installCombat(Unit, battle, spawn, projectiles, flash) {
    const originalHit = Unit.prototype.projHit;
    Unit.prototype.projHit = function (shot, vx, vy, vz) {
      const current = battle();
      const key = this.T.pkey || this.T.key;
      const profile = heroProfiles[key];
      const isBlaster = shot.kind === 'ball' && shot.plasma;
      const isShield = key === 'cw_droideka' && shot.kind === 'ball';
      if (current.phase !== 'fight' || !this.alive || this.down || this.gone || (!isShield && !profile)) {
        return originalHit.call(this, shot, vx, vy, vz);
      }
      if (isShield) {
        const state = charge(this, shieldProfile, current.t, current.n);
        if (state.value > 0) {
          const incoming = Math.max(1, (shot.dmin + shot.dmax) * .5);
          const absorbed = Math.min(incoming, state.value);
          state.value -= absorbed;
          state.last = current.t;
          flash(shot, shieldProfile.color, 1.35);
          if (absorbed === incoming) return;
          const remainder = 1 - absorbed / incoming;
          return originalHit.call(this, { ...shot, dmin: shot.dmin * remainder, dmax: shot.dmax * remainder }, vx, vy, vz);
        }
        // Under sustained fire the shield cannot immediately flicker back on.
        state.last = current.t;
      } else if (isBlaster && !shot.cwReflected && !this.sev?.wa && bladeColors[this.weapon] && this.state !== 'act') {
        const speed = Math.hypot(vx, vz);
        const facing = -vx * Math.cos(this.face) - vz * Math.sin(this.face);
        if (speed > 1e-3 && facing / speed >= profile.arc) {
          const state = charge(this, profile, current.t, current.n);
          if (state.value >= profile.cost && current.t - state.last >= profile.interval) {
            state.value -= profile.cost;
            state.last = current.t;
            flash(shot, profile.color, .8);
            if (stamp !== current.n) { reflected.length = 0; stamp = current.n; }
            const dx = -vx / speed, dz = -vz / speed;
            reflected.push({
              unit: this, x: shot.x + dx * .8, y: shot.y, z: shot.z + dz * .8,
              vx: dx * speed, vy: -vy, vz: dz * speed,
              damage: [shot.dmin * .65, shot.dmax * .65],
            });
            return;
          }
        }
      }
      return originalHit.call(this, shot, vx, vy, vz);
    };

    return function flush() {
      if (!reflected.length) return;
      if (stamp !== battle().n) { reflected.length = 0; return; }
      for (const r of reflected) {
        if (!r.unit.alive || r.unit.gone) continue;
        const before = projectiles.at(-1);
        spawn(r.unit, 'ball', r.x, r.y, r.z, r.vx, r.vy, r.vz, r.damage);
        const bolt = projectiles.at(-1);
        if (bolt && bolt !== before && bolt.sh === r.unit) {
          bolt.plasma = bolt.tr = bolt.cwReflected = true;
        }
      }
      reflected.length = 0;
    };
  }


  const formations = {
    cw_trooper:     { spacing: 6, advance: .28, reload: .56, min: 20, max: 70 },
    cw_grenadier:   { spacing: 5, advance: .22, reload: .66, min: 12, max: 48 },
    cw_support:     { spacing: 8, advance: .16, reload: .30, min: 18, max: 80 },
    cw_scout:       { spacing: 9, advance: .32, reload: .62, min: 32, max: 105 },
    cw_battle_droid:{ spacing: 5, advance: .12, reload: .92, min: 16, max: 75 },
    cw_super_droid: { spacing: 6, advance: .08, reload: .59, min: 13, max: 68 },
    cw_droid_sniper:{ spacing: 9, advance: .25, reload: .57, min: 32, max: 104 },
    cw_droideka:    { spacing: 8, advance: .13, reload: .44, min: 14, max: 60 },
  };

  function installTactics(Unit, battle, nearby, canSee, grenadeSafe, controlled) {
    const originalAi = Unit.prototype.ai;
    const originalFeet = Unit.prototype.updFeet;
    const plans = new WeakMap();
    let grenadeZones = new Map(), zoneBattle = -1;

    function scan(unit, target, profile, now) {
      let side = (unit.id & 1) === 0 ? 1 : -1;
      const dx = target.x - unit.x, dz = target.z - unit.z;
      const distance = Math.hypot(dx, dz) || 1;
      let left = 0, right = 0;
      for (const ally of nearby(unit.x, unit.z, profile.spacing, unit.team)) {
        if (ally === unit || ally.team !== unit.team || !ally.active()) continue;
        const along = (ally.x - unit.x) * -dz + (ally.z - unit.z) * dx;
        const weight = 1 - Math.min(1, Math.hypot(ally.x - unit.x, ally.z - unit.z) / profile.spacing);
        if (along < 0) left += weight;
        else right += weight;
      }
      if (Math.abs(left - right) > .3) side = left < right ? -1 : 1;
      const state = { target, side, next: now + .32 + (unit.id % 7) * .022 };
      plans.set(unit, state);
      return state;
    }

    function throwAtCluster(unit, victim, now, id) {
      const dx = victim.x - unit.x, dz = victim.z - unit.z;
      const range = Math.hypot(dx, dz);
      if (range < 13 || range > 33 || !canSee(unit, victim) || !grenadeSafe(unit, victim)) return false;
      if (zoneBattle !== id) { grenadeZones = new Map(); zoneBattle = id; }
      const col = Math.floor(victim.x / 9), row = Math.floor(victim.z / 9);
      const zone = (x, z) => unit.team + ':' + x + ':' + z;
      for (let x = col - 1; x <= col + 1; x++) {
        for (let z = row - 1; z <= row + 1; z++) {
          if ((grenadeZones.get(zone(x, z)) || 0) > now) return false;
        }
      }
      let opponents = 0;
      for (const actor of nearby(victim.x, victim.z, 4.5, victim.team)) {
        if (!actor.active() || Math.hypot(actor.x - victim.x, actor.z - victim.z) > 4.5) continue;
        if (actor.team === unit.team) return false;
        if (actor.team === victim.team) opponents++;
      }
      if (opponents < 3) return false;
      grenadeZones.set(zone(col, row), now + 5);
      unit.throwNade(victim, false);
      return true;
    }

    Unit.prototype.ai = function (dt) {
      const current = battle();
      const key = this.T.pkey || this.T.key;
      const profile = formations[key];
      if (!profile || current.phase !== 'fight' || this.cmdG?.ord || this === controlled() || this.down || this.gone) {
        return originalAi.call(this, dt);
      }
      const grenades = key === 'cw_grenadier' ? this.nades : 0;
      let movement;
      if (grenades > 0) {
        this.nades = 0;
        try { movement = originalAi.call(this, dt); }
        finally { this.nades = grenades; }
      } else {
        movement = originalAi.call(this, dt);
      }
      const target = this.target;
      if (!target || !target.active() || target.team === this.team || this.state === 'act' || this.flee) return movement;
      let plan = plans.get(this);
      if (!plan || plan.target !== target || current.t >= plan.next) {
        plan = scan(this, target, profile, current.t);
        if (grenades > 0 && this.cool <= .25 && this.reload <= 0 && this.supp < .65 &&
            throwAtCluster(this, target, current.t, current.n)) return this.ret(0, 0, this.face);
      }
      if (!movement || this.cv || this.inCov || this.goal || this.plan) return movement;
      const speed = Math.hypot(movement[0], movement[1]);
      const dx = target.x - this.x, dz = target.z - this.z;
      const range = Math.hypot(dx, dz);
      if (speed < .1 || range < profile.min || range > profile.max) return movement;
      const toward = (movement[0] * dx + movement[1] * dz) / (speed * range);
      if (toward < .45) return movement;

      const lateral = profile.advance * plan.side * (this.supp > .55 ? 1.3 : 1);
      const x = movement[0] - speed * lateral * dz / range;
      const z = movement[1] + speed * lateral * dx / range;
      const scale = speed / Math.hypot(x, z) * (this.reload > 0 ? profile.reload : 1);
      return this.ret(x * scale, z * scale, movement[2]);
    };

    Unit.prototype.updFeet = function (dt) {
      if ((this.T.pkey || this.T.key) === 'cw_droideka') {
        const speed = Math.hypot(this.vx3 || 0, this.vz3 || 0);
        const moving = this.alive && !this.down && !this.aiming && this.state !== 'act' && speed > 1.25;
        const previous = this.cwRoll || 0;
        this.cwRoll = Math.max(0, Math.min(1, previous + dt * (moving ? 4 : -5)));
        if (this.cwRoll > 0) this.cwWheel = ((this.cwWheel || 0) + dt * speed * .8) % 1;
        if (this.cwRoll !== previous || this.cwRoll > .68) this.dirty = true;
      }
      return originalFeet.call(this, dt);
    };
  }

  return { registerArmies, registerVisuals, armoryTab, drawBlade, installCombat, installTactics };
})();
