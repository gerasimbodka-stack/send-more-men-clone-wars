const cloneWars = (() => {
  const weapons = [
    ['cw_dc15', 'pulse', { range: [0, 130], dmg: [26, 34], mag: 32, rate: .15, burst: [3, 5], pause: [.55, .9], spread: .014 }],
    ['cw_rotary', 'pulsemg', { range: [0, 145], dmg: [22, 30], mag: 84, rate: .095, burst: [7, 11], pause: [.65, 1], spread: .021 }],
    ['cw_marksman', 'pulselr', { range: [15, 195], dmg: [46, 60], mag: 10, rate: .5, burst: [1, 2], pause: [.95, 1.4], spread: .006 }],
    ['cw_e5', 'pulse', { range: [0, 115], dmg: [21, 31], mag: 28, rate: .18, burst: [2, 4], pause: [.6, 1.15], spread: .023, sound: 'ecarb' }],
    ['cw_b2', 'pulsemg', { range: [0, 145], dmg: [29, 39], mag: 55, rate: .13, burst: [4, 7], pause: [.65, 1.1], spread: .02, sound: 'beamh' }],
    ['cw_twin', 'pulsemg', { range: [0, 105], dmg: [20, 29], mag: 80, rate: .082, burst: [6, 9], pause: [.58, .92], spread: .021 }],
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
    melee.cw_jedi_blade = { ...melee.sabre, reach: 1.75, cut: .36, parry: .71, shDmg: 1.25 };
    melee.cw_sith_blade = { ...melee.sabre, reach: 1.8, cut: .48, parry: .64, shDmg: 1.5 };
    const [clone, b1, b2] = models;
    const scoutCannon=ranged.mscout;
    ranged.cw_atrt_cannon={...scoutCannon,key:'cw_atrt_cannon',range:[0,124],dmg:[24,36],
      rate:.17,burst:[2,4],pause:[.65,1.1],speed:200,plasma:1,bolt:'#54a9ff'};
    ranged.cw_aat_cannon={...ranged.mcannon,key:'cw_aat_cannon',range:[0,137],dmg:[44,58],
      mag:12,burst:[1,1],rate:.65,pause:[1.85,2.35],reload:4.7,at:.62,pen:1,bolt:'#ff6246'};
    ranged.cw_aat_coax={...ranged.mcoax,key:'cw_aat_coax',range:[0,74],dmg:[12,17],plasma:1,bolt:'#ff4934'};
    const aat={
      key:'cw_aat',name:'AAT ASSAULT TANK',count:1,rank:'heavy',vehicle:'slance',
      vcol:'#aa8960',vacc:'#696a50',main:'cw_aat_cannon',coax:'cw_aat_coax',
      glide:1.04,gunY:1.45,armour:.62,stand:68,hullFirst:1,
      build:{sc:1.19,rad:1.8,hp:438,spd:.94,pow:1},
      gear:{helm:'bare',body:'fatigues',weapon:null,shield:null},melee:'fists',defence:{},
    };
    const walker={
      key:'cw_atrt',name:'AT-RT SCOUT WALKER',count:1,rank:'heavy',vehicle:'mech',
      rig:'cw_atrt',vcol:'#85897b',main:'cw_atrt_cannon',coax:null,armour:.52,bail:'cw_trooper',
      build:{sc:1.04,rad:1.05,hp:288,spd:1.52,pow:1},
      gear:{helm:'bare',body:'fatigues',weapon:null,shield:null},melee:'fists',defence:{},
    };
    const jedi = hero('cw_jedi', 'JEDI VANGUARD', 'cw_jedi_blade', '#377cc8', 'disciplined');
    const acrobat=hero('cw_jedi_acrobat','JEDI ACROBAT','cw_jedi_blade','#6b9b42','sneaky');
    acrobat.build={...acrobat.build,sc:.81,head:1.04,hp:79,spd:1.43};
    const arcanist=hero('cw_sith_arcanist','SITH ARCANIST','cw_sith_blade','#9e72b8','aggressive');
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
      { ...acrobat, count:0 },
      { ...walker,count:0 },
    ], 0);
    armies.cw_cis = army('SEPARATIST DROID ARMY', 'SEPARATISTS', separatists, [
      unit('cw_battle_droid', 'B1 BATTLE DROID', .67, 'front', 'aggressive', b1, 'cw_e5',
        { hp: 88, spd: 1.04, hunch: .12, leg: 1.12, tw: .72, lw: .72 }),
      unit('cw_super_droid', 'B2 SUPER BATTLE DROID', .18, 'second', 'disciplined', b2, 'cw_b2',
        { hp: 172, spd: .81, sc: 1.12, rad: .49, torso: 1.15, tw: 1.3 },
        { helm: '#28282c', cloth: ['#2b2c31'], trousers: ['#222327'], trim: '#c24542' }),
      unit('cw_droid_sniper', 'B1 SNIPER DROID', .09, 'skirm', 'sneaky', b1, 'cw_e5s',
        { hp: 64, spd: 1.05, hunch: .1, leg: 1.12, tw: .72, lw: .72 },
        { helm: '#857b68', trim: '#cd8549' }),
      unit('cw_droideka', 'DROIDEKA', .06, 'second', 'disciplined', 'cw_droideka', 'cw_twin',
        { hp: 176, spd: .76, sc: 1.12, rad: .49, leg: .69, torso: 1.05, tw: 1.22 },
        { helm: '#91765d', cloth: ['#795e47'], trousers: ['#664f40'], trim: '#58d8fd' }),
      { ...sith, count: 0 },
      { ...arcanist, count:0 },
      { ...aat,count:0 },
    ], 1);
    const scoutPilot={...armies.cw_republic.units.find(u=>u.key==='cw_trooper'),count:0};
    armies.cw_armor=army('SEPARATIST ARMOR DETACHMENT','SEPARATIST ARMOR',separatists,[{...aat}],1);
    armies.cw_recon=army('REPUBLIC RECON DETACHMENT','REPUBLIC RECON',republic,[{...walker},scoutPilot],0);
    armies.cw_jedi_order = army('JEDI ORDER', 'JEDI ORDER', republic, [jedi,{...acrobat,count:0}], 0);
    armies.cw_sith_order = army('SITH ORDER', 'SITH ORDER', separatists, [sith,{...arcanist,count:0}], 0);
  }

  function hero(key, name, blade, trim, persona) {
    return {
      key, name, count: 1, rank: 'front', persona, melee: blade, defence: { parry: .25 },
      build: { hp: 98, spd: 1.22, pow: 1.1, sc: 1.04 },
      gear: { helm: 'cw_adept', body: 'cw_adept', weapon: blade, missile: null, shield: null },
      pal: { helm: key.startsWith('cw_jedi') ? '#85736b' : '#544652', trim, skin:[key==='cw_jedi_acrobat'?'#96aa6d':'#e5b496'] },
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
      head: ['...DDD..','..DDHDD.','.DDHHHD.','.DHPHPD.','.DPPPPD.','.DDHHDD.','..DDDD..'],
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

  let chassisCenter, chassisGround;
  function registerVisuals(heads, torsos, guns, held, grip, muzzle, rectangle, gunStrokes, center, ground) {
    chassisCenter=center;
    chassisGround=ground;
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

    function colors(convert, pal, model) {
      return {
        H: convert(model === 'cw_clone' ? '#e1eaf2' : pal.helm), L: convert(model === 'cw_adept' ? '#a2939c' : pal.helmL), D: convert(model === 'cw_adept' ? '#6a5a66' : pal.helmD),
        A: convert('#29344a'), T: convert(pal.trim), P: convert(pal.skin || '#e6b796'),
      };
    }

    for (const [id, sprite] of Object.entries(shapes)) {
      heads[id] = (layer, x, y, facing, convert, pal) => {
        const color = colors(convert, pal, id);
        sprite.head.forEach((row, i) => drawRow(row, color, facing < 0, x - 4, y - 7 + i, layer));
      };
      heads[id].full = true;
      torsos[id] = (layer, x, y, pal, pose, convert, soldier) => {
        const color = colors(convert, pal, id);
        sprite.torso.forEach((row, i) => {
          const t = 1 - i / (sprite.torso.length - 1);
          drawRow(row, color, soldier.dir < 0, Math.round(x(t, 0) - row.length / 2), Math.round(y(t)), layer);
        });
      };
    }

    for (const [id, base] of weapons) {
      if (id === 'cw_twin') {
        guns[id] = guns[base];
      } else {
        const long = base === 'pulselr', heavy = base === 'pulsemg';
        guns[id] = (layer, x, y, dx, dy, convert, dir) => {
          const line = gunStrokes(x, y, dx, dy, convert, dir, layer);
          line(-7, 1, -3, 0, heavy ? 4 : 3, '#22252b');
          line(-3, 0, 7, 0, heavy ? 4 : 3, '#2e343b');
          line(-2, -1, 6, -1, 1, '#555d65', false);
          line(6, 0, long ? 18 : heavy ? 15 : 12, 0, 2, '#1c2026');
          line(5, 1, long ? 15 : 10, 1, 1, '#747980', false);
          line(1, 1, -1, 4, 2, '#171b20');
          if (long) line(0, -3, 6, -3, 2, '#333943');
          if (heavy) line(5, 2, 8, 3, 3, '#3a4046');
        };
      }
      held[id] = held[base];
      grip[id] = grip[base];
      muzzle[id] = muzzle[base];
    }
  }

  function armoryTab(id) {
    if (id === 'cw_republic' || id === 'cw_cis') return 'star wars';
    if (id === 'cw_jedi_order' || id === 'cw_sith_order') return 'force heroes';
    if(id==='cw_recon'||id==='cw_armor')return 'vehicles';
    return null;
  }

  const bladeColors = { cw_jedi_blade: '#48aaff', cw_sith_blade: '#ff3449' };
  function registerVehicleRig(rigs) {
    rigs.cw_atrt={...rigs.scout,hip:34,th:15,sh:18,lw:2,hw:12,hh:6,st:7,al:13,aw:1,
      cw:3,ch:3,bubble:0,mast:0};
  }

  function paintWalkerCockpit(layer,rect,convert,base) {
    const ink=(x,y,w,h,c)=>rect(layer,x,base+y,w,h,convert(c),false);
    ink(-7,-8,13,3,'#454742');
    ink(-5,-10,5,3,'#555b51');
    ink(-3,-16,5,7,'#c6c7b9');
    ink(-3,-17,5,2,'#e1e2d7');
    ink(-2,-15,4,1,'#282d34');
    ink(0,-14,2,2,'#68797e');
    ink(-5,-11,2,3,'#737867');
    ink(1,-11,3,2,'#b3b8a8');
    ink(3,-9,4,1,'#2c3030');
    ink(-6,-4,9,2,'#a8ac9b');
    ink(-4,-4,2,1,'#3e7d9d');
    ink(4,-4,2,1,'#d1d6c3');
  }

  function paintAat(layer,glow,rect,line,cannon,ink,base,wreck) {
    const shade=wreck?['#373531','#4c463b','#615443']:['#584e3f','#987b55','#c0a376'];
    const p=(x,y,w,h,c)=>rect(layer,x,base+y,w,h,ink(c),false);
    const l=(x,y,a,b,w,c)=>line(layer,x,base+y,a,base+b,w,ink(c),false);
    p(-21,-10,42,4,shade[0]);p(-17,-6,32,2,shade[0]);
    l(-21,-9,-12,-15,4,shade[1]);l(10,-15,21,-9,4,shade[1]);
    p(-14,-16,28,7,shade[1]);p(-13,-16,26,2,shade[2]);
    p(-16,-11,32,2,shade[2]);p(-19,-8,38,1,shade[1]);
    p(-8,-21,16,6,shade[0]);p(-6,-24,12,8,shade[1]);p(-4,-25,8,2,shade[2]);
    p(-6,-22,4,1,shade[2]);p(1,-21,3,1,wreck?shade[0]:'#c0372b');
    for(const x of [-14,-9,6,11])p(x,-12,2,1,shade[0]);
    p(14,-12,5,2,shade[0]);p(17,-13,3,1,shade[1]);
    if(!wreck){for(const x of [-15,8])rect(glow,x,base-3,6,1,ink('#b35535'),false);}
    return cannon(layer,3,base-19,19,2);
  }

  function hasSaber(unit){return !!bladeColors[unit.weapon]&&!unit.sev?.wa;}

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
    cw_jedi: { capacity: 138, recharge: 38, delay: .48, cost: 18, interval: .085, arc: Math.cos(74 * Math.PI / 180), color: '#48aaff' },
    cw_sith: { capacity: 123, recharge: 33, delay: .56, cost: 21, interval: .11, arc: Math.cos(62 * Math.PI / 180), color: '#ff3449' },
  };
  heroProfiles.cw_jedi_acrobat={...heroProfiles.cw_jedi,capacity:97,cost:23};
  heroProfiles.cw_sith_arcanist={...heroProfiles.cw_sith,capacity:104};
  const shieldProfile = { capacity: 365, recharge: 51, delay: 3.2, color: '#53dfff' };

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

  function armorAgainst(key,shot,front) {
    if(shot.at||shot.amat||(shot.pen0||0)>=2)return .83;
    const max=shot.dmax||0;
    if(key==='cw_super_droid') {
      if(!shot.plasma&&max<=34&&front>.52)return 0;
      return front>.44 ? (shot.plasma?.52:.35) : (shot.plasma?.72:.62);
    }
    if(key==='cw_droideka')return front>.35?.54:.72;
    return front>.35?.80:.92;
  }

  function installCombat(Unit, battle, spawn, projectiles, flash) {
    const damage = Unit.prototype.takeHit;
    Unit.prototype.takeHit = function (...args) {
      if (unitKey(this) !== 'cw_droideka' || this.cwDrive?.mode !== 'roll') return damage.apply(this,args);
      const kx=this.kbx||0,kz=this.kbz||0;
      const result=damage.apply(this,args);
      if(this.alive&&!this.down) {
        this.kbx=kx+((this.kbx||0)-kx)*.18;
        this.kbz=kz+((this.kbz||0)-kz)*.18;
        if(this.state==='hit'||this.state==='stagger')this.setState('idle');
        this.cwDrive.slowUntil=battle().t+.16;
      }
      return result;
    };
    const originalHit = Unit.prototype.projHit;
    Unit.prototype.projHit = function (shot, vx, vy, vz) {
      const current = battle();
      const key = this.T.pkey || this.T.key;
      const profile = heroProfiles[key];
      const isBlaster = shot.kind === 'ball' && shot.plasma;
      const isDroid = key === 'cw_battle_droid' || key === 'cw_droid_sniper' || key === 'cw_super_droid' || key === 'cw_droideka';
      const scorch = () => {
        markImpact(this, shot, current.t);
        flash(shot, '#ff941f', .38);
      };
      const isShield = key === 'cw_droideka' && shot.kind === 'ball';
      if (current.phase !== 'fight' || !this.alive || this.down || this.gone || (!isShield && !profile && !isDroid)) {
        return originalHit.call(this, shot, vx, vy, vz);
      }
      if (isShield && droidekaReady(this)) {
        const state = charge(this, shieldProfile, current.t, current.n);
        if (state.value > 0) {
          const incoming = Math.max(1, (shot.dmin + shot.dmax) * .5);
          const absorbed = Math.min(incoming, state.value);
          state.value -= absorbed;
          state.last = current.t;
          const behind = vx * Math.cos(this.face) + vz * Math.sin(this.face) > 0;
          const height = Math.max(.6,this.bodyH()*this.sc);
          const hitHeight = Math.max(-1,Math.min(1,1-2*(shot.y-this.y)/height));
          this.cwShieldImpact = { at:current.t, broken:state.value<=0, angle:Math.atan2(hitHeight,behind?-1:1) };
          this.cwPaintUntil = current.t + .40;
          flash(shot, this.cwShieldImpact.broken ? '#bcefff' : shieldProfile.color, this.cwShieldImpact.broken ? 2 : 1.25);
          return;
        }
        // Under sustained fire the shield cannot immediately flicker back on.
        state.last = current.t;
      } else if (key==='cw_jedi_acrobat' && shot.kind==='ball' && !shot.cwReflected &&
          current.t>=(this.cwNextDodge||0) && !this.sev?.lf && !this.sev?.ln &&
          this.state!=='act' && Math.hypot(this.vx3||0,this.vz3||0)>.7) {
        this.cwNextDodge=current.t+2.7;
        this.cwEvade={at:current.t,side:this.id&1?1:-1};
        this.kbx=(this.kbx||0)-Math.sin(this.face)*this.cwEvade.side*1.5;
        this.kbz=(this.kbz||0)+Math.cos(this.face)*this.cwEvade.side*1.5;
        this.dirty=true;
        return;
      } else if (profile && isBlaster && !shot.cwReflected && !this.sev?.wa && bladeColors[this.weapon] && (this.state!=='act'||this.act?.phase!=='act')) {
        const speed = Math.hypot(vx, vz);
        const facing = -vx * Math.cos(this.face) - vz * Math.sin(this.face);
        if (speed > 1e-3 && facing / speed >= profile.arc) {
          const state = charge(this, profile, current.t, current.n);
          if (state.value >= profile.cost && current.t - state.last >= profile.interval) {
            state.value -= profile.cost;
            state.last = current.t;
            const cross = vx * Math.sin(this.face) - vz * Math.cos(this.face);
            const contactY=Math.max(this.y+.70,Math.min(this.y+1.65,shot.y));
            const variant=this.cwParries=((this.cwParries||0)+1)%3;
            this.cwGuard = { at: current.t, height:contactY-this.y, variant, side: Math.abs(cross) > speed * .12 ? Math.sign(cross) : (this.id & 1 ? 1 : -1) };
            this.dirty = true;
            const dx = -vx/speed,dz=-vz/speed;
            const contact={x:this.x+dx*.7,y:contactY,z:this.z+dz*.7};
            flash(contact,'#ffffff',1.25);
            flash(contact,profile.color,1.05);
            if (stamp !== current.n) { reflected.length = 0; stamp = current.n; }
            reflected.push({
              unit: this, x:contact.x+dx*.19,y:contact.y,z:contact.z+dz*.19,
              vx: dx * speed, vy: -vy, vz: dz * speed,
              damage: [shot.dmin * .65, shot.dmax * .65],
            });
            return;
          }
        }
      }
      if (isDroid && isBlaster) scorch();
      if (isDroid && shot.kind==='ball') {
        const speed=Math.max(.001,Math.hypot(vx,vz));
        const frontal=-(vx*Math.cos(this.face)+vz*Math.sin(this.face))/speed;
        const armor=armorAgainst(key,shot,frontal);
        if(armor===0) { flash(shot,'#ffb35e',.6); return; }
        return originalHit.call(this,{ ...shot, dmin:shot.dmin*armor, dmax:shot.dmax*armor,
          cut:(shot.cut||0)*(key==='cw_super_droid'?.12:.35) },vx,vy,vz);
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

  function installTactics(Unit, battle, nearby, canSee, grenadeSafe, controlled, units, player, effects, terrain, knock) {
    const originalAi = Unit.prototype.ai;
    const force=makeForce(battle,units,player,canSee,effects,terrain,knock);
    const fireTargets=new WeakMap();
    let bodyIndex={ time:-Infinity, id:-1, cells:new Map() };
    function targetsNear(x,z,radius,clock) {
      if(bodyIndex.id!==clock.n||clock.t<bodyIndex.time||clock.t-bodyIndex.time>=.10) {
        bodyIndex={id:clock.n,time:clock.t,cells:new Map()};
        for(const actor of units()) {
          if(actor.gone||(!actor.alive&&!actor.down&&actor.deadT>3))continue;
          const cell=Math.floor(actor.x/4)+':'+Math.floor(actor.z/4);
          const bucket=bodyIndex.cells.get(cell);
          if(bucket)bucket.push(actor);else bodyIndex.cells.set(cell,[actor]);
        }
      }
      const result=[];
      for(let xCell=Math.floor((x-radius)/4);xCell<=Math.floor((x+radius)/4);xCell++)
        for(let zCell=Math.floor((z-radius)/4);zCell<=Math.floor((z+radius)/4);zCell++) {
          const bucket=bodyIndex.cells.get(xCell+':'+zCell);
          if(bucket) for(const unit of bucket)result.push(unit);
        }
      return result;
    }
    function visibleTarget(unit,preferred,limit,t) {
      const range=actor=>Math.hypot(actor.x-unit.x,actor.z-unit.z);
      if(preferred?.active()&&range(preferred)<=limit&&canSee(unit,preferred))return preferred;
      const cached=fireTargets.get(unit);
      if(cached&&cached.until>t)return cached.target?.active()?cached.target:null;
      let target=null,best=limit;
      for(const actor of nearby(unit.x,unit.z,limit)) {
        if(actor.team===unit.team||!actor.active())continue;
        const distance=range(actor);
        if(distance<best&&canSee(unit,actor)){target=actor;best=distance;}
      }
      fireTargets.set(unit,{target,until:t+.32+(unit.id%7)*.025});
      return target;
    }
    const originalFeet = Unit.prototype.updFeet;
    const originalMuzzle = Unit.prototype.muzzleWorld;
    const originalShoot = Unit.prototype.startShoot;
    const originalStance = Unit.prototype.setStance;
    const originalSpeed = Unit.prototype.spdEff;
    const originalStagger = Unit.prototype.stagger;
    Unit.prototype.stagger = function (...args) {
      if(unitKey(this)==='cw_droideka'&&this.cwDrive?.mode==='roll')return;
      return originalStagger.apply(this,args);
    };
    Unit.prototype.muzzleWorld = function (out) {
      const result = originalMuzzle.call(this, out);
      const key=unitKey(this);
      if ((!rigidDroid(this) && key!=='cw_droid_sniper' && key!=='cw_droideka') || !this.alive || this.down) return result;
      const origin=key==='cw_droideka'?droidekaMuzzle(this,this.cwGun||0):marchingMuzzle(this);
      result[0] = origin[0];
      result[1] = origin[1];
      result[2] = origin[2];
      return result;
    };
    Unit.prototype.startShoot = function (...args) {
      if (unitKey(this) === 'cw_droideka' && !droidekaReady(this)) return;
      return originalShoot.apply(this, args);
    };
    Unit.prototype.setStance = function (stance) {
      return originalStance.call(this, rigidDroid(this) || unitKey(this) === 'cw_droideka' ? 'stand' : stance);
    };
    Unit.prototype.spdEff = function () {
      const value = originalSpeed.call(this);
      if (unitKey(this) === 'cw_droideka' && this.cwDrive?.mode === 'roll') return value * 1.85;
      return value;
    };

    let armyStamp = -1;
    const platoons = new Map();
    function formation(unit, units, clock) {
      if (armyStamp !== clock.n) { armyStamp = clock.n; platoons.clear(); }
      const key=unit.team+':'+unitKey(unit);
      let team=platoons.get(key);
      if(!team){
        const roster=units().filter(member=>member.team===unit.team&&unitKey(member)===unitKey(unit)&&member.active());
        const forward=Math.cos(unit.face)>=0?1:-1;
        roster.sort((a,b)=>a.z-b.z||b.x*forward-a.x*forward||a.id-b.id);
        team={slots:new WeakMap(),forward};
        platoons.set(key,team);
        const heavy=unitKey(unit)==='cw_super_droid';
        const columns=heavy?5:7,size=columns*2;
        for(let k=0;k<roster.length;k+=size){
          const members=roster.slice(k,k+size);
          const z=members.reduce((sum,member)=>sum+member.z,0)/members.length;
          const squad={members,at:-Infinity,lane:z,forward};
          members.sort((a,b)=>b.x*forward-a.x*forward||a.z-b.z||a.id-b.id);
          for(let i=0;i<members.length;i+=columns){
            const row=members.slice(i,i+columns).sort((a,b)=>a.z-b.z);
            row.forEach((member,file)=>team.slots.set(member,{
              squad,rank:Math.floor(i/columns),lateral:(file-(row.length-1)*.5)*(heavy?2.45:2.05),
            }));
          }
          squad.depth=members.length>columns?2.3:0;
        }
      }
      const slot = team.slots.get(unit);
      if (!slot) return null;
      const squad = slot.squad;
      if (clock.t >= squad.at) {
        const active = squad.members.filter(member=>member.active());
        if (!active.length) return null;
        squad.x = active.reduce((sum,member)=>sum+member.x,0)/active.length;
        squad.z = active.reduce((sum,member)=>sum+member.z,0)/active.length;
        const leader = active.reduce((best, member) =>
          (best.x-squad.x)**2+(best.z-squad.z)**2 < (member.x-squad.x)**2+(member.z-squad.z)**2 ? best : member);
        const nearest=leader.nearestEnemy();
        squad.target=nearest?.active()?nearest:null;
        if(!squad.target){
          let best=Infinity;
          for(const opponent of units()){
            if(opponent.team===unit.team||!opponent.active())continue;
            const score=(opponent.x-squad.x)**2+(opponent.z-squad.z)**2;
            if(score<best){best=score;squad.target=opponent;}
          }
        }
        const requested=squad.target?Math.atan2(squad.target.z-squad.z,squad.target.x-squad.x):leader.face;
        if(squad.heading==null)squad.heading=requested;
        else squad.heading+=Math.atan2(Math.sin(requested-squad.heading),Math.cos(requested-squad.heading))*.22;
        squad.at=clock.t+.18;
      }
      return slot;
    }

    function attackAt(unit, foe, face) {
      setTarget(unit, foe);
      unit.aiming = true;
      if(unit.mag<=0&&unit.reload<=0&&unit.rng.mag){
        unit.reload=unit.rng.reload;
        unit.mag=unit.rng.mag;
      }
      if(unit.reload<=0&&unit.cool<=0&&unit.mag>0&&unit.state==='idle'&&Math.cos(unit.face-face)>=.86){
        const previous=unit.supTgt;
        const key=unitKey(unit);
        const range=Math.hypot(foe.x-unit.x,foe.z-unit.z);
        unit.cwAdvance=(key==='cw_battle_droid'||key==='cw_super_droid')&&range>16&&
          !unit.cmdG?.ord&&((unit.id+Math.floor(battle().t*.5))%3!==0)
          ?{target:foe,until:battle().t+.65,speed:key==='cw_super_droid'?.92:1.22}:null;
        unit.supTgt=foe;
        try{unit.startShoot();}finally{unit.supTgt=previous;}
      }
      return unit.ret(0,0,face);
    }

    const alternateLane=new WeakMap();
    function march(unit, clock, units) {
      standDroid(unit);
      const slot=formation(unit,units,clock);
      const target=slot?.squad.target||unit.nearestEnemy();
      const heavy=unitKey(unit)==='cw_super_droid';
      const victim=unit.canShoot()?visibleTarget(unit,target,heavy?102:61,clock.t):null;
      if(!target?.active()&&!victim)return originalAi.call(unit,1/60);
      const objective=target?.active()?target:victim;
      const squad=slot?.squad;
      const dx=objective.x-unit.x,dz=objective.z-unit.z;
      const distance=Math.hypot(dx,dz), face=Math.atan2(dz,dx);
      const front=squad?.heading??face,fx=Math.cos(front),fz=Math.sin(front);
      if(victim) {
        const angle=Math.atan2(victim.z-unit.z,victim.x-unit.x);
        const ax=Math.cos(angle),az=Math.sin(angle);
        let blocked=false;
        for(const ally of nearby(unit.x,unit.z,6,unit.team)){
          if(ally===unit||ally.team!==unit.team||!ally.active())continue;
          const ux=ally.x-unit.x,uz=ally.z-unit.z;
          const ahead=ux*ax+uz*az;
          if(ahead>.45&&ahead<Math.min(distance,5.8)&&Math.abs(ux*az-uz*ax)<.55+(ally.rad||.4)*.26){blocked=true;break;}
        }
        let lane=alternateLane.get(unit);
        if(!blocked||distance<7)return attackAt(unit,victim,angle);
        if(!lane||clock.t>=lane.until) {
          const side=(unit.id+(lane?.tries||0))%2===0?1:-1;
          lane={x:unit.x-az*2.35*side,z:unit.z+ax*2.35*side,until:clock.t+.75,tries:(lane?.tries||0)+1};
          alternateLane.set(unit,lane);
        }
        unit.aiming=false;
        return unit.seek(lane.x,lane.z,heavy?1.6:2.12,angle);
      }

      const depth=slot?squad.depth*.5-slot.rank*2.3:0;
      const advance=Math.min(distance,4.4);
      const desiredZ=squad?squad.z+Math.max(-2.2,Math.min(2.2,(squad.lane-squad.z)*.18)):unit.z;
      const x=(squad?.x??unit.x)+fx*(depth+advance)-fz*(slot?.lateral||0);
      const z=desiredZ+fz*(depth+advance)+fx*(slot?.lateral||0);
      const error=Math.hypot(x-unit.x,z-unit.z);
      setTarget(unit,objective);
      unit.aiming=false;
      if(error<.35)return unit.ret(0,0,face);
      const speed=(heavy?1.9:2.25)*Math.min(1,error/.9);
      return unit.seek(x,z,speed,front);
    }

    function drive(unit, clock, player) {
      const state=driveState(unit,clock);
      const target=player ? null : unit.nearestEnemy();
      const dx=target ? target.x-unit.x : 0, dz=target ? target.z-unit.z : 0;
      const distance=target ? Math.hypot(dx,dz) : Infinity;
      const face=target ? Math.atan2(dz,dx) : unit.face;
      const sight=target?.active() && distance<42 && canSee(unit,target);
      const run=player ? Math.hypot(unit.vx3||0,unit.vz3||0)>.75 && !unit.aiming : !!target && !sight;
      if (state.mode==='ready' && run && unit.state!=='act') transition(state,'fold',clock.t);
      else if (state.mode==='fold' && clock.t-state.at>=.38) transition(state,run?'roll':'deploy',clock.t);
      else if (state.mode==='roll' && !run && clock.t-state.at>=.42) transition(state,'deploy',clock.t);
      else if (state.mode==='deploy' && clock.t-state.at>=.72) transition(state,'ready',clock.t);

      if (state.mode==='roll' && clock.t>=state.ramAt) {
        state.ramAt=clock.t+.16;
        const speed=Math.hypot(unit.vx3||0,unit.vz3||0);
        if(speed>3.1) {
          const contacts=targetsNear(unit.x,unit.z,3,clock);
          for(const enemy of contacts) {
            if(enemy===unit||enemy.team===unit.team||enemy.gone)continue;
            const dx=unit.vx3/speed,dz=unit.vz3/speed;
            const x=enemy.x-unit.x,z=enemy.z-unit.z;
            const ahead=x*dx+z*dz,side=Math.abs(x*dz-z*dx);
            if(ahead<-.46||ahead>1.1+speed*.16||side>1.06+(enemy.rad||.4)*.35||
               (state.rammed.get(enemy)||0)>clock.t)continue;
            state.rammed.set(enemy,clock.t+.75);
            const push=3+speed*.4;
            if(enemy.active()&&!enemy.T.vehicle){enemy.takeHit(unit,'chest',Math.min(27,8+speed*2.7),dx,dz,0,false);if(enemy.active())knock(enemy,dx,dz);}
            enemy.kbx=(enemy.kbx||0)+dx*push;
            enemy.kbz=(enemy.kbz||0)+dz*push;
          }
        }
      }
      if(player) return;
      if(state.mode==='roll' && target) {
        unit.aiming=false;
        return unit.seek(target.x,target.z,clock.t<(state.slowUntil||0)?5.8:6.5,face);
      }
      if(state.mode==='ready' && sight && unit.canShoot()) return attackAt(unit,target,face);
      unit.aiming=false;
      return unit.ret(0,0,face);
    }
    const plans = new WeakMap();
    let grenadeZones = new Map(), zoneBattle = -1;
    const findCover = Unit.prototype.findCover;
    Unit.prototype.findCover = function (...args) {
      if ((this.T.pkey || this.T.key) === 'cw_battle_droid' && !controlled(this)) return;
      return findCover.apply(this, args);
    };

    function scan(unit, target, profile, now) {
      let side = (unit.id & 1) === 0 ? 1 : -1;
      const dx = target.x - unit.x, dz = target.z - unit.z;
      const distance = Math.hypot(dx, dz) || 1;
      let left = 0, right = 0, rowDepth = 0, rowWeight = 0;
      for (const ally of nearby(unit.x, unit.z, profile.spacing, unit.team)) {
        if (ally === unit || ally.team !== unit.team || !ally.active()) continue;
        const along = (ally.x - unit.x) * -dz + (ally.z - unit.z) * dx;
        const weight = 1 - Math.min(1, Math.hypot(ally.x - unit.x, ally.z - unit.z) / profile.spacing);
        if (along < 0) left += weight;
        else right += weight;
        if ((ally.T.pkey || ally.T.key) === 'cw_battle_droid') {
          const depth = ((ally.x - unit.x) * dx + (ally.z - unit.z) * dz) / distance;
          rowDepth += depth * weight;
          rowWeight += weight;
        }
      }
      if (Math.abs(left - right) > .3) side = left < right ? -1 : 1;
      const state = { target, side, depth: rowWeight ? rowDepth / rowWeight : 0, next: now + .32 + (unit.id % 7) * .022 };
      plans.set(unit, state);
      return state;
    }

    function throwAtCluster(unit, victim, now, id) {
      const dx = victim.x - unit.x, dz = victim.z - unit.z;
      const range = Math.hypot(dx, dz);
      if (range < 12 || range > 39 || !canSee(unit, victim) || !grenadeSafe(unit, victim)) return false;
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
      if (opponents < (victim.inCov?2:3)) return false;
      grenadeZones.set(zone(col, row), now + 4);
      unit.throwNade(victim, false);
      return true;
    }

    Unit.prototype.ai = function (dt) {
      const current = battle();
      const key = this.T.pkey || this.T.key;
      const profile = formations[key];
      if(current.phase==='fight'&&force.hold(this))return this.ret(0,0,this.face);
      if(current.phase==='fight'&&heroProfiles[key]&&this.active()&&!controlled(this)&&force.use(this))return this.ret(0,0,this.face);
      if (current.phase==='fight' && this.active() && !this.cmdG?.ord && !controlled(this)) {
        if (rigidDroid(this)) return march(this,current,units);
        if (key==='cw_droideka') return drive(this,current,false);
      }
      if (!profile || current.phase !== 'fight' || this.cmdG?.ord || controlled(this) || this.down || this.gone) {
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
      if (key === 'cw_battle_droid') {
        const pace = Math.max(.60, Math.min(1.12, .88 + plan.depth * .10));
        const spacing = (Math.abs(plan.depth) > 2.5 ? .045 : .095) * plan.side;
        this.kneel = false;
        return this.ret((movement[0] - speed * spacing * dz / range) * pace,
                        (movement[1] + speed * spacing * dx / range) * pace, movement[2]);
      }
      const x = movement[0] - speed * lateral * dz / range;
      const z = movement[1] + speed * lateral * dx / range;
      const scale = speed / Math.hypot(x, z) * (this.reload > 0 ? profile.reload : 1);
      return this.ret(x * scale, z * scale, movement[2]);
    };

    Unit.prototype.updFeet = function (dt) {
      const key = unitKey(this), clock=battle();
      if (this.alive && !this.down && (rigidDroid(this)||key==='cw_droideka')) {
        standDroid(this);
      }
      if (key==='cw_droideka' && this.alive && !this.down) {
        if (this===player() && clock.phase==='fight') drive(this,clock,true);
        const state=driveState(this,clock);
        const speed=Math.hypot(this.vx3||0,this.vz3||0);
        const previous=this.cwRoll||0;
        this.cwRoll=state.mode==='roll'?1:state.mode==='fold'
          ? Math.min(1,(clock.t-state.at)/.38):state.mode==='deploy'
          ? Math.max(0,1-(clock.t-state.at)/.72):0;
        if(this.cwRoll>.7) this.cwWheel=((this.cwWheel||0)+dt*speed*1.12)%1;
        if(this.cwRoll!==previous||state.mode==='roll')this.dirty=true;
      }
      if ((rigidDroid(this)||(key==='cw_droid_sniper'&&this.stance==='stand'))&&this.alive&&!this.down&&this.state!=='fall') {
        rigidStep(this,dt,key==='cw_super_droid'?19:21,key==='cw_super_droid'?2.7:3.8);
        return;
      }
      return originalFeet.call(this,dt);
    };
    return force.step;
  }


  function makeForce(battle,units,player,visible,effects,terrain,knock) {
    const held=new Map();
    const cool=new WeakMap(), nextThink=new WeakMap();
    let battleId=-1;
    const styles={
      cw_jedi:{kind:'push',r:9,delay:8,color:'#76cfff'},
      cw_jedi_acrobat:{kind:'push',r:7.5,delay:10,color:'#a2db76'},
      cw_sith:{kind:'lift',r:17,delay:11,color:'#c488ff'},
      cw_sith_arcanist:{kind:'lightning',r:14,delay:9.5,color:'#8caaff'},
    };
    function reset(now) {
      if(battleId===now.n)return;
      held.clear();battleId=now.n;
    }
    function delta(u,f) {
      const x=f.x-u.x,z=f.z-u.z,l=Math.hypot(x,z)||1;
      return {x:x/l,z:z/l,l};
    }
    function use(unit,manual=false) {
      const now=battle();reset(now);
      const style=styles[unitKey(unit)];
      if(!style||now.phase!=='fight'||!unit.active()||unit.state==='act'||unit.sev.oa||
         (cool.get(unit)||0)>now.t)return false;
      if(!manual){
        if((nextThink.get(unit)||0)>now.t)return false;
        nextThink.set(unit,now.t+.34+(unit.id%11)*.027);
      }
      const targets=[];
      for(const foe of units()) {
        if(foe.team===unit.team||!foe.active()||held.has(foe)||foe.T.vehicle||foe.T.mount||foe.fly)continue;
        const d=delta(unit,foe);
        if(d.l>style.r||d.x*Math.cos(unit.face)+d.z*Math.sin(unit.face)<(manual?.26:-.15)||!visible(unit,foe))continue;
        targets.push([foe,d]);
      }
      targets.sort((a,b)=>a[1].l-b[1].l||a[0].id-b[0].id);
      if(!targets.length)return false;
      if(!manual)unit.face=Math.atan2(targets[0][1].z,targets[0][1].x);
      cool.set(unit,now.t+style.delay);
      unit.cwCast={at:now.t};
      unit.dirty=true;
      for(const [foe,d] of targets.slice(0,style.kind==='lift'?1:style.kind==='lightning'?3:4)) {
        effects(unit,foe,style.color,style.kind);
        if(style.kind==='lift') {
          foe.leaveCover();
          foe.aiming=false;
          held.set(foe,{unit,until:now.t+1.0,from:now.t});
        } else {
          if(style.kind==='lightning')foe.takeHit(unit,'chest',15,d.x,d.z,0,false);
          if(foe.active())knock(foe,d.x,d.z);
          if(style.kind==='push') {
            foe.kbx=(foe.kbx||0)+2.5*d.x;
            foe.kbz=(foe.kbz||0)+2.5*d.z;
          }
        }
      }
      return true;
    }
    function step() {
      const now=battle();reset(now);
      for(const [foe,state] of held){
        if(!foe.active()||!state.unit.active()||now.phase!=='fight'||now.t>=state.until){
          foe.y=foe.ry=terrain(foe.x,foe.z);
          held.delete(foe);
          if(foe.active()&&state.unit.active()&&now.phase==='fight'){
            const d=delta(state.unit,foe);
            foe.takeHit(state.unit,'chest',18,d.x,d.z,0,false);
            if(foe.active())knock(foe,d.x,d.z);
            foe.kbx=(foe.kbx||0)+5.5*d.x;
            foe.kbz=(foe.kbz||0)+5.5*d.z;
          }
          continue;
        }
        const lift=Math.min(1,(now.t-state.from)/.3)*1.28;
        foe.y=foe.ry=terrain(foe.x,foe.z)+lift;
        foe.vx3=foe.vz3=0;
        foe.aiming=false;
      }
    }
    addEventListener('keydown',e=>{
      if(e.code!=='KeyQ'||!e.altKey||e.repeat)return;
      const actor=player();
      if(actor&&use(actor,true)){e.preventDefault();e.stopImmediatePropagation();}
    },true);
    return {use,step,hold:unit=>held.has(unit)};
  }

  function unitKey(unit) { return unit.T.pkey||unit.T.key; }
  function rigidDroid(unit) { return ['cw_battle_droid','cw_super_droid'].includes(unitKey(unit)); }
  function standDroid(unit) {
    unit.stance='stand';
    unit.kneel=false;
    unit.kneelB=unit.proneB=unit.crawl=0;
  }
  function setTarget(unit, foe) {
    if(unit.target!==foe && unit.target?.attn>0)unit.target.attn--;
    if(unit.target!==foe)foe.attn=(foe.attn||0)+1;
    unit.target=foe;
    unit.engaged=true;
  }
  function driveState(unit,clock) {
    if(unit.cwDrive?.battle!==clock.n)unit.cwDrive={battle:clock.n,mode:'ready',at:clock.t,ramAt:0,rammed:new WeakMap()};
    return unit.cwDrive;
  }
  function transition(state, mode, time) { state.mode=mode;state.at=time; }
  function droidekaReady(unit) { return !unit.cwDrive || unit.cwDrive.mode==='ready'; }
  function droidekaMuzzle(unit, index) {
    const j=unit.j, base=chassisGround??Math.max(j.fF[1],j.fN[1]);
    return unit.L2W((chassisCenter??j.hip[0])+unit.dir*(index<2?12:13),base-18+[-4,-2,2,4][index]);
  }
  function beginSalvo(unit) {
    if(unitKey(unit)!=='cw_droideka')return null;
    const shot=unit.cwSalvo=(unit.cwSalvo||0)+1;
    const gun=((shot+unit.id)&1)*2+(Math.floor((shot-1)/2)&1);
    unit.cwGun=gun;
    const first=droidekaMuzzle(unit,gun);
    return shot%12===0?[first,droidekaMuzzle(unit,gun^2)]:[first];
  }

  function fireMovement(unit,t) {
    const order=unit.cwAdvance;
    if(!order||t>order.until||unit.cmdG?.ord||!order.target.active()||unit.state!=='act'||!unit.act?.A.missile)return null;
    const dx=order.target.x-unit.x,dz=order.target.z-unit.z;
    const distance=Math.hypot(dx,dz);
    if(distance<13)return null;
    return unit.seek(unit.x+dx/distance*3,unit.z+dz/distance*3,order.speed,Math.atan2(dz,dx));
  }

  function rigidStep(unit, dt, stride, lift) {
    const speed = Math.hypot(unit.vx3||0,unit.vz3||0)*13;
    const phase = ((unit.cwStride || 0) + Math.abs(speed) * dt / stride) % 1;
    unit.cwStride = phase;
    const center = (unit.j?.hip?.[0] || 0);
    if (!center) return;
    if(speed<1.5){
      for(let i=0;i<2;i++){unit.feet[i].x+=(center+(i?4:-4)-unit.feet[i].x)*Math.min(1,dt*18);unit.feet[i].lift=0;unit.feet[i].step=false;}
      return;
    }
    for (let i = 0; i < 2; i++) {
      const t = (phase + i * .5) % 1;
      const swing = t < .34;
      const displacement = swing ? t / .34 - .5 : .5 - (t - .34) / .66;
      unit.feet[i].x = center + unit.dir * stride * displacement;
      unit.feet[i].lift = swing ? Math.sin(Math.PI * t / .34) * lift : 0;
      unit.feet[i].step = false;
    }
  }

  function guardVisible(unit, t) {
    return !!unit.cwGuard && t >= unit.cwGuard.at && t - unit.cwGuard.at < .37 &&
      !!bladeColors[unit.weapon] && !unit.sev.wa;
  }

  function poseDroidAndGuard(unit, t) {
    const key = unit.T.pkey || unit.T.key, j = unit.j, dir = unit.dir;
    if (!unit.alive || unit.down) return;
    if ((key === 'cw_battle_droid' || key === 'cw_droid_sniper') && j.gR &&
        unit.reload <= 0 && unit.stance === 'stand') {
      const wantedY = j.hip[1] - (unit.aiming ? 6 : 2);
      const shift = Math.max(0, Math.min(11, wantedY - j.gR[1]));
      j.gR[1] += shift;
      for (const hand of ['hA', 'hB']) j[hand][1] += shift;
      for (const elbow of ['eA', 'eB']) j[elbow][1] += shift * .55;
    }
    if (key==='cw_droideka') {
      const visible=droidekaReady(unit)&&shieldAmount(unit,t)>1;
      if(unit.cwShieldVisible!==visible){unit.cwShieldVisible=visible;unit.dirty=true;}
    }
    if (unit.cwPaintUntil != null) {
      unit.dirty = true;
      if (t >= unit.cwPaintUntil) unit.cwPaintUntil = null;
    }
    const runner=heroProfiles[key]&&unit.state!=='act'&&Math.hypot(unit.vx3||0,unit.vz3||0)>1.1;
    if(runner&&!guardVisible(unit,t)){
      const leg=Math.sin(t*17+unit.id*1.71);
      j.sA[0]+=dir;j.sB[0]+=dir;
      j.eA[0]+=dir*(2+leg*.7);j.eA[1]+=1.7;
      j.hA[0]+=dir*(4+leg*1.2);j.hA[1]+=1.3;
      j.eB[0]-=dir*(2+leg*1.7);
      j.hB[0]-=dir*(3+leg*3);
      j.hB[1]+=leg*1.9-1.6;
      j.wang=-.67+leg*.15;
      unit.dirty=true;
    }
    if(hasSaber(unit)&&unit.state!=='act'&&!runner&&!guardVisible(unit,t)){
      j.wang=Math.max(-1.32,Math.min(-.46,j.wang));
      j.wv[0]=Math.cos(j.wang)*dir;
      j.wv[1]=Math.sin(j.wang);
    }
    const cast=unit.cwCast;
    if(cast&&t-cast.at<.42&&!unit.sev.oa) {
      const sway=Math.sin(Math.PI*Math.min(1,(t-cast.at)/.42));
      j.hB[0]+=dir*9*sway;j.hB[1]-=5*sway;
      j.eB[0]+=dir*4*sway;j.eB[1]-=3*sway;
      unit.dirty=true;
    }
    const evade=unit.cwEvade;
    if(evade&&t-evade.at<.34) {
      const rise=Math.sin(Math.PI*(t-evade.at)/.34)*7;
      for(const point of ['hip','chest','head','sA','sB','eA','eB','hA','hB','kF','kN','fF','fN'])j[point][1]-=rise;
      unit.dirty=true;
    }
    if (!guardVisible(unit, t)) return;
    const guard = unit.cwGuard;
    const elapsed = t - guard.at;
    if (elapsed < 0 || elapsed > .37) return;
    const attack = Math.min(1, elapsed / .055);
    const falloff = Math.min(1, (.37 - elapsed) / .18);
    const weight = (.7 + .3 * attack) * falloff;
    const arcs=[[-1.9,.55],[.95,-1.62],[-2.65,-.35]];
    const [opening,ending]=arcs[guard.variant||0];
    const sweep=guard.side>0?opening+(ending-opening)*attack:-1.45-opening-(ending-opening)*attack;
    const x = j.sA[0] + dir * (5 + attack * 6);
    const y = j.sA[1] - 8 + (1.15-guard.height)*10 + guard.side * 3 * (1 - 2 * attack)+(guard.variant===1?6:guard.variant===2?-4:0);
    j.hA[0] += (x - j.hA[0]) * weight;
    j.hA[1] += (y - j.hA[1]) * weight;
    j.eA[0] += ((x + j.sA[0]) * .5 - j.eA[0]) * weight;
    j.eA[1] += ((y + j.sA[1]) * .5 + 2 - j.eA[1]) * weight;
    j.wang += (sweep - j.wang) * weight;
    j.wv[0] = Math.cos(j.wang) * dir;
    j.wv[1] = Math.sin(j.wang);
    unit.dirty = true;
  }

  function drawGuardTrail(layer, unit, facing, color, line, t) {
    if (!guardVisible(unit, t)) return;
    const age = t - unit.cwGuard.at;
    if (age > .23) return;
    const j = unit.j, x = j.hA[0], y = j.hA[1];
    const current = j.wang, direction = unit.cwGuard.side;
    const dim = unit.weapon === 'cw_jedi_blade' ? '#50b8e3' : '#ea5366';
    for (let i = 1; i <= 3; i++) {
      const angle = current - direction * (.13 + i * .20);
      line(layer, x + Math.cos(angle) * facing * 8, y + Math.sin(angle) * 8,
        x + Math.cos(angle) * facing * (17 - i), y + Math.sin(angle) * (17 - i),
        1, color(dim), false);
    }
  }

  function markImpact(unit, shot, t) {
    const height = Math.max(.6, unit.bodyH() * unit.sc);
    const offset = (shot.z - unit.z) * Math.cos(unit.face) - (shot.x - unit.x) * Math.sin(unit.face);
    const x = Math.max(-4, Math.min(4, Math.round(offset * 11)));
    const fromFeet = Math.max(.18, Math.min(.95, (shot.y - unit.y) / height));
    const hot = unit.cwHot || (unit.cwHot = []);
    if (hot.length === 4) hot.shift();
    hot.push({ x, fromFeet, t });
    unit.cwPaintUntil = t + .86;
    unit.dirty = true;
  }

  function drawDamage(layer, unit, facing, color, rectangle, t) {
    const hot = unit.cwHot;
    if (!hot?.length) return;
    for (const mark of hot) {
      const age = t - mark.t;
      const j = unit.j;
      const x = Math.round(j.chest[0] + mark.x * facing);
      const y = Math.round(j.hip[1] + (j.head[1] - j.hip[1]) * (mark.fromFeet - .29) * 1.5);
      if (age < .24) {
        rectangle(layer, x - 1, y - 1, 3, 3, color('#ff8725'), false);
        rectangle(layer, x, y, 1, 1, color('#fff4ab'), false);
      } else if (age < .85) {
        rectangle(layer, x - 1, y, 3, 2, color(age < .5 ? '#d95025' : '#873930'), false);
      } else {
        rectangle(layer, x, y, 2, 1, color('#372726'), false);
      }
    }
  }

  function marchingMuzzle(unit) {
    const pose=marchPose(unit);
    return unit.L2W(pose.x+unit.dir*(pose.heavy?pose.wrist+1:pose.sniper?19:16),pose.floor+(pose.heavy?pose.forearmY:-20));
  }

  function marchPose(unit) {
    const j=unit.j;
    const heavy=unitKey(unit)==='cw_super_droid';
    const firing=!!unit.aiming||unit.state==='act';
    const floor=chassisGround??Math.max(j.fF[1],j.fN[1]);
    const lift=Math.max(unit.state==='act'?1:0,unit.aiming?.48:0,Math.min(1,unit.aimB||0));
    return { x:chassisCenter??j.hip[0], floor, heavy, firing, sniper:unitKey(unit)==='cw_droid_sniper', forearmY:-23-8*lift,
      elbow:5+3*lift, wrist:7+7*lift };
  }

  const b1PanelRows=[
    '..lll..','..lml..','..mmm..','..mdl..','..mlm..','..mdl..','..lml..',
    '..mmm..','.lmdml.','.mmdmm.','..ddd..',
  ];
  const b2PanelRows=[
    '.....llll.....','...llmmmmll...','..lmmlllmmml..',
    '.lmmddddddmml.','lmmdddvvddmmml','lmlmmddmdmmmlm','mlmmdmdmdmmlmm',
    'lmmmddmdmdmmll','.mllmmdmmlmml.','.dmmllmllmmd..','..ddmmmmddd...',
    '...lmmmmml....','...mmdddmm....','....ddddd.....',
  ];
  function stampArmor(pixel,rows,x,y,palette){
    for(let i=0;i<rows.length;i++){
      const row=rows[i];
      for(let j=0;j<row.length;){
        const key=row[j];let end=j+1;
        while(end<row.length&&row[end]===key)end++;
        if(palette[key])pixel(x+j,y+i,end-j,1,palette[key]);
        j=end;
      }
    }
  }

  function drawMarcher(layer, unit, color, line, box, t) {
    if(!rigidDroid(unit)&&!(unitKey(unit)==='cw_droid_sniper'&&unit.stance==='stand'))return false;
    if(!unit.alive||unit.down||unit.state==='fall'){drawWreck(layer,unit,color,line,box,t,false);return true;}
    const p=marchPose(unit),dir=unit.dir;
    const root=Math.round(p.x), floor=Math.round(p.floor);
    const paint=(x1,y1,x2,y2,w,c)=>line(layer,root+x1*dir,floor+y1,root+x2*dir,floor+y2,w,color(c),false);
    const pixel=(x,y,w,h,c)=>box(layer,root+(dir>0?x:-x-w+1),floor+y,w,h,color(c),false);
    const sniper=unitKey(unit)==='cw_droid_sniper';
    const dark=p.heavy?'#22252d':'#5c4d39';
    const plate=p.heavy?'#434954':sniper?'#968869':'#ac926b';
    const light=p.heavy?'#6c737a':sniper?'#c8b487':'#d9c29a';
    const edge=p.heavy?'#82878a':'#c3a97a';
    const neutral=p.heavy?'#262429':'#675139';
    const stride=p.heavy?5.8:5.3;
    const moving=Math.hypot(unit.vx3||0,unit.vz3||0)>.18;
    const phase=unit.cwStride||0;
    for(let i=0;i<2;i++){
      const n=(phase+i*.5)%1, swing=moving&&n<.32;
      const step=moving ? (swing?n/.32-.5:.5-(n-.32)/.68)*stride*2.15 : (i?3:-3);
      const lift=swing?Math.sin(n/.32*Math.PI)*(p.heavy?2:3):0;
      const foot=step+(i?1.5:-1.5), hip=i?2.3:-2.3;
      const knee=(foot+hip)*.48+((swing?1.4:.6)*(i?1:-1));
      paint(hip,-18,knee,-9-lift*.45,p.heavy?4:3,i?plate:neutral);
      paint(knee,-9-lift*.45,foot,-1-lift,p.heavy?3:2,i?plate:dark);
      paint(foot-1.4,-lift,foot+(p.heavy?2:2.6),-lift,2,i?edge:plate);
      pixel(knee-1,-10-lift*.45,2,2,dark);
      if(p.heavy)paint(knee+.6,-8-lift*.4,foot+.6,-3-lift,1,edge);
    }

    if(p.heavy){
      paint(-5,-28,-8,p.firing?-22:-23,6,neutral);
      paint(-8,-23,-5,-16,5,dark);
            stampArmor(pixel,b2PanelRows,-7,-36,{d:dark,m:plate,l:light,v:'#b7423d'});
      pixel(-6,-31,2,1,'#8e9295');
      pixel(-2,-33,1,1,'#a4a8a4');pixel(-3,-25,2,1,'#55595e');
      pixel(4,-27,1,1,'#9b9b9d');
      pixel(-3,-24,1,1,'#959691');
      const recoil=Math.min(1.7,(unit.rec||0)*1.3);
      paint(4,-29,p.elbow,p.forearmY+1,5,plate);
      pixel(p.elbow-1,p.forearmY,2,3,dark);
      paint(p.elbow,p.forearmY+1,p.wrist-recoil,p.forearmY,4,plate);
      paint(p.elbow+1,p.forearmY-1,p.wrist-recoil,p.forearmY-1,1,edge);
      pixel(p.wrist-recoil,p.forearmY-1,2,2,'#15141a');
      if(p.firing&&(unit.flash||unit.rec>.8))pixel(16,p.forearmY-1,2,2,'#ff553f');
    }else{
      paint(-4,-31,-6,-23,3,neutral);
      paint(-6,-23,1,-19,2,plate);
            stampArmor(pixel,b1PanelRows,-4,-30,{d:dark,m:plate,l:light});
      pixel(-5,-28,1,4,dark);
      pixel(-1,-22,2,1,edge);pixel(-2,-26,1,1,neutral);
      pixel(-4,-31,2,5,neutral);pixel(-3,-30,1,3,edge);
      paint(-1,-28,1,-24,2,light);
      paint(-2,-20,2,-20,4,neutral);
      paint(-2,-29,-1,-35,2,dark);
      pixel(-3,-42,5,2,light);
      pixel(-4,-40,7,3,plate);
      pixel(-3,-39,3,2,light);
      pixel(1,-39,4,3,plate);
      pixel(3,-37,4,2,light);
      pixel(2,-36,2,1,dark);
      pixel(4,-35,4,2,plate);
      pixel(7,-34,2,1,edge);
      pixel(6,-35,1,1,'#64372a');
      paint(2,-29,5,-22,2,plate);
            const fore=p.firing?10:8, muzzle=(p.firing?15:13)+(sniper?3:0), gunY=p.firing?-20:-18;
      paint(5,-22,fore,gunY+1,2,light);
      paint(2,-22,4,gunY+1,2,neutral);
      paint(3,gunY,9,gunY,3,'#33353c');
      paint(8,gunY,muzzle,gunY,2,'#1b2028');
      paint(5,gunY-1,11,gunY-1,1,'#676b70');
      pixel(4,gunY,2,2,neutral);pixel(fore-1,gunY,2,1,edge);
      if(p.firing&&(unit.flash||unit.rec>.8))pixel(muzzle+1,gunY-1,2,2,'#ff553f');
    }
    drawDamage(layer,unit,dir,color,box,t);
    return true;
  }

  function drawWreck(layer,unit,color,line,box,t,heavyShell) {
    const x=chassisCenter??unit.j.hip[0], y=chassisGround??Math.max(unit.j.fF[1],unit.j.fN[1]);
    const dir=unit.dir, heavy=unitKey(unit)==='cw_super_droid';
    const paint=(x1,y1,x2,y2,w,c)=>line(layer,x+x1*dir,y+y1,x+x2*dir,y+y2,w,color(c),false);
    const pixel=(dx,dy,w,h,c)=>box(layer,x+(dir>0?dx:-dx-w+1),y+dy,w,h,color(c),false);
    const metal=heavyShell?'#8f634d':heavy?'#343539':'#a78d65';
    const light=heavyShell?'#b98b60':heavy?'#5c5b61':'#c6af82';
    const dark=heavyShell?'#503c36':heavy?'#242329':'#574838';
    paint(-15,-1,-5,-5,3,dark);
    paint(-11,-1,3,-2,2,metal);
    paint(-6,-5,heavyShell?9:6,-4,heavyShell?8:heavy?6:4,metal);
    paint(-5,-7,4,-7,2,light);
    paint(6,-4,13,-1,3,dark);
    paint(3,-3,14,-4,2,metal);
    pixel(7,-5,4,3,light);
    pixel(10,-6,2,1,'#aa4b37');
    if(heavyShell){
      paint(-9,-7,-5,-10,3,metal);
      paint(-5,-10,4,-11,3,light);
      paint(4,-11,9,-7,3,metal);
    }
    const age=t-(unit.cwHot?.at(-1)?.t??-Infinity);
    if(age<.75)pixel(2,-6,2,1,age<.3?'#ffc278':'#a04432');
  }

  const shellRows = [
    '.......ddddddd.......','.....ddmmmmmmmdd.....','....dmmhhhhhmmsmd....',
    '...dmmhhssshmsssmmd...','..dmmhsdddhsmdsssmmd..','.dmmsddtddhsdmddssmmd.',
    '.dmshdtdddhsdmddhsmmd.','dmshdtdddmmsmmddhsmmd','dmshddmmdmssmhddhsmmd',
    'dmshddmhdmsshhddhssmd','dmsshdmddmsshhddhsmmd','dmmsdddddmmshhddhsmmd',
    '.dmmsddddmmshdttsmmd.','.dmmhsddmmshddssmmmd.','..dmmhhmmsmhhssmmmd..',
    '...dmmmhhmmsssmmmd...','....ddmmmmmmmmmdd....','......ddddddddd......',
  ];
  const shellColors = { d:'#463332',m:'#84614e',h:'#bc9068',s:'#9c755d',t:'#dcaa67' };
  const shellFrames = Array.from({length:16},(_,frame)=>{
    const angle=frame*Math.PI/8, cs=Math.cos(angle),sn=Math.sin(angle);
    const pixels=[];
    for(let y=-12;y<=12;y++) {
      let start=-12, previous;
      for(let x=-12;x<=13;x++){
        const row=shellRows[Math.round(y*cs-x*sn+8.5)];
        const swatch=x<13 ? shellColors[row?.[Math.round(x*cs+y*sn+10)]] : undefined;
        if(swatch===previous)continue;
        if(previous)pixels.push([start,y,x-start,previous]);
        start=x;previous=swatch;
      }
    }
    return pixels;
  });

  function shieldAmount(unit,t) {
    const state=energy.get(unit);
    if(!state)return shieldProfile.capacity;
    return Math.min(shieldProfile.capacity,state.value+
      Math.max(0,t-Math.max(state.time,state.last+shieldProfile.delay))*shieldProfile.recharge);
  }

  function drawDroideka(layer, unit, color, line, box, t) {
    if(unitKey(unit)!=='cw_droideka')return false;
    if(!unit.alive||unit.down){drawWreck(layer,unit,color,line,box,t,true);return true;}
    const roll = unit.cwRoll || 0, dir = unit.dir, j = unit.j;
    const x = Math.round(chassisCenter??j.hip[0]), base = Math.round(chassisGround??Math.max(j.fF[1], j.fN[1]));
    const deployed = 1 - roll;
    const y = Math.round(base - 10 - 8 * deployed);
    const paint = (x1,y1,x2,y2,w,c) => line(layer,x + x1 * dir,y + y1,x + x2 * dir,y + y2,w,color(c),false);
    const pixel = (dx,dy,w,h,c) => box(layer,x + (dir > 0 ? dx : -dx - w + 1),y + dy,w,h,color(c),false);

    if (roll > .7) {
      const frame=Math.floor((unit.cwWheel||0)*16)%16;
      for(const [sx,sy,width,ink] of shellFrames[frame])pixel(sx,sy,width,1,ink);
      paint(-7,10,5,10,1,'#4d3832');
    } else {
      const stride = (unit.cwWheel || 0) * Math.PI * 2;
      for (const [i, foot] of [-11, -2, 11].entries()) {
        const lift = Math.abs(unit.gsp || 0) > 2 ? Math.max(0, Math.sin(stride + i * 2.1)) * 3 : 0;
        const footY = base - y - lift;
        const footX = foot * (.4 + .6 * deployed);
        paint(-2,5,footX*.7,footY-6,3,i === 1 ? '#554841' : '#87654f');
        paint(footX*.7,footY-6,footX,footY-1,2,'#52483f');
        paint(footX-2,footY,footX+2,footY,2,'#6a5142');
      }
      paint(-8,-9,-9,4,5,'#664a40');
      paint(-6,-11,2,-9,5,'#b58760');
      paint(-8,-8,-7,4,3,'#9b6b52');
      paint(-5,-6,3,4,7,'#785849');
      paint(-3,-4,4,-3,4,'#aa7856');
      paint(-8,-7,-4,-8,1,'#c49b71');paint(-7,-3,-5,2,1,'#b17f5e');
      pixel(-8,-5,1,1,'#dbc195');pixel(-6,1,1,1,'#d0a47c');
      paint(-7,4,0,5,1,'#a78064');
      pixel(-1,-4,4,2,'#292d31');
      pixel(0,-4,2,1,'#e89b55');

      const recoil = Math.min(3, (unit.rec || 0) * 2.5);
      for (const gunY of [-3, 3]) {
        paint(-3,gunY,4,gunY,4,'#665748');
        paint(3-recoil,gunY-1,12-recoil,gunY-1,2,'#25272c');
        paint(3-recoil,gunY+1,13-recoil,gunY+1,2,'#31343b');
        pixel(10-recoil,gunY-1,2,1,'#777076');
      }
    }

    const stored = shieldAmount(unit,t);
    const impact=unit.cwShieldImpact;
    const age=impact?t-impact.at:Infinity;
    const pulse=age>=0&&age<.38 ? 1-age/.38 : 0;
    const breaking=pulse>0&&impact.broken;
    if ((droidekaReady(unit) && stored > 1)||breaking) {
      const cy=1, rim=stored<65?'#3b7697':'#4bb7dc';
      const arc=(a,b,rx,ry,c,w=1)=>paint(Math.cos(a)*rx,cy+Math.sin(a)*ry,Math.cos(b)*rx,cy+Math.sin(b)*ry,w,c);
      const expansion=breaking?age/.38*5:0;
      for(let i=0;i<32;i++){
        if(breaking&&(i+Math.floor(age*24))%3===0)continue;
        const a=i*Math.PI/16,b=(i+1)*Math.PI/16;
        arc(a,b,18+expansion,22+expansion,breaking?'#82ddec':rim);
        if(!breaking&&i>17&&i<28)arc(a,b,17,21,'#78cee7');
      }
      if(!breaking) {
        for(let i=0;i<16;i++){
          const a=i*Math.PI/8;
          pixel(Math.round(Math.cos(a)*12),Math.round(cy+Math.sin(a)*21),1,1,'#396982');
        }
      }
      if(pulse) {
        const sweep=(1-pulse)*1.25+.15;
        for(let i=0;i<8;i++){
          const a=impact.angle-sweep+i*sweep*.25,b=a+sweep*.25;
          arc(a,b,18+expansion,22+expansion,pulse>.48?'#b8f1ff':'#63c4e3',pulse>.66?2:1);
        }
        pixel(Math.round(Math.cos(impact.angle)*19)-1,Math.round(cy+Math.sin(impact.angle)*23)-1,2,2,'#ddfaff');
      }
    }

    drawDamage(layer, unit, dir, color, box, t);
    return true;
  }

  function heavyBolt(projectile) {
    const key=projectile.sh&&unitKey(projectile.sh);
    return key==='cw_droideka'||key==='cw_atrt'||key==='cw_aat';
  }

  return { heavyBolt, registerArmies, registerVisuals, registerVehicleRig, paintWalkerCockpit, paintAat, hasSaber, fireMovement, armoryTab, drawBlade, installCombat, installTactics, poseDroidAndGuard, guardVisible, drawGuardTrail, drawDamage, drawMarcher, drawDroideka, beginSalvo };
})();
