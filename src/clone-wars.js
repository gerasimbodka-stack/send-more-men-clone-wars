const cloneWars = (() => {
  const weapons = [
    ['cw_dc15', 'pulse', { range: [0, 130], dmg: [26, 34], mag: 32, rate: .15, burst: [3, 5], pause: [.55, .9], spread: .014 }],
    ['cw_rotary', 'pulsemg', { range: [0, 145], dmg: [22, 30], mag: 84, rate: .095, burst: [7, 11], pause: [.65, 1], spread: .021 }],
    ['cw_marksman', 'pulselr', { range: [15, 195], dmg: [46, 60], mag: 10, rate: .5, burst: [1, 2], pause: [.95, 1.4], spread: .006 }],
    ['cw_e5_elite', 'pulse', { range: [0, 115], dmg: [28, 40], mag: 40, rate: .12, burst: [3, 5], pause: [.35, .7], spread: .006, sound: 'ecarb' }],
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
    Object.assign(ranged.cw_aat_cannon,{shell:1,blast:{R:4,dmg:95,sever:1.3,fx:.85}});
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
      unit('cw_trooper', 'CLONE RIFLEMAN', .35, 'front', 'disciplined', clone, 'cw_dc15',
        { hp: 100, spd: 1.03 }, { trim: '#2b66bc' }),
      unit('cw_shield', 'CLONE SHIELD TROOPER', .12, 'front', 'disciplined', clone, 'cw_dc15',
        { hp: 150, spd: .88, torso: 1.1 }, { trim: '#c9b23a' }),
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
        { hp: 520, spd: .81, sc: 1.12, rad: .49, torso: 1.15, tw: 1.3 },
        { helm: '#28282c', cloth: ['#2b2c31'], trousers: ['#222327'], trim: '#c24542' }),
      unit('cw_commando_droid', 'B3 COMMANDO DROID', .06, 'front', 'aggressive', b1, 'cw_e5_elite',
        { hp: 650, spd: 1.5, leg: 1.12, tw: .8, lw: .8 }, { helm: '#4a4248', cloth: ['#4a4248'], trim: '#a2602f' }),
      unit('cw_droid_sniper', 'B1 SNIPER DROID', .09, 'skirm', 'sneaky', b1, 'cw_e5s',
        { hp: 64, spd: 1.05, hunch: .1, leg: 1.12, tw: .72, lw: .72 },
        { helm: '#857b68', trim: '#cd8549' }),
      unit('cw_droideka', 'DROIDEKA', .06, 'second', 'disciplined', 'cw_droideka', 'cw_twin',
        { hp: 420, spd: .76, sc: 1.12, rad: .49, leg: .69, torso: 1.05, tw: 1.22 },
        { helm: '#91765d', cloth: ['#795e47'], trousers: ['#664f40'], trim: '#58d8fd' }),
      { ...sith, count: 0 },
      { ...arcanist, count:0 },
      { ...aat,count:0 },
    ], 1);
    armies.cw_phase_one = army('CLONE ARMY PHASE I', 'PHASE I', republic, [
      unit('cw_phase1', 'PHASE I RIFLEMAN', 0.42, 'front', 'disciplined', clone, 'cw_dc15',
        { hp: 105, spd: 1.0 }, { trim: '#d9dbe0' }),
      unit('cw_p1_shield', 'PHASE I SHIELD TROOPER', 0.12, 'front', 'disciplined', clone, 'cw_dc15',
        { hp: 150, spd: .88, torso: 1.1 }, { trim: '#d9dbe0' }),
      unit('cw_p1_support', 'PHASE I HEAVY GUNNER', 0.2, 'second', 'disciplined', clone, 'cw_rotary',
        { hp: 112, spd: .87, torso: 1.09 }, { trim: '#d9dbe0' }),
      unit('cw_p1_scout', 'PHASE I MARKSMAN', 0.09, 'skirm', 'sneaky', clone, 'cw_marksman',
        { hp: 83, spd: 1.12 }, { trim: '#d9dbe0' }),
      { ...unit('cw_p1_grenadier', 'PHASE I GRENADIER', 0.17, 'front', 'disciplined', clone, 'cw_dc15',
        { hp: 100, spd: .99 }, { trim: '#d9dbe0' }), gear: { helm: clone, body: clone, weapon: null, missile: 'cw_dc15', shield: null, nades: 2, pack: 1 } },
    ], 0);
    const scoutPilot={...armies.cw_republic.units.find(u=>u.key==='cw_trooper'),count:0};
    armies.cw_armor=army('SEPARATIST ARMOR DETACHMENT','SEPARATIST ARMOR',separatists,[{...aat}],1);
    armies.cw_recon=army('REPUBLIC RECON DETACHMENT','REPUBLIC RECON',republic,[{...walker},scoutPilot],0);
    armies.cw_jedi_order = army('JEDI ORDER', 'JEDI ORDER', republic, [jedi,{...acrobat,count:0}], 0);
    const bolt=(key,color,dmg)=>{ranged[key]={...ranged.mscout,key,range:[0,150],dmg,mag:40,rate:.14,burst:[3,5],pause:[.6,1],speed:230,plasma:1,tracer:1,bolt:color};};
    bolt('cw_xwing_cannon','#ff4a3a',[30,42]);bolt('cw_tie_cannon','#52ff6a',[24,34]);
    const craft=(key,name,main,hp,spd,count)=>({key,name,count,rank:'heavy',vehicle:'slance',hover:1,vcol:'#9a9ca0',vacc:'#5a5c60',main,
      armour:.55,stand:60,build:{sc:key==='cw_tie'?.68:1.15,rad:2,hp,spd,pow:1},gear:{helm:'bare',body:'fatigues',weapon:null,shield:null},melee:'fists',defence:{}});
    const rover=(key,name,main,hp,spd,sc,rad,armour,count)=>({...aat,glide:0,key,name,main,coax:'cw_aat_coax',count,armour,stand:95,gunY:({cw_atat:2.5,cw_atst:2,cw_atte:2.1}[key]||1.45)*sc,
      build:{sc,rad,hp,spd,pow:1}});
    bolt('cw_atte_cannon','#54a9ff',[55,75]);bolt('cw_atst_cannon','#ff4a3a',[28,40]);bolt('cw_atat_cannon','#ff4a3a',[80,115]);
    Object.assign(ranged.cw_atat_cannon,{burst:[2,2],rate:.22,pause:[2.4,3.2],dmg:[170,240],shell:1,blast:{R:4.5,dmg:130,sever:1.5,fx:1}});
    Object.assign(ranged.cw_atst_cannon,{burst:[2,3],rate:.18,pause:[1.5,2.2],dmg:[36,52]});
    Object.assign(ranged.cw_atte_cannon,{burst:[1,1],pause:[1.8,2.6],dmg:[150,210],shell:1,blast:{R:4,dmg:110,sever:1.4,fx:.9}});
    armies.cw_walkers_rep=army('REPUBLIC WALKER COLUMN','REPUBLIC WALKERS',republic,[rover('cw_atte','AT-TE WALKER','cw_atte_cannon',1400,.6,2,3.2,.72,1)],0);
    armies.cw_walkers_imp=army('IMPERIAL WALKER COLUMN','IMPERIAL WALKERS',separatists,[rover('cw_atst','AT-ST SCOUT','cw_atst_cannon',480,1.3,1.5,1.6,.55,2),
      rover('cw_atat','AT-AT WALKER','cw_atat_cannon',3600,.42,3,4.4,.85,1)],1);
    const capital=(key,name,main,hp)=>({...craft(key,name,main,hp,.5,1),...{},armour:.85,stand:90,build:{sc:key==='cw_isd'?10:6.6,rad:9,hp,spd:.45,pow:1}});
    ranged.cw_turbo_red={...ranged.cw_xwing_cannon,key:'cw_turbo_red',range:[0,200],dmg:[90,130],rate:.28,burst:[2,4],pause:[1.2,1.8]};
    ranged.cw_turbo_green={...ranged.cw_turbo_red,key:'cw_turbo_green',bolt:'#52ff6a'};
    armies.cw_rebels=army('REBEL SQUADRON','REBELS',{...republic,bolt:'#ff4a3a'},[craft('cw_xwing','X-WING FIGHTER','cw_xwing_cannon',520,1.9,18),
      capital('cw_rebel_cruiser','REBEL CRUISER','cw_turbo_red',10500)],0);
    armies.cw_empire=army('IMPERIAL SQUADRON','EMPIRE',{...separatists,bolt:'#52ff6a'},[craft('cw_tie','TIE FIGHTER','cw_tie_cannon',340,2.4,24),
      capital('cw_isd','STAR DESTROYER','cw_turbo_green',14500)],1);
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

    for (const [id, art] of [['cw_b1','b1'],['cw_b2','b2'],['cw_droideka','droideka'],['cw_clone','clone']]) {
      const crop=(layer,x,y,facing,convert,from,to)=>{
        const sprite=droidArt[art], rows=(sprite.upper||sprite.rows).slice(from,to);
        const used=rows.flatMap(r=>[...r].map((c,i)=>c==='.'?null:i).filter(i=>i!==null));
        const mid=Math.round((Math.min(...used)+Math.max(...used))/2);
        blit(rows,sprite.pal,(dx,dy,w,h,c)=>rectangle(layer,x+(facing<0?-dx-w+1:dx),y+dy,w,h,convert(c)),-mid,-rows.length+2);
      };
      const neck=art==='b2'?15:art==='b1'?11:art==='clone'?14:14;
      heads[id]=(layer,x,y,facing,convert)=>crop(layer,x,y,facing,convert,0,neck);
      heads[id].full=true;
      torsos[id]=(layer,x,y,pal,pose,convert,soldier)=>crop(layer,Math.round(x(.5,0)),Math.round(y(0)),soldier.dir,convert,neck,art==='b2'?30:27);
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
    if (id === 'cw_republic' || id === 'cw_phase_one' || id === 'cw_cis') return 'star wars';
    if (id === 'cw_jedi_order' || id === 'cw_sith_order') return 'force heroes';
    if(id==='cw_recon'||id==='cw_armor'||id==='cw_walkers_rep'||id==='cw_walkers_imp')return 'vehicles';
    if(id==='cw_rebels'||id==='cw_empire')return 'space fleet';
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
  const shieldProfile = { capacity: 1700, recharge: 90, delay: 3.2, color: '#53dfff' };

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
    if(shot.at||shot.amat||(shot.pen0||0)>=2)return key==='cw_super_droid'?.6:.83;
    const max=shot.dmax||0;
    if(key==='cw_super_droid') {
      if(!shot.plasma&&max<=34&&front>.52)return 0;
      return front>.44 ? (shot.plasma?.28:.2) : (shot.plasma?.45:.4);
    }
    if(key==='cw_droideka')return front>.35?.54:.72;
    return front>.35?.80:.92;
  }

  function installCombat(Unit, battle, spawn, projectiles, flash) {
    const damage = Unit.prototype.takeHit;
    simClock=()=>battle().t;
    Unit.prototype.takeHit = function (...args) {
      this.cwHurt=battle().t;
      this.dirty=true;
      this.cwMax=Math.max(this.cwMax||0,this.hp);
      const heavy=unitKey(this)==='cw_super_droid';
      if (heavy) { args[2]*=.55; args[5]=0; }
      if (unitKey(this)==='cw_commando_droid') args[2]*=.6;
      if (!heavy && (unitKey(this) !== 'cw_droideka' || this.cwDrive?.mode !== 'roll')) return damage.apply(this,args);
      const kx=this.kbx||0,kz=this.kbz||0;
      const result=damage.apply(this,args);
      if(this.alive&&!this.down) {
        this.kbx=kx+((this.kbx||0)-kx)*.18;
        this.kbz=kz+((this.kbz||0)-kz)*.18;
        if(this.state==='hit'||this.state==='stagger')this.setState('idle');
        if(this.cwDrive)this.cwDrive.slowUntil=battle().t+.16;
      }
      return result;
    };
    for(const name of ['severHead','severArm','severLeg','goDown','stagger']){
      const original=Unit.prototype[name];
      Unit.prototype[name]=function(...args){if(unitKey(this)!=='cw_super_droid'&&!((unitKey(this)==='cw_commando_droid'||isTrooper(this))&&name==='stagger'))return original.apply(this,args);};
    }
    for(const [name,all] of [['severLeg',true],['severArm',false],['severHead',false]]){
      const original=Unit.prototype[name];
      Unit.prototype[name]=function(...args){const key=unitKey(this)||'';if(key.startsWith('cw_')&&(all||rigidDroid(this)||key==='cw_droideka'||key==='cw_droid_sniper'||this.T.vehicle))return;return original.apply(this,args);};
    }
    const originalHit = Unit.prototype.projHit;
    Unit.prototype.projHit = function (shot, vx, vy, vz) {
      const current = battle();
      const key = this.T.pkey || this.T.key;
      const profile = heroProfiles[key];
      const isBlaster = shot.kind === 'ball' && shot.plasma;
      const isDroid = key === 'cw_battle_droid' || key === 'cw_commando_droid' || key === 'cw_droid_sniper' || key === 'cw_super_droid' || key === 'cw_droideka';
      const scorch = () => {
        markImpact(this, shot, current.t);
        flash(shot, '#ff941f', .38);
      };
      const isShield = key === 'cw_droideka' && shot.kind === 'ball';
      if (current.phase==='fight' && this.alive && domeStops(this,shot,current.t,current.n)) { flash(shot,'#9fe8ff',.9); return; }
      if (current.phase==='fight' && this.alive && shot.kind==='ball') {
        // an ace slips out of the line of fire
        if (this.cwAce && Math.random()<.4) return;
        const screen={cw_isd:5200,cw_rebel_cruiser:3950,cw_xwing:110}[key];
        if (screen) {
          if (this.cwScreenN!==current.n) {this.cwScreenN=current.n;this.cwScreen=screen;this.cwScreenAt=current.t;}
          this.cwScreen=Math.min(screen,this.cwScreen+Math.max(0,current.t-this.cwScreenAt)*screen/60);
          this.cwScreenAt=current.t;
          if (this.cwScreen>0) {
            this.cwScreen-=(shot.dmin+shot.dmax)*.5;
            flash(shot,'#8fd8ff',screen>1000?1.4:.6);
            return;
          }
        }
      }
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
      if (key==='cw_commando_droid' && this.active() && shot.kind==='ball' && !this.cwHold && this.cwDo?.kind!=='throw' && Math.random()<.14) {
        this.cwSlash=current.t;this.cwCombo=(this.cwCombo||0)+1;this.dirty=true;flash(shot,'#ff8a7a',1);
        const from=shot.sh;
        if (from?.alive && from.team!==this.team) { const dx=from.x-this.x, dz=from.z-this.z, d=Math.hypot(dx,dz)||.01; from.takeHit(this,'chest',(shot.dmin+shot.dmax)*.4,dx/d,dz/d,.5,true); deflected(this,from,current.t); }
        return;
      }
      // a commando droid sidesteps fire
      if (key==='cw_commando_droid' && shot.kind==='ball' && (this.cwCloak>current.t ? Math.random()<.92 : current.t>=(this.cwNextDodge||0) && Math.random()<.6)) {
        this.cwNextDodge=current.t+.4;
        const side=Math.random()<.5?-1:1, speed=Math.max(.001,Math.hypot(vx,vz));
        this.kbx=(this.kbx||0)-vz/speed*side*2.2;this.kbz=(this.kbz||0)+vx/speed*side*2.2;
        this.cwDodgeAt=current.t;
        this.dirty=true;
        return;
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
    cw_phase1:      { spacing: 6, advance: .28, reload: .56, min: 20, max: 70 },
    cw_shield:      { spacing: 4, advance: .08, reload: .7, min: 9, max: 42 },
    cw_p1_shield:   { spacing: 4, advance: .08, reload: .7, min: 9, max: 42 },
    cw_p1_support:  { spacing: 8, advance: .16, reload: .30, min: 18, max: 80 },
    cw_p1_scout:    { spacing: 9, advance: .32, reload: .62, min: 32, max: 105 },
    cw_p1_grenadier:{ spacing: 5, advance: .22, reload: .66, min: 12, max: 48 },
    cw_trooper:     { spacing: 6, advance: .28, reload: .56, min: 20, max: 70 },
    cw_grenadier:   { spacing: 5, advance: .22, reload: .66, min: 12, max: 48 },
    cw_support:     { spacing: 8, advance: .16, reload: .30, min: 18, max: 80 },
    cw_scout:       { spacing: 9, advance: .32, reload: .62, min: 32, max: 105 },
    cw_battle_droid:{ spacing: 5, advance: .12, reload: .92, min: 16, max: 75 },
    cw_super_droid: { spacing: 6, advance: .08, reload: .59, min: 13, max: 68 },
    cw_commando_droid:{ spacing: 5, advance: .24, reload: .6, min: 10, max: 70 },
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
      if(unitKey(this)==='cw_super_droid'||(unitKey(this)==='cw_droideka'&&this.cwDrive?.mode==='roll'))return;
      return originalStagger.apply(this,args);
    };
    Unit.prototype.muzzleWorld = function (out) {
      const result = originalMuzzle.call(this, out);
      const key=unitKey(this);
      if ((!rigidDroid(this) && key!=='cw_droid_sniper' && key!=='cw_droideka' && !isTrooper(this)) || !this.alive || this.down) return result;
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
      return originalStance.call(this, unitKey(this)==='cw_commando_droid'&&this.cwLow>battle().t ? 'kneel' : rigidDroid(this) || unitKey(this) === 'cw_droideka' ? 'stand' : stance);
    };
    Unit.prototype.spdEff = function () {
      const value = originalSpeed.call(this);
      if (isTrooper(this) && lostShare(this)>.6) return value*.7;
      if (unitKey(this) === 'cw_droideka' && this.cwDrive?.mode === 'roll') return value * 2.8;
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
        unit.cwAdvance=rigidDroid(unit)&&range>14&&!unit.cmdG?.ord
          ?{target:foe,until:battle().t+.65,speed:key==='cw_super_droid'?.92:1.22}:null;
        unit.supTgt=foe;
        try{unit.startShoot();}finally{unit.supTgt=previous;}
      }
      if(rigidDroid(unit)&&!unit.cmdG?.ord&&Math.hypot(foe.x-unit.x,foe.z-unit.z)>16)
        return unit.seek(foe.x,foe.z,unitKey(unit)==='cw_super_droid'?1.1:1.5,face);
      return unit.ret(0,0,face);
    }

    const alternateLane=new WeakMap();
    function raid(unit, clock) {
      const t=clock.t;
      if(!(t<unit.cwLook)||!unit.cwFoe?.active()){unit.cwLook=t+.35;unit.cwFoe=unit.nearestEnemy();}
      const foe=unit.cwFoe;
      joinTricksters(unit,clock.n);
      if(!foe?.active()){freeCaptive(unit);return originalAi.call(unit,1/60);}
      const trick=b3Tricks(unit,foe,t,{n:clock.n,nearby,canSee,attackAt,setTarget});
      if(trick)return trick;
      const dx=foe.x-unit.x, dz=foe.z-unit.z, range=Math.hypot(dx,dz)||.01, face=Math.atan2(dz,dx);
      const soft=!foe.T.vehicle;
      unit.cwAdvance=null;
      if(range>5&&range<60&&t>=(unit.cwCloakAt??(unit.cwCloakAt=t+3+unit.id%7))){unit.cwCloak=t+3.5;unit.cwCloakAt=t+13+unit.id%5;}
      if(soft&&range<2.6){
        unit.cwCloak=0;
        setTarget(unit,foe);unit.aiming=false;unit.cwLow=0;unit.cwCharge=0;
        if(!(t<unit.cwNextSlash)){
          unit.cwNextSlash=t+.5;unit.cwSlash=t;unit.cwCombo=(unit.cwCombo||0)+1;unit.dirty=true;
          foe.takeHit(unit,unit.id&1?'head':'chest',55,dx/range,dz/range,.9,true);
        }
        return unit.ret(0,0,face);
      }
      if(soft&&range<42&&canSee(unit,foe)){
        // zigzag in
        setTarget(unit,foe);unit.aiming=false;unit.cwLow=0;unit.cwCharge=range<9?t+.25:0;
        if(range>=9&&unit.canShoot()){attackAt(unit,foe,face);unit.cwAdvance={target:foe,until:t+.65,speed:5};}
        const weave=Math.sin(t*5+unit.id)*Math.min(3,range*.3);
        return unit.seek(foe.x-dz/range*weave,foe.z+dx/range*weave,6,face);
      }
      unit.cwCharge=0;
      if(unit.cwCloak>t){setTarget(unit,foe);unit.aiming=false;unit.cwLow=0;return unit.seek(foe.x,foe.z,5.2,face);}
      const seen=range<80&&unit.canShoot()&&canSee(unit,foe);
      if(!seen)return unit.seek(foe.x,foe.z,3.4,face);
      // drop to a knee for an aimed burst, then on again
      const duck=(t+unit.id*.7)%4.2<1.3;
      unit.cwLow=duck?t+.2:0;
      attackAt(unit,foe,face);
      if(duck)return unit.ret(0,0,face);
      unit.cwAdvance=range>14?{target:foe,until:t+.65,speed:2}:null;
      return unit.seek(foe.x,foe.z,2.6,face);
    }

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
      if(state.mode==='ready' && sight && unit.canShoot()) {
        attackAt(unit,target,face);
        if(distance<17) return unit.ret(0,0,face);
        unit.cwAdvance={target,until:clock.t+.65,speed:.75};
        return unit.seek(target.x,target.z,.75,face);
      }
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
      if (range < 8 || range > 39 || !canSee(unit, victim) || !grenadeSafe(unit, victim)) return false;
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
      if (opponents < (victim.inCov?1:2)) return false;
      grenadeZones.set(zone(col, row), now + 4);
      unit.throwNade(victim, false);
      return true;
    }

    Unit.prototype.ai = function (dt) {
      const current = battle();
      const key = this.T.pkey || this.T.key;
      const profile = formations[key];
      if (current.phase==='fight') {
      stepBlasts(current.t, current.n, (x, z, r) => nearby(x, z, r, this.team));
      if (key === 'cw_super_droid' && this.active() && current.t >= (this.cwBoomAt ?? (this.cwBoomAt = current.t + 8 + Math.random() * 20))) {
        this.cwBoomAt = current.t + 1;
        const foe = this.target?.active() ? this.target : this.nearestEnemy();
        const far = foe ? Math.hypot(foe.x - this.x, foe.z - this.z) : 1e9;
        if (far > 9 && far < 75 && canSee(this, foe)) { powerShot(this, foe, current.t, current.n); this.cwBoomAt = current.t + 18 + Math.random() * 22; }
      }
      if (this.cwHeldBy) {
        if (this.cwHeldBy.alive && this.cwHeldBy.cwHold === this) { this.target = null; this.kneel = false; return this.ret(0, 0, this.face); }
        this.cwHeldBy = null;
      }
      }
      if(current.phase==='fight'&&force.hold(this))return this.ret(0,0,this.face);
      if(current.phase==='fight'&&heroProfiles[key]&&this.active()&&!controlled(this)&&force.use(this))return this.ret(0,0,this.face);
      if (current.phase==='fight' && this.active() && !this.cmdG?.ord && !controlled(this)) {
        if (key==='cw_commando_droid') return raid(this,current);
        if (rigidDroid(this)) return march(this,current,units);
        if (key==='cw_droideka') return drive(this,current,false);
      }
      if (!profile || current.phase !== 'fight' || this.cmdG?.ord || controlled(this) || this.down || this.gone) {
        return originalAi.call(this, dt);
      }
      if ((key==='cw_shield'||key==='cw_p1_shield') && this.active() && current.t >= (this.cwDomeAt ?? (this.cwDomeAt = current.t + 2 + this.id % 6))) {
        this.cwDomeAt = current.t + 1;
        const foe = this.target?.active() ? this.target : this.nearestEnemy();
        const far = foe ? Math.hypot(foe.x - this.x, foe.z - this.z) : 1e9;
        if ((this.cwDomes || 0) < 3 && far < 70 && (far < 45 || this.supp > .1 || current.t - (this.cwHurt ?? -9) < 3)) {
          const face = Math.atan2(foe.z - this.z, foe.x - this.x);
          const mates = nearby(this.x, this.z, 16, this.team).filter(a => a.team === this.team && a.active() && isTrooper(a));
          let squad = [this];
          for (const m of mates) { const group = mates.filter(o => Math.hypot(o.x - m.x, o.z - m.z) < 4.5); if (group.length > squad.length) squad = group; }
          const sx = squad.reduce((s, o) => s + o.x, 0) / squad.length, sz = squad.reduce((s, o) => s + o.z, 0) / squad.length;
          if (deployDome(this, sx + Math.cos(face), sz + Math.sin(face), current.t, current.n)) { this.cwDomes = (this.cwDomes || 0) + 1; this.cwDomeAt = current.t + 22; }
        }
      }
      const grenades = key === 'cw_grenadier' || key === 'cw_p1_grenadier' ? this.nades : 0;
      if (grenades > 0 && this.state === 'idle' && !this.flee && this.supp < .65 && current.t >= (this.cwNadeAt || 0)) {
        this.cwNadeAt = current.t + .5;
        const near = this.target?.active() && this.target.team !== this.team ? this.target : this.nearestEnemy();
        if (near && throwAtCluster(this, near, current.t, current.n)) { this.cwNadeAt = current.t + 6; return this.ret(0, 0, this.face); }
      }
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
      if (isTrooper(this) && target.cwCloak > current.t) { this.target = null; return movement; }
      if (isTrooper(this) && target.cwHold && Math.cos(target.cwHold.face) * (this.x - target.x) + Math.sin(target.cwHold.face) * (this.z - target.z) > 0) { this.target = null; return movement; }
      if (isTrooper(this) && !this.cmdG?.ord) {
        const blade = nearby(this.x, this.z, 9, this.team).find(a => a.team !== this.team && a.active() && !(a.cwCloak > current.t) && unitKey(a) === 'cw_commando_droid');
        if (blade) { this.kneel = false; return this.seek(this.x * 2 - blade.x, this.z * 2 - blade.z, 2.4, Math.atan2(blade.z - this.z, blade.x - this.x)); }
        const roof = this.supp > .15 || current.t - (this.cwHurt ?? -9) < 4 ? domeFor(this, current.t, current.n) : null;
        if (roof && Math.hypot(roof.x - this.x, roof.z - this.z) > roof.radius * .7) return this.seek(roof.x, roof.z, 2.4, Math.atan2(target.z - this.z, target.x - this.x));
        if ((this.supp > .2 || current.t - (this.cwHurt ?? -9) < 1) && !this.inCov && !this.cv && current.t >= (this.cwHide || 0)) { this.cwHide = current.t + 3; this.findCover(target); }
        const gap = Math.hypot(target.x - this.x, target.z - this.z);
        if (gap > profile.max && !this.inCov && !this.cv && (!movement || Math.hypot(movement[0], movement[1]) < .1)) return this.seek(target.x, target.z, 2.2, Math.atan2(target.z - this.z, target.x - this.x));
      }
      if (isTrooper(this) && current.t >= (this.cwPick || 0)) {
        this.cwPick = current.t + .6;
        for (const actor of nearby(this.x, this.z, 20, this.team)) if (actor.team !== this.team && actor.active() && unitKey(actor) === 'cw_commando_droid') { setTarget(this, actor); break; }
      }
      if (isTrooper(this) && !this.inCov && !this.cv && current.t >= (this.cwNextDash || (this.cwNextDash = current.t + 2 + this.id % 7))) {
        this.cwNextDash = current.t + 7 + Math.random() * 6;
        this.findCover(target);
        this.cwDash = current.t + 2.5;
      }
      if (this.cwDash > current.t && !this.inCov && movement && Math.hypot(movement[0], movement[1]) > .1) {
        this.kneel = false;
        return this.ret(movement[0] * 1.45, movement[1] * 1.45, movement[2]);
      }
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
      if (this.alive && (rigidDroid(this)||key==='cw_droideka'||key==='cw_droid_sniper'||isTrooper(this))) this.dirty=true;
      if (key==='cw_droideka' && this.alive && !this.down) {
        if (this===player() && clock.phase==='fight') drive(this,clock,true);
        const state=driveState(this,clock);
        const speed=Math.hypot(this.vx3||0,this.vz3||0);
        const previous=this.cwRoll||0;
        this.cwRoll=state.mode==='roll'?1:state.mode==='fold'
          ? Math.min(1,(clock.t-state.at)/.38):state.mode==='deploy'
          ? Math.max(0,1-(clock.t-state.at)/.72):0;
        if(this.cwRoll>.7) this.cwWheel=((this.cwWheel||0)+dt*speed*.2)%1;
        if(this.cwRoll!==previous||state.mode==='roll')this.dirty=true;
      }
      if ((rigidDroid(this)||((key==='cw_droid_sniper'||isTrooper(this))&&this.stance==='stand'))&&this.alive&&!this.down&&this.state!=='fall') {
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
  function rigidDroid(unit) { return ['cw_battle_droid','cw_super_droid','cw_commando_droid'].includes(unitKey(unit)); }
  function standDroid(unit) {
    const low=unitKey(unit)==='cw_commando_droid'&&unit.cwLow>simClock();
    unit.stance=low?'kneel':'stand';
    unit.kneel=low;
    unit.proneB=unit.crawl=0;unit.kneelB=low?1:0;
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
    return unit.L2W((chassisCenter??j.hip[0])+unit.dir*(index<2?22:7)-unit.dir*(index&1),base+(index<2?-21:-18)+(index&1));
  }
  let simClock=()=>0;
  function beginSalvo(unit) {
    if(rigidDroid(unit)||isTrooper(unit)||['cw_droid_sniper','cw_droideka'].includes(unitKey(unit)))unit.cwShot=simClock();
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
    if (unit.cwHurt!=null && t-unit.cwHurt<.5) unit.dirty=true;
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
    if(String(unitKey(unit)).startsWith('cw_')){
      const x=Math.round(unit.j.chest[0]), y=Math.round(unit.j.chest[1]);
      const put=(dx,dy,w,h,c)=>{if(c)rectangle(layer,x+(facing>0?dx:-dx-w+1),y+dy,w,h,color(c),false);};
      const age=hurtAge(unit,t);
      if(age<.4){
        if(age<.07){put(-1,-1,4,3,'#ffb845');put(0,-1,2,2,'#fff6c8');}
        for(let i=0;i<9;i++){const a=(unit.id*7+i*97)%628/100, v=24+i*4;
          put(Math.round(Math.cos(a)*v*age),Math.round(Math.sin(a)*v*age*.7+110*age*age-12*age),1,1,age<.12?'#fff1a8':age<.26?'#ffa030':'#b8482a');}
      }
    }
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

  // Droid sprites: indexed pixel art facing right, generated from reference pictures.
  const droidArt = {
    b1: {"height":48,"walk":16,"bob":[1,1,0,0,0,1,1,1,1,1,0,0,0,1,1,1],"kneelDrop":7,"cx":15,"muzzle":[15,-28],"pal":{"a":"#49392d","b":"#d6b884","c":"#e7cda1","d":"#ad8e67","e":"#705a43","f":"#bc9f71","g":"#c8aa80","h":"#9e7f59","i":"#856f52","j":"#22252c","k":"#3f414a","l":"#6d737a","m":"#4f5159","n":"#574734","o":"#7f8663","Ѐ":"#32271f","Ё":"#927d5a","Ђ":"#9d8b6d","Ѓ":"#766146","Є":"#4c3d2e","Ѕ":"#806c4d","І":"#887457","Ї":"#6b563d","Ј":"#5a4b38","Љ":"#17191e","Њ":"#2b2c32","Ћ":"#4a4e53","Ќ":"#36373d","Ѝ":"#3b3023","Ў":"#565b43"},"upper":["...............aaaa....................","..............abbccc...................",".............addebdcc..................","...........b.adaddbbcc.................","...........d.aeaaadbbcc................","...........e.aaaaaadbbcd...............","..........be...aea..abbca..............","..........de...aa....aaba..............","..........aaaa.aa......a...............",".........acdbaaba......................",".........adddaaaaaa....................","........addacaccbebfa..................","........aeabbcicbbeaa..................","........abbbbaadbbbaa..................","........abdieaddbbbbd..................","........abdbcaddbbbbda.................","........addbaddaeeeaad.................",".........aabedadbbjjjkjj...............",".........aabedadbhjkjjal...............","..........anaaaaejjjkkjjj..............",".........abbbaabbaabecjjebb............",".........aaaaddddadbaaajaaa............",".............aaaeaaajaj................",".............aaaea..jj.................","............aaabeaa....................","...........aeeabbcaa...................","...........aeecebbaa...................","............ddaaeaaa..................."],"gun":[".......................................",".......................................",".......................................",".......................................",".......................................",".......................................",".......................................",".......................................",".......................................",".......................................",".......................................",".......................................",".......................................",".......................................",".......................................",".......................................",".......................................",".................jjjjkjjjkkkkj.........",".................jjkjjjljmmmkjj........",".................jjjkkjjjjjkjjj........","......................jjjjjjjj.........",".......................j...............","....................j..................","....................jj.................",".......................................",".......................................",".......................................","......................................."],"legs":[{"top":24,"rows":["............ЄЀЁabbc....................","............ЀЁЂabcaa...................","............ЀЄЄЀeaaa...................","............ЀЈЈЁaie....................","............ЀЄЁЁaeea...................","............ЀЄЁЀaeba...................","............ЀЀЁЀeeba...................","............ЀЄЀ.aeba...................","............ЄЈЀ..aia...................","...........ЀЄЀЀ..aea...................","...........ЀЃЀ..adda...................","..........ЀЃЀЀ..adaa...................","..........ЀЈЀ...aaa....................",".........ЀЃЄЀ...aba....................",".........ЀЃЁ....ada....................",".........ЀЃЁ....adb....................",".........ЀЃЀ.....ada...................",".........ЀЃЀ.....ada...................",".........ЀЃЀ.....ada...................","........ЀЀЀ......ada...................","........ЀЀЃЀ.....aaa...................","........ЀЃЃЁЁЀ..addbaa.................","........ЀЀЀЀЀЀ..addddaa................",".................aaaaa................."]},{"top":24,"rows":["............ЀЁЁebbc....................","............ЀЁЂabcaa...................","............ЄЄЀЀeaaa...................",".............ЀЈЄaie....................",".............ЄЄЄaeba...................",".............ЀЄЄaeba...................","..............ЀЄaeb....................","..............ЀЈaeb....................","..............ЀЄaan....................","...............Ѐaea....................","..............ЀЃada....................",".............ЀЀЀada....................","............ЀЁЄЁaaa....................","............ЀЃЁЀbea....................","...........ЀЃЁЀadba....................","...........ЀЃЁ.adba....................","..........ЀЃЁ...dba....................","..........ЀЁЀ...aba....................",".........ЀЀЀ....aba....................","........ЀЃЃЁЀ...aba....................","........ЀЃЃЃЃЁЀ.aaa....................",".........ЀЀЀЀЀ.addbaa..................","...............adddda..................","................aaaaa.................."]},{"top":25,"rows":["............ЁЁЂabca....................","............ЀЁЁebbaa...................","............ЄЄЀЀeaaa...................",".............ЀЈЄaieb...................","..............ЄЄaeea...................","...............Ѐaanb...................","................Єaaba..................","................ЀЄaia..................",".................Ѐada..................",".................ЀЀda..................","...............ЀЁЁadba.................","..............ЀЀЃЄaaaa.................","..............ЀЃЁbbb...................",".............ЀЃЁadda...................",".............ЃЃЀadda...................","...........ЀЃЀЀ.idb....................","...........ЀЀЀ..aba....................","..........ЀЃЃЁЀЀaba....................","..........ЀЃЄЃЃada.....................","...............aaa.....................","...............addaa...................","...............adddaa..................","...............aaaaaa.................."]},{"top":24,"rows":["...............Ѓ.......................",".............ЃЂebca....................","............ЀЁЁabbaa...................","............ЀЄЀЈeaaa...................","..............ЀЈaeba...................","...............Єaeea...................","................aeeba..................",".................anbЀ..................",".................aibЃЃ.................","..................edЃЀЀ................",".................aaeЀЀ.................","................ЀЃada..................","................Ѓaaaa..................","................abba...................","...............Ѐddb....................","..............Ѐadda....................",".............ЀЀЀdaa....................",".............ЀЃada.....................",".............ЀЃabaЀ....................",".............ЀaaaЀЀ....................","..............aaa......................",".............addbaa....................",".............addddaa...................","..............aaaaa...................."]},{"top":24,"rows":["...............Ѐ.......................",".............ЃЀebd.....................","............ЁЁЁebbaa...................","............ЀЄЀЀeaaa...................",".............ЀЀЄaeba...................","...............Ѐaeea...................","................aebaЀЀ.................",".................nnaЀЀЂ................",".................iiaЀЃЀ................",".................aeaЀЀЀ................",".................ahaЁЀ.................",".................adcЀ..................","................aaaaa..................","...............aabaЀ...................","...............adaaЀ...................","...............adaЀ....................","...............dbaЀ....................","..............adaЃЀЀ...................","..............abaЃЃЁЀ..................",".............adaЀЀЀЀЀ..................",".............aaa.......................","............addba......................","............adddba.....................",".............aaaaa....................."]},{"top":24,"rows":["............ЁЁЂЃab.....................","............ЀЁЀЀbcc....................","............ЄЄЀaeeea...................","..............Ѐaiib....................","...............aebb....................","...............aebaЀ...................","...............anbaЀ...................","...............aeaЄЃЂ..................","...............aiaЀЃЁЀ.................","..............aaaaЀЀЀ..................","..............ada.ЀЈЀ..................",".............addaЀЀЃЀ..................",".............aba..ЀЃЀ..................",".............aea..ЀЃЀ..................","............adda..ЀЃЀ..................","............adba..ЀЁ...................",".............aba..ЀЁ...................","............ada...ЀЀ...................","............ada..ЀЀЀЀ..................","............aaa..ЀЃЃЁЁЀ................","............da...ЀЀЀЀЀЀЀ...............","...........addba.......................","...........adddba......................","...........aaaaaa......................"]},{"top":24,"rows":["............ЀЁЂeab.....................","............ЀЁЀЀbcc....................","............ЄЄЀaaada...................",".............ЀЈЈiab....................","..............Ѐaebb....................","..............Ѐaeba....................","...............eaa.....................","...............iea.....................","..............aaaaЀ....................","..............ddaЀЀ....................",".............addaЃЀ....................",".............adaЀЀЀ....................","............abaaЁЁЁ....................","............abbaЀЃЁ....................","............dda.ЀЃЁЀ...................","............dda.ЀЃЃЀ...................","............db....ЀЁ...................","............db....ЀЃЀ..................","...........ada....ЀЀЀ..................","...........ada....ЀЀЀЀ.................","...........ddaa...ЀЃЃЁЁЀ...............","..........adddba..ЀЃЀЃЀЁЀ..............","...........aaaaa.......................","......................................."]},{"top":24,"rows":["............ЀЁЂeab.....................","............ЀЁЄabbc....................","............ЄЄЀaaadd...................",".............ЀЀaiaa....................",".............ЀЄeeea....................","..............Єieba....................","..............aana.....................","..............aebЀ.....................","..............aeaЄЀ....................",".............adeaЀЀ....................",".............adaaЀЀ....................","............aaaaЀЀЀ....................","............bba.ЀЁЀ....................","...........adda.ЃЃЀ....................","...........adb..ЀЃЁ....................","...........ada..ЀЃЁ....................","...........aba...ЀЃЀ...................","...........da....ЀЃЀ...................","..........ada.....ЀЁ...................","..........ada.....ЀЃ...................",".........aada....ЀЀЃЀ..................",".........adddba..ЀЃЃЃЁЀ................",".........aaaaaa..ЀЀЀЀЀЀ................","......................................."]},{"top":23,"rows":["................a......................","............ЀЁЂeab.....................","............ЀЁЂabba....................","............ЄЄЀЀaadd...................",".............ЀЀaiba....................",".............ЀЄeeea....................","..............Єebb.....................","..............aabb.....................","..............aiaa.....................",".............aeeaЀ.....................",".............ddbaЀ.....................","............addaЃЀЀ....................","............aaaЀЀЀ.....................","...........aebaЀЁЀ.....................","..........adda.ЀЄЀ.....................","..........adba.ЀЃЁЀ....................","..........idb..ЀЃЁЀ....................","..........aba...ЈЃЀ....................","..........db....ЀЃЁ....................",".........ada....ЀЃЁ....................",".........ada.....ЀЀЀ...................","........adddba...ЀЃЁЀ..................","........aaaddba.ЀЃЃЃЁЀЀ................",".................ЀЀЀЀЀЀ................","......................................."]},{"top":24,"rows":["............ЀЁЁebb.....................","............ЀЁЂebcad...................","............ЄЄЀaeeea...................",".............ЀЈЄiib....................",".............ЀЄЄeeb....................",".............ЀЄaebb....................","..............ЀЄeaa....................","..............Ѐaiaa....................","..............Ѐaen.....................","..............Ѐaea.....................","..............Ѐadd.....................","..............aada.....................","............aabaa......................","............adbaЀ......................","............ddaЃЃЀ.....................","...........adbaЀЃЀ.....................","..........adba.ЀЃЀ.....................","..........aba...ЃЀ.....................",".........aaa....ЀЁЀ....................","........addba...ЀЀЀ....................","........addddba.ЀЃЀЀ...................",".........aaaaa.ЀЃЃЃЁЀ..................","................ЀЀЀЀЀ..................","......................................."]},{"top":25,"rows":["............ЁЁЂabca....................","............ЀЁЁebbaa...................","............ЄЄЀЀeaaa...................",".............ЀЈЄaieb...................","..............ЄЄaeea...................","..............ЀЄaanb...................","...............ЀЄaaba..................","................ЈЍaia..................","................ЀЄada..................","................ЀЃЃaa..................","................ЀЃaddc.................","................adeaaa.................","...............ddbaaa..................","..............adbaЀ....................",".............adbaЁЀ....................","...........aaaaЀЃЁ.....................","...........aaaaЀЃЀ.....................","..........addbaaЃЀ.....................","..........adeddbaЀ.....................","...............ЀЃЀ.....................","...............ЀЃЃЀЀ...................","...............ЀЃЃЃЀЀ..................","...............ЀЀЀЀЀЀ.................."]},{"top":25,"rows":["............ЁЁЂabcaa...................","............ЀЁЁebbaa...................","............ЄЄЀЀeaaa...................",".............ЀЈЄaieb...................","..............ЄЄЁeeba..................","..............ЀЄЁЁanbb.................","...............ЀЄЁЀeea.................","...............ЀЈЀ.aiea................","................ЄЄЀ.add................","................ЀЃЃaaadd...............","................ЀЃabiaaa...............","................Ѐaddaa.................","...............Ѐaddaa..................","...............Ѐabb....................","..............adba.....................",".............aaaa......................",".............addaa.....................",".............addbba....................",".............aaaaaa....................","..............ЀЀЀ......................",".............ЀЃЃЁЀЀ....................",".............ЀЃЃЃЃЀЀ...................","..............ЀЀЀЀЀ...................."]},{"top":24,"rows":["..................d....................","............ЁЁЂЀdcaa...................","............ЀЁЁabbaa...................","............ЄЄЀeeaaba..................",".............ЀЈЄЁaeeba.................",".............ЀЄЄЁЀenba.................","..............ЀЍЁЀ.aaba................","..............ЀЄЄЀ..eia................","...............ЀЈЀ...eaaa..............","................ЃЀ...aada..............","................ЀЃЀ.aaaaa..............","................ЀЃЀabdba...............","...............ЀЀЀaddb.................","..............ЀЁЄЀadba.................","..............ЀЃЀЀaba..................","..............ЃЃЁdda...................","..............ЈЃaaa....................","..............ЀЃddaa...................",".............ЀЃЁdddba..................",".............ЀЃЁaaaaa..................",".............ЀЀЀ.......................","............ЀЃЃЁЀ......................","............ЀЃЃЃЁЀ.....................",".............ЀЀЀЀЀ....................."]},{"top":24,"rows":["............ЄЁЁabcaa...................","............ЄЁЂabaaa...................","............ЀЄЄeeaaa...................",".............ЀЈЁaiebaa.................",".............ЄЄЁ..eeba.................",".............ЄЄЁ..aneb.................",".............ЀЍЁ...aiaa................",".............ЀЄЁ...aidaa...............",".............ЀЍЍ.....add...............",".............ЀЄЁ.....ada...............","............ЀЃЃЀ....baaa...............","............ЀЃЀЀ....bea................","............ЀЈЀ....adb.................","............ЁЄЀ....adb.................","............ЃЃЀ....aba.................","............ЃЃЀ....dba.................","............ЀЃЀ...ada..................","............ЀЃЀ...ada..................","............ЀЁЀ..aaaa..................","............ЃЀ...addbba................","............ЃЀ...aaaaaaa...............","...........ЀЃЃЁЀ.......................","...........ЀЃЃЃЁЀ......................","...........ЀЀЀЀЀЀ......................"]},{"top":24,"rows":["............ЄЁЁabca....................","............ЄЁЂebaaa...................","............ЀЄЄЀeaaa...................","............ЀЀЈЁaieb...................","............ЀЄЄЁ.aeba..................","............ЀЄЁЁ.aeia..................",".............ЀЀЀ..eea..................","............ЀЀЀЀ..aia..................","............ЀЀЍ...aeea.................","............ЀЇЁ....ada.................","............ЃЃЀЀ...ada.................","...........ЀЃЀЀ....aaa.................","...........ЀЈЀ.....bba.................","...........ЀЄЀ....adea.................","...........ЀЃЀ....adba.................","..........ЀЃЁЀ....adba.................","...........ЈЁЀ.....aba.................","...........ЀЁЀ.....aba.................","...........ЀЁЀ.....aba.................","...........ЀЁЀ.....ada.................","...........ЀЀЀ.....ddaa................","..........ЀЃЃЁЀЀ..adddba...............","..........ЀЃЃЃЃЀ...aaaaa...............","...........ЀЀЀЀЀ......................."]},{"top":24,"rows":["............ЄЀЁabba....................","............ЄЁЂebcaa...................","............ЀЄЀaeaaa...................","............ЀЈЈЁaie....................","............ЀЄЄЁeeea...................","............ЀЄЁЁaeea...................","............ЀЍЁЀ.aea...................","............ЀЄЁЀ.aeb...................","............ЀЈЀ..aea...................","............ЀЄЀ..ade...................","...........ЀЃЃЀ..adc...................","...........ЀЃЀЀ..ada...................","...........ЀЁЀ...aia...................","..........ЀЁЄЀ..abea...................","..........ЀЃЀ....adb...................","..........ЀЃЀ....adb...................","..........ЈЃЀ....adb...................","..........ЀЃЀ.....ab...................","..........ЀЁ......aba..................","..........ЀЁ......ada..................","..........ЀЀ......ada..................",".........ЀЃЃЁЀ....addaa................",".........ЀЃЃЃЁЀ...adddba...............","..........ЀЀЀЀЀ...aaaaaa..............."]},{"top":25,"rows":["............ЀЁЃabcaa...................","............ЄЁЁebbaa...................","............ЄЄЀЀeaaa...................",".............ЀЄЄaieb...................",".............ЀЄЄЀeeba..................",".............ЀЄЄЀaena..................","..............ЄЍЀ.aeba.................","..............ЈЈЀ..ina.................","..............ЀЄЀ..aea.................","..............ЀЇЀ...dda................","..............ЀЃЃЀ..daa................","..............ЀЀЀ...ia.................",".............ЀЁЁЀ..aea.................","............ЀЃЄЀ...ada.................","............ЀЃЁЀ...ddb.................","............ЀЃЀ....iba.................","............ЃЁ.....aba.................","...........ЀЃЀ.....aba.................","...........ЀЁЀ.....aba.................","..........ЀЃЀ......aaa.................","..........ЀЃЃЀЀ...addbaa...............","..........ЀЃЃЃЁЀ..adddda...............","..........ЀЀЀЀЀЀ...aaaaa..............."]},{"top":31,"rows":[".................a.....................","............ЀЁЂЀcaabba.................","............ЀЁЀЀbaaebbba...............","............ЄЄЀebaaeenebbad............",".............ЀЈЈЁa.aiaiiaddc...........","..............ЀЄЁЀ......aaaa...........","..............ЀЍЁЀ.....abba............","...............ЄЁЀ.....ada.............","...............ЀЈЀ.....ada.............","...............ЀЄЄЀ....iba.............","............ЀЀЀЀЀЀЀ....db..............","..........ЀЀЃЃЃЁЀЃЃ...ada..............","........ЀЀЃЃЃЁЁЄЀЀЁ...ad...............",".......ЀЀЀЀЀЀ........aaa...............","......ЀЃЃЁЀ..........addaa.............","......ЀЃЃЃЁЀ.........adddba............",".......ЀЀЀЀЀ.........aaaaaa............"]},{"top":26,"rows":["..................d....................","............ЁЁЂЀdcaa...................","............ЀЁЄabeaa...................","............ЄЄЀeeaibb..................",".............ЀЄЄЁaeeba.................",".............ЀЄЄЁaaiba.................","..............ЀЍЀ..aeia................","...............ЀЈЀ..ieaa...............","...............ЀЈЀ...aada..............","................ЇЁЀ..aada..............","................ЀЃЃ..aaaa..............","...............ЀЃЃЀ..aba...............",".............ЀЁЁЀЀЀ.adba...............",".............ЀЃЁЀ...adba...............","............ЀЃЁЀ....adb................","............ЃЁЀ.....ada................","...........ЀЃЀ......ada................","..........ЀЃЀ.......daa................",".........ЀЀЀЀ.......da.................","........ЀЃЃЁЀЀ.....addba...............","........ЀЃЃЃЃЀЀ....adddba..............",".........ЀЀЀЀЀ.....aaaaaa.............."]},{"top":28,"rows":[".................ad....................","............ЁЁЂbbada...................","............ЀЁЄebaaeaa.................","............ЄЄЀeeaeeba.................",".............ЀЄЄЁЀaeebba...............","..............ЀЄЁЀ..aiina..............","..............ЀЈЍЁ...ahdaa.............","...............ЀЈЀ.....adba............","...............ЀЄЁ.....aaaa............","................ЀЀЀ...abb..............","...............ЀЀЃЃ..adba..............",".............ЀЀЀЈЀЀЀ.adda..............","............ЀЃЃЃЀЀ...idb...............","............ЀЃЁЀ.....ada...............","..........ЀЃЃЁЀ......aba...............",".........ЀЀЁЀ........ab................","........ЀЀЀЀ........aaa................","........ЀЃЃЀЀ.......dddaa..............","........ЀЃЃЃЁЀ......ddddaa.............","........ЀЀЀЀЀЀ......aaaaa.............."]},{"top":29,"rows":[".................aa....................","............ЁЁ..aaa....................","............ЀЁЂbbabaa..................","............ЄЄaabaaebbaa...............",".............ЀЀЄeaaeieia...............",".............ЀЄЄЁЀ.aieidaaa............","..............ЀЄЁЀ....aaadda...........","...............ЀЀЁ......aaa............","...............ЀЈЀ.....abb.............","...............ЀЄЀ.....dda.............","...............ЀЀЀЃ...adb..............",".............ЀЀЁЀЃЃ...ida..............","............ЈЃЃЁЀЀЀ...aba..............","..........ЀЀЃЃЁЀЀЀ...adb...............","........ЀЀЃЁЁЀ.......ada...............",".......ЀЀЀЀЀ.........aaa...............",".......ЀЃЃЀЀ........addba..............",".......ЀЃЃЃЀЀ.......adddba.............",".......ЀЀЀЀЀЀ........aaaaa............."]}]},
    sniper: {"height":48,"walk":16,"bob":[1,1,0,0,0,1,1,1,1,1,0,0,0,1,1,1],"kneelDrop":7,"cx":15,"muzzle":[25,-28],"pal":{"a":"#443529","b":"#969c6f","c":"#61714e","d":"#7f8d63","e":"#404936","f":"#c09a6b","g":"#ddbb84","h":"#ab895e","i":"#745c42","j":"#eed7ad","k":"#e6ca97","l":"#686667","m":"#8e8b85","n":"#aaad81","o":"#c1b28d","p":"#c9a77a","q":"#5e4b35","r":"#22242c","s":"#737478","t":"#51535c","u":"#3a3c44","v":"#2e3038","w":"#90724e","Ѐ":"#2e241c","Ё":"#666a4b","Ђ":"#424d35","Ѓ":"#566043","Є":"#2c3225","Ѕ":"#836949","І":"#967f5a","Ї":"#745d40","Ј":"#4f3f2d","Љ":"#a29276","Њ":"#9c8967","Ћ":"#474546","Ќ":"#615f5a","Ѝ":"#747658","Ў":"#837960","Џ":"#897253","А":"#403324","Б":"#17181e","В":"#4e4f52","Г":"#37383f","Д":"#27292e","Е":"#1f2126","Ж":"#624e35"},"upper":["...............aaaa..............................","..........b...acecca.............................","..........c..aeeegccaaa..........................","..........e..ahahhagklla.........................","..........e..aeaaahaaaja.........................","..........e..aaaaaahggch.........................","..........e....aia..agcca........................",".........ee....aa....aaca........................",".........eeaaa.aa......a.........................",".........eljaaapa................................","........aakhaaaaaaa..............................","........agfaba..cacca............................","........aiaccbahcceaa............................","........aihcbaahgggaa............................","........aghehahhgfgga............................","........aghgjahhgggrha...........................","........acagahhaeerrrrrrr........................","........aaagihhaggrrrrrr.........................",".........aagirrrrhrrrrrrr........................","..........aaaaarrrrruuuuu........................",".........agggaaggaagrjrrigg......................",".........aaaahhhhaqpaarraaa......................",".............aaa.aarra...........................",".............aaaca.rr............................","............aaag.ca..............................","...........aiiaggkaa.............................","...........aiijiggaa.............................","............hhaa.aaa............................."],"gun":[".................................................",".................................................",".................................................",".................................................",".................................................",".................................................",".................................................",".................................................",".................................................",".................................................",".................................................",".................................................",".................................................",".................................................",".................................................","...................r.....rr......................","..................rrrrrrrrur.....................","...................rrrrrrrrr...........r.........",".................rrrrrrrrrrrrrrrrrrrrrrlr........",".................rrruuuururuururrrrrrrrrr........","......................rrrrrrrr...................",".................................................","...................rr............................","...................rr............................",".................................................",".................................................",".................................................","................................................."],"legs":[{"top":24,"rows":["............ЈЀ.ag.k..............................","............ЀІЊagkaa.............................","............ЀЀЀЀaaaa.............................","............ЀЈЈІaii..............................","............ЀЈІІaiia.............................","............ЀЈІЀiiga.............................","............ЀАІЀiiga.............................","............ЀЈЀ.aiia.............................","............ЈЈЀ..aia.............................","...........ЀЈЀЀ..aia.............................","...........ЀЇЀ..ahha.............................","..........ЀЇЀЀ..ahaa.............................","..........ЀЈЀ...aaa..............................",".........ЀЇЈЀ...aga..............................",".........ЀЇІ....aha..............................",".........ЀЇІ....ahg..............................",".........ЀЇЀ.....aha.............................",".........ЀЇЀ.....aha.............................",".........ЀЇЀ.....aha.............................","........ЀЀЀ......aha.............................","........ЀЀЇЀ.....aaa.............................","........ЀЇЇІІЀ..ahhgaa...........................","........ЀЀЀЀЀЀ..ahhhhaa..........................",".................aaaaa..........................."]},{"top":24,"rows":["............ЀІІig.k..............................","............ЀІЊagkaa.............................","............ЈЀЀЀaaaa.............................",".............ЀЈЈaii..............................",".............ЈЈЈaiga.............................",".............ЀЈЈaiga.............................","..............ЈЈaqg..............................","..............ЀЈaig..............................","..............ЀЈaiq..............................","...............Ѐaia..............................","..............ЀЇaha..............................",".............ЀЀЀaha..............................","............ЀІЈІaaa..............................","............ЀЇІЀgia..............................","...........ЀЇІЀahga..............................","...........ЀЇІ.ahga..............................","..........ЀЇІ...hga..............................","..........ЀІЀ...aga..............................",".........ЀЀЀ....aga..............................","........ЀЇЇІЀ...aga..............................","........ЀЇЇЇЇІЀ.aaa..............................",".........ЀЀЀЀЀ.ahhgaa............................","...............ahhhha............................","................aaaaa............................"]},{"top":25,"rows":["............ІІЊagka..............................","............ЀІІiggaa.............................","............ЈЄЀЀeaaa.............................",".............ЀЈЈaiig.............................","..............ЈЈaiia.............................","...............Јaiig.............................","................Јaqga............................","................ЀЈaia............................",".................Ѐaha............................",".................ЀЀha............................","...............ЀІІahga...........................","..............ЀЀЇЈaaaa...........................","..............ЀЇІggg.............................",".............ЀЇІahha.............................",".............ЇЇЀahha.............................","...........ЀЇЀЀ.ihg..............................","...........ЀЀЀ..aga..............................","..........ЀЇЇІЀЀaga..............................","..........ЀЇЈЇЇaha...............................","...............aaa...............................","...............ahhaa.............................","...............ahhhaa............................","...............aaaaaa............................"]},{"top":24,"rows":["...............Ђ.................................",".............ЊЊigka..............................","............ЀІІaggaa.............................","............ЀЄЀЈeaia.............................","..............ЀЈaiia.............................","...............Јaiia.............................","................aiiga............................",".................aqgЀ............................",".................aigЇЇ...........................","..................ihЇЀЀ..........................",".................aaiЀЀ...........................","................ЀЇaha............................","................Їaaaa............................","................agga.............................","...............Ѐhhg..............................","..............Ѐahha..............................",".............ЀЀЀhaa..............................",".............ЀЇaha...............................",".............ЀЇagaЀ..............................",".............ЀaaaЀЀ..............................","..............aaa................................",".............ahhgaa..............................",".............ahhhhaa.............................","..............aaaaa.............................."]},{"top":24,"rows":["...............Ѐ.................................",".............ЊЀig................................","............ІІІiggaa.............................","............ЀЄЀЀeaaa.............................",".............ЀЀЈaiga.............................","...............Ѐaiia.............................","................aigaЀЀ...........................",".................qqaЀЀЉ..........................",".................iiaЀЇЀ..........................",".................iiaЀЀЀ..........................",".................awaІЀ...........................",".................ahjЀ............................","................aaaaa............................","...............aaiaЀ.............................","...............ahaaЀ.............................","...............ahaЀ..............................","...............hgaЀ..............................","..............ahaЇЀЀ.............................","..............agaЇЇІЀ............................",".............ahaЀЀЀЀЀ............................",".............aaa.................................","............ahhga................................","............ahhhga...............................",".............aaaaa..............................."]},{"top":24,"rows":["............ІІЊЂa................................","............ЀІЀЀgkk..............................","............ЈІЀaaaia.............................","..............ЀЈiig..............................","...............aigg..............................","...............aigaЀ.............................","...............aqgaЀ.............................","...............aiaЈЇЉ............................","...............aiaЀЇІЀ...........................","..............aaaaЀЀЀ............................","..............aha.ЀЈЀ............................",".............ahhaЀЀЇЀ............................",".............aga..ЀЇЀ............................",".............aia..ЀЇЀ............................","............ahha..ЀЇЀ............................","............ahga..ЀІ.............................",".............aga..ЀІ.............................","............aha...ЀЀ.............................","............aha..ЀЀЀЀ............................","............aaa..ЀЇЇІІЀ..........................","............ha...ЀЀЀЀЀЀЀ.........................","...........ahhga.................................","...........ahhhga................................","...........aaaaaa................................"]},{"top":24,"rows":["............ЀІЊiag...............................","............ЀІЀЀgkk..............................","............ЈЀЀaaaca.............................",".............ЀЈЈiig..............................","..............Ѐaigg..............................","..............Ѐaiga..............................","...............iqa...............................","...............iia...............................","..............aaaaЀ..............................","..............hhaЀЀ..............................",".............ahhaЇЀ..............................",".............ahaЀЀЀ..............................","............aiaaІІІ..............................","............aggaЀЇІ..............................","............hha.ЀЇІЀ.............................","............hha.ЀЇЇЀ.............................","............hg....ЀІ.............................","............hg....ЀЇЀ............................","...........aha....ЀЀЀ............................","...........aha....ЀЀЀЀ...........................","...........hhaa...ЀЇЇІІЀ.........................","..........ahhhga..ЀЇЀЇЀІЀ........................","...........aaaaa.................................","................................................."]},{"top":24,"rows":["............ЀІЊiag...............................","............ЀІЈaggk..............................","............ЈЀЀaaacc.............................",".............ЀЀaiaa..............................",".............ЀЈiiia..............................","..............Јiiga..............................","..............aaqa...............................","..............aigЀ...............................","..............aiaЈЀ..............................",".............ahiaЀЀ..............................",".............ahaaЀЀ..............................","............aaaaЀЀЀ..............................","............gia.ЀІЀ..............................","...........ahha.ЇЇЀ..............................","...........ahg..ЀЇІ..............................","...........aha..ЀЇІ..............................","...........aga...ЀЇЀ.............................","...........ha....ЀЇЀ.............................","..........aha.....ЀІ.............................","..........aha.....ЀЇ.............................",".........aaha....ЀЀЇЀ............................",".........ahhhga..ЀЇЇЇІЀ..........................",".........aaaaaa..ЀЀЀЀЀЀ..........................","................................................."]},{"top":23,"rows":["................a................................","............ЀІЊiag...............................","............ЀІЊagga..............................","............ЈЀЀЀaacc.............................",".............ЀЀaiia..............................",".............ЀЈiiia..............................","..............Јiig...............................","..............aigg...............................","..............aiaa...............................",".............aiiaЀ...............................",".............hhgaЀ...............................","............ahhaЇЀЀ..............................","............aaaЀЀЀ...............................","...........aigaЀІЀ...............................","..........ahha.ЀЈЀ...............................","..........ahga.ЀЇІЀ..............................","..........ihg..ЀЇІЀ..............................","..........aga...ЈЇЀ..............................","..........hg....ЀЇІ..............................",".........aha....ЀЇІ..............................",".........aha.....ЀЀЀ.............................","........ahhhga...ЀЇІЀ............................","........aaahhga.ЀЇЇЇІЀЀ..........................",".................ЀЀЀЀЀЀ..........................","................................................."]},{"top":24,"rows":["............ЀІІig................................","............ЀІЊigkac.............................","............ЈЀЀaaaia.............................",".............ЀЈЈiig..............................",".............ЀЈЈiig..............................",".............ЀЈaigg..............................","..............ЈАqga..............................","..............ЀЈiia..............................","..............Ѐaiq...............................","..............Ѐaia...............................","..............Ѐahh...............................","..............aaha...............................","............aagaa................................","............ahgaЀ................................","............hhaЇЇЀ...............................","...........ahgaЀЇЀ...............................","..........ahga.ЀЇЀ...............................","..........aga...ЇЀ...............................",".........aaa....ЀІЀ..............................","........ahhga...ЀЀЀ..............................","........ahhhhga.ЀЇЀЀ.............................",".........aaaaa.ЀЇЇЇІЀ............................","................ЀЀЀЀЀ............................","................................................."]},{"top":25,"rows":["............ІІЊagka..............................","............ЀІІiggaa.............................","............ЈЄЀЀeaaa.............................",".............ЀЈЈaiig.............................","..............ЈЈaiia.............................","..............ЀЈaiig.............................","...............ЀЈaqga............................","................ЈЈaia............................","................ЀЈaha............................","................ЀЇЇaa............................","................ЀЇahhj...........................","................ahiaaa...........................","...............hhgaaa............................","..............ahgaЀ..............................",".............ahgaІЀ..............................","...........aaaaЀЇІ...............................","...........aaaaЀЇЀ...............................","..........ahhgaaЇЀ...............................","..........ahihhgaЀ...............................","...............ЀЇЀ...............................","...............ЀЇЇЀЀ.............................","...............ЀЇЇЇЀЀ............................","...............ЀЀЀЀЀЀ............................"]},{"top":25,"rows":["............ІІЊagkaa.............................","............ЀІІiggaa.............................","............ЈЄЀЀeaaa.............................",".............ЀЈЈaiig.............................","..............ЈЈІiiga............................","..............ЀЈІІiqgg...........................","...............ЀЈІЀiia...........................","...............ЀЈЀ.aiia..........................","................ЈЈЀ.ahh..........................","................ЀЇЇaaahh.........................","................ЀЇagiaaa.........................","................Ѐahhaa...........................","...............Ѐahhaa............................","...............Ѐagg..............................","..............ahga...............................",".............aaaa................................",".............ahhaa...............................",".............ahhgga..............................",".............aaaaaa..............................","..............ЀЀЀ................................",".............ЀЇЇІЀЀ..............................",".............ЀЇЇЇЇЀЀ.............................","..............ЀЀЀЀЀ.............................."]},{"top":24,"rows":["..................c..............................","............ІІЊЀЀkaa.............................","............ЀІІaggaa.............................","............ЈЄЀieaaga............................",".............ЀЈЈІaiiga...........................",".............ЀЈЈІЀiiga...........................","..............ЈАІЀ.aqga..........................","..............ЀЈЈЀ..iia..........................","...............ЀЈЀ...iaaa........................","................ЇЀ...aaha........................","................ЀЇЀ.aaaaa........................","................ЀЇЀaghga.........................","...............ЀЀЀahhg...........................","..............ЀІЈЀahga...........................","..............ЀЇЀЀaga............................","..............ЇЇІhha.............................","..............ЈЇaaa..............................","..............ЀЇhhaa.............................",".............ЀЇІhhhga............................",".............ЀЇІaaaaa............................",".............ЀЀЀ.................................","............ЀЇЇІЀ................................","............ЀЇЇЇІЀ...............................",".............ЀЀЀЀЀ..............................."]},{"top":24,"rows":["............ЈІ.agkaa.............................","............ЈІЊagaaa.............................","............ЀЀЀigaia.............................",".............ЀЈІaiigaa...........................",".............ЈЈІ..iiga...........................",".............ЈЈІ..aqig...........................",".............ЈАІ...aiaa..........................",".............ЀЈІ...aihaa.........................",".............ЀАА.....ahh.........................",".............ЀЈІ.....aha.........................","............ЀЇЇЀ....gaaa.........................","............ЀЇЀЀ....gia..........................","............ЀЈЀ....ahg...........................","............ІЈЀ....ahg...........................","............ЇЇЀ....aga...........................","............ЇЇЀ....hga...........................","............ЀЇЀ...aha............................","............ЀЇЀ...aha............................","............ЀІЀ..aaaa............................","............ЇЀ...ahhgga..........................","............ЇЀ...aaaaaaa.........................","...........ЀЇЇІЀ.................................","...........ЀЇЇЇІЀ................................","...........ЀЀЀЀЀЀ................................"]},{"top":24,"rows":["............ЈІІagka..............................","............ЈІЊigaaa.............................","............ЀЀЀЀaaaa.............................","............ЀЀЈІaiig.............................","............ЀЈЈІ.aiga............................","............ЀЈІІ.aiia............................",".............АІЀ..iia............................","............ЀЈЈЀ..aia............................","............ЀЀА...aiia...........................","............ЀЖІ....aha...........................","............ЇЇЀЀ...aha...........................","...........ЀЇЀЀ....aaa...........................","...........ЀЈЀ.....gga...........................","...........ЀЈЀ....ahia...........................","...........ЀЇЀ....ahga...........................","..........ЀЇІЀ....ahga...........................","...........ЈІЀ.....aga...........................","...........ЀІЀ.....aga...........................","...........ЀІЀ.....aga...........................","...........ЀІЀ.....aha...........................","...........ЀЀЀ.....hhaa..........................","..........ЀЇЇІЀЀ..ahhhga.........................","..........ЀЇЇЇЇЀ...aaaaa.........................","...........ЀЀЀЀЀ................................."]},{"top":24,"rows":["............ЈЀ.agga..............................","............ЈІЊigkaa.............................","............ЀЀЀaaaaa.............................","............ЀЈЈІaii..............................","............ЀЈЈІiiia.............................","............ЀЈІІiiia.............................","............ЀАІЀ.iia.............................","............ЀЈІЀ.iig.............................","............ЀЈЀ..aia.............................","............ЀЈЀ..ahi.............................","...........ЀЇЇЀ..ahj.............................","...........ЀЇЀЀ..aha.............................","...........ЀІЀ...aia.............................","..........ЀІЈЀ..agia.............................","..........ЀЇЀ....ahg.............................","..........ЀЇЀ....ahg.............................","..........ЈЇЀ....ahg.............................","..........ЀЇЀ.....ag.............................","..........ЀІ......aga............................","..........ЀІ......aha............................","..........ЀЀ......aha............................",".........ЀЇЇІЀ....ahhaa..........................",".........ЀЇЇЇІЀ...ahhhga.........................","..........ЀЀЀЀЀ...aaaaaa........................."]},{"top":25,"rows":["............ЀІІagkaa.............................","............ЈІІiggaa.............................","............ЈЄЀЀeaaa.............................",".............ЀЈЈaiig.............................",".............ЀЈЈЀiiga............................",".............ЀЈЈЀaiqa............................","..............ЈАЀ.aiga...........................","..............ЈЈЀ..iqa...........................","..............ЀЈЀ..aia...........................","..............ЀЖЀ...hha..........................","..............ЀЇЇЀ..haa..........................","..............ЀЀЀ...ia...........................",".............ЀІІЀ..aia...........................","............ЀЇЈЀ...aha...........................","............ЀЇІЀ...hhg...........................","............ЀЇЀ....iga...........................","............ЇІ.....aga...........................","...........ЀЇЀ.....aga...........................","...........ЀІЀ.....aga...........................","..........ЀЇЀ......aaa...........................","..........ЀЇЇЀЀ...ahhgaa.........................","..........ЀЇЇЇІЀ..ahhhha.........................","..........ЀЀЀЀЀЀ...aaaaa........................."]},{"top":31,"rows":[".................a...............................","............ЀІЊЀkaagga...........................","............ЀІЀЀgaaiggga.........................","............ЈЀЀigaaiiqiggah......................",".............ЀЈЈІa.aiaiiahhj.....................","..............ЀЈІЀ......aaaa.....................","..............ЀЈІЀ.....agga......................","...............АІЀ.....aha.......................","...............ЀЈЀ.....aha.......................","...............ЀЈЈЀ....iga.......................","............ЀЀЀЀЀЀЀ....hg........................","..........ЀЀЇЇЇЈЀЇЇ...aha........................","........ЀЀЇЇЇІІЈЀЀІ...ah.........................",".......ЀЀЀЀЀЀ........aaa.........................","......ЀЇЇІЀ..........ahhaa.......................","......ЀЇЇЇІЀ.........ahhhga......................",".......ЀЀЀЀЀ.........aaaaaa......................"]},{"top":26,"rows":["..................c..............................","............ІІЊЀЀkaa.............................","............ЀІЈagiaa.............................","............ЈЀЀiaaigg............................",".............ЀЈЈІaiiga...........................",".............ЀЈЈІaaiqa...........................","..............ЀАЀ..aiia..........................","...............ЈЈЀ..iiaa.........................","...............ЀЈЀ...aaha........................","................ЖІЀ..aaha........................","................ЀЇЇ..aaaa........................","...............ЀЇЇЀ..aga.........................",".............ЀІЈЀЀЀ.ahga.........................",".............ЀЇІЀ...ahga.........................","............ЀЇІЀ....ahg..........................","............ЇІЀ.....aha..........................","...........ЀЇЀ......aha..........................","..........ЀЇЀ.......haa..........................",".........ЀЀЀЀ.......ha...........................","........ЀЇЇІЀЀ.....ahhga.........................","........ЀЇЇЇЇЀЀ....ahhhga........................",".........ЀЀЀЀЀ.....aaaaaa........................"]},{"top":28,"rows":[".................ac..............................","............ІІЊggaca.............................","............ЀІЈigaaiaa...........................","............ЈЀЀЈeaiiga...........................",".............ЀЈЈІЀaiigga.........................","..............ЀЈІЀ..aiiqa........................","..............ЀЈАІ...aihaa.......................","...............ЀЈЀ.....ahga......................","...............ЀЈІ.....aaaa......................","................ЀЀЀ...agg........................","...............ЀЀЇЇ..ahga........................",".............ЀЀЀЈЀЀЀ.ahha........................","............ЀЇЇЇЀЀ...ihg.........................","............ЀЇІЀ.....aha.........................","..........ЀЇЇІЀ......aga.........................",".........ЀЀІЀ........ag..........................","........ЀЀЀЀ........aaa..........................","........ЀЇЇЀЀ.......hhhaa........................","........ЀЇЇЇІЀ......hhhhaa.......................","........ЀЀЀЀЀЀ......aaaaa........................"]},{"top":29,"rows":[".................aa..............................","............І...aaa..............................","............ЀІЊggagaa............................","............ЈЄaagaaiggaa.........................",".............ЀЀЈiaaiiiia.........................",".............ЀЈЈІЀ.aiiihaaa......................","..............ЀЈІЀ....aaahha.....................","...............ЈАІ......aaa......................","...............ЀЈЀ.....agg.......................","...............ЀЈЀ.....hha.......................","...............ЀЀЀЇ...ahg........................",".............ЀЀІЀЇЇ...iha........................","............ЈЇЇІЀЀЀ...aga........................","..........ЀЀЇЇІЀЀЀ...ahg.........................","........ЀЀЇІІЀ.......aha.........................",".......ЀЀЀЀЀ.........aaa.........................",".......ЀЇЇЀЀ........ahhga........................",".......ЀЇЇЇЀЀ.......ahhhga.......................",".......ЀЀЀЀЀЀ........aaaaa......................."]}]},
    b2: {"height":52,"walk":16,"bob":[1,1,0,0,0,1,1,1,1,1,0,0,0,1,1,1],"kneelDrop":8,"cx":17,"muzzle":[25,-34],"pal":{"a":"#10111b","b":"#7f8d9d","c":"#506070","d":"#2f3c4d","e":"#6b7d8f","f":"#1c2130","g":"#455364","h":"#65181b","i":"#ba7c81","j":"#f7292d","k":"#242e3e","l":"#5d6f80","m":"#37485b","Ѐ":"#0b0c12","Ё":"#56606b","Ђ":"#36414c","Ѓ":"#202934","Є":"#495561","Ѕ":"#131621","І":"#2f3844","Ї":"#451012","Ј":"#7e5458","Љ":"#a81c1f","Њ":"#181f2a","Ћ":"#3f4b57","Ќ":"#25313e"},"upper":["..............aaaaaaaa.............................","............aadcccccbbaa...........................","...........addddccccbbbdba.........................","..........addddffffcccbbcca........................",".........acdddddcccbbcccddca.......................",".........addddccabbbbcfccacb.......................","........acdddaaaaaabbccddaaba......................","........adfdaaccccbabcccddcba......................","........addcaccffccbachcfadc.......................","........addgadfcbccdbajccddc.......................","........afdgadfccfbcdbcccddc.......................","........afdaadfddfcbffaccddd.......................","........afafamddfdccbfbabcda.......................",".........aaffaaddddcddcbbcac.......................",".........adkfffaadddddcfcbcc.......................","..........akdfffaaadddfdfcdd.......................","..........akdffffkddgddfgddd.......................","...........kkafffkddgcdddddd.......................","...........adffffkaddddadaam.......................","............gffffkaaaafaa..........................","............aaaffaaafdda...........................",".............aaffffafag............................",".............aaffffaaga............................",".............aaffaffag.............................",".............aaaafaaaa.............................","............adddgbgfa..............................","............adaaaagga..............................","............aaaggbaaga.............................","............aagfdgbaga.............................","............aagddfgaf.............................."],"gun":["...................................................","...................................................","...................................................","...................................................","...................................................","...................................................","...................................................","...................................................","...........................ca......................","...........................ca......................","...........................ca......................","...........................aa......................","...........................aaaaaaaaaaaaaa..........","...........................cccccfdfdaddaaa.........","...........................cffbbbbfbaaaaaa.........","...........................ffcccccfcacccca.........","...........................cdddffdfcadddcaa........","...........................dddddddddaaaaaga........","...........................mmmmmaaa..aaddd.........","......................................dda..........","...................................................","...................................................","...................................................","...................................................","...................................................","...................................................","...................................................","...................................................","...................................................","..................................................."],"legs":[{"top":26,"rows":["...............Ѕgbb................................","...............ЃІgbagb.............................","...............ЅІfgafc.............................","..............ЅІІggba..............................","..............ІІІggba..............................","..............ІІgggba..............................",".............ЅІІІggga..............................",".............ЅІІІgggb..............................",".............ЃІІІgggg..............................","............ЀЊІІadggb..............................","............ЀЊІЀЁaggb..............................","............ЀЅЃЅaafdea.............................","............ЀЅЃЅaafdfa.............................","............ЃЀІЀЀaggaa.............................","...........ЄІЃІЀ.dddge.............................","...........ІІІЄ..eggea.............................","...........ІІІЄ..gggg..............................","..........ЀІІІЀ..ggge..............................","..........ЀЊІЄ...kkge..............................","...........ЀІЄ...aage..............................","...........ЊІЀ....age..............................","..........ЊІІЀ....age..............................",".........ЀЊІЄ.....kkga.............................",".........ЀЃІЀЀ....agaa.............................","........ЀЀІЀІІЀЀ.aagagaa...........................",".........ЊЀЀІ..ЄЀkkagg.eea........................."]},{"top":26,"rows":["...............Іfgb................................","...............ЅІgbagc.............................","...............Ѓdggagc.............................","...............ЅІggba..............................","...............Іgggba..............................","...............Іgggb...............................","...............Іgggga..............................","...............Ѕfggga..............................","...............Њkggga..............................","...............Ѐaggga..............................","...............Ѐaagaa..............................","...............Ѕagdfa..............................","...............Ѐagdda..............................","..............ЄЃaagaa..............................","..............ІІddage..............................",".............ІІІІggga..............................","............ЀІІІgggga..............................","............ЀЀІІgggga..............................","............ЀІІЄakge...............................","............ЊІІ.aagga..............................","...........ЊІІЀ..age...............................","..........ЀЃІЄ...age...............................","..........ЀІЀЀ...akga..............................",".........ЀЀІЀІЀЀЀagaa..............................",".........ЊЊЀІІ.Єaagagaa............................","................kkagg.eea.........................."]},{"top":27,"rows":["...............Іgbaagc.............................","...............ЅІgbagc.............................","...............ЃІfgbfa.............................","................Ѕfgba..............................","................Іgggb..............................","................Іgggba.............................",".................Іgggb.............................",".................fgggg.............................","..................fggbЀ............................","..................dgabaЀ...........................","..................akffgЀ...........................","..................agddfЀ...........................",".................Іaaggg............................","................ІІddaaa............................","...............ЀІІeggga............................","...............ЀЊgggga.............................","..............ЀІІggge..............................","..............ЊІІkgge..............................","............ЀЊІІЀagga..............................","............ЀЃІЀ.agga..............................","...........ЀЀЂЀЀЀage...............................","...........ЀЊЀЀІakga...............................","................kgga...............................","...............aacaaa..............................","...............akaaggaaa..........................."]},{"top":26,"rows":["..................ІЁ...............................","...............Ёgbaag..............................","...............ЅІgbagc.............................","...............ЃЅfgbfa.............................","................Ѕfgbaa.............................",".................gggaЀ.............................",".................gggbЁЀ............................",".................gggbІЁ............................",".................fgggaЀЀ...........................","..................fgggaЅЀ..........................","..................dggbaЃІЀ.........................","..................aagaЅЅЀ..........................","..................afdfaЀЀ..........................","..................agffaЀ...........................",".................Ѐddgaa............................",".................egkga.............................",".................ggge..............................","................Ѐggge..............................","...............Ѐakgga..............................","..............ЀЃagga...............................","..............ЀІagga...............................",".............ЀЀІageЀ...............................",".............ЊЊkkgeЄЄЀ.............................","...............dgga................................","..............aacaaa...............................","..............akaaggaaa............................"]},{"top":26,"rows":[".................ЀІЂ...............................","...............ЁgbaІЀ..............................","...............ЅІgbagc.............................","...............ЃЅfgafa.............................","................kggbaa.............................",".................ggbaЁЀ............................",".................gggbІІЀ...........................",".................gggbІІЀЀ..........................",".................fggbaІЀЀ..........................",".................kgggaІЃЃЄ.........................",".................akggbІЃЅЀ.........................",".................aagaaaІІЀ.........................",".................agddeaЃЀ..........................",".................aaffgІЄ...........................",".................ddggaІЀ...........................","................eggkeІЄ............................","................ggggaЄ.............................","...............ggggeІЄ.............................","...............akggaЄ..............................","...............aageІЀ..............................","...............aggaІЀ..............................","...............ageЂЀЀЀ.............................","..............kkgeЀЀІІЀЀЀ..........................","..............dgga.................................",".............aacaaa................................",".............akaaggaaa............................."]},{"top":25,"rows":["...................Ђ...............................","...............ЁЁgІІЀ..............................","...............ЅІgbag..............................","...............Ѓdgbaga.............................","................fgbaga.............................","................gggaa..............................","................ggbaЁЀ.............................","...............gggbaІЁЀ............................","...............fggbІІІЁ............................","...............fgggaІІЀЀ...........................","..............adgggЀЀІЃЅЀ..........................","..............aafaaЀЀЅЃЅЀ..........................","..............afdfaaЀІІЀ...........................","..............afdfaaЃЀЊЄ...........................","..............aagaaЄІІІЀ...........................","..............dgke.ІІІІЀ...........................",".............eggga.ІІІЄ............................",".............gggga.ЊІІЀ............................","..............ggga.ЀІІЀ............................",".............akge..ЀІІ.............................",".............aage..ЀІЄ.............................","..............kga..ЊІІЀ............................","..............kga..ЊІІЀ............................",".............akga.ЀЀЂЀЀЀ...........................",".............agaa.ЀЊЀЀІІЀЀЀ........................","............aagagaa................................","............kkagg.eea.............................."]},{"top":26,"rows":["...............ІЁgІ................................","...............ЅІgbaЀ..............................","...............Ѓdgbagc.............................","...............Њggbagc.............................","................ggbaa..............................","...............gggba...............................","...............gggba...............................","...............fggbЁ...............................","...............gggbІЀ..............................","..............akggaІЀ..............................","..............akaabЄЀ..............................",".............agddeaЃЁЀ.............................",".............agddgaЅІЀ.............................",".............daaaaЀЀЀЀ.............................",".............egdgaІЃІЀ.............................",".............gggeaІІІЄ.............................",".............ggge.ІІІЄ.............................","............aggga.ІІІЄ.............................","............akge..ЀЊІЄ.............................",".............age...ЀІІ.............................",".............kga...ЀІІЀ............................","............akga....ЊІЄ............................","............kgga...ЀЃІЄЀ...........................","............agaa...ЀЀЂЀЀЀ..........................","...........aagagaaaЀЊЀЀІІЀЀЀ.......................","...........kkagg.eea..............................."]},{"top":26,"rows":["...............ІЁg.................................","...............ЅІgbaЀ..............................","...............Ѓdgbagb.............................","...............Њggbfga.............................","...............gggbaa..............................","...............gggba...............................","...............gggbЀ...............................","...............gggbЁ...............................","..............kgggaІЀ..............................","..............agggaЁЀ..............................",".............aafabЅЅЀ..............................",".............agdfaЃЃЀ..............................",".............afdfaЃЅЀ..............................",".............dagaaЀЀЄЀ.............................",".............ggkeЃІЃІ..............................","............ggggaЄІІІЄ.............................","............ggggaІІІІЀ.............................","...........aggge..ІІІЀ.............................","...........akge...ЊЊІЀ.............................","............age...ЀІІЀ.............................","............kga....ЊІЀ.............................","...........akga....ЀІЄ.............................","...........kgga....ЃІЄЀ............................","..........adgaa...ЀЀЂЀЀЀ...........................",".........aagaggaa.ЀЊЀЀІІЀЀЀ........................","..........kaag..ea................................."]},{"top":26,"rows":["...............ІЁg.................................","...............ЅІgbaЀ..............................","...............Ѓdgbag..............................","...............Ѕggbfga.............................","...............gggbaa..............................","...............gggba...............................","..............dgggaЀ...............................","..............fgggaЀ...............................","..............dgggaІ...............................",".............aaagaІЁ...............................",".............aagaaІЀ...............................","............fafdfaЃЅЀ..............................","............fgddgaЃІЀ..............................","............ddaaaЀЀЀЀ..............................","............egdgaЃЃІЄ..............................","...........gggge.ІІІЀ..............................","...........ggggaІІІІЀ..............................","...........kgge..ІЅІЀ..............................","...........agga..ЊІІЀ..............................","...........kgga..ЀЀІЀ..............................","...........kga....ЊІЄ..............................","..........akga....ЀІЄ..............................",".........akgga....ЀІІЀ.............................",".........aacaa....ЀІЀЀ.............................","........akaagggaaЀЀІЀІЀЀ...........................",".................ЊЊЀІІ.ЄЄЀ........................."]},{"top":26,"rows":["...............Іfgb................................","...............ЅІgbagc.............................","...............Ѓdgbagc.............................","...............ЅІggba..............................","...............Іgggba..............................","...............Іgggb...............................","...............Іgggb...............................","...............Ѕfggba..............................","...............Њkggga..............................","...............Ѐkggba..............................","...............Ѐaagba..............................","...............Ѐafdga..............................","...............aaddfa..............................","...............ddaga...............................","..............gggddЄ...............................",".............gggkeaЄ...............................","............akgggeІЄ...............................","............aaggaІІЄ...............................","............aggaЊІІЄ...............................","............aggaЀЀІЄ...............................","...........kkga..ЊІЄ...............................","..........adge...ЀІЄ...............................","..........agaa...ЊІІЀ..............................",".........aagagaaaЀІЀЀ..............................",".........kkagg.eeaІЀІЀЀ............................","................ЊЊЀІІ.ЄЄЀ.........................."]},{"top":27,"rows":["...............Іgbaagc.............................","...............ЅІgbagc.............................","...............ЃІfgbfa.............................","...............ЊІfgba..............................","................Іgggb..............................","................Іgggba.............................","................ІІgggba............................","................ЅІІgggb............................",".................ЅІfggba...........................",".................ЃІaagaa...........................",".................ЀЊagffe...........................",".................ЀІagddea..........................",".................gegagga...........................","................ggggkaa............................","...............aggggea.............................","...............akggea..............................","...............kggaІЀ..............................","..............kggaІІЀ..............................","............akggeЀІЄ...............................","............ddgaaЊІЄ...............................","...........aacaaaЊІЀ...............................","...........akaaggaaa...............................","................ЊІІЀ...............................","...............ЀЀЂЀЀЀ..............................","...............ЀЊЀЀІІЀЀЀ..........................."]},{"top":26,"rows":["....................ca.............................","...............Іgbbagc.............................","...............Ѕdgbafa.............................","...............ЃІfggba.............................","...............ЊІІggba.............................","................ІІgggba............................","................ІІggggb............................","................ІІІggggb...........................","................ЅІІІgggba..........................",".................ЅІІkaaga..........................",".................ЃІЀaagdfa.........................",".................ЀЅЅЅkgdde.........................",".................ЀЅЃmdagga.........................",".................ЀІgggkfa..........................",".................Ѓggggea...........................","................Єakggea............................","................Іaggga.............................","................akgea..............................","...............kkgea...............................","..............adggaЀ...............................","..............agaaЀ................................",".............aagagaa...............................",".............kkaggЀeea.............................","...............ЊІІЀ................................","..............ЀЀЂЀЀЀ...............................","..............ЀЊЀЀІІЀЀЀ............................"]},{"top":26,"rows":["...................gca.............................","...............ІЁbaaga.............................","...............Ѕfggcfa.............................","...............ЃІdggba.............................","...............ЊІІgggba............................","................ІІggggba...........................","...............ІІІІggggba..........................","................ІІІЁgggga..........................","................ЅІІЁЀgggba.........................","................ЊІІІЀdagffa........................","................ЀЊІІЁaagdde........................",".................ЀЅІЀdaaffa........................",".................ЀЅЃЅegdaa.........................","................ЀЀІЅggggaa.........................","................ЃЃЀІgggea..........................","................ЄІЊaggga...........................","................ІІІagga............................","...............ІІІЄkge.............................","...............ЊІІagga.............................","...............ЀЊakge..............................","...............ЀІagga..............................","...............Њaacaaa.............................","..............ЀЊakaaggaaa..........................","..............ЊІІЀ.................................",".............ЀЀЂЀЀЀ................................",".............ЀЊЀЀІІЀЀЀ............................."]},{"top":25,"rows":[".....................a.............................","...............Іgbaagc.............................","...............ІІgbafa.............................","...............ЅІfggca.............................","...............ІІЁggba.............................","..............ІІІЁgggba............................","..............ІІІЁggggb............................","..............ІІІЁЀgggga...........................","..............ЅІІЁ.fgggba..........................","..............ЅІІІ..dgaba..........................","..............ЃІІІ..aagfea.........................","..............ЀЀЀЁЀ..afdfa.........................",".............ЀЀЅЅЄ...agfga.........................",".............ЀІЃЃІ...daaa..........................",".............ЀЀІІЀ..gggge..........................",".............ЃЃЀЃЀ..gggga..........................",".............ЄІІЄ..aggga...........................",".............ІІІЄ..akgga...........................",".............ІІІЄ...kge............................",".............ЊІІЀ...kge............................",".............ЀІІЀ..akga............................",".............ЀІІ...kgga............................",".............ЀІЄ...dgga............................",".............ЊІЄ..aacaaa...........................","............ЀЊІЄЀ.akaaggaaa........................","............ЀЀЂЀЀЀ.................................","............ЀЊЀЀІІЀЀЀ.............................."]},{"top":26,"rows":["...............Ѕgba................................","...............ЅІgbagc.............................","...............ЅІfgafa.............................","...............ІІggbaa.............................","..............ІІІggba..............................","..............ІІІgggb..............................","..............ІІІgggb..............................","..............ІІІfggba.............................","..............ЅІІkggga.............................",".............ЀЊІІakggb.............................",".............ЀЊІЀaafaa.............................",".............ЀІЃЅagddf.............................",".............ЀЅЃЅagddg.............................",".............ЀІІЀЀaaaaa............................",".............ЃЃІЄ.dddga............................","............ЄІІІЀ.eggea............................","............ІІІІЀ.gggea............................","............ІІІЄ..gggga............................","............ЊІІЀ..akgga............................","............ЀІІЀ...agga............................","............ЀІІ....akga............................","............ЀІЄ.....kge............................","............ЊІЄ.....kga............................","...........ЀЊІЀЀ...aagaa...........................","...........ЀЀЂЀЀ...aagagaa.........................","..........ЀЊЀЀІІІЀЀЀkagg.eea......................."]},{"top":26,"rows":["...............Ѕgba................................","...............ЅІgbagc.............................","...............ЅІfgafa.............................","..............ЅІІggba..............................","..............ІІІggba..............................","..............ІІІgggb..............................","..............ІІІgggb..............................",".............ЅІІІfggb..............................",".............ЊІІІfggga.............................",".............ЀІІІdggbb.............................",".............ЀЅЀЁaafea.............................","............ЀІЃЃЄagdfa.............................","............ЅІЃЃІagdda.............................","............ЃЀЀЀЀfagga.............................","............ЄІЃІЀ.ddka.............................","............ІІІЄ..ggke.............................","............ІІІЄ..ggga.............................","...........ЀІІІЀ..ggge.............................","...........ЀЊІЄ...kgge.............................","...........ЀІІЀ...aage.............................","...........ЀІЄ.....aga.............................","...........ЊІЄ.....age.............................","..........ЀЊІЄ.....kgga............................","..........ЀЃІЀЀ....adgaa...........................",".........ЀЀІЀІІЀЀ.aagaggaa.........................","..........ЊЀЀІ..ЄЀakaag..ea........................"]},{"top":27,"rows":["...............Іgbaagc.............................","...............ЅІgbagc.............................","...............ЃІfgbfa.............................","...............ЅІfgba..............................","...............ІІgggb..............................","...............ІІgggba.............................","...............ІІІgggb.............................","...............ЅІІfggga............................","...............ЊІІkggga............................","...............ЊІІakgab............................","...............ЀЀІaaffea...........................","...............ЀІЃЅafdfa...........................","...............ЀЅЃЅagfga...........................","..............ЌЃЀЀЀddaa............................","..............ЄІЃІЀggge............................",".............ІІІЊЄgggge............................",".............ІІЅІЀ.ggga............................","............ЀЊІІЄ.akgga............................",".............ЀІЄ..aage.............................",".............ЊІЄ...kge.............................","............ЊІЄ....kga.............................","...........ЀЊІЄ...akga.............................","...........ЃІІЀ...kgga.............................","..........ЀЀЂЀЀЀ.aacaaa............................","..........ЀЊЀЀІІІakaaggaaa........................."]},{"top":32,"rows":["...................a...............................","..................gga..............................","..................afa..............................","...............ІЁbcbcaa............................","...............Ѕgggggbbaba.........................","...............ЃІdfgggggggaaa......................","................ІІІЁgggggagfba.....................","................ІІІЁЀ.fffagddf.....................",".................ІІІЁ...ddgffa.....................",".................ІІІІЁ..egdaa......................",".................ЃЅІІЁЀggggga......................","..................ЊЅЀЀЀggfga.......................",".................ЄЃЀЅЅakfga........................","..............ЀІІІІЀІЃagge.........................",".............ЀЀІІІІЀІЅagga.........................","..........ЀЀЀЊІІІІІЄЀakga..........................",".........ЀЊЊІІІЄЄЀЀЀakgea..........................","........ЃІІІЄЀЀ.....ddga...........................",".......ЀЀЂЀЀЀ......aacaaa..........................",".......ЀЊЀЀІІЀЀЀ...akaaggaaa......................."]},{"top":28,"rows":["....................ga.............................","...............ІЁbaagc.............................","...............Ѕfggbfa.............................","...............ЃІdggba.............................","...............ЊІІggbba............................","................ІІgggba............................","................ІІggggga...........................","................ІІІggggga..........................","................ЅІІІfgggb..........................",".................ЅІІkdagfa.........................",".................ЀІЀЀaafdfa........................",".................ЀІЅЅaadfg.........................","................ЃЊІЃЃddaaa.........................","................ЄЃІІЅeggga.........................","...............ІІІЀЀgggge..........................","..............ІІІЊІЀgggga..........................",".............ЀЊІІІЄ.kgge...........................",".............ЀЀІІЀ..agga...........................",".............ЊІІЀ...kga............................","............ЊЊІЀ...akga............................","..........ЀЊІІЄ....kgga............................","..........ЀІІЀЀ...adga.............................",".........ЀЀЂЀЀЀ...aacaa............................",".........ЀЊЀЀІІЀЀakaagggaa........................."]},{"top":29,"rows":["....................b..............................","...................gga.............................","...............ІЁbaafa.............................","...............Ѕgggbba.............................","...............ЃІdgggba............................","...............ЊІІfgggba...........................","................ІІІggggga..........................","................ІІІЁgggggb.........................",".................ІІІЁgggabaa.......................",".................ЅІІІЀkagdfe.......................",".................ЊІІЀЁaagfdf.......................",".................ЀЀЀЊЀЀdagga.......................",".................ЃЀЅЃЃeggga........................","................ІЌЀІЃЅgggea........................","...............ІІІЊЀЀgggga.........................","..............ЀІІІЊЄЄkgge..........................",".............ЀЀІІІЄЀ.agga..........................",".............ЀІІІЄ...kge...........................","............ЊІІЄЀ...kgga...........................","..........ЀЊІІЄ....akge............................","..........ЃІІЀ.....dgga............................",".........ЀЀЂЀЀ....aacaaa...........................","........ЀЊЀЀІІІЀЀЀakaaggaaa........................"]},{"top":31,"rows":["...................ca..............................","..................agg..............................","...............ІЁbaafa.............................","...............Ѕggggbba............................","...............ЃІdfgggbaa..........................","................ІІІggggggaa........................","................ІІІЁggggggbg.......................","................ІІІІЀffgaagfa......................",".................ІІІІЀ.dfgddf......................",".................ЃІІІІЀ.dagfa......................","..................ЊЀЀЁЀegdaf.......................","..................ЀЀІІЅgggga.......................",".................ЄЃЊЃЃggfge........................","...............ІІІІЀІakgge.........................","..............ЃІІІІЊЀЀagea.........................",".............ЀЀІІІІЄЀagge..........................","..........ЀЀЊЊІІЄЀЀ..kge...........................",".........ЀЃЊІІЄЀ....kkga...........................",".........ЃІІІЄ.....adgga...........................","........ЀЀЂЀЀЀ.....aacaa...........................","........ЀЊЀЀІІЀЀ..akaagggaa........................"]}]},
    b3: {"height":48,"walk":16,"bob":[1,1,0,0,0,1,1,1,1,1,0,0,0,1,1,1],"kneelDrop":7,"cx":19,"muzzle":[9,-28],"pal":{"a":"#3d3435","b":"#58504d","c":"#77676c","d":"#67575e","e":"#88787d","f":"#262121","g":"#4b3f43","h":"#afaca8","i":"#998589","j":"#653e24","k":"#3e2517","l":"#78564d","m":"#875839","n":"#53331d","o":"#5e1e1d","p":"#ab2728","q":"#151614","r":"#774729","s":"#ae744d","t":"#c28658","u":"#a16940","v":"#644a39","Ѐ":"#292324","Ё":"#3c3634","Ђ":"#514649","Ѓ":"#463b40","Є":"#5c5255","Ѕ":"#1a1616","І":"#332b2e","Ї":"#777572","Ј":"#685a5d","Љ":"#452a18","Њ":"#2a1910","Ћ":"#523a34","Ќ":"#5c3c27","Ѝ":"#382314","Ў":"#401414","Џ":"#741b1b","А":"#0e0f0e","Б":"#51301c","В":"#764f34","Г":"#845b3c","Д":"#6d472c","Е":"#443227"},"upper":["...............aaa...................","..............aadeb..................","..............aadeca.................","..............ffafcb.................","..............aaagcfa................","..............ffabcca................","...............ffabfa................","..............fffffff................",".............fgfafff.................","...........ablmcfbaa.................","...........bcbjfcffbn................","..........afbakfbcbbb................","..........fffffacbbpa................",".........ajfffaaabbba................",".........fjaffaaabbaaa...............","........afkf..ffabafaa...............","........abfk..ffafffff...............","........abfbaaffaaaff................",".........ffaacafqfaaa................","...........faafbbffff................",".............fffbbff.................","...............ffff..................","..............ffafff.................",".............kkaaaaa.................","............jjmbfbbfj................","............jjkbfaafa................"],"gun":[".....................................",".....................................",".....................................",".....................................",".....................................",".....................................",".....................................",".....................................",".....................................",".....................................",".....................................",".....................................",".....................................",".....................................",".....................................",".....................................",".....................ff..............",".....................fff..ff.........",".....................fabdfaff........",".....................ffaaffaf........",".....................ffffaff.........",".....................ffff............",".....................................",".....................................",".....................................","....................................."],"legs":[{"top":22,"rows":["..............Ѕ......................",".............ЀЀЅ..bff................",".............ЅЅЀ..afak...............","............ЅЀЀЀ..ffaa...............","............ЅЀЀЁ..faba...............",".............ЀЀЁ..aaab...............",".............ЅЀЅ...aaf...............",".............ЀЀЅ...faa...............",".............ЅЅЀ...ffc...............","............ЊЉЉЉ...kjsk..............","............ЊЉЊЊ..kjskk..............","............ЅЅЊЊ....fkk..............","............ЀЀЅ.....aaf..............","...........ЀЁЀЅ....faaf..............","...........ЅІЀЅ....abaf..............","...........ЅЅЁЀ....faba..............","............ЅЁЀ....bfb...............","............ЀЅ......fb...............","...........ЅЀЀ......ab...............","...........ЊЁЀ.....fab...............","..........ЊЊЊЅ.....kkf...............","..........ЊЊБЋ.....krck..............","..........ЅЊЊЅЀ....fkfa..............","..........ЀЀЀЀЀЀ...aaaaa.............","..........ЀЀЅЀЀЁ...aaaaaf............",".............ЅЅЅ......aff............"]},{"top":22,"rows":["...................b.................",".............ЀЅЉ..aff................",".............ЅЅЀ..ffak...............",".............ЅЅЀ..ffaa...............",".............ЅЀЀЅ.fabf...............",".............ЀЀЀЁ.faab...............","..............ЅЀЅ..aaf...............","...............ЅЀЀ.faf...............","...............ЊЉВЊffc...............","...............ЊЉЊЊkjs...............","...............ЊЅЊЊjskk..............","...............ЅЀЅЅkkk...............","..............ЁЀЀЅ.aaf...............",".............ЅЀЀЃ..fab...............",".............ЅЅЁЀ.abad...............",".............ЀЁЀ..fabb...............",".............ЀЁЅ...fba...............","............ЊЀЀ....fbf...............","...........ЊЊЅ.....aaa...............","...........ЊЊЅЉ....faa...............","...........ЊЊЅЊ....kff...............","...........ЅЀЅЀЀ..kjvl...............","...........ЀЅЀЀЀ..fkff...............","............ЀЀЀЅЅ.afaaaa.............","..................aaaaaf.............",".....................fff............."]},{"top":24,"rows":["..................aff................",".............ЀЅЀ..afa................",".............ЀЅЀЀ.ffaa...............",".............ЅЅЀЁЁfaab...............","..............ЅЀЀЀaaab...............","...............ЀЀЀЂaaf...............",".................ЅЀfaaa..............","..................ЀЅfff..............",".................ЅЀЀkjs..............","................ЅЁЀknkk..............","................ЅЀЀaakk..............","................ЅЁЁfaaf..............","................ЁЀabad...............","..............ЅЀЀ.fgab...............","..............ЊЁЀ.bfba...............",".............ЊЅЅ...bb................","............ЊЉЕЋ...aa................","............ЅЊЅЅ..faa................","............ЀЅЀЀЀkkf.................","............ЀЀЀЀЀkjcj................","...............ЅЅkkfk................",".................fabaa...............",".................afaaaa..............","..................aaaff.............."]},{"top":24,"rows":["..................aff................",".............ЅЅЀ..ffa................",".............ЀЅЀЀЅffaa...............","..............ЅЅЀЁfabf...............","...............ЅЀЀЀaabЉ..............","...............ЀЀЅЀaafЊЊ.............","...................faaЊЊ.............","...................ffkЅ..............","..................Ѐkssk..............",".................ЅЅkkmk..............","..................ЅЃfk...............","..................faaf...............",".................Ѐaada...............","................Ѕfaba................","................ЊЊfba................","...............ЊЉЂЂb.................","...............ЅЊaaa.................","...............ЅЀfaa.................","...............ЀkkfЀЁ................","................kucjЅ................","................kkfk.................","................fabaa................","................aaaaaa...............","................aaaaff..............."]},{"top":23,"rows":["...................b.................","..................aaa................",".............ЅЀЀ..ffa................",".............ЀЅЁЀЀffaa...............","..............ЅЅЀЀfabf...............","...............ЅЀЀaabbВ..............","................ЅЀfaafЊЊ.............","...................aaaЊЊ.............","..................kfkaЅ..............","..................kjskЅ..............","..................nnkkЅ..............","..................akkЀ...............",".................aaafЀ...............","................abadЁЀ...............","................ffbaЁ................","................bfbaЅ................",".................fbЊЅ................","................aaaБЋЊ...............","................faaЊЅЀ...............","...............kkfЀЀЀЀЀ..............","...............kucЀЅЀЀЁЅ.............","...............krfk..ЀЅ..............","...............faaa..................","..............aaaaaa.................","...............afaaff................"]},{"top":22,"rows":["...................bf................","...................afj...............",".............ЀЅЀ..ffak...............",".............ЅЅЀЀffaa................",".............ЅЅЀЁaaaa................","..............ЅЀЀЁaab................","...............ЀЀЀfab................","................ЅЀfaa................",".................kkkВЊ...............","................kjjjkЊ...............","................kknkkЅ...............",".................aakЀЅ...............","................faafЀЃ...............","...............abadЁЁЁ...............","...............fgbbЀЅЁ...............","................fbaЀЅЁ...............","................fb..ЀЁ...............","...............fba..ЀЀЀ..............","...............ab...ЊЊЅ..............","..............kkf..ЊЉДЂ..............","..............kjcj.ЅЊЊЅЀ.............","..............fkfa.ЀЀЀЀЀЀ............","..............fabaaЀЀЅЀЀЁ............","..............aaaaaa..ЅЅЅ............","................aaff.................","....................................."]},{"top":22,"rows":["...................af................",".............ЁЅЉ...afj...............",".............ЀЅЀ..ffak...............",".............ЅЅЀ.aaaa................",".............ЅЅЀЅaaaa................",".............ЅЀЀЀЁaab................","..............ЀЀЀЅaa.................","...............ЅЀЀaa.................","................kkmk.................","................kjsj.................","................Њnkkk................","................aafkЅ................","................aafЀЀ................","...............aadaЀЀЅ...............","..............ffabaЀЁЁ...............","...............fbaЅЀЃЀ...............","...............ab..ЀЅЁ...............","..............aaa...ЀЀЀ..............","..............fa....ЅЊЅ..............",".............kkf....ЊЉЂЉ.............",".............kjcj...ЅЊЅЀ.............",".............kkfa...ЀЀЀЀЀ............",".............fabaa..ЀЀЀЀЀЀ...........",".............aaaaaa....ЅЅЅ...........","...............aaff..................","....................................."]},{"top":22,"rows":["...................af................",".............ЁЅЉ...afj...............",".............ЀЅЀ..ffak...............",".............ЅЅЀ.faaa................",".............ЅЀЀЅfaaa................",".............ЅЀЀЀfabb................","..............ЀЀЀaaf.................","...............ЅЀЀab.................","................kmmf.................","................jmsk.................","................kkkk.................","...............aaafЅ.................","..............afaaЀЅ.................","..............fbadЀЀЃ................","..............fabaІЀЁЀ...............","..............ffaaЅЅЁ................","..............fb..ЁЅЁЅ...............",".............faa....ЀЀ...............",".............kba....ЊЊЅ..............","............kkff...ЊЉДЂ..............","............krfk...ЅЊЊЅЀ.............","............faaa...ЀЀЀЀЀЀ............","...........aaaaaa..ЀЀЅЀЀЁ............","............afaaff....ЅЅЅ............",".....................................","....................................."]},{"top":22,"rows":["...................af................",".............ЁЅЉ...afj...............",".............ЀЅЀ.fffak...............",".............ЅЅЀ.faaa................",".............ЅЀЀЅfaaa................",".............ЅЀЀЁfab.................","..............ЅЀЀfaf.................","...............ЅЀfab.................","...............kjjjf.................","...............kjssk.................","...............Њfkkk.................","...............fafЀЅ.................","..............baafЀЅ.................",".............fggdЅЀЃ.................",".............ffbaЁЀЁЀ................",".............abbaЅЅЁ.................",".............abf..ЅЁЅ................","............faa....ЀЀ................","...........kkfa....ЀЀ................","...........kkfj....ЊЅЅ...............","...........kkfk...ЊЊЅЋ...............","...........fafaa..ЅЀЀЀЀ..............","...........afaaa..ЀЅЀЀЀЀ.............","............aaaff..ЀЀЀЅЅЅ............",".....................................","....................................."]},{"top":22,"rows":["...................af................",".............ЀЅЉ...afj...............",".............ЅЅЀ.fffak...............",".............ЅЅЀ.faaa................",".............ЅЀЀЅfaaa................",".............ЀЀЀЁfab.................","..............ЅЀЅfaf.................","...............Ѕkfab.................","...............kjmjf.................","...............kjms..................","...............Њfkkk.................","...............faff..................","..............baafЅ..................",".............faadЀЀЀ.................",".............ffbaЁЀЀ.................",".............abaaЀЀЀ.................",".............aaf.ЅЅЀ.................","............kaa...ЀЁ.................","...........kkf....ЀЁ.................","...........kkfj...ЅЁЅ................","...........kkfk...ЊДЂЉ...............","...........fafaa..ЊЊЅЀ...............","...........afaaa..ЅЀЀЀ...............","............aaafffЀЅЀЀЁЅ.............","....................ЀЀЅЅ.............","....................................."]},{"top":24,"rows":[".............ЀЅЉ..bff................",".............ЀЅЀ..afa................",".............ЅЅЀ..ffaa...............",".............ЅЀЀЅ.faab...............",".............ЀЀЀЁ..aab...............","..............ЀЀЅ..faaf..............","...............ЅЀЀ..fabm.............","...............ЅЅЊ...kjj.............","...............ЊЌЉЉ.akmss............","...............ЊЉЊffaakkk............","...............ЊЍffbadkf.............","................Ѕafaaf...............","................Ѕbbaa................","..............kfaaa..................","..............ukaaЁЀ.................",".............kfcfЅЁ..................","............kjvl.ЅЁ..................","............fkff..ЀЀ.................","............afaaaaЊЅ.................","............aaaaaffЂЉ................","...............fffЊЅЊ................",".................ЅЀЁЀЀ...............",".................ЀЅЀЀЀЀ..............","..................ЀЀЀЅЅ.............."]},{"top":24,"rows":[".............ЀЅЉ..bf.................",".............ЀЅЀ..afa................",".............ЅЅЀ..affa...............",".............ЅЀЀЅ..faaf..............",".............ЀЀЀЁ..faaaf.............","..............ЀЀЅ...aaafk............","...............ЅЀЀ....fkjss..........","...............ЅЊЊ....aankk..........","..............ЊЊЉВ...aaafkk..........","..............ЊЉВЊЊ.agadfk...........","...............ЊЅЊЅaaadd.............","................ЀЀЅffba..............","...............ЅЀfaaa................","...............Ѕkkaa.................","...............Ѕkff..................","...............kjcc..................","...............fkff..................","...............faaaa.................","...............aaaaab................","................ЊДaff................","................ЊЊЅЊ.................","................ЅЀЁЀЀ................","................ЀЀЀЀЀЀ...............","................ЀЀЀЀЅЅ..............."]},{"top":24,"rows":[".............ЀЅЉ...f.................",".............ЀЅЀ..bfak...............",".............ЅЅЀ..aafaa..............",".............ЅЀЀЅ..ffabb.............",".............ЀЀЀЁ...aaabf............","..............ЀЀЅ...aaaabjj..........","...............ЅЀЀ.....afnkk.........","...............ЅЅЊ.....fffkk.........","...............ЊЉВЉ...aaaafk.........","...............ЊЍЊЊ..bgadf...........","................ЅЊЅ..ffba............","...............ЀЀЀЅ..ffaa............","...............ЅЀЃЀ.aaf..............","...............ЅЀЁЀfaa...............","...............ЅЀЁЀjfa...............","................ЅЁkkfj...............","................ЁЀkrlk...............","................ЀЀfkfa...............","...............ЅЀЀaaaaa..............","...............ЊДЂafaabf.............","...............ЊБЅЊ..af..............","...............ЅЀЀЀ..................","..............ЀЀЀЀЀЀ.................","...............ЀЅЀЀЅЅ................"]},{"top":23,"rows":[".............ЀЅЉ...f.................",".............ЅЅЀ..bfak...............",".............ЅЅЀ...ffa...............","............ЅЀЀЁ...faaf..............",".............ЀЀЀ...faaaf.............",".............ЅЀЀ....aaaba............",".............ЅЀЀ......fakk...........","..............ЅЅЀ......knks..........",".............ЊЌВЉ......kfkk..........",".............ЊЉЊЊЊ....aaaf...........","..............ЅЊЊ.....faaf...........","..............ЀЀЅ.....gbd............","..............ЀЀЅ....fabb............",".............ЀЁЀЃ.....fbb............",".............ЅЅЀЁ.....ba.............","..............ЅЅЀ....faa.............","...............ЁЅ...kkf..............","...............ЀЀ...kkf..............","..............ЅЀЀ..kjuc..............","..............ЊЊЅ..fkkfa.............",".............ЊЊБЋ..aaaaaa............",".............ЅЊЊЅЀ.aafaab............",".............ЀЀЀЀЀЀ...fff............",".............ЀЀЅЀЀЁ..................","................ЅЅЅ.................."]},{"top":22,"rows":[".............Ё.......................",".............ЀЅЅ..bff................",".............ЅЅЀ..afak...............",".............ЅЅЀ..ffaa...............","............ЅЀЀЁ..faab...............",".............ЅЀЁ..aaab...............",".............ЅЀЅ...aaf...............",".............ЅЀЀ...faa...............",".............ЅЅЊЀ...ffa..............",".............ЊЌЉЊ...kjjk.............",".............ЉЉЊЊ..kjjkk.............",".............ЊЊЊ....kfkk.............",".............ЀЀЅ....aaf..............",".............ЅЀЁ....faba.............","............ЀЁЀЃ....abaf.............","............ЅЀЁЁ....faba.............",".............ЅЁЀ....bfba.............",".............ЅЁЅ......ba.............",".............ЀЀЀ......aa.............",".............ЅЀЀ.....faf.............",".............ЊЅЅ.....kucj............","............ЊЉЕЋ.....kkfa............","............ЅЊЅЅ.....faaa............","............ЀЅЀЀЀЀ..fafaabf..........","............ЀЀЀЀЀЅ.....aaff..........","...............ЅЅЅ..................."]},{"top":23,"rows":[".............ЀЅЅ..bff................",".............ЅЅЀ..afak...............",".............ЀЀЀ..ffaa...............","............ЅЀЀЁ..faab...............",".............ЀЀЁ..aaab...............",".............ЀЀЅ...aaf...............",".............ЅЀЀ...faa...............",".............ЅЅЂ....ffa..............","............ЊЊЌВ...kmsk..............","............ЊЉВЊЊ..kjkk..............",".............ЊЊЊ....fkk..............",".............ЀЀЅ....aaf..............","............ЅЀЀЅ....fab..............","............ЀЀЀЅ...abad..............","............ЅЀЁЀ...ffab..............","............ЁЅЁ.....ffa..............",".............ЁЁ......fb..............",".............ЀЀ......ab..............","............ЅЀЀ......fb..............","...........ЊЊЅЅ.....kkfj.............","...........ЊЉЂЊ.....kjck.............","...........ЅЊЅЀ.....fkfa.............","...........ЀЅЀЀЀ....afaaa............","...........ЀЀЀЀЀЅ...aaaaaf...........","..............ЅЅЅ......fff..........."]},{"top":23,"rows":[".............ЁЅ......................",".............ЀЀЅ..bff................",".............ЅЅЀ..afa................","............ЅЀЀЀ..ffaa...............","............ЀЀЁЁ..faab...............",".............ЀЀЁ..faab...............",".............ЀЀЅ...aaf...............","............ЅЀЀЀ...faaa..............","............ЊЌЅ.....fff..............","...........ЊЉВВ....kkjs..............","............ЍЊЊЊ...kknkk.............","...........ЀЅЊЊ....afkk..............","...........ЅЀЅ.....faaf..............","..........ЀЁЀЃ....abad...............","..........ЅЀЁЀ....fgab...............","..........ЁЅЁЀ.....fbb...............","..........ЅЅЁ......bb................","..........ЀЁЀ......aa................","..........ЅЀЀ.....faa................",".........ЊЊЅ.....kkf.................",".........ЊДЂ.....kjcj................",".........ЊБЅЊ....kkfk................",".........ЅЀЀЀ....fabaa...............","........ЀЀЀЀЀЀ...afaaaa..............",".........ЀЅЀЀЅЅ...aaaff.............."]},{"top":31,"rows":[".............ЁЅ......................",".............ЀЅЀ...jak...............",".............ЅЅЀ..fffaaabfjjs........",".............ЅЀЀЀ..afaaaaakjkj.......",".............ЅЀЀЁ...faaaaaafkk.......","..............ЀЀЅ.....a.aaaffk.......","...............ЀЀЊЉ....faadff........",".............ЅЅЅЀЉЉ....ffbf..........","...........ЀЀІЀЀЅЊЊВ...abb...........",".........ЅЀЅЅЁЀЀЀЊЊ...aaa............",".......ЉЊЀЀЁЁЁЀЀЅЊЊ..kab.............","......ЊЅЅЁЀ.........kjf..............",".....ЊЉЂЂ...........kuf..............",".....ЊЊЅЊ..........kkrl..............",".....ЅЀЁЀЀ.........faaaa.............",".....ЀЅЀЀЀЀ........aaaaaa............","......ЀЀЀЅЅ.........afaaff..........."]},{"top":25,"rows":[".............Ё.......................",".............ЀЅЉ...fa................",".............ЅЅЀ..afak...............",".............ЅЅЀ...faa...............",".............ЅЀЀЅ..faaf..............",".............ЀЀЀЁ..faabf.............",".............ЅЀЀЅ....aaa.............","..............ЅЀЀ....fakj............","...............ЉЉЉ....jnjk...........","..............ЊЍЉВ....akkk...........","..............ЀЅЉЊ....aafk...........","............ЀЀЀЀЅ...faaaf............","............ЅЀЃЅ....fgbd.............","...........ЀЅЁЀ.....bfba.............","...........ЀЁЁ......aba..............","..........ЅЀЁ.......ab...............",".........ЊЀЀЀ......aaa...............","........ЊЉЅЅ......kkf................","........ЊДЅЉ......kuc................",".......ЊЊБЋ.......krfk...............",".......ЅЀЀЀЀ......faaa...............",".......ЀЀЀЀЀЀ....aaaaaa..............","........ЀЅЀЀЅЅ....afaaff............."]},{"top":27,"rows":[".............ЁЅ......................",".............ЀЅЀ...f.................",".............ЅЅЀ..bfbk...............",".............ЅЀЀЀ..ffaf..............",".............ЅЀЀЀ..ffaaf.............",".............ЀЀЀЁ...aaaafk...........","..............ЅЀЂЀ....fakjjs.........","...............ЅЉЉ.....ffnkk.........","...............ЅЍЉЉ....aafkk.........",".............ЀЅЀЅЊЊ...abaff..........","............ЅІЀЀЅЊЊ...ggaf...........","............ЅІЀЀЅЅ...bfbb............","...........ЅЅЁЁ.......fb.............",".........ЅЀЁЅЀ......fab..............","........ЊЊЁЁ........aba..............","........ЊЅЅ........jff...............",".......ЊДЂЉ........jcf...............",".......ЊЊЅЊ.......kkfl...............",".......ЅЀЁЀЀ......faaaa..............",".......ЀЀЀЀЀЀ.....afaaaa.............",".......ЀЀЀЀЅЅ......aaafff............"]},{"top":29,"rows":[".............ЁЅ......................",".............ЀЅЀ...fa................",".............ЅЅЀ..bffaa..............",".............ЅЀЀЀ..afabbf.k..........",".............ЅЀЀЁ...faaaakjss........",".............ЀЀЀЁ....afaaanms........","..............ЅЀЂЊ......fafkk........","...............ЅЀЉЌ....fbaff.........",".............ЀЅЀЅЍВ...faadf..........","............ЅІЁЀЀЊЊЉ..aaaa...........","............ЅЀЀЃЅЅЊ...fba............",".........ЅЀЅЁЁЁЅ.....faa.............","........ЊЅЀЁЅЀ......kaba.............",".......ЊЅЅЀ.........kfa..............",".......ЉЂЅ.........kucj..............","......ЊЊЅЋ.........kkfk..............","......ЅЀЀЀЀ........fabaa.............","......ЀЅЀЀЀЀ.......aaaaaa............",".......ЀЀЀЅЅЅ......aaaaff............"]}]},
    clone: {"height":50,"walk":16,"bob":[1,1,0,0,0,1,1,1,1,1,0,0,0,1,1,1],"kneelDrop":14,"cx":16,"muzzle":[14,-30],"pal":{"a":"#27292d","b":"#b0b9be","c":"#d9dddd","d":"#e5e8e9","e":"#cad1d6","f":"#f7f8f7","g":"#869197","h":"#929ea2","i":"#383939","j":"#454743","k":"#a0aaae","l":"#5e7075","m":"#6d7a81","n":"#546066","o":"#bdc5c9","p":"#4b5258","q":"#676d5d","r":"#7a858c","s":"#7a7367","t":"#5a5745","α":"#2f6cc0","β":"#1d4482","Ѐ":"#1b1c1f","Ё":"#787e81","Ђ":"#949696","Ѓ":"#9c9e9e","Є":"#898e92","Ѕ":"#a8a9a8","І":"#5b6367","Ї":"#636b6e","Ј":"#262727","Љ":"#2f302e","Њ":"#6d7476","Ћ":"#404c50","Ќ":"#4a5358","Ѝ":"#394145","Ў":"#818689","Џ":"#33383c","А":"#464a3f","Б":"#535a5f","В":"#534e46","Г":"#3d3b2f","Д":"#204983","Е":"#142e58"},"upper":["..............aaaaa.....................",".............abdαβαa....................",".............bbbαααda...................",".............babαααcc...................","............abaaaaaaa...................","............albaaacda...................","............abbacddfa...................","...........abcboddcda...................","............mccbdccdda..................","............aagcddcpdd..................",".........abcagagbaaaab..................",".........βαααagaaaaaac..................","........aβαααicdddffada.................","........aβααaicdddffada.................","........acfαaaddddfffaa.................","........aaafahcccckffaa.................","........nbffahhhcccbbia.................","........acfdmhccccccak..................","........acaambbccajaaj..................","........aiiaaaggaiqaaq..................",".........idchddfaaaaaj..................",".........abbbbccccidda...ok.............","..........abbbbbbbadba...kg.............","...........habaaahbaa...................","...........aakacgedaa...................","...........gbcacccfaa...................","..........abbciaccfica..................","..........abbiiicfaiac.................."],"gun":["........................................","........................................","........................................","........................................","........................................","........................................","........................................","........................................","........................................","........................................","........................................","........................................","........................................","........................................","........................................","........................................","........................................","....................a.a.................",".................ajaajjaajjjjaa.........","................niqaaqapqqqqpqa.........",".................aaaajaaaaaaaja.........","..................i..aama..aaa..........","..................a..amma...............","........................................","........................................","........................................","........................................","........................................"],"legs":[{"top":25,"rows":["............Ё...........................","............ЂЂЅЈccfiaa..................","............ЇЊЈЇakaicc..................","...........ЀЀЀЂЂaaacha..................","...........ЀЁЂЂЂagccha..................","...........ЀЁЊЂЂagcchd..................","............ЁЂЂЂЃbgccc..................","............ЁЂЂЂЅbbccf..................","............ІІЂЂЅabccf..................","...........ЀЁЂЂЀЀagccai.................","............ЀЀЀЀЈaaabfa.................","...........ЀЀЀЕЀ..aaaαa.................","...........ЀЕДЀЀ..aβαaa.................","..........ЀЁЂЂЀЀ..hccc..................","..........ЀІЂЂЂ..agccf..................","..........ІІЂЂЀ..agcca..................","..........ЀЁЂЅЀ...gcca..................","..........ЀІЂЅ....acca..................","..........ЀІЂЃ.....gcd..................","..........ЀЁЂЀ.....gcd..................","..........ЀЁЀЀ....ahbaa.................",".........ЀЁЀЀЀ....iaabe.................",".........ЀЀІЁЂ....ablgbda...............","...........ІЁЃЀ....gaggbc...............","............ІІЀ........................."]},{"top":26,"rows":["............ЂЂЅЈccfiaa..................","............ЀЂЈЂakaicc..................","............ЀЇЀЂaaccda..................","............ЀЀЂЂagcchd..................","............ЀІІaagcchd..................",".............ЀЁЂЂbcccc..................","..............ЁЂЂbccca..................","..............ЀІЂgbcca..................","..............ЀЀЂbbcaa..................","...............ЀЀaaaba..................","..............ЀЕЀaaaβa..................",".............ЀЁЕДββαaa..................",".............ІІЂЁbgcca..................","............ІІЂЂЂbgcca..................","............ЀЇЂЂЅbgcf...................","............ЀЂЂЀ.gbcd...................","...........ЀЁЂЅЀ.abcd...................","...........ІІЂЃ..abcd...................","..........ЈЀЁЀЀ..abcd...................","..........ЁЀЇЀЀ..bgba...................",".........ЀІЀІЁЀ..aaaba..................","............ІЁЃ..bbggbda................","............ЀІЂЀ.agaggbc................","........................................"]},{"top":26,"rows":["................ЂЀ......................","..............ЅЈccfiba..................","............ЂЂЅЈacaccc..................",".............ЀЀЂaaacha..................",".............ЀЀІaacccd..................","..............ЀЁabgccd..................","..............ЀЀЁbbccca.................","................ЀЁbcccf.................",".................Іagcca.................",".................Ѐagcaa.................","................ЀІЕaaada................","...............ЀІЁЂaaaα.................","...............ЁІЂaββaβ.................","...............ЁЂЂgccda.................","..............ЀЂЂgbccf..................",".............ЇЁЂЂabcfa..................","............ЀЇЁЅЃgbcd...................","............ІЀЀЀЀbgcd...................","...........ЀЁЀЁЁЀbgca...................","............ЀЀІЁЄgbd....................","...............Іaaaaa...................","................aagbaa..................","................aalgbfd.................","...................agga................."]},{"top":25,"rows":[".................Ѐ......................","...............ЈЀЂЀ.....................","..............ЅЈccfiba..................",".............ЂЅЈacaccc..................",".............ЀЊЀaaacha..................","..............ЀЀaacccd..................","...............ЀabgccdЀ.................","................abgcccaЀ................",".................bbccfЀД................",".................abccfЁЁ................",".................agcaaiЀ................",".................Ѐaaaba.................",".................Ѐβabda.................",".................aββaβ..................","................abgcda..................","................agccc...................","...............Іagcca...................","..............ЀЀahcd....................","..............ЀЁЀccd....................","..............ЀЀaccaЀ...................","...............bgccaЀ...................","...............agaaa....................","...............bbabea...................","...............aaagbdf..................","...................gga.................."]},{"top":25,"rows":["................ЁЀ......................","...............ЂЀЀЀ.....................","..............ЅЈccfiaa..................",".............ЂЅЈaciccc..................",".............ЀЊЀaaccda..................","..............ЀЀabccddЀ.................","...............aabkchdЀЃЀ...............","...............ЀagcccaЀЁД...............",".................bcccaЀЁЃ...............",".................bbccaЀЕЀ...............",".................agcaaЀЕЀ...............",".................aaabaЂЀ................",".................aaabaЅ.................","................aββaβaЀ.................","................gbccaЃ..................","...............agccfЅЀ..................","...............abccaЅЀ..................","...............gbcfaЅЀ..................","...............bgcfІЁЁЃЀ................","...............bccdІІІІЂ................","..............agbdaЀЀЀ..................","..............aaaaa.....................","..............aagbga....................","..............aalgbfd...................",".................agga..................."]},{"top":25,"rows":["................aЂЀ.....................","..............ЅЈccfi....................",".............ЂЅahcihac..................",".............ЇЊaaaccda..................",".............ЀЀabccca...................","..............ЀІbcccdЀ..................","...............abcccaЀ..................","...............abcccaЁЅ.................","...............agccfЀЀЃЀ................","...............abccaЀЕДЀ................","...............aaabaЕЀЕЀ................","...............aaaβaЂЂЀ.................","...............ββaβІЂЂЅ.................","..............abccaІЂЂЀ.................","..............acccfЁЂЂЀ.................","..............gcca.ЁЂЂЀ.................","..............acca.ЁЂЂЀ.................","..............acca.ЁЂЂЀ.................","..............accd.ІЁЀЅЀЀЀ..............",".............agcf..ЀЀЀІЁЁЂЀ.............",".............ahaa..ЀЁЋІІЀЀ..............",".............gabba..ІЀ..................",".............kagbbda....................",".............aaaggga....................","........................................"]},{"top":25,"rows":["................ac......................",".............ЂЅЈacf.....................","............ЂЅЂaaaihc...................","............ЀЀЀaacchcc..................",".............ЀЀabccca...................",".............ЀЁbbccda...................","..............Ѐbbccda...................","..............Ѐbbccc....................","...............gbccfЈ...................","...............bgcaaЅ...................","...............aaabaД...................","..............aβaβαДЀЀ..................","..............aββaβЂЂЀ..................",".............abccbaЂЂЀ..................",".............abccaЁЂЂЀ..................",".............abccЀІЇЂЃ..................",".............gbcf.ЀЇЂЂЀ.................",".............agcd..ЁЂЂЃ.................",".............bcda..ЀЁЂЃЀ................","............agbda..ЀІЇЁЁЃЃЂ.............","............aaafa...ІЀЁЁЁІЀ.............","............akgbbaa.ЀЁЀЀЀ...............","............aalgbbc..Ѐ..................","................aa......................","........................................"]},{"top":25,"rows":["................ac......................","............ЁЂЅЈacf.....................","............ЂЅЂaaciib...................","............ЀЀЀaacccga..................","............ЀЀagbccha...................",".............ЀЁbgccd....................","..............Іbgccd....................","..............abcccc....................","..............agccha....................","..............abccaЃЀ...................","..............aaabaДЀ...................","..............βaaαaЀЀ...................",".............aββαβaЂЃ...................",".............ggcbaЂЂЅ...................","............agcccЁІЂЅЀ..................","............abccaІЁЂЅЃ..................","............abcd..ЀЂЂЀ..................","............agca..ЀІЂЃ..................","............gccd...ІЂЂЀ.................","...........agbf....ІЁЀЀЀ................","...........aaaaa...ЀЀЀЁЀ................","...........bkgbea..ЀЁІІЁЃЀ..............","...........aaggbba.ЀЀЀІІІЀ..............","..............aaa.......................","........................................"]},{"top":25,"rows":["................ac......................","............ЂЂЅaaff.....................","............ЀЂЅaaaiia...................","............ЀЀЀaacccgc..................","............ЀЀabkccda...................","............ЀІЁbgccd....................","..............Іgbccd....................","..............Ѐbccca....................","..............agccca....................","..............akcaaЀ....................","..............aaaagД....................",".............aβaβαДЀЀ...................","............abβαaaЂЃ....................","............agccaaЂЂЀ...................","............ghccfІЂЂЀ...................","............gccaЀІЂЂЀ...................","............bcca.ІЁЂЃ...................","...........agcf..ЀЁЂЅ...................","...........gbcd...ЀЂЂЃ..................","..........iabca...ЀЁЁЀ..................","..........baaaa...ЀЀЀЅЀ.................",".........aglbba...ЀЀІЁЄЀЀ...............","...........agbd...ЀЀІІІЁЂ...............","............agda......ЀЀ................","..............g........................."]},{"top":25,"rows":["................a.......................","............ЂЂЅЈccf.....................","............ЀЂЈahcihac..................","............ЀЇЀaaaccca..................","............ЀЀagbccca...................","............ЀІЁbbccdd...................",".............ЀЁІbccca...................","..............Ёbbccca...................","..............Ѐgbccf....................","..............Ѐabcca....................","...............aaaaa....................","..............aβabbЀ....................",".............abβαβαЀ....................",".............ggcbaaЀ....................","............agccfЂЂЀ....................","............ahccaЂЂЀ....................","............accdЀЇЂЃ....................","...........abcfd.ІЂЃ....................","...........bbcd..ЁЂЂЀ...................","..........iabca..ЀІЂЀ...................","..........bahaa..ЀЇЀЀЀ..................",".........agagba..ІЀЀЁЀЀ.................","............gbd..ЀЊІІЁЃЀ................","............agca..ЀЀІІІІ................","........................................"]},{"top":27,"rows":["............ЁЂЅЈccfiaa..................","............ЀЅЀЂacachc..................","............ЀЇЀЂaaaccd..................","............ЀЀЌЂЂacccda.................",".............ЀЁЂЂbbccca.................",".............ЀЁЂЂЂbcccca................","..............ЀЁЁЂabccca................","...............ЁЁЂЂbccaa................","...............ЀЁЂЀaabaa................","................ЀЀЀβaabα................","................Ѐabβaabα................","................ggccαβα.................","...............agcccca..................","...............ghcffa...................",".............abccddЀ....................","............agbcfdЂЀ....................","............gaaaaЂЂЀ....................","...........ababbaЁЂЀ....................","............aagbdaЂЀ....................","...............gbcЀЀЀ...................","................ЀЀІЁЀЀ..................","................ЀЀЋІЁЅЃ.................","...................ЀІІЀ................."]},{"top":26,"rows":["....................aa..................","............ЁЅЅЈЇЀfihca.................","............ЀЅЀЂЂcfccha.................","............ЀЇЀЂЂaacccd.................","............ЀЀЂЂЂaacccha................",".............ЀЁЂЂaabcccca...............","..............ЁЂЂЂabgcchf...............","..............ЀЁЂЂЂЀbbccag..............","...............ЁЁЂЂЀabaabd..............","...............ЀЁЂЀЇЀaaabαa.............","................ЀЀЀЁhββabd..............","................ЕЀЀggcβaαf..............","...............ЀЕЕahcccaa...............","...............ІЁagccfa.................","...............Ѐagccda..................","...............bgccd....................","..............aaaafa....................","..............ababba....................","..............aalgbaa...................","...............aІaaga...................","...............ЀІЀЀЀ....................","...............ЁЁЀЁЄЀ...................","...............ЀЀЀІЁЃЅ..................","...................ІІЀ.................."]},{"top":26,"rows":["....................ba..................","............ЂЂЅЈЀЀfihda.................","............ЀЂЀЂЇcfichda................","............ЀЀЀЂЂahccchd................","............ЀЀЂЂЂaabccccf...............","............ЀІЁЂЂЂabgcccca..............","..............ЁЂЂЂЇabbcccaa.............","..............ЀЁЂЂЇЅ.bbcabf.............","..............ЀЁІЂЀЀ..gaaaβ.............","...............ЀІЀЀЀ..ββabb.............","................ЀЀЁЅagbβαβα.............","................ЀЀЕДggccαaa.............","...............ЀЕДЀЀgccca...............","...............ЁЂЂЂahcfa................","..............ЀІЂЂЅbcca.................","...............ІЇЂbbcd..................","...............ЁЂЂgbfa..................","...............ІЂgagbbda................","...............ІЂЂbggggc................","..............ЀЁЂaaaaa..................","..............ЀЀЀЀЀ.....................","..............ЀЀІЁІЀ....................","..............ЀЀЋІЁЅЃ...................",".................ЀІІЀ..................."]},{"top":25,"rows":["....................bc..................","............ЂЂЅЈЂcfihca.................","............ЀЊЈЂЇcficda.................","............ЀЀЂЂЇhacccda................","............ЀЀЂЂЇaaccchda...............","...........ЀІІЂЂЂЃaggccha...............","............ЀЁЂЂЂЂaabcccc...............",".............ЁЂЂЂЀ..abccaa..............",".............ЁІЂЂЀ...gaaada.............",".............ІІЂЀЀ...aaaaba.............",".............ЀЀЀЁЀ...aβaaαa.............",".............ЀЀЕДЀ...bbβaa..............",".............ЕЕЀЕЀ..agccda..............","............ЀЁЁЂЀ...agccf...............","............ЀІЂЂЂ...ahcf................","............ЀІЂЂЃ...accd................",".............ІЇЂЃ...bcca................",".............ЀЂЂЃ...gcfa................",".............ЀІЂЃ..ahafaaa..............",".............ЀІЂЃ..aaagbbca.............",".............ЁЁЀЀ..ablggaa..............",".............ЀЀЁЁЀ..ga..................",".............ЁЊІЁЃЀЀ....................",".............ЀЀІІЁЁЀ....................","........................................"]},{"top":26,"rows":["............ЀЂЅЈccfiaa..................","............ЀЊЈЈacichc..................","............ЀЀЂЂaaacha..................","...........ЀІІЂЂaacccd..................","...........ЀЁІЂЂabgccda.................","............ЀІЂЂЂabcccc.................","............ЀЁЂЂЇabcccf.................","............ЀЁЂЂЂ.agcca.................","............ЀЁЂЂЀ.agcaaa................",".............ЀЀЁЃ..aabda................",".............ЀЀЕД..aaaαa................","............ЀЕЕЀЀ..ββαaa................","............ЀЁЂЂЀ..bccca................","............ІЂЂЂЀ..bccfa................","............ІЂЂЀ...ggcfa................","............ЀЇЂЀ...abcfa................","............ЀЁЂЀ....bcfa................","............ЀІЂЀ....acca................","............ЁЁЂЀ....abca................","............ЁЁЀЀ....abafgdca............","............ЀЀЁЄЀ...baagbgg.............","............ЁЀІЁЃЀЀ..baaa...............","............БЀІІІЂЀ..aa.................","........................................"]},{"top":25,"rows":["............Ё...........................","............ЀЂЅЈccfiaa..................","............ЀЊЈЇakaccc..................","...........ЀЀЀЂЂaaccha..................","...........ЀІЁЂЂaacccd..................","...........ЀІІЂЂabgccd..................","............ЁЁЂЂЃbbccca.................","............ЀЁЂЂЂabccca.................","............ІІЂЂЅagccca.................","............ЀІЂЀЀ.accaa.................","............ЀЀЀЁЃ.maabf.................","............ЀЀЀДД..aaβα.................","............ЕЕЀЕЀ.aβαaa.................","...........ЀЁЂЂЀ..abcca.................","...........ЀЁЂЂЀ..agccf.................","...........ІІЂЅЀ..agcca.................","...........ЀЁЂЅ....bcca.................","............ЁЂЅ....accd.................","...........ЀІЂЃ....agcd.................","...........ЀІЂЃ....abcd.................","...........ЀЇЀЀ....agbaa................","...........ІЀЁЁЀ...ibabfa...............","...........ЊЀІЁЁЃЀ.aklgbdfa.............","...........ЀЀЀІІІЀ..aaaggga.............","........................................"]},{"top":26,"rows":["............ЂЂ..........................","............ЀЂЀЈcffica..................","...........ЀЀЀЈЂakachc..................","...........ЀЀЁЂЂaaccha..................","...........ЀЁЂЂЂagcccd..................","............ЁЂЂЂabgccd..................","............ЁЂЂЂЂbbccca.................","............ЁЂЂЂЅabccca.................","............ІЂЂЂЅ.accaa.................","...........ЀЁЀЀЀЀ.abaaa.................","............ЀЀЁЅЀ..aabα.................","...........ЀЀЀЕЀ...aaβα.................","...........ЇЕЂЀЀ..aβcaa.................","..........ЀІЂЂЂ...abcca.................","..........ЀІЂЂЅ...accca.................","..........ЀЁЂЂЀ...ahcd..................","...........ЁЂЅЀ...ahcd..................","...........ІЂЃ.....gcd..................","..........ЀІЂЃ.....gcd..................","..........ЁІЂЃ....agbd..................","..........ІЀЀЀ....aaaaa.................","..........ЁЀЁЁЀ...ababga................","..........ЊЀІЁЁЅЃ.akagbefa..............",".............ІІІ......gga..............."]},{"top":35,"rows":["...........................a............",".......................afaaαα...........","..................aaaadcccaaa...........","..................achcccccaaab..........","..................icccccabβαβda.........","...............ЈЇЂiacccgggcαβa..........","............ЂЂЅЈЂЂffaabagccca...........","............ЀЂЊЂЂЂccaaagccca............",".............ЀЀЂЂЂЃa..abcca.............",".............ЀЀЊЂЂЇЀ..gccd..............",".........ЀЀ..ЀІІЂЂЂЅagbcd...............",".......ЀЀЀЀЀЀЀЀЀІЂЂЂaaaaa...............",".......ЀЁЀЁІЀЇІІЁЀЂЀbabbaa..............",".......ЀЊЀІЁЄЅЀЂЂЕЀЀaagbbdd.............","...........ІЀЀЅЂЂДЀЀЕД.ggga............."]},{"top":29,"rows":["....................bca.................","..............ЅЈЇЂficda.................","............ЀЂЂЂЂcficcda................","............ЀЇЀЂЂakacchda...............",".............ЀЀЂЂaaaccccfa..............",".............ЀЁЂЂЂaggccccf..............",".............ЀЁІЂЂЂaabbccaa.............","...............ЁЁЂЂЅ.abgabbα............","...............ЀЁЂЂЀЈ.abaaaα............","...............ЀІЀЀЀЀ.aββaαa............","...............ЀЕЀЀЁДaggβαβ.............","..............ЀІЕЀЕЃЀggccaa.............",".............ЀІЂЂЀЀЀ.ghccf..............",".............ІЂЂЂЁЀЀ.bcca...............","............ЁЁЂЅЅЀ...gcfa...............","...........ЁІЂЅЀ....accd................","..........ЁІЂЂЀ....bgcfa................",".........ЀЀЀЀЀ.....gaaa.................",".........ЁЀЁЁЀЀ....bagba................",".........ЀЀІЁЁЃЀ...aagbbfd..............","............ІІІ.......ggg..............."]},{"top":31,"rows":["....................aa..................","...................abc..................","...............ЈЀЀЀihhda................",".............ЂЅЈЂЃficccdcf..............","............ЀЂЂЂЂccaccccccaa............",".............ЀЀЂЂЂaaagccccabd...........",".............ЁЀІЂЂЂagbgbccaaα...........","..............ЀЁЁЂЂЂa.aaaaaab...........","...............ЁЁЂЂЂЀ..ahββadf..........","................ЀЁЂЂЀЀ.agcαaβ...........","................ЀЕЀЀЁЅagccca............","..............ЀЁІЕЕЀЀДghccf.............",".............ЀІІЂЂДЕЁabcca..............","............ЁЁЂЂЂЂЀДЅbccd...............",".........ЈІІІЂЂЅЅЀЀЀbbcda...............","........ЀІЀЀЀЅЃЀ...aaaaa................","........ЀЁЀЁЁЀ.....baabga...............","........ЀЊЀІЁЁЅЀ...aaagbdf..............","............ІІЀ.......agga.............."]},{"top":34,"rows":["...................aa...................","...................agaaaca..............","................ЂЂЀcccchcccafα..........","..............ЅЈЇЂЀicccccccbbα..........","............ЂЂЅЈЂЃffacccccaaaa..........",".............ЀЊЂЂЂchagbbbββaab..........",".............ЀЀЂЂЂЂaaaaaggβββα..........","..............ЀІІЂЂЂЀ..agccbβa..........","..............ЀЁЁЂЂЂЂ.aghccaa...........","...............ЀЀЁЂЂЀЀahccaa............","..............ЀІЁЇЀЀЁabccd..............",".........ЀЀЁЁЁІЂЂЕЕЀbgbcd...............","........ІЀЀЀЂЂЂЂЂЂДЀgaaaa...............","........ЁЀЁЁЀЅЅЅЂЂЀababba...............","........ЀЀІЁЁЅЃ.ЀЀЀakagbbfa.............","...........ІІІ.........gga.............."]}],"run":[{"top":27,"rows":["....................ac..................","...................chdaa................","............ЂЂЅЈЇЀfichdda...............","............ЀЂЀЂЇcficcchca..............","............ЀЀЀЂЂahaccccccai............","............ЀЀЂЂЂЃaaggccccada...........","............ЀЁІЂЂЃЀaagbbgcabα...........",".............ЀЁЂЂЂЀ.a..baaaabd..........",".............ЀЁЂЂЂЅ.....aβaβαa..........","..............ЁЂЂЂЀ....abbαaa...........","..............ЀЁЂЀЀ....ggccd............","..............ЀЀЀЁЃ....ggcca............",".............ЇЕЕЀЁЀ...abcca.............","............ЀІЁДЀДЀ...agcfa.............","...........ЀЁЂЂЂЀЀ....bccd..............","...........ЀЇЂЂЅЀ....bgafeac............","..........ЀЁЂЂЃ......aabgbga............","..........ЁЂЂЅ.......aalgga.............","........ЈІІЂЅЀ........bka...............",".......ЀЁЀЁЀЃ.........a.................",".......ІЀЀЁЀ............................","........ЀІЁЀ............................",".........ІЁЀ............................"]},{"top":27,"rows":["....................ba..................","................ЀЀ.ccia.................","..............ЅЈЂЂficdda................","............ЂЂЅЂЂcficchd................",".............ЀЀЂЂhhaccccca..............",".............ЀЀЂЂЂaagccccfa.............",".............ЊІІЂЂЂabbbccaaa............","..............ЀЁЁЂЂaЅmbgacbα............","................ЁІЂЂЀЀ.gaaaba...........","................ЀЀЀЀЁЀ..βaaαa...........","...............ЀЇЕЀЀЁД.aββαβ............",".............ЀІІЂЕЀЀЁ..ggcca............","............ЀЁЇЂЂЂЀДЃ..gccca............",".........ЁІІЂЂЂЂЅЁЀЀЀ..gccf.............","........ЁЀЁЂЂЅЃЀЀ......gcca.............",".......ЀЊЀЀЂЃЀ.........bcf..............","........ЀІІЅ..........abcaaaa...........",".........ІЁЃ..........agdbdba...........","..........ІЃЀ.........aabgga............","...........ІЀ.........ablga.............",".......................ag...............","........................................","........................................"]},{"top":28,"rows":[".....................a..................","................ЀЂЀiaaa.................","..............ЅЈЂЀfihhaa................",".............ЂЅЈЂcficchd................",".............ЇЊЀЂakaccchda..............","..............ЀЀЁЂaagccchaa.............","..............ЀІЁЂЂabgcccaaa............","...............ЀЀЁЁЂЂbbgccba............","................ІІЁЕЀЀabaaab............","..............ЀІЁЁІЕЀЀЕaaabαa...........","..........ЁІІІІЂЂЂЂДЀЁaaββaβ............",".........ЀЀЀЁЂЂЂЂЂЂЀЕДabccda............","........ЀЊЀЀЀЃЃЀЀЀЀЀЀ.abccf.............",".........ЀЋЁЁЀ........agcfa.............","..........ЀІЁЀ........ahcf..............","...........ЀІЀ........accd..............","............ЀІ........bcfa..............",".....................bgbd...............",".....................gaaa...............",".....................babba..............",".....................aagbbfd............","........................ggg............."]},{"top":29,"rows":["................ЀЂ..ca..................","...............ЈЇЃЀiaca.................","..............ЅЈЂЇficda.................",".............ЂЂЈЂcficccd................",".............ЀЇЀЀhhaccchca..............","..............ЀЀЀaaakccccf..............","...............ЀЀЁЁabgcccaa.............","................ІІІaЁabgaabd............","............ЈЀЀЁЁЇЂЂЂДggaaaα............","...........ІЀІЂЂЂЂЂЂЂЀДaβaad............","..........ЀЁЀЀЀЅЃЃЀЀЀЀagβαβα............","..........ЀЀЋІІЀ......gccbaa............","............ЀІЁЀ.....ggccc..............",".............ЀІЂЀ....ghcca..............","...............Ѐ.....gcca...............","....................bccd................","...................agcfa................","...................gaaa.................","...................bagba................","...................aagbbfd..............","......................ggg..............."]},{"top":28,"rows":["................ЀЀ......................","...............ЁЂЀЀЀ....................","...............ЈЂЇЂЃbaa.................","..............ЅЈЂЂfihdaЀЀ...............","..............ЂЂЀcfichdaЁД..............","..............ЂЇЀakacchdІ...............","...............ЀЀaabccccf...............",".................Ѐaggcccca..............","................ЀІЇЂbbgccaa.............","..............ЀЁЁЂЂЂaabcbbfa............",".............ЀЀЀЀЅЃЀ..aaaaβ.............",".............ЁЀЁЁЀ...aββabd.............",".............ІЀІЁЃЀ.abgcαβa.............","...............ІІІЂЀggccda..............",".................ЀЀЀgccca...............","...................bhcfa................","..................agcca.................",".................agbca..................","................aaaaa...................","................ababga..................","................akagbbfa................","....................gga................."]},{"top":28,"rows":["...............ЀЂЀ......................","...............ЂЃЃЃЃЂЂЀЀЅ...............","...............ЈЂЂЂЂaaЇЀЁД..............","..............ЅЀЈЂficgaЀЀЕ..............","..............ЂЊЀcfcchaЀЀЁ..............","..............ЂЀaaacccdaЕЃЃ.............","................ЀaaccchaЀД..............",".................kabcccha...............","..................abgcccf...............",".................ЀІЂbgccag..............","................ЀІЁЂagabbd..............","...............ЀЀЀЁЀaβaaaα..............","...............ЁЁЀЁЁaββabd..............","...............ЀЀЀІggcαaαa..............",".................Ѐagcccaa...............",".................abccff.................",".................gccfa..................","...............bgccf....................","..............aaaaa.....................","..............ababba....................","..............akagbbfa..................","..................gga..................."]},{"top":28,"rows":["...............ЂЀЀЀЀЀЀ.Ј................","...............ЂЃЃЃЂЇЅЀЀЃД..............","..............ЈЂЂЂЂЂЂЂЂЀЁЕ..............","..............ЅЀЈЂfihaЂЀЀЀ..............","..............ЂЂaccccdaЕЀЁЃ.............","..............ЂЀaaaccdaЕЀЕЀ.............","................baacccdЂЀЀ..............",".................agccccЅЀ...............","..................bgcccf................","...................bccca................","...................abmca................","..................Ѐaaaabf...............","..................aββaaaα...............",".................aggβaβbЋ...............","................agcccaβa................","...............abccccaa.................","...............bccffa...................",".............bgbcda.....................","............aaaaaa......................","............aagbaa......................","............aalgbff.....................","...............agga....................."]},{"top":28,"rows":["...............ЀЂЀ......................","...............ЂЃЃЃЃЂЅЀІЀ...............","...............ЈЂЂЂЂЂЂЀЀЃД..............","..............ЅЀccfiaaЂЁЁЕ..............","..............ЂЊacacccЀЀЀЁЅ.............","..............ЂЀaaachaЕЕЀЕД.............","................aacccdІЂДЀЀ.............","................abgccdІЂЂЃ..............",".................bbcccaЂЅЀ..............",".................abcccaЂЃ...............","..................bbccaЅЀ...............","..................aabaaЃ................",".................aβaabfЀ................","...............agbβaabαЁЃЅЋ.............","...............ggccaβdaЁІЀ..............","..............ghcccaaaЀІЀ...............","............abgccfc.ЀЀ..................","...........agbcfd.......................","..........aaaaaa........................","..........aagbaa........................","..........aalgbff.......................",".............agga......................."]},{"top":27,"rows":["................ЀЂ......................","...............ЈaЃЃЀ....................","..............ЅacffЃЂЀ..................","..............ЅaacicaЂЅІ................",".............ЁЇaacccdЂЀЀЅ...............","..............abbcccaЀЂЀД...............","...............bgccdЁІЀЀЁЃ..............","...............bgccdЀЀЀЀЕД..............","...............bgcca.ЀЕЕЀЀ..............","..............agccca.ЁЂЂЂЀ..............","..............aacca..ЁЂЂЅ...............","..............βaaaa..ІЂЂЃ...............","............ahβaaba..ІЇЂЃ...............","............agcαβα...ЀІЂЃ...............","...........gbccbaa...ЀІЂЃ...............","...........ghccf.....ІЁЂЅЄЀЂ............","..........agcfd......ІЀЁІЁІЀ............",".........abccd.......ЀЀЋІІЀ.............","........igbcf.........ЁЊЀ...............",".......ababda.........Ѐ.................",".......gaaba............................","........agba............................",".........gba............................"]},{"top":27,"rows":["................ЁЀ......................","...............ЂЇЈЀ.....................","..............ЅЈccfiba..................",".............ЂЅЈacaccc..................",".............ЀЇЀaaacha..................","..............ЀЀaacccdЀ.................","...............ЀabgccdЀЃ................","...............ЀЀbbcccaЁЀ...............",".................bbcccaЁД...............",".................abccaДЀЕ...............",".................agaaaiДЀ...............","..............ggbββabbaЂЅ...............",".............gggccβaaαЂЂЀ...............",".........babgcccccααbЁЂЂЃ...............","........babbcccffcaαaІЇЂЃ...............",".......akaabdaad.....ЀІЂЃ...............","........aggf..........ЁЂЅЀЀЀЀ...........",".........gbd..........ІЁЃЁЃЁЀ...........","..........gda........ЀІЀЁІІЀ............","...........ga.........ЀЁЋІЀ.............",".......................ЀІ...............","........................................","........................................"]},{"top":28,"rows":["................ЀЀ......................","...............ЈЀЂЀ.....................","..............ЅЈccfiaa..................",".............ЂЅЈacfchia.................",".............ЀЇЀaaaccd..................","..............ЀЀaaaccda.................","...............ЀagbccdaЃ................",".................aggcccaЀ...............","..................abcccaД...............","................aaabccaaД...............","...........babbbgggβaaadЀ...............",".........aaagccccccβaabαЀ...............","........akaaaccccccαabЂЂЀ...............",".........albbaaaaffaαdЂЂЀ...............","..........agba.....aaaЂЂЀ...............","...........aga.......ЁЂЂЀ...............","............ag.......ЁЂЂЀ...............",".....................ІЁЂЀ...............",".....................ІЀЀЀ...............",".....................ЁЀЁЁЀ..............",".....................ЀЀІЁЁЅЃ............","........................ІІІ............."]},{"top":29,"rows":["................ЁЂ......................","...............ЈЇЃЀ..a..................","..............ЅЈЂcficca.................",".............ЂЅЈЂcfccha.................",".............ЀЇЀЀkacccd.................","..............ЀЀЀaacccdaЀ...............","...............ЀІaggccccД...............","..................abbcccaЀ..............",".............a....aabcchaЀ..............","...........gaggggggggβcada..............","..........abaaaccccccβaabα..............","..........aalggddccccαaaβ...............","............agbaaaafaaαb................",".............agca...Ёaad................","...............a....ЁЂЅ.................","...................ЀІЂЃ.................","...................ЀІЂЃ.................","...................ІЀЀЀ.................","...................ЁЀІЁЀ................","...................ЀЀІЁЁЅЃ..............","......................ІІІ..............."]},{"top":29,"rows":["................ЁЀ......................","...............ЂЇЈЀcac..................","..............ЅЈЂЂfihda.................",".............ЂЅЈЂcficcda................",".............ЂЀЀЂakacccda...............","..............ЀЀЌaaaccchca..............","...............ЀІЁaabcccca..............","..................Ѐaaghccad.............","..............aaaaaggbbβaabf............",".............aaaaccccccβaaβ.............",".............babbccccccαβb..............",".............gagbdaaaaaaαf..............","...............aggcІЂЂЀ.................",".................aaЇЂЃЀ.................","..................ЀЂЂЀ..................","..................ЁЂЅЃ..................",".................ІЁЂЃ...................","................ЀЀЀЀЀ...................","................ЀЁЀЁІЀ..................","................ЀЊЀІЁЁЅЀ................","....................ІІЀ................."]},{"top":29,"rows":["....................ac..................","...............ЂЇЂЂchdaa................","..............ЅЈЂЃfichhda...............",".............ЂЅЈЂcficcchca..............",".............ЀЇЀЂahaccccccaa............","..............ЀЀЊЂaaggccccabf...........","...............ЀЁІЂЂaabaaaabα...........",".................ЁЁІaggcbβaa............",".................aЀagbcccαβb............",".................hbccccccaβαa...........","...............aaabafdadaa..............","...............bbabbdaЀЀ................","...............aaagggcЀ.................","................aaЇЂЅa..................","................ЀЁЂЅЀ...................","................ЀЂЂЀ....................","...............ІІЂЅЀ....................","..............ЀЀЀЀЀ.....................","..............ЀЁЀЁЁЀ....................","..............ЀЊЀІЁЁЅЀ..................","..................ІІЀ..................."]},{"top":28,"rows":["....................a...................","...................baa..................","...............ЂЀЂЀihdddaa..............","..............ЅЈЇЃficcchccfi............","............ЂЂЅЈЂcfccccccccafa..........",".............ЀЊЀЂЂahabcccccaβ...........",".............ЀЀЁЂЂЂaabbgaβaaa...........","..............ЀЁІЂЂЂaaagbββabb..........","................ЁЁЂЂЂЀgbccαaαa..........",".................ЀЁІЂghcccdaa...........","..................Ѐabgccfaa.............",".................Їagaccd................","................ЀЁaabbdaa...............","................Ёigaggbga...............","...............ЀЁЂaaaga.................","...............ЁЂЂЃЀ....................","..............ЀЂЂЅЀ.....................",".............ЀІЂЂЀ......................","............ЀЀЀЀЀ.......................","............ЀЀІЁІЀ......................","............ЀЀЋІЁЅЅ.....................","...............ЀІІЀ....................."]},{"top":28,"rows":["....................a...................","...................bdaa.................","................ЀЂ.ihdhdaa..............","..............ЅЈЂЂЀiccchhcfga...........","............ЂЂЅЂЂЇcccccccccbαα..........",".............ЀЀЂЂЂchabkcccaaβ...........",".............ЀЀЂЂЂЇaagbbbaβaaa..........",".............ЊІЁЂЂЂЂЀ...abβαβd..........","...............ЁЁЂЂЂЅ..gbccaβa..........","................ЁІЂЂЀЀ.gcccca...........","................ЀЁІЁЁЀabcfa.............","................ЀЀЀЀЀДgcca..............","...............ЀЁЕЕЀbbacda..............","..............ЀЁЂЂЕЕaabbdfl.............","..............ІЂЂЂЂЀaagbga..............",".............ЀЁЂЂЅЀ.bbaga...............","............ЀЁЂЂЃ...aa..................","...........ЀІЂЅЀЀ.......................","..........ЀЀЀЀЀ.........................","..........ЀЀІЁІЀ........................","..........ЀЀЋІЁЅЅ.......................",".............ЀІІЀ......................."]}],"runBob":[-2,-2,-3,-4,-4,-4,-4,-4,-2,-2,-3,-4,-4,-4,-4,-4]},
    xwing: {"pal":{"a":"#252425","b":"#6e6f6e","c":"#e6e5e6","d":"#363538","e":"#aeb0b1","f":"#f2f2f0","g":"#4e4f4e","h":"#d0d1d3","i":"#969c9c","j":"#c2c1c1","k":"#606363","l":"#828689","m":"#434342","n":"#7e5454","o":"#8f6666","p":"#6d4849","q":"#5e3b3f","r":"#747b7d","s":"#9c7371","t":"#b89893","u":"#a98582"},"rows":["...aaaaaaaaa......ba...........aaaa.................................","..aahihhhaidccccaajaad.......ajhhhccaadaaaad........................","..aaellllamabbg...ilg........aaddiag.....da.........................","....abbbbbica......adaacccchcinnja..................................",".....aabbbbbcca....didhhhjcjaaoha...................................","......daaqppplccaaaaaaabbdgaaaaaaaaa................................",".....aabgapnnnklcheehadahhabaaaadhkaag..............................",".aaaaaaaaaabbbbkkba.hldaieebaaaddddagegaa...........................","abegggghhhillaaaaadajbaaieeebllalddaabahhhcaaaaaaa..................","akggbdaeieeiieeeejhhddhheeeeejaaaaaahhhhhheehcccchiaaaaaakbaa.......",".gaamaabbbbagggggggddaabeeeeejjjhhhhhjhehhhhhhhhjjejjjjcccbhhcca....","......aagggadddddddddgb.iiipnnnnnnnnnnnnnnnnnnnnnttttnnnnaeeeeeccca.",".......gggdaaaaaaaaaaaak.iiinnnnnnnnnnnnnnnnnnnnnutttnnnneeeeeeeecca","..aaaaaagdaleeiiielhgjjaggbbbbiiiiiiiiiiiiiiiiiiiiiiiiiibiiiiiiiiiba",".algggaaaaeggiggkkijeadlgbbbbblllllllggggkkalllllllagbgaaabbbaaa....","abkglgleiajeeeeejaaaildaagaaaaaaaaaaaaaaaa..........................",".agddaggannnnchaggbbgaaadddadaaeaa..................................","..aaaaaanooohcaaaaaaaaaaaaagaakkhha.................................",".....aejjjcaa............aaaaaabbighaaglbaae........................","...maaaaaaaa..................agbbaaaaaaaaa.........................","..aahejjcdcaccccmdgad...............................................","...akbbbbbbab....babg..............................................."],"height":22,"cx":34,"guns":[[44,1],[44,20]],"engines":[[0,8],[0,15]],"bolt":"#ff4a3a"},
    tie: {"pal":{"a":"#1c1b1c","b":"#555555","c":"#747471","d":"#3e3f3f","e":"#878d8c","f":"#a3a4a7","g":"#dcdadb","h":"#666765","i":"#b6b7b8","j":"#96999b","k":"#7b8181","l":"#2f3233","m":"#c9c9ca"},"rows":[".....aaaaaaaaaaaaaaab.......................caaaaaaaaaaaaaa.....","....adfffffffffffffga.......................aaffffiiifffffga....","....adaaaaaaaaaaabkga......................aacaaaaaaaaaaaefa....","....acbadldldddllcbga......................aacalllldlddlaega....","...accbadddddddlaeagd......................abbalddddlddlaaga....","...acceadddlldddaaage......................acbhaddddlddaaagga...","...accbadddlldddaaceg......................acaaaddddddlaeacga...","...accaadddllddabalega.....................acacaddddddleaakga...","...accaalddllddaeadega....................adcaaadddlddaealcga...","...acalladdllddaadddia....................abcaaalddlddaeaddga...","...aealaaadllddaaddcfa....................acdaaeadddddbadddfg...","..aakadaaadlldaeaddcea....................acdalaaddddaeadddeg...","..aahalacadlldaeaddbea....................acdalaaldddaeadddega..","..achldaeadldlaaldddeha..................abcdllaadddlaaaddddga..","..acalddeadddlaaddddega..................ahdallaaaddlealddddia..","..akadddaelllaeaddddcga..................acaallaaallaeaddddcia..",".abaadddaeallaelddddcga.......aaaaaaaa...acaallladllaeaddddcia..",".akcadddaealleadddddcgaa....addfgggggaa..lcaalllaallaeaddddciaa.",".a.aldddaaalaeadddddbgaa..aajffccmgeefgaadcalddlaeaacaldddddga..",".aeaddddaafhhaaddddddgda..heefffggiggggggacaldddacjbcaddddddel..",".acaddddaab.cfaddddddfgaaac.efffggggggggggaallllaebeeaddddddifa.",".abaddddaaeeefaddddddjgaaadceffggggbcmggmgmalddlaejceaddddddfga.",".abaddddaeehhcfddddddegafgmdfffiggdiaaaaaggaaaaabcchhfldddddcga.",".abaddddaedddcfadddddjgameidfffiigdaaaaaaagagglallldcfadddddcga.","acaaaaaacdciibcaaaaaaemddfiidffiiaaaaemmaaafeiefffffbcaaaaaaagda","ahdddddebdccidclddddfcffacgmiffiiaaaaaaaiaaglmicfbimdhbldddddfaa","abhcccceddcdedcbcccccbcbabiiidffiaaabiaaiaaiagedidffdbbcccccccaa","abaaaaaaddeeedcaaaaaacclabbbdeeffaaaaaaaaaafcbdddchcdcaaaaaaacaa","acalddladcbbdkeldddddegahbhhcceefadaaaaabahahchdbbbdhcalddddbgaa",".adaddddacdddcaddddddegacbclhcc.eeaaaaaaaceacaaaaaaabcadddddcga.",".abadddlaadebelddddddkgaaalbbhbcefabcaaacccaaalaabhccaldddddcga.",".abaddddaachheaddddddfga.abbhhcccebaaeeeccaallllabcbcaddddddcga.",".akaddddaaaaacadddddbgaa..abbbbbcdcccabcbacallllacaahcddddddea..",".acaldddacalacadddddhga....aabbbddbbbbhaaacallllacalaelddddbea..",".acbldddakalldadddddcga.....abbbdbbbbbaa.acalllllaalaeadddddga..",".accldddaclllacldddd.ga........aaaaaaa...acaallaaalla.addddcfa..",".acalddacalllacadddd.ga..................ahaaldacallacaddddefa..","..dklddacadlllaaddddgaa..................ahhallaaallaaadddddaa..","..aklldadadlllaadddbca....................ahlllaaddllacaddddg...","..acadlaaadlddabaddcka....................ahadaaaldllaeadddcg...","..aclalaaldlldlaadd.ea....................acaaacdddlllaadddcg...","..acdaaalldlldaaedd.ia....................ahdaaclddlllaeaddca...","..aabaaadldllldaeadkga....................ahcalalddlllaeadcga...","...ahacadldllddaaalcg......................dcaaalddlldadalkga...","...acacadldllddlaaaeg......................bcacalldlldlaeafga...","...acadadldllddlaaaeg......................dcaaadddlldlaaacga...","...accaddldddddlaeamb......................dbbaaddddldlaaagd....","...accaldldddddllacga......................aacalddddldllaaga....","...accaaaaaaaaaaaa.ga......................aacaaaaaaaaaaa.ga....","...aaceeeeeeeeeee.ica......................aaceeeeeeeeeeecia....","...aabbhhbbbhbbbbbbla......................aabbbhhbhbbbbbbca....",".....aaaaaaaaaaaaaaa........................caaaaaaaaaaaaaa....."],"height":52,"cx":32,"guns":[[36,29],[40,29]],"engines":[],"bolt":"#52ff6a"},
    isd: {"capital":true,"pal":{"a":"#696b67","b":"#939593","c":"#575954","d":"#4b4d45","e":"#7b7e7d","f":"#a9aca7","g":"#373939","h":"#b3b7b9","i":"#292b2b"},"rows":[".....................aaaaa..............................................","...................ab.aaa.b.............................................","...................ccaeeeaaa............................................",".................ccaabbbabfe............................................",".................ccaaeeaaeae............................................","................cccdggggd...............................................","................cccdddcaa...............................................","..............dcaccaaaaeea..............................................","..............aaccddaabbbbeebebbea......................................","............ddcccaaeeeaccdccccaaeeaa....................................","..........dabbaaccdcccaaabbbaaadaaebaaa.................................",".........ccgaaaeebbbaaccccdcaeecbaaaaceaeea.............................","gdaaabeeebbeaaaccccccaaaccdcaagcccgddcdccccaac..........................","dccaebbbbbbbebbeeaacdddcccacaebeeebbbbbffffffffbbbbcea..................","ddcddaaedbbbbbbbbffffffbbbbbbfbffffbfffffhhfffffffffffbbfefhfbeea.......","ddgcgaagaaaaeaaaaaaaaeeeaaaceaeeeeeebbbebbecccccccbbbbbbbfbbbbbebffbbeec","gggggcaddgcdccgcdgdcggddcdddddddggdddgdgcdddcccccggdgggdggddddddddddcccg","cccadgcgddaadcccdaaaaaadccdddcccccccccadcccccccccdcccggccccccccdcdddg...","ddgadggddddddddddddddddddddddddddddddccdgccgddddddgggggggdg.............","dddddgdddddddddddddddddddggggggggggggi..................................","............iiggiiiigiiiii.............................................."],"height":21,"cx":36,"engines":[[1,14],[1,17]],"guns":[[51,13],[61,15]],"bolt":"#52ff6a"},
    rebel: {"capital":true,"pal":{"a":"#6b635c","b":"#464542","c":"#66362f","d":"#865e58","e":"#6e4e46","f":"#44211b","g":"#5a1f1c","h":"#742824","i":"#923128","j":"#84453c","k":"#443130","l":"#7c7770","m":"#262f3b","n":"#495360","o":"#9f988f","p":"#5d5a4e","q":"#8e887e","r":"#9c5d55","s":"#b6aea0","t":"#9e473e","u":"#312925","v":"#ba312a","w":"#537996","x":"#629bc2","y":"#997667","z":"#d9302b","A":"#241b17","B":"#160c08","C":"#356690","D":"#48100d","E":"#a58b7e","F":"#284259","!":"#aba79d","?":"#c8362e"},"rows":["........................................................................","....................abighgffd...........................................","...................bbffcjedejea.........................................","...................bbbbaabaaall.........................................","....................bbblnba.............................................","...................bbeallaaao...........................................","..................akaaaalolaaal.........................................","................pbbmaalllaoaallll.......................................","...........aossbbbbbpaaalaaolalllllolao.................................",".....qosobaaaabebbbpbkkbkbpalaalllllqooilqoooqo.........................","...kkallqbbbbbuccbbbbbbbbbbbbccbaekffffcebejjjjiitjdla..................","wqbbkkkaaaaoollbbbfffkbbbbbbbbbboeeeoobeolooodjgiiviiiijjiiihe..........","xlkkkffffbblnaaaagggeaaaaaaaeaanaaaaaaaaaaaaaaeiivvviiihiiiiiiiiccc.....","xbukmfffbolooooohhh!??!?!??!qlollqlooqqqqlqllqojizzziiihiiiiiiiiiiiil...","wbuAAAAkbploooodhhh!???????!olllbaaaoqqooooooooooooohhhhooehhhhhcohoebbb","xbkbbccebaboooohhhd!????!??!bbbbmkkbkoooqoooooooooooooooooooqlaabbbbmb..","Calapbccblaloohhhoo!???????!bbbbbabbbAooooooooqlooooqolaakkbumbbbbbbm...",".wbkkfffabloohhhhqo!!?????!!bbbbbbbbbAoqjhcplbababbbbbbabuukkukmk.......",".wkkAffnakloEhhhdao!!!???!!!ubbbkbbbbAaffffpbpauakbbbbbkkmk.............","..uuAAAnfAubfffkkkbkukbbbuuk..kkbepbbAkffDfbkk..........................",".......Cufkkuukkbukkbbkuu.......A......................................."],"height":21,"cx":36,"engines":[[1,13],[1,17]],"guns":[[58,10],[69,14]],"bolt":"#ff4a3a"},
    atat: {"aim":[0.72,1,0.12,0.56],"hip":0.55,"legs4":[[0,0.21,0],[0.22,0.41,0.5],[0.42,0.62,0.25],[0.63,0.83,0.75]],"stride":4,"rise":4,"pace":0.42,"beats":4,"heavy":3,"head":[0.72,0.12],"bite":5,"bolt":"#ff4a3a","guns":[[84,21],[82,26]],"ground":true,"pal":{"a":"#2d3037","b":"#757a83","c":"#646973","d":"#9297a0","e":"#838891","f":"#b6bac1","g":"#a2a7af","h":"#cacdd3","i":"#c0c3ca","j":"#aaafb6","k":"#6d727c","l":"#d3d6db","m":"#3f434b","n":"#5c616a","o":"#1c1e23","p":"#50545d","q":"#474b54","r":"#26282f","s":"#9a9ea7","t":"#373b43"},"rows":["...........................abbbcbddbedfgddb............................................","........................edhfifhgfffdfjhffffffheeb......................................",".......................cdffgffgdffikfghgghlllhfdd......................................","...................edgccdfgfffgffihgffledffhlllllheb...................................","................abdfffccgggfjgffiffbfflcbdfffihllllleb.................................","..............cdfdgffjmnejijfjifffgcffheeefddidgillllllfe..............................","............befffcdgjfcbjffffffffffgffhbeihffiifiiiilflllfge...........................","..........egfdfffggfffndfffffffffffffflcdfiiffhfhigjlooooaam...........................","........edfffdfffgjjggpefgffffffgfgdffhcgghhfiijhdjdhppnpmqr...........................","......cjgjjfjdfffgggddqegdffffffgfdgfhicffideefiifiilpnbbppme..........................","......bfffjjgdgdddgfjecgddffffgfffgfffjniiedffeiibiifccbbmnmc..........................","......cgffjjggdgjbgffbpdjgfffigfffiffffpficefjeifdiidcnbbmcme...bbe....................","......kdfffjdbbggbgjicpgfgjffffffhgffhdniiegfdeiifihdppccaprggillljebdgec..............",".....pbjffjjdgegjejjhcnggjjffffffigffheeiieeckgiiiihepmncancfsgjflff.glhfge............",".....pdggjjfggdeeeggfpcddddddesdsgedgibeihijfihiiihhbqefeeeegdhgbbbcfhlllhjfd..........",".....pbbbeeeegbbeeggiqcenbffgfffffgfffbdififfiiiiiihcpinbebcddgcdedegfflffhlfg.........",".....pcdggggegddfdgehpcccbffffffffffgikdjdfggifiihihapebccpfgfb.bbihfddhkpbbnnb........",".....pkdggggeggggdgdgpcncbffffffffffgjcddgidjifiihilancappabgggecgllldghllllllhe.......",".....pcgggggggjgegjgdnccbcggfffffffjgfndgfffjefigfihobpnaanbbcbbcgfgedglfldddddk.......","....anddddddeggebdggdnekenffffffffffdfndfiffffiihffhopoooodggjfbmqbnnbnsfgpnnnnnpar....","....pppcnnpncceeggdedpbbsbffiiffffffgfnnnbgffsiehddfmooooogggfgeqpnnnjdfipnpnnpnr......","....pbeeooopbbedddekcqkppcbkkbbbbbebegrbeebgiffdfjfgmoooooeddifecqmpedgdlljbdddlf......","....peenooaoompccbkccpggggggddgggjfjgdnpqpcnnnnbbbbdoooooommmmmbnbpkbromroaaraoaa......","....oppapppmoaqrrororopnnnppppnqnnpnncooooooooooooooooooooonppnmpmmmmcoooomepcbam......","......ooooooooooooooooopppprrprnpppncpooooooooooooooooooo..prmppr.cnnnqcfeedggdmpccddda","......oomooooooooooooooppmnrnpappppnooooooraooomooooooooo....oooo.c.kooooooooooooo..oto",".......pnoooccbgnoqpmqropqcoponqppnoommrpbbcddmopmoooooom.........ooooooooooooo........",".......cbmmbpeecfprpomoonncoconaccpoomombnbdpfgppcoooooomp...........mmomo.oooooo......",".......pnoabgggcgemprpqorppppppmppooopmmcbggdbhepbpmomooopc............................","........praegefceenqmncmmoooooooooommcncbddjdahccbgmomoomnc............................","........npabeggbdcpppnpmrmmpooooommpopmccdgggbepqbbooooomnq............................",".........mpcppppdmocpqcnpaaoooooormmnnppbbnnmcdgpcpoooommqp............................","..........bebbcbdcrncmqooooooooo....qppnacqpcegjmpoooommponc...........................","..........gebbkefcorooooooomo..........onckccdghnootommpmmnn...........................",".........cdebcejfp...ooooommm...........cebccdfhb..oooooopnc...........................",".........peedddfdp...mmottmmr............seegdgdc...omommppb...........................",".........cddfdgfc....mmommpcc............bbgfgjld...mqmmmppbc..........................",".........bdgjdghe....mqqpppcn............edgjgfhj....mqppppbb..........................",".........bdejeghe....mpppppnc............bddgdgig....mpppppcb..........................",".........cebbefjb.....pppqqma............cgcncggb....mpppppqp..........................",".........ncppcenn.....ommmmpp............neccpcec.....qppmmpe..........................",".........begebgp......mqpppnb.............rbedbjj.....ompnpceb.........................",".........edjegfb.......pppppd.............pegfdfi......qnnnnbe.........................","........bbdgegf........qpqqmna............cedfbgf......pnnpnne.........................","........nnpndge........mqqppmq............abccejbc.....ppppncna........................","........enbknfc........moppobd.............kpcpehi......pqnpodid.......................",".......cpggsnlgd.......ompmqcce............ccebplhd.....mopnpcfd.......................","........cgdepfeb.......mmmmmcn............cpddepfeb.....apncqndb.......................","........omnppec........monprpq.............cbbbnecn.....poncocnp.......................","........nncpcqm........omppmrq.............pmnpcnm......mppcpnaa.......................","........nncpcgc........mmppmpn.............mnecpge.......mpnaqbb.......................",".......c.efcgc.........rqnppcp.............ncbccec.......mqnpnbc.......................",".......qedgefj.........oqpqpnp.............cbgddhe.......mpcnneb.......................",".......cencdje.........qpmrnc..............cbdddfb.......mpppnbg.......................",".......bddbdie.........mppmpc..............ebpbdld.......mnmnpcg.......................","......cbbdbbfn........mqmmoopa.............dggddhe.......rnncmneb......................","......egggddbt........rpnrpnbnn...........bdescbdc.......mnqnnceb......................",".....bbdeegghgb.......ppooppcbc...........bdgdgdid.......mpcrccbie.....................",".....bnpebcbhhe......opopqomcap...........bdbedblie......qpoppmcfd.....................",".....panebnebmc.......oopmpmrrr..........pnpbbmngde......popnpmnoo.....................",".....mnmmpnprc.......mmrrmomone...........pp..pcpor......oonmqmpoe.....................",".....noapmormgd......ooaooo.mmb..........qmqrqpnodd......mocmmomred....................","....aaraomo.pec......mocmpncmopr.........qrropommbh.....omocooooond....................","....pqnbedgkmcn.....momamnbbmpbb.........praoaoampj.....momnpcbbmpbc...................","....nacp.fhgqchb.....ompmncbpooo.........ppcbdifqned....mompncedmpec...................","....mmcnbgjgmmm.....ppmnmpqpqpabc........mpcbgffnncn.....omppnccqoop...................","....cpenbgdfgckeb..pqppncbdbdebcd........amnppbecook...ppppnckedfdcdj..................","..pbbbbfhllllhjbf..mqpnnpnbbbcp..c.....cddcdllllllggf..mmccbcdhgigbbdc.................","..pc.c.nnggffcfe....qomppcbbbcn.pa.....npnkbnbfgjdgdje.nrcccp...e.edgb.................","..pcppaccggffdecnaoopccoopbnnnponbc....ppcbbndjfjddgdaomoompnc..b.cnnc.................",".pqedg.onbesddmbdcaooooooooooooooo.ooooackbrceddddcaeearcbboomnmncpocen................","..oaop.oo.r.oo.......................ooancmoorapcaaompooo...o.o........................"],"height":72,"cx":44,"engines":[]},
    atst: {"aim":[0,1,0,0.48],"hip":0.5,"legs4":[[0,0.45,0],[0.46,1,0.5]],"stride":6,"rise":6,"pace":0.9,"beats":2,"head":[0,0],"bolt":"#ff4a3a","guns":[[35,24],[33,26]],"ground":true,"pal":{"a":"#26292f","b":"#30333a","c":"#626771","d":"#9499a2","e":"#595d67","f":"#6a6f79","g":"#7e838d","h":"#767b85","i":"#a7acb4","j":"#8a8f98","k":"#373b42","l":"#9fa4ac","m":"#cccfd5","n":"#b3b8bf","o":"#bec1c8","p":"#4b4f58","q":"#3e424a","r":"#1a1d22"},"rows":["...........aaabbacdeafaab............","..........edgghgggighjjggk...........",".......cjghcddddddgfgdgcjdfa.........",".......eglmnjdinjlggfgfdggfgf........",".......egggdnmdfgidfcgjcjfdcfgbb.....",".......ehjjggfjodfcdngggjiddlijf.....",".......cgjdjjggpjioijceccffffgfnm....",".......cgddjgfhqdjggnmnnilommddgdk...",".......cgdjjggcegjhghmaghggggrfhgk...",".......cgjjgggqfjjjggmbrrrcidrrrah...",".......cgjgggkqefjjjgihrrregharrad...",".......cgjjgfqcpqpgjddirphdmmngacd...",".......egjggapcjidpjdgmdimnmmmomlk...",".......ehgjgkpfhlngcggiimmmmmmmmmq...",".......eggjfkaedcdipgjigoommmmmooq...",".......chgjckahcicicdjdgmmmmmmmmmg...","........paabaaapgclfgggjmommmmmnnj...",".........eppaaareajegggidnmnmmmnmgc..","........cccpaaarppfpjchigiommmonngk..",".......ahgjjgcbabpppcffdgoinnnddjc...",".......rcpecegpqpqkcccggdhccfffedd...","........crkbrqpqkkpegeghmmrrrrrrnd...","..........krkkrqcpcpcfggimrrrrrrjh...","..........eqbbkbrrahggfgdoaccffajh...",".........pcceqkbbrrfgdcghoapcfdcha...",".....chepakqkcparrragjfgcibqqaaarecc.",".....hfgccgdgpqppkrrfcgfcikrpparccaec",".cjdacfjcccomirapgleqcjrrrbkarrppaacb","eppjgfepcgcgmmrqaccparrrrcrrrrrara...","apcccjccegcgddrbreffebaekgcprepp.....","aaqccgcapepfcekqqccqrpaarkrrr........","ekaepcpppapkbrkkqrrbrrrr.............",".cfqarr...........rrrpra.............",".aaqcar...........rrkpp..............",".peecp............bkqep..............",".acccp...........kbpqep..............",".ejchp...........rrphee..............","kecifeb..........rkajgfc.............","aeplgcq..........rrpejd..............","qpceii............rrbgj..............",".rqegi............bqgfnr.............",".pcghna..........rrrfcnr.............",".qpfhok..........rkqdcoa.............",".phfgmj...........kpdema.............",".phfgmj..........qkplemb.............",".cchjmf..........pqkdcmq.............","reefgog..........arqgkid.............","rapcgij..........krqgccg.............",".pqpfkg..........erkpepp.............",".crkppk..........carcphe.............","rpkpehp..........ekbefpc.............","earpgce..........ekbpcac.............","prkegppa..........rkfjjgg............","..qeofed...........pedpec............","..aegabe...........qpqaia............","..pepalb.............qegg............","....keff.............qpppr...........",".....paea............pcjace..........","....acdaaa...........acirahgh........","....pegrejfc.........ppprfghg........","....ppqbfgdlf........cacolfgodc......","....fpdnnhgong......pffonnmcgnma.....","...peginimgggfb....acpgjjimmcpaab....","..aecdgjdnoekcnj...raehgjjindprfng...","...rraeccggirpfi.......rrrrrbarqei...","..............ace................r..."],"height":66,"cx":19,"engines":[]},
    atte: {"aim":[0.2,0.85,0,0.22],"hip":0.68,"legs4":[[0,0.16,0],[0.2,0.36,0.5],[0.38,0.54,0.25],[0.57,0.74,0.75],[0.79,0.97,0]],"stride":4,"rise":4,"pace":0.75,"beats":4,"turret":0.2,"bite":4,"bolt":"#54a9ff","guns":[[72,5],[86,30]],"ground":true,"pal":{"a":"#707171","b":"#3e3f42","c":"#323336","d":"#b4b5b0","e":"#a2a39f","f":"#868785","g":"#7e7f7e","h":"#959693","i":"#ecece4","j":"#c4c4bf","k":"#222327","l":"#5e5f60","m":"#aaaba7","n":"#666768","o":"#cecfc8","p":"#4a4b4e","q":"#555658","r":"#e0e0d9","s":"#872c26","t":"#d7d7d0","u":"#6e2520","v":"#a53e33","w":"#5c1f1c","x":"#2a2b2f","y":"#96352c"},"rows":["..................................abcbdde.................................................",".................................fgfah.iid................................................","...............................gfhfeeeediie...............................................","..............................fafefedddddiiiiec...........................................",".............................cafghddddehhdjjejdec..........babffgafaddeca.................",".............................kafffhhhakcclaelfdcghmmeeehfffbnbbcckkkckkkk.................","..........................fgggfhdoiiielalagekpqkkkkkkk....................................","..........................fhhhffaadjrdkpckpgpkkkb.........................................","..............................kkkkkkkckkkbpkkk............................................","............................kbbbkkkkkpaffaeeakkclllckckkkk................................",".......................ajojeriiiiiinkqgfcssssfffdehjjjrrrriaqlfl..........................","..................bfhemtrojorrrrrrdkkblqusssssssvvvhjrrrrriollfdf.........................","..............gfejeehdrrojtrrrrttolkkplwsusssssssmejrrtrrrrijalhoe........................","..........ffddeemeefjrrorrrrrrrrrekkpladddemdddeddoororrrrriioapfjja......................","..........emehmjjjdorrorrrrrrrrrrkkxlajrrrrriiriorrorirrrtrrirreaaafbc....................",".........fdjorooodorrorrrrrrirri.kkkldriirrrriiriirrrrrrriiiiiirfjiiiiiojmhgc.............",".......fddmmdmmmfeeheeeeedeeehedkkklameeheehhhhhhhdjjjjjddjddjjdep......ddemirje..........",".......feeeeellqneeedmdmmdmmdhmqkkleaehmeemeeeeemhejjdggafmeeoiiig.hffffhd.hejufe.........",".......meeffacmalehemmmmmmmmefhkkpaaaghmmmeeeeeeefdjjefahgdmdmiiieaffaedrim.fhoyse........","......ackkakccgqgeeeemmdmmmmehakccclplemmmmmeeeeefdjjhfafadoodjiirpapuedrijhbl.teum.......",".....cpfckkkkkkxheemdmdmmmemmmlghffehfmmmdaqlqgeefjjjhlclfeddjmiiiaakpshddjffllg.jufg.....","..alxlgfdddmflcxmdeddemmmemmefefhfffffhemdfhfgfeefdjjoehemckkpdjiifqpkwsshfefqllcfoiid....",".....kkfeeedjddfedemedddmeeeekkkkkkkkkaemdddddeeehdjjjmdmdalfaediijlpqkpwpkpqqxpcglrork...",".....kleeeeeemefmhdeeeeeeeeefkkpkpkkpknemjjjjdeeefdjjjddddfedmhdjiiaqplaaanje.fgghlmoogk..","......feemmeeeeheeeeeemddeeeplcclplclkqemdjjjjeeehjjjdddddfmddeddiielkbpplehie.fhfldorh...","......faffffaaahffeeheeheeehkllgfalflckmeemeeeeedfddjememmedddjeddiouulwussheroe..labbc...","......llllllkkkkkkpllllllqlckkkkkkkkkkkqllllllnnalaalllllaaadddeeerifyyyyeeeyertd.gckcc...","......pllllkkkkkkkklllqllaakqkppkqcgkkkklnaaaaalqkkkkkkkkkkkpanlalaapllaagggaahhgpaccc....",".......plllcfdofxckqpkkkblbkncahjelplcpkplkpppnlkkgejrgkkkbkkllppabkkkkkkkkkkkcckkqkkc....",".......bllleafdrgkkklkpcpnkkfaflhrdaxkkcklpkkcqqkcalgdrcqkcbkkaanlkkbpckkkkklfhkkknkccc.bb","........plangdejmpbkpqqllpkklfceeetfnxkbkbqbpklkkflejhrhpkbppkcagkkllfhlkkkbqffqnplcfkkcxk","..........llajfjeqbpkkkkkkkkkfqddfjalpkpkbkkkkkkk.nfhfdlaklcppkkkkpbhemrkkqbqpfkkkkkk.....","..........lfpledapkkkkkkkkkkkfclgehlpkkbkkkkkbkkxcaclfffacllckk...qlfemokkkqpbblk.........",".........fffaahfpb.kkkkkkkkkfgalgelpkkk.kkkkkkk.kklffflabbkk......paafmfkkkx..............",".........eeklglkk..........felcaakkb....kkkkkb.....bpklfdbh........qgflkkkbkp.............","........aeaclqak...........eecxpapk.....bbkkbp.....blaplhhc..........kkkkcbbxa............","........hfccgnxk..........lflblaax.....kbkkbp.......kqgclhab..........kkbkcblcc...........",".......cexcgfkk...........hfclgakk.....kbkbp.........aallahf...........kkpccpqap..........",".....heodcafgk..........afjacafck.....pplqbp..........llaeohf...........kbbpplaeh.........","....nflfofgqpk.........aglerallxk.....bbkpla...........lgqfjdh...........bbbqklefh........","....flddedlb...........fpdejdqc......kbplback..........fcdfjdh.............pkgqgfh........","....nnffhfkp...........alafellb......kbkpblk...........lqaaega.............pblpacl........","....pfaahkk............pgaffkp........bbppkb...........kanafkp.............bppllk.........",".....kpnck..............klqkk.........kkkkk.............k.pkc...............kkkcc.........",".....lfkeca............kghlhl.........kkqbpp...........klnceag..............bllfal........","....lpffdhf............pqhgefp.......pbkqqala..........ppagfmhf...........pbplhejdd.......","...pahjriija..........qfdtiiija......kpqlaggg.........klhjrriid...........bpldorirj.......","...lggdoriod.........klaejtirtm......bqqlagafq........pafejriroc..........pladjriorl......","..plaahdmdhfa........qlahedjdjhq....kbpkplpplpl......kqlahddodmgp.......cppllaemefhdf.....",".lalafmmffdgfn......capgfeffhelea..bqbpplpbqppqc....kaalfeeefegfeb......blpqadehgeeahl....","pbbkllflkpglbbp....pbkkqflpqgfkbpplbkkkkbkkkkkkb....kbbxqenqlehkpb......kkkkklcpbkckbp...."],"height":51,"cx":45,"engines":[]},
    aat: {"aim":[0.5,1,0,0.42],"bite":4,"bolt":"#ff6246","guns":[[57,22],[17,33]],"ground":true,"pal":{"a":"#7e6342","b":"#433525","c":"#241c12","d":"#a4845b","e":"#382c1e","f":"#5f4b34","g":"#70583c","h":"#886b46","i":"#2e2418","j":"#ba9b70","k":"#c3a579","l":"#d1b587","m":"#977751","n":"#b29268","o":"#50402c","p":"#5a5b5d","q":"#636465","r":"#47484b","s":"#25262a","t":"#3f4043","u":"#898a88","v":"#7c7d7c","w":"#1c1d21","x":"#747574"},"rows":[".........a............................................................","........ba............................................................","........cc............................................................","........cb............................................................","........cb............................................................","........ca............................................................","........bdefgaah......................................................",".......fighdjklljhhhhh................................................","....gdddeamdnjlllddlklddbfaf..........................................",".hamjjndegamdjkljjdlllkadklja.........................................",".djjjnjdfgghmdjklnkkjkkkjllln.........................................","gdjnnkjnmbfaamdnnkjjljnlkddjka........................................","gmdjjjjkkjnjgjnklkkjnjjdmdmgme........................................","adnnjjjjjjjjjlkfanjddfehjnjjac........................................","bmmdnnjjjlllkjdfaklkgcfodjkklhoe......................................","egajkjnklllljdmedjkdmcofbdnjljmhe.....................................",".cnjjjllllkjjdmoamhmgcboeeaacgdnjdmh..gmjmh...........................",".cmdmklllkjjddhfcgageafbfeffbaeehmdjnaadmdjndha.......................",".goefnllkjdabecceceanjjnmgffamlkfgfbmnjjdmhmdnkdh.....................",".agffbecccccccchmmddjjjjjjkdmadllljheeahdjkdmhhmf.....................",".aaffffoocccccahmmdddnjjjjjkkjhdlllkmaffefmdnjdepqqroof...............",".aaffaaaammhhfofghmddddnjjjjjjlddlllkhfc..cefaagestudvvpf.............",".gaaaaaaammhhgaagefahddddjjjjjjkddllljg......eccofeuusspw.............","..gagaaahdddmgahaagfffhddddjjjjjjhdkkjm..........swogmaps.............","...cfaaahdddhfahjjdmaaefahdddjjjjdmjjjjf............cefgaxc...........",".....efahdmhdjkjkljdaahaafbhmdddjjdmndhm...............icss...........","...o...eadnlllllndmhagahmddhhagaaaaohdjlg.............................","..hddmmjklllkjjddamaggamhmdddjjjkklndjdmmf............................","..ahmhbjdnkndddmhaagfgghmdddnjjjjkkmhmjkljh...........................","...eadmhmmmhmhaaafagoaahmdddfadmdjjgddjjkllna.........................",".....cbdcbfhagffccefaaahmdddddjmdkmadmjjjlllkm........................","......cfbmgccfhcbfffgahhmddddjjjjkahdhjjjkllllf.......................",".......ccccogccepffaaghhmmdddjjjjnahddmjjjklllng......................",".......coocaheobieoaaahhmhgmmdjjjnahddmnjjjkllla......................","........cedjjjaeggfaaahhmaghhaddddfhdddhjjjjllkdb.....................","........cahdjjmfoafgaahhhagahadmddfhmddnhjjjjklja.....................","........fhadhacoegafaahhhafaaammddfhmddnjmnjdjkjhoe...................","........ehhhbdaceoaafaahhhhaaghhddghhmddnjdmdnjddmdgbb................",".........fmfcbdcecoafaahhhhmdmmmdmaahhdddnjjjmmdlmdddhaee.............","..........bfcbfmcecfafahhhhmddddnhaghhmddddjjkjjjdmmdnndmac...........","...........cbccamccfaagahhhhmddddahaahhmddddnjjjljdkjjjkjjkae.........","..............ccaaaaahfgahhhhmdddaafbahhmddddnndlldjkkkkkkkjna........","...............bahmmhhacfahhhhmddgfmaeahhhmdddddnkldllllllkkkja.......","..............eofgahagffobffaaahhffaddagahhmdddmmkknanllllllkkkh......","...........eeaaaaggffggffffooeeeeccgamddaghhmdmhmdjlhdmjlllllkkko.....",".........camddddmmmhhaagaggggggggffeeghmjngahhhaahjldhdmdlllllkkla....",".......eamddddddddddmmmnnnnnnnnnnndhaffgadjmaahddhdjnjndaklllllklne...","......fmddmdddddddmddjkjjjjjjjjjjjjjjndaffhdebddnndndmjjklkklllljld...","....ohdddddmddddmdjjjjkkjjjjjjjjjjjjjjjjkdfcfohmndddllllllllkllllkla..","...fmddddddddddmdnjjjjkkkkjjjjjjjjjjjjjjjkkdafbgddkkkjkkklllljlllljjb.","..ohmdddddddmddkkkjjjnnnkkjjjjjjjjjjjjjjjjjkjmggjkkjkjjjkkkllljkllkja.","..ammmmddddmdjjjjjjjjjkknnjjjjjjjjjjjjjjjjjjjkkkkjkkkkjjkkjkllljklljde",".emhhmmmhhhdjjjjjjjjjjjjkjjjnjjjjkjjjjjjjjjjjjjjjjjjkkkkkkkjkllljllkde",".aaahhhhaaddddnjjjjjjjjjjjjjkjjjjkjjjjjjjjjjjjjjjkkjjkkkkkkkjkllljklde",".gaaahahgdddddddddjjjjjjjjjjjjjkjnjjjjjjjjjjjjjjkkkjjkkkkkkkjkllllnlde",".faaaaagmdddddddmdddnnjjjjjjjjjjjkjjnkjjjjjjjjjjkkkjdkkkkkkkkkklllkjje",".eogaaagdddddddddddddddddjjjjjjjjjjkknjjjjjjjjjkkkkjjjjkkkkkkkklllldhb","...cffgamdddddddbccahddddddddjjjjjjjjjjjjjjjjjkkkkkkjnjkkkkkkkkklkjgoe",".....ccfhmmdddddwwwccmdddddddeednjjjjjjkjjjkjjjkkkkkjjjkkkkjkkjjkkh.c.","........cgahhmmdcccoofmdddddcwwcemdjjjjjmdmjkkjkkjjjjjnjjjjjnnnnda....","..........eeehhhmobbgggdddddccwbcbmddjjbwwcedkkkkjjjjnddnnndddmhe.....",".............eebbmahagmmddddacbcfgfdddjcwcbcbhkkkkjjnndddmmaeecc......",".................eebaaaahhhhmafofgfmddddbccogfjjjjndheeeeccc..........",".......................ceeebgmmmmhhmhmmmdfooogdddddb..................",".............................ccccffaahhhamdddhhhmgb..................."],"height":65,"cx":35,"engines":[]},
    cw_phase1: {"height":50,"walk":16,"bob":[0,0,-1,-1,-1,0,0,0,0,0,-1,-1,-1,0,0,0],"kneelDrop":11,"cx":16,"muzzle":[13,-29],"pal":{"a":"#67696a","b":"#89898a","c":"#2c2d2d","d":"#afb0b6","e":"#636260","f":"#909197","g":"#7d7e81","h":"#73747c","i":"#c0c1c4","j":"#47484e","k":"#585960","l":"#d1d1d3","m":"#dfdfe2","n":"#eaeaeb","o":"#a5a7ac","p":"#3f3f45","q":"#1c1c20","r":"#c8c8cd","s":"#9a9ca0","t":"#37373b","u":"#4d5159","v":"#242527","w":"#b6b9bf","x":"#555349","y":"#706c61","Ѐ":"#464748","Ё":"#5d5d5e","Ђ":"#1e1f1f","Ѓ":"#77787c","Є":"#434341","Ѕ":"#626367","І":"#555658","Ї":"#4e4f54","Ј":"#838385","Љ":"#303135","Њ":"#3c3d41","Ћ":"#8e8e8f","Ќ":"#98989a","Ѝ":"#9f9fa0","Ў":"#707275","Џ":"#2b2b2f","А":"#131316","Б":"#88888b","В":"#696a6d","Г":"#252528","Д":"#34373d","Е":"#18191b","Ж":"#7c7e82","З":"#3a3832","И":"#4c4942"},"upper":["............ad........................",".............ehca.....................",".............jkmdl....................",".............gmmmil...................","............hddmmima..................","............cpgdmimi..................","............cfcggjgs..................","............kfscqqqj..................","............sohcmqbh..................","...........qgmmfftcl..................","..........qjhflfmmni..................",".........jboabcomiam..................","........qolnakgccccql.................","........bolnjcmmddnjnt................","........jslmjdlmmnnnbi................","........ksdjqhmmmdnnqq................","........jeslqfosllddec................","........dolmffllllltd.................","........uomcbdllfjqq..................","........qkqcpoiccqjq..................","........tpjmlmmbqqqq..................",".........qoolloimcbm....i.............","..........aoooosscdi....s.............","...........hcgqccdhq..................","...........jbccglidc..................","..........cfdqssloct..................","..........joiqqllmjqc.................","..........pdiijelmjdi.................",".........psdildqilaioc................"],"gun":["......................................","......................................","......................................","......................................","......................................","......................................","......................................","......................................","......................................","......................................","......................................","......................................","......................................","......................................","......................................","......................................","......................................",".....................q................","................qjqqjqqpjjjqq.........","...............ccqjqqqpeeexxj.........","................qqqqjqqqjjqqqj........",".................c..qjcjqqqq..........",".................c..cccctt............","................cb..q.................","......................................","......................................","......................................","......................................","......................................"],"legs":[{"top":27,"rows":["............ЈЋЀ.ilaoo.................","...........ІІЋЋЈoklipq................","...........АЅЋЋЈqllim.................","...........ЄЅЋЋЈgflliq................","...........ЇЅЋЋЈeflliq................","...........ДЃЋЋЁaflll.................","...........ЀВЋЋЅqsill.................","...........АВЋЃІpsllqu................","...........ААЂАЂ.qqcfg................","...........ААЃЌЉ.qqpih................","..........ЉЎЎЂЋ..osdcp................","..........ЏЎЈЈЂ.josii.................",".........ЏЁЈЋЋ..pbill.................",".........ГЁЋЋЂ..tblll.................","..........ЅЋЌА...almi.................","..........ЅЋЌА....oli.................","..........ІЋЌ.....glm.................",".........ЁЃЌЈ.....fdm.................",".........ААЃЂ.....bdbq................","........А.АЕЂ.....qqfm................",".........АЁЎЈ......qodiq..............","...........ЁЈВ.....qhfod..............","............ЎЌА......................."]},{"top":27,"rows":["............ЈЋЀЎilao..................","............ЎЊЋЈoklipc................","............АЋЋЈqlliq.................","............ІЅЋЋfllio.................","............ЄЎЋЋsllii.................",".............ЀЅЋafllb.................",".............АВЈqsill.................",".............ЏВЋpslqg.................","..............ААpqcfj.................",".............ЉЎААqqdh.................",".............ЏЎЈЃoocc.................","............ЏЎЈЋjoiif.................","............ЉЎЋЌpolmo.................","............ЅЋЌЋtolmc.................","...........ІЅЋЈЏjslip.................","...........ЅЋЌЈ..flmq.................","..........ЁЁЃЈ...glm..................","..........АЎЃЈ...fdm..................",".........ААЎЅ....bdbq.................","..........АЎЅЈ...qqfm.................","............ЅЈА...qodiq...............","..............А...qhfod...............","......................................"]},{"top":27,"rows":["................Ў.....................","..............ЈЈЏЏaoo.................","............ЈЋЁЋoklipq................","............ЎАЋЋqllim.................",".............ІЅЋgflliq................",".............ЁЎЎeflliq................","..............ЀЅЃaflll................","...............ЏЎqsill................","................ЏВsllqu...............","................ЏЎqqcfg...............","...............ЁЎЋЈqpmj...............","..............ЉВЃjoicgh...............","..............ВЎЋpolif................",".............ІЅЋЌbllm.................",".............ЁЃЌЈalll.................","............ЁЃЌЈ.olip.................","............АЕЂ..fliq.................","............АЅЃЃgfli..................","............АЇЃЈbdri..................","...............Ўboqc..................",".................qoicq................","...............q.qbdimq...............","......................................"]},{"top":27,"rows":["...............ЎА.....................","..............ЈЈЁАaoo.................",".............ЋЁЋoklipq................",".............ВАЋqllim.................","..............ЅЅgflliq................","..............ІЇeflliq................","................ЅflldЌЇ...............","................qbsldfЅ...............",".................pslqcЈ...............",".................qqcfoЏ...............","................ЉЁqqdm................","................josddl................","................policc................","...............Іbdlmb.................","..............ЁЁalll..................","..............ЁЎolmq..................","...............Аflmq..................",".............А.АfliЌА.................","...............bdri...................","..............bqacq...................","...............qodis..................","..............qqbodmq.................","......................................"]},{"top":26,"rows":["................Ђ.....................","...............ЎА.....................","..............ЈЈЁААo..................",".............АЉЋoklipc................",".............ЎАЋqlliqp................","..............ЂЅflliiД................","...............ЎslliiЅЇ...............","................afllbАЃЏ..............","................qsillЂЁЇ..............","................pslldЈЂЏ..............","................pqqqcЈЅ...............",".................qqfjЌ................","...............josobhЈ................","...............policcА................","...............bolmЌЈ.................","...............allmЈЈ.................","...............olmpЂ..................","...............flmqЃЈЌА...............","..............gfliЅЁЃЈЃ...............","..............bdiiА...................",".............bqac.....................","..............qodis...................",".............qqbodmq..................","......................................"]},{"top":26,"rows":["................Ў.....................","..............ЈЈila...................","............ЈЋЁЋqllio.................",".............АЏЋclliq.................",".............АЅeflliq.................","..............Вoflliq.................","...............qsllmЂІ................","...............asllfЃЌ................","...............slldАЏЈЇ...............","...............qbcquЃЂЏ...............","..............jqqdmВЈЈ................","..............osdglЈЋЋ................",".............poiiicЋЋЋ................",".............bolmlЀЋЌЈ................",".............tslmcЅЋЋЈ................",".............jomi.ІЅЌЈ................",".............sfli.ІЅЌЈ................",".............glmi.ЅЁЃЂЃ...............",".............bdm..ЁАЕЃЈЈЌ.............","............bqacq...АЁЃ...............",".............qodisА...................","............qqbodmq...................","......................................","......................................"]},{"top":27,"rows":[".............ЋЀЈola...................","............ЈЊЋqqllio.................","............ІЄЋgclliq.................","............АЅБeflll..................",".............ЁЎfflii..................",".............Ѐpblldm..................","..............Аslllb..................","..............psllgЉ..................","..............qqfqcЌ..................","..............cqpmjЂ..................",".............goicbЈЈ..................",".............polifЋЌЃ.................","............tblllЎЋЌЈ.................","............jslmlЁЋЌЈ.................",".............flipЉЅЋЌ.................","............gfmi..ВЋЌЈ................","............bfli..ІЅЋЈ................","............bdi....ЁЃАЌЂВА............","...........bqacq...ЁАЎЎЈЈ.............","............qodis....АЁ...............","...........qqbodmq....................","......................................","......................................"]},{"top":26,"rows":["................i.....................",".............ЋЀЈoqa...................","............ЈЊЋЈqbioo.................","............ІАЋgslliq.................","............АЅЋslldl..................","............ЁЎЎfllii..................",".............Ѐpslldq..................",".............Аpslll...................","..............gslfgІ..................","..............qqcquЇ..................",".............cqqdmЂЂ..................","............josichЈЁ..................","............polliЋЋЋ..................","............bolmЎЈЋЋ..................","............almlГЎЋЈЏ.................","............flmiЉВЎЋЈ.................","............flmq.ВЅЋЈ.................","...........gfli...ІЋЌ.................","...........bdmi...ЁЃЃЂ................","...........qqfm...ААЕЋЃ...............","............qodiq..АЁЅЈЌА.............","............qhfod...ЇЁЅЃЃ.............","......................................","......................................"]},{"top":26,"rows":["................i.....................",".............ЋЀЎsqa...................","............ЈЊЋЈqbio..................","............АЏЋffliiq.................","............ІЅБflldm..................",".............ВЎolliq..................",".............Ѐpdlld...................",".............Аpdlrl...................","..............qfldЉ...................",".............cqqfcЇ...................","............joodijЁЏ..................","............poiophЂ...................","...........pbiliЎЋЈЎ..................","...........tolllЎЋЌЂ..................","...........fslicЎЋЌЈ..................","...........slli.ЀЋЌЈ..................","...........glm...ЅЋЌ..................","..........bdmi...ІЋЌ..................","..........qbdi...ІЃБЂ.................","..........qqfc...ЁАЀЂ.................","..........qosd....АЎЃЈВ...............","...........hdiq..ААЁЎЃЌА..............",".............dq.......................","......................................"]},{"top":27,"rows":["............ЈЋЀЎila...................","............ЎЊЋЈqllio.................","............АЋЋЈclliq.................","............ІЅЋeflli..................",".............ВЋoflii..................",".............ЀЅbsldm..................",".............АЃasllf..................",".............ЏЅslfd...................","..............Аqqcq...................",".............jjqqdm...................",".............boicdh...................","............poillcc...................","............jolmlЋЌ...................","............flmlЋЋЈ...................","...........gflipВЌЈА..................","...........flmi.ЅЋЌ...................","..........bbdi..ІЋЌЈ..................","..........qodi..ІЅБЈ..................",".........qqof...ЁАЀЂ..................","..........qofi...АЎЃЈВ................","............fiq.ААЁЎЃЌА...............","..............q.......................","......................................"]},{"top":28,"rows":[".............ЋЀЈЎЂaooc................","............ЈЊЋЈokliq.................","............ІАЋЋqllimq................","............АЅЋЋЖfllii................",".............ЎЎЋЋslldb................",".............ЀЅЋЋaflll................",".............АЁВЋqsild................","..............ЏВВЎfsqqc...............","...............АААgcqqm...............","................tposcpl...............","...............jbolicdj...............","...............fslliib................","..............gslmmm..................",".............fflmipА..................","............bodmiЋЈА..................","............qvciЅЋЌ...................","............qfddІЋЌ...................","............qhdiqЃЌ...................","...............odqАЂ..................",".................АЎЈЂА................","...............А.АЁЃЈЌА...............","......................................"]},{"top":27,"rows":["....................o.................",".............ЋЀЈЎЂaipq................","............ЈЊЋЈЁlbliq................","............ІАЋЋЃqlldiq...............","............АЅЋЋЈqfllib...............","............ЁЎЎЋЋbsolll...............",".............ЀЅЋЋЋhfdldg..............",".............АЁВЋЃІbslqqg.............","..............ЏВВЂАpjoqqm.............","...............АААЅposopf.............","...............ААЂboiicbm.............","...............ЎВЈsfllic..............","..............ЏЎЎfllmm................","..............ЏЁfllnq.................","..............Гbdliq..................","..............boqci...................","...............qoicq..................",".............q.qbdimq.................","...............ЁЃЌ....................","..............ЁАЀЂ....................","...............АЎЃЈВ..................","..............ААЁЎЃЌА.................","......................................"]},{"top":27,"rows":["....................o.................",".............ЋЀЎЎЂiipp................","............ЈЊЋЈilblwoq...............","............АЏЋЋЃqpllii...............","............АЅЋЋЈqfrlldb..............","............ЁВЋЋЋЌbfllllu.............",".............ЀЅЋЋЋ.udslqcg............",".............АЁВЋЃІ.pfsqqh............","..............ЏВЋАЂ.qjoopfp...........","..............ЏААЂЌ.posicd............","...............ААЃЈЇbollcp............","..............ЉЎЈЎЂjsllob.............","..............ЏЎЋЈЅslmm...............","..............ЁЎЋЌglliq...............","..............ЀЋЌbddmi................","..............ЅЎЌbocq.................","..............ІЋЋqodimq...............","..............ІЋЌ.fbdid...............","..............ЁЃЌ.q...................",".............ЁАЀЂ.....................","..............АЎЃЈВ...................",".............ААЁЎЃЌА..................","......................................"]},{"top":26,"rows":["....................o.................","............ЈЋЀЎ..iipp................","............ІЊЋЈЎlblwq................","............АЋЋЈЁqllliq...............","...........ЁЎЋЋЈЎqflldb...............","............ВЋЋЈЈboolllf..............","............ЀЅЋЋЁ.afdllcu.............","............ЁВЋЋЅ..qodqco.............","............ЏВЋЅІ...psqqdh............","............ЏАЂАЉ....oscim............","............ААЏЈЇ...posicp............","............ЎВЃЂЏ...bilif.............","...........ЉЎВЈЈ...tollm..............","...........ЏЁЈЋЋ....flmi..............","...........ГЁЋЋЋ....sliq..............","............ЀЋЌЈ...gfmi...............","............ЅЋЋЈ...bdmi...............","............ІЅЌЈ...bdcd...............","............ІЅЌЈ..bqvdiim.............","............ЅЁЃЂ....qbd...............",".............АЕЋЃ.....................",".............АЁЅЈЌА...................","..............ЇЁЅЃЃ...................","......................................"]},{"top":27,"rows":["............ЈЋЀ..laooc................","............АЊЋЈiklib.................","...........АЅЋЋЖqsllmp................","...........ЁЅЋЋЃЎfllii................","............ЅЋЋЈЈslldb................","...........ДЅЋЋЃЁaflll................","............ЀВЋЋЅqdildc...............","...........АВЋЋЃІ.pslqc...............","............ААЂАЉ.pqfdm...............","............ААЃЈЉ..qqbl...............","...........ЂЎЎЂЁ..coioc...............","...........ЉЎЈЈЂ..jolib...............","...........ЏЎЋЌЎ..pbilm...............","...........ГЎЋЌЂ..tblmi...............","...........ЉВЋЈЏ...almi...............","............ЅЋЌА...flmi...............","...........ІЅЌЈ....gfli...............","...........ІЅЌЈ....gfri...............","...........ЅЁЃЂ....fbaliqmq...........","............АЕЋЃ....qqodi.............","............АЁЅЈЌА...qhb..............",".............ЇЁЅЃЃ..q.................","......................................"]},{"top":27,"rows":["............ЈЋЀ.ilaoo.................","............ІЊЋЈoklipq................","...........АЅЋЋЈqllim.................","...........ЁЎЋЋЃgflliq................","...........ЇЎЋЋЈeflliq................","...........ДЅЋЋЃЁflldb................","...........ЏВЈЋЋqbsldf................","...........АВЋЋЃ.pslqc................","...........ААЂАЂ.pqcfo................","...........АААЃЇ..qqdh................","...........ЎВЃІЇ.coocc................","..........ЏЎВЈЈЂ.goiif................","..........ЏЁЈЋЋ..polmo................","..........ЁЎЋЌЂ..pblll................","..........ЀВЋЈЏ..talmi................","...........ЅЋЌА...flli................","...........ЅЋЌ....gfmi................","..........ІЅЌЈ.....fdm................","..........ЅЁЃЂ.....bdbq...............","...........АЕЋЃ....qqfm...............","...........АЁЅЈЌА...qodiq.............","............ЇЁЅЃЃ...qhfod.............","......................................"]},{"top":27,"rows":["............Ј.........................","............ЎАЀЎilaioc................","...........ААЋЋЈqqliq.................","...........ІЅЋЋЖqsllip................","...........ВЅЋЋЈbflliq................","...........ЀЈЋЋЈАolldb................","...........АЃЋЋЋufdllf................","...........ЏВЋЃЋ.asldg................","...........АВЋАЂ.qslqc................","...........ААЂЃІ..qqdm................","..........ЂЎАЂЈ...qqbl................","..........ЉЎЈЎЂ..joioc................","..........ЏЎЋЈЅ..polib................",".........ГЁЋЋЌ...bolmd................","..........ЀЋЌЈ...tslmq................","..........ЅЋЌЈ....fliq................","..........ІЋЌ.....flm.................","..........ЅЋЌ.....glm.................",".........ЅЅЃЌ.....bdm.................",".........ЁАЀЂ.....boqc................","..........АЎЃЈВ....qoicq..............",".........ААЁЎЃЌА.q.qbdimq.............","......................................"]},{"top":36,"rows":["..................cq.qq..ug...........","..................ipqiilfcqhc.........","................Ў.iidllljcqqc.........","............ЈЋЀЈЏАalllllposcim........","............ЎАЋЈЖАlqlfftoliob.........","............ААЋЋЈЈoqfsjbdlmi..........","............ІЅЃЋЈЈЁ....olmc...........",".............ЄЎЋЋЃЅ...glmi............",".............ДЅЏЋЋІ..gfliq............","........АЅІІЅЀЁЎЉЂАЉbbdm..............","......ЁАЀЂЋЅЎЋЋЋЎААЉboqc..............",".......АЎЃЈЌЋЌЋЋЈЎАЋ.qoicq............","......ААЁЎЃЌАЈЋЈЋЂЃq.qbdimq...........","...............ЁЂЇЌ..................."]},{"top":29,"rows":["....................d.................","..............ЀЎЎ.aipp................","............ЈЋЋЈЏАlliq................","............ААЋЈЌqllliq...............","............АЅЋЋЈqfllimb..............","............ЁЅЋЋЈЈofllll..............",".............ЎЅЋЋЋehsllqc.............",".............ДВЈЋЃІqosqqmj............","..............ЀВЋАЂ.pbbqcd............","..............ІВААЎ..joobi............",".............ЏЉВАЏЌ.poiioc............","............ГЁЎВЈЁЌ.tolli.............","............ЉЎЋЋЈЂ..solmd.............","............ЅЋЋЌЋ...flmi..............","...........ВЋЋЈЋ....flmq..............","..........ІЅЋЌА....bfli...............",".........АЁЃЌЈ.....bdm................","........ЁАЀЂА.....bqac................",".........АЎЃЈВ.....qodis..............","........ААЁЎЃЌА...qqbodmq.............","......................................"]},{"top":31,"rows":["....................c.................","...................oop................","..............ЀЈЎАiiioq...............","............ЈЋЁЈЁqjllwib..............","............ІЄЋЋЃoqlllllfu............","............АЅБЋЈЈqfflllqcg...........",".............ВЅЋЋЃЁbofsloqmh..........","..............ЅЈЋЋЋ..qosoqpd..........","..............АВЋЋАД..posfbh..........","...............ЅВААЎ.tbillcp..........",".............ГЏЎЎААЇ.jolllb...........","............ЉЁЎЈЈЈЁЃЂfolic............","............ЅВЋЋЋЂІЌ.flmq.............","..........ІЅЋЋЌЌЋЂ..glmi..............",".........ЁЃЋЌЌЈА...bbdm...............","........ЁЎАЌЈА.....boqc...............",".........АЎЈЂА......qoicq.............",".......А.АЁЃЈЌА...q.qbdimq............","......................................"]},{"top":34,"rows":["...................opp................","................Ў.iibiqb..............",".............ЋЀЈЏАalldilfcg...........","............ЈЊЁЋЖljlllllrqqhp.........","............ІАЋЋЃoepfliilcqqb.........",".............ЅЅЋЋЈЁqoosposodm.........",".............ЄЅЋЋЃЅ...tbolicl.........","..............ЀВЋЋЋ...jollic..........","..............АЏЈЋАЂ..fllmd...........",".............ЉЁЎЎВАЌ.gflmi............","..........ЁІЅВЎЈЎЅАЂЇflmi.............","........АЁЅЅЋЋЋЋЋЂЃЃbdmi..............",".......ЁЎАЌЌЌЍЈЋЋЂЁЌqacq..............","........АЎЈЈААЏ.....qodis.............","......А.АЁЃЈЌА.....qqbodmq............","......................................"]}],"run":[{"top":28,"rows":["....................q.................","...................oqq................","............ЈЋЀЎЎ.iiiiq...............","............ЎЊЋЈЏlblliil..............","............АЋЋЈЌiqllllllc............","............ІЅЋЋЈАqfoilldqmh..........","............ЄЅЋЋЈА.ehfssqqql..........","............ЀЅЋЋЃЁ...upjoscij.........","............АЁВЋЃЅ....pfoiop..........",".............ЏВЋАЂ....tolli...........",".............ЏВААЎ....jolmo...........","............ЏІВАЃЇ....flmi............","...........ГЁЎВЎЁЌ....flmq............","...........ГЎЋЋЋЂ....gfmi.............","...........ЅЋЋЌЁ.....bdmiqd...........","..........ВЋЋЈЋ......oqdid............",".........ІЋЋЌЈ......bqbod.............","........АЁЃЌЈ..........h..............","......А.АЕЁА.........q................","........ЅЁЂ...........................","........ЇВЈ...........................",".........ЅЈ..........................."]},{"top":28,"rows":["....................c.................","...................oq.................","..............ЀЈЎАiimq................","............ЎЋЁЈЈАjllii...............","............ІАЋЋЃeqllldl..............",".............АЅЋЋЈcfllldgu............",".............ЁЎЋЋЋЋsosilqoh...........","..............ЇЅЋЋЃІabsqqqmp..........","..............АЁВЋЅЂ.pbcqdih..........","..............ЏЏЎЎААЇ.josicp..........",".............ЀЁЎЎВЎЏЏ.polif...........","...........ІЅЎЋЋЋЈЂЃЂ.bolmo...........",".........ЁЅЅЋЋЌЌЌЈЂЇ..alml............",".........АЃЌЌЌЈЈЃ.....flmi............","........АЁЅЈЈ.........glmq............","........ЇЎЃА..........fli.qq..........",".........ЁЈЂ.........fbciim...........","..........ЎЌ.........qqfdd............","...........А.........bqbb.............","......................................","......................................","......................................"]},{"top":30,"rows":["................Ў..oq.................","..............ЈЈЏЏiibo................","............ЈЋЁЋЖЎbldiq...............",".............АЏЋЋeqllldb..............",".............АЅБЋЋcfllldg.............","..............ЁЅЋЋgsfillqc............","...............ЀВЏЉЅadsqqdh...........",".............ІВЉЁЎЎЎАabbqpmj..........","..........АЁЅЅЋЋЋЋЋЅАЂgoicd...........","..........ААЃЋЋЌЋЋЈЂЃЃpoiic...........",".........АЁЅЌЈЈЈАЌЁЂЋtblll............",".........ЇЁЈЂ........jslml............","...........ЃЈ.........olip............","............ЃА.......gfmi.............",".....................flm..............",".....................fdm..............","....................bqac..............",".....................qodis............","....................qqbodmq...........","......................................"]},{"top":30,"rows":["................Ђ.....................","...............ЎЎЏ.oq.................","..............ЈЈЈЎАibo................",".............АЉЋЋЃbldiq...............",".............ЎАЋЋeqllldb..............","..............АЅЅЋcfllldg.............","...............ВЅЀgsfillqc............","...........ЁАЅІЅЎЋЋЋadslqdh...........","...........АЕЃЋЋЌЌЋЈЈaboqdfc..........","...........АЅЌЌЈЈЈЈЌЁЂooicd...........","...........АЁЃЃ......bollcb...........","............ЁЅЈА....jsllmb............","...............А.....olml.............","....................glli..............","...................gfliq..............","...................bdmi...............","..................bqac................","...................qodis..............","..................qqbodmq.............","......................................"]},{"top":30,"rows":["...............ЎЏЏ....................","..............ЈЈЌЈАЁo.................","..............ЈЈЋЃЈippЉА..............","..............АЋЋlblwiqАЂ.............",".............ЋВЏЅqplliiАЂ.............","...............АЎqfrlldbЌ.............","...............ЁІЋbfllllЌ.............",".............АЁЅЋЋЋadslqcg............",".............ЁЕАЋЈААpfsqql............",".............АЎЃЈ....goopfp...........",".............АЁЅЈВ..booicdj...........","...............ЁЅЃАjoilicp............","...................fsllob.............","..................gslmi...............","..................flmi................",".................bdmi.................","................boqc..................",".................qoicq................","...............q.qbdimq...............","......................................"]},{"top":29,"rows":["...............А......................","..............ЃЎЏААЁЅЂІЇЏ.............","..............ЈЈЃЈЋЋЋАААЂ.............","..............ЈЋЋЋЋipqВАЃ.............","..............АЁЋlblipЈЂЋЌ............","..............ЋЄВqlldiqЂЁ.............","................ІqfllibЁ..............",".................boolll...............","................ЁЅhfdldc..............","...............АЁЃЌbslqqg.............","...............ААЅЌpjoqqm.............","................АЎВposodfp............","..............А.АЇboolicm.............","..................sfllic..............",".................sllmm................","................gllmq.................","...............bdlii..................","..............boqci...................","...............qoicq..................",".............q.qbdimq.................","......................................"]},{"top":29,"rows":["...............А......................","..............ЃЎАААЋЅЂАЇЂ.............","..............ЈЈЃЈЃЋЋЂААЂ.............","..............ЈЋЋЋЋiocЅЂЈЌ............","..............АЁikliqpЈЎЁ.............","..............ЋАЂqlldoЋЈЂ.............","................qflliiЌЎ..............","................boollmb...............",".................aflllf...............",".................qbsldg...............",".................ЁЁfsqqg..............",".................Ёpjsqmh..............","................tbooicdp..............","................joilicdj..............","...............sollmic................","..............gflmil..................",".............bdlmiq...................","............boqii.....................",".............qoicq....................","...........q.qbdimq...................","......................................"]},{"top":29,"rows":["...............А......................","..............ЃЎЏААЁЅДІЇ..............","..............ЈЈЃЈЈЋЃААЌЂ.............","..............ЈЋЋЋЋЋЋЂАЂЅЌ............","..............АЋoklipЎВЃЃЇ............",".............ЋВАqllimЎЈЈЂ.............","................gflliqЋЈЁ.............","................eflliЋЋЌ..............","................aflldbЌЈ..............","................qbsldЋЌА..............",".................pslqcЈ...............","................pgcqqoЈ...............","...............tbosqchЃВЌА............","..............aboliddmЅЃЃ.............",".............gfllmicbhЇ...............","............gflmmloc..................","..........qbdlmii.....................","..........boqmi.......................","...........qoicq......................",".........q.qbdimq.....................","......................................"]},{"top":28,"rows":["...............ЂА.....................","...............ЈАЏ....................","..............ЈЈoqЈЁ..................",".............АЁqqbioЅЂІ...............",".............ЈЄgslliqЂЎЇ..............","..............АslldoЋААЃЌ.............","..............aflliiВААЁЋ.............","..............pdllmqІЎЈЎЂ.............","..............pslll.ЏЎЋЈЁ.............","..............qsldgЏЁЋЋЌ..............",".............jqqcquГЁЋЌЈ..............","............posqdm..ЅЎЌЈ..............","...........pooiodh..ВЅЌЈ..............","..........jooliic...ІЅЋЈ..............","..........jolll.....ЁЃБЈЂАЃ...........","..........glmi......ЁЎАЃЈЃ............",".........glmiq......ЁАЁЎЃ.............","........qbdii..........Ї..............","......q.qvbq.........А................","........fbc...........................","........hsi...........................",".........fi..........................."]},{"top":28,"rows":["................Ђ.....................","...............ЎА.....................","..............ЈЈЁААoo.................",".............АЉЋoklipq................",".............ЎАЋqllim.................","..............ЂЅgflliq................","...............ЎslliiЅЉ...............","................aflllЂЌЇ..............","................qsillАЁЂ..............","................psllqЈЎЂ..............","..............jbooqqfЋЈЁ..............","............gfsolssqiЋЌЃ..............",".........bbffollllidfЋЌЈ..............",".........qdlmlimmichmЎЌЈ..............","........qbfmiiqq....ВЅЋЈ..............","........hodq.........ІЋЌ..АА..........",".........bic.........ЁЃЂАЈЌ...........","..........om.........ЁЎЅЃЃ............","...........q.........ЁАЁЁ.............","......................................","......................................","......................................"]},{"top":29,"rows":["................Ђ.....................","...............ЎА.....................","..............ЈЈЁАaoo.................",".............АЉЋoklipq................",".............ЎАЋqllim.................","..............ЂЅgflliq................","...............ЎeflliqЉ...............","................ЀaflllЌЉ..............","................jqpillЁЋ..............","..........qbfgsjbbfjlquЂ..............","..........qqdfllliooqqgЁ..............",".........qbfmmlmllifqqhЃ..............",".........hbiciiiimicdfЈА..............","...........di.....fchmЈА..............","............dq......ЅЋЌ...............","....................ІЅЋЈ..............","....................ЁЃБЈ..............","....................ЁАЀЂ..............",".....................АЎЃЈВ............","....................ААЁЎЃЌА...........","......................................"]},{"top":30,"rows":["................Ђ.....................","...............ЎЎА....................","..............ЈЈЈЎАioc................",".............АЁЋiklibp................",".............ЈАЋЋelldo................","..............АЅЃflliiЌ...............","...............ЁЇoflldbЋ..............","...........bqbb..ДtlllfЈЇ.............","...........qvbfgfjbpplcu..............","...........qfmllllloooqg..............","...........qbddmimlliqqh..............","............bfiqqiliocpc..............","...............q...bcdd...............","...................ІЋhj...............","...................ЅЋЌ................","..................ЅЃБЈ................","..................ЁАЀЂ................","...................АЎЃЈВ..............","..................ААЁЎЃЌА.............","......................................"]},{"top":30,"rows":["................Ђ.....................","...............ЎАЏ..o.................","..............ЈЈЁЎiipp................",".............АЉЋilbldi................",".............ЎАЋЋqllliq...............","..............АЅЃqfllllb..............","...............ЁЎЅsflldlu.............","..............qbДgЎjbppfc.............",".............bvqffllfoooqq............",".............qodlmmmllioqq............",".............qbfisiimilcdc............","...............bfdqЋЋocbm.............","..................ЅЋЈА................",".................ІЅЋЈ.................",".................ЅЋЌЈ.................","................ЅЁЃЈ..................","................ЁЎАЂ..................",".................АЎЈЂА................","...............А.АЁЃЈЌА...............","......................................"]},{"top":30,"rows":["....................c.................","...............ЎА..ooq................","..............ЈЈЁЎiiiiq...............",".............ЋЁЋЃЈblliib..............",".............ЄАЋЋiqlllldgu............","..............ЅЅЋЋqffllpjqq...........","..............ІВЅЈЋbhabooqqh..........","................ДЃgffslliocg..........","................qbfllmllicbd..........","...............qqfmmmiimbch...........","................qodiqqЏ...............","..............q.qВfodq................","................ЅЅЋЌЋ.................","................ІЋЌЈ..................","...............ІЃЌЈ...................","..............ЁЁЃЌЈ...................","..............ЁЎАЂ....................","...............АЎЈЂА..................",".............А.АЁЃЈЌА.................","......................................"]},{"top":30,"rows":["...................oq.................","................Ў.iiqoq...............","..............ЈЈЏЏiiliilfg............","............ЈЋЁЋЖЎbllllddcoj..........",".............АЏЋЋiqprllljoqqc.........",".............АЅЋЋЋggootbosdpc.........","..............ВЅЋЋЋЃeaaollcdm.........","...............ЀЃЈЋАgfllmicb..........","................ЏВВАfllmld............","................АЉqbdmii..............","................ЁbofiiЉm..............","...............ЉЎЋЋffddd..............","...............ЅВЋЌbb.................","..............ВЅЋЌА...................",".............ІЅЋЌА....................","............АЁЃЌЈ.....................","............ЁЎАЂ......................",".............АЎЈЂА....................","...........А.АЁЃЈЌА...................","......................................"]},{"top":30,"rows":["...................opp................","................Ў.iibiqb..............","..............ЀЈЎАiildilfcj...........","............ЈЋЁЈЈАqllllllqqmp.........","............ІАЋЋЃЈqsfliljoqqc.........",".............АЅЋЋЈЁqsofposidm.........",".............ЁЅЎЋЋЋ...uoilicl.........","..............ЇЅЋЋЃІ..jolmif..........","..............АЁВЋААІ.flml............","...............ЏЉЎААЉflmi.............","...............ЏЎВАЏfdliq.............","..............ЁЎЈЈЂЁbcdsmq............",".............ЉВЋЋЈЈbqofdd.............",".............ЅЋЋЌЃЁ..bh...............","...........ЅЅЋЋЈЈ..q..................","..........ЁЁЃЌЈА......................","..........ЁЎАЂ........................","...........АЎЈЂА......................",".........А.АЁЃЈЌА.....................","......................................"]}],"runBob":[-3,-3,-4,-5,-5,-5,-5,-5,-3,-3,-4,-5,-5,-5,-5,-5]},
    cw_support: {"height":50,"walk":16,"bob":[1,1,0,0,0,1,1,1,1,1,0,0,0,1,1,1],"kneelDrop":14,"cx":16,"muzzle":[14,-30],"pal":{"a":"#27292d","b":"#b0b9be","c":"#d9dddd","d":"#e5e8e9","e":"#cad1d6","f":"#f7f8f7","g":"#869197","h":"#929ea2","i":"#383939","j":"#454743","k":"#a0aaae","l":"#5e7075","m":"#6d7a81","n":"#546066","o":"#bdc5c9","p":"#4b5258","q":"#676d5d","r":"#7a858c","s":"#7a7367","t":"#5a5745","α":"#2f6cc0","β":"#1d4482","Ѐ":"#1b1c1f","Ё":"#787e81","Ђ":"#949696","Ѓ":"#9c9e9e","Є":"#898e92","Ѕ":"#a8a9a8","І":"#5b6367","Ї":"#636b6e","Ј":"#262727","Љ":"#2f302e","Њ":"#6d7476","Ћ":"#404c50","Ќ":"#4a5358","Ѝ":"#394145","Ў":"#818689","Џ":"#33383c","А":"#464a3f","Б":"#535a5f","В":"#534e46","Г":"#3d3b2f","Д":"#204983","Е":"#142e58","Ж":"#3b4048","Ю":"#6a707a","Я":"#e08a2a","Щ":"#9c5a17"},"upper":["..............aaaaa.....................",".............abdαβαa....................",".............bbbαααda...................",".............babαααcc...................","............abaaaaaaa...................","............albaaacda...................","............abbacddfa...................","...........abcboddcda...................","............mccbdccdda..................","............aagcddcpdd..................",".........abcagagbaaaab..................",".........βαααagaaaaaac..................","........aβαααicdddffada.................","........aβααaicdddffada.................","........aЯЯЯЯaddddfffaa.................",".....ЖЖЖaЯЯЯЩhcccckffaa.................","....ЖЮЮЖnЩЩЩahhhcccbbia.................","....ЖЮЯЖacfdmhccccccak..................","....ЖЮЮЖacaambbccajaaj..................","....ЖЮЯЖaiiaaaggaiqaaq..................","....ЖЮЮЖ.idchddfaaaaaj..................","....ЖЖЖЖ.abbbbccccidda...ok.............",".....ЖЖ...abbbbbbbadba...kg.............","...........habaaahbaa...................","...........aakacgedaa...................","...........gbcacccfaa...................","..........abbciaccfica..................","..........abbiiicfaiac.................."],"gun":["........................................","........................................","........................................","........................................","........................................","........................................","........................................","........................................","........................................","........................................","........................................","........................................","........................................","........................................","........................................","........................................","........................................","....................a.a.................",".................ajaajjaajjjjaa.........","................niqaaqapqqqqpqa.........",".................aaaajaaaaaaaja.........","..................i..aama..aaa..........","..................a..amma...............","........................................","........................................","........................................","........................................","........................................"],"legs":[{"top":25,"rows":["............Ё...........................","............ЂЂЅЈccfiaa..................","............ЇЊЈЇakaicc..................","...........ЀЀЀЂЂaaacha..................","...........ЀЁЂЂЂagccha..................","...........ЀЁЊЂЂagcchd..................","............ЁЂЂЂЃbgccc..................","............ЁЂЂЂЅbbccf..................","............ІІЂЂЅabccf..................","...........ЀЁЂЂЀЀagccai.................","............ЀЀЀЀЈaaabfa.................","...........ЀЀЀЕЀ..aaaαa.................","...........ЀЕДЀЀ..aβαaa.................","..........ЀЁЂЂЀЀ..hccc..................","..........ЀІЂЂЂ..agccf..................","..........ІІЂЂЀ..agcca..................","..........ЀЁЂЅЀ...gcca..................","..........ЀІЂЅ....acca..................","..........ЀІЂЃ.....gcd..................","..........ЀЁЂЀ.....gcd..................","..........ЀЁЀЀ....ahbaa.................",".........ЀЁЀЀЀ....iaabe.................",".........ЀЀІЁЂ....ablgbda...............","...........ІЁЃЀ....gaggbc...............","............ІІЀ........................."]},{"top":26,"rows":["............ЂЂЅЈccfiaa..................","............ЀЂЈЂakaicc..................","............ЀЇЀЂaaccda..................","............ЀЀЂЂagcchd..................","............ЀІІaagcchd..................",".............ЀЁЂЂbcccc..................","..............ЁЂЂbccca..................","..............ЀІЂgbcca..................","..............ЀЀЂbbcaa..................","...............ЀЀaaaba..................","..............ЀЕЀaaaβa..................",".............ЀЁЕДββαaa..................",".............ІІЂЁbgcca..................","............ІІЂЂЂbgcca..................","............ЀЇЂЂЅbgcf...................","............ЀЂЂЀ.gbcd...................","...........ЀЁЂЅЀ.abcd...................","...........ІІЂЃ..abcd...................","..........ЈЀЁЀЀ..abcd...................","..........ЁЀЇЀЀ..bgba...................",".........ЀІЀІЁЀ..aaaba..................","............ІЁЃ..bbggbda................","............ЀІЂЀ.agaggbc................","........................................"]},{"top":26,"rows":["................ЂЀ......................","..............ЅЈccfiba..................","............ЂЂЅЈacaccc..................",".............ЀЀЂaaacha..................",".............ЀЀІaacccd..................","..............ЀЁabgccd..................","..............ЀЀЁbbccca.................","................ЀЁbcccf.................",".................Іagcca.................",".................Ѐagcaa.................","................ЀІЕaaada................","...............ЀІЁЂaaaα.................","...............ЁІЂaββaβ.................","...............ЁЂЂgccda.................","..............ЀЂЂgbccf..................",".............ЇЁЂЂabcfa..................","............ЀЇЁЅЃgbcd...................","............ІЀЀЀЀbgcd...................","...........ЀЁЀЁЁЀbgca...................","............ЀЀІЁЄgbd....................","...............Іaaaaa...................","................aagbaa..................","................aalgbfd.................","...................agga................."]},{"top":25,"rows":[".................Ѐ......................","...............ЈЀЂЀ.....................","..............ЅЈccfiba..................",".............ЂЅЈacaccc..................",".............ЀЊЀaaacha..................","..............ЀЀaacccd..................","...............ЀabgccdЀ.................","................abgcccaЀ................",".................bbccfЀД................",".................abccfЁЁ................",".................agcaaiЀ................",".................Ѐaaaba.................",".................Ѐβabda.................",".................aββaβ..................","................abgcda..................","................agccc...................","...............Іagcca...................","..............ЀЀahcd....................","..............ЀЁЀccd....................","..............ЀЀaccaЀ...................","...............bgccaЀ...................","...............agaaa....................","...............bbabea...................","...............aaagbdf..................","...................gga.................."]},{"top":25,"rows":["................ЁЀ......................","...............ЂЀЀЀ.....................","..............ЅЈccfiaa..................",".............ЂЅЈaciccc..................",".............ЀЊЀaaccda..................","..............ЀЀabccddЀ.................","...............aabkchdЀЃЀ...............","...............ЀagcccaЀЁД...............",".................bcccaЀЁЃ...............",".................bbccaЀЕЀ...............",".................agcaaЀЕЀ...............",".................aaabaЂЀ................",".................aaabaЅ.................","................aββaβaЀ.................","................gbccaЃ..................","...............agccfЅЀ..................","...............abccaЅЀ..................","...............gbcfaЅЀ..................","...............bgcfІЁЁЃЀ................","...............bccdІІІІЂ................","..............agbdaЀЀЀ..................","..............aaaaa.....................","..............aagbga....................","..............aalgbfd...................",".................agga..................."]},{"top":25,"rows":["................aЂЀ.....................","..............ЅЈccfi....................",".............ЂЅahcihac..................",".............ЇЊaaaccda..................",".............ЀЀabccca...................","..............ЀІbcccdЀ..................","...............abcccaЀ..................","...............abcccaЁЅ.................","...............agccfЀЀЃЀ................","...............abccaЀЕДЀ................","...............aaabaЕЀЕЀ................","...............aaaβaЂЂЀ.................","...............ββaβІЂЂЅ.................","..............abccaІЂЂЀ.................","..............acccfЁЂЂЀ.................","..............gcca.ЁЂЂЀ.................","..............acca.ЁЂЂЀ.................","..............acca.ЁЂЂЀ.................","..............accd.ІЁЀЅЀЀЀ..............",".............agcf..ЀЀЀІЁЁЂЀ.............",".............ahaa..ЀЁЋІІЀЀ..............",".............gabba..ІЀ..................",".............kagbbda....................",".............aaaggga....................","........................................"]},{"top":25,"rows":["................ac......................",".............ЂЅЈacf.....................","............ЂЅЂaaaihc...................","............ЀЀЀaacchcc..................",".............ЀЀabccca...................",".............ЀЁbbccda...................","..............Ѐbbccda...................","..............Ѐbbccc....................","...............gbccfЈ...................","...............bgcaaЅ...................","...............aaabaД...................","..............aβaβαДЀЀ..................","..............aββaβЂЂЀ..................",".............abccbaЂЂЀ..................",".............abccaЁЂЂЀ..................",".............abccЀІЇЂЃ..................",".............gbcf.ЀЇЂЂЀ.................",".............agcd..ЁЂЂЃ.................",".............bcda..ЀЁЂЃЀ................","............agbda..ЀІЇЁЁЃЃЂ.............","............aaafa...ІЀЁЁЁІЀ.............","............akgbbaa.ЀЁЀЀЀ...............","............aalgbbc..Ѐ..................","................aa......................","........................................"]},{"top":25,"rows":["................ac......................","............ЁЂЅЈacf.....................","............ЂЅЂaaciib...................","............ЀЀЀaacccga..................","............ЀЀagbccha...................",".............ЀЁbgccd....................","..............Іbgccd....................","..............abcccc....................","..............agccha....................","..............abccaЃЀ...................","..............aaabaДЀ...................","..............βaaαaЀЀ...................",".............aββαβaЂЃ...................",".............ggcbaЂЂЅ...................","............agcccЁІЂЅЀ..................","............abccaІЁЂЅЃ..................","............abcd..ЀЂЂЀ..................","............agca..ЀІЂЃ..................","............gccd...ІЂЂЀ.................","...........agbf....ІЁЀЀЀ................","...........aaaaa...ЀЀЀЁЀ................","...........bkgbea..ЀЁІІЁЃЀ..............","...........aaggbba.ЀЀЀІІІЀ..............","..............aaa.......................","........................................"]},{"top":25,"rows":["................ac......................","............ЂЂЅaaff.....................","............ЀЂЅaaaiia...................","............ЀЀЀaacccgc..................","............ЀЀabkccda...................","............ЀІЁbgccd....................","..............Іgbccd....................","..............Ѐbccca....................","..............agccca....................","..............akcaaЀ....................","..............aaaagД....................",".............aβaβαДЀЀ...................","............abβαaaЂЃ....................","............agccaaЂЂЀ...................","............ghccfІЂЂЀ...................","............gccaЀІЂЂЀ...................","............bcca.ІЁЂЃ...................","...........agcf..ЀЁЂЅ...................","...........gbcd...ЀЂЂЃ..................","..........iabca...ЀЁЁЀ..................","..........baaaa...ЀЀЀЅЀ.................",".........aglbba...ЀЀІЁЄЀЀ...............","...........agbd...ЀЀІІІЁЂ...............","............agda......ЀЀ................","..............g........................."]},{"top":25,"rows":["................a.......................","............ЂЂЅЈccf.....................","............ЀЂЈahcihac..................","............ЀЇЀaaaccca..................","............ЀЀagbccca...................","............ЀІЁbbccdd...................",".............ЀЁІbccca...................","..............Ёbbccca...................","..............Ѐgbccf....................","..............Ѐabcca....................","...............aaaaa....................","..............aβabbЀ....................",".............abβαβαЀ....................",".............ggcbaaЀ....................","............agccfЂЂЀ....................","............ahccaЂЂЀ....................","............accdЀЇЂЃ....................","...........abcfd.ІЂЃ....................","...........bbcd..ЁЂЂЀ...................","..........iabca..ЀІЂЀ...................","..........bahaa..ЀЇЀЀЀ..................",".........agagba..ІЀЀЁЀЀ.................","............gbd..ЀЊІІЁЃЀ................","............agca..ЀЀІІІІ................","........................................"]},{"top":27,"rows":["............ЁЂЅЈccfiaa..................","............ЀЅЀЂacachc..................","............ЀЇЀЂaaaccd..................","............ЀЀЌЂЂacccda.................",".............ЀЁЂЂbbccca.................",".............ЀЁЂЂЂbcccca................","..............ЀЁЁЂabccca................","...............ЁЁЂЂbccaa................","...............ЀЁЂЀaabaa................","................ЀЀЀβaabα................","................Ѐabβaabα................","................ggccαβα.................","...............agcccca..................","...............ghcffa...................",".............abccddЀ....................","............agbcfdЂЀ....................","............gaaaaЂЂЀ....................","...........ababbaЁЂЀ....................","............aagbdaЂЀ....................","...............gbcЀЀЀ...................","................ЀЀІЁЀЀ..................","................ЀЀЋІЁЅЃ.................","...................ЀІІЀ................."]},{"top":26,"rows":["....................aa..................","............ЁЅЅЈЇЀfihca.................","............ЀЅЀЂЂcfccha.................","............ЀЇЀЂЂaacccd.................","............ЀЀЂЂЂaacccha................",".............ЀЁЂЂaabcccca...............","..............ЁЂЂЂabgcchf...............","..............ЀЁЂЂЂЀbbccag..............","...............ЁЁЂЂЀabaabd..............","...............ЀЁЂЀЇЀaaabαa.............","................ЀЀЀЁhββabd..............","................ЕЀЀggcβaαf..............","...............ЀЕЕahcccaa...............","...............ІЁagccfa.................","...............Ѐagccda..................","...............bgccd....................","..............aaaafa....................","..............ababba....................","..............aalgbaa...................","...............aІaaga...................","...............ЀІЀЀЀ....................","...............ЁЁЀЁЄЀ...................","...............ЀЀЀІЁЃЅ..................","...................ІІЀ.................."]},{"top":26,"rows":["....................ba..................","............ЂЂЅЈЀЀfihda.................","............ЀЂЀЂЇcfichda................","............ЀЀЀЂЂahccchd................","............ЀЀЂЂЂaabccccf...............","............ЀІЁЂЂЂabgcccca..............","..............ЁЂЂЂЇabbcccaa.............","..............ЀЁЂЂЇЅ.bbcabf.............","..............ЀЁІЂЀЀ..gaaaβ.............","...............ЀІЀЀЀ..ββabb.............","................ЀЀЁЅagbβαβα.............","................ЀЀЕДggccαaa.............","...............ЀЕДЀЀgccca...............","...............ЁЂЂЂahcfa................","..............ЀІЂЂЅbcca.................","...............ІЇЂbbcd..................","...............ЁЂЂgbfa..................","...............ІЂgagbbda................","...............ІЂЂbggggc................","..............ЀЁЂaaaaa..................","..............ЀЀЀЀЀ.....................","..............ЀЀІЁІЀ....................","..............ЀЀЋІЁЅЃ...................",".................ЀІІЀ..................."]},{"top":25,"rows":["....................bc..................","............ЂЂЅЈЂcfihca.................","............ЀЊЈЂЇcficda.................","............ЀЀЂЂЇhacccda................","............ЀЀЂЂЇaaccchda...............","...........ЀІІЂЂЂЃaggccha...............","............ЀЁЂЂЂЂaabcccc...............",".............ЁЂЂЂЀ..abccaa..............",".............ЁІЂЂЀ...gaaada.............",".............ІІЂЀЀ...aaaaba.............",".............ЀЀЀЁЀ...aβaaαa.............",".............ЀЀЕДЀ...bbβaa..............",".............ЕЕЀЕЀ..agccda..............","............ЀЁЁЂЀ...agccf...............","............ЀІЂЂЂ...ahcf................","............ЀІЂЂЃ...accd................",".............ІЇЂЃ...bcca................",".............ЀЂЂЃ...gcfa................",".............ЀІЂЃ..ahafaaa..............",".............ЀІЂЃ..aaagbbca.............",".............ЁЁЀЀ..ablggaa..............",".............ЀЀЁЁЀ..ga..................",".............ЁЊІЁЃЀЀ....................",".............ЀЀІІЁЁЀ....................","........................................"]},{"top":26,"rows":["............ЀЂЅЈccfiaa..................","............ЀЊЈЈacichc..................","............ЀЀЂЂaaacha..................","...........ЀІІЂЂaacccd..................","...........ЀЁІЂЂabgccda.................","............ЀІЂЂЂabcccc.................","............ЀЁЂЂЇabcccf.................","............ЀЁЂЂЂ.agcca.................","............ЀЁЂЂЀ.agcaaa................",".............ЀЀЁЃ..aabda................",".............ЀЀЕД..aaaαa................","............ЀЕЕЀЀ..ββαaa................","............ЀЁЂЂЀ..bccca................","............ІЂЂЂЀ..bccfa................","............ІЂЂЀ...ggcfa................","............ЀЇЂЀ...abcfa................","............ЀЁЂЀ....bcfa................","............ЀІЂЀ....acca................","............ЁЁЂЀ....abca................","............ЁЁЀЀ....abafgdca............","............ЀЀЁЄЀ...baagbgg.............","............ЁЀІЁЃЀЀ..baaa...............","............БЀІІІЂЀ..aa.................","........................................"]},{"top":25,"rows":["............Ё...........................","............ЀЂЅЈccfiaa..................","............ЀЊЈЇakaccc..................","...........ЀЀЀЂЂaaccha..................","...........ЀІЁЂЂaacccd..................","...........ЀІІЂЂabgccd..................","............ЁЁЂЂЃbbccca.................","............ЀЁЂЂЂabccca.................","............ІІЂЂЅagccca.................","............ЀІЂЀЀ.accaa.................","............ЀЀЀЁЃ.maabf.................","............ЀЀЀДД..aaβα.................","............ЕЕЀЕЀ.aβαaa.................","...........ЀЁЂЂЀ..abcca.................","...........ЀЁЂЂЀ..agccf.................","...........ІІЂЅЀ..agcca.................","...........ЀЁЂЅ....bcca.................","............ЁЂЅ....accd.................","...........ЀІЂЃ....agcd.................","...........ЀІЂЃ....abcd.................","...........ЀЇЀЀ....agbaa................","...........ІЀЁЁЀ...ibabfa...............","...........ЊЀІЁЁЃЀ.aklgbdfa.............","...........ЀЀЀІІІЀ..aaaggga.............","........................................"]},{"top":26,"rows":["............ЂЂ..........................","............ЀЂЀЈcffica..................","...........ЀЀЀЈЂakachc..................","...........ЀЀЁЂЂaaccha..................","...........ЀЁЂЂЂagcccd..................","............ЁЂЂЂabgccd..................","............ЁЂЂЂЂbbccca.................","............ЁЂЂЂЅabccca.................","............ІЂЂЂЅ.accaa.................","...........ЀЁЀЀЀЀ.abaaa.................","............ЀЀЁЅЀ..aabα.................","...........ЀЀЀЕЀ...aaβα.................","...........ЇЕЂЀЀ..aβcaa.................","..........ЀІЂЂЂ...abcca.................","..........ЀІЂЂЅ...accca.................","..........ЀЁЂЂЀ...ahcd..................","...........ЁЂЅЀ...ahcd..................","...........ІЂЃ.....gcd..................","..........ЀІЂЃ.....gcd..................","..........ЁІЂЃ....agbd..................","..........ІЀЀЀ....aaaaa.................","..........ЁЀЁЁЀ...ababga................","..........ЊЀІЁЁЅЃ.akagbefa..............",".............ІІІ......gga..............."]},{"top":35,"rows":["...........................a............",".......................afaaαα...........","..................aaaadcccaaa...........","..................achcccccaaab..........","..................icccccabβαβda.........","...............ЈЇЂiacccgggcαβa..........","............ЂЂЅЈЂЂffaabagccca...........","............ЀЂЊЂЂЂccaaagccca............",".............ЀЀЂЂЂЃa..abcca.............",".............ЀЀЊЂЂЇЀ..gccd..............",".........ЀЀ..ЀІІЂЂЂЅagbcd...............",".......ЀЀЀЀЀЀЀЀЀІЂЂЂaaaaa...............",".......ЀЁЀЁІЀЇІІЁЀЂЀbabbaa..............",".......ЀЊЀІЁЄЅЀЂЂЕЀЀaagbbdd.............","...........ІЀЀЅЂЂДЀЀЕД.ggga............."]},{"top":29,"rows":["....................bca.................","..............ЅЈЇЂficda.................","............ЀЂЂЂЂcficcda................","............ЀЇЀЂЂakacchda...............",".............ЀЀЂЂaaaccccfa..............",".............ЀЁЂЂЂaggccccf..............",".............ЀЁІЂЂЂaabbccaa.............","...............ЁЁЂЂЅ.abgabbα............","...............ЀЁЂЂЀЈ.abaaaα............","...............ЀІЀЀЀЀ.aββaαa............","...............ЀЕЀЀЁДaggβαβ.............","..............ЀІЕЀЕЃЀggccaa.............",".............ЀІЂЂЀЀЀ.ghccf..............",".............ІЂЂЂЁЀЀ.bcca...............","............ЁЁЂЅЅЀ...gcfa...............","...........ЁІЂЅЀ....accd................","..........ЁІЂЂЀ....bgcfa................",".........ЀЀЀЀЀ.....gaaa.................",".........ЁЀЁЁЀЀ....bagba................",".........ЀЀІЁЁЃЀ...aagbbfd..............","............ІІІ.......ggg..............."]},{"top":31,"rows":["....................aa..................","...................abc..................","...............ЈЀЀЀihhda................",".............ЂЅЈЂЃficccdcf..............","............ЀЂЂЂЂccaccccccaa............",".............ЀЀЂЂЂaaagccccabd...........",".............ЁЀІЂЂЂagbgbccaaα...........","..............ЀЁЁЂЂЂa.aaaaaab...........","...............ЁЁЂЂЂЀ..ahββadf..........","................ЀЁЂЂЀЀ.agcαaβ...........","................ЀЕЀЀЁЅagccca............","..............ЀЁІЕЕЀЀДghccf.............",".............ЀІІЂЂДЕЁabcca..............","............ЁЁЂЂЂЂЀДЅbccd...............",".........ЈІІІЂЂЅЅЀЀЀbbcda...............","........ЀІЀЀЀЅЃЀ...aaaaa................","........ЀЁЀЁЁЀ.....baabga...............","........ЀЊЀІЁЁЅЀ...aaagbdf..............","............ІІЀ.......agga.............."]},{"top":34,"rows":["...................aa...................","...................agaaaca..............","................ЂЂЀcccchcccafα..........","..............ЅЈЇЂЀicccccccbbα..........","............ЂЂЅЈЂЃffacccccaaaa..........",".............ЀЊЂЂЂchagbbbββaab..........",".............ЀЀЂЂЂЂaaaaaggβββα..........","..............ЀІІЂЂЂЀ..agccbβa..........","..............ЀЁЁЂЂЂЂ.aghccaa...........","...............ЀЀЁЂЂЀЀahccaa............","..............ЀІЁЇЀЀЁabccd..............",".........ЀЀЁЁЁІЂЂЕЕЀbgbcd...............","........ІЀЀЀЂЂЂЂЂЂДЀgaaaa...............","........ЁЀЁЁЀЅЅЅЂЂЀababba...............","........ЀЀІЁЁЅЃ.ЀЀЀakagbbfa.............","...........ІІІ.........gga.............."]}],"run":[{"top":27,"rows":["....................ac..................","...................chdaa................","............ЂЂЅЈЇЀfichdda...............","............ЀЂЀЂЇcficcchca..............","............ЀЀЀЂЂahaccccccai............","............ЀЀЂЂЂЃaaggccccada...........","............ЀЁІЂЂЃЀaagbbgcabα...........",".............ЀЁЂЂЂЀ.a..baaaabd..........",".............ЀЁЂЂЂЅ.....aβaβαa..........","..............ЁЂЂЂЀ....abbαaa...........","..............ЀЁЂЀЀ....ggccd............","..............ЀЀЀЁЃ....ggcca............",".............ЇЕЕЀЁЀ...abcca.............","............ЀІЁДЀДЀ...agcfa.............","...........ЀЁЂЂЂЀЀ....bccd..............","...........ЀЇЂЂЅЀ....bgafeac............","..........ЀЁЂЂЃ......aabgbga............","..........ЁЂЂЅ.......aalgga.............","........ЈІІЂЅЀ........bka...............",".......ЀЁЀЁЀЃ.........a.................",".......ІЀЀЁЀ............................","........ЀІЁЀ............................",".........ІЁЀ............................"]},{"top":27,"rows":["....................ba..................","................ЀЀ.ccia.................","..............ЅЈЂЂficdda................","............ЂЂЅЂЂcficchd................",".............ЀЀЂЂhhaccccca..............",".............ЀЀЂЂЂaagccccfa.............",".............ЊІІЂЂЂabbbccaaa............","..............ЀЁЁЂЂaЅmbgacbα............","................ЁІЂЂЀЀ.gaaaba...........","................ЀЀЀЀЁЀ..βaaαa...........","...............ЀЇЕЀЀЁД.aββαβ............",".............ЀІІЂЕЀЀЁ..ggcca............","............ЀЁЇЂЂЂЀДЃ..gccca............",".........ЁІІЂЂЂЂЅЁЀЀЀ..gccf.............","........ЁЀЁЂЂЅЃЀЀ......gcca.............",".......ЀЊЀЀЂЃЀ.........bcf..............","........ЀІІЅ..........abcaaaa...........",".........ІЁЃ..........agdbdba...........","..........ІЃЀ.........aabgga............","...........ІЀ.........ablga.............",".......................ag...............","........................................","........................................"]},{"top":28,"rows":[".....................a..................","................ЀЂЀiaaa.................","..............ЅЈЂЀfihhaa................",".............ЂЅЈЂcficchd................",".............ЇЊЀЂakaccchda..............","..............ЀЀЁЂaagccchaa.............","..............ЀІЁЂЂabgcccaaa............","...............ЀЀЁЁЂЂbbgccba............","................ІІЁЕЀЀabaaab............","..............ЀІЁЁІЕЀЀЕaaabαa...........","..........ЁІІІІЂЂЂЂДЀЁaaββaβ............",".........ЀЀЀЁЂЂЂЂЂЂЀЕДabccda............","........ЀЊЀЀЀЃЃЀЀЀЀЀЀ.abccf.............",".........ЀЋЁЁЀ........agcfa.............","..........ЀІЁЀ........ahcf..............","...........ЀІЀ........accd..............","............ЀІ........bcfa..............",".....................bgbd...............",".....................gaaa...............",".....................babba..............",".....................aagbbfd............","........................ggg............."]},{"top":29,"rows":["................ЀЂ..ca..................","...............ЈЇЃЀiaca.................","..............ЅЈЂЇficda.................",".............ЂЂЈЂcficccd................",".............ЀЇЀЀhhaccchca..............","..............ЀЀЀaaakccccf..............","...............ЀЀЁЁabgcccaa.............","................ІІІaЁabgaabd............","............ЈЀЀЁЁЇЂЂЂДggaaaα............","...........ІЀІЂЂЂЂЂЂЂЀДaβaad............","..........ЀЁЀЀЀЅЃЃЀЀЀЀagβαβα............","..........ЀЀЋІІЀ......gccbaa............","............ЀІЁЀ.....ggccc..............",".............ЀІЂЀ....ghcca..............","...............Ѐ.....gcca...............","....................bccd................","...................agcfa................","...................gaaa.................","...................bagba................","...................aagbbfd..............","......................ggg..............."]},{"top":28,"rows":["................ЀЀ......................","...............ЁЂЀЀЀ....................","...............ЈЂЇЂЃbaa.................","..............ЅЈЂЂfihdaЀЀ...............","..............ЂЂЀcfichdaЁД..............","..............ЂЇЀakacchdІ...............","...............ЀЀaabccccf...............",".................Ѐaggcccca..............","................ЀІЇЂbbgccaa.............","..............ЀЁЁЂЂЂaabcbbfa............",".............ЀЀЀЀЅЃЀ..aaaaβ.............",".............ЁЀЁЁЀ...aββabd.............",".............ІЀІЁЃЀ.abgcαβa.............","...............ІІІЂЀggccda..............",".................ЀЀЀgccca...............","...................bhcfa................","..................agcca.................",".................agbca..................","................aaaaa...................","................ababga..................","................akagbbfa................","....................gga................."]},{"top":28,"rows":["...............ЀЂЀ......................","...............ЂЃЃЃЃЂЂЀЀЅ...............","...............ЈЂЂЂЂaaЇЀЁД..............","..............ЅЀЈЂficgaЀЀЕ..............","..............ЂЊЀcfcchaЀЀЁ..............","..............ЂЀaaacccdaЕЃЃ.............","................ЀaaccchaЀД..............",".................kabcccha...............","..................abgcccf...............",".................ЀІЂbgccag..............","................ЀІЁЂagabbd..............","...............ЀЀЀЁЀaβaaaα..............","...............ЁЁЀЁЁaββabd..............","...............ЀЀЀІggcαaαa..............",".................Ѐagcccaa...............",".................abccff.................",".................gccfa..................","...............bgccf....................","..............aaaaa.....................","..............ababba....................","..............akagbbfa..................","..................gga..................."]},{"top":28,"rows":["...............ЂЀЀЀЀЀЀ.Ј................","...............ЂЃЃЃЂЇЅЀЀЃД..............","..............ЈЂЂЂЂЂЂЂЂЀЁЕ..............","..............ЅЀЈЂfihaЂЀЀЀ..............","..............ЂЂaccccdaЕЀЁЃ.............","..............ЂЀaaaccdaЕЀЕЀ.............","................baacccdЂЀЀ..............",".................agccccЅЀ...............","..................bgcccf................","...................bccca................","...................abmca................","..................Ѐaaaabf...............","..................aββaaaα...............",".................aggβaβbЋ...............","................agcccaβa................","...............abccccaa.................","...............bccffa...................",".............bgbcda.....................","............aaaaaa......................","............aagbaa......................","............aalgbff.....................","...............agga....................."]},{"top":28,"rows":["...............ЀЂЀ......................","...............ЂЃЃЃЃЂЅЀІЀ...............","...............ЈЂЂЂЂЂЂЀЀЃД..............","..............ЅЀccfiaaЂЁЁЕ..............","..............ЂЊacacccЀЀЀЁЅ.............","..............ЂЀaaachaЕЕЀЕД.............","................aacccdІЂДЀЀ.............","................abgccdІЂЂЃ..............",".................bbcccaЂЅЀ..............",".................abcccaЂЃ...............","..................bbccaЅЀ...............","..................aabaaЃ................",".................aβaabfЀ................","...............agbβaabαЁЃЅЋ.............","...............ggccaβdaЁІЀ..............","..............ghcccaaaЀІЀ...............","............abgccfc.ЀЀ..................","...........agbcfd.......................","..........aaaaaa........................","..........aagbaa........................","..........aalgbff.......................",".............agga......................."]},{"top":27,"rows":["................ЀЂ......................","...............ЈaЃЃЀ....................","..............ЅacffЃЂЀ..................","..............ЅaacicaЂЅІ................",".............ЁЇaacccdЂЀЀЅ...............","..............abbcccaЀЂЀД...............","...............bgccdЁІЀЀЁЃ..............","...............bgccdЀЀЀЀЕД..............","...............bgcca.ЀЕЕЀЀ..............","..............agccca.ЁЂЂЂЀ..............","..............aacca..ЁЂЂЅ...............","..............βaaaa..ІЂЂЃ...............","............ahβaaba..ІЇЂЃ...............","............agcαβα...ЀІЂЃ...............","...........gbccbaa...ЀІЂЃ...............","...........ghccf.....ІЁЂЅЄЀЂ............","..........agcfd......ІЀЁІЁІЀ............",".........abccd.......ЀЀЋІІЀ.............","........igbcf.........ЁЊЀ...............",".......ababda.........Ѐ.................",".......gaaba............................","........agba............................",".........gba............................"]},{"top":27,"rows":["................ЁЀ......................","...............ЂЇЈЀ.....................","..............ЅЈccfiba..................",".............ЂЅЈacaccc..................",".............ЀЇЀaaacha..................","..............ЀЀaacccdЀ.................","...............ЀabgccdЀЃ................","...............ЀЀbbcccaЁЀ...............",".................bbcccaЁД...............",".................abccaДЀЕ...............",".................agaaaiДЀ...............","..............ggbββabbaЂЅ...............",".............gggccβaaαЂЂЀ...............",".........babgcccccααbЁЂЂЃ...............","........babbcccffcaαaІЇЂЃ...............",".......akaabdaad.....ЀІЂЃ...............","........aggf..........ЁЂЅЀЀЀЀ...........",".........gbd..........ІЁЃЁЃЁЀ...........","..........gda........ЀІЀЁІІЀ............","...........ga.........ЀЁЋІЀ.............",".......................ЀІ...............","........................................","........................................"]},{"top":28,"rows":["................ЀЀ......................","...............ЈЀЂЀ.....................","..............ЅЈccfiaa..................",".............ЂЅЈacfchia.................",".............ЀЇЀaaaccd..................","..............ЀЀaaaccda.................","...............ЀagbccdaЃ................",".................aggcccaЀ...............","..................abcccaД...............","................aaabccaaД...............","...........babbbgggβaaadЀ...............",".........aaagccccccβaabαЀ...............","........akaaaccccccαabЂЂЀ...............",".........albbaaaaffaαdЂЂЀ...............","..........agba.....aaaЂЂЀ...............","...........aga.......ЁЂЂЀ...............","............ag.......ЁЂЂЀ...............",".....................ІЁЂЀ...............",".....................ІЀЀЀ...............",".....................ЁЀЁЁЀ..............",".....................ЀЀІЁЁЅЃ............","........................ІІІ............."]},{"top":29,"rows":["................ЁЂ......................","...............ЈЇЃЀ..a..................","..............ЅЈЂcficca.................",".............ЂЅЈЂcfccha.................",".............ЀЇЀЀkacccd.................","..............ЀЀЀaacccdaЀ...............","...............ЀІaggccccД...............","..................abbcccaЀ..............",".............a....aabcchaЀ..............","...........gaggggggggβcada..............","..........abaaaccccccβaabα..............","..........aalggddccccαaaβ...............","............agbaaaafaaαb................",".............agca...Ёaad................","...............a....ЁЂЅ.................","...................ЀІЂЃ.................","...................ЀІЂЃ.................","...................ІЀЀЀ.................","...................ЁЀІЁЀ................","...................ЀЀІЁЁЅЃ..............","......................ІІІ..............."]},{"top":29,"rows":["................ЁЀ......................","...............ЂЇЈЀcac..................","..............ЅЈЂЂfihda.................",".............ЂЅЈЂcficcda................",".............ЂЀЀЂakacccda...............","..............ЀЀЌaaaccchca..............","...............ЀІЁaabcccca..............","..................Ѐaaghccad.............","..............aaaaaggbbβaabf............",".............aaaaccccccβaaβ.............",".............babbccccccαβb..............",".............gagbdaaaaaaαf..............","...............aggcІЂЂЀ.................",".................aaЇЂЃЀ.................","..................ЀЂЂЀ..................","..................ЁЂЅЃ..................",".................ІЁЂЃ...................","................ЀЀЀЀЀ...................","................ЀЁЀЁІЀ..................","................ЀЊЀІЁЁЅЀ................","....................ІІЀ................."]},{"top":29,"rows":["....................ac..................","...............ЂЇЂЂchdaa................","..............ЅЈЂЃfichhda...............",".............ЂЅЈЂcficcchca..............",".............ЀЇЀЂahaccccccaa............","..............ЀЀЊЂaaggccccabf...........","...............ЀЁІЂЂaabaaaabα...........",".................ЁЁІaggcbβaa............",".................aЀagbcccαβb............",".................hbccccccaβαa...........","...............aaabafdadaa..............","...............bbabbdaЀЀ................","...............aaagggcЀ.................","................aaЇЂЅa..................","................ЀЁЂЅЀ...................","................ЀЂЂЀ....................","...............ІІЂЅЀ....................","..............ЀЀЀЀЀ.....................","..............ЀЁЀЁЁЀ....................","..............ЀЊЀІЁЁЅЀ..................","..................ІІЀ..................."]},{"top":28,"rows":["....................a...................","...................baa..................","...............ЂЀЂЀihdddaa..............","..............ЅЈЇЃficcchccfi............","............ЂЂЅЈЂcfccccccccafa..........",".............ЀЊЀЂЂahabcccccaβ...........",".............ЀЀЁЂЂЂaabbgaβaaa...........","..............ЀЁІЂЂЂaaagbββabb..........","................ЁЁЂЂЂЀgbccαaαa..........",".................ЀЁІЂghcccdaa...........","..................Ѐabgccfaa.............",".................Їagaccd................","................ЀЁaabbdaa...............","................Ёigaggbga...............","...............ЀЁЂaaaga.................","...............ЁЂЂЃЀ....................","..............ЀЂЂЅЀ.....................",".............ЀІЂЂЀ......................","............ЀЀЀЀЀ.......................","............ЀЀІЁІЀ......................","............ЀЀЋІЁЅЅ.....................","...............ЀІІЀ....................."]},{"top":28,"rows":["....................a...................","...................bdaa.................","................ЀЂ.ihdhdaa..............","..............ЅЈЂЂЀiccchhcfga...........","............ЂЂЅЂЂЇcccccccccbαα..........",".............ЀЀЂЂЂchabkcccaaβ...........",".............ЀЀЂЂЂЇaagbbbaβaaa..........",".............ЊІЁЂЂЂЂЀ...abβαβd..........","...............ЁЁЂЂЂЅ..gbccaβa..........","................ЁІЂЂЀЀ.gcccca...........","................ЀЁІЁЁЀabcfa.............","................ЀЀЀЀЀДgcca..............","...............ЀЁЕЕЀbbacda..............","..............ЀЁЂЂЕЕaabbdfl.............","..............ІЂЂЂЂЀaagbga..............",".............ЀЁЂЂЅЀ.bbaga...............","............ЀЁЂЂЃ...aa..................","...........ЀІЂЅЀЀ.......................","..........ЀЀЀЀЀ.........................","..........ЀЀІЁІЀ........................","..........ЀЀЋІЁЅЅ.......................",".............ЀІІЀ......................."]}],"runBob":[-2,-2,-3,-4,-4,-4,-4,-4,-2,-2,-3,-4,-4,-4,-4,-4]},
    cw_scout: {"height":50,"walk":16,"bob":[1,1,0,0,0,1,1,1,1,1,0,0,0,1,1,1],"kneelDrop":14,"cx":16,"muzzle":[14,-30],"pal":{"a":"#27292d","b":"#b0b9be","c":"#d9dddd","d":"#e5e8e9","e":"#cad1d6","f":"#f7f8f7","g":"#869197","h":"#929ea2","i":"#383939","j":"#454743","k":"#a0aaae","l":"#5e7075","m":"#6d7a81","n":"#546066","o":"#bdc5c9","p":"#4b5258","q":"#676d5d","r":"#7a858c","s":"#7a7367","t":"#5a5745","α":"#2f6cc0","β":"#1d4482","Ѐ":"#1b1c1f","Ё":"#787e81","Ђ":"#949696","Ѓ":"#9c9e9e","Є":"#898e92","Ѕ":"#a8a9a8","І":"#5b6367","Ї":"#636b6e","Ј":"#262727","Љ":"#2f302e","Њ":"#6d7476","Ћ":"#404c50","Ќ":"#4a5358","Ѝ":"#394145","Ў":"#818689","Џ":"#33383c","А":"#464a3f","Б":"#535a5f","В":"#534e46","Г":"#3d3b2f","Д":"#204983","Е":"#142e58","Ж":"#2e3138","Ю":"#7fe0ff","Я":"#4f9a58","Щ":"#2e6236"},"upper":["..........Ж...aaaaa.....................","..........Ж..abdαβαa....................","..........Ж..bbbαααda...................","..........Ж..babαααcc...................","..........Ж.abaЖЖЖЖЖЖ...................","............albaЮЮЮЮЖ...................","............abbacddfa...................","...........abcboddcda...................","............mccbdccdda..................","............aagcddcpdd..................",".........abcagagbaaaab..................",".........βαααagaaaaaac..................","........aβαααicdddffada.................","........aβααaicdddffada.................","........aЯЯЯЯЯЯdddfffaa.................","........aЯЩЯЯЩЯccckffaa.................","........nbЯЩЩЯhhcccbbia.................","........acfЩЯhccccccak..................","........acaЩmbbccajaaj..................","........aiiaaaggaiqaaq..................",".........idchddfaaaaaj..................",".........abbbbccccidda...ok.............","..........abbbbbbbadba...kg.............","...........habaaahbaa...................","...........aakacgedaa...................","...........gbcacccfaa...................","..........abbciaccfica..................","..........abbiiicfaiac.................."],"gun":["........................................","........................................","........................................","........................................","........................................","........................................","........................................","........................................","........................................","........................................","........................................","........................................","........................................","........................................","........................................","........................................","........................................","....................a.a.................",".................ajaajjaajjjjaa.........","................niqaaqapqqqqpqa.........",".................aaaajaaaaaaaja.........","..................i..aama..aaa..........","..................a..amma...............","........................................","........................................","........................................","........................................","........................................"],"legs":[{"top":25,"rows":["............Ё...........................","............ЂЂЅЈccfiaa..................","............ЇЊЈЇakaicc..................","...........ЀЀЀЂЂaaacha..................","...........ЀЁЂЂЂagccha..................","...........ЀЁЊЂЂagcchd..................","............ЁЂЂЂЃbgccc..................","............ЁЂЂЂЅbbccf..................","............ІІЂЂЅabccf..................","...........ЀЁЂЂЀЀagccai.................","............ЀЀЀЀЈaaabfa.................","...........ЀЀЀЕЀ..aaaαa.................","...........ЀЕДЀЀ..aβαaa.................","..........ЀЁЂЂЀЀ..hccc..................","..........ЀІЂЂЂ..agccf..................","..........ІІЂЂЀ..agcca..................","..........ЀЁЂЅЀ...gcca..................","..........ЀІЂЅ....acca..................","..........ЀІЂЃ.....gcd..................","..........ЀЁЂЀ.....gcd..................","..........ЀЁЀЀ....ahbaa.................",".........ЀЁЀЀЀ....iaabe.................",".........ЀЀІЁЂ....ablgbda...............","...........ІЁЃЀ....gaggbc...............","............ІІЀ........................."]},{"top":26,"rows":["............ЂЂЅЈccfiaa..................","............ЀЂЈЂakaicc..................","............ЀЇЀЂaaccda..................","............ЀЀЂЂagcchd..................","............ЀІІaagcchd..................",".............ЀЁЂЂbcccc..................","..............ЁЂЂbccca..................","..............ЀІЂgbcca..................","..............ЀЀЂbbcaa..................","...............ЀЀaaaba..................","..............ЀЕЀaaaβa..................",".............ЀЁЕДββαaa..................",".............ІІЂЁbgcca..................","............ІІЂЂЂbgcca..................","............ЀЇЂЂЅbgcf...................","............ЀЂЂЀ.gbcd...................","...........ЀЁЂЅЀ.abcd...................","...........ІІЂЃ..abcd...................","..........ЈЀЁЀЀ..abcd...................","..........ЁЀЇЀЀ..bgba...................",".........ЀІЀІЁЀ..aaaba..................","............ІЁЃ..bbggbda................","............ЀІЂЀ.agaggbc................","........................................"]},{"top":26,"rows":["................ЂЀ......................","..............ЅЈccfiba..................","............ЂЂЅЈacaccc..................",".............ЀЀЂaaacha..................",".............ЀЀІaacccd..................","..............ЀЁabgccd..................","..............ЀЀЁbbccca.................","................ЀЁbcccf.................",".................Іagcca.................",".................Ѐagcaa.................","................ЀІЕaaada................","...............ЀІЁЂaaaα.................","...............ЁІЂaββaβ.................","...............ЁЂЂgccda.................","..............ЀЂЂgbccf..................",".............ЇЁЂЂabcfa..................","............ЀЇЁЅЃgbcd...................","............ІЀЀЀЀbgcd...................","...........ЀЁЀЁЁЀbgca...................","............ЀЀІЁЄgbd....................","...............Іaaaaa...................","................aagbaa..................","................aalgbfd.................","...................agga................."]},{"top":25,"rows":[".................Ѐ......................","...............ЈЀЂЀ.....................","..............ЅЈccfiba..................",".............ЂЅЈacaccc..................",".............ЀЊЀaaacha..................","..............ЀЀaacccd..................","...............ЀabgccdЀ.................","................abgcccaЀ................",".................bbccfЀД................",".................abccfЁЁ................",".................agcaaiЀ................",".................Ѐaaaba.................",".................Ѐβabda.................",".................aββaβ..................","................abgcda..................","................agccc...................","...............Іagcca...................","..............ЀЀahcd....................","..............ЀЁЀccd....................","..............ЀЀaccaЀ...................","...............bgccaЀ...................","...............agaaa....................","...............bbabea...................","...............aaagbdf..................","...................gga.................."]},{"top":25,"rows":["................ЁЀ......................","...............ЂЀЀЀ.....................","..............ЅЈccfiaa..................",".............ЂЅЈaciccc..................",".............ЀЊЀaaccda..................","..............ЀЀabccddЀ.................","...............aabkchdЀЃЀ...............","...............ЀagcccaЀЁД...............",".................bcccaЀЁЃ...............",".................bbccaЀЕЀ...............",".................agcaaЀЕЀ...............",".................aaabaЂЀ................",".................aaabaЅ.................","................aββaβaЀ.................","................gbccaЃ..................","...............agccfЅЀ..................","...............abccaЅЀ..................","...............gbcfaЅЀ..................","...............bgcfІЁЁЃЀ................","...............bccdІІІІЂ................","..............agbdaЀЀЀ..................","..............aaaaa.....................","..............aagbga....................","..............aalgbfd...................",".................agga..................."]},{"top":25,"rows":["................aЂЀ.....................","..............ЅЈccfi....................",".............ЂЅahcihac..................",".............ЇЊaaaccda..................",".............ЀЀabccca...................","..............ЀІbcccdЀ..................","...............abcccaЀ..................","...............abcccaЁЅ.................","...............agccfЀЀЃЀ................","...............abccaЀЕДЀ................","...............aaabaЕЀЕЀ................","...............aaaβaЂЂЀ.................","...............ββaβІЂЂЅ.................","..............abccaІЂЂЀ.................","..............acccfЁЂЂЀ.................","..............gcca.ЁЂЂЀ.................","..............acca.ЁЂЂЀ.................","..............acca.ЁЂЂЀ.................","..............accd.ІЁЀЅЀЀЀ..............",".............agcf..ЀЀЀІЁЁЂЀ.............",".............ahaa..ЀЁЋІІЀЀ..............",".............gabba..ІЀ..................",".............kagbbda....................",".............aaaggga....................","........................................"]},{"top":25,"rows":["................ac......................",".............ЂЅЈacf.....................","............ЂЅЂaaaihc...................","............ЀЀЀaacchcc..................",".............ЀЀabccca...................",".............ЀЁbbccda...................","..............Ѐbbccda...................","..............Ѐbbccc....................","...............gbccfЈ...................","...............bgcaaЅ...................","...............aaabaД...................","..............aβaβαДЀЀ..................","..............aββaβЂЂЀ..................",".............abccbaЂЂЀ..................",".............abccaЁЂЂЀ..................",".............abccЀІЇЂЃ..................",".............gbcf.ЀЇЂЂЀ.................",".............agcd..ЁЂЂЃ.................",".............bcda..ЀЁЂЃЀ................","............agbda..ЀІЇЁЁЃЃЂ.............","............aaafa...ІЀЁЁЁІЀ.............","............akgbbaa.ЀЁЀЀЀ...............","............aalgbbc..Ѐ..................","................aa......................","........................................"]},{"top":25,"rows":["................ac......................","............ЁЂЅЈacf.....................","............ЂЅЂaaciib...................","............ЀЀЀaacccga..................","............ЀЀagbccha...................",".............ЀЁbgccd....................","..............Іbgccd....................","..............abcccc....................","..............agccha....................","..............abccaЃЀ...................","..............aaabaДЀ...................","..............βaaαaЀЀ...................",".............aββαβaЂЃ...................",".............ggcbaЂЂЅ...................","............agcccЁІЂЅЀ..................","............abccaІЁЂЅЃ..................","............abcd..ЀЂЂЀ..................","............agca..ЀІЂЃ..................","............gccd...ІЂЂЀ.................","...........agbf....ІЁЀЀЀ................","...........aaaaa...ЀЀЀЁЀ................","...........bkgbea..ЀЁІІЁЃЀ..............","...........aaggbba.ЀЀЀІІІЀ..............","..............aaa.......................","........................................"]},{"top":25,"rows":["................ac......................","............ЂЂЅaaff.....................","............ЀЂЅaaaiia...................","............ЀЀЀaacccgc..................","............ЀЀabkccda...................","............ЀІЁbgccd....................","..............Іgbccd....................","..............Ѐbccca....................","..............agccca....................","..............akcaaЀ....................","..............aaaagД....................",".............aβaβαДЀЀ...................","............abβαaaЂЃ....................","............agccaaЂЂЀ...................","............ghccfІЂЂЀ...................","............gccaЀІЂЂЀ...................","............bcca.ІЁЂЃ...................","...........agcf..ЀЁЂЅ...................","...........gbcd...ЀЂЂЃ..................","..........iabca...ЀЁЁЀ..................","..........baaaa...ЀЀЀЅЀ.................",".........aglbba...ЀЀІЁЄЀЀ...............","...........agbd...ЀЀІІІЁЂ...............","............agda......ЀЀ................","..............g........................."]},{"top":25,"rows":["................a.......................","............ЂЂЅЈccf.....................","............ЀЂЈahcihac..................","............ЀЇЀaaaccca..................","............ЀЀagbccca...................","............ЀІЁbbccdd...................",".............ЀЁІbccca...................","..............Ёbbccca...................","..............Ѐgbccf....................","..............Ѐabcca....................","...............aaaaa....................","..............aβabbЀ....................",".............abβαβαЀ....................",".............ggcbaaЀ....................","............agccfЂЂЀ....................","............ahccaЂЂЀ....................","............accdЀЇЂЃ....................","...........abcfd.ІЂЃ....................","...........bbcd..ЁЂЂЀ...................","..........iabca..ЀІЂЀ...................","..........bahaa..ЀЇЀЀЀ..................",".........agagba..ІЀЀЁЀЀ.................","............gbd..ЀЊІІЁЃЀ................","............agca..ЀЀІІІІ................","........................................"]},{"top":27,"rows":["............ЁЂЅЈccfiaa..................","............ЀЅЀЂacachc..................","............ЀЇЀЂaaaccd..................","............ЀЀЌЂЂacccda.................",".............ЀЁЂЂbbccca.................",".............ЀЁЂЂЂbcccca................","..............ЀЁЁЂabccca................","...............ЁЁЂЂbccaa................","...............ЀЁЂЀaabaa................","................ЀЀЀβaabα................","................Ѐabβaabα................","................ggccαβα.................","...............agcccca..................","...............ghcffa...................",".............abccddЀ....................","............agbcfdЂЀ....................","............gaaaaЂЂЀ....................","...........ababbaЁЂЀ....................","............aagbdaЂЀ....................","...............gbcЀЀЀ...................","................ЀЀІЁЀЀ..................","................ЀЀЋІЁЅЃ.................","...................ЀІІЀ................."]},{"top":26,"rows":["....................aa..................","............ЁЅЅЈЇЀfihca.................","............ЀЅЀЂЂcfccha.................","............ЀЇЀЂЂaacccd.................","............ЀЀЂЂЂaacccha................",".............ЀЁЂЂaabcccca...............","..............ЁЂЂЂabgcchf...............","..............ЀЁЂЂЂЀbbccag..............","...............ЁЁЂЂЀabaabd..............","...............ЀЁЂЀЇЀaaabαa.............","................ЀЀЀЁhββabd..............","................ЕЀЀggcβaαf..............","...............ЀЕЕahcccaa...............","...............ІЁagccfa.................","...............Ѐagccda..................","...............bgccd....................","..............aaaafa....................","..............ababba....................","..............aalgbaa...................","...............aІaaga...................","...............ЀІЀЀЀ....................","...............ЁЁЀЁЄЀ...................","...............ЀЀЀІЁЃЅ..................","...................ІІЀ.................."]},{"top":26,"rows":["....................ba..................","............ЂЂЅЈЀЀfihda.................","............ЀЂЀЂЇcfichda................","............ЀЀЀЂЂahccchd................","............ЀЀЂЂЂaabccccf...............","............ЀІЁЂЂЂabgcccca..............","..............ЁЂЂЂЇabbcccaa.............","..............ЀЁЂЂЇЅ.bbcabf.............","..............ЀЁІЂЀЀ..gaaaβ.............","...............ЀІЀЀЀ..ββabb.............","................ЀЀЁЅagbβαβα.............","................ЀЀЕДggccαaa.............","...............ЀЕДЀЀgccca...............","...............ЁЂЂЂahcfa................","..............ЀІЂЂЅbcca.................","...............ІЇЂbbcd..................","...............ЁЂЂgbfa..................","...............ІЂgagbbda................","...............ІЂЂbggggc................","..............ЀЁЂaaaaa..................","..............ЀЀЀЀЀ.....................","..............ЀЀІЁІЀ....................","..............ЀЀЋІЁЅЃ...................",".................ЀІІЀ..................."]},{"top":25,"rows":["....................bc..................","............ЂЂЅЈЂcfihca.................","............ЀЊЈЂЇcficda.................","............ЀЀЂЂЇhacccda................","............ЀЀЂЂЇaaccchda...............","...........ЀІІЂЂЂЃaggccha...............","............ЀЁЂЂЂЂaabcccc...............",".............ЁЂЂЂЀ..abccaa..............",".............ЁІЂЂЀ...gaaada.............",".............ІІЂЀЀ...aaaaba.............",".............ЀЀЀЁЀ...aβaaαa.............",".............ЀЀЕДЀ...bbβaa..............",".............ЕЕЀЕЀ..agccda..............","............ЀЁЁЂЀ...agccf...............","............ЀІЂЂЂ...ahcf................","............ЀІЂЂЃ...accd................",".............ІЇЂЃ...bcca................",".............ЀЂЂЃ...gcfa................",".............ЀІЂЃ..ahafaaa..............",".............ЀІЂЃ..aaagbbca.............",".............ЁЁЀЀ..ablggaa..............",".............ЀЀЁЁЀ..ga..................",".............ЁЊІЁЃЀЀ....................",".............ЀЀІІЁЁЀ....................","........................................"]},{"top":26,"rows":["............ЀЂЅЈccfiaa..................","............ЀЊЈЈacichc..................","............ЀЀЂЂaaacha..................","...........ЀІІЂЂaacccd..................","...........ЀЁІЂЂabgccda.................","............ЀІЂЂЂabcccc.................","............ЀЁЂЂЇabcccf.................","............ЀЁЂЂЂ.agcca.................","............ЀЁЂЂЀ.agcaaa................",".............ЀЀЁЃ..aabda................",".............ЀЀЕД..aaaαa................","............ЀЕЕЀЀ..ββαaa................","............ЀЁЂЂЀ..bccca................","............ІЂЂЂЀ..bccfa................","............ІЂЂЀ...ggcfa................","............ЀЇЂЀ...abcfa................","............ЀЁЂЀ....bcfa................","............ЀІЂЀ....acca................","............ЁЁЂЀ....abca................","............ЁЁЀЀ....abafgdca............","............ЀЀЁЄЀ...baagbgg.............","............ЁЀІЁЃЀЀ..baaa...............","............БЀІІІЂЀ..aa.................","........................................"]},{"top":25,"rows":["............Ё...........................","............ЀЂЅЈccfiaa..................","............ЀЊЈЇakaccc..................","...........ЀЀЀЂЂaaccha..................","...........ЀІЁЂЂaacccd..................","...........ЀІІЂЂabgccd..................","............ЁЁЂЂЃbbccca.................","............ЀЁЂЂЂabccca.................","............ІІЂЂЅagccca.................","............ЀІЂЀЀ.accaa.................","............ЀЀЀЁЃ.maabf.................","............ЀЀЀДД..aaβα.................","............ЕЕЀЕЀ.aβαaa.................","...........ЀЁЂЂЀ..abcca.................","...........ЀЁЂЂЀ..agccf.................","...........ІІЂЅЀ..agcca.................","...........ЀЁЂЅ....bcca.................","............ЁЂЅ....accd.................","...........ЀІЂЃ....agcd.................","...........ЀІЂЃ....abcd.................","...........ЀЇЀЀ....agbaa................","...........ІЀЁЁЀ...ibabfa...............","...........ЊЀІЁЁЃЀ.aklgbdfa.............","...........ЀЀЀІІІЀ..aaaggga.............","........................................"]},{"top":26,"rows":["............ЂЂ..........................","............ЀЂЀЈcffica..................","...........ЀЀЀЈЂakachc..................","...........ЀЀЁЂЂaaccha..................","...........ЀЁЂЂЂagcccd..................","............ЁЂЂЂabgccd..................","............ЁЂЂЂЂbbccca.................","............ЁЂЂЂЅabccca.................","............ІЂЂЂЅ.accaa.................","...........ЀЁЀЀЀЀ.abaaa.................","............ЀЀЁЅЀ..aabα.................","...........ЀЀЀЕЀ...aaβα.................","...........ЇЕЂЀЀ..aβcaa.................","..........ЀІЂЂЂ...abcca.................","..........ЀІЂЂЅ...accca.................","..........ЀЁЂЂЀ...ahcd..................","...........ЁЂЅЀ...ahcd..................","...........ІЂЃ.....gcd..................","..........ЀІЂЃ.....gcd..................","..........ЁІЂЃ....agbd..................","..........ІЀЀЀ....aaaaa.................","..........ЁЀЁЁЀ...ababga................","..........ЊЀІЁЁЅЃ.akagbefa..............",".............ІІІ......gga..............."]},{"top":35,"rows":["...........................a............",".......................afaaαα...........","..................aaaadcccaaa...........","..................achcccccaaab..........","..................icccccabβαβda.........","...............ЈЇЂiacccgggcαβa..........","............ЂЂЅЈЂЂffaabagccca...........","............ЀЂЊЂЂЂccaaagccca............",".............ЀЀЂЂЂЃa..abcca.............",".............ЀЀЊЂЂЇЀ..gccd..............",".........ЀЀ..ЀІІЂЂЂЅagbcd...............",".......ЀЀЀЀЀЀЀЀЀІЂЂЂaaaaa...............",".......ЀЁЀЁІЀЇІІЁЀЂЀbabbaa..............",".......ЀЊЀІЁЄЅЀЂЂЕЀЀaagbbdd.............","...........ІЀЀЅЂЂДЀЀЕД.ggga............."]},{"top":29,"rows":["....................bca.................","..............ЅЈЇЂficda.................","............ЀЂЂЂЂcficcda................","............ЀЇЀЂЂakacchda...............",".............ЀЀЂЂaaaccccfa..............",".............ЀЁЂЂЂaggccccf..............",".............ЀЁІЂЂЂaabbccaa.............","...............ЁЁЂЂЅ.abgabbα............","...............ЀЁЂЂЀЈ.abaaaα............","...............ЀІЀЀЀЀ.aββaαa............","...............ЀЕЀЀЁДaggβαβ.............","..............ЀІЕЀЕЃЀggccaa.............",".............ЀІЂЂЀЀЀ.ghccf..............",".............ІЂЂЂЁЀЀ.bcca...............","............ЁЁЂЅЅЀ...gcfa...............","...........ЁІЂЅЀ....accd................","..........ЁІЂЂЀ....bgcfa................",".........ЀЀЀЀЀ.....gaaa.................",".........ЁЀЁЁЀЀ....bagba................",".........ЀЀІЁЁЃЀ...aagbbfd..............","............ІІІ.......ggg..............."]},{"top":31,"rows":["....................aa..................","...................abc..................","...............ЈЀЀЀihhda................",".............ЂЅЈЂЃficccdcf..............","............ЀЂЂЂЂccaccccccaa............",".............ЀЀЂЂЂaaagccccabd...........",".............ЁЀІЂЂЂagbgbccaaα...........","..............ЀЁЁЂЂЂa.aaaaaab...........","...............ЁЁЂЂЂЀ..ahββadf..........","................ЀЁЂЂЀЀ.agcαaβ...........","................ЀЕЀЀЁЅagccca............","..............ЀЁІЕЕЀЀДghccf.............",".............ЀІІЂЂДЕЁabcca..............","............ЁЁЂЂЂЂЀДЅbccd...............",".........ЈІІІЂЂЅЅЀЀЀbbcda...............","........ЀІЀЀЀЅЃЀ...aaaaa................","........ЀЁЀЁЁЀ.....baabga...............","........ЀЊЀІЁЁЅЀ...aaagbdf..............","............ІІЀ.......agga.............."]},{"top":34,"rows":["...................aa...................","...................agaaaca..............","................ЂЂЀcccchcccafα..........","..............ЅЈЇЂЀicccccccbbα..........","............ЂЂЅЈЂЃffacccccaaaa..........",".............ЀЊЂЂЂchagbbbββaab..........",".............ЀЀЂЂЂЂaaaaaggβββα..........","..............ЀІІЂЂЂЀ..agccbβa..........","..............ЀЁЁЂЂЂЂ.aghccaa...........","...............ЀЀЁЂЂЀЀahccaa............","..............ЀІЁЇЀЀЁabccd..............",".........ЀЀЁЁЁІЂЂЕЕЀbgbcd...............","........ІЀЀЀЂЂЂЂЂЂДЀgaaaa...............","........ЁЀЁЁЀЅЅЅЂЂЀababba...............","........ЀЀІЁЁЅЃ.ЀЀЀakagbbfa.............","...........ІІІ.........gga.............."]}],"run":[{"top":27,"rows":["....................ac..................","...................chdaa................","............ЂЂЅЈЇЀfichdda...............","............ЀЂЀЂЇcficcchca..............","............ЀЀЀЂЂahaccccccai............","............ЀЀЂЂЂЃaaggccccada...........","............ЀЁІЂЂЃЀaagbbgcabα...........",".............ЀЁЂЂЂЀ.a..baaaabd..........",".............ЀЁЂЂЂЅ.....aβaβαa..........","..............ЁЂЂЂЀ....abbαaa...........","..............ЀЁЂЀЀ....ggccd............","..............ЀЀЀЁЃ....ggcca............",".............ЇЕЕЀЁЀ...abcca.............","............ЀІЁДЀДЀ...agcfa.............","...........ЀЁЂЂЂЀЀ....bccd..............","...........ЀЇЂЂЅЀ....bgafeac............","..........ЀЁЂЂЃ......aabgbga............","..........ЁЂЂЅ.......aalgga.............","........ЈІІЂЅЀ........bka...............",".......ЀЁЀЁЀЃ.........a.................",".......ІЀЀЁЀ............................","........ЀІЁЀ............................",".........ІЁЀ............................"]},{"top":27,"rows":["....................ba..................","................ЀЀ.ccia.................","..............ЅЈЂЂficdda................","............ЂЂЅЂЂcficchd................",".............ЀЀЂЂhhaccccca..............",".............ЀЀЂЂЂaagccccfa.............",".............ЊІІЂЂЂabbbccaaa............","..............ЀЁЁЂЂaЅmbgacbα............","................ЁІЂЂЀЀ.gaaaba...........","................ЀЀЀЀЁЀ..βaaαa...........","...............ЀЇЕЀЀЁД.aββαβ............",".............ЀІІЂЕЀЀЁ..ggcca............","............ЀЁЇЂЂЂЀДЃ..gccca............",".........ЁІІЂЂЂЂЅЁЀЀЀ..gccf.............","........ЁЀЁЂЂЅЃЀЀ......gcca.............",".......ЀЊЀЀЂЃЀ.........bcf..............","........ЀІІЅ..........abcaaaa...........",".........ІЁЃ..........agdbdba...........","..........ІЃЀ.........aabgga............","...........ІЀ.........ablga.............",".......................ag...............","........................................","........................................"]},{"top":28,"rows":[".....................a..................","................ЀЂЀiaaa.................","..............ЅЈЂЀfihhaa................",".............ЂЅЈЂcficchd................",".............ЇЊЀЂakaccchda..............","..............ЀЀЁЂaagccchaa.............","..............ЀІЁЂЂabgcccaaa............","...............ЀЀЁЁЂЂbbgccba............","................ІІЁЕЀЀabaaab............","..............ЀІЁЁІЕЀЀЕaaabαa...........","..........ЁІІІІЂЂЂЂДЀЁaaββaβ............",".........ЀЀЀЁЂЂЂЂЂЂЀЕДabccda............","........ЀЊЀЀЀЃЃЀЀЀЀЀЀ.abccf.............",".........ЀЋЁЁЀ........agcfa.............","..........ЀІЁЀ........ahcf..............","...........ЀІЀ........accd..............","............ЀІ........bcfa..............",".....................bgbd...............",".....................gaaa...............",".....................babba..............",".....................aagbbfd............","........................ggg............."]},{"top":29,"rows":["................ЀЂ..ca..................","...............ЈЇЃЀiaca.................","..............ЅЈЂЇficda.................",".............ЂЂЈЂcficccd................",".............ЀЇЀЀhhaccchca..............","..............ЀЀЀaaakccccf..............","...............ЀЀЁЁabgcccaa.............","................ІІІaЁabgaabd............","............ЈЀЀЁЁЇЂЂЂДggaaaα............","...........ІЀІЂЂЂЂЂЂЂЀДaβaad............","..........ЀЁЀЀЀЅЃЃЀЀЀЀagβαβα............","..........ЀЀЋІІЀ......gccbaa............","............ЀІЁЀ.....ggccc..............",".............ЀІЂЀ....ghcca..............","...............Ѐ.....gcca...............","....................bccd................","...................agcfa................","...................gaaa.................","...................bagba................","...................aagbbfd..............","......................ggg..............."]},{"top":28,"rows":["................ЀЀ......................","...............ЁЂЀЀЀ....................","...............ЈЂЇЂЃbaa.................","..............ЅЈЂЂfihdaЀЀ...............","..............ЂЂЀcfichdaЁД..............","..............ЂЇЀakacchdІ...............","...............ЀЀaabccccf...............",".................Ѐaggcccca..............","................ЀІЇЂbbgccaa.............","..............ЀЁЁЂЂЂaabcbbfa............",".............ЀЀЀЀЅЃЀ..aaaaβ.............",".............ЁЀЁЁЀ...aββabd.............",".............ІЀІЁЃЀ.abgcαβa.............","...............ІІІЂЀggccda..............",".................ЀЀЀgccca...............","...................bhcfa................","..................agcca.................",".................agbca..................","................aaaaa...................","................ababga..................","................akagbbfa................","....................gga................."]},{"top":28,"rows":["...............ЀЂЀ......................","...............ЂЃЃЃЃЂЂЀЀЅ...............","...............ЈЂЂЂЂaaЇЀЁД..............","..............ЅЀЈЂficgaЀЀЕ..............","..............ЂЊЀcfcchaЀЀЁ..............","..............ЂЀaaacccdaЕЃЃ.............","................ЀaaccchaЀД..............",".................kabcccha...............","..................abgcccf...............",".................ЀІЂbgccag..............","................ЀІЁЂagabbd..............","...............ЀЀЀЁЀaβaaaα..............","...............ЁЁЀЁЁaββabd..............","...............ЀЀЀІggcαaαa..............",".................Ѐagcccaa...............",".................abccff.................",".................gccfa..................","...............bgccf....................","..............aaaaa.....................","..............ababba....................","..............akagbbfa..................","..................gga..................."]},{"top":28,"rows":["...............ЂЀЀЀЀЀЀ.Ј................","...............ЂЃЃЃЂЇЅЀЀЃД..............","..............ЈЂЂЂЂЂЂЂЂЀЁЕ..............","..............ЅЀЈЂfihaЂЀЀЀ..............","..............ЂЂaccccdaЕЀЁЃ.............","..............ЂЀaaaccdaЕЀЕЀ.............","................baacccdЂЀЀ..............",".................agccccЅЀ...............","..................bgcccf................","...................bccca................","...................abmca................","..................Ѐaaaabf...............","..................aββaaaα...............",".................aggβaβbЋ...............","................agcccaβa................","...............abccccaa.................","...............bccffa...................",".............bgbcda.....................","............aaaaaa......................","............aagbaa......................","............aalgbff.....................","...............agga....................."]},{"top":28,"rows":["...............ЀЂЀ......................","...............ЂЃЃЃЃЂЅЀІЀ...............","...............ЈЂЂЂЂЂЂЀЀЃД..............","..............ЅЀccfiaaЂЁЁЕ..............","..............ЂЊacacccЀЀЀЁЅ.............","..............ЂЀaaachaЕЕЀЕД.............","................aacccdІЂДЀЀ.............","................abgccdІЂЂЃ..............",".................bbcccaЂЅЀ..............",".................abcccaЂЃ...............","..................bbccaЅЀ...............","..................aabaaЃ................",".................aβaabfЀ................","...............agbβaabαЁЃЅЋ.............","...............ggccaβdaЁІЀ..............","..............ghcccaaaЀІЀ...............","............abgccfc.ЀЀ..................","...........agbcfd.......................","..........aaaaaa........................","..........aagbaa........................","..........aalgbff.......................",".............agga......................."]},{"top":27,"rows":["................ЀЂ......................","...............ЈaЃЃЀ....................","..............ЅacffЃЂЀ..................","..............ЅaacicaЂЅІ................",".............ЁЇaacccdЂЀЀЅ...............","..............abbcccaЀЂЀД...............","...............bgccdЁІЀЀЁЃ..............","...............bgccdЀЀЀЀЕД..............","...............bgcca.ЀЕЕЀЀ..............","..............agccca.ЁЂЂЂЀ..............","..............aacca..ЁЂЂЅ...............","..............βaaaa..ІЂЂЃ...............","............ahβaaba..ІЇЂЃ...............","............agcαβα...ЀІЂЃ...............","...........gbccbaa...ЀІЂЃ...............","...........ghccf.....ІЁЂЅЄЀЂ............","..........agcfd......ІЀЁІЁІЀ............",".........abccd.......ЀЀЋІІЀ.............","........igbcf.........ЁЊЀ...............",".......ababda.........Ѐ.................",".......gaaba............................","........agba............................",".........gba............................"]},{"top":27,"rows":["................ЁЀ......................","...............ЂЇЈЀ.....................","..............ЅЈccfiba..................",".............ЂЅЈacaccc..................",".............ЀЇЀaaacha..................","..............ЀЀaacccdЀ.................","...............ЀabgccdЀЃ................","...............ЀЀbbcccaЁЀ...............",".................bbcccaЁД...............",".................abccaДЀЕ...............",".................agaaaiДЀ...............","..............ggbββabbaЂЅ...............",".............gggccβaaαЂЂЀ...............",".........babgcccccααbЁЂЂЃ...............","........babbcccffcaαaІЇЂЃ...............",".......akaabdaad.....ЀІЂЃ...............","........aggf..........ЁЂЅЀЀЀЀ...........",".........gbd..........ІЁЃЁЃЁЀ...........","..........gda........ЀІЀЁІІЀ............","...........ga.........ЀЁЋІЀ.............",".......................ЀІ...............","........................................","........................................"]},{"top":28,"rows":["................ЀЀ......................","...............ЈЀЂЀ.....................","..............ЅЈccfiaa..................",".............ЂЅЈacfchia.................",".............ЀЇЀaaaccd..................","..............ЀЀaaaccda.................","...............ЀagbccdaЃ................",".................aggcccaЀ...............","..................abcccaД...............","................aaabccaaД...............","...........babbbgggβaaadЀ...............",".........aaagccccccβaabαЀ...............","........akaaaccccccαabЂЂЀ...............",".........albbaaaaffaαdЂЂЀ...............","..........agba.....aaaЂЂЀ...............","...........aga.......ЁЂЂЀ...............","............ag.......ЁЂЂЀ...............",".....................ІЁЂЀ...............",".....................ІЀЀЀ...............",".....................ЁЀЁЁЀ..............",".....................ЀЀІЁЁЅЃ............","........................ІІІ............."]},{"top":29,"rows":["................ЁЂ......................","...............ЈЇЃЀ..a..................","..............ЅЈЂcficca.................",".............ЂЅЈЂcfccha.................",".............ЀЇЀЀkacccd.................","..............ЀЀЀaacccdaЀ...............","...............ЀІaggccccД...............","..................abbcccaЀ..............",".............a....aabcchaЀ..............","...........gaggggggggβcada..............","..........abaaaccccccβaabα..............","..........aalggddccccαaaβ...............","............agbaaaafaaαb................",".............agca...Ёaad................","...............a....ЁЂЅ.................","...................ЀІЂЃ.................","...................ЀІЂЃ.................","...................ІЀЀЀ.................","...................ЁЀІЁЀ................","...................ЀЀІЁЁЅЃ..............","......................ІІІ..............."]},{"top":29,"rows":["................ЁЀ......................","...............ЂЇЈЀcac..................","..............ЅЈЂЂfihda.................",".............ЂЅЈЂcficcda................",".............ЂЀЀЂakacccda...............","..............ЀЀЌaaaccchca..............","...............ЀІЁaabcccca..............","..................Ѐaaghccad.............","..............aaaaaggbbβaabf............",".............aaaaccccccβaaβ.............",".............babbccccccαβb..............",".............gagbdaaaaaaαf..............","...............aggcІЂЂЀ.................",".................aaЇЂЃЀ.................","..................ЀЂЂЀ..................","..................ЁЂЅЃ..................",".................ІЁЂЃ...................","................ЀЀЀЀЀ...................","................ЀЁЀЁІЀ..................","................ЀЊЀІЁЁЅЀ................","....................ІІЀ................."]},{"top":29,"rows":["....................ac..................","...............ЂЇЂЂchdaa................","..............ЅЈЂЃfichhda...............",".............ЂЅЈЂcficcchca..............",".............ЀЇЀЂahaccccccaa............","..............ЀЀЊЂaaggccccabf...........","...............ЀЁІЂЂaabaaaabα...........",".................ЁЁІaggcbβaa............",".................aЀagbcccαβb............",".................hbccccccaβαa...........","...............aaabafdadaa..............","...............bbabbdaЀЀ................","...............aaagggcЀ.................","................aaЇЂЅa..................","................ЀЁЂЅЀ...................","................ЀЂЂЀ....................","...............ІІЂЅЀ....................","..............ЀЀЀЀЀ.....................","..............ЀЁЀЁЁЀ....................","..............ЀЊЀІЁЁЅЀ..................","..................ІІЀ..................."]},{"top":28,"rows":["....................a...................","...................baa..................","...............ЂЀЂЀihdddaa..............","..............ЅЈЇЃficcchccfi............","............ЂЂЅЈЂcfccccccccafa..........",".............ЀЊЀЂЂahabcccccaβ...........",".............ЀЀЁЂЂЂaabbgaβaaa...........","..............ЀЁІЂЂЂaaagbββabb..........","................ЁЁЂЂЂЀgbccαaαa..........",".................ЀЁІЂghcccdaa...........","..................Ѐabgccfaa.............",".................Їagaccd................","................ЀЁaabbdaa...............","................Ёigaggbga...............","...............ЀЁЂaaaga.................","...............ЁЂЂЃЀ....................","..............ЀЂЂЅЀ.....................",".............ЀІЂЂЀ......................","............ЀЀЀЀЀ.......................","............ЀЀІЁІЀ......................","............ЀЀЋІЁЅЅ.....................","...............ЀІІЀ....................."]},{"top":28,"rows":["....................a...................","...................bdaa.................","................ЀЂ.ihdhdaa..............","..............ЅЈЂЂЀiccchhcfga...........","............ЂЂЅЂЂЇcccccccccbαα..........",".............ЀЀЂЂЂchabkcccaaβ...........",".............ЀЀЂЂЂЇaagbbbaβaaa..........",".............ЊІЁЂЂЂЂЀ...abβαβd..........","...............ЁЁЂЂЂЅ..gbccaβa..........","................ЁІЂЂЀЀ.gcccca...........","................ЀЁІЁЁЀabcfa.............","................ЀЀЀЀЀДgcca..............","...............ЀЁЕЕЀbbacda..............","..............ЀЁЂЂЕЕaabbdfl.............","..............ІЂЂЂЂЀaagbga..............",".............ЀЁЂЂЅЀ.bbaga...............","............ЀЁЂЂЃ...aa..................","...........ЀІЂЅЀЀ.......................","..........ЀЀЀЀЀ.........................","..........ЀЀІЁІЀ........................","..........ЀЀЋІЁЅЅ.......................",".............ЀІІЀ......................."]}],"runBob":[-2,-2,-3,-4,-4,-4,-4,-4,-2,-2,-3,-4,-4,-4,-4,-4]},
    cw_grenadier: {"height":50,"walk":16,"bob":[1,1,0,0,0,1,1,1,1,1,0,0,0,1,1,1],"kneelDrop":14,"cx":16,"muzzle":[14,-30],"pal":{"a":"#27292d","b":"#b0b9be","c":"#d9dddd","d":"#e5e8e9","e":"#cad1d6","f":"#f7f8f7","g":"#869197","h":"#929ea2","i":"#383939","j":"#454743","k":"#a0aaae","l":"#5e7075","m":"#6d7a81","n":"#546066","o":"#bdc5c9","p":"#4b5258","q":"#676d5d","r":"#7a858c","s":"#7a7367","t":"#5a5745","α":"#2f6cc0","β":"#1d4482","Ѐ":"#1b1c1f","Ё":"#787e81","Ђ":"#949696","Ѓ":"#9c9e9e","Є":"#898e92","Ѕ":"#a8a9a8","І":"#5b6367","Ї":"#636b6e","Ј":"#262727","Љ":"#2f302e","Њ":"#6d7476","Ћ":"#404c50","Ќ":"#4a5358","Ѝ":"#394145","Ў":"#818689","Џ":"#33383c","А":"#464a3f","Б":"#535a5f","В":"#534e46","Г":"#3d3b2f","Д":"#204983","Е":"#142e58","Ж":"#2b2d33","Ю":"#9aa86a","Я":"#d0453a","Щ":"#8c2a25"},"upper":["..............aaaaa.....................",".............abdαβαa....................",".............bbbαααda...................",".............babαααcc...................","............abaaaaaaa...................","............albaaacda...................","............abbacddfa...................","...........abcboddcda...................","............mccbdccdda..................","............aagcddcpdd..................",".........abcagagbaaaab..................",".........βαααagaaaaaac..................","........aβαααicdddffada.................","........aβααaicdddffada.................","........ЯЯЯЯЯaddddfffaa.................","........ЯЯЯЯЩhcccckffaa.................","........ЯЩЩЩahhhcccbbia.................","........ЩcЩdmhccccccak..................","........acaambbccajaaj..................","........aiiaaaggaiqaaq..................",".........idchddfaaaaaj..................",".........abbbbccccidda...ok.............","..........abbbbbbbadba...kg.............","...........ЮЖbЮЖaЮЖaa...................","...........ЖЖkЖЖgЖЖaa...................","...........ЖЖcЖЖcЖЖaa...................","..........abbciaccfica..................","..........abbiiicfaiac.................."],"gun":["........................................","........................................","........................................","........................................","........................................","........................................","........................................","........................................","........................................","........................................","........................................","........................................","........................................","........................................","........................................","........................................","........................................","....................a.a.................",".................ajaajjaajjjjaa.........","................niqaaqapqqqqpqa.........",".................aaaajaaaaaaaja.........","..................i..aama..aaa..........","..................a..amma...............","........................................","........................................","........................................","........................................","........................................"],"legs":[{"top":25,"rows":["............Ё...........................","............ЂЂЅЈccfiaa..................","............ЇЊЈЇakaicc..................","...........ЀЀЀЂЂaaacha..................","...........ЀЁЂЂЂagccha..................","...........ЀЁЊЂЂagcchd..................","............ЁЂЂЂЃbgccc..................","............ЁЂЂЂЅbbccf..................","............ІІЂЂЅabccf..................","...........ЀЁЂЂЀЀagccai.................","............ЀЀЀЀЈaaabfa.................","...........ЀЀЀЕЀ..aaaαa.................","...........ЀЕДЀЀ..aβαaa.................","..........ЀЁЂЂЀЀ..hccc..................","..........ЀІЂЂЂ..agccf..................","..........ІІЂЂЀ..agcca..................","..........ЀЁЂЅЀ...gcca..................","..........ЀІЂЅ....acca..................","..........ЀІЂЃ.....gcd..................","..........ЀЁЂЀ.....gcd..................","..........ЀЁЀЀ....ahbaa.................",".........ЀЁЀЀЀ....iaabe.................",".........ЀЀІЁЂ....ablgbda...............","...........ІЁЃЀ....gaggbc...............","............ІІЀ........................."]},{"top":26,"rows":["............ЂЂЅЈccfiaa..................","............ЀЂЈЂakaicc..................","............ЀЇЀЂaaccda..................","............ЀЀЂЂagcchd..................","............ЀІІaagcchd..................",".............ЀЁЂЂbcccc..................","..............ЁЂЂbccca..................","..............ЀІЂgbcca..................","..............ЀЀЂbbcaa..................","...............ЀЀaaaba..................","..............ЀЕЀaaaβa..................",".............ЀЁЕДββαaa..................",".............ІІЂЁbgcca..................","............ІІЂЂЂbgcca..................","............ЀЇЂЂЅbgcf...................","............ЀЂЂЀ.gbcd...................","...........ЀЁЂЅЀ.abcd...................","...........ІІЂЃ..abcd...................","..........ЈЀЁЀЀ..abcd...................","..........ЁЀЇЀЀ..bgba...................",".........ЀІЀІЁЀ..aaaba..................","............ІЁЃ..bbggbda................","............ЀІЂЀ.agaggbc................","........................................"]},{"top":26,"rows":["................ЂЀ......................","..............ЅЈccfiba..................","............ЂЂЅЈacaccc..................",".............ЀЀЂaaacha..................",".............ЀЀІaacccd..................","..............ЀЁabgccd..................","..............ЀЀЁbbccca.................","................ЀЁbcccf.................",".................Іagcca.................",".................Ѐagcaa.................","................ЀІЕaaada................","...............ЀІЁЂaaaα.................","...............ЁІЂaββaβ.................","...............ЁЂЂgccda.................","..............ЀЂЂgbccf..................",".............ЇЁЂЂabcfa..................","............ЀЇЁЅЃgbcd...................","............ІЀЀЀЀbgcd...................","...........ЀЁЀЁЁЀbgca...................","............ЀЀІЁЄgbd....................","...............Іaaaaa...................","................aagbaa..................","................aalgbfd.................","...................agga................."]},{"top":25,"rows":[".................Ѐ......................","...............ЈЀЂЀ.....................","..............ЅЈccfiba..................",".............ЂЅЈacaccc..................",".............ЀЊЀaaacha..................","..............ЀЀaacccd..................","...............ЀabgccdЀ.................","................abgcccaЀ................",".................bbccfЀД................",".................abccfЁЁ................",".................agcaaiЀ................",".................Ѐaaaba.................",".................Ѐβabda.................",".................aββaβ..................","................abgcda..................","................agccc...................","...............Іagcca...................","..............ЀЀahcd....................","..............ЀЁЀccd....................","..............ЀЀaccaЀ...................","...............bgccaЀ...................","...............agaaa....................","...............bbabea...................","...............aaagbdf..................","...................gga.................."]},{"top":25,"rows":["................ЁЀ......................","...............ЂЀЀЀ.....................","..............ЅЈccfiaa..................",".............ЂЅЈaciccc..................",".............ЀЊЀaaccda..................","..............ЀЀabccddЀ.................","...............aabkchdЀЃЀ...............","...............ЀagcccaЀЁД...............",".................bcccaЀЁЃ...............",".................bbccaЀЕЀ...............",".................agcaaЀЕЀ...............",".................aaabaЂЀ................",".................aaabaЅ.................","................aββaβaЀ.................","................gbccaЃ..................","...............agccfЅЀ..................","...............abccaЅЀ..................","...............gbcfaЅЀ..................","...............bgcfІЁЁЃЀ................","...............bccdІІІІЂ................","..............agbdaЀЀЀ..................","..............aaaaa.....................","..............aagbga....................","..............aalgbfd...................",".................agga..................."]},{"top":25,"rows":["................aЂЀ.....................","..............ЅЈccfi....................",".............ЂЅahcihac..................",".............ЇЊaaaccda..................",".............ЀЀabccca...................","..............ЀІbcccdЀ..................","...............abcccaЀ..................","...............abcccaЁЅ.................","...............agccfЀЀЃЀ................","...............abccaЀЕДЀ................","...............aaabaЕЀЕЀ................","...............aaaβaЂЂЀ.................","...............ββaβІЂЂЅ.................","..............abccaІЂЂЀ.................","..............acccfЁЂЂЀ.................","..............gcca.ЁЂЂЀ.................","..............acca.ЁЂЂЀ.................","..............acca.ЁЂЂЀ.................","..............accd.ІЁЀЅЀЀЀ..............",".............agcf..ЀЀЀІЁЁЂЀ.............",".............ahaa..ЀЁЋІІЀЀ..............",".............gabba..ІЀ..................",".............kagbbda....................",".............aaaggga....................","........................................"]},{"top":25,"rows":["................ac......................",".............ЂЅЈacf.....................","............ЂЅЂaaaihc...................","............ЀЀЀaacchcc..................",".............ЀЀabccca...................",".............ЀЁbbccda...................","..............Ѐbbccda...................","..............Ѐbbccc....................","...............gbccfЈ...................","...............bgcaaЅ...................","...............aaabaД...................","..............aβaβαДЀЀ..................","..............aββaβЂЂЀ..................",".............abccbaЂЂЀ..................",".............abccaЁЂЂЀ..................",".............abccЀІЇЂЃ..................",".............gbcf.ЀЇЂЂЀ.................",".............agcd..ЁЂЂЃ.................",".............bcda..ЀЁЂЃЀ................","............agbda..ЀІЇЁЁЃЃЂ.............","............aaafa...ІЀЁЁЁІЀ.............","............akgbbaa.ЀЁЀЀЀ...............","............aalgbbc..Ѐ..................","................aa......................","........................................"]},{"top":25,"rows":["................ac......................","............ЁЂЅЈacf.....................","............ЂЅЂaaciib...................","............ЀЀЀaacccga..................","............ЀЀagbccha...................",".............ЀЁbgccd....................","..............Іbgccd....................","..............abcccc....................","..............agccha....................","..............abccaЃЀ...................","..............aaabaДЀ...................","..............βaaαaЀЀ...................",".............aββαβaЂЃ...................",".............ggcbaЂЂЅ...................","............agcccЁІЂЅЀ..................","............abccaІЁЂЅЃ..................","............abcd..ЀЂЂЀ..................","............agca..ЀІЂЃ..................","............gccd...ІЂЂЀ.................","...........agbf....ІЁЀЀЀ................","...........aaaaa...ЀЀЀЁЀ................","...........bkgbea..ЀЁІІЁЃЀ..............","...........aaggbba.ЀЀЀІІІЀ..............","..............aaa.......................","........................................"]},{"top":25,"rows":["................ac......................","............ЂЂЅaaff.....................","............ЀЂЅaaaiia...................","............ЀЀЀaacccgc..................","............ЀЀabkccda...................","............ЀІЁbgccd....................","..............Іgbccd....................","..............Ѐbccca....................","..............agccca....................","..............akcaaЀ....................","..............aaaagД....................",".............aβaβαДЀЀ...................","............abβαaaЂЃ....................","............agccaaЂЂЀ...................","............ghccfІЂЂЀ...................","............gccaЀІЂЂЀ...................","............bcca.ІЁЂЃ...................","...........agcf..ЀЁЂЅ...................","...........gbcd...ЀЂЂЃ..................","..........iabca...ЀЁЁЀ..................","..........baaaa...ЀЀЀЅЀ.................",".........aglbba...ЀЀІЁЄЀЀ...............","...........agbd...ЀЀІІІЁЂ...............","............agda......ЀЀ................","..............g........................."]},{"top":25,"rows":["................a.......................","............ЂЂЅЈccf.....................","............ЀЂЈahcihac..................","............ЀЇЀaaaccca..................","............ЀЀagbccca...................","............ЀІЁbbccdd...................",".............ЀЁІbccca...................","..............Ёbbccca...................","..............Ѐgbccf....................","..............Ѐabcca....................","...............aaaaa....................","..............aβabbЀ....................",".............abβαβαЀ....................",".............ggcbaaЀ....................","............agccfЂЂЀ....................","............ahccaЂЂЀ....................","............accdЀЇЂЃ....................","...........abcfd.ІЂЃ....................","...........bbcd..ЁЂЂЀ...................","..........iabca..ЀІЂЀ...................","..........bahaa..ЀЇЀЀЀ..................",".........agagba..ІЀЀЁЀЀ.................","............gbd..ЀЊІІЁЃЀ................","............agca..ЀЀІІІІ................","........................................"]},{"top":27,"rows":["............ЁЂЅЈccfiaa..................","............ЀЅЀЂacachc..................","............ЀЇЀЂaaaccd..................","............ЀЀЌЂЂacccda.................",".............ЀЁЂЂbbccca.................",".............ЀЁЂЂЂbcccca................","..............ЀЁЁЂabccca................","...............ЁЁЂЂbccaa................","...............ЀЁЂЀaabaa................","................ЀЀЀβaabα................","................Ѐabβaabα................","................ggccαβα.................","...............agcccca..................","...............ghcffa...................",".............abccddЀ....................","............agbcfdЂЀ....................","............gaaaaЂЂЀ....................","...........ababbaЁЂЀ....................","............aagbdaЂЀ....................","...............gbcЀЀЀ...................","................ЀЀІЁЀЀ..................","................ЀЀЋІЁЅЃ.................","...................ЀІІЀ................."]},{"top":26,"rows":["....................aa..................","............ЁЅЅЈЇЀfihca.................","............ЀЅЀЂЂcfccha.................","............ЀЇЀЂЂaacccd.................","............ЀЀЂЂЂaacccha................",".............ЀЁЂЂaabcccca...............","..............ЁЂЂЂabgcchf...............","..............ЀЁЂЂЂЀbbccag..............","...............ЁЁЂЂЀabaabd..............","...............ЀЁЂЀЇЀaaabαa.............","................ЀЀЀЁhββabd..............","................ЕЀЀggcβaαf..............","...............ЀЕЕahcccaa...............","...............ІЁagccfa.................","...............Ѐagccda..................","...............bgccd....................","..............aaaafa....................","..............ababba....................","..............aalgbaa...................","...............aІaaga...................","...............ЀІЀЀЀ....................","...............ЁЁЀЁЄЀ...................","...............ЀЀЀІЁЃЅ..................","...................ІІЀ.................."]},{"top":26,"rows":["....................ba..................","............ЂЂЅЈЀЀfihda.................","............ЀЂЀЂЇcfichda................","............ЀЀЀЂЂahccchd................","............ЀЀЂЂЂaabccccf...............","............ЀІЁЂЂЂabgcccca..............","..............ЁЂЂЂЇabbcccaa.............","..............ЀЁЂЂЇЅ.bbcabf.............","..............ЀЁІЂЀЀ..gaaaβ.............","...............ЀІЀЀЀ..ββabb.............","................ЀЀЁЅagbβαβα.............","................ЀЀЕДggccαaa.............","...............ЀЕДЀЀgccca...............","...............ЁЂЂЂahcfa................","..............ЀІЂЂЅbcca.................","...............ІЇЂbbcd..................","...............ЁЂЂgbfa..................","...............ІЂgagbbda................","...............ІЂЂbggggc................","..............ЀЁЂaaaaa..................","..............ЀЀЀЀЀ.....................","..............ЀЀІЁІЀ....................","..............ЀЀЋІЁЅЃ...................",".................ЀІІЀ..................."]},{"top":25,"rows":["....................bc..................","............ЂЂЅЈЂcfihca.................","............ЀЊЈЂЇcficda.................","............ЀЀЂЂЇhacccda................","............ЀЀЂЂЇaaccchda...............","...........ЀІІЂЂЂЃaggccha...............","............ЀЁЂЂЂЂaabcccc...............",".............ЁЂЂЂЀ..abccaa..............",".............ЁІЂЂЀ...gaaada.............",".............ІІЂЀЀ...aaaaba.............",".............ЀЀЀЁЀ...aβaaαa.............",".............ЀЀЕДЀ...bbβaa..............",".............ЕЕЀЕЀ..agccda..............","............ЀЁЁЂЀ...agccf...............","............ЀІЂЂЂ...ahcf................","............ЀІЂЂЃ...accd................",".............ІЇЂЃ...bcca................",".............ЀЂЂЃ...gcfa................",".............ЀІЂЃ..ahafaaa..............",".............ЀІЂЃ..aaagbbca.............",".............ЁЁЀЀ..ablggaa..............",".............ЀЀЁЁЀ..ga..................",".............ЁЊІЁЃЀЀ....................",".............ЀЀІІЁЁЀ....................","........................................"]},{"top":26,"rows":["............ЀЂЅЈccfiaa..................","............ЀЊЈЈacichc..................","............ЀЀЂЂaaacha..................","...........ЀІІЂЂaacccd..................","...........ЀЁІЂЂabgccda.................","............ЀІЂЂЂabcccc.................","............ЀЁЂЂЇabcccf.................","............ЀЁЂЂЂ.agcca.................","............ЀЁЂЂЀ.agcaaa................",".............ЀЀЁЃ..aabda................",".............ЀЀЕД..aaaαa................","............ЀЕЕЀЀ..ββαaa................","............ЀЁЂЂЀ..bccca................","............ІЂЂЂЀ..bccfa................","............ІЂЂЀ...ggcfa................","............ЀЇЂЀ...abcfa................","............ЀЁЂЀ....bcfa................","............ЀІЂЀ....acca................","............ЁЁЂЀ....abca................","............ЁЁЀЀ....abafgdca............","............ЀЀЁЄЀ...baagbgg.............","............ЁЀІЁЃЀЀ..baaa...............","............БЀІІІЂЀ..aa.................","........................................"]},{"top":25,"rows":["............Ё...........................","............ЀЂЅЈccfiaa..................","............ЀЊЈЇakaccc..................","...........ЀЀЀЂЂaaccha..................","...........ЀІЁЂЂaacccd..................","...........ЀІІЂЂabgccd..................","............ЁЁЂЂЃbbccca.................","............ЀЁЂЂЂabccca.................","............ІІЂЂЅagccca.................","............ЀІЂЀЀ.accaa.................","............ЀЀЀЁЃ.maabf.................","............ЀЀЀДД..aaβα.................","............ЕЕЀЕЀ.aβαaa.................","...........ЀЁЂЂЀ..abcca.................","...........ЀЁЂЂЀ..agccf.................","...........ІІЂЅЀ..agcca.................","...........ЀЁЂЅ....bcca.................","............ЁЂЅ....accd.................","...........ЀІЂЃ....agcd.................","...........ЀІЂЃ....abcd.................","...........ЀЇЀЀ....agbaa................","...........ІЀЁЁЀ...ibabfa...............","...........ЊЀІЁЁЃЀ.aklgbdfa.............","...........ЀЀЀІІІЀ..aaaggga.............","........................................"]},{"top":26,"rows":["............ЂЂ..........................","............ЀЂЀЈcffica..................","...........ЀЀЀЈЂakachc..................","...........ЀЀЁЂЂaaccha..................","...........ЀЁЂЂЂagcccd..................","............ЁЂЂЂabgccd..................","............ЁЂЂЂЂbbccca.................","............ЁЂЂЂЅabccca.................","............ІЂЂЂЅ.accaa.................","...........ЀЁЀЀЀЀ.abaaa.................","............ЀЀЁЅЀ..aabα.................","...........ЀЀЀЕЀ...aaβα.................","...........ЇЕЂЀЀ..aβcaa.................","..........ЀІЂЂЂ...abcca.................","..........ЀІЂЂЅ...accca.................","..........ЀЁЂЂЀ...ahcd..................","...........ЁЂЅЀ...ahcd..................","...........ІЂЃ.....gcd..................","..........ЀІЂЃ.....gcd..................","..........ЁІЂЃ....agbd..................","..........ІЀЀЀ....aaaaa.................","..........ЁЀЁЁЀ...ababga................","..........ЊЀІЁЁЅЃ.akagbefa..............",".............ІІІ......gga..............."]},{"top":35,"rows":["...........................a............",".......................afaaαα...........","..................aaaadcccaaa...........","..................achcccccaaab..........","..................icccccabβαβda.........","...............ЈЇЂiacccgggcαβa..........","............ЂЂЅЈЂЂffaabagccca...........","............ЀЂЊЂЂЂccaaagccca............",".............ЀЀЂЂЂЃa..abcca.............",".............ЀЀЊЂЂЇЀ..gccd..............",".........ЀЀ..ЀІІЂЂЂЅagbcd...............",".......ЀЀЀЀЀЀЀЀЀІЂЂЂaaaaa...............",".......ЀЁЀЁІЀЇІІЁЀЂЀbabbaa..............",".......ЀЊЀІЁЄЅЀЂЂЕЀЀaagbbdd.............","...........ІЀЀЅЂЂДЀЀЕД.ggga............."]},{"top":29,"rows":["....................bca.................","..............ЅЈЇЂficda.................","............ЀЂЂЂЂcficcda................","............ЀЇЀЂЂakacchda...............",".............ЀЀЂЂaaaccccfa..............",".............ЀЁЂЂЂaggccccf..............",".............ЀЁІЂЂЂaabbccaa.............","...............ЁЁЂЂЅ.abgabbα............","...............ЀЁЂЂЀЈ.abaaaα............","...............ЀІЀЀЀЀ.aββaαa............","...............ЀЕЀЀЁДaggβαβ.............","..............ЀІЕЀЕЃЀggccaa.............",".............ЀІЂЂЀЀЀ.ghccf..............",".............ІЂЂЂЁЀЀ.bcca...............","............ЁЁЂЅЅЀ...gcfa...............","...........ЁІЂЅЀ....accd................","..........ЁІЂЂЀ....bgcfa................",".........ЀЀЀЀЀ.....gaaa.................",".........ЁЀЁЁЀЀ....bagba................",".........ЀЀІЁЁЃЀ...aagbbfd..............","............ІІІ.......ggg..............."]},{"top":31,"rows":["....................aa..................","...................abc..................","...............ЈЀЀЀihhda................",".............ЂЅЈЂЃficccdcf..............","............ЀЂЂЂЂccaccccccaa............",".............ЀЀЂЂЂaaagccccabd...........",".............ЁЀІЂЂЂagbgbccaaα...........","..............ЀЁЁЂЂЂa.aaaaaab...........","...............ЁЁЂЂЂЀ..ahββadf..........","................ЀЁЂЂЀЀ.agcαaβ...........","................ЀЕЀЀЁЅagccca............","..............ЀЁІЕЕЀЀДghccf.............",".............ЀІІЂЂДЕЁabcca..............","............ЁЁЂЂЂЂЀДЅbccd...............",".........ЈІІІЂЂЅЅЀЀЀbbcda...............","........ЀІЀЀЀЅЃЀ...aaaaa................","........ЀЁЀЁЁЀ.....baabga...............","........ЀЊЀІЁЁЅЀ...aaagbdf..............","............ІІЀ.......agga.............."]},{"top":34,"rows":["...................aa...................","...................agaaaca..............","................ЂЂЀcccchcccafα..........","..............ЅЈЇЂЀicccccccbbα..........","............ЂЂЅЈЂЃffacccccaaaa..........",".............ЀЊЂЂЂchagbbbββaab..........",".............ЀЀЂЂЂЂaaaaaggβββα..........","..............ЀІІЂЂЂЀ..agccbβa..........","..............ЀЁЁЂЂЂЂ.aghccaa...........","...............ЀЀЁЂЂЀЀahccaa............","..............ЀІЁЇЀЀЁabccd..............",".........ЀЀЁЁЁІЂЂЕЕЀbgbcd...............","........ІЀЀЀЂЂЂЂЂЂДЀgaaaa...............","........ЁЀЁЁЀЅЅЅЂЂЀababba...............","........ЀЀІЁЁЅЃ.ЀЀЀakagbbfa.............","...........ІІІ.........gga.............."]}],"run":[{"top":27,"rows":["....................ac..................","...................chdaa................","............ЂЂЅЈЇЀfichdda...............","............ЀЂЀЂЇcficcchca..............","............ЀЀЀЂЂahaccccccai............","............ЀЀЂЂЂЃaaggccccada...........","............ЀЁІЂЂЃЀaagbbgcabα...........",".............ЀЁЂЂЂЀ.a..baaaabd..........",".............ЀЁЂЂЂЅ.....aβaβαa..........","..............ЁЂЂЂЀ....abbαaa...........","..............ЀЁЂЀЀ....ggccd............","..............ЀЀЀЁЃ....ggcca............",".............ЇЕЕЀЁЀ...abcca.............","............ЀІЁДЀДЀ...agcfa.............","...........ЀЁЂЂЂЀЀ....bccd..............","...........ЀЇЂЂЅЀ....bgafeac............","..........ЀЁЂЂЃ......aabgbga............","..........ЁЂЂЅ.......aalgga.............","........ЈІІЂЅЀ........bka...............",".......ЀЁЀЁЀЃ.........a.................",".......ІЀЀЁЀ............................","........ЀІЁЀ............................",".........ІЁЀ............................"]},{"top":27,"rows":["....................ba..................","................ЀЀ.ccia.................","..............ЅЈЂЂficdda................","............ЂЂЅЂЂcficchd................",".............ЀЀЂЂhhaccccca..............",".............ЀЀЂЂЂaagccccfa.............",".............ЊІІЂЂЂabbbccaaa............","..............ЀЁЁЂЂaЅmbgacbα............","................ЁІЂЂЀЀ.gaaaba...........","................ЀЀЀЀЁЀ..βaaαa...........","...............ЀЇЕЀЀЁД.aββαβ............",".............ЀІІЂЕЀЀЁ..ggcca............","............ЀЁЇЂЂЂЀДЃ..gccca............",".........ЁІІЂЂЂЂЅЁЀЀЀ..gccf.............","........ЁЀЁЂЂЅЃЀЀ......gcca.............",".......ЀЊЀЀЂЃЀ.........bcf..............","........ЀІІЅ..........abcaaaa...........",".........ІЁЃ..........agdbdba...........","..........ІЃЀ.........aabgga............","...........ІЀ.........ablga.............",".......................ag...............","........................................","........................................"]},{"top":28,"rows":[".....................a..................","................ЀЂЀiaaa.................","..............ЅЈЂЀfihhaa................",".............ЂЅЈЂcficchd................",".............ЇЊЀЂakaccchda..............","..............ЀЀЁЂaagccchaa.............","..............ЀІЁЂЂabgcccaaa............","...............ЀЀЁЁЂЂbbgccba............","................ІІЁЕЀЀabaaab............","..............ЀІЁЁІЕЀЀЕaaabαa...........","..........ЁІІІІЂЂЂЂДЀЁaaββaβ............",".........ЀЀЀЁЂЂЂЂЂЂЀЕДabccda............","........ЀЊЀЀЀЃЃЀЀЀЀЀЀ.abccf.............",".........ЀЋЁЁЀ........agcfa.............","..........ЀІЁЀ........ahcf..............","...........ЀІЀ........accd..............","............ЀІ........bcfa..............",".....................bgbd...............",".....................gaaa...............",".....................babba..............",".....................aagbbfd............","........................ggg............."]},{"top":29,"rows":["................ЀЂ..ca..................","...............ЈЇЃЀiaca.................","..............ЅЈЂЇficda.................",".............ЂЂЈЂcficccd................",".............ЀЇЀЀhhaccchca..............","..............ЀЀЀaaakccccf..............","...............ЀЀЁЁabgcccaa.............","................ІІІaЁabgaabd............","............ЈЀЀЁЁЇЂЂЂДggaaaα............","...........ІЀІЂЂЂЂЂЂЂЀДaβaad............","..........ЀЁЀЀЀЅЃЃЀЀЀЀagβαβα............","..........ЀЀЋІІЀ......gccbaa............","............ЀІЁЀ.....ggccc..............",".............ЀІЂЀ....ghcca..............","...............Ѐ.....gcca...............","....................bccd................","...................agcfa................","...................gaaa.................","...................bagba................","...................aagbbfd..............","......................ggg..............."]},{"top":28,"rows":["................ЀЀ......................","...............ЁЂЀЀЀ....................","...............ЈЂЇЂЃbaa.................","..............ЅЈЂЂfihdaЀЀ...............","..............ЂЂЀcfichdaЁД..............","..............ЂЇЀakacchdІ...............","...............ЀЀaabccccf...............",".................Ѐaggcccca..............","................ЀІЇЂbbgccaa.............","..............ЀЁЁЂЂЂaabcbbfa............",".............ЀЀЀЀЅЃЀ..aaaaβ.............",".............ЁЀЁЁЀ...aββabd.............",".............ІЀІЁЃЀ.abgcαβa.............","...............ІІІЂЀggccda..............",".................ЀЀЀgccca...............","...................bhcfa................","..................agcca.................",".................agbca..................","................aaaaa...................","................ababga..................","................akagbbfa................","....................gga................."]},{"top":28,"rows":["...............ЀЂЀ......................","...............ЂЃЃЃЃЂЂЀЀЅ...............","...............ЈЂЂЂЂaaЇЀЁД..............","..............ЅЀЈЂficgaЀЀЕ..............","..............ЂЊЀcfcchaЀЀЁ..............","..............ЂЀaaacccdaЕЃЃ.............","................ЀaaccchaЀД..............",".................kabcccha...............","..................abgcccf...............",".................ЀІЂbgccag..............","................ЀІЁЂagabbd..............","...............ЀЀЀЁЀaβaaaα..............","...............ЁЁЀЁЁaββabd..............","...............ЀЀЀІggcαaαa..............",".................Ѐagcccaa...............",".................abccff.................",".................gccfa..................","...............bgccf....................","..............aaaaa.....................","..............ababba....................","..............akagbbfa..................","..................gga..................."]},{"top":28,"rows":["...............ЂЀЀЀЀЀЀ.Ј................","...............ЂЃЃЃЂЇЅЀЀЃД..............","..............ЈЂЂЂЂЂЂЂЂЀЁЕ..............","..............ЅЀЈЂfihaЂЀЀЀ..............","..............ЂЂaccccdaЕЀЁЃ.............","..............ЂЀaaaccdaЕЀЕЀ.............","................baacccdЂЀЀ..............",".................agccccЅЀ...............","..................bgcccf................","...................bccca................","...................abmca................","..................Ѐaaaabf...............","..................aββaaaα...............",".................aggβaβbЋ...............","................agcccaβa................","...............abccccaa.................","...............bccffa...................",".............bgbcda.....................","............aaaaaa......................","............aagbaa......................","............aalgbff.....................","...............agga....................."]},{"top":28,"rows":["...............ЀЂЀ......................","...............ЂЃЃЃЃЂЅЀІЀ...............","...............ЈЂЂЂЂЂЂЀЀЃД..............","..............ЅЀccfiaaЂЁЁЕ..............","..............ЂЊacacccЀЀЀЁЅ.............","..............ЂЀaaachaЕЕЀЕД.............","................aacccdІЂДЀЀ.............","................abgccdІЂЂЃ..............",".................bbcccaЂЅЀ..............",".................abcccaЂЃ...............","..................bbccaЅЀ...............","..................aabaaЃ................",".................aβaabfЀ................","...............agbβaabαЁЃЅЋ.............","...............ggccaβdaЁІЀ..............","..............ghcccaaaЀІЀ...............","............abgccfc.ЀЀ..................","...........agbcfd.......................","..........aaaaaa........................","..........aagbaa........................","..........aalgbff.......................",".............agga......................."]},{"top":27,"rows":["................ЀЂ......................","...............ЈaЃЃЀ....................","..............ЅacffЃЂЀ..................","..............ЅaacicaЂЅІ................",".............ЁЇaacccdЂЀЀЅ...............","..............abbcccaЀЂЀД...............","...............bgccdЁІЀЀЁЃ..............","...............bgccdЀЀЀЀЕД..............","...............bgcca.ЀЕЕЀЀ..............","..............agccca.ЁЂЂЂЀ..............","..............aacca..ЁЂЂЅ...............","..............βaaaa..ІЂЂЃ...............","............ahβaaba..ІЇЂЃ...............","............agcαβα...ЀІЂЃ...............","...........gbccbaa...ЀІЂЃ...............","...........ghccf.....ІЁЂЅЄЀЂ............","..........agcfd......ІЀЁІЁІЀ............",".........abccd.......ЀЀЋІІЀ.............","........igbcf.........ЁЊЀ...............",".......ababda.........Ѐ.................",".......gaaba............................","........agba............................",".........gba............................"]},{"top":27,"rows":["................ЁЀ......................","...............ЂЇЈЀ.....................","..............ЅЈccfiba..................",".............ЂЅЈacaccc..................",".............ЀЇЀaaacha..................","..............ЀЀaacccdЀ.................","...............ЀabgccdЀЃ................","...............ЀЀbbcccaЁЀ...............",".................bbcccaЁД...............",".................abccaДЀЕ...............",".................agaaaiДЀ...............","..............ggbββabbaЂЅ...............",".............gggccβaaαЂЂЀ...............",".........babgcccccααbЁЂЂЃ...............","........babbcccffcaαaІЇЂЃ...............",".......akaabdaad.....ЀІЂЃ...............","........aggf..........ЁЂЅЀЀЀЀ...........",".........gbd..........ІЁЃЁЃЁЀ...........","..........gda........ЀІЀЁІІЀ............","...........ga.........ЀЁЋІЀ.............",".......................ЀІ...............","........................................","........................................"]},{"top":28,"rows":["................ЀЀ......................","...............ЈЀЂЀ.....................","..............ЅЈccfiaa..................",".............ЂЅЈacfchia.................",".............ЀЇЀaaaccd..................","..............ЀЀaaaccda.................","...............ЀagbccdaЃ................",".................aggcccaЀ...............","..................abcccaД...............","................aaabccaaД...............","...........babbbgggβaaadЀ...............",".........aaagccccccβaabαЀ...............","........akaaaccccccαabЂЂЀ...............",".........albbaaaaffaαdЂЂЀ...............","..........agba.....aaaЂЂЀ...............","...........aga.......ЁЂЂЀ...............","............ag.......ЁЂЂЀ...............",".....................ІЁЂЀ...............",".....................ІЀЀЀ...............",".....................ЁЀЁЁЀ..............",".....................ЀЀІЁЁЅЃ............","........................ІІІ............."]},{"top":29,"rows":["................ЁЂ......................","...............ЈЇЃЀ..a..................","..............ЅЈЂcficca.................",".............ЂЅЈЂcfccha.................",".............ЀЇЀЀkacccd.................","..............ЀЀЀaacccdaЀ...............","...............ЀІaggccccД...............","..................abbcccaЀ..............",".............a....aabcchaЀ..............","...........gaggggggggβcada..............","..........abaaaccccccβaabα..............","..........aalggddccccαaaβ...............","............agbaaaafaaαb................",".............agca...Ёaad................","...............a....ЁЂЅ.................","...................ЀІЂЃ.................","...................ЀІЂЃ.................","...................ІЀЀЀ.................","...................ЁЀІЁЀ................","...................ЀЀІЁЁЅЃ..............","......................ІІІ..............."]},{"top":29,"rows":["................ЁЀ......................","...............ЂЇЈЀcac..................","..............ЅЈЂЂfihda.................",".............ЂЅЈЂcficcda................",".............ЂЀЀЂakacccda...............","..............ЀЀЌaaaccchca..............","...............ЀІЁaabcccca..............","..................Ѐaaghccad.............","..............aaaaaggbbβaabf............",".............aaaaccccccβaaβ.............",".............babbccccccαβb..............",".............gagbdaaaaaaαf..............","...............aggcІЂЂЀ.................",".................aaЇЂЃЀ.................","..................ЀЂЂЀ..................","..................ЁЂЅЃ..................",".................ІЁЂЃ...................","................ЀЀЀЀЀ...................","................ЀЁЀЁІЀ..................","................ЀЊЀІЁЁЅЀ................","....................ІІЀ................."]},{"top":29,"rows":["....................ac..................","...............ЂЇЂЂchdaa................","..............ЅЈЂЃfichhda...............",".............ЂЅЈЂcficcchca..............",".............ЀЇЀЂahaccccccaa............","..............ЀЀЊЂaaggccccabf...........","...............ЀЁІЂЂaabaaaabα...........",".................ЁЁІaggcbβaa............",".................aЀagbcccαβb............",".................hbccccccaβαa...........","...............aaabafdadaa..............","...............bbabbdaЀЀ................","...............aaagggcЀ.................","................aaЇЂЅa..................","................ЀЁЂЅЀ...................","................ЀЂЂЀ....................","...............ІІЂЅЀ....................","..............ЀЀЀЀЀ.....................","..............ЀЁЀЁЁЀ....................","..............ЀЊЀІЁЁЅЀ..................","..................ІІЀ..................."]},{"top":28,"rows":["....................a...................","...................baa..................","...............ЂЀЂЀihdddaa..............","..............ЅЈЇЃficcchccfi............","............ЂЂЅЈЂcfccccccccafa..........",".............ЀЊЀЂЂahabcccccaβ...........",".............ЀЀЁЂЂЂaabbgaβaaa...........","..............ЀЁІЂЂЂaaagbββabb..........","................ЁЁЂЂЂЀgbccαaαa..........",".................ЀЁІЂghcccdaa...........","..................Ѐabgccfaa.............",".................Їagaccd................","................ЀЁaabbdaa...............","................Ёigaggbga...............","...............ЀЁЂaaaga.................","...............ЁЂЂЃЀ....................","..............ЀЂЂЅЀ.....................",".............ЀІЂЂЀ......................","............ЀЀЀЀЀ.......................","............ЀЀІЁІЀ......................","............ЀЀЋІЁЅЅ.....................","...............ЀІІЀ....................."]},{"top":28,"rows":["....................a...................","...................bdaa.................","................ЀЂ.ihdhdaa..............","..............ЅЈЂЂЀiccchhcfga...........","............ЂЂЅЂЂЇcccccccccbαα..........",".............ЀЀЂЂЂchabkcccaaβ...........",".............ЀЀЂЂЂЇaagbbbaβaaa..........",".............ЊІЁЂЂЂЂЀ...abβαβd..........","...............ЁЁЂЂЂЅ..gbccaβa..........","................ЁІЂЂЀЀ.gcccca...........","................ЀЁІЁЁЀabcfa.............","................ЀЀЀЀЀДgcca..............","...............ЀЁЕЕЀbbacda..............","..............ЀЁЂЂЕЕaabbdfl.............","..............ІЂЂЂЂЀaagbga..............",".............ЀЁЂЂЅЀ.bbaga...............","............ЀЁЂЂЃ...aa..................","...........ЀІЂЅЀЀ.......................","..........ЀЀЀЀЀ.........................","..........ЀЀІЁІЀ........................","..........ЀЀЋІЁЅЅ.......................",".............ЀІІЀ......................."]}],"runBob":[-2,-2,-3,-4,-4,-4,-4,-4,-2,-2,-3,-4,-4,-4,-4,-4]},
    cw_p1_shield: {"height":50,"walk":16,"bob":[0,0,-1,-1,-1,0,0,0,0,0,-1,-1,-1,0,0,0],"kneelDrop":11,"cx":16,"muzzle":[13,-29],"pal":{"a":"#67696a","b":"#89898a","c":"#2c2d2d","d":"#afb0b6","e":"#636260","f":"#909197","g":"#7d7e81","h":"#73747c","i":"#c0c1c4","j":"#47484e","k":"#585960","l":"#d1d1d3","m":"#dfdfe2","n":"#eaeaeb","o":"#a5a7ac","p":"#3f3f45","q":"#1c1c20","r":"#c8c8cd","s":"#9a9ca0","t":"#37373b","u":"#4d5159","v":"#242527","w":"#b6b9bf","x":"#555349","y":"#706c61","Ѐ":"#464748","Ё":"#5d5d5e","Ђ":"#1e1f1f","Ѓ":"#77787c","Є":"#434341","Ѕ":"#626367","І":"#555658","Ї":"#4e4f54","Ј":"#838385","Љ":"#303135","Њ":"#3c3d41","Ћ":"#8e8e8f","Ќ":"#98989a","Ѝ":"#9f9fa0","Ў":"#707275","Џ":"#2b2b2f","А":"#131316","Б":"#88888b","В":"#696a6d","Г":"#252528","Д":"#34373d","Е":"#18191b","Ж":"#3b4048","З":"#3a3832","И":"#4c4942","Я":"#d9b429","Щ":"#8a6f10"},"upper":["............ad........................",".............ehca.....................",".............jkmdl....................",".............gmmmil...................","............hddmmima..................","............cpgdmimi..................","............cfcggjgs..................","............kfscqqqj..................","............sohcmqbh..................","...........qgmmfftcl..................","..........qjhflfmmni..................",".........jboabcomiam..................","........qolnakgccccql.................","........bolnjcmmddnjnt................",".......ЯЯЯЯЯjdlmmnnnbi................",".......ЯЯЯЯЩqhmmmdnnqq................",".......ЩЩЩslqfosllddec................","........dolmffllllltd.................","........uomcbdllfjqq..................","........qkqcpoiccqjq..................","........tpjmlmmbqqqq..................",".........qoolloimcbm....i.............","..........aoooosscdi....s.............","...........hcgqccdhq..................","...........jbccglidc..................","..........cfdqssloct..................","..........joiqqllmjqc.................","..........pdiijelmjdi.................",".........psdildqilaioc................"],"gun":["......................................","......................................","......................................","......................................","......................................","......................................","......................................","......................................","......................................","......................................","......................................","......................................","......................................","......................................","......................................","......................................","......................................",".....................q................","................qjqqjqqpjjjqq.........","...............ccqjqqqpeeexxj.........","................qqqqjqqqjjqqqj........",".................c..qjcjqqqq..........",".................c..cccctt............","................cb..q.................","......................................","......................................","......................................","......................................","......................................"],"legs":[{"top":27,"rows":["............ЈЋЀ.ilaoo.................","...........ІІЋЋЈoklipq................","...........АЅЋЋЈqllim.................","...........ЄЅЋЋЈgflliq................","...........ЇЅЋЋЈeflliq................","...........ДЃЋЋЁaflll.................","...........ЀВЋЋЅqsill.................","...........АВЋЃІpsllqu................","...........ААЂАЂ.qqcfg................","...........ААЃЌЉ.qqpih................","..........ЉЎЎЂЋ..osdcp................","..........ЏЎЈЈЂ.josii.................",".........ЏЁЈЋЋ..pbill.................",".........ГЁЋЋЂ..tblll.................","..........ЅЋЌА...almi.................","..........ЅЋЌА....oli.................","..........ІЋЌ.....glm.................",".........ЁЃЌЈ.....fdm.................",".........ААЃЂ.....bdbq................","........А.АЕЂ.....qqfm................",".........АЁЎЈ......qodiq..............","...........ЁЈВ.....qhfod..............","............ЎЌА......................."]},{"top":27,"rows":["............ЈЋЀЎilao..................","............ЎЊЋЈoklipc................","............АЋЋЈqlliq.................","............ІЅЋЋfllio.................","............ЄЎЋЋsllii.................",".............ЀЅЋafllb.................",".............АВЈqsill.................",".............ЏВЋpslqg.................","..............ААpqcfj.................",".............ЉЎААqqdh.................",".............ЏЎЈЃoocc.................","............ЏЎЈЋjoiif.................","............ЉЎЋЌpolmo.................","............ЅЋЌЋtolmc.................","...........ІЅЋЈЏjslip.................","...........ЅЋЌЈ..flmq.................","..........ЁЁЃЈ...glm..................","..........АЎЃЈ...fdm..................",".........ААЎЅ....bdbq.................","..........АЎЅЈ...qqfm.................","............ЅЈА...qodiq...............","..............А...qhfod...............","......................................"]},{"top":27,"rows":["................Ў.....................","..............ЈЈЏЏaoo.................","............ЈЋЁЋoklipq................","............ЎАЋЋqllim.................",".............ІЅЋgflliq................",".............ЁЎЎeflliq................","..............ЀЅЃaflll................","...............ЏЎqsill................","................ЏВsllqu...............","................ЏЎqqcfg...............","...............ЁЎЋЈqpmj...............","..............ЉВЃjoicgh...............","..............ВЎЋpolif................",".............ІЅЋЌbllm.................",".............ЁЃЌЈalll.................","............ЁЃЌЈ.olip.................","............АЕЂ..fliq.................","............АЅЃЃgfli..................","............АЇЃЈbdri..................","...............Ўboqc..................",".................qoicq................","...............q.qbdimq...............","......................................"]},{"top":27,"rows":["...............ЎА.....................","..............ЈЈЁАaoo.................",".............ЋЁЋoklipq................",".............ВАЋqllim.................","..............ЅЅgflliq................","..............ІЇeflliq................","................ЅflldЌЇ...............","................qbsldfЅ...............",".................pslqcЈ...............",".................qqcfoЏ...............","................ЉЁqqdm................","................josddl................","................policc................","...............Іbdlmb.................","..............ЁЁalll..................","..............ЁЎolmq..................","...............Аflmq..................",".............А.АfliЌА.................","...............bdri...................","..............bqacq...................","...............qodis..................","..............qqbodmq.................","......................................"]},{"top":26,"rows":["................Ђ.....................","...............ЎА.....................","..............ЈЈЁААo..................",".............АЉЋoklipc................",".............ЎАЋqlliqp................","..............ЂЅflliiД................","...............ЎslliiЅЇ...............","................afllbАЃЏ..............","................qsillЂЁЇ..............","................pslldЈЂЏ..............","................pqqqcЈЅ...............",".................qqfjЌ................","...............josobhЈ................","...............policcА................","...............bolmЌЈ.................","...............allmЈЈ.................","...............olmpЂ..................","...............flmqЃЈЌА...............","..............gfliЅЁЃЈЃ...............","..............bdiiА...................",".............bqac.....................","..............qodis...................",".............qqbodmq..................","......................................"]},{"top":26,"rows":["................Ў.....................","..............ЈЈila...................","............ЈЋЁЋqllio.................",".............АЏЋclliq.................",".............АЅeflliq.................","..............Вoflliq.................","...............qsllmЂІ................","...............asllfЃЌ................","...............slldАЏЈЇ...............","...............qbcquЃЂЏ...............","..............jqqdmВЈЈ................","..............osdglЈЋЋ................",".............poiiicЋЋЋ................",".............bolmlЀЋЌЈ................",".............tslmcЅЋЋЈ................",".............jomi.ІЅЌЈ................",".............sfli.ІЅЌЈ................",".............glmi.ЅЁЃЂЃ...............",".............bdm..ЁАЕЃЈЈЌ.............","............bqacq...АЁЃ...............",".............qodisА...................","............qqbodmq...................","......................................","......................................"]},{"top":27,"rows":[".............ЋЀЈola...................","............ЈЊЋqqllio.................","............ІЄЋgclliq.................","............АЅБeflll..................",".............ЁЎfflii..................",".............Ѐpblldm..................","..............Аslllb..................","..............psllgЉ..................","..............qqfqcЌ..................","..............cqpmjЂ..................",".............goicbЈЈ..................",".............polifЋЌЃ.................","............tblllЎЋЌЈ.................","............jslmlЁЋЌЈ.................",".............flipЉЅЋЌ.................","............gfmi..ВЋЌЈ................","............bfli..ІЅЋЈ................","............bdi....ЁЃАЌЂВА............","...........bqacq...ЁАЎЎЈЈ.............","............qodis....АЁ...............","...........qqbodmq....................","......................................","......................................"]},{"top":26,"rows":["................i.....................",".............ЋЀЈoqa...................","............ЈЊЋЈqbioo.................","............ІАЋgslliq.................","............АЅЋslldl..................","............ЁЎЎfllii..................",".............Ѐpslldq..................",".............Аpslll...................","..............gslfgІ..................","..............qqcquЇ..................",".............cqqdmЂЂ..................","............josichЈЁ..................","............polliЋЋЋ..................","............bolmЎЈЋЋ..................","............almlГЎЋЈЏ.................","............flmiЉВЎЋЈ.................","............flmq.ВЅЋЈ.................","...........gfli...ІЋЌ.................","...........bdmi...ЁЃЃЂ................","...........qqfm...ААЕЋЃ...............","............qodiq..АЁЅЈЌА.............","............qhfod...ЇЁЅЃЃ.............","......................................","......................................"]},{"top":26,"rows":["................i.....................",".............ЋЀЎsqa...................","............ЈЊЋЈqbio..................","............АЏЋffliiq.................","............ІЅБflldm..................",".............ВЎolliq..................",".............Ѐpdlld...................",".............Аpdlrl...................","..............qfldЉ...................",".............cqqfcЇ...................","............joodijЁЏ..................","............poiophЂ...................","...........pbiliЎЋЈЎ..................","...........tolllЎЋЌЂ..................","...........fslicЎЋЌЈ..................","...........slli.ЀЋЌЈ..................","...........glm...ЅЋЌ..................","..........bdmi...ІЋЌ..................","..........qbdi...ІЃБЂ.................","..........qqfc...ЁАЀЂ.................","..........qosd....АЎЃЈВ...............","...........hdiq..ААЁЎЃЌА..............",".............dq.......................","......................................"]},{"top":27,"rows":["............ЈЋЀЎila...................","............ЎЊЋЈqllio.................","............АЋЋЈclliq.................","............ІЅЋeflli..................",".............ВЋoflii..................",".............ЀЅbsldm..................",".............АЃasllf..................",".............ЏЅslfd...................","..............Аqqcq...................",".............jjqqdm...................",".............boicdh...................","............poillcc...................","............jolmlЋЌ...................","............flmlЋЋЈ...................","...........gflipВЌЈА..................","...........flmi.ЅЋЌ...................","..........bbdi..ІЋЌЈ..................","..........qodi..ІЅБЈ..................",".........qqof...ЁАЀЂ..................","..........qofi...АЎЃЈВ................","............fiq.ААЁЎЃЌА...............","..............q.......................","......................................"]},{"top":28,"rows":[".............ЋЀЈЎЂaooc................","............ЈЊЋЈokliq.................","............ІАЋЋqllimq................","............АЅЋЋЖfllii................",".............ЎЎЋЋslldb................",".............ЀЅЋЋaflll................",".............АЁВЋqsild................","..............ЏВВЎfsqqc...............","...............АААgcqqm...............","................tposcpl...............","...............jbolicdj...............","...............fslliib................","..............gslmmm..................",".............fflmipА..................","............bodmiЋЈА..................","............qvciЅЋЌ...................","............qfddІЋЌ...................","............qhdiqЃЌ...................","...............odqАЂ..................",".................АЎЈЂА................","...............А.АЁЃЈЌА...............","......................................"]},{"top":27,"rows":["....................o.................",".............ЋЀЈЎЂaipq................","............ЈЊЋЈЁlbliq................","............ІАЋЋЃqlldiq...............","............АЅЋЋЈqfllib...............","............ЁЎЎЋЋbsolll...............",".............ЀЅЋЋЋhfdldg..............",".............АЁВЋЃІbslqqg.............","..............ЏВВЂАpjoqqm.............","...............АААЅposopf.............","...............ААЂboiicbm.............","...............ЎВЈsfllic..............","..............ЏЎЎfllmm................","..............ЏЁfllnq.................","..............Гbdliq..................","..............boqci...................","...............qoicq..................",".............q.qbdimq.................","...............ЁЃЌ....................","..............ЁАЀЂ....................","...............АЎЃЈВ..................","..............ААЁЎЃЌА.................","......................................"]},{"top":27,"rows":["....................o.................",".............ЋЀЎЎЂiipp................","............ЈЊЋЈilblwoq...............","............АЏЋЋЃqpllii...............","............АЅЋЋЈqfrlldb..............","............ЁВЋЋЋЌbfllllu.............",".............ЀЅЋЋЋ.udslqcg............",".............АЁВЋЃІ.pfsqqh............","..............ЏВЋАЂ.qjoopfp...........","..............ЏААЂЌ.posicd............","...............ААЃЈЇbollcp............","..............ЉЎЈЎЂjsllob.............","..............ЏЎЋЈЅslmm...............","..............ЁЎЋЌglliq...............","..............ЀЋЌbddmi................","..............ЅЎЌbocq.................","..............ІЋЋqodimq...............","..............ІЋЌ.fbdid...............","..............ЁЃЌ.q...................",".............ЁАЀЂ.....................","..............АЎЃЈВ...................",".............ААЁЎЃЌА..................","......................................"]},{"top":26,"rows":["....................o.................","............ЈЋЀЎ..iipp................","............ІЊЋЈЎlblwq................","............АЋЋЈЁqllliq...............","...........ЁЎЋЋЈЎqflldb...............","............ВЋЋЈЈboolllf..............","............ЀЅЋЋЁ.afdllcu.............","............ЁВЋЋЅ..qodqco.............","............ЏВЋЅІ...psqqdh............","............ЏАЂАЉ....oscim............","............ААЏЈЇ...posicp............","............ЎВЃЂЏ...bilif.............","...........ЉЎВЈЈ...tollm..............","...........ЏЁЈЋЋ....flmi..............","...........ГЁЋЋЋ....sliq..............","............ЀЋЌЈ...gfmi...............","............ЅЋЋЈ...bdmi...............","............ІЅЌЈ...bdcd...............","............ІЅЌЈ..bqvdiim.............","............ЅЁЃЂ....qbd...............",".............АЕЋЃ.....................",".............АЁЅЈЌА...................","..............ЇЁЅЃЃ...................","......................................"]},{"top":27,"rows":["............ЈЋЀ..laooc................","............АЊЋЈiklib.................","...........АЅЋЋЖqsllmp................","...........ЁЅЋЋЃЎfllii................","............ЅЋЋЈЈslldb................","...........ДЅЋЋЃЁaflll................","............ЀВЋЋЅqdildc...............","...........АВЋЋЃІ.pslqc...............","............ААЂАЉ.pqfdm...............","............ААЃЈЉ..qqbl...............","...........ЂЎЎЂЁ..coioc...............","...........ЉЎЈЈЂ..jolib...............","...........ЏЎЋЌЎ..pbilm...............","...........ГЎЋЌЂ..tblmi...............","...........ЉВЋЈЏ...almi...............","............ЅЋЌА...flmi...............","...........ІЅЌЈ....gfli...............","...........ІЅЌЈ....gfri...............","...........ЅЁЃЂ....fbaliqmq...........","............АЕЋЃ....qqodi.............","............АЁЅЈЌА...qhb..............",".............ЇЁЅЃЃ..q.................","......................................"]},{"top":27,"rows":["............ЈЋЀ.ilaoo.................","............ІЊЋЈoklipq................","...........АЅЋЋЈqllim.................","...........ЁЎЋЋЃgflliq................","...........ЇЎЋЋЈeflliq................","...........ДЅЋЋЃЁflldb................","...........ЏВЈЋЋqbsldf................","...........АВЋЋЃ.pslqc................","...........ААЂАЂ.pqcfo................","...........АААЃЇ..qqdh................","...........ЎВЃІЇ.coocc................","..........ЏЎВЈЈЂ.goiif................","..........ЏЁЈЋЋ..polmo................","..........ЁЎЋЌЂ..pblll................","..........ЀВЋЈЏ..talmi................","...........ЅЋЌА...flli................","...........ЅЋЌ....gfmi................","..........ІЅЌЈ.....fdm................","..........ЅЁЃЂ.....bdbq...............","...........АЕЋЃ....qqfm...............","...........АЁЅЈЌА...qodiq.............","............ЇЁЅЃЃ...qhfod.............","......................................"]},{"top":27,"rows":["............Ј.........................","............ЎАЀЎilaioc................","...........ААЋЋЈqqliq.................","...........ІЅЋЋЖqsllip................","...........ВЅЋЋЈbflliq................","...........ЀЈЋЋЈАolldb................","...........АЃЋЋЋufdllf................","...........ЏВЋЃЋ.asldg................","...........АВЋАЂ.qslqc................","...........ААЂЃІ..qqdm................","..........ЂЎАЂЈ...qqbl................","..........ЉЎЈЎЂ..joioc................","..........ЏЎЋЈЅ..polib................",".........ГЁЋЋЌ...bolmd................","..........ЀЋЌЈ...tslmq................","..........ЅЋЌЈ....fliq................","..........ІЋЌ.....flm.................","..........ЅЋЌ.....glm.................",".........ЅЅЃЌ.....bdm.................",".........ЁАЀЂ.....boqc................","..........АЎЃЈВ....qoicq..............",".........ААЁЎЃЌА.q.qbdimq.............","......................................"]},{"top":36,"rows":["..................cq.qq..ug...........","..................ipqiilfcqhc.........","................Ў.iidllljcqqc.........","............ЈЋЀЈЏАalllllposcim........","............ЎАЋЈЖАlqlfftoliob.........","............ААЋЋЈЈoqfsjbdlmi..........","............ІЅЃЋЈЈЁ....olmc...........",".............ЄЎЋЋЃЅ...glmi............",".............ДЅЏЋЋІ..gfliq............","........АЅІІЅЀЁЎЉЂАЉbbdm..............","......ЁАЀЂЋЅЎЋЋЋЎААЉboqc..............",".......АЎЃЈЌЋЌЋЋЈЎАЋ.qoicq............","......ААЁЎЃЌАЈЋЈЋЂЃq.qbdimq...........","...............ЁЂЇЌ..................."]},{"top":29,"rows":["....................d.................","..............ЀЎЎ.aipp................","............ЈЋЋЈЏАlliq................","............ААЋЈЌqllliq...............","............АЅЋЋЈqfllimb..............","............ЁЅЋЋЈЈofllll..............",".............ЎЅЋЋЋehsllqc.............",".............ДВЈЋЃІqosqqmj............","..............ЀВЋАЂ.pbbqcd............","..............ІВААЎ..joobi............",".............ЏЉВАЏЌ.poiioc............","............ГЁЎВЈЁЌ.tolli.............","............ЉЎЋЋЈЂ..solmd.............","............ЅЋЋЌЋ...flmi..............","...........ВЋЋЈЋ....flmq..............","..........ІЅЋЌА....bfli...............",".........АЁЃЌЈ.....bdm................","........ЁАЀЂА.....bqac................",".........АЎЃЈВ.....qodis..............","........ААЁЎЃЌА...qqbodmq.............","......................................"]},{"top":31,"rows":["....................c.................","...................oop................","..............ЀЈЎАiiioq...............","............ЈЋЁЈЁqjllwib..............","............ІЄЋЋЃoqlllllfu............","............АЅБЋЈЈqfflllqcg...........",".............ВЅЋЋЃЁbofsloqmh..........","..............ЅЈЋЋЋ..qosoqpd..........","..............АВЋЋАД..posfbh..........","...............ЅВААЎ.tbillcp..........",".............ГЏЎЎААЇ.jolllb...........","............ЉЁЎЈЈЈЁЃЂfolic............","............ЅВЋЋЋЂІЌ.flmq.............","..........ІЅЋЋЌЌЋЂ..glmi..............",".........ЁЃЋЌЌЈА...bbdm...............","........ЁЎАЌЈА.....boqc...............",".........АЎЈЂА......qoicq.............",".......А.АЁЃЈЌА...q.qbdimq............","......................................"]},{"top":34,"rows":["...................opp................","................Ў.iibiqb..............",".............ЋЀЈЏАalldilfcg...........","............ЈЊЁЋЖljlllllrqqhp.........","............ІАЋЋЃoepfliilcqqb.........",".............ЅЅЋЋЈЁqoosposodm.........",".............ЄЅЋЋЃЅ...tbolicl.........","..............ЀВЋЋЋ...jollic..........","..............АЏЈЋАЂ..fllmd...........",".............ЉЁЎЎВАЌ.gflmi............","..........ЁІЅВЎЈЎЅАЂЇflmi.............","........АЁЅЅЋЋЋЋЋЂЃЃbdmi..............",".......ЁЎАЌЌЌЍЈЋЋЂЁЌqacq..............","........АЎЈЈААЏ.....qodis.............","......А.АЁЃЈЌА.....qqbodmq............","......................................"]}],"run":[{"top":28,"rows":["....................q.................","...................oqq................","............ЈЋЀЎЎ.iiiiq...............","............ЎЊЋЈЏlblliil..............","............АЋЋЈЌiqllllllc............","............ІЅЋЋЈАqfoilldqmh..........","............ЄЅЋЋЈА.ehfssqqql..........","............ЀЅЋЋЃЁ...upjoscij.........","............АЁВЋЃЅ....pfoiop..........",".............ЏВЋАЂ....tolli...........",".............ЏВААЎ....jolmo...........","............ЏІВАЃЇ....flmi............","...........ГЁЎВЎЁЌ....flmq............","...........ГЎЋЋЋЂ....gfmi.............","...........ЅЋЋЌЁ.....bdmiqd...........","..........ВЋЋЈЋ......oqdid............",".........ІЋЋЌЈ......bqbod.............","........АЁЃЌЈ..........h..............","......А.АЕЁА.........q................","........ЅЁЂ...........................","........ЇВЈ...........................",".........ЅЈ..........................."]},{"top":28,"rows":["....................c.................","...................oq.................","..............ЀЈЎАiimq................","............ЎЋЁЈЈАjllii...............","............ІАЋЋЃeqllldl..............",".............АЅЋЋЈcfllldgu............",".............ЁЎЋЋЋЋsosilqoh...........","..............ЇЅЋЋЃІabsqqqmp..........","..............АЁВЋЅЂ.pbcqdih..........","..............ЏЏЎЎААЇ.josicp..........",".............ЀЁЎЎВЎЏЏ.polif...........","...........ІЅЎЋЋЋЈЂЃЂ.bolmo...........",".........ЁЅЅЋЋЌЌЌЈЂЇ..alml............",".........АЃЌЌЌЈЈЃ.....flmi............","........АЁЅЈЈ.........glmq............","........ЇЎЃА..........fli.qq..........",".........ЁЈЂ.........fbciim...........","..........ЎЌ.........qqfdd............","...........А.........bqbb.............","......................................","......................................","......................................"]},{"top":30,"rows":["................Ў..oq.................","..............ЈЈЏЏiibo................","............ЈЋЁЋЖЎbldiq...............",".............АЏЋЋeqllldb..............",".............АЅБЋЋcfllldg.............","..............ЁЅЋЋgsfillqc............","...............ЀВЏЉЅadsqqdh...........",".............ІВЉЁЎЎЎАabbqpmj..........","..........АЁЅЅЋЋЋЋЋЅАЂgoicd...........","..........ААЃЋЋЌЋЋЈЂЃЃpoiic...........",".........АЁЅЌЈЈЈАЌЁЂЋtblll............",".........ЇЁЈЂ........jslml............","...........ЃЈ.........olip............","............ЃА.......gfmi.............",".....................flm..............",".....................fdm..............","....................bqac..............",".....................qodis............","....................qqbodmq...........","......................................"]},{"top":30,"rows":["................Ђ.....................","...............ЎЎЏ.oq.................","..............ЈЈЈЎАibo................",".............АЉЋЋЃbldiq...............",".............ЎАЋЋeqllldb..............","..............АЅЅЋcfllldg.............","...............ВЅЀgsfillqc............","...........ЁАЅІЅЎЋЋЋadslqdh...........","...........АЕЃЋЋЌЌЋЈЈaboqdfc..........","...........АЅЌЌЈЈЈЈЌЁЂooicd...........","...........АЁЃЃ......bollcb...........","............ЁЅЈА....jsllmb............","...............А.....olml.............","....................glli..............","...................gfliq..............","...................bdmi...............","..................bqac................","...................qodis..............","..................qqbodmq.............","......................................"]},{"top":30,"rows":["...............ЎЏЏ....................","..............ЈЈЌЈАЁo.................","..............ЈЈЋЃЈippЉА..............","..............АЋЋlblwiqАЂ.............",".............ЋВЏЅqplliiАЂ.............","...............АЎqfrlldbЌ.............","...............ЁІЋbfllllЌ.............",".............АЁЅЋЋЋadslqcg............",".............ЁЕАЋЈААpfsqql............",".............АЎЃЈ....goopfp...........",".............АЁЅЈВ..booicdj...........","...............ЁЅЃАjoilicp............","...................fsllob.............","..................gslmi...............","..................flmi................",".................bdmi.................","................boqc..................",".................qoicq................","...............q.qbdimq...............","......................................"]},{"top":29,"rows":["...............А......................","..............ЃЎЏААЁЅЂІЇЏ.............","..............ЈЈЃЈЋЋЋАААЂ.............","..............ЈЋЋЋЋipqВАЃ.............","..............АЁЋlblipЈЂЋЌ............","..............ЋЄВqlldiqЂЁ.............","................ІqfllibЁ..............",".................boolll...............","................ЁЅhfdldc..............","...............АЁЃЌbslqqg.............","...............ААЅЌpjoqqm.............","................АЎВposodfp............","..............А.АЇboolicm.............","..................sfllic..............",".................sllmm................","................gllmq.................","...............bdlii..................","..............boqci...................","...............qoicq..................",".............q.qbdimq.................","......................................"]},{"top":29,"rows":["...............А......................","..............ЃЎАААЋЅЂАЇЂ.............","..............ЈЈЃЈЃЋЋЂААЂ.............","..............ЈЋЋЋЋiocЅЂЈЌ............","..............АЁikliqpЈЎЁ.............","..............ЋАЂqlldoЋЈЂ.............","................qflliiЌЎ..............","................boollmb...............",".................aflllf...............",".................qbsldg...............",".................ЁЁfsqqg..............",".................Ёpjsqmh..............","................tbooicdp..............","................joilicdj..............","...............sollmic................","..............gflmil..................",".............bdlmiq...................","............boqii.....................",".............qoicq....................","...........q.qbdimq...................","......................................"]},{"top":29,"rows":["...............А......................","..............ЃЎЏААЁЅДІЇ..............","..............ЈЈЃЈЈЋЃААЌЂ.............","..............ЈЋЋЋЋЋЋЂАЂЅЌ............","..............АЋoklipЎВЃЃЇ............",".............ЋВАqllimЎЈЈЂ.............","................gflliqЋЈЁ.............","................eflliЋЋЌ..............","................aflldbЌЈ..............","................qbsldЋЌА..............",".................pslqcЈ...............","................pgcqqoЈ...............","...............tbosqchЃВЌА............","..............aboliddmЅЃЃ.............",".............gfllmicbhЇ...............","............gflmmloc..................","..........qbdlmii.....................","..........boqmi.......................","...........qoicq......................",".........q.qbdimq.....................","......................................"]},{"top":28,"rows":["...............ЂА.....................","...............ЈАЏ....................","..............ЈЈoqЈЁ..................",".............АЁqqbioЅЂІ...............",".............ЈЄgslliqЂЎЇ..............","..............АslldoЋААЃЌ.............","..............aflliiВААЁЋ.............","..............pdllmqІЎЈЎЂ.............","..............pslll.ЏЎЋЈЁ.............","..............qsldgЏЁЋЋЌ..............",".............jqqcquГЁЋЌЈ..............","............posqdm..ЅЎЌЈ..............","...........pooiodh..ВЅЌЈ..............","..........jooliic...ІЅЋЈ..............","..........jolll.....ЁЃБЈЂАЃ...........","..........glmi......ЁЎАЃЈЃ............",".........glmiq......ЁАЁЎЃ.............","........qbdii..........Ї..............","......q.qvbq.........А................","........fbc...........................","........hsi...........................",".........fi..........................."]},{"top":28,"rows":["................Ђ.....................","...............ЎА.....................","..............ЈЈЁААoo.................",".............АЉЋoklipq................",".............ЎАЋqllim.................","..............ЂЅgflliq................","...............ЎslliiЅЉ...............","................aflllЂЌЇ..............","................qsillАЁЂ..............","................psllqЈЎЂ..............","..............jbooqqfЋЈЁ..............","............gfsolssqiЋЌЃ..............",".........bbffollllidfЋЌЈ..............",".........qdlmlimmichmЎЌЈ..............","........qbfmiiqq....ВЅЋЈ..............","........hodq.........ІЋЌ..АА..........",".........bic.........ЁЃЂАЈЌ...........","..........om.........ЁЎЅЃЃ............","...........q.........ЁАЁЁ.............","......................................","......................................","......................................"]},{"top":29,"rows":["................Ђ.....................","...............ЎА.....................","..............ЈЈЁАaoo.................",".............АЉЋoklipq................",".............ЎАЋqllim.................","..............ЂЅgflliq................","...............ЎeflliqЉ...............","................ЀaflllЌЉ..............","................jqpillЁЋ..............","..........qbfgsjbbfjlquЂ..............","..........qqdfllliooqqgЁ..............",".........qbfmmlmllifqqhЃ..............",".........hbiciiiimicdfЈА..............","...........di.....fchmЈА..............","............dq......ЅЋЌ...............","....................ІЅЋЈ..............","....................ЁЃБЈ..............","....................ЁАЀЂ..............",".....................АЎЃЈВ............","....................ААЁЎЃЌА...........","......................................"]},{"top":30,"rows":["................Ђ.....................","...............ЎЎА....................","..............ЈЈЈЎАioc................",".............АЁЋiklibp................",".............ЈАЋЋelldo................","..............АЅЃflliiЌ...............","...............ЁЇoflldbЋ..............","...........bqbb..ДtlllfЈЇ.............","...........qvbfgfjbpplcu..............","...........qfmllllloooqg..............","...........qbddmimlliqqh..............","............bfiqqiliocpc..............","...............q...bcdd...............","...................ІЋhj...............","...................ЅЋЌ................","..................ЅЃБЈ................","..................ЁАЀЂ................","...................АЎЃЈВ..............","..................ААЁЎЃЌА.............","......................................"]},{"top":30,"rows":["................Ђ.....................","...............ЎАЏ..o.................","..............ЈЈЁЎiipp................",".............АЉЋilbldi................",".............ЎАЋЋqllliq...............","..............АЅЃqfllllb..............","...............ЁЎЅsflldlu.............","..............qbДgЎjbppfc.............",".............bvqffllfoooqq............",".............qodlmmmllioqq............",".............qbfisiimilcdc............","...............bfdqЋЋocbm.............","..................ЅЋЈА................",".................ІЅЋЈ.................",".................ЅЋЌЈ.................","................ЅЁЃЈ..................","................ЁЎАЂ..................",".................АЎЈЂА................","...............А.АЁЃЈЌА...............","......................................"]},{"top":30,"rows":["....................c.................","...............ЎА..ooq................","..............ЈЈЁЎiiiiq...............",".............ЋЁЋЃЈblliib..............",".............ЄАЋЋiqlllldgu............","..............ЅЅЋЋqffllpjqq...........","..............ІВЅЈЋbhabooqqh..........","................ДЃgffslliocg..........","................qbfllmllicbd..........","...............qqfmmmiimbch...........","................qodiqqЏ...............","..............q.qВfodq................","................ЅЅЋЌЋ.................","................ІЋЌЈ..................","...............ІЃЌЈ...................","..............ЁЁЃЌЈ...................","..............ЁЎАЂ....................","...............АЎЈЂА..................",".............А.АЁЃЈЌА.................","......................................"]},{"top":30,"rows":["...................oq.................","................Ў.iiqoq...............","..............ЈЈЏЏiiliilfg............","............ЈЋЁЋЖЎbllllddcoj..........",".............АЏЋЋiqprllljoqqc.........",".............АЅЋЋЋggootbosdpc.........","..............ВЅЋЋЋЃeaaollcdm.........","...............ЀЃЈЋАgfllmicb..........","................ЏВВАfllmld............","................АЉqbdmii..............","................ЁbofiiЉm..............","...............ЉЎЋЋffddd..............","...............ЅВЋЌbb.................","..............ВЅЋЌА...................",".............ІЅЋЌА....................","............АЁЃЌЈ.....................","............ЁЎАЂ......................",".............АЎЈЂА....................","...........А.АЁЃЈЌА...................","......................................"]},{"top":30,"rows":["...................opp................","................Ў.iibiqb..............","..............ЀЈЎАiildilfcj...........","............ЈЋЁЈЈАqllllllqqmp.........","............ІАЋЋЃЈqsfliljoqqc.........",".............АЅЋЋЈЁqsofposidm.........",".............ЁЅЎЋЋЋ...uoilicl.........","..............ЇЅЋЋЃІ..jolmif..........","..............АЁВЋААІ.flml............","...............ЏЉЎААЉflmi.............","...............ЏЎВАЏfdliq.............","..............ЁЎЈЈЂЁbcdsmq............",".............ЉВЋЋЈЈbqofdd.............",".............ЅЋЋЌЃЁ..bh...............","...........ЅЅЋЋЈЈ..q..................","..........ЁЁЃЌЈА......................","..........ЁЎАЂ........................","...........АЎЈЂА......................",".........А.АЁЃЈЌА.....................","......................................"]}],"runBob":[-3,-3,-4,-5,-5,-5,-5,-5,-3,-3,-4,-5,-5,-5,-5,-5]},
    cw_p1_support: {"height":50,"walk":16,"bob":[0,0,-1,-1,-1,0,0,0,0,0,-1,-1,-1,0,0,0],"kneelDrop":11,"cx":16,"muzzle":[13,-29],"pal":{"a":"#67696a","b":"#89898a","c":"#2c2d2d","d":"#afb0b6","e":"#636260","f":"#909197","g":"#7d7e81","h":"#73747c","i":"#c0c1c4","j":"#47484e","k":"#585960","l":"#d1d1d3","m":"#dfdfe2","n":"#eaeaeb","o":"#a5a7ac","p":"#3f3f45","q":"#1c1c20","r":"#c8c8cd","s":"#9a9ca0","t":"#37373b","u":"#4d5159","v":"#242527","w":"#b6b9bf","x":"#555349","y":"#706c61","Ѐ":"#464748","Ё":"#5d5d5e","Ђ":"#1e1f1f","Ѓ":"#77787c","Є":"#434341","Ѕ":"#626367","І":"#555658","Ї":"#4e4f54","Ј":"#838385","Љ":"#303135","Њ":"#3c3d41","Ћ":"#8e8e8f","Ќ":"#98989a","Ѝ":"#9f9fa0","Ў":"#707275","Џ":"#2b2b2f","А":"#131316","Б":"#88888b","В":"#696a6d","Г":"#252528","Д":"#34373d","Е":"#18191b","Ж":"#3b4048","З":"#3a3832","И":"#4c4942","Ю":"#6a707a","Я":"#e08a2a","Щ":"#9c5a17"},"upper":["............ad........................",".............ehca.....................",".............jkmdl....................",".............gmmmil...................","............hddmmima..................","............cpgdmimi..................","............cfcggjgs..................","............kfscqqqj..................","............sohcmqbh..................","...........qgmmfftcl..................","..........qjhflfmmni..................",".........jboabcomiam..................","........qolnakgccccql.................","........bolnjcmmddnjnt................","........ЯЯЯЯjdlmmnnnbi................","....ЖЖЖ.ЯЯЯЩqhmmmdnnqq................","...ЖЮЮЖ.ЩЩЩlqfosllddec................","...ЖЮЯЖ.dolmffllllltd.................","...ЖЮЮЖ.uomcbdllfjqq..................","...ЖЮЯЖ.qkqcpoiccqjq..................","...ЖЮЮЖ.tpjmlmmbqqqq..................","...ЖЖЖЖ..qoolloimcbm....i.............","....ЖЖ....aoooosscdi....s.............","...........hcgqccdhq..................","...........jbccglidc..................","..........cfdqssloct..................","..........joiqqllmjqc.................","..........pdiijelmjdi.................",".........psdildqilaioc................"],"gun":["......................................","......................................","......................................","......................................","......................................","......................................","......................................","......................................","......................................","......................................","......................................","......................................","......................................","......................................","......................................","......................................","......................................",".....................q................","................qjqqjqqpjjjqq.........","...............ccqjqqqpeeexxj.........","................qqqqjqqqjjqqqj........",".................c..qjcjqqqq..........",".................c..cccctt............","................cb..q.................","......................................","......................................","......................................","......................................","......................................"],"legs":[{"top":27,"rows":["............ЈЋЀ.ilaoo.................","...........ІІЋЋЈoklipq................","...........АЅЋЋЈqllim.................","...........ЄЅЋЋЈgflliq................","...........ЇЅЋЋЈeflliq................","...........ДЃЋЋЁaflll.................","...........ЀВЋЋЅqsill.................","...........АВЋЃІpsllqu................","...........ААЂАЂ.qqcfg................","...........ААЃЌЉ.qqpih................","..........ЉЎЎЂЋ..osdcp................","..........ЏЎЈЈЂ.josii.................",".........ЏЁЈЋЋ..pbill.................",".........ГЁЋЋЂ..tblll.................","..........ЅЋЌА...almi.................","..........ЅЋЌА....oli.................","..........ІЋЌ.....glm.................",".........ЁЃЌЈ.....fdm.................",".........ААЃЂ.....bdbq................","........А.АЕЂ.....qqfm................",".........АЁЎЈ......qodiq..............","...........ЁЈВ.....qhfod..............","............ЎЌА......................."]},{"top":27,"rows":["............ЈЋЀЎilao..................","............ЎЊЋЈoklipc................","............АЋЋЈqlliq.................","............ІЅЋЋfllio.................","............ЄЎЋЋsllii.................",".............ЀЅЋafllb.................",".............АВЈqsill.................",".............ЏВЋpslqg.................","..............ААpqcfj.................",".............ЉЎААqqdh.................",".............ЏЎЈЃoocc.................","............ЏЎЈЋjoiif.................","............ЉЎЋЌpolmo.................","............ЅЋЌЋtolmc.................","...........ІЅЋЈЏjslip.................","...........ЅЋЌЈ..flmq.................","..........ЁЁЃЈ...glm..................","..........АЎЃЈ...fdm..................",".........ААЎЅ....bdbq.................","..........АЎЅЈ...qqfm.................","............ЅЈА...qodiq...............","..............А...qhfod...............","......................................"]},{"top":27,"rows":["................Ў.....................","..............ЈЈЏЏaoo.................","............ЈЋЁЋoklipq................","............ЎАЋЋqllim.................",".............ІЅЋgflliq................",".............ЁЎЎeflliq................","..............ЀЅЃaflll................","...............ЏЎqsill................","................ЏВsllqu...............","................ЏЎqqcfg...............","...............ЁЎЋЈqpmj...............","..............ЉВЃjoicgh...............","..............ВЎЋpolif................",".............ІЅЋЌbllm.................",".............ЁЃЌЈalll.................","............ЁЃЌЈ.olip.................","............АЕЂ..fliq.................","............АЅЃЃgfli..................","............АЇЃЈbdri..................","...............Ўboqc..................",".................qoicq................","...............q.qbdimq...............","......................................"]},{"top":27,"rows":["...............ЎА.....................","..............ЈЈЁАaoo.................",".............ЋЁЋoklipq................",".............ВАЋqllim.................","..............ЅЅgflliq................","..............ІЇeflliq................","................ЅflldЌЇ...............","................qbsldfЅ...............",".................pslqcЈ...............",".................qqcfoЏ...............","................ЉЁqqdm................","................josddl................","................policc................","...............Іbdlmb.................","..............ЁЁalll..................","..............ЁЎolmq..................","...............Аflmq..................",".............А.АfliЌА.................","...............bdri...................","..............bqacq...................","...............qodis..................","..............qqbodmq.................","......................................"]},{"top":26,"rows":["................Ђ.....................","...............ЎА.....................","..............ЈЈЁААo..................",".............АЉЋoklipc................",".............ЎАЋqlliqp................","..............ЂЅflliiД................","...............ЎslliiЅЇ...............","................afllbАЃЏ..............","................qsillЂЁЇ..............","................pslldЈЂЏ..............","................pqqqcЈЅ...............",".................qqfjЌ................","...............josobhЈ................","...............policcА................","...............bolmЌЈ.................","...............allmЈЈ.................","...............olmpЂ..................","...............flmqЃЈЌА...............","..............gfliЅЁЃЈЃ...............","..............bdiiА...................",".............bqac.....................","..............qodis...................",".............qqbodmq..................","......................................"]},{"top":26,"rows":["................Ў.....................","..............ЈЈila...................","............ЈЋЁЋqllio.................",".............АЏЋclliq.................",".............АЅeflliq.................","..............Вoflliq.................","...............qsllmЂІ................","...............asllfЃЌ................","...............slldАЏЈЇ...............","...............qbcquЃЂЏ...............","..............jqqdmВЈЈ................","..............osdglЈЋЋ................",".............poiiicЋЋЋ................",".............bolmlЀЋЌЈ................",".............tslmcЅЋЋЈ................",".............jomi.ІЅЌЈ................",".............sfli.ІЅЌЈ................",".............glmi.ЅЁЃЂЃ...............",".............bdm..ЁАЕЃЈЈЌ.............","............bqacq...АЁЃ...............",".............qodisА...................","............qqbodmq...................","......................................","......................................"]},{"top":27,"rows":[".............ЋЀЈola...................","............ЈЊЋqqllio.................","............ІЄЋgclliq.................","............АЅБeflll..................",".............ЁЎfflii..................",".............Ѐpblldm..................","..............Аslllb..................","..............psllgЉ..................","..............qqfqcЌ..................","..............cqpmjЂ..................",".............goicbЈЈ..................",".............polifЋЌЃ.................","............tblllЎЋЌЈ.................","............jslmlЁЋЌЈ.................",".............flipЉЅЋЌ.................","............gfmi..ВЋЌЈ................","............bfli..ІЅЋЈ................","............bdi....ЁЃАЌЂВА............","...........bqacq...ЁАЎЎЈЈ.............","............qodis....АЁ...............","...........qqbodmq....................","......................................","......................................"]},{"top":26,"rows":["................i.....................",".............ЋЀЈoqa...................","............ЈЊЋЈqbioo.................","............ІАЋgslliq.................","............АЅЋslldl..................","............ЁЎЎfllii..................",".............Ѐpslldq..................",".............Аpslll...................","..............gslfgІ..................","..............qqcquЇ..................",".............cqqdmЂЂ..................","............josichЈЁ..................","............polliЋЋЋ..................","............bolmЎЈЋЋ..................","............almlГЎЋЈЏ.................","............flmiЉВЎЋЈ.................","............flmq.ВЅЋЈ.................","...........gfli...ІЋЌ.................","...........bdmi...ЁЃЃЂ................","...........qqfm...ААЕЋЃ...............","............qodiq..АЁЅЈЌА.............","............qhfod...ЇЁЅЃЃ.............","......................................","......................................"]},{"top":26,"rows":["................i.....................",".............ЋЀЎsqa...................","............ЈЊЋЈqbio..................","............АЏЋffliiq.................","............ІЅБflldm..................",".............ВЎolliq..................",".............Ѐpdlld...................",".............Аpdlrl...................","..............qfldЉ...................",".............cqqfcЇ...................","............joodijЁЏ..................","............poiophЂ...................","...........pbiliЎЋЈЎ..................","...........tolllЎЋЌЂ..................","...........fslicЎЋЌЈ..................","...........slli.ЀЋЌЈ..................","...........glm...ЅЋЌ..................","..........bdmi...ІЋЌ..................","..........qbdi...ІЃБЂ.................","..........qqfc...ЁАЀЂ.................","..........qosd....АЎЃЈВ...............","...........hdiq..ААЁЎЃЌА..............",".............dq.......................","......................................"]},{"top":27,"rows":["............ЈЋЀЎila...................","............ЎЊЋЈqllio.................","............АЋЋЈclliq.................","............ІЅЋeflli..................",".............ВЋoflii..................",".............ЀЅbsldm..................",".............АЃasllf..................",".............ЏЅslfd...................","..............Аqqcq...................",".............jjqqdm...................",".............boicdh...................","............poillcc...................","............jolmlЋЌ...................","............flmlЋЋЈ...................","...........gflipВЌЈА..................","...........flmi.ЅЋЌ...................","..........bbdi..ІЋЌЈ..................","..........qodi..ІЅБЈ..................",".........qqof...ЁАЀЂ..................","..........qofi...АЎЃЈВ................","............fiq.ААЁЎЃЌА...............","..............q.......................","......................................"]},{"top":28,"rows":[".............ЋЀЈЎЂaooc................","............ЈЊЋЈokliq.................","............ІАЋЋqllimq................","............АЅЋЋЖfllii................",".............ЎЎЋЋslldb................",".............ЀЅЋЋaflll................",".............АЁВЋqsild................","..............ЏВВЎfsqqc...............","...............АААgcqqm...............","................tposcpl...............","...............jbolicdj...............","...............fslliib................","..............gslmmm..................",".............fflmipА..................","............bodmiЋЈА..................","............qvciЅЋЌ...................","............qfddІЋЌ...................","............qhdiqЃЌ...................","...............odqАЂ..................",".................АЎЈЂА................","...............А.АЁЃЈЌА...............","......................................"]},{"top":27,"rows":["....................o.................",".............ЋЀЈЎЂaipq................","............ЈЊЋЈЁlbliq................","............ІАЋЋЃqlldiq...............","............АЅЋЋЈqfllib...............","............ЁЎЎЋЋbsolll...............",".............ЀЅЋЋЋhfdldg..............",".............АЁВЋЃІbslqqg.............","..............ЏВВЂАpjoqqm.............","...............АААЅposopf.............","...............ААЂboiicbm.............","...............ЎВЈsfllic..............","..............ЏЎЎfllmm................","..............ЏЁfllnq.................","..............Гbdliq..................","..............boqci...................","...............qoicq..................",".............q.qbdimq.................","...............ЁЃЌ....................","..............ЁАЀЂ....................","...............АЎЃЈВ..................","..............ААЁЎЃЌА.................","......................................"]},{"top":27,"rows":["....................o.................",".............ЋЀЎЎЂiipp................","............ЈЊЋЈilblwoq...............","............АЏЋЋЃqpllii...............","............АЅЋЋЈqfrlldb..............","............ЁВЋЋЋЌbfllllu.............",".............ЀЅЋЋЋ.udslqcg............",".............АЁВЋЃІ.pfsqqh............","..............ЏВЋАЂ.qjoopfp...........","..............ЏААЂЌ.posicd............","...............ААЃЈЇbollcp............","..............ЉЎЈЎЂjsllob.............","..............ЏЎЋЈЅslmm...............","..............ЁЎЋЌglliq...............","..............ЀЋЌbddmi................","..............ЅЎЌbocq.................","..............ІЋЋqodimq...............","..............ІЋЌ.fbdid...............","..............ЁЃЌ.q...................",".............ЁАЀЂ.....................","..............АЎЃЈВ...................",".............ААЁЎЃЌА..................","......................................"]},{"top":26,"rows":["....................o.................","............ЈЋЀЎ..iipp................","............ІЊЋЈЎlblwq................","............АЋЋЈЁqllliq...............","...........ЁЎЋЋЈЎqflldb...............","............ВЋЋЈЈboolllf..............","............ЀЅЋЋЁ.afdllcu.............","............ЁВЋЋЅ..qodqco.............","............ЏВЋЅІ...psqqdh............","............ЏАЂАЉ....oscim............","............ААЏЈЇ...posicp............","............ЎВЃЂЏ...bilif.............","...........ЉЎВЈЈ...tollm..............","...........ЏЁЈЋЋ....flmi..............","...........ГЁЋЋЋ....sliq..............","............ЀЋЌЈ...gfmi...............","............ЅЋЋЈ...bdmi...............","............ІЅЌЈ...bdcd...............","............ІЅЌЈ..bqvdiim.............","............ЅЁЃЂ....qbd...............",".............АЕЋЃ.....................",".............АЁЅЈЌА...................","..............ЇЁЅЃЃ...................","......................................"]},{"top":27,"rows":["............ЈЋЀ..laooc................","............АЊЋЈiklib.................","...........АЅЋЋЖqsllmp................","...........ЁЅЋЋЃЎfllii................","............ЅЋЋЈЈslldb................","...........ДЅЋЋЃЁaflll................","............ЀВЋЋЅqdildc...............","...........АВЋЋЃІ.pslqc...............","............ААЂАЉ.pqfdm...............","............ААЃЈЉ..qqbl...............","...........ЂЎЎЂЁ..coioc...............","...........ЉЎЈЈЂ..jolib...............","...........ЏЎЋЌЎ..pbilm...............","...........ГЎЋЌЂ..tblmi...............","...........ЉВЋЈЏ...almi...............","............ЅЋЌА...flmi...............","...........ІЅЌЈ....gfli...............","...........ІЅЌЈ....gfri...............","...........ЅЁЃЂ....fbaliqmq...........","............АЕЋЃ....qqodi.............","............АЁЅЈЌА...qhb..............",".............ЇЁЅЃЃ..q.................","......................................"]},{"top":27,"rows":["............ЈЋЀ.ilaoo.................","............ІЊЋЈoklipq................","...........АЅЋЋЈqllim.................","...........ЁЎЋЋЃgflliq................","...........ЇЎЋЋЈeflliq................","...........ДЅЋЋЃЁflldb................","...........ЏВЈЋЋqbsldf................","...........АВЋЋЃ.pslqc................","...........ААЂАЂ.pqcfo................","...........АААЃЇ..qqdh................","...........ЎВЃІЇ.coocc................","..........ЏЎВЈЈЂ.goiif................","..........ЏЁЈЋЋ..polmo................","..........ЁЎЋЌЂ..pblll................","..........ЀВЋЈЏ..talmi................","...........ЅЋЌА...flli................","...........ЅЋЌ....gfmi................","..........ІЅЌЈ.....fdm................","..........ЅЁЃЂ.....bdbq...............","...........АЕЋЃ....qqfm...............","...........АЁЅЈЌА...qodiq.............","............ЇЁЅЃЃ...qhfod.............","......................................"]},{"top":27,"rows":["............Ј.........................","............ЎАЀЎilaioc................","...........ААЋЋЈqqliq.................","...........ІЅЋЋЖqsllip................","...........ВЅЋЋЈbflliq................","...........ЀЈЋЋЈАolldb................","...........АЃЋЋЋufdllf................","...........ЏВЋЃЋ.asldg................","...........АВЋАЂ.qslqc................","...........ААЂЃІ..qqdm................","..........ЂЎАЂЈ...qqbl................","..........ЉЎЈЎЂ..joioc................","..........ЏЎЋЈЅ..polib................",".........ГЁЋЋЌ...bolmd................","..........ЀЋЌЈ...tslmq................","..........ЅЋЌЈ....fliq................","..........ІЋЌ.....flm.................","..........ЅЋЌ.....glm.................",".........ЅЅЃЌ.....bdm.................",".........ЁАЀЂ.....boqc................","..........АЎЃЈВ....qoicq..............",".........ААЁЎЃЌА.q.qbdimq.............","......................................"]},{"top":36,"rows":["..................cq.qq..ug...........","..................ipqiilfcqhc.........","................Ў.iidllljcqqc.........","............ЈЋЀЈЏАalllllposcim........","............ЎАЋЈЖАlqlfftoliob.........","............ААЋЋЈЈoqfsjbdlmi..........","............ІЅЃЋЈЈЁ....olmc...........",".............ЄЎЋЋЃЅ...glmi............",".............ДЅЏЋЋІ..gfliq............","........АЅІІЅЀЁЎЉЂАЉbbdm..............","......ЁАЀЂЋЅЎЋЋЋЎААЉboqc..............",".......АЎЃЈЌЋЌЋЋЈЎАЋ.qoicq............","......ААЁЎЃЌАЈЋЈЋЂЃq.qbdimq...........","...............ЁЂЇЌ..................."]},{"top":29,"rows":["....................d.................","..............ЀЎЎ.aipp................","............ЈЋЋЈЏАlliq................","............ААЋЈЌqllliq...............","............АЅЋЋЈqfllimb..............","............ЁЅЋЋЈЈofllll..............",".............ЎЅЋЋЋehsllqc.............",".............ДВЈЋЃІqosqqmj............","..............ЀВЋАЂ.pbbqcd............","..............ІВААЎ..joobi............",".............ЏЉВАЏЌ.poiioc............","............ГЁЎВЈЁЌ.tolli.............","............ЉЎЋЋЈЂ..solmd.............","............ЅЋЋЌЋ...flmi..............","...........ВЋЋЈЋ....flmq..............","..........ІЅЋЌА....bfli...............",".........АЁЃЌЈ.....bdm................","........ЁАЀЂА.....bqac................",".........АЎЃЈВ.....qodis..............","........ААЁЎЃЌА...qqbodmq.............","......................................"]},{"top":31,"rows":["....................c.................","...................oop................","..............ЀЈЎАiiioq...............","............ЈЋЁЈЁqjllwib..............","............ІЄЋЋЃoqlllllfu............","............АЅБЋЈЈqfflllqcg...........",".............ВЅЋЋЃЁbofsloqmh..........","..............ЅЈЋЋЋ..qosoqpd..........","..............АВЋЋАД..posfbh..........","...............ЅВААЎ.tbillcp..........",".............ГЏЎЎААЇ.jolllb...........","............ЉЁЎЈЈЈЁЃЂfolic............","............ЅВЋЋЋЂІЌ.flmq.............","..........ІЅЋЋЌЌЋЂ..glmi..............",".........ЁЃЋЌЌЈА...bbdm...............","........ЁЎАЌЈА.....boqc...............",".........АЎЈЂА......qoicq.............",".......А.АЁЃЈЌА...q.qbdimq............","......................................"]},{"top":34,"rows":["...................opp................","................Ў.iibiqb..............",".............ЋЀЈЏАalldilfcg...........","............ЈЊЁЋЖljlllllrqqhp.........","............ІАЋЋЃoepfliilcqqb.........",".............ЅЅЋЋЈЁqoosposodm.........",".............ЄЅЋЋЃЅ...tbolicl.........","..............ЀВЋЋЋ...jollic..........","..............АЏЈЋАЂ..fllmd...........",".............ЉЁЎЎВАЌ.gflmi............","..........ЁІЅВЎЈЎЅАЂЇflmi.............","........АЁЅЅЋЋЋЋЋЂЃЃbdmi..............",".......ЁЎАЌЌЌЍЈЋЋЂЁЌqacq..............","........АЎЈЈААЏ.....qodis.............","......А.АЁЃЈЌА.....qqbodmq............","......................................"]}],"run":[{"top":28,"rows":["....................q.................","...................oqq................","............ЈЋЀЎЎ.iiiiq...............","............ЎЊЋЈЏlblliil..............","............АЋЋЈЌiqllllllc............","............ІЅЋЋЈАqfoilldqmh..........","............ЄЅЋЋЈА.ehfssqqql..........","............ЀЅЋЋЃЁ...upjoscij.........","............АЁВЋЃЅ....pfoiop..........",".............ЏВЋАЂ....tolli...........",".............ЏВААЎ....jolmo...........","............ЏІВАЃЇ....flmi............","...........ГЁЎВЎЁЌ....flmq............","...........ГЎЋЋЋЂ....gfmi.............","...........ЅЋЋЌЁ.....bdmiqd...........","..........ВЋЋЈЋ......oqdid............",".........ІЋЋЌЈ......bqbod.............","........АЁЃЌЈ..........h..............","......А.АЕЁА.........q................","........ЅЁЂ...........................","........ЇВЈ...........................",".........ЅЈ..........................."]},{"top":28,"rows":["....................c.................","...................oq.................","..............ЀЈЎАiimq................","............ЎЋЁЈЈАjllii...............","............ІАЋЋЃeqllldl..............",".............АЅЋЋЈcfllldgu............",".............ЁЎЋЋЋЋsosilqoh...........","..............ЇЅЋЋЃІabsqqqmp..........","..............АЁВЋЅЂ.pbcqdih..........","..............ЏЏЎЎААЇ.josicp..........",".............ЀЁЎЎВЎЏЏ.polif...........","...........ІЅЎЋЋЋЈЂЃЂ.bolmo...........",".........ЁЅЅЋЋЌЌЌЈЂЇ..alml............",".........АЃЌЌЌЈЈЃ.....flmi............","........АЁЅЈЈ.........glmq............","........ЇЎЃА..........fli.qq..........",".........ЁЈЂ.........fbciim...........","..........ЎЌ.........qqfdd............","...........А.........bqbb.............","......................................","......................................","......................................"]},{"top":30,"rows":["................Ў..oq.................","..............ЈЈЏЏiibo................","............ЈЋЁЋЖЎbldiq...............",".............АЏЋЋeqllldb..............",".............АЅБЋЋcfllldg.............","..............ЁЅЋЋgsfillqc............","...............ЀВЏЉЅadsqqdh...........",".............ІВЉЁЎЎЎАabbqpmj..........","..........АЁЅЅЋЋЋЋЋЅАЂgoicd...........","..........ААЃЋЋЌЋЋЈЂЃЃpoiic...........",".........АЁЅЌЈЈЈАЌЁЂЋtblll............",".........ЇЁЈЂ........jslml............","...........ЃЈ.........olip............","............ЃА.......gfmi.............",".....................flm..............",".....................fdm..............","....................bqac..............",".....................qodis............","....................qqbodmq...........","......................................"]},{"top":30,"rows":["................Ђ.....................","...............ЎЎЏ.oq.................","..............ЈЈЈЎАibo................",".............АЉЋЋЃbldiq...............",".............ЎАЋЋeqllldb..............","..............АЅЅЋcfllldg.............","...............ВЅЀgsfillqc............","...........ЁАЅІЅЎЋЋЋadslqdh...........","...........АЕЃЋЋЌЌЋЈЈaboqdfc..........","...........АЅЌЌЈЈЈЈЌЁЂooicd...........","...........АЁЃЃ......bollcb...........","............ЁЅЈА....jsllmb............","...............А.....olml.............","....................glli..............","...................gfliq..............","...................bdmi...............","..................bqac................","...................qodis..............","..................qqbodmq.............","......................................"]},{"top":30,"rows":["...............ЎЏЏ....................","..............ЈЈЌЈАЁo.................","..............ЈЈЋЃЈippЉА..............","..............АЋЋlblwiqАЂ.............",".............ЋВЏЅqplliiАЂ.............","...............АЎqfrlldbЌ.............","...............ЁІЋbfllllЌ.............",".............АЁЅЋЋЋadslqcg............",".............ЁЕАЋЈААpfsqql............",".............АЎЃЈ....goopfp...........",".............АЁЅЈВ..booicdj...........","...............ЁЅЃАjoilicp............","...................fsllob.............","..................gslmi...............","..................flmi................",".................bdmi.................","................boqc..................",".................qoicq................","...............q.qbdimq...............","......................................"]},{"top":29,"rows":["...............А......................","..............ЃЎЏААЁЅЂІЇЏ.............","..............ЈЈЃЈЋЋЋАААЂ.............","..............ЈЋЋЋЋipqВАЃ.............","..............АЁЋlblipЈЂЋЌ............","..............ЋЄВqlldiqЂЁ.............","................ІqfllibЁ..............",".................boolll...............","................ЁЅhfdldc..............","...............АЁЃЌbslqqg.............","...............ААЅЌpjoqqm.............","................АЎВposodfp............","..............А.АЇboolicm.............","..................sfllic..............",".................sllmm................","................gllmq.................","...............bdlii..................","..............boqci...................","...............qoicq..................",".............q.qbdimq.................","......................................"]},{"top":29,"rows":["...............А......................","..............ЃЎАААЋЅЂАЇЂ.............","..............ЈЈЃЈЃЋЋЂААЂ.............","..............ЈЋЋЋЋiocЅЂЈЌ............","..............АЁikliqpЈЎЁ.............","..............ЋАЂqlldoЋЈЂ.............","................qflliiЌЎ..............","................boollmb...............",".................aflllf...............",".................qbsldg...............",".................ЁЁfsqqg..............",".................Ёpjsqmh..............","................tbooicdp..............","................joilicdj..............","...............sollmic................","..............gflmil..................",".............bdlmiq...................","............boqii.....................",".............qoicq....................","...........q.qbdimq...................","......................................"]},{"top":29,"rows":["...............А......................","..............ЃЎЏААЁЅДІЇ..............","..............ЈЈЃЈЈЋЃААЌЂ.............","..............ЈЋЋЋЋЋЋЂАЂЅЌ............","..............АЋoklipЎВЃЃЇ............",".............ЋВАqllimЎЈЈЂ.............","................gflliqЋЈЁ.............","................eflliЋЋЌ..............","................aflldbЌЈ..............","................qbsldЋЌА..............",".................pslqcЈ...............","................pgcqqoЈ...............","...............tbosqchЃВЌА............","..............aboliddmЅЃЃ.............",".............gfllmicbhЇ...............","............gflmmloc..................","..........qbdlmii.....................","..........boqmi.......................","...........qoicq......................",".........q.qbdimq.....................","......................................"]},{"top":28,"rows":["...............ЂА.....................","...............ЈАЏ....................","..............ЈЈoqЈЁ..................",".............АЁqqbioЅЂІ...............",".............ЈЄgslliqЂЎЇ..............","..............АslldoЋААЃЌ.............","..............aflliiВААЁЋ.............","..............pdllmqІЎЈЎЂ.............","..............pslll.ЏЎЋЈЁ.............","..............qsldgЏЁЋЋЌ..............",".............jqqcquГЁЋЌЈ..............","............posqdm..ЅЎЌЈ..............","...........pooiodh..ВЅЌЈ..............","..........jooliic...ІЅЋЈ..............","..........jolll.....ЁЃБЈЂАЃ...........","..........glmi......ЁЎАЃЈЃ............",".........glmiq......ЁАЁЎЃ.............","........qbdii..........Ї..............","......q.qvbq.........А................","........fbc...........................","........hsi...........................",".........fi..........................."]},{"top":28,"rows":["................Ђ.....................","...............ЎА.....................","..............ЈЈЁААoo.................",".............АЉЋoklipq................",".............ЎАЋqllim.................","..............ЂЅgflliq................","...............ЎslliiЅЉ...............","................aflllЂЌЇ..............","................qsillАЁЂ..............","................psllqЈЎЂ..............","..............jbooqqfЋЈЁ..............","............gfsolssqiЋЌЃ..............",".........bbffollllidfЋЌЈ..............",".........qdlmlimmichmЎЌЈ..............","........qbfmiiqq....ВЅЋЈ..............","........hodq.........ІЋЌ..АА..........",".........bic.........ЁЃЂАЈЌ...........","..........om.........ЁЎЅЃЃ............","...........q.........ЁАЁЁ.............","......................................","......................................","......................................"]},{"top":29,"rows":["................Ђ.....................","...............ЎА.....................","..............ЈЈЁАaoo.................",".............АЉЋoklipq................",".............ЎАЋqllim.................","..............ЂЅgflliq................","...............ЎeflliqЉ...............","................ЀaflllЌЉ..............","................jqpillЁЋ..............","..........qbfgsjbbfjlquЂ..............","..........qqdfllliooqqgЁ..............",".........qbfmmlmllifqqhЃ..............",".........hbiciiiimicdfЈА..............","...........di.....fchmЈА..............","............dq......ЅЋЌ...............","....................ІЅЋЈ..............","....................ЁЃБЈ..............","....................ЁАЀЂ..............",".....................АЎЃЈВ............","....................ААЁЎЃЌА...........","......................................"]},{"top":30,"rows":["................Ђ.....................","...............ЎЎА....................","..............ЈЈЈЎАioc................",".............АЁЋiklibp................",".............ЈАЋЋelldo................","..............АЅЃflliiЌ...............","...............ЁЇoflldbЋ..............","...........bqbb..ДtlllfЈЇ.............","...........qvbfgfjbpplcu..............","...........qfmllllloooqg..............","...........qbddmimlliqqh..............","............bfiqqiliocpc..............","...............q...bcdd...............","...................ІЋhj...............","...................ЅЋЌ................","..................ЅЃБЈ................","..................ЁАЀЂ................","...................АЎЃЈВ..............","..................ААЁЎЃЌА.............","......................................"]},{"top":30,"rows":["................Ђ.....................","...............ЎАЏ..o.................","..............ЈЈЁЎiipp................",".............АЉЋilbldi................",".............ЎАЋЋqllliq...............","..............АЅЃqfllllb..............","...............ЁЎЅsflldlu.............","..............qbДgЎjbppfc.............",".............bvqffllfoooqq............",".............qodlmmmllioqq............",".............qbfisiimilcdc............","...............bfdqЋЋocbm.............","..................ЅЋЈА................",".................ІЅЋЈ.................",".................ЅЋЌЈ.................","................ЅЁЃЈ..................","................ЁЎАЂ..................",".................АЎЈЂА................","...............А.АЁЃЈЌА...............","......................................"]},{"top":30,"rows":["....................c.................","...............ЎА..ooq................","..............ЈЈЁЎiiiiq...............",".............ЋЁЋЃЈblliib..............",".............ЄАЋЋiqlllldgu............","..............ЅЅЋЋqffllpjqq...........","..............ІВЅЈЋbhabooqqh..........","................ДЃgffslliocg..........","................qbfllmllicbd..........","...............qqfmmmiimbch...........","................qodiqqЏ...............","..............q.qВfodq................","................ЅЅЋЌЋ.................","................ІЋЌЈ..................","...............ІЃЌЈ...................","..............ЁЁЃЌЈ...................","..............ЁЎАЂ....................","...............АЎЈЂА..................",".............А.АЁЃЈЌА.................","......................................"]},{"top":30,"rows":["...................oq.................","................Ў.iiqoq...............","..............ЈЈЏЏiiliilfg............","............ЈЋЁЋЖЎbllllddcoj..........",".............АЏЋЋiqprllljoqqc.........",".............АЅЋЋЋggootbosdpc.........","..............ВЅЋЋЋЃeaaollcdm.........","...............ЀЃЈЋАgfllmicb..........","................ЏВВАfllmld............","................АЉqbdmii..............","................ЁbofiiЉm..............","...............ЉЎЋЋffddd..............","...............ЅВЋЌbb.................","..............ВЅЋЌА...................",".............ІЅЋЌА....................","............АЁЃЌЈ.....................","............ЁЎАЂ......................",".............АЎЈЂА....................","...........А.АЁЃЈЌА...................","......................................"]},{"top":30,"rows":["...................opp................","................Ў.iibiqb..............","..............ЀЈЎАiildilfcj...........","............ЈЋЁЈЈАqllllllqqmp.........","............ІАЋЋЃЈqsfliljoqqc.........",".............АЅЋЋЈЁqsofposidm.........",".............ЁЅЎЋЋЋ...uoilicl.........","..............ЇЅЋЋЃІ..jolmif..........","..............АЁВЋААІ.flml............","...............ЏЉЎААЉflmi.............","...............ЏЎВАЏfdliq.............","..............ЁЎЈЈЂЁbcdsmq............",".............ЉВЋЋЈЈbqofdd.............",".............ЅЋЋЌЃЁ..bh...............","...........ЅЅЋЋЈЈ..q..................","..........ЁЁЃЌЈА......................","..........ЁЎАЂ........................","...........АЎЈЂА......................",".........А.АЁЃЈЌА.....................","......................................"]}],"runBob":[-3,-3,-4,-5,-5,-5,-5,-5,-3,-3,-4,-5,-5,-5,-5,-5]},
    cw_p1_scout: {"height":50,"walk":16,"bob":[0,0,-1,-1,-1,0,0,0,0,0,-1,-1,-1,0,0,0],"kneelDrop":11,"cx":16,"muzzle":[13,-29],"pal":{"a":"#67696a","b":"#89898a","c":"#2c2d2d","d":"#afb0b6","e":"#636260","f":"#909197","g":"#7d7e81","h":"#73747c","i":"#c0c1c4","j":"#47484e","k":"#585960","l":"#d1d1d3","m":"#dfdfe2","n":"#eaeaeb","o":"#a5a7ac","p":"#3f3f45","q":"#1c1c20","r":"#c8c8cd","s":"#9a9ca0","t":"#37373b","u":"#4d5159","v":"#242527","w":"#b6b9bf","x":"#555349","y":"#706c61","Ѐ":"#464748","Ё":"#5d5d5e","Ђ":"#1e1f1f","Ѓ":"#77787c","Є":"#434341","Ѕ":"#626367","І":"#555658","Ї":"#4e4f54","Ј":"#838385","Љ":"#303135","Њ":"#3c3d41","Ћ":"#8e8e8f","Ќ":"#98989a","Ѝ":"#9f9fa0","Ў":"#707275","Џ":"#2b2b2f","А":"#131316","Б":"#88888b","В":"#696a6d","Г":"#252528","Д":"#34373d","Е":"#18191b","Ж":"#2e3138","З":"#3a3832","И":"#4c4942","Ю":"#7fe0ff","Я":"#4f9a58","Щ":"#2e6236"},"upper":[".........Ж..ad........................",".........Ж...ehca.....................",".........Ж...jkmdl....................",".........Ж...gmmmil...................",".........Ж..hddmmima..................","............cpgdmimi..................","............cfcggjgs..................","............kfscqqqj..................","............sohcmqbh..................","...........qgmmfftcl..................","..........qjhflfmmni..................",".........jboabcomiam..................","........qolnakgccccql.................","........bolnjcmmddnjnt................","........ЯЯЯЯЯЯlmmnnnbi................","........ЯЩЯЯЩЯmmmdnnqq................","........jЯЩЩЯfosllddec................","........doЩЯffllllltd.................","........uoЩcbdllfjqq..................","........qkqcpoiccqjq..................","........tpjmlmmbqqqq..................",".........qoolloimcbm....i.............","..........aoooosscdi....s.............","...........hcgqccdhq..................","...........jbccglidc..................","..........cfdqssloct..................","..........joiqqllmjqc.................","..........pdiijelmjdi.................",".........psdildqilaioc................"],"gun":["......................................","......................................","......................................","......................................","......................................","......................................","......................................","......................................","......................................","......................................","......................................","......................................","......................................","......................................","......................................","......................................","......................................",".....................q................","................qjqqjqqpjjjqq.........","...............ccqjqqqpeeexxj.........","................qqqqjqqqjjqqqj........",".................c..qjcjqqqq..........",".................c..cccctt............","................cb..q.................","......................................","......................................","......................................","......................................","......................................"],"legs":[{"top":27,"rows":["............ЈЋЀ.ilaoo.................","...........ІІЋЋЈoklipq................","...........АЅЋЋЈqllim.................","...........ЄЅЋЋЈgflliq................","...........ЇЅЋЋЈeflliq................","...........ДЃЋЋЁaflll.................","...........ЀВЋЋЅqsill.................","...........АВЋЃІpsllqu................","...........ААЂАЂ.qqcfg................","...........ААЃЌЉ.qqpih................","..........ЉЎЎЂЋ..osdcp................","..........ЏЎЈЈЂ.josii.................",".........ЏЁЈЋЋ..pbill.................",".........ГЁЋЋЂ..tblll.................","..........ЅЋЌА...almi.................","..........ЅЋЌА....oli.................","..........ІЋЌ.....glm.................",".........ЁЃЌЈ.....fdm.................",".........ААЃЂ.....bdbq................","........А.АЕЂ.....qqfm................",".........АЁЎЈ......qodiq..............","...........ЁЈВ.....qhfod..............","............ЎЌА......................."]},{"top":27,"rows":["............ЈЋЀЎilao..................","............ЎЊЋЈoklipc................","............АЋЋЈqlliq.................","............ІЅЋЋfllio.................","............ЄЎЋЋsllii.................",".............ЀЅЋafllb.................",".............АВЈqsill.................",".............ЏВЋpslqg.................","..............ААpqcfj.................",".............ЉЎААqqdh.................",".............ЏЎЈЃoocc.................","............ЏЎЈЋjoiif.................","............ЉЎЋЌpolmo.................","............ЅЋЌЋtolmc.................","...........ІЅЋЈЏjslip.................","...........ЅЋЌЈ..flmq.................","..........ЁЁЃЈ...glm..................","..........АЎЃЈ...fdm..................",".........ААЎЅ....bdbq.................","..........АЎЅЈ...qqfm.................","............ЅЈА...qodiq...............","..............А...qhfod...............","......................................"]},{"top":27,"rows":["................Ў.....................","..............ЈЈЏЏaoo.................","............ЈЋЁЋoklipq................","............ЎАЋЋqllim.................",".............ІЅЋgflliq................",".............ЁЎЎeflliq................","..............ЀЅЃaflll................","...............ЏЎqsill................","................ЏВsllqu...............","................ЏЎqqcfg...............","...............ЁЎЋЈqpmj...............","..............ЉВЃjoicgh...............","..............ВЎЋpolif................",".............ІЅЋЌbllm.................",".............ЁЃЌЈalll.................","............ЁЃЌЈ.olip.................","............АЕЂ..fliq.................","............АЅЃЃgfli..................","............АЇЃЈbdri..................","...............Ўboqc..................",".................qoicq................","...............q.qbdimq...............","......................................"]},{"top":27,"rows":["...............ЎА.....................","..............ЈЈЁАaoo.................",".............ЋЁЋoklipq................",".............ВАЋqllim.................","..............ЅЅgflliq................","..............ІЇeflliq................","................ЅflldЌЇ...............","................qbsldfЅ...............",".................pslqcЈ...............",".................qqcfoЏ...............","................ЉЁqqdm................","................josddl................","................policc................","...............Іbdlmb.................","..............ЁЁalll..................","..............ЁЎolmq..................","...............Аflmq..................",".............А.АfliЌА.................","...............bdri...................","..............bqacq...................","...............qodis..................","..............qqbodmq.................","......................................"]},{"top":26,"rows":["................Ђ.....................","...............ЎА.....................","..............ЈЈЁААo..................",".............АЉЋoklipc................",".............ЎАЋqlliqp................","..............ЂЅflliiД................","...............ЎslliiЅЇ...............","................afllbАЃЏ..............","................qsillЂЁЇ..............","................pslldЈЂЏ..............","................pqqqcЈЅ...............",".................qqfjЌ................","...............josobhЈ................","...............policcА................","...............bolmЌЈ.................","...............allmЈЈ.................","...............olmpЂ..................","...............flmqЃЈЌА...............","..............gfliЅЁЃЈЃ...............","..............bdiiА...................",".............bqac.....................","..............qodis...................",".............qqbodmq..................","......................................"]},{"top":26,"rows":["................Ў.....................","..............ЈЈila...................","............ЈЋЁЋqllio.................",".............АЏЋclliq.................",".............АЅeflliq.................","..............Вoflliq.................","...............qsllmЂІ................","...............asllfЃЌ................","...............slldАЏЈЇ...............","...............qbcquЃЂЏ...............","..............jqqdmВЈЈ................","..............osdglЈЋЋ................",".............poiiicЋЋЋ................",".............bolmlЀЋЌЈ................",".............tslmcЅЋЋЈ................",".............jomi.ІЅЌЈ................",".............sfli.ІЅЌЈ................",".............glmi.ЅЁЃЂЃ...............",".............bdm..ЁАЕЃЈЈЌ.............","............bqacq...АЁЃ...............",".............qodisА...................","............qqbodmq...................","......................................","......................................"]},{"top":27,"rows":[".............ЋЀЈola...................","............ЈЊЋqqllio.................","............ІЄЋgclliq.................","............АЅБeflll..................",".............ЁЎfflii..................",".............Ѐpblldm..................","..............Аslllb..................","..............psllgЉ..................","..............qqfqcЌ..................","..............cqpmjЂ..................",".............goicbЈЈ..................",".............polifЋЌЃ.................","............tblllЎЋЌЈ.................","............jslmlЁЋЌЈ.................",".............flipЉЅЋЌ.................","............gfmi..ВЋЌЈ................","............bfli..ІЅЋЈ................","............bdi....ЁЃАЌЂВА............","...........bqacq...ЁАЎЎЈЈ.............","............qodis....АЁ...............","...........qqbodmq....................","......................................","......................................"]},{"top":26,"rows":["................i.....................",".............ЋЀЈoqa...................","............ЈЊЋЈqbioo.................","............ІАЋgslliq.................","............АЅЋslldl..................","............ЁЎЎfllii..................",".............Ѐpslldq..................",".............Аpslll...................","..............gslfgІ..................","..............qqcquЇ..................",".............cqqdmЂЂ..................","............josichЈЁ..................","............polliЋЋЋ..................","............bolmЎЈЋЋ..................","............almlГЎЋЈЏ.................","............flmiЉВЎЋЈ.................","............flmq.ВЅЋЈ.................","...........gfli...ІЋЌ.................","...........bdmi...ЁЃЃЂ................","...........qqfm...ААЕЋЃ...............","............qodiq..АЁЅЈЌА.............","............qhfod...ЇЁЅЃЃ.............","......................................","......................................"]},{"top":26,"rows":["................i.....................",".............ЋЀЎsqa...................","............ЈЊЋЈqbio..................","............АЏЋffliiq.................","............ІЅБflldm..................",".............ВЎolliq..................",".............Ѐpdlld...................",".............Аpdlrl...................","..............qfldЉ...................",".............cqqfcЇ...................","............joodijЁЏ..................","............poiophЂ...................","...........pbiliЎЋЈЎ..................","...........tolllЎЋЌЂ..................","...........fslicЎЋЌЈ..................","...........slli.ЀЋЌЈ..................","...........glm...ЅЋЌ..................","..........bdmi...ІЋЌ..................","..........qbdi...ІЃБЂ.................","..........qqfc...ЁАЀЂ.................","..........qosd....АЎЃЈВ...............","...........hdiq..ААЁЎЃЌА..............",".............dq.......................","......................................"]},{"top":27,"rows":["............ЈЋЀЎila...................","............ЎЊЋЈqllio.................","............АЋЋЈclliq.................","............ІЅЋeflli..................",".............ВЋoflii..................",".............ЀЅbsldm..................",".............АЃasllf..................",".............ЏЅslfd...................","..............Аqqcq...................",".............jjqqdm...................",".............boicdh...................","............poillcc...................","............jolmlЋЌ...................","............flmlЋЋЈ...................","...........gflipВЌЈА..................","...........flmi.ЅЋЌ...................","..........bbdi..ІЋЌЈ..................","..........qodi..ІЅБЈ..................",".........qqof...ЁАЀЂ..................","..........qofi...АЎЃЈВ................","............fiq.ААЁЎЃЌА...............","..............q.......................","......................................"]},{"top":28,"rows":[".............ЋЀЈЎЂaooc................","............ЈЊЋЈokliq.................","............ІАЋЋqllimq................","............АЅЋЋЖfllii................",".............ЎЎЋЋslldb................",".............ЀЅЋЋaflll................",".............АЁВЋqsild................","..............ЏВВЎfsqqc...............","...............АААgcqqm...............","................tposcpl...............","...............jbolicdj...............","...............fslliib................","..............gslmmm..................",".............fflmipА..................","............bodmiЋЈА..................","............qvciЅЋЌ...................","............qfddІЋЌ...................","............qhdiqЃЌ...................","...............odqАЂ..................",".................АЎЈЂА................","...............А.АЁЃЈЌА...............","......................................"]},{"top":27,"rows":["....................o.................",".............ЋЀЈЎЂaipq................","............ЈЊЋЈЁlbliq................","............ІАЋЋЃqlldiq...............","............АЅЋЋЈqfllib...............","............ЁЎЎЋЋbsolll...............",".............ЀЅЋЋЋhfdldg..............",".............АЁВЋЃІbslqqg.............","..............ЏВВЂАpjoqqm.............","...............АААЅposopf.............","...............ААЂboiicbm.............","...............ЎВЈsfllic..............","..............ЏЎЎfllmm................","..............ЏЁfllnq.................","..............Гbdliq..................","..............boqci...................","...............qoicq..................",".............q.qbdimq.................","...............ЁЃЌ....................","..............ЁАЀЂ....................","...............АЎЃЈВ..................","..............ААЁЎЃЌА.................","......................................"]},{"top":27,"rows":["....................o.................",".............ЋЀЎЎЂiipp................","............ЈЊЋЈilblwoq...............","............АЏЋЋЃqpllii...............","............АЅЋЋЈqfrlldb..............","............ЁВЋЋЋЌbfllllu.............",".............ЀЅЋЋЋ.udslqcg............",".............АЁВЋЃІ.pfsqqh............","..............ЏВЋАЂ.qjoopfp...........","..............ЏААЂЌ.posicd............","...............ААЃЈЇbollcp............","..............ЉЎЈЎЂjsllob.............","..............ЏЎЋЈЅslmm...............","..............ЁЎЋЌglliq...............","..............ЀЋЌbddmi................","..............ЅЎЌbocq.................","..............ІЋЋqodimq...............","..............ІЋЌ.fbdid...............","..............ЁЃЌ.q...................",".............ЁАЀЂ.....................","..............АЎЃЈВ...................",".............ААЁЎЃЌА..................","......................................"]},{"top":26,"rows":["....................o.................","............ЈЋЀЎ..iipp................","............ІЊЋЈЎlblwq................","............АЋЋЈЁqllliq...............","...........ЁЎЋЋЈЎqflldb...............","............ВЋЋЈЈboolllf..............","............ЀЅЋЋЁ.afdllcu.............","............ЁВЋЋЅ..qodqco.............","............ЏВЋЅІ...psqqdh............","............ЏАЂАЉ....oscim............","............ААЏЈЇ...posicp............","............ЎВЃЂЏ...bilif.............","...........ЉЎВЈЈ...tollm..............","...........ЏЁЈЋЋ....flmi..............","...........ГЁЋЋЋ....sliq..............","............ЀЋЌЈ...gfmi...............","............ЅЋЋЈ...bdmi...............","............ІЅЌЈ...bdcd...............","............ІЅЌЈ..bqvdiim.............","............ЅЁЃЂ....qbd...............",".............АЕЋЃ.....................",".............АЁЅЈЌА...................","..............ЇЁЅЃЃ...................","......................................"]},{"top":27,"rows":["............ЈЋЀ..laooc................","............АЊЋЈiklib.................","...........АЅЋЋЖqsllmp................","...........ЁЅЋЋЃЎfllii................","............ЅЋЋЈЈslldb................","...........ДЅЋЋЃЁaflll................","............ЀВЋЋЅqdildc...............","...........АВЋЋЃІ.pslqc...............","............ААЂАЉ.pqfdm...............","............ААЃЈЉ..qqbl...............","...........ЂЎЎЂЁ..coioc...............","...........ЉЎЈЈЂ..jolib...............","...........ЏЎЋЌЎ..pbilm...............","...........ГЎЋЌЂ..tblmi...............","...........ЉВЋЈЏ...almi...............","............ЅЋЌА...flmi...............","...........ІЅЌЈ....gfli...............","...........ІЅЌЈ....gfri...............","...........ЅЁЃЂ....fbaliqmq...........","............АЕЋЃ....qqodi.............","............АЁЅЈЌА...qhb..............",".............ЇЁЅЃЃ..q.................","......................................"]},{"top":27,"rows":["............ЈЋЀ.ilaoo.................","............ІЊЋЈoklipq................","...........АЅЋЋЈqllim.................","...........ЁЎЋЋЃgflliq................","...........ЇЎЋЋЈeflliq................","...........ДЅЋЋЃЁflldb................","...........ЏВЈЋЋqbsldf................","...........АВЋЋЃ.pslqc................","...........ААЂАЂ.pqcfo................","...........АААЃЇ..qqdh................","...........ЎВЃІЇ.coocc................","..........ЏЎВЈЈЂ.goiif................","..........ЏЁЈЋЋ..polmo................","..........ЁЎЋЌЂ..pblll................","..........ЀВЋЈЏ..talmi................","...........ЅЋЌА...flli................","...........ЅЋЌ....gfmi................","..........ІЅЌЈ.....fdm................","..........ЅЁЃЂ.....bdbq...............","...........АЕЋЃ....qqfm...............","...........АЁЅЈЌА...qodiq.............","............ЇЁЅЃЃ...qhfod.............","......................................"]},{"top":27,"rows":["............Ј.........................","............ЎАЀЎilaioc................","...........ААЋЋЈqqliq.................","...........ІЅЋЋЖqsllip................","...........ВЅЋЋЈbflliq................","...........ЀЈЋЋЈАolldb................","...........АЃЋЋЋufdllf................","...........ЏВЋЃЋ.asldg................","...........АВЋАЂ.qslqc................","...........ААЂЃІ..qqdm................","..........ЂЎАЂЈ...qqbl................","..........ЉЎЈЎЂ..joioc................","..........ЏЎЋЈЅ..polib................",".........ГЁЋЋЌ...bolmd................","..........ЀЋЌЈ...tslmq................","..........ЅЋЌЈ....fliq................","..........ІЋЌ.....flm.................","..........ЅЋЌ.....glm.................",".........ЅЅЃЌ.....bdm.................",".........ЁАЀЂ.....boqc................","..........АЎЃЈВ....qoicq..............",".........ААЁЎЃЌА.q.qbdimq.............","......................................"]},{"top":36,"rows":["..................cq.qq..ug...........","..................ipqiilfcqhc.........","................Ў.iidllljcqqc.........","............ЈЋЀЈЏАalllllposcim........","............ЎАЋЈЖАlqlfftoliob.........","............ААЋЋЈЈoqfsjbdlmi..........","............ІЅЃЋЈЈЁ....olmc...........",".............ЄЎЋЋЃЅ...glmi............",".............ДЅЏЋЋІ..gfliq............","........АЅІІЅЀЁЎЉЂАЉbbdm..............","......ЁАЀЂЋЅЎЋЋЋЎААЉboqc..............",".......АЎЃЈЌЋЌЋЋЈЎАЋ.qoicq............","......ААЁЎЃЌАЈЋЈЋЂЃq.qbdimq...........","...............ЁЂЇЌ..................."]},{"top":29,"rows":["....................d.................","..............ЀЎЎ.aipp................","............ЈЋЋЈЏАlliq................","............ААЋЈЌqllliq...............","............АЅЋЋЈqfllimb..............","............ЁЅЋЋЈЈofllll..............",".............ЎЅЋЋЋehsllqc.............",".............ДВЈЋЃІqosqqmj............","..............ЀВЋАЂ.pbbqcd............","..............ІВААЎ..joobi............",".............ЏЉВАЏЌ.poiioc............","............ГЁЎВЈЁЌ.tolli.............","............ЉЎЋЋЈЂ..solmd.............","............ЅЋЋЌЋ...flmi..............","...........ВЋЋЈЋ....flmq..............","..........ІЅЋЌА....bfli...............",".........АЁЃЌЈ.....bdm................","........ЁАЀЂА.....bqac................",".........АЎЃЈВ.....qodis..............","........ААЁЎЃЌА...qqbodmq.............","......................................"]},{"top":31,"rows":["....................c.................","...................oop................","..............ЀЈЎАiiioq...............","............ЈЋЁЈЁqjllwib..............","............ІЄЋЋЃoqlllllfu............","............АЅБЋЈЈqfflllqcg...........",".............ВЅЋЋЃЁbofsloqmh..........","..............ЅЈЋЋЋ..qosoqpd..........","..............АВЋЋАД..posfbh..........","...............ЅВААЎ.tbillcp..........",".............ГЏЎЎААЇ.jolllb...........","............ЉЁЎЈЈЈЁЃЂfolic............","............ЅВЋЋЋЂІЌ.flmq.............","..........ІЅЋЋЌЌЋЂ..glmi..............",".........ЁЃЋЌЌЈА...bbdm...............","........ЁЎАЌЈА.....boqc...............",".........АЎЈЂА......qoicq.............",".......А.АЁЃЈЌА...q.qbdimq............","......................................"]},{"top":34,"rows":["...................opp................","................Ў.iibiqb..............",".............ЋЀЈЏАalldilfcg...........","............ЈЊЁЋЖljlllllrqqhp.........","............ІАЋЋЃoepfliilcqqb.........",".............ЅЅЋЋЈЁqoosposodm.........",".............ЄЅЋЋЃЅ...tbolicl.........","..............ЀВЋЋЋ...jollic..........","..............АЏЈЋАЂ..fllmd...........",".............ЉЁЎЎВАЌ.gflmi............","..........ЁІЅВЎЈЎЅАЂЇflmi.............","........АЁЅЅЋЋЋЋЋЂЃЃbdmi..............",".......ЁЎАЌЌЌЍЈЋЋЂЁЌqacq..............","........АЎЈЈААЏ.....qodis.............","......А.АЁЃЈЌА.....qqbodmq............","......................................"]}],"run":[{"top":28,"rows":["....................q.................","...................oqq................","............ЈЋЀЎЎ.iiiiq...............","............ЎЊЋЈЏlblliil..............","............АЋЋЈЌiqllllllc............","............ІЅЋЋЈАqfoilldqmh..........","............ЄЅЋЋЈА.ehfssqqql..........","............ЀЅЋЋЃЁ...upjoscij.........","............АЁВЋЃЅ....pfoiop..........",".............ЏВЋАЂ....tolli...........",".............ЏВААЎ....jolmo...........","............ЏІВАЃЇ....flmi............","...........ГЁЎВЎЁЌ....flmq............","...........ГЎЋЋЋЂ....gfmi.............","...........ЅЋЋЌЁ.....bdmiqd...........","..........ВЋЋЈЋ......oqdid............",".........ІЋЋЌЈ......bqbod.............","........АЁЃЌЈ..........h..............","......А.АЕЁА.........q................","........ЅЁЂ...........................","........ЇВЈ...........................",".........ЅЈ..........................."]},{"top":28,"rows":["....................c.................","...................oq.................","..............ЀЈЎАiimq................","............ЎЋЁЈЈАjllii...............","............ІАЋЋЃeqllldl..............",".............АЅЋЋЈcfllldgu............",".............ЁЎЋЋЋЋsosilqoh...........","..............ЇЅЋЋЃІabsqqqmp..........","..............АЁВЋЅЂ.pbcqdih..........","..............ЏЏЎЎААЇ.josicp..........",".............ЀЁЎЎВЎЏЏ.polif...........","...........ІЅЎЋЋЋЈЂЃЂ.bolmo...........",".........ЁЅЅЋЋЌЌЌЈЂЇ..alml............",".........АЃЌЌЌЈЈЃ.....flmi............","........АЁЅЈЈ.........glmq............","........ЇЎЃА..........fli.qq..........",".........ЁЈЂ.........fbciim...........","..........ЎЌ.........qqfdd............","...........А.........bqbb.............","......................................","......................................","......................................"]},{"top":30,"rows":["................Ў..oq.................","..............ЈЈЏЏiibo................","............ЈЋЁЋЖЎbldiq...............",".............АЏЋЋeqllldb..............",".............АЅБЋЋcfllldg.............","..............ЁЅЋЋgsfillqc............","...............ЀВЏЉЅadsqqdh...........",".............ІВЉЁЎЎЎАabbqpmj..........","..........АЁЅЅЋЋЋЋЋЅАЂgoicd...........","..........ААЃЋЋЌЋЋЈЂЃЃpoiic...........",".........АЁЅЌЈЈЈАЌЁЂЋtblll............",".........ЇЁЈЂ........jslml............","...........ЃЈ.........olip............","............ЃА.......gfmi.............",".....................flm..............",".....................fdm..............","....................bqac..............",".....................qodis............","....................qqbodmq...........","......................................"]},{"top":30,"rows":["................Ђ.....................","...............ЎЎЏ.oq.................","..............ЈЈЈЎАibo................",".............АЉЋЋЃbldiq...............",".............ЎАЋЋeqllldb..............","..............АЅЅЋcfllldg.............","...............ВЅЀgsfillqc............","...........ЁАЅІЅЎЋЋЋadslqdh...........","...........АЕЃЋЋЌЌЋЈЈaboqdfc..........","...........АЅЌЌЈЈЈЈЌЁЂooicd...........","...........АЁЃЃ......bollcb...........","............ЁЅЈА....jsllmb............","...............А.....olml.............","....................glli..............","...................gfliq..............","...................bdmi...............","..................bqac................","...................qodis..............","..................qqbodmq.............","......................................"]},{"top":30,"rows":["...............ЎЏЏ....................","..............ЈЈЌЈАЁo.................","..............ЈЈЋЃЈippЉА..............","..............АЋЋlblwiqАЂ.............",".............ЋВЏЅqplliiАЂ.............","...............АЎqfrlldbЌ.............","...............ЁІЋbfllllЌ.............",".............АЁЅЋЋЋadslqcg............",".............ЁЕАЋЈААpfsqql............",".............АЎЃЈ....goopfp...........",".............АЁЅЈВ..booicdj...........","...............ЁЅЃАjoilicp............","...................fsllob.............","..................gslmi...............","..................flmi................",".................bdmi.................","................boqc..................",".................qoicq................","...............q.qbdimq...............","......................................"]},{"top":29,"rows":["...............А......................","..............ЃЎЏААЁЅЂІЇЏ.............","..............ЈЈЃЈЋЋЋАААЂ.............","..............ЈЋЋЋЋipqВАЃ.............","..............АЁЋlblipЈЂЋЌ............","..............ЋЄВqlldiqЂЁ.............","................ІqfllibЁ..............",".................boolll...............","................ЁЅhfdldc..............","...............АЁЃЌbslqqg.............","...............ААЅЌpjoqqm.............","................АЎВposodfp............","..............А.АЇboolicm.............","..................sfllic..............",".................sllmm................","................gllmq.................","...............bdlii..................","..............boqci...................","...............qoicq..................",".............q.qbdimq.................","......................................"]},{"top":29,"rows":["...............А......................","..............ЃЎАААЋЅЂАЇЂ.............","..............ЈЈЃЈЃЋЋЂААЂ.............","..............ЈЋЋЋЋiocЅЂЈЌ............","..............АЁikliqpЈЎЁ.............","..............ЋАЂqlldoЋЈЂ.............","................qflliiЌЎ..............","................boollmb...............",".................aflllf...............",".................qbsldg...............",".................ЁЁfsqqg..............",".................Ёpjsqmh..............","................tbooicdp..............","................joilicdj..............","...............sollmic................","..............gflmil..................",".............bdlmiq...................","............boqii.....................",".............qoicq....................","...........q.qbdimq...................","......................................"]},{"top":29,"rows":["...............А......................","..............ЃЎЏААЁЅДІЇ..............","..............ЈЈЃЈЈЋЃААЌЂ.............","..............ЈЋЋЋЋЋЋЂАЂЅЌ............","..............АЋoklipЎВЃЃЇ............",".............ЋВАqllimЎЈЈЂ.............","................gflliqЋЈЁ.............","................eflliЋЋЌ..............","................aflldbЌЈ..............","................qbsldЋЌА..............",".................pslqcЈ...............","................pgcqqoЈ...............","...............tbosqchЃВЌА............","..............aboliddmЅЃЃ.............",".............gfllmicbhЇ...............","............gflmmloc..................","..........qbdlmii.....................","..........boqmi.......................","...........qoicq......................",".........q.qbdimq.....................","......................................"]},{"top":28,"rows":["...............ЂА.....................","...............ЈАЏ....................","..............ЈЈoqЈЁ..................",".............АЁqqbioЅЂІ...............",".............ЈЄgslliqЂЎЇ..............","..............АslldoЋААЃЌ.............","..............aflliiВААЁЋ.............","..............pdllmqІЎЈЎЂ.............","..............pslll.ЏЎЋЈЁ.............","..............qsldgЏЁЋЋЌ..............",".............jqqcquГЁЋЌЈ..............","............posqdm..ЅЎЌЈ..............","...........pooiodh..ВЅЌЈ..............","..........jooliic...ІЅЋЈ..............","..........jolll.....ЁЃБЈЂАЃ...........","..........glmi......ЁЎАЃЈЃ............",".........glmiq......ЁАЁЎЃ.............","........qbdii..........Ї..............","......q.qvbq.........А................","........fbc...........................","........hsi...........................",".........fi..........................."]},{"top":28,"rows":["................Ђ.....................","...............ЎА.....................","..............ЈЈЁААoo.................",".............АЉЋoklipq................",".............ЎАЋqllim.................","..............ЂЅgflliq................","...............ЎslliiЅЉ...............","................aflllЂЌЇ..............","................qsillАЁЂ..............","................psllqЈЎЂ..............","..............jbooqqfЋЈЁ..............","............gfsolssqiЋЌЃ..............",".........bbffollllidfЋЌЈ..............",".........qdlmlimmichmЎЌЈ..............","........qbfmiiqq....ВЅЋЈ..............","........hodq.........ІЋЌ..АА..........",".........bic.........ЁЃЂАЈЌ...........","..........om.........ЁЎЅЃЃ............","...........q.........ЁАЁЁ.............","......................................","......................................","......................................"]},{"top":29,"rows":["................Ђ.....................","...............ЎА.....................","..............ЈЈЁАaoo.................",".............АЉЋoklipq................",".............ЎАЋqllim.................","..............ЂЅgflliq................","...............ЎeflliqЉ...............","................ЀaflllЌЉ..............","................jqpillЁЋ..............","..........qbfgsjbbfjlquЂ..............","..........qqdfllliooqqgЁ..............",".........qbfmmlmllifqqhЃ..............",".........hbiciiiimicdfЈА..............","...........di.....fchmЈА..............","............dq......ЅЋЌ...............","....................ІЅЋЈ..............","....................ЁЃБЈ..............","....................ЁАЀЂ..............",".....................АЎЃЈВ............","....................ААЁЎЃЌА...........","......................................"]},{"top":30,"rows":["................Ђ.....................","...............ЎЎА....................","..............ЈЈЈЎАioc................",".............АЁЋiklibp................",".............ЈАЋЋelldo................","..............АЅЃflliiЌ...............","...............ЁЇoflldbЋ..............","...........bqbb..ДtlllfЈЇ.............","...........qvbfgfjbpplcu..............","...........qfmllllloooqg..............","...........qbddmimlliqqh..............","............bfiqqiliocpc..............","...............q...bcdd...............","...................ІЋhj...............","...................ЅЋЌ................","..................ЅЃБЈ................","..................ЁАЀЂ................","...................АЎЃЈВ..............","..................ААЁЎЃЌА.............","......................................"]},{"top":30,"rows":["................Ђ.....................","...............ЎАЏ..o.................","..............ЈЈЁЎiipp................",".............АЉЋilbldi................",".............ЎАЋЋqllliq...............","..............АЅЃqfllllb..............","...............ЁЎЅsflldlu.............","..............qbДgЎjbppfc.............",".............bvqffllfoooqq............",".............qodlmmmllioqq............",".............qbfisiimilcdc............","...............bfdqЋЋocbm.............","..................ЅЋЈА................",".................ІЅЋЈ.................",".................ЅЋЌЈ.................","................ЅЁЃЈ..................","................ЁЎАЂ..................",".................АЎЈЂА................","...............А.АЁЃЈЌА...............","......................................"]},{"top":30,"rows":["....................c.................","...............ЎА..ooq................","..............ЈЈЁЎiiiiq...............",".............ЋЁЋЃЈblliib..............",".............ЄАЋЋiqlllldgu............","..............ЅЅЋЋqffllpjqq...........","..............ІВЅЈЋbhabooqqh..........","................ДЃgffslliocg..........","................qbfllmllicbd..........","...............qqfmmmiimbch...........","................qodiqqЏ...............","..............q.qВfodq................","................ЅЅЋЌЋ.................","................ІЋЌЈ..................","...............ІЃЌЈ...................","..............ЁЁЃЌЈ...................","..............ЁЎАЂ....................","...............АЎЈЂА..................",".............А.АЁЃЈЌА.................","......................................"]},{"top":30,"rows":["...................oq.................","................Ў.iiqoq...............","..............ЈЈЏЏiiliilfg............","............ЈЋЁЋЖЎbllllddcoj..........",".............АЏЋЋiqprllljoqqc.........",".............АЅЋЋЋggootbosdpc.........","..............ВЅЋЋЋЃeaaollcdm.........","...............ЀЃЈЋАgfllmicb..........","................ЏВВАfllmld............","................АЉqbdmii..............","................ЁbofiiЉm..............","...............ЉЎЋЋffddd..............","...............ЅВЋЌbb.................","..............ВЅЋЌА...................",".............ІЅЋЌА....................","............АЁЃЌЈ.....................","............ЁЎАЂ......................",".............АЎЈЂА....................","...........А.АЁЃЈЌА...................","......................................"]},{"top":30,"rows":["...................opp................","................Ў.iibiqb..............","..............ЀЈЎАiildilfcj...........","............ЈЋЁЈЈАqllllllqqmp.........","............ІАЋЋЃЈqsfliljoqqc.........",".............АЅЋЋЈЁqsofposidm.........",".............ЁЅЎЋЋЋ...uoilicl.........","..............ЇЅЋЋЃІ..jolmif..........","..............АЁВЋААІ.flml............","...............ЏЉЎААЉflmi.............","...............ЏЎВАЏfdliq.............","..............ЁЎЈЈЂЁbcdsmq............",".............ЉВЋЋЈЈbqofdd.............",".............ЅЋЋЌЃЁ..bh...............","...........ЅЅЋЋЈЈ..q..................","..........ЁЁЃЌЈА......................","..........ЁЎАЂ........................","...........АЎЈЂА......................",".........А.АЁЃЈЌА.....................","......................................"]}],"runBob":[-3,-3,-4,-5,-5,-5,-5,-5,-3,-3,-4,-5,-5,-5,-5,-5]},
    cw_p1_grenadier: {"height":50,"walk":16,"bob":[0,0,-1,-1,-1,0,0,0,0,0,-1,-1,-1,0,0,0],"kneelDrop":11,"cx":16,"muzzle":[13,-29],"pal":{"a":"#67696a","b":"#89898a","c":"#2c2d2d","d":"#afb0b6","e":"#636260","f":"#909197","g":"#7d7e81","h":"#73747c","i":"#c0c1c4","j":"#47484e","k":"#585960","l":"#d1d1d3","m":"#dfdfe2","n":"#eaeaeb","o":"#a5a7ac","p":"#3f3f45","q":"#1c1c20","r":"#c8c8cd","s":"#9a9ca0","t":"#37373b","u":"#4d5159","v":"#242527","w":"#b6b9bf","x":"#555349","y":"#706c61","Ѐ":"#464748","Ё":"#5d5d5e","Ђ":"#1e1f1f","Ѓ":"#77787c","Є":"#434341","Ѕ":"#626367","І":"#555658","Ї":"#4e4f54","Ј":"#838385","Љ":"#303135","Њ":"#3c3d41","Ћ":"#8e8e8f","Ќ":"#98989a","Ѝ":"#9f9fa0","Ў":"#707275","Џ":"#2b2b2f","А":"#131316","Б":"#88888b","В":"#696a6d","Г":"#252528","Д":"#34373d","Е":"#18191b","Ж":"#2b2d33","З":"#3a3832","И":"#4c4942","Ю":"#9aa86a","Я":"#d0453a","Щ":"#8c2a25"},"upper":["............ad........................",".............ehca.....................",".............jkmdl....................",".............gmmmil...................","............hddmmima..................","............cpgdmimi..................","............cfcggjgs..................","............kfscqqqj..................","............sohcmqbh..................","...........qgmmfftcl..................","..........qjhflfmmni..................",".........jboabcomiam..................","........qolnakgccccql.................","........bolnjcmmddnjnt................",".......ЯЯЯЯЯjdlmmnnnbi................",".......ЯЯЯЯЩqhmmmdnnqq................",".......ЯЩЩЩlqfosllddec................",".......ЩdЩlmffllllltd.................","........uomcbdllfjqq..................","........qkqcpoiccqjq..................","........tpjmlmmbqqqq..................",".........qoolloimcbm....i.............","..........aoooosscdi....s.............","..........ЮЖcЮЖcЮЖhq..................","..........ЖЖbЖЖgЖЖdc..................","..........ЖЖdЖЖsЖЖct..................","..........joiqqllmjqc.................","..........pdiijelmjdi.................",".........psdildqilaioc................"],"gun":["......................................","......................................","......................................","......................................","......................................","......................................","......................................","......................................","......................................","......................................","......................................","......................................","......................................","......................................","......................................","......................................","......................................",".....................q................","................qjqqjqqpjjjqq.........","...............ccqjqqqpeeexxj.........","................qqqqjqqqjjqqqj........",".................c..qjcjqqqq..........",".................c..cccctt............","................cb..q.................","......................................","......................................","......................................","......................................","......................................"],"legs":[{"top":27,"rows":["............ЈЋЀ.ilaoo.................","...........ІІЋЋЈoklipq................","...........АЅЋЋЈqllim.................","...........ЄЅЋЋЈgflliq................","...........ЇЅЋЋЈeflliq................","...........ДЃЋЋЁaflll.................","...........ЀВЋЋЅqsill.................","...........АВЋЃІpsllqu................","...........ААЂАЂ.qqcfg................","...........ААЃЌЉ.qqpih................","..........ЉЎЎЂЋ..osdcp................","..........ЏЎЈЈЂ.josii.................",".........ЏЁЈЋЋ..pbill.................",".........ГЁЋЋЂ..tblll.................","..........ЅЋЌА...almi.................","..........ЅЋЌА....oli.................","..........ІЋЌ.....glm.................",".........ЁЃЌЈ.....fdm.................",".........ААЃЂ.....bdbq................","........А.АЕЂ.....qqfm................",".........АЁЎЈ......qodiq..............","...........ЁЈВ.....qhfod..............","............ЎЌА......................."]},{"top":27,"rows":["............ЈЋЀЎilao..................","............ЎЊЋЈoklipc................","............АЋЋЈqlliq.................","............ІЅЋЋfllio.................","............ЄЎЋЋsllii.................",".............ЀЅЋafllb.................",".............АВЈqsill.................",".............ЏВЋpslqg.................","..............ААpqcfj.................",".............ЉЎААqqdh.................",".............ЏЎЈЃoocc.................","............ЏЎЈЋjoiif.................","............ЉЎЋЌpolmo.................","............ЅЋЌЋtolmc.................","...........ІЅЋЈЏjslip.................","...........ЅЋЌЈ..flmq.................","..........ЁЁЃЈ...glm..................","..........АЎЃЈ...fdm..................",".........ААЎЅ....bdbq.................","..........АЎЅЈ...qqfm.................","............ЅЈА...qodiq...............","..............А...qhfod...............","......................................"]},{"top":27,"rows":["................Ў.....................","..............ЈЈЏЏaoo.................","............ЈЋЁЋoklipq................","............ЎАЋЋqllim.................",".............ІЅЋgflliq................",".............ЁЎЎeflliq................","..............ЀЅЃaflll................","...............ЏЎqsill................","................ЏВsllqu...............","................ЏЎqqcfg...............","...............ЁЎЋЈqpmj...............","..............ЉВЃjoicgh...............","..............ВЎЋpolif................",".............ІЅЋЌbllm.................",".............ЁЃЌЈalll.................","............ЁЃЌЈ.olip.................","............АЕЂ..fliq.................","............АЅЃЃgfli..................","............АЇЃЈbdri..................","...............Ўboqc..................",".................qoicq................","...............q.qbdimq...............","......................................"]},{"top":27,"rows":["...............ЎА.....................","..............ЈЈЁАaoo.................",".............ЋЁЋoklipq................",".............ВАЋqllim.................","..............ЅЅgflliq................","..............ІЇeflliq................","................ЅflldЌЇ...............","................qbsldfЅ...............",".................pslqcЈ...............",".................qqcfoЏ...............","................ЉЁqqdm................","................josddl................","................policc................","...............Іbdlmb.................","..............ЁЁalll..................","..............ЁЎolmq..................","...............Аflmq..................",".............А.АfliЌА.................","...............bdri...................","..............bqacq...................","...............qodis..................","..............qqbodmq.................","......................................"]},{"top":26,"rows":["................Ђ.....................","...............ЎА.....................","..............ЈЈЁААo..................",".............АЉЋoklipc................",".............ЎАЋqlliqp................","..............ЂЅflliiД................","...............ЎslliiЅЇ...............","................afllbАЃЏ..............","................qsillЂЁЇ..............","................pslldЈЂЏ..............","................pqqqcЈЅ...............",".................qqfjЌ................","...............josobhЈ................","...............policcА................","...............bolmЌЈ.................","...............allmЈЈ.................","...............olmpЂ..................","...............flmqЃЈЌА...............","..............gfliЅЁЃЈЃ...............","..............bdiiА...................",".............bqac.....................","..............qodis...................",".............qqbodmq..................","......................................"]},{"top":26,"rows":["................Ў.....................","..............ЈЈila...................","............ЈЋЁЋqllio.................",".............АЏЋclliq.................",".............АЅeflliq.................","..............Вoflliq.................","...............qsllmЂІ................","...............asllfЃЌ................","...............slldАЏЈЇ...............","...............qbcquЃЂЏ...............","..............jqqdmВЈЈ................","..............osdglЈЋЋ................",".............poiiicЋЋЋ................",".............bolmlЀЋЌЈ................",".............tslmcЅЋЋЈ................",".............jomi.ІЅЌЈ................",".............sfli.ІЅЌЈ................",".............glmi.ЅЁЃЂЃ...............",".............bdm..ЁАЕЃЈЈЌ.............","............bqacq...АЁЃ...............",".............qodisА...................","............qqbodmq...................","......................................","......................................"]},{"top":27,"rows":[".............ЋЀЈola...................","............ЈЊЋqqllio.................","............ІЄЋgclliq.................","............АЅБeflll..................",".............ЁЎfflii..................",".............Ѐpblldm..................","..............Аslllb..................","..............psllgЉ..................","..............qqfqcЌ..................","..............cqpmjЂ..................",".............goicbЈЈ..................",".............polifЋЌЃ.................","............tblllЎЋЌЈ.................","............jslmlЁЋЌЈ.................",".............flipЉЅЋЌ.................","............gfmi..ВЋЌЈ................","............bfli..ІЅЋЈ................","............bdi....ЁЃАЌЂВА............","...........bqacq...ЁАЎЎЈЈ.............","............qodis....АЁ...............","...........qqbodmq....................","......................................","......................................"]},{"top":26,"rows":["................i.....................",".............ЋЀЈoqa...................","............ЈЊЋЈqbioo.................","............ІАЋgslliq.................","............АЅЋslldl..................","............ЁЎЎfllii..................",".............Ѐpslldq..................",".............Аpslll...................","..............gslfgІ..................","..............qqcquЇ..................",".............cqqdmЂЂ..................","............josichЈЁ..................","............polliЋЋЋ..................","............bolmЎЈЋЋ..................","............almlГЎЋЈЏ.................","............flmiЉВЎЋЈ.................","............flmq.ВЅЋЈ.................","...........gfli...ІЋЌ.................","...........bdmi...ЁЃЃЂ................","...........qqfm...ААЕЋЃ...............","............qodiq..АЁЅЈЌА.............","............qhfod...ЇЁЅЃЃ.............","......................................","......................................"]},{"top":26,"rows":["................i.....................",".............ЋЀЎsqa...................","............ЈЊЋЈqbio..................","............АЏЋffliiq.................","............ІЅБflldm..................",".............ВЎolliq..................",".............Ѐpdlld...................",".............Аpdlrl...................","..............qfldЉ...................",".............cqqfcЇ...................","............joodijЁЏ..................","............poiophЂ...................","...........pbiliЎЋЈЎ..................","...........tolllЎЋЌЂ..................","...........fslicЎЋЌЈ..................","...........slli.ЀЋЌЈ..................","...........glm...ЅЋЌ..................","..........bdmi...ІЋЌ..................","..........qbdi...ІЃБЂ.................","..........qqfc...ЁАЀЂ.................","..........qosd....АЎЃЈВ...............","...........hdiq..ААЁЎЃЌА..............",".............dq.......................","......................................"]},{"top":27,"rows":["............ЈЋЀЎila...................","............ЎЊЋЈqllio.................","............АЋЋЈclliq.................","............ІЅЋeflli..................",".............ВЋoflii..................",".............ЀЅbsldm..................",".............АЃasllf..................",".............ЏЅslfd...................","..............Аqqcq...................",".............jjqqdm...................",".............boicdh...................","............poillcc...................","............jolmlЋЌ...................","............flmlЋЋЈ...................","...........gflipВЌЈА..................","...........flmi.ЅЋЌ...................","..........bbdi..ІЋЌЈ..................","..........qodi..ІЅБЈ..................",".........qqof...ЁАЀЂ..................","..........qofi...АЎЃЈВ................","............fiq.ААЁЎЃЌА...............","..............q.......................","......................................"]},{"top":28,"rows":[".............ЋЀЈЎЂaooc................","............ЈЊЋЈokliq.................","............ІАЋЋqllimq................","............АЅЋЋЖfllii................",".............ЎЎЋЋslldb................",".............ЀЅЋЋaflll................",".............АЁВЋqsild................","..............ЏВВЎfsqqc...............","...............АААgcqqm...............","................tposcpl...............","...............jbolicdj...............","...............fslliib................","..............gslmmm..................",".............fflmipА..................","............bodmiЋЈА..................","............qvciЅЋЌ...................","............qfddІЋЌ...................","............qhdiqЃЌ...................","...............odqАЂ..................",".................АЎЈЂА................","...............А.АЁЃЈЌА...............","......................................"]},{"top":27,"rows":["....................o.................",".............ЋЀЈЎЂaipq................","............ЈЊЋЈЁlbliq................","............ІАЋЋЃqlldiq...............","............АЅЋЋЈqfllib...............","............ЁЎЎЋЋbsolll...............",".............ЀЅЋЋЋhfdldg..............",".............АЁВЋЃІbslqqg.............","..............ЏВВЂАpjoqqm.............","...............АААЅposopf.............","...............ААЂboiicbm.............","...............ЎВЈsfllic..............","..............ЏЎЎfllmm................","..............ЏЁfllnq.................","..............Гbdliq..................","..............boqci...................","...............qoicq..................",".............q.qbdimq.................","...............ЁЃЌ....................","..............ЁАЀЂ....................","...............АЎЃЈВ..................","..............ААЁЎЃЌА.................","......................................"]},{"top":27,"rows":["....................o.................",".............ЋЀЎЎЂiipp................","............ЈЊЋЈilblwoq...............","............АЏЋЋЃqpllii...............","............АЅЋЋЈqfrlldb..............","............ЁВЋЋЋЌbfllllu.............",".............ЀЅЋЋЋ.udslqcg............",".............АЁВЋЃІ.pfsqqh............","..............ЏВЋАЂ.qjoopfp...........","..............ЏААЂЌ.posicd............","...............ААЃЈЇbollcp............","..............ЉЎЈЎЂjsllob.............","..............ЏЎЋЈЅslmm...............","..............ЁЎЋЌglliq...............","..............ЀЋЌbddmi................","..............ЅЎЌbocq.................","..............ІЋЋqodimq...............","..............ІЋЌ.fbdid...............","..............ЁЃЌ.q...................",".............ЁАЀЂ.....................","..............АЎЃЈВ...................",".............ААЁЎЃЌА..................","......................................"]},{"top":26,"rows":["....................o.................","............ЈЋЀЎ..iipp................","............ІЊЋЈЎlblwq................","............АЋЋЈЁqllliq...............","...........ЁЎЋЋЈЎqflldb...............","............ВЋЋЈЈboolllf..............","............ЀЅЋЋЁ.afdllcu.............","............ЁВЋЋЅ..qodqco.............","............ЏВЋЅІ...psqqdh............","............ЏАЂАЉ....oscim............","............ААЏЈЇ...posicp............","............ЎВЃЂЏ...bilif.............","...........ЉЎВЈЈ...tollm..............","...........ЏЁЈЋЋ....flmi..............","...........ГЁЋЋЋ....sliq..............","............ЀЋЌЈ...gfmi...............","............ЅЋЋЈ...bdmi...............","............ІЅЌЈ...bdcd...............","............ІЅЌЈ..bqvdiim.............","............ЅЁЃЂ....qbd...............",".............АЕЋЃ.....................",".............АЁЅЈЌА...................","..............ЇЁЅЃЃ...................","......................................"]},{"top":27,"rows":["............ЈЋЀ..laooc................","............АЊЋЈiklib.................","...........АЅЋЋЖqsllmp................","...........ЁЅЋЋЃЎfllii................","............ЅЋЋЈЈslldb................","...........ДЅЋЋЃЁaflll................","............ЀВЋЋЅqdildc...............","...........АВЋЋЃІ.pslqc...............","............ААЂАЉ.pqfdm...............","............ААЃЈЉ..qqbl...............","...........ЂЎЎЂЁ..coioc...............","...........ЉЎЈЈЂ..jolib...............","...........ЏЎЋЌЎ..pbilm...............","...........ГЎЋЌЂ..tblmi...............","...........ЉВЋЈЏ...almi...............","............ЅЋЌА...flmi...............","...........ІЅЌЈ....gfli...............","...........ІЅЌЈ....gfri...............","...........ЅЁЃЂ....fbaliqmq...........","............АЕЋЃ....qqodi.............","............АЁЅЈЌА...qhb..............",".............ЇЁЅЃЃ..q.................","......................................"]},{"top":27,"rows":["............ЈЋЀ.ilaoo.................","............ІЊЋЈoklipq................","...........АЅЋЋЈqllim.................","...........ЁЎЋЋЃgflliq................","...........ЇЎЋЋЈeflliq................","...........ДЅЋЋЃЁflldb................","...........ЏВЈЋЋqbsldf................","...........АВЋЋЃ.pslqc................","...........ААЂАЂ.pqcfo................","...........АААЃЇ..qqdh................","...........ЎВЃІЇ.coocc................","..........ЏЎВЈЈЂ.goiif................","..........ЏЁЈЋЋ..polmo................","..........ЁЎЋЌЂ..pblll................","..........ЀВЋЈЏ..talmi................","...........ЅЋЌА...flli................","...........ЅЋЌ....gfmi................","..........ІЅЌЈ.....fdm................","..........ЅЁЃЂ.....bdbq...............","...........АЕЋЃ....qqfm...............","...........АЁЅЈЌА...qodiq.............","............ЇЁЅЃЃ...qhfod.............","......................................"]},{"top":27,"rows":["............Ј.........................","............ЎАЀЎilaioc................","...........ААЋЋЈqqliq.................","...........ІЅЋЋЖqsllip................","...........ВЅЋЋЈbflliq................","...........ЀЈЋЋЈАolldb................","...........АЃЋЋЋufdllf................","...........ЏВЋЃЋ.asldg................","...........АВЋАЂ.qslqc................","...........ААЂЃІ..qqdm................","..........ЂЎАЂЈ...qqbl................","..........ЉЎЈЎЂ..joioc................","..........ЏЎЋЈЅ..polib................",".........ГЁЋЋЌ...bolmd................","..........ЀЋЌЈ...tslmq................","..........ЅЋЌЈ....fliq................","..........ІЋЌ.....flm.................","..........ЅЋЌ.....glm.................",".........ЅЅЃЌ.....bdm.................",".........ЁАЀЂ.....boqc................","..........АЎЃЈВ....qoicq..............",".........ААЁЎЃЌА.q.qbdimq.............","......................................"]},{"top":36,"rows":["..................cq.qq..ug...........","..................ipqiilfcqhc.........","................Ў.iidllljcqqc.........","............ЈЋЀЈЏАalllllposcim........","............ЎАЋЈЖАlqlfftoliob.........","............ААЋЋЈЈoqfsjbdlmi..........","............ІЅЃЋЈЈЁ....olmc...........",".............ЄЎЋЋЃЅ...glmi............",".............ДЅЏЋЋІ..gfliq............","........АЅІІЅЀЁЎЉЂАЉbbdm..............","......ЁАЀЂЋЅЎЋЋЋЎААЉboqc..............",".......АЎЃЈЌЋЌЋЋЈЎАЋ.qoicq............","......ААЁЎЃЌАЈЋЈЋЂЃq.qbdimq...........","...............ЁЂЇЌ..................."]},{"top":29,"rows":["....................d.................","..............ЀЎЎ.aipp................","............ЈЋЋЈЏАlliq................","............ААЋЈЌqllliq...............","............АЅЋЋЈqfllimb..............","............ЁЅЋЋЈЈofllll..............",".............ЎЅЋЋЋehsllqc.............",".............ДВЈЋЃІqosqqmj............","..............ЀВЋАЂ.pbbqcd............","..............ІВААЎ..joobi............",".............ЏЉВАЏЌ.poiioc............","............ГЁЎВЈЁЌ.tolli.............","............ЉЎЋЋЈЂ..solmd.............","............ЅЋЋЌЋ...flmi..............","...........ВЋЋЈЋ....flmq..............","..........ІЅЋЌА....bfli...............",".........АЁЃЌЈ.....bdm................","........ЁАЀЂА.....bqac................",".........АЎЃЈВ.....qodis..............","........ААЁЎЃЌА...qqbodmq.............","......................................"]},{"top":31,"rows":["....................c.................","...................oop................","..............ЀЈЎАiiioq...............","............ЈЋЁЈЁqjllwib..............","............ІЄЋЋЃoqlllllfu............","............АЅБЋЈЈqfflllqcg...........",".............ВЅЋЋЃЁbofsloqmh..........","..............ЅЈЋЋЋ..qosoqpd..........","..............АВЋЋАД..posfbh..........","...............ЅВААЎ.tbillcp..........",".............ГЏЎЎААЇ.jolllb...........","............ЉЁЎЈЈЈЁЃЂfolic............","............ЅВЋЋЋЂІЌ.flmq.............","..........ІЅЋЋЌЌЋЂ..glmi..............",".........ЁЃЋЌЌЈА...bbdm...............","........ЁЎАЌЈА.....boqc...............",".........АЎЈЂА......qoicq.............",".......А.АЁЃЈЌА...q.qbdimq............","......................................"]},{"top":34,"rows":["...................opp................","................Ў.iibiqb..............",".............ЋЀЈЏАalldilfcg...........","............ЈЊЁЋЖljlllllrqqhp.........","............ІАЋЋЃoepfliilcqqb.........",".............ЅЅЋЋЈЁqoosposodm.........",".............ЄЅЋЋЃЅ...tbolicl.........","..............ЀВЋЋЋ...jollic..........","..............АЏЈЋАЂ..fllmd...........",".............ЉЁЎЎВАЌ.gflmi............","..........ЁІЅВЎЈЎЅАЂЇflmi.............","........АЁЅЅЋЋЋЋЋЂЃЃbdmi..............",".......ЁЎАЌЌЌЍЈЋЋЂЁЌqacq..............","........АЎЈЈААЏ.....qodis.............","......А.АЁЃЈЌА.....qqbodmq............","......................................"]}],"run":[{"top":28,"rows":["....................q.................","...................oqq................","............ЈЋЀЎЎ.iiiiq...............","............ЎЊЋЈЏlblliil..............","............АЋЋЈЌiqllllllc............","............ІЅЋЋЈАqfoilldqmh..........","............ЄЅЋЋЈА.ehfssqqql..........","............ЀЅЋЋЃЁ...upjoscij.........","............АЁВЋЃЅ....pfoiop..........",".............ЏВЋАЂ....tolli...........",".............ЏВААЎ....jolmo...........","............ЏІВАЃЇ....flmi............","...........ГЁЎВЎЁЌ....flmq............","...........ГЎЋЋЋЂ....gfmi.............","...........ЅЋЋЌЁ.....bdmiqd...........","..........ВЋЋЈЋ......oqdid............",".........ІЋЋЌЈ......bqbod.............","........АЁЃЌЈ..........h..............","......А.АЕЁА.........q................","........ЅЁЂ...........................","........ЇВЈ...........................",".........ЅЈ..........................."]},{"top":28,"rows":["....................c.................","...................oq.................","..............ЀЈЎАiimq................","............ЎЋЁЈЈАjllii...............","............ІАЋЋЃeqllldl..............",".............АЅЋЋЈcfllldgu............",".............ЁЎЋЋЋЋsosilqoh...........","..............ЇЅЋЋЃІabsqqqmp..........","..............АЁВЋЅЂ.pbcqdih..........","..............ЏЏЎЎААЇ.josicp..........",".............ЀЁЎЎВЎЏЏ.polif...........","...........ІЅЎЋЋЋЈЂЃЂ.bolmo...........",".........ЁЅЅЋЋЌЌЌЈЂЇ..alml............",".........АЃЌЌЌЈЈЃ.....flmi............","........АЁЅЈЈ.........glmq............","........ЇЎЃА..........fli.qq..........",".........ЁЈЂ.........fbciim...........","..........ЎЌ.........qqfdd............","...........А.........bqbb.............","......................................","......................................","......................................"]},{"top":30,"rows":["................Ў..oq.................","..............ЈЈЏЏiibo................","............ЈЋЁЋЖЎbldiq...............",".............АЏЋЋeqllldb..............",".............АЅБЋЋcfllldg.............","..............ЁЅЋЋgsfillqc............","...............ЀВЏЉЅadsqqdh...........",".............ІВЉЁЎЎЎАabbqpmj..........","..........АЁЅЅЋЋЋЋЋЅАЂgoicd...........","..........ААЃЋЋЌЋЋЈЂЃЃpoiic...........",".........АЁЅЌЈЈЈАЌЁЂЋtblll............",".........ЇЁЈЂ........jslml............","...........ЃЈ.........olip............","............ЃА.......gfmi.............",".....................flm..............",".....................fdm..............","....................bqac..............",".....................qodis............","....................qqbodmq...........","......................................"]},{"top":30,"rows":["................Ђ.....................","...............ЎЎЏ.oq.................","..............ЈЈЈЎАibo................",".............АЉЋЋЃbldiq...............",".............ЎАЋЋeqllldb..............","..............АЅЅЋcfllldg.............","...............ВЅЀgsfillqc............","...........ЁАЅІЅЎЋЋЋadslqdh...........","...........АЕЃЋЋЌЌЋЈЈaboqdfc..........","...........АЅЌЌЈЈЈЈЌЁЂooicd...........","...........АЁЃЃ......bollcb...........","............ЁЅЈА....jsllmb............","...............А.....olml.............","....................glli..............","...................gfliq..............","...................bdmi...............","..................bqac................","...................qodis..............","..................qqbodmq.............","......................................"]},{"top":30,"rows":["...............ЎЏЏ....................","..............ЈЈЌЈАЁo.................","..............ЈЈЋЃЈippЉА..............","..............АЋЋlblwiqАЂ.............",".............ЋВЏЅqplliiАЂ.............","...............АЎqfrlldbЌ.............","...............ЁІЋbfllllЌ.............",".............АЁЅЋЋЋadslqcg............",".............ЁЕАЋЈААpfsqql............",".............АЎЃЈ....goopfp...........",".............АЁЅЈВ..booicdj...........","...............ЁЅЃАjoilicp............","...................fsllob.............","..................gslmi...............","..................flmi................",".................bdmi.................","................boqc..................",".................qoicq................","...............q.qbdimq...............","......................................"]},{"top":29,"rows":["...............А......................","..............ЃЎЏААЁЅЂІЇЏ.............","..............ЈЈЃЈЋЋЋАААЂ.............","..............ЈЋЋЋЋipqВАЃ.............","..............АЁЋlblipЈЂЋЌ............","..............ЋЄВqlldiqЂЁ.............","................ІqfllibЁ..............",".................boolll...............","................ЁЅhfdldc..............","...............АЁЃЌbslqqg.............","...............ААЅЌpjoqqm.............","................АЎВposodfp............","..............А.АЇboolicm.............","..................sfllic..............",".................sllmm................","................gllmq.................","...............bdlii..................","..............boqci...................","...............qoicq..................",".............q.qbdimq.................","......................................"]},{"top":29,"rows":["...............А......................","..............ЃЎАААЋЅЂАЇЂ.............","..............ЈЈЃЈЃЋЋЂААЂ.............","..............ЈЋЋЋЋiocЅЂЈЌ............","..............АЁikliqpЈЎЁ.............","..............ЋАЂqlldoЋЈЂ.............","................qflliiЌЎ..............","................boollmb...............",".................aflllf...............",".................qbsldg...............",".................ЁЁfsqqg..............",".................Ёpjsqmh..............","................tbooicdp..............","................joilicdj..............","...............sollmic................","..............gflmil..................",".............bdlmiq...................","............boqii.....................",".............qoicq....................","...........q.qbdimq...................","......................................"]},{"top":29,"rows":["...............А......................","..............ЃЎЏААЁЅДІЇ..............","..............ЈЈЃЈЈЋЃААЌЂ.............","..............ЈЋЋЋЋЋЋЂАЂЅЌ............","..............АЋoklipЎВЃЃЇ............",".............ЋВАqllimЎЈЈЂ.............","................gflliqЋЈЁ.............","................eflliЋЋЌ..............","................aflldbЌЈ..............","................qbsldЋЌА..............",".................pslqcЈ...............","................pgcqqoЈ...............","...............tbosqchЃВЌА............","..............aboliddmЅЃЃ.............",".............gfllmicbhЇ...............","............gflmmloc..................","..........qbdlmii.....................","..........boqmi.......................","...........qoicq......................",".........q.qbdimq.....................","......................................"]},{"top":28,"rows":["...............ЂА.....................","...............ЈАЏ....................","..............ЈЈoqЈЁ..................",".............АЁqqbioЅЂІ...............",".............ЈЄgslliqЂЎЇ..............","..............АslldoЋААЃЌ.............","..............aflliiВААЁЋ.............","..............pdllmqІЎЈЎЂ.............","..............pslll.ЏЎЋЈЁ.............","..............qsldgЏЁЋЋЌ..............",".............jqqcquГЁЋЌЈ..............","............posqdm..ЅЎЌЈ..............","...........pooiodh..ВЅЌЈ..............","..........jooliic...ІЅЋЈ..............","..........jolll.....ЁЃБЈЂАЃ...........","..........glmi......ЁЎАЃЈЃ............",".........glmiq......ЁАЁЎЃ.............","........qbdii..........Ї..............","......q.qvbq.........А................","........fbc...........................","........hsi...........................",".........fi..........................."]},{"top":28,"rows":["................Ђ.....................","...............ЎА.....................","..............ЈЈЁААoo.................",".............АЉЋoklipq................",".............ЎАЋqllim.................","..............ЂЅgflliq................","...............ЎslliiЅЉ...............","................aflllЂЌЇ..............","................qsillАЁЂ..............","................psllqЈЎЂ..............","..............jbooqqfЋЈЁ..............","............gfsolssqiЋЌЃ..............",".........bbffollllidfЋЌЈ..............",".........qdlmlimmichmЎЌЈ..............","........qbfmiiqq....ВЅЋЈ..............","........hodq.........ІЋЌ..АА..........",".........bic.........ЁЃЂАЈЌ...........","..........om.........ЁЎЅЃЃ............","...........q.........ЁАЁЁ.............","......................................","......................................","......................................"]},{"top":29,"rows":["................Ђ.....................","...............ЎА.....................","..............ЈЈЁАaoo.................",".............АЉЋoklipq................",".............ЎАЋqllim.................","..............ЂЅgflliq................","...............ЎeflliqЉ...............","................ЀaflllЌЉ..............","................jqpillЁЋ..............","..........qbfgsjbbfjlquЂ..............","..........qqdfllliooqqgЁ..............",".........qbfmmlmllifqqhЃ..............",".........hbiciiiimicdfЈА..............","...........di.....fchmЈА..............","............dq......ЅЋЌ...............","....................ІЅЋЈ..............","....................ЁЃБЈ..............","....................ЁАЀЂ..............",".....................АЎЃЈВ............","....................ААЁЎЃЌА...........","......................................"]},{"top":30,"rows":["................Ђ.....................","...............ЎЎА....................","..............ЈЈЈЎАioc................",".............АЁЋiklibp................",".............ЈАЋЋelldo................","..............АЅЃflliiЌ...............","...............ЁЇoflldbЋ..............","...........bqbb..ДtlllfЈЇ.............","...........qvbfgfjbpplcu..............","...........qfmllllloooqg..............","...........qbddmimlliqqh..............","............bfiqqiliocpc..............","...............q...bcdd...............","...................ІЋhj...............","...................ЅЋЌ................","..................ЅЃБЈ................","..................ЁАЀЂ................","...................АЎЃЈВ..............","..................ААЁЎЃЌА.............","......................................"]},{"top":30,"rows":["................Ђ.....................","...............ЎАЏ..o.................","..............ЈЈЁЎiipp................",".............АЉЋilbldi................",".............ЎАЋЋqllliq...............","..............АЅЃqfllllb..............","...............ЁЎЅsflldlu.............","..............qbДgЎjbppfc.............",".............bvqffllfoooqq............",".............qodlmmmllioqq............",".............qbfisiimilcdc............","...............bfdqЋЋocbm.............","..................ЅЋЈА................",".................ІЅЋЈ.................",".................ЅЋЌЈ.................","................ЅЁЃЈ..................","................ЁЎАЂ..................",".................АЎЈЂА................","...............А.АЁЃЈЌА...............","......................................"]},{"top":30,"rows":["....................c.................","...............ЎА..ooq................","..............ЈЈЁЎiiiiq...............",".............ЋЁЋЃЈblliib..............",".............ЄАЋЋiqlllldgu............","..............ЅЅЋЋqffllpjqq...........","..............ІВЅЈЋbhabooqqh..........","................ДЃgffslliocg..........","................qbfllmllicbd..........","...............qqfmmmiimbch...........","................qodiqqЏ...............","..............q.qВfodq................","................ЅЅЋЌЋ.................","................ІЋЌЈ..................","...............ІЃЌЈ...................","..............ЁЁЃЌЈ...................","..............ЁЎАЂ....................","...............АЎЈЂА..................",".............А.АЁЃЈЌА.................","......................................"]},{"top":30,"rows":["...................oq.................","................Ў.iiqoq...............","..............ЈЈЏЏiiliilfg............","............ЈЋЁЋЖЎbllllddcoj..........",".............АЏЋЋiqprllljoqqc.........",".............АЅЋЋЋggootbosdpc.........","..............ВЅЋЋЋЃeaaollcdm.........","...............ЀЃЈЋАgfllmicb..........","................ЏВВАfllmld............","................АЉqbdmii..............","................ЁbofiiЉm..............","...............ЉЎЋЋffddd..............","...............ЅВЋЌbb.................","..............ВЅЋЌА...................",".............ІЅЋЌА....................","............АЁЃЌЈ.....................","............ЁЎАЂ......................",".............АЎЈЂА....................","...........А.АЁЃЈЌА...................","......................................"]},{"top":30,"rows":["...................opp................","................Ў.iibiqb..............","..............ЀЈЎАiildilfcj...........","............ЈЋЁЈЈАqllllllqqmp.........","............ІАЋЋЃЈqsfliljoqqc.........",".............АЅЋЋЈЁqsofposidm.........",".............ЁЅЎЋЋЋ...uoilicl.........","..............ЇЅЋЋЃІ..jolmif..........","..............АЁВЋААІ.flml............","...............ЏЉЎААЉflmi.............","...............ЏЎВАЏfdliq.............","..............ЁЎЈЈЂЁbcdsmq............",".............ЉВЋЋЈЈbqofdd.............",".............ЅЋЋЌЃЁ..bh...............","...........ЅЅЋЋЈЈ..q..................","..........ЁЁЃЌЈА......................","..........ЁЎАЂ........................","...........АЎЈЂА......................",".........А.АЁЃЈЌА.....................","......................................"]}],"runBob":[-3,-3,-4,-5,-5,-5,-5,-5,-3,-3,-4,-5,-5,-5,-5,-5]},
    droideka: {"height":42,"pal":{"a":"#372b27","b":"#7c4b35","c":"#a76a4b","d":"#d1966a","e":"#c7865c","f":"#4c2f28","g":"#d8a47c","h":"#62362f","i":"#91563b","j":"#443e44","k":"#8b6854","l":"#655046","m":"#bda189","n":"#967b66","o":"#6c6461","p":"#a09993","q":"#7f7472","r":"#c0b9b3","s":"#56453d","t":"#262120","u":"#ee786e","v":"#b67757","w":"#c9ad94","x":"#b6ab9d","y":"#868484","z":"#7d865d","A":"#5b585b","B":"#a4a4a4","C":"#4b4b52","D":"#755b4c"},"rows":["..............aaaaaa...................","...........abbbbcaabfaa................",".........aadaaaaaaaabffa...............","........adaaajajaaa..abdaa.............",".......aaaaaalaaa.....aafca............","......aaaaaaaaaaaaa...accccca..........",".....abaaaaajanalaa...alcffcca.........",".....aaaaaajlllmaaa....aloadccq........",".....aaaaaaalallaa......aaaracfra......","....aaaaaaigtsltlma...abaa.aua.........","....caaaaccdaamaaaaaanmaaa..aa.........","....bafaabtaattakakaaaakai...a.........","...abafaabakaaktkakaaktjaaa...aa.......","...abafaabbjttaaaakaaaajaaa............","...abafaahjjtjatsmkaaajjaa.............","...abafaaajkajttklkaa..aka.............","....baffalkxtattajla..tjksa............",".....b.faaaxtjjj......taaaw............","......tjakaakssjt.....taaata...........",".....tttakfttatot.b...t.akttttttttt....",".....ttzaalzttayjtafa.j.alkttttttopjttt",".....t.aamaattooltafb..jzalattttttojjoo",".....t.aflltttttttttaa.ttjtoajjjxptttt.","......tffttAAoooooaxCxt....jttjtjj.....",".......jjftjtjjjjjttatt................","........faaalabbtlDDca.................","......m.taafabbbaaaabaaaaa.............",".....alakkafbbbamacabaokak.............","....aklakjafabblfbbabakkafka...........","...allDaaabffffanfbaaaljllla...........","..alllla...bfffalmaa...aakllka.........",".aklkja.....aaffkaa......alkaa.........",".klka..........akka........akk.........","alaa............aoa.........ala........","akla...........awha.........alk........","aaa.............laa.........aaa........","aala............aa..........alfa.......","ala.............lk...........aka.......","al..............lk...........aa........",".l..............lk...........aa........",".la.............fa...........a.........","................aa....................."],"muzzle":[22,-21],"cx":15,"hip":29},
    ball: {"height":30,"pal":{"a":"#483933","b":"#ae664a","c":"#d4825d","d":"#7b4942","e":"#c1b38a","f":"#ffbf8c","g":"#e2c39a","h":"#574f54","i":"#be9273","j":"#7a6254","k":"#c27454","l":"#f9ccad","m":"#f8a174","n":"#92705e","o":"#96584a","p":"#603c37","q":"#ffe2c1","r":"#897774","s":"#e9d1c8","t":"#a68066","u":"#313137","v":"#ff8792","w":"#ff9fa6","x":"#a2a777","y":"#d3d3d3"},"rows":[".............aabaacdd.............","...........abccccdcccdc...........",".........abbfffffdccccdcc.........",".......aafaaaaaaaaafffccdd........","......abaaaaaaaaaaaaaffffdc.......","......baaaaaaiaaaaaa.aafffdf......",".....aaaaaahjajiaajaabaaccfdf.....","....acaaaacaaaajaaaafcaafcbffc....","....aaaaaccfahjajaiadccaafccdf....","...aaaaaaafaigaajgaaabfcoafccdb...","...aaapabafaaaeaahdaaasfbafccdc...","...aaaaabbaaaaaihggiaaasfoaccdd...","..acaaaabahhatjjaidiaaaaadddccd...","..acaaaaaajuhaaaaiaaaaa.aaafccd...","..acaaaajgauhujaaiiahaa.a.afccdb..","..acaaaunhauuuuaaajahjaahaafcbdb..","..acaauuhjuuhuuaaaaaajaaaaafbbd...","..acuuuaiahuuuu...huaaaaaaafbbd...","...auhaaaauhuhhubbaaihhaiaabbbd...","...auhaiijuuuuuuuuugnihgadabbba...","...auuaaigurryrarrrunajjlaaccaa...","....auhhhuuhhhhahhuhuhjjiacbbb....","....aiuuuauuuuuuuuudaaajiaoooa....",".....adapaaarudaajidaaaaacooo.....","......djaapabbaddaaoaaiiaooa......","......aaiappbbadiaooajiaado.......",".......aaaapbbbiadbaadiaaa........",".........aadppppppdaaaddd.........","...........aopppppaaadd...........",".............aapaadoo............."],"cx":17},
  };

  // ---- droid rendering ----
  const trooperMarks={cw_phase1:['#e9e9ee','#a9abb3'],cw_trooper:['#2f6cc0','#1d4482'],cw_support:['#e08a2a','#9c5a17'],cw_scout:['#4f9a58','#2e6236'],cw_grenadier:['#d0453a','#8c2a25'],cw_shield:['#d9b429','#8a6f10'],cw_p1_shield:['#d9b429','#8a6f10'],cw_p1_support:['#e08a2a','#9c5a17'],cw_p1_scout:['#4f9a58','#2e6236'],cw_p1_grenadier:['#d0453a','#8c2a25']};
  const PLATE=1100;
  function isTrooper(unit){return !!trooperMarks[unitKey(unit)];}
  function artName(unit) {
    const key=unitKey(unit);
    return trooperMarks[key]?(droidArt[key]?key:'clone'):key==='cw_super_droid'?'b2':key==='cw_droid_sniper'?'sniper':key==='cw_droideka'?'droideka':key==='cw_commando_droid'?'b3':'b1';
  }
  function droidSprite(unit){return droidArt[artName(unit)];}

  const lostShare=unit=>unit.cwMax&&unit.hp<unit.cwMax?1-Math.max(0,unit.hp)/unit.cwMax:0;
  // Three breaking points; each tears a ragged bite out of the silhouette
  const BREAKS=[.3,.55,.78];
  function bitesFor(unit,sprite,rows) {
    const lost=lostShare(unit), count=BREAKS.filter(limit=>lost>limit).length;
    if(!count)return [];
    let edges=sprite.edges;
    if(!edges){
      edges=sprite.edges=[];
      rows.forEach((text,y)=>[...text].forEach((c,x)=>{if(c!=='.'&&y>3&&(text[x-1]==='.'||text[x+1]==='.'||x===0))edges.push([x,y]);}));
    }
    return Array.from({length:count},(_,i)=>edges[(unit.id*31+i*Math.floor(edges.length/3+7))%edges.length]).filter(Boolean);
  }
  const bitten=(bites,col,row,size)=>bites.some(([x,y])=>Math.abs(col-x)+Math.abs(row-y)<size+((col*7+row*3)&1));

  function breakOff(put,unit,t,sprite,rows,bites,ox,oy) {
    bites.forEach(([x,y],i)=>{
      put(x+ox,y+oy,1,2,'#2a1d18');
      if(Math.floor(t*11+i*3+unit.id)%5<2)put(x+ox+(i&1?1:-1),y+oy,1,1,'#ffd27a');
    });
  }

  // Damage builds up: dents first, then smoke, then fire and short circuits
  function battleDamage(put,unit,t,sprite,rows,ox,oy) {
    if(!unit.cwMax||!(unit.hp<unit.cwMax))return;
    const lost=1-Math.max(0,unit.hp)/unit.cwMax;
    let spots=sprite.spots;
    if(!spots){
      spots=sprite.spots=[];
      rows.forEach((text,y)=>[...text].forEach((c,x)=>{
        if(c!=='.'&&text[x+1]&&text[x+1]!=='.'&&text[x-1]&&text[x-1]!=='.'&&rows[y+1]?.[x]!=='.'&&y>2)spots.push([x,y]);
      }));
    }
    if(!spots.length)return;
    const count=Math.min(7,Math.ceil(lost*8));
    for(let i=0;i<count;i++){
      const [x,y]=spots[(unit.id*13+i*(spots.length/7|1)*3+i*i*7)%spots.length];
      const px=x+ox, py=y+oy;
      put(px-1,py-1,4,3,'#2a1a14');put(px,py-2,2,1,'#2a1a14');put(px,py,2,1,'#0d0a09');
      put(px-2,py,1,1,'#5a3a26');put(px+3,py+1,1,1,'#5a3a26');
      if(i%2===0)put(px,py,1,1,Math.floor(t*9+i)%3?'#ff7a26':'#ffd27a');
    }
    if(lost>.45){
      const [x,y]=spots[(unit.id*7)%spots.length];
      for(let i=0;i<4;i++){
        const rise=(t*11+i*6)%24, size=rise<12?2:1;
        put(x+ox+Math.round(Math.sin(t*3+i*2)*(1+rise*.14)),y+oy-Math.round(rise),size,size,rise<8?'#45413c':rise<16?'#66635d':'#8a877f');
      }
    }
    if(lost>.7){
      const [x,y]=spots[(unit.id*29+5)%spots.length], beat=Math.floor(t*14+unit.id);
      put(x+ox-1,y+oy-1-(beat&1),3,2+(beat&1),'#e85a1c');put(x+ox,y+oy-2-(beat%3),1,2,'#ffc23c');
      if(beat%7<2){put(x+ox+3,y+oy-3,1,1,'#bfe8ff');put(x+ox-3,y+oy+2,1,1,'#bfe8ff');put(x+ox+1,y+oy-4,1,2,'#e8f8ff');}
    }
  }

  // Draws rows of indexed pixels. move(col,row) may shift single pixels.
  function blit(rows, pal, put, ox, oy, move) {
    for(let row=0;row<rows.length;row++){
      const text=rows[row];
      let start=0, key='.', px=0, py=0;
      for(let col=0;col<=text.length;col++){
        let next=text[col]??'.';
        let shift=next!=='.'&&move?move(col,row):[0,0];
        if(!shift){next='.';shift=[0,0];}
        const [dx,dy]=shift;
        if(next===key&&dx===px&&dy===py)continue;
        if(key!=='.')put(start+ox+px,row+oy+py,col-start,1,pal[key]);
        start=col;key=next;px=dx;py=dy;
      }
    }
  }

  const shotAge=(unit,t)=>unit.cwShot!=null&&t>=unit.cwShot?t-unit.cwShot:Infinity;
  function hurtAge(unit,t) {
    const last=Math.max(unit.cwHurt??-Infinity,unit.cwHot?.at(-1)?.t??-Infinity);
    return t>=last?t-last:Infinity;
  }
  const kickAt=age=>age<.05?3:age<.09?2:age<.15?1:0;

  function disc(put,x,y,r,c) {
    for(let dy=-r;dy<=r;dy++){const half=Math.floor(Math.sqrt(r*r-dy*dy)+.3);put(x-half,y+dy,half*2+1,1,c);}
  }
  function ring(put,x,y,r,c) {
    const n=Math.max(12,r*5);
    for(let i=0;i<n;i++)put(Math.round(x+Math.cos(i*6.283/n)*r),Math.round(y+Math.sin(i*6.283/n)*r*.8),1,1,c);
  }
  // Ground dust thrown up by a step, a landing or a rolling shell
  function dust(put,x,age,size) {
    if(age<0||age>=1)return;
    const spread=Math.round(age*5*size), rise=Math.round(age*3*size);
    const c=age<.35?'#c9b68a':age<.7?'#aa9b75':'#8f8766';
    put(x-spread-1,-1-rise,age<.6?2:1,age<.5?2:1,c);
    put(x+spread,-1-Math.round(rise*.6),age<.6?2:1,1,c);
    if(age<.6)put(x-Math.round(spread*.4),-2-rise,1,1,'#d8c79c');
  }

  function muzzleFlash(put,x,y,age) {
    if(age<.045)put(x-7,0,13,1,'#e8a066');
    if(age>=.07&&age<.42){
      const p=(age-.07)/.35, c=p<.4?'#b9b4aa':p<.7?'#99968d':'#85837a';
      put(x+Math.round(p*3),y-1-Math.round(p*8),p<.6?2:1,p<.6?2:1,c);
      put(x+2+Math.round(p*6),y-Math.round(p*5),1,1,c);
    }
    if(age<.045){put(x,y-2,3,5,'#ff5a32');put(x+3,y-1,3,3,'#ff5a32');put(x+6,y,3,1,'#ff8a50');put(x+1,y-1,3,3,'#fff0b8');}
    else if(age<.09){put(x,y-1,3,3,'#ff6a3c');put(x+3,y,2,1,'#ffb070');put(x,y,2,1,'#fff0b8');}
  }

  // Sparks fly from the point of the last impact and fall.
  function sparks(put,unit,t,height,floor) {
    const age=hurtAge(unit,t);
    if(age>.4)return;
    const mark=unit.cwHot?.at(-1);
    const x=mark?Math.round(mark.x):1, y=floor-Math.round(height*(mark?Math.max(.25,Math.min(.85,mark.fromFeet)):.6));
    if(age<.07){put(x-2,y-1,5,3,'#ff9a2a');put(x-1,y-2,3,5,'#ffb845');put(x-1,y-1,3,3,'#fff6c8');}
    const seed=unit.id*7+Math.floor((t-age)*60);
    ring(put,x,y,2+Math.round(age*22),age<.1?'#ffd27a':age<.18?'#e0742f':null);
    for(let i=0;i<4;i++){
      const vx=((seed+i*53)%40)-20, cy=Math.min(-1,y+110*age*age-(18+i*5)*age);
      put(Math.round(x+vx*age),Math.round(cy),1,1,i&1?'#6d665c':'#b9ab8c');
    }
    for(let i=0;i<12;i++){
      const angle=(seed+i*97)%628/100, speed=22+(seed*(i+3))%31;
      const sx=x+Math.cos(angle)*speed*age, sy=y+Math.sin(angle)*speed*age*.7+120*age*age-14*age;
      put(Math.round(sx),Math.round(sy),age<.18?2:1,1,age<.12?'#fff1a8':age<.26?'#ffa030':'#b8482a');
    }
  }

  // Scorch marks stay on the armour, placed on the sprite itself.
  function scorch(put,unit,t,height) {
    for(const mark of unit.cwHot||[]){
      const age=t-mark.t, x=Math.round(mark.x*.8), y=-Math.round(height*Math.max(.3,Math.min(.8,mark.fromFeet)));
      if(age<.3){put(x-2,y-1,5,4,'#ff8725');put(x-1,y,3,2,'#fff4ab');}
      else{put(x-2,y,4,2,age<1?'#a13c24':'#2b1d1c');put(x-1,y-1,2,1,'#2b1d1c');}
    }
  }

  function shudder(unit,t) {
    const age=hurtAge(unit,t);
    return age<.24?[-3,-2,2,-1,1,0][Math.min(5,Math.floor(age/.04))]:0;
  }

  function marchingMuzzle(unit) {
    const sprite=droidSprite(unit),j=unit.j;
    const floor=chassisGround??Math.max(j.fF[1],j.fN[1]);
    if(isTrooper(unit)&&unit.cwMuzzle)return unit.L2W((chassisCenter??j.hip[0])+unit.dir*unit.cwMuzzle[0],floor+unit.cwMuzzle[1]);
    const [dx,dy]=sprite.muzzle;
    return unit.L2W((chassisCenter??j.hip[0])+unit.dir*dx,floor+dy+(unit.stance==='stand'?0:sprite.kneelDrop||0));
  }

  const palCache={};
  function whitePal(name,sprite) {
    return palCache['w'+name]||(palCache['w'+name]=Object.fromEntries(Object.entries(sprite.pal).map(([k,v])=>
      [k,'#'+[1,3,5].map((i,n)=>Math.round(parseInt(v.slice(i,i+2),16)*.5+[255,243,214][n]*.5).toString(16).padStart(2,'0')).join('')])));
  }
  function burntPal(name,sprite) {
    return palCache['b'+name]||(palCache['b'+name]=Object.fromEntries(Object.entries(sprite.pal).map(([k,v])=>
      [k,'#'+[1,3,5].map(i=>Math.round(parseInt(v.slice(i,i+2),16)*.72).toString(16).padStart(2,'0')).join('')])));
  }

  // Extra life and damage for the tank, painted over the hull
  function tankEffects(rect,color,base,unit,t) {
    const put=(x,y,w,h,c)=>{const from=Math.max(-47,x),to=Math.min(47,x+w);if(to>from)rect(null,from,base+y,to-from,h,color(c),false);};
    unit.dirty=true;
    unit.cwMax=Math.max(unit.cwMax||0,unit.hp);
    for(const x of [-15,8]){const n=Math.floor(t*19+x+unit.id)%3;put(x+1,-2+n,4,1,'#ff8a50');put(x+2,n,2,1,'#c24a2a');}
    if(Math.abs(unit.gsp||unit.vx3||0)>.4)for(let i=0;i<3;i++)dust(put,-26-i*5,(t*2.2+i/3)%1,1.8);
    if(unit.mflash>0){disc(put,23,-19,4,'#ff8a50');disc(put,23,-19,2,'#fff6cf');}
    const lost=lostShare(unit);
    const holes=[[-12,-13],[9,-11],[-3,-22],[15,-13],[-19,-9]];
    for(let i=0;i<Math.ceil(lost*holes.length);i++){
      const [x,y]=holes[i];
      put(x-2,y-1,6,4,'#2a1a14');put(x-1,y,3,2,'#0d0a09');put(x+4,y+2,2,1,'#5a3a26');
      if(lost>.55){const n=Math.floor(t*13+i*5)%3;put(x-1,y-3-n,3,3+n,'#e85a1c');put(x,y-2-n,1,2,'#ffc23c');}
    }
    if(lost>.3)for(let i=0;i<6;i++){
      const rise=(t*13+i*7)%36, size=rise<14?4:rise<26?3:2;
      put(-8+Math.round(Math.sin(t*3+i)*(2+rise*.12)),-28-Math.round(rise),size,size,rise<10?'#3f3b36':rise<24?'#625f59':'#85827a');
    }
    sparks(put,unit,t,26,0);
  }

  const fighterArt={cw_xwing:'xwing',cw_tie:'tie',cw_isd:'isd',cw_rebel_cruiser:'rebel',cw_aat:'aat',cw_atte:'atte',cw_atst:'atst',cw_atat:'atat'};
  const kindOf=unit=>{const s=droidArt[fighterArt[unitKey(unit)]];return !s.ground?'fighter':s.legs4?'walker':'tank';};
  function driveArmor(unit,dt,aimAndFire,everyone,phase) {
    unit.mflash=Math.max(0,(unit.mflash||0)-dt);unit.recoil=Math.max(0,(unit.recoil||0)-8*dt);
    if(phase==='deploy')return unit.ret(0,0,null);
    // the game would fire from between the feet of a machine it has not drawn yet
    const art=droidArt[fighterArt[unitKey(unit)]];
    if(art?.ground){
      const at=g=>[48+unit.dir*(g[0]-art.cx),85-art.height+g[1]];
      unit._muz=at(art.guns[0]);
      unit._muz2=at(art.guns[1]);
    }
    const foe=aimAndFire(unit,dt,null), speed=3*unit.spd, size=unit.T.build.rad;
    // room around every hull, friend or enemy
    let px=0,pz=0;
    for(const other of everyone){
      if(other===unit||!other.alive||other.gone||!other.T.vehicle||other.T.hover)continue;
      const dx=unit.x-other.x, dz=unit.z-other.z, d=Math.hypot(dx,dz)||.01;
      const room=(size+(other.T.build?.rad||2))*2.6+4;
      if(d>=room)continue;
      const push=(room-d)/room;
      // head-on they would only stop against each other: both also give way to their own right
      px+=dx/d*push-dz/d*push*.6;pz+=dz/d*push+dx/d*push*.6;
    }
    const crowd=Math.hypot(px,pz);
    if(!foe){
      if(crowd>.05)return unit.ret(px/crowd*speed*.6,pz/crowd*speed*.6,Math.atan2(pz,px));
      return unit.ret(0,0,null);
    }
    const dx=foe.x-unit.x, dz=foe.z-unit.z, range=Math.hypot(dx,dz)||.01, face=Math.atan2(dz,dx);
    const want=Math.min(unit.T.stand||70,110)*(.75+(unit.id%5)*.09), near=Math.max(24,want*.55);
    if(crowd>.12)return unit.ret(px/crowd*speed*.8,pz/crowd*speed*.8,face);
    if(range>want)return unit.ret(dx/range*speed,dz/range*speed,face);
    if(range<near)return unit.ret(-dx/range*speed*.7,-dz/range*speed*.7,face);
    // in range but silent for a while: someone is in the way, shift sideways
    if(unit.cwArmorShot!==unit.lastShotT){unit.cwArmorShot=unit.lastShotT;unit.cwQuiet=0;}
    unit.cwQuiet=(unit.cwQuiet||0)+dt;
    if(unit.cwQuiet>3.5){
      const side=(unit.id+Math.floor(unit.cwQuiet/6))&1?1:-1;
      return unit.ret(-dz/range*side*speed*.7,dx/range*side*speed*.7,face);
    }
    return unit.ret(0,0,face);
  }

  // ---------- the title picture gives way to the battle ----------
  (function intro() {
    if(typeof document==='undefined'||typeof setTimeout!=='function'||typeof window==='undefined')return;
    const card=document.getElementById?.('cwIntro');
    if(!card?.classList)return;
    const shown=performance.now();
    card.addEventListener('animationend',event=>{
      if(event.target===card&&!event.pseudoElement)card.remove();
    });
    const wait=()=>{
      const age=performance.now()-shown;
      const ready=!document.body.classList.contains('booting')&&!window.__tb?.state?.()?.g;
      if(age>=25000||age>=9800&&ready){
        requestAnimationFrame(()=>requestAnimationFrame(()=>card.classList.add('leave')));
      }else setTimeout(wait,100);
    };
    wait();
  })();

  // ---------- first-person fighter controls ----------
  const pilot={
    unit:null,held:new Set(),trigger:false,want:false,next:false,roll:false,chase:false,
    yaw:0,pitch:0,motionX:0,motionY:0,lock:null,render:null,hud:null,n:null,lostAt:null
  };
  const pilotKeys=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyR','KeyF','Space','ShiftLeft','ShiftRight','KeyC','KeyX']);
  const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
  const PILOT_BOOST=1.25, MAX_PITCH=.46, MOUSE_RATE=.0028, PILOT_AIM_RANGE=90;
  const cockpitOpen=()=>typeof window!=='undefined'&&window.__cwSpace&&!window.__cwTitle;
  const pilotable=(u,player)=>u!==player&&u.alive&&!u.gone&&!u.cwDocked&&u.cwFly&&flight[unitKey(u)]&&!flight[unitKey(u)].big;

  function clearPilotInput() {
    pilot.held.clear();pilot.trigger=false;pilot.roll=false;pilot.motionX=pilot.motionY=0;
  }
  function releaseStick(keepLock=false) {
    const unit=pilot.unit;
    pilot.unit=null;pilot.render=null;pilot.lostAt=null;
    clearPilotInput();
    if(unit?.cwPiloted){
      unit.hp/=PILOT_BOOST;unit.cwMax/=PILOT_BOOST;unit.cwPiloted=false;
      if(unit.cwFly)delete unit.cwFly.pitch;
    }
    if(!keepLock&&pilot.lock&&document.pointerLockElement===pilot.lock)document.exitPointerLock();
    if(!keepLock)pilot.lock=null;
  }
  function takeStick(unit) {
    releaseStick(true);
    pilot.unit=unit;
    const path=unit.cwFly;
    path.pitch??=0;
    pilot.yaw=path.h;pilot.pitch=path.pitch;
    unit.cwFloor??=unit.y-6;
    path.alt=unit.y-unit.cwFloor;
    unit.cwRollAt=-Infinity;
    unit.cwMax=Math.max(unit.hp,unit.cwMax||0)*PILOT_BOOST;
    unit.hp*=PILOT_BOOST;unit.cwPiloted=true;
  }
  function lockPilotMouse() {
    if(document.pointerLockElement)return;
    const target=document.getElementById('hud');
    if(!target?.requestPointerLock)return;
    pilot.lock=target;
    try{target.requestPointerLock()?.catch(()=>{});}catch{}
  }
  function pilotKey(code,down,repeat=false) {
    if(!cockpitOpen())return false;
    if(code==='KeyV'||code==='Escape'&&(pilot.unit||pilot.want)){
      if(down&&!repeat){
        if(pilot.unit||pilot.want){pilot.want=pilot.next=false;releaseStick();}
        else pilot.want=true;
      }
      return true;
    }
    if(!pilot.unit)return false;
    if(code==='KeyN'){if(down&&!repeat)pilot.next=true;return true;}
    if(code==='KeyB'){if(down&&!repeat)pilot.chase=!pilot.chase;return true;}
    if(!pilotKeys.has(code))return false;
    if(down)pilot.held.add(code);else pilot.held.delete(code);
    if(code==='KeyC'&&down&&!repeat)pilot.roll=true;
    return true;
  }
  if(typeof window!=='undefined'&&window.addEventListener&&!window.__cwPilot){
    window.__cwPilot={key:pilotKey,state:()=>pilot};
    const swallow=e=>{e.preventDefault();e.stopImmediatePropagation();};
    for(const type of ['keydown','keyup'])window.addEventListener(type,e=>{
      if(!pilotKey(e.code,type==='keydown',e.repeat))return;
      if(type==='keydown'&&e.code==='KeyV'&&pilot.want&&!e.repeat)lockPilotMouse();
      swallow(e);
    },true);
    window.addEventListener('pointermove',e=>{
      if(!pilot.unit||!pilot.lock||document.pointerLockElement!==pilot.lock)return;
      pilot.motionX+=e.movementX;pilot.motionY+=e.movementY;
      swallow(e);
    },true);
    for(const type of ['pointerdown','pointerup','mousedown','mouseup','click','contextmenu','wheel'])window.addEventListener(type,e=>{
      if(!pilot.unit)return;
      if(e.button===0&&type==='pointerdown'){pilot.trigger=true;lockPilotMouse();}
      if(e.button===0&&type==='pointerup')pilot.trigger=false;
      swallow(e);
    },{capture:true,passive:false});
    window.addEventListener('blur',clearPilotInput);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)clearPilotInput();});
    document.addEventListener('pointerlockchange',()=>{
      if(pilot.lock&&document.pointerLockElement!==pilot.lock){
        pilot.lock=null;pilot.want=pilot.next=false;releaseStick();
      }
    });
  }
  function seatPilot(all,now,player) {
    if(pilot.n!==now.n){
      if(pilot.n!==null){releaseStick();pilot.want=false;}
      pilot.next=false;pilot.n=now.n;
    }
    if(!cockpitOpen()||now.phase!=='fight'){
      if(pilot.unit)releaseStick();
      return;
    }
    const previous=pilot.unit;
    const dead=previous&&(!previous.alive||previous.gone);
    if(dead)pilot.lostAt??=now.t;
    const replace=dead&&now.t-pilot.lostAt>=1.15;
    if(!pilot.want&&!pilot.next&&!replace)return;
    const ready=all.filter(u=>pilotable(u,player)).sort((a,b)=>a.team-b.team||a.id-b.id);
    const team=previous?.team??ready[0]?.team;
    const squad=ready.filter(u=>u.team===team);
    const next=squad[(squad.indexOf(previous)+1)%squad.length];
    if(next&&next!==previous){takeStick(next);pilot.want=false;}
    else if(replace)releaseStick();
    pilot.next=false;
  }
  function steerByHand(unit,craft,p,t,dt,area,shoot,weapons) {
    const held=code=>pilot.held.has(code);
    const turn=Number(held('KeyD')||held('ArrowRight'))-Number(held('KeyA')||held('ArrowLeft'));
    const climb=Number(held('ArrowUp')||held('KeyR'))-Number(held('ArrowDown')||held('KeyF'));
    pilot.yaw=wrap(pilot.yaw+clamp(pilot.motionX,-240,240)*MOUSE_RATE+turn*craft.turn*.6*dt);
    pilot.pitch=held('KeyX')?0:clamp(pilot.pitch-clamp(pilot.motionY,-240,240)*MOUSE_RATE+climb*1.35*dt,-MAX_PITCH,MAX_PITCH);
    pilot.motionX=pilot.motionY=0;
    const turnSpeed=clamp(wrap(pilot.yaw-p.h)*8,-craft.turn,craft.turn);
    p.w+=(turnSpeed-(p.w||0))*(1-Math.exp(-14*dt));
    p.h=wrap(p.h+p.w*dt);
    p.pitch+=(pilot.pitch-p.pitch)*(1-Math.exp(-10*dt));
    const boost=held('ShiftLeft')||held('ShiftRight');
    p.throttle=boost?1.5:held('KeyW')?1.22:held('KeyS')?.58:1;
    const speed=craft.speed*p.throttle;
    p.v+=(speed-p.v)*(1-Math.exp(-2.8*dt));
    const horizontal=p.v*Math.cos(p.pitch);
    p.vx=Math.cos(p.h)*horizontal;p.vz=Math.sin(p.h)*horizontal;
    p.x=clamp(p.x+p.vx*dt,-area.x+6,area.x-6);
    p.z=clamp(p.z+p.vz*dt,area.cz-area.z+6,area.cz+area.z-6);
    p.alt=clamp(p.alt+p.v*Math.sin(p.pitch)*dt,2,30);
    unit.x=unit.rx=p.x;unit.z=unit.rz=p.z;
    unit.vx3=p.vx;unit.vz3=p.vz;
    unit.y=unit.ry=unit.cwFloor+p.alt;
    unit.face=unit.hull=p.h;unit.cwBank=p.w;unit.cd1=unit.cd2=99;
    if(pilot.roll&&t-unit.cwRollAt>=.9)unit.cwRollAt=t;
    pilot.roll=false;
    p.reload=Math.max(0,(p.reload||0)-dt);
    const weapon=weapons?.[unit.T.main];
    if(p.reload>0||!(pilot.trigger||held('Space'))||!weapon||!shoot)return;
    p.reload=.13;
    const range=PILOT_AIM_RANGE, aim=range*Math.cos(p.pitch);
    const mark={x:p.x+Math.cos(p.h)*aim,z:p.z+Math.sin(p.h)*aim,y:unit.y+.55*(unit.sc||1)+range*Math.sin(p.pitch),bodyH:()=>0};
    for(const side of [1,-1])bolt(unit,mark,{...weapon,spread:.002},shoot,2,side,null);
    unit.lastShotT=t;unit.mflash=.05;
  }
  function updateFighterPose(view,unit,now) {
    const path=unit.cwFly;
    const x=path?.x??unit.x,z=path?.z??unit.z,yaw=path?.h??unit.face??0;
    const y=unit.y+.55*(unit.sc||1);
    const bank=clamp((unit.cwBank||0)*.35,-.65,.65);
    if(!view||view.path!==path)return {path,x,y,z,yaw,pitch:path?.pitch??0,bank,now};
    const dt=clamp(now-view.now,0,.1);
    const blend=1-Math.exp(-23*dt), lastY=view.y;
    view.x+=(x-view.x)*blend;view.y+=(y-view.y)*blend;view.z+=(z-view.z)*blend;
    view.yaw=wrap(view.yaw+wrap(yaw-view.yaw)*blend);
    const pitch=path?.pitch??clamp(Math.atan2(view.y-lastY,Math.max(1,path?.v||0)*dt),-.4,.4);
    view.pitch+=(pitch-view.pitch)*(1-Math.exp(-12*dt));
    view.bank+=(bank-view.bank)*(1-Math.exp(-12*dt));
    view.now=now;
    return view;
  }
  function pilotCamera(camera,now) {
    showPilotHud(now);
    const unit=pilot.unit;
    if(!cockpitOpen()){
      if(unit||pilot.want){pilot.want=false;releaseStick();}
      return false;
    }
    if(!unit?.cwFly)return false;
    const view=pilot.render=updateFighterPose(pilot.render,unit,now);
    const cos=Math.cos(view.pitch), fx=Math.cos(view.yaw)*cos, fy=Math.sin(view.pitch), fz=Math.sin(view.yaw)*cos;
    camera.up.set(0,1,0);
    if(pilot.chase){
      const size=SHIP[unitKey(unit)][1], distance=size*1.7;
      camera.position.set(view.x-fx*distance,view.y-fy*distance+size*.48,view.z-fz*distance);
      camera.lookAt(view.x+fx*PILOT_AIM_RANGE,view.y+fy*PILOT_AIM_RANGE,view.z+fz*PILOT_AIM_RANGE);
    }else{
      camera.position.set(view.x+fx*.65,view.y+.34+fy*.65,view.z+fz*.65);
      camera.lookAt(camera.position.x+fx,camera.position.y+fy,camera.position.z+fz);
    }
    camera.updateMatrixWorld();
    return true;
  }
  function showPilotHud(now) {
    if(typeof document==='undefined'||!document.body?.appendChild)return;
    let hud=pilot.hud;
    if(!hud){
      if(!cockpitOpen())return;
      hud=pilot.hud=document.createElement('div');
      hud.id='cw-cockpit';
      hud.innerHTML='<div class="cw-cabin"></div><div class="cw-reticle"></div>'+
        '<div class="cw-instruments" role="group" aria-label="Flight instruments">'+
        '<div class="cw-flight-bank"><div class="cw-gauge cw-speed"><span>SPD</span><strong></strong><i aria-hidden="true"></i></div>'+
        '<div class="cw-gauge cw-alt"><span>ALT</span><strong></strong><i aria-hidden="true"></i></div></div>'+
        '<div class="cw-flight-core"><div class="cw-heading"><span>HDG</span><strong></strong></div>'+
        '<div class="cw-flight-status"><span class="cw-thrust"></span><span class="cw-charge"></span></div></div>'+
        '<div class="cw-flight-bank cw-integrity"><div class="cw-gauge cw-hull"><span>HULL</span><strong></strong><i aria-hidden="true"></i></div></div>'+
        '</div><div class="cw-flight-help"></div>';
      document.body.appendChild(hud);
      pilot.instruments={
        speed:hud.querySelector('.cw-speed'),alt:hud.querySelector('.cw-alt'),hull:hud.querySelector('.cw-hull'),
        heading:hud.querySelector('.cw-heading strong'),thrust:hud.querySelector('.cw-thrust'),charge:hud.querySelector('.cw-charge')
      };
    }
    const open=cockpitOpen(), unit=pilot.unit;
    hud.hidden=!open;
    hud.dataset.ship=open&&unit?(unitKey(unit)==='cw_tie'?'tie':'xwing'):'';
    hud.dataset.view=pilot.chase?'chase':'cockpit';
    if(open&&unit?.cwFly&&(unit!==pilot.lastReadoutUnit||now>=(pilot.nextReadout??0))){
      pilot.lastReadoutUnit=unit;pilot.nextReadout=now+.04;
      const path=unit.cwFly, instruments=pilot.instruments;
      const hull=clamp(unit.hp/(unit.cwMax||1),0,1), altitude=clamp(path.alt??unit.y-unit.cwFloor,0,30);
      const speed=clamp(path.v/(flight[unitKey(unit)].speed*1.5),0,1);
      setFlightGauge(instruments.speed,Math.round(path.v),speed);
      setFlightGauge(instruments.alt,Math.round(altitude),altitude/30);
      setFlightGauge(instruments.hull,Math.round(hull*100)+'%',hull);
      instruments.hull.classList.toggle('critical',hull<.3);
      const heading=(Math.round(path.h*180/Math.PI)+360)%360;
      instruments.heading.textContent=String(heading).padStart(3,'0')+'°';
      instruments.thrust.textContent=path.throttle===1.5?'BOOST':path.throttle<1?'BRAKE':'THRUST';
      instruments.thrust.classList.toggle('active',path.throttle===1.5);
      instruments.charge.textContent=path.reload>.025?'CYCLING':'READY';
      instruments.charge.classList.toggle('active',path.reload>.025);
    }
    const hasMouse=pilot.lock&&document.pointerLockElement===pilot.lock;
    const hint=!open?'':!unit?(pilot.want?'Waiting for a fighter to launch':'V — take a fighter'):!unit.alive?'FIGHTER DOWN':
      (hasMouse?'LMB / Space — fire':'Click — capture mouse · Space — fire')+
      (pilot.chase?' · B — cockpit':' · B — chase view')+' · N — next · V / Esc — leave';
    if(hint!==pilot.hint){pilot.hint=hint;hud.querySelector('.cw-flight-help').textContent=hint;}
  }
  function setFlightGauge(gauge,text,fill) {
    gauge.children[1].textContent=text;
    gauge.style.setProperty('--cw-fill',fill.toFixed(3));
  }
  // Fleets fight only in open space, and only fleets fight there
  function titleEnd(setup) {
    const kept=setup?.cwTitle;
    if(typeof window!=='undefined')window.__cwTitle=false;
    if(!kept)return;
    Object.assign(setup,kept);delete setup.cwTitle;
  }
  function fleetRule(setup,roster,titling) {
    titleEnd(setup);
    // behind the main menu: one cruiser a side and their fighters, under the Death Star
    if(titling&&setup&&roster?.cw_rebels&&roster?.cw_empire){
      setup.cwTitle={armies:setup.armies,comps:setup.comps,map:setup.map,form:setup.form};
      Object.assign(setup,{armies:['cw_rebels','cw_empire'],comps:['cw_rebel_cruiser:1,cw_xwing:12','cw_isd:1,cw_tie:15'],map:'cw_space_deathstar',form:[null,null]});
      if(typeof window!=='undefined')window.__cwTitle=true;
      return;
    }
    const armies=setup?.armies;
    if(!armies)return;
    // custom armies count too: it is what they are made of that decides
    const fleet=key=>{const types=(roster?.[key]?.units||[]).filter(u=>u.count!==0);return key==='cw_rebels'||key==='cw_empire'||!!types.length&&types.filter(u=>flight[u.pkey||u.key]).length*2>=types.length;}, first=armies.find(fleet), space=/^cw_space/.test(setup.map||'');
    // soldiers on the ground cannot have a space map
    if(!first){if(space)setup.map=setup.cwAuto??'auto';delete setup.cwAuto;return;}
    if(!space){setup.cwAuto=setup.map;setup.map='cw_space';}
    const other=first==='cw_empire'?'cw_rebels':'cw_empire';
    setup.armies=armies.map(key=>fleet(key)?key:other);
  }

  // In space the camera keeps both fleets in the picture: [x, z, distance]
  function fleetView(units) {
    let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
    for(const u of units){
      if(!u.alive||u.gone||u.cwDocked)continue;
      x0=Math.min(x0,u.x);x1=Math.max(x1,u.x);z0=Math.min(z0,u.z);z1=Math.max(z1,u.z);
    }
    return x1<x0?null:[(x0+x1)/2,(z0+z1)/2,Math.max(95,Math.min(300,Math.max((x1-x0)*.95,(z1-z0)*1.5)+40))*(typeof window!=='undefined'&&window.__cwTitle?.78:1)];
  }

  // ---- a thrown generator raises a round shield: fire from outside stops at its skin ----
  const DOME={radius:4.8,life:15,strength:1800};
  let domes=[], domeMeshes=new Map();
  function deployDome(unit,x,z,now,battleId) {
    domes=domes.filter(d=>d.n===battleId&&now<d.until&&d.hp>0);
    if(domes.some(d=>Math.hypot(d.x-x,d.z-z)<d.radius))return false;
    domes.push({x,z,y:unit.y||0,from:[unit.x,unit.z],thrown:now,team:unit.team,n:battleId,born:now+.55,until:now+.55+DOME.life,hp:DOME.strength,radius:DOME.radius,hit:-1});
    return true;
  }
  function domeStops(target,shot,now,battleId) {
    const from=shot.sh;
    if(shot.kind!=='ball'||!from)return false;
    if(flight[unitKey(target)]?.big){
      if(!(target.cwShield>0))return false;
      target.cwShield-=(shot.dmin+shot.dmax)*.5;target.cwShieldHit=now;
      // where the bolt meets the bubble, seen from the ship
      const a=Math.atan2(from.z-target.z,from.x-target.x)-(target.face||0)+(Math.random()-.5)*1.3, up=Math.random()*.7-.1;
      const hits=target.cwShieldHits||(target.cwShieldHits=[]);
      hits.push([Math.cos(a)*Math.sqrt(1-up*up),up,Math.sin(a)*Math.sqrt(1-up*up),fleetTime()]);
      if(hits.length>8)hits.shift();
      if(target.cwShield<=0)target.cwShieldBroke=fleetTime();
      return true;
    }
    for(const dome of domes){
      if(dome.n!==battleId||now>=dome.until||dome.hp<=0||now-dome.born<.3)continue;
      if(Math.hypot(target.x-dome.x,target.z-dome.z)>dome.radius||Math.hypot(from.x-dome.x,from.z-dome.z)<=dome.radius)continue;
      dome.hp-=(shot.dmin+shot.dmax)*.5;dome.hit=now;
      return true;
    }
    return false;
  }
  // a glowing thing on its way, along an arc
  const flyers=new Map();
  function flyer(three,scene,owner,from,to,p,ground,color,size,height) {
    let mesh=flyers.get(owner);
    if(!mesh){
      mesh=new three.Mesh(new three.SphereGeometry(1,8,6),new three.MeshBasicMaterial({color,transparent:true,blending:three.AdditiveBlending,depthWrite:false,fog:false}));
      flyers.set(owner,mesh);scene.add(mesh);
    }
    p=Math.max(0,Math.min(1,p));
    mesh.position.set(from[0]+(to[0]-from[0])*p,ground+1.4+Math.sin(p*Math.PI)*height,from[1]+(to[1]-from[1])*p);
    mesh.scale.setScalar(size);mesh.updateMatrix();mesh.updateMatrixWorld(true);
    return mesh;
  }
  function dropFlyer(scene,owner) {
    const mesh=flyers.get(owner);
    if(mesh){scene.remove(mesh);flyers.delete(owner);}
  }
  // the nearest friendly shield a man could run to
  function domeFor(unit,now,battleId) {
    return domes.find(d=>d.n===battleId&&d.team===unit.team&&now>=d.born&&now<d.until&&d.hp>0&&Math.hypot(unit.x-d.x,unit.z-d.z)<16);
  }

  // ---- once in a long while a B2 loads a heavy charge that bursts where it lands ----
  let blasts=[];
  function powerShot(unit,target,now,battleId,lobbed) {
    const far=Math.hypot(target.x-unit.x,target.z-unit.z);
    blasts=blasts.filter(b=>b.n===battleId&&now<b.land+.6);
    if(lobbed){blasts.push({unit,n:battleId,from:[unit.x,unit.z],x:target.x,z:target.z,y:target.y||0,leave:now,land:now+.4+far/30,hit:false,power:110,radius:4,lob:true});return;}
    blasts.push({unit,n:battleId,from:[unit.x,unit.z],x:target.x,z:target.z,y:target.y||0,leave:now+.45,land:now+.45+far/70,hit:false});
    unit.cwShot=now+.45;
  }
  function stepBlasts(now,battleId,near) {
    for(const b of blasts){
      if(b.hit||b.n!==battleId||now<b.land)continue;
      b.hit=true;
      const radius=b.radius||4.5, power=b.power||90;
      for(const other of near(b.x,b.z,radius)){
        if(!other.alive||other===b.unit||other.team===b.unit.team&&!b.radius)continue;
        const dx=other.x-b.x, dz=other.z-b.z, d=Math.hypot(dx,dz)||.01;
        if(d<=radius)other.takeHit(b.unit,'chest',power*(1-d/(radius*1.6)),dx/d,dz/d,.9,true);
      }
    }
  }
  // ---- the commando droid's tricks: thrown sword, kick, living shield, grenade, last resort ----
  const busyUntil=(unit,t,kind,length,foe)=>{unit.cwDo={kind,start:t,end:t+length,foe,hit:false};unit.cwAnim=true;unit.dirty=true;};
  function freeCaptive(unit) {
    const held=unit.cwHold;
    if(held){held.cwHeldBy=null;unit.cwHold=null;}
  }
  function b3Tricks(unit,foe,t,k) {
    const dx=foe.x-unit.x, dz=foe.z-unit.z, range=Math.hypot(dx,dz)||.01, face=Math.atan2(dz,dx), soft=!foe.T.vehicle;
    const others=skip=>k.nearby(unit.x,unit.z,60,unit.team).filter(o=>o.team!==unit.team&&o.alive&&o!==skip)
      .sort((a,b)=>Math.hypot(a.x-unit.x,a.z-unit.z)-Math.hypot(b.x-unit.x,b.z-unit.z))[0];
    const shootAt=(target)=>{if(target&&unit.canShoot()&&k.canSee(unit,target)){k.setTarget(unit,target);k.attackAt(unit,target,Math.atan2(target.z-unit.z,target.x-unit.x));}};
    // ---- a man held in front of it ----
    const held=unit.cwHold;
    if(held){
      if(!held.alive||t>=unit.cwHoldUntil){
        if(held.alive){unit.cwSlash=t;held.takeHit(unit,'chest',400,Math.cos(unit.face),Math.sin(unit.face),1,true);}
        freeCaptive(unit);
      }else{
        const other=others(held), turn=other?Math.atan2(other.z-unit.z,other.x-unit.x):unit.face;
        held.x=held.rx=unit.x+Math.cos(turn)*1.1;held.z=held.rz=unit.z+Math.sin(turn)*1.1;held.face=turn;held.dirty=true;unit.dirty=true;
        shootAt(other);
        // edging backwards, always facing the guns
        return unit.ret(-Math.cos(turn)*.9,-Math.sin(turn)*.9,turn);
      }
    }
    const now=unit.cwDo;
    if(now&&t<now.end){
      const p=(t-now.start)/(now.end-now.start), target=now.foe;
      if(now.kind==='throw'){
        if(!now.hit&&p>=.5){
          now.hit=true;
          if(target.alive)target.takeHit(unit,'chest',130,(target.x-unit.x)/range,(target.z-unit.z)/range,1,true);
        }
        // shooting all the while, and closing in to meet the blade
        shootAt(target.alive?target:others());
        return unit.seek(target.x,target.z,2.4,face);
      }
      if(now.kind==='kick'){
        if(!now.hit&&p>=.4&&target.alive){
          now.hit=true;
          const ux=(target.x-unit.x)/range, uz=(target.z-unit.z)/range;
          target.takeHit(unit,'chest',35,ux,uz,.8,true);
          if(target.alive){target.goDown();target.kbx=ux*24;target.kbz=uz*24;}
          // whoever stands behind goes down with him
          for(const o of k.nearby(target.x+ux*3,target.z+uz*3,2.6,unit.team))if(o!==target&&o.alive&&o.team!==unit.team){o.takeHit(unit,'chest',15,ux,uz,.5,true);if(o.alive){o.goDown();o.kbx=ux*11;o.kbz=uz*11;}}
        }
        return unit.ret(0,0,face);
      }
      if(now.kind==='nade'){
        if(!now.hit&&p>=.6){now.hit=true;powerShot(unit,target,t,k.n,true);}
        return unit.ret(0,0,face);
      }
      if(now.kind==='boom'){
        unit.dirty=true;
        if(!now.hit&&p>=.95){
          now.hit=true;
          blasts.push({unit,n:k.n,from:[unit.x,unit.z],x:unit.x,z:unit.z,y:unit.y||0,leave:t,land:t,hit:false,power:170,radius:6});
          unit.takeHit(target,'chest',1e5,0,0,1,true);
        }
        return unit.ret(0,0,face);
      }
    }
    if(now)unit.cwDo=null;
    // ---- badly holed and surrounded: it takes them with it ----
    if(!unit.cwLast5&&unit.hp<unit.hpMax*.18&&range<7){
      unit.cwLast5=true;
      if(Math.random()<.45){busyUntil(unit,t,'boom',1.6,foe);return unit.ret(0,0,face);}
    }
    if(!soft)return null;
    // up close it has its own patience
    const roll=Math.random();
    if(range<3){
      if(t<(unit.cwCloseAt||0))return null;
      unit.cwCloseAt=t+2.5;
      if(roll<.4&&!foe.cwHeldBy&&isTrooper(foe)&&!foe.down&&t>=(unit.cwGrabAt||0)){
        unit.cwHold=foe;foe.cwHeldBy=unit;unit.cwHoldUntil=t+4.5;unit.cwGrabAt=t+28;unit.cwCloak=0;
        return unit.ret(0,0,face);
      }
      if(roll<.85){busyUntil(unit,t,'kick',.5,foe);unit.cwCloak=0;return unit.ret(0,0,face);}
      return null;
    }
    if(range>4.5&&range<20&&t>=(unit.cwThrowAt||0)&&k.canSee(unit,foe)){
      unit.cwThrowAt=t+9;busyUntil(unit,t,'throw',1.1,foe);return unit.ret(0,0,face);
    }
    if(range>20&&range<45&&t>=(unit.cwLobAt??(unit.cwLobAt=t+2+unit.id%7))&&k.canSee(unit,foe)){
      unit.cwLobAt=t+16;busyUntil(unit,t,'nade',.7,foe);return unit.ret(0,0,face);
    }
    return null;
  }
  const swords=new Map();
  function drawSwords(three,scene,now) {
    for(const [unit,mesh] of swords)if(!(unit.cwDo?.kind==='throw'&&now<unit.cwDo.end&&unit.alive)){scene.remove(mesh);swords.delete(unit);}
    for(const unit of tricksters){
      const act=unit.cwDo;
      if(act?.kind!=='throw'||now>=act.end||!unit.alive)continue;
      let mesh=swords.get(unit);
      if(!mesh){mesh=new three.Mesh(new three.BoxGeometry(1.9,.12,.16),new three.MeshBasicMaterial({color:'#ffd8d0',fog:false}));swords.set(unit,mesh);scene.add(mesh);}
      const p=(now-act.start)/(act.end-act.start), out=Math.sin(Math.min(1,p)*Math.PI), foe=act.foe;
      mesh.position.set(unit.x+(foe.x-unit.x)*out,(unit.y||0)+1.2,unit.z+(foe.z-unit.z)*out);
      mesh.rotation.y=now*26;mesh.updateMatrix();mesh.updateMatrixWorld(true);
    }
  }
  let tricksters=new Set(), tricksterBattle=null;
  function joinTricksters(unit,battleId) {
    if(battleId!==tricksterBattle){tricksters=new Set();tricksterBattle=battleId;}
    tricksters.add(unit);
  }

  function deflected(unit,to,now) {
    blasts=blasts.filter(b=>now<b.land+.6);
    blasts.push({unit,n:-1,from:[unit.x,unit.z],x:to.x,z:to.z,y:to.y||0,leave:now,land:now+.12,hit:true,small:true});
  }
  function drawBlasts(three,scene) {
    const now=simClock();
    for(const b of blasts){
      if(now<b.land){
        // gathering at the arm, then in flight
        const gather=now<b.leave;
        flyer(three,scene,b,b.from,[b.x,b.z],gather?0:(now-b.leave)/(b.land-b.leave||1),b.y,b.lob?'#9dff70':'#ff5a3a',b.lob?.3:gather?.2+.5*(1-(b.leave-now)/.45):.65,b.lob?5:.6);
        continue;
      }
      const age=(now-b.land)/.45;
      if(b.small||age>=1){dropFlyer(scene,b);continue;}
      const mesh=flyer(three,scene,b,[b.x,b.z],[b.x,b.z],0,b.y-1,'#ffa030',.8+4*Math.sqrt(age),0);
      mesh.material.color.set(age<.25?'#fff0c0':'#ff8a30');mesh.material.opacity=.9*(1-age);
    }
  }

  let effectClock=0;
  function drawDomes(three,scene) {
    const now=simClock();
    if(now<effectClock-1){
      for(const map of [domeMeshes,flyers,swords]){for(const mesh of map.values())scene.remove(mesh);map.clear();}
      domes=[];blasts=[];
    }
    effectClock=now;
    for(const dome of domes){
      let mesh=domeMeshes.get(dome);
      const flying=now<dome.born;
      if(flying)flyer(three,scene,dome,dome.from,[dome.x,dome.z],(now-dome.thrown)/(dome.born-dome.thrown),dome.y,'#8fe6ff',.35,3);
      else dropFlyer(scene,dome);
      const alive=!flying&&now<dome.until&&dome.hp>0;
      if(!alive){if(mesh){scene.remove(mesh);domeMeshes.delete(dome);}continue;}
      if(!mesh){
        const shell=new three.SphereGeometry(dome.radius,20,8,0,Math.PI*2,0,Math.PI/2);
        const skin=wireframe=>new three.Mesh(shell,new three.MeshBasicMaterial({color:'#4fc8ff',wireframe,transparent:true,opacity:.2,blending:three.AdditiveBlending,depthWrite:false,side:three.DoubleSide,fog:false}));
        mesh=skin(false);mesh.add(skin(true));
        mesh.position.set(dome.x,dome.y,dome.z);
        domeMeshes.set(dome,mesh);scene.add(mesh);
      }
      const grow=Math.min(1,(now-dome.born)/.4), fading=dome.until-now<2&&Math.floor(now*8)%2, struck=now-dome.hit<.1;
      mesh.scale.set(grow,grow,grow);mesh.updateMatrix();mesh.updateMatrixWorld(true);
      mesh.material.opacity=fading?.05:struck?.34:.13;
      mesh.children[0].material.opacity=fading?.1:struck?.6:.2+.3*(1-dome.hp/DOME.strength);
    }
  }

  // ---- ships as solid models: they turn, bank and pass over each other in depth ----
  function shipShapes(kind) {
    const out=[], light=[-.35,.85,.4];
    out.turrets=[];
    const tri=(a,b,c,colour,centre,glow)=>{
      const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]], w=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];
      let n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];
      const size=Math.hypot(...n)||1, mid=[0,1,2].map(i=>(a[i]+b[i]+c[i])/3-centre[i]);
      if(n[0]*mid[0]+n[1]*mid[1]+n[2]*mid[2]<0)n=n.map(v=>-v);
      const lit=glow?1:.34+.72*Math.max(0,(n[0]*light[0]+n[1]*light[1]+n[2]*light[2])/size/1.01);
      out.push([a,b,c,colour.map(v=>Math.min(1,v*lit))]);
    };
    const middle=points=>[0,1,2].map(i=>points.reduce((s,p)=>s+p[i],0)/points.length);
    // eight corners: bit 0 picks the x end, bit 1 the height, bit 2 the side
    const solid=(p,colour,glow)=>{
      const c=middle(p);
      for(const [a,b,d,e] of [[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]]){tri(p[a],p[b],p[d],colour,c,glow);tri(p[a],p[d],p[e],colour,c,glow);}
    };
    const box=(x,y,z,lx,ly,lz,colour,glow)=>solid([0,1,2,3,4,5,6,7].map(i=>[x+(i&1?.5:-.5)*lx,y+(i&2?.5:-.5)*ly,z+(i&4?.5:-.5)*lz]),colour,glow);
    const ball=(x,y,z,rx,ry,rz,colour,around=12,up=8,glow)=>{
      const at=(i,j)=>{const a=i/around*Math.PI*2, b=j/up*Math.PI-Math.PI/2;return [x+Math.cos(b)*Math.cos(a)*rx,y+Math.sin(b)*ry,z+Math.cos(b)*Math.sin(a)*rz];};
      for(let i=0;i<around;i++)for(let j=0;j<up;j++){
        // panels of slightly different shades
        const tone=glow?colour:colour.map(v=>v*(.9+((i*7+j*13)%5)*.05));
        if(j>0)tri(at(i,j),at(i+1,j),at(i+1,j+1),tone,[x,y,z],glow);
        if(j<up-1)tri(at(i,j),at(i+1,j+1),at(i,j+1),tone,[x,y,z],glow);
      }
    };
    const hull=[.66,.69,.74], dark=[.24,.26,.3], lamp=[1,.9,.62], blue=[.55,.8,1], fire=[1,.55,.24], red=[.72,.2,.16];
    // a block whose ends may differ in width, below and above
    const block=(x0,x1,y0,y1,w0,w1,colour,t0=w0,t1=w1,glow)=>solid([0,1,2,3,4,5,6,7].map(i=>[i&1?x1:x0,i&2?y1:y0,(i&4?1:-1)*(i&2?(i&1?t1:t0):(i&1?w1:w0))]),colour,glow);
    // a round tube along the ship, closed at both ends
    const tube=(x0,x1,y,z,radius,colour,sides=10,glow)=>{
      const at=(x,i,k=1)=>[x,y+Math.sin(i/sides*Math.PI*2)*radius*k,z+Math.cos(i/sides*Math.PI*2)*radius*k], centre=[(x0+x1)/2,y,z];
      for(let i=0;i<sides;i++){
        const tone=colour.map(v=>v*(i&1?.86:1));
        tri(at(x0,i),at(x1,i),at(x1,i+1),tone,centre,glow);tri(at(x0,i),at(x1,i+1),at(x0,i+1),tone,centre,glow);
        tri([x0,y,z],at(x0,i),at(x0,i+1),tone,centre,glow);tri([x1,y,z],at(x1,i),at(x1,i+1),tone,centre,glow);
      }
    };
    const nozzle=(x,y,z,radius,flame)=>{
      tube(x,x+.05,y,z,radius,dark,12);tube(x-.008,x,y,z,radius*1.12,hull,12);
      tube(x-.012,x-.008,y,z,radius*.82,flame,12,true);tube(x-.02,x-.012,y,z,radius*.45,[1,1,1],10,true);
    };
    // only the mounting is part of the hull; the gun on it turns, and is its own model
    const turret=(x,y,z,size,colour)=>{
      out.turrets.push({x,y,z,size});
      box(x,y+size*.1,z,size*1.5,size*.2,size*1.5,dark);
    };
    const greeble=(n,x0,x1,y,half,colour,seed)=>{
      for(let i=0;i<n;i++){const u=((i*37+seed)%101)/101, v=((i*61+seed*3)%97)/97, x=x0+(x1-x0)*u, z=(v-.5)*2*half(x);box(x,y(x,z),z,.01+((i*13)%5)*.004,.006+((i*7)%3)*.003,.008+((i*11)%4)*.004,colour.map(c=>c*(.82+(i%4)*.09)));}
    };
    if(kind.startsWith('turret_')){
      const paint=kind==='turret_rebel'?[.86,.83,.78]:[.74,.77,.83];
      box(0,.28,0,1.25,.2,1.25,dark);
      block(-.62,.55,.36,.95,.62,.46,paint,.46,.3);
      block(-.5,.2,.95,1.08,.3,.26,paint.map(v=>v*.8),.22,.2);
      for(const s of [-.26,.26]){
        box(.6,.66,s,.3,.3,.26,dark);box(1.55,.66,s,1.7,.15,.15,[.3,.32,.37]);box(2.45,.66,s,.14,.22,.22,[.55,.58,.64]);
      }
      box(-.3,1.14,0,.2,.12,.2,[.95,.35,.3],true);
    }else if(kind==='isd'){
      const half=x=>.3*(.5-x), deck=x=>.012+.04*(.5-x), grey=[.6,.63,.68], pale=[.72,.75,.8], shade=[.44,.47,.52];
      const nose=[.5,0,0], core=[-.2,0,0];
      for(const s of [-1,1]){
        const rim=[-.5,.012,s*.3], low=[-.5,-.012,s*.3], ridge=[-.5,.052,0], keel=[-.5,-.075,0];
        tri([.5,.004,0],rim,ridge,hull,core);
        tri([.5,-.004,0],low,keel,dark,[-.2,.02,0]);
        // the long side trench with its lit windows
        tri([.5,.004,0],rim,low,[.17,.18,.21],core);tri([.5,.004,0],low,[.5,-.004,0],[.17,.18,.21],core);
        for(let i=0;i<34;i++){const x=-.47+i*.027;box(x,.001+((i*5)%3-1)*.004,s*half(x)*1.004,.007,.003,.003,i%5?lamp:blue,true);}
        for(const x of [-.34,-.1,.14])box(x,0,s*(half(x)+.002),.06,.02,.008,grey);
        // gun batteries along the deck edge
        for(let i=0;i<5;i++){const x=-.3+i*.135;turret(x,deck(x)-.009,s*half(x)*.72,.03-i*.0022,pale);}
        for(let i=0;i<9;i++){const x=-.42+i*.1;box(x,deck(x)-.009,s*half(x)*.42,.055,.004,half(x)*.3,i&1?pale:shade);}
      }
      greeble(70,-.45,.2,(x,z)=>deck(x)-Math.abs(z)*.12,x=>half(x)*.6,shade,5);
      // the stepped city on the back, four tiers
      const tiers=[[-.39,.1,.035,.07,.135,.028],[-.37,.03,.068,.093,.11,.024],[-.33,-.015,.091,.112,.088,.02],[-.3,-.05,.11,.126,.068,.018]];
      tiers.forEach(([x0,x1,y0,y1,w0,w1],n)=>{
        block(x0,x1,y0,y1,w0,w1,n&1?grey:pale,w0*.92,w1*.85);
        for(let i=0;i<13;i++){const u=(i+.5)/13, x=x0+(x1-x0)*u, w=(w0+(w1-w0)*u)*.965;for(const s of [-1,1]){box(x,y0+(y1-y0)*.55,s*w,.006,.0035,.0035,(i+n)%4?lamp:blue,true);if(i%3===n%3)box(x,y1,s*w*.8,.02,.008,.012,shade);}}
        greeble(14,x0+.02,x1-.02,()=>y1+.002,x=>w1*.7,shade,n*17+3);
      });
      for(const s of [-1,1]){turret(.13,.04,s*.07,.026,pale);turret(-.06,.095,s*.066,.022,pale);}
      // neck, bridge, sensor globes and mast
      block(-.3,-.17,.124,.168,.038,.03,grey,.026,.022);
      block(-.265,-.12,.165,.197,.105,.07,pale,.098,.06);box(-.11,.181,0,.028,.018,.1,grey);
      box(-.265,.181,0,.016,.022,.17,shade);
      for(let i=-6;i<=6;i++){box(-.116,.186,i*.0095,.008,.004,.005,lamp,true);box(-.096,.178,i*.007,.004,.003,.004,blue,true);}
      for(const z of [-.068,.068]){box(-.225,.202,z,.026,.012,.026,dark);ball(-.225,.22,z,.022,.022,.022,pale,12,8);}
      box(-.19,.212,0,.012,.03,.012,dark);for(const y of [.214,.232])box(-.19,y,0,.008,.004,.12,grey);
      for(let i=-4;i<=4;i++)box(-.19,.238,i*.014,.004,.012,.004,grey);
      // three main drives and four small ones
      for(const [z,radius] of [[-.115,.033],[0,.042],[.115,.033]])nozzle(-.535,-.006,z,radius,blue);
      for(const z of [-.2,-.058,.058,.2])nozzle(-.522,-.028,z,.015,blue);
      // hangar mouth and fittings under the belly
      box(-.14,-.052,0,.16,.012,.09,[.1,.11,.13]);for(let i=0;i<7;i++)box(-.205+i*.022,-.06,0,.008,.003,.008,blue,true);
      for(const s of [-1,1]){ball(.04,-.03,s*.06,.035,.014,.022,shade,10,6);box(-.3,-.066,s*.07,.05,.02,.03,grey);}
    }else if(kind==='rebel'){
      // a broad arrowhead: wings swept out near the stern, a red flight deck down the middle, two towers
      const skin=[.72,.73,.73], shade=[.5,.51,.53], wine=[.62,.17,.15], steel=[.3,.31,.34], pale=[.83,.84,.85], gold=[.9,.72,.22];
      const outline=[[-.43,.155],[-.37,.185],[-.31,.305],[-.245,.3],[-.165,.18],[-.02,.178],[.5,.012]];
      const half=x=>{for(let i=1;i<outline.length;i++)if(x<=outline[i][0]){const [p,q]=[outline[i-1],outline[i]];return p[1]+(q[1]-p[1])*Math.max(0,(x-p[0])/(q[0]-p[0]));}return outline[outline.length-1][1];};
      const ridge=x=>.016+.034*Math.min(1,(.5-x)/.75);
      const deck=(x,z)=>ridge(x)-(ridge(x)-.008)*Math.min(1,Math.abs(z)/half(x));
      const quad=(p,q,s,t,colour,centre,glow)=>{tri(p,q,s,colour,centre,glow);tri(p,s,t,colour,centre,glow);};
      for(let i=1;i<outline.length;i++){
        const [x0,w0]=outline[i-1], [x1,w1]=outline[i], core=[(x0+x1)/2,0,0];
        for(const s of [-1,1]){
          quad([x0,ridge(x0),0],[x1,ridge(x1),0],[x1,.008,s*w1],[x0,.008,s*w0],i&1?skin:skin.map(v=>v*.95),core);
          quad([x0,.008,s*w0],[x1,.008,s*w1],[x1,-.008,s*w1],[x0,-.008,s*w0],[.16,.16,.19],core);
          quad([x0,-.008,s*w0],[x1,-.008,s*w1],[x1,-.014-.05*Math.min(1,(.5-x1)/.5),0],[x0,-.014-.05*Math.min(1,(.5-x0)/.5),0],shade.map(v=>v*.8),[core[0],.04,0]);
          // lit windows along the rim
          const span=Math.hypot(x1-x0,w1-w0), count=Math.floor(span/.022);
          for(let k=0;k<count;k++){const u=(k+.5)/count;box(x0+(x1-x0)*u,((k*5)%3-1)*.003,s*(w0+(w1-w0)*u)*1.005,.006,.003,.003,k%5?lamp:blue,true);}
        }
      }
      // the stern is closed off flat
      for(const s of [-1,1]){tri([-.43,ridge(-.43),0],[-.43,.008,s*.155],[-.43,-.02,0],steel,[0,0,0]);tri([-.43,.008,s*.155],[-.43,-.008,s*.155],[-.43,-.02,0],steel,[0,0,0]);}
      // laid on the deck: a panel that follows its slope
      const panel=(x0,x1,z0,z1,za,zb,colour,lift=.0016)=>quad([x0,deck(x0,z0)+lift,z0],[x1,deck(x1,z1)+lift,z1],[x1,deck(x1,zb)+lift,zb],[x0,deck(x0,za)+lift,za],colour,[(x0+x1)/2,-.3,(z0+za)/2]);
      // the flight deck doors, in sections
      for(let i=0;i<7;i++){
        const x0=-.02+i*.068, x1=x0+.063, w=x=>.062*(1-(x+.02)/.6)+.004;
        for(const s of [-1,1]){panel(x0,x1,s*.002,s*.002,s*w(x0),s*w(x1),wine,.0022);panel(x0,x1,s*w(x0)*1.06,s*w(x1)*1.06,s*(w(x0)*1.06+.007),s*(w(x1)*1.06+.005),pale);}
      }
      // round Republic badges
      const badge=(x,z,size)=>{
        for(const [k,colour,lift] of [[1,wine,.003],[.74,gold,.0036],[.34,wine,.0042]])for(let i=0;i<18;i++){
          const at=j=>{const a=j/18*Math.PI*2, px=x+Math.cos(a)*size*k, pz=z+Math.sin(a)*size*k;return [px,deck(px,pz)+lift,pz];};
          tri([x,deck(x,z)+lift,z],at(i),at(i+1),colour,[x,-.3,z]);
        }
      };
      for(const s of [-1,1]){
        badge(.055,s*.1,.027);
        // red stripes on the wings
        for(let i=0;i<5;i++){const x=-.32+i*.022;panel(x,x+.013,s*.19,s*.188,s*(half(x)*.94),s*(half(x+.013)*.94),wine);}
        // plating, trenches and the dark hangar in the flank
        for(let i=0;i<8;i++){const x=-.36+i*.095;panel(x,x+.06,s*half(x)*.55,s*half(x+.06)*.55,s*half(x)*.86,s*half(x+.06)*.86,i&1?pale:shade,.001);}
        box(-.09,-.018,s*.15,.13,.024,.03,[.08,.08,.1]);for(let i=0;i<9;i++)box(-.145+i*.014,-.018,s*.166,.005,.004,.003,i%3?lamp:blue,true);
        for(let i=0;i<3;i++){const x=-.21+i*.082;turret(x,deck(x,.1),s*.1,.026,skin);}
        for(const x of [.13,.25])turret(x,deck(x,half(x)*.6),s*half(x)*.6,.021,skin);
        turret(-.29,deck(-.29,.235),s*.235,.022,skin);
        box(.475,.004,s*.02,.06,.005,.005,steel);
      }
      greeble(90,-.4,-.05,(x,z)=>deck(x,z)+.002,x=>half(x)*.5,shade,11);
      // the raised spine aft, and the two bridge towers on it
      block(-.43,-.13,.03,.072,.075,.028,shade,.055,.016);
      block(-.42,-.2,.07,.096,.048,.03,skin,.036,.018);
      for(const s of [-1,1]){
        const z=s*.064;
        solid([0,1,2,3,4,5,6,7].map(i=>[i&1?(i&2?-.29:-.23):(i&2?-.355:-.375),i&2?.168:.05,z+(i&4?1:-1)*(i&2?.014:.024)]),skin);
        block(-.385,-.215,.168,.19,.028,.024,pale,.032,.022);
        for(let i=0;i<14;i++)for(const side of [-1,1])box(-.375+i*.0115,.179,z+side*(.03-i*.0004),.005,.004,.003,i%4?lamp:blue,true);
        block(-.36,-.27,.19,.204,.018,.014,skin,.014,.01);
        box(-.33,.222,z,.004,.038,.004,steel);box(-.29,.214,z+s*.012,.003,.022,.003,steel);box(-.215,.178,z,.03,.012,.03,shade);
        for(const y of [.09,.115,.14])for(let i=0;i<3;i++)box(-.33+i*.022-(y-.09)*.5,y,z+s*.023,.006,.003,.003,lamp,true);
      }
      // the gun pod under the belly
      box(-.06,-.075,0,.09,.022,.05,shade);ball(-.06,-.09,0,.022,.016,.022,pale,10,6);
      // the great drives at the stern
      for(const [y,z,radius] of [[.006,-.11,.033],[.01,-.037,.04],[.01,.037,.04],[.006,.11,.033],[-.04,-.075,.022],[-.042,0,.022],[-.04,.075,.022]]){
        tube(-.475,-.425,y,z,radius*.86,steel,12);for(const x of [-.445,-.46])tube(x-.005,x,y,z,radius*.96,dark,12);
        nozzle(-.51,y,z,radius,blue);
      }
    }else if(kind==='tie'){
      const wing=[.27,.3,.37], frame=[.66,.71,.8];
      ball(0,0,0,.17,.17,.17,frame,12,9);box(.155,0,0,.03,.12,.12,dark);box(.175,0,0,.012,.07,.07,[.5,.9,.7],true);
      for(const s of [-1,1]){
        box(0,0,s*.27,.06,.06,.22,frame);
        const hex=[[.24,.42],[.42,0],[.24,-.42],[-.24,-.42],[-.42,0],[-.24,.42]], z=s*.4;
        for(let i=0;i<6;i++){
          const a=hex[i], b=hex[(i+1)%6];
          tri([0,0,z],[a[0],a[1],z],[b[0],b[1],z],i&1?wing:wing.map(v=>v*1.45),[0,0,z-s*.02]);
          // the rim and a spoke
          for(let k=0;k<=8;k++){box(a[0]+(b[0]-a[0])*k/8,a[1]+(b[1]-a[1])*k/8,z,.045,.045,.03,frame);if(k)box(a[0]*k/8,a[1]*k/8,z+s*.008,.03,.03,.02,frame);}
        }
      }
      for(const z of [-.06,.06])box(-.165,-.02,z,.02,.04,.04,[1,.45,.4],true);
      for(const z of [-.075,.075]){box(.15,-.11,z,.09,.022,.022,dark);box(.2,-.11,z,.03,.012,.012,[.8,.82,.86]);}
      for(let i=0;i<8;i++){const a=i/8*Math.PI*2;box(.18,Math.sin(a)*.062,Math.cos(a)*.062,.008,.014,.014,frame);if(i&1)box(.184,Math.sin(a)*.032,Math.cos(a)*.032,.006,.008,.008,dark);}
      ball(-.05,.165,0,.04,.02,.04,dark,8,5);for(const s of [-1,1])for(const y of [-.3,.3])box(0,y,s*.425,.05,.05,.012,dark);
    }else{
      const white=[.82,.82,.78], at=(x,y,z)=>[x,y,z];
      // a long tapering nose in front of the body
      solid([at(.06,-.06,-.075),at(.62,-.02,-.018),at(.06,.06,-.075),at(.62,.012,-.018),at(.06,-.06,.075),at(.62,-.02,.018),at(.06,.06,.075),at(.62,.012,.018)],white);
      box(-.17,0,0,.46,.12,.15,white);box(.44,.004,0,.07,.04,.052,red);ball(-.04,.07,0,.14,.04,.05,[.16,.24,.34],10,5);ball(-.19,.075,0,.035,.035,.035,[.3,.5,.9],8,5);
      for(const s of [-1,1])for(const u of [-1,1]){
        const root=u*.03, tip=u*.2, z=s*.07, far=s*.46;
        solid([at(-.38,root-.008,z),at(-.14,root-.008,z),at(-.38,root+.008,z),at(-.14,root+.008,z),at(-.38,tip-.006,far),at(-.26,tip-.006,far),at(-.38,tip+.006,far),at(-.26,tip+.006,far)],white);
        box(-.3,(root+tip)/2,s*.27,.09,.016,.05,red);
        box(-.16,tip,far,.46,.022,.022,[.45,.46,.5]);box(.09,tip,far,.05,.012,.012,[.9,.9,.9]);
        box(-.33,u*.055,s*.105,.2,.062,.062,[.5,.5,.52]);box(-.438,u*.055,s*.105,.016,.045,.045,fire,true);
        box(-.225,u*.055,s*.105,.028,.074,.074,dark);box(-.21,u*.055,s*.105,.006,.05,.05,[.12,.12,.14]);box(-.27,(root+tip)/2+u*.012,s*.36,.07,.012,.012,[.45,.46,.5]);
        for(const x of [-.05,.05,.14])box(x,tip,far,.012,.03,.03,dark);
      }
    }
    return out;
  }
  const SHIP={cw_isd:['isd',38],cw_rebel_cruiser:['rebel',36],cw_tie:['tie',5],cw_xwing:['xwing',6.6]};
  let fleet=new Set(), fleetBattle=null, shipsLive=false, shipMeshes=new Map(), shipGeometry={};
  function joinFleet(unit,battleId) {
    if(battleId!==fleetBattle){fleet=new Set();fleetBattle=battleId;}
    fleet.add(unit);
  }
  let wreckage=[], hullClock=null, hullKit=null;
  // the battle clock starts again with every phase, which must not raise the dead
  let fleetSeconds=0, fleetSeen=null, fleetDrawn=null;
  function fleetTime() {
    const now=simClock();
    if(fleetSeen!=null&&now>fleetSeen)fleetSeconds+=Math.min(.25,now-fleetSeen);
    fleetSeen=now;
    return fleetSeconds;
  }
  function hullParts(three) {
    if(hullKit)return hullKit;
    // a few jagged lumps of hull plate, shared by every ship
    const lumps=Array.from({length:6},(_,n)=>{
      const rnd=i=>(((n*131+i*71)%97)/97-.5);
      const p=[[.5+rnd(1)*.4,rnd(2)*.3,rnd(3)*.3],[-.4+rnd(4)*.3,.2+rnd(5)*.3,rnd(6)*.4],[-.3+rnd(7)*.3,-.25+rnd(8)*.2,.35+rnd(9)*.3],[-.2+rnd(10)*.4,rnd(11)*.3,-.45+rnd(12)*.3]];
      const at=[], colour=[];
      [[0,1,2],[0,2,3],[0,3,1],[1,3,2]].forEach((face,k)=>{const tone=[.62,.34,.46,.24][(k+n)%4];for(const i of face){at.push(...p[i]);colour.push(tone,tone,tone*1.08);}});
      const geometry=new three.BufferGeometry();
      geometry.setAttribute('position',new three.Float32BufferAttribute(at,3));
      geometry.setAttribute('color',new three.Float32BufferAttribute(colour,3));
      return geometry;
    });
    const flat=color=>new three.MeshBasicMaterial({color,transparent:true,blending:three.AdditiveBlending,depthWrite:false,fog:false});
    return hullKit={lumps,plate:new three.MeshBasicMaterial({vertexColors:true,fog:false,side:three.DoubleSide}),
      ball:new three.SphereGeometry(1,8,6),soot:new three.MeshBasicMaterial({color:'#0b0a0c',fog:false}),fire:flat('#ff7a24'),heart:flat('#ffe39a')};
  }
  function shed(three,scene,x,y,z,count,size,speed) {
    const kit=hullParts(three);
    for(let i=0;i<count&&wreckage.length<220;i++){
      const hot=i%4===0;
      const mesh=new three.Mesh(hot?kit.ball:kit.lumps[(i*5+wreckage.length)%kit.lumps.length],hot?kit.fire:kit.plate);
      const a=Math.random()*Math.PI*2, b=Math.random()*2-1, v=speed*(.3+Math.random());
      mesh.position.set(x,y,z);mesh.scale.setScalar(size*(hot?.3:.5+Math.random()));mesh.frustumCulled=false;
      scene.add(mesh);
      wreckage.push({mesh,hot,vx:Math.cos(a)*v,vy:b*v*.6,vz:Math.sin(a)*v,rx:Math.random()*4-2,ry:Math.random()*4-2,age:0,life:hot?.5+Math.random():6+Math.random()*9,size:mesh.scale.x});
    }
  }
  let booms=[];
  function fireball(three,scene,x,y,z,from,to,life,delay,colour,ring) {
    const material=new three.MeshBasicMaterial({color:colour,transparent:true,opacity:0,blending:three.AdditiveBlending,depthWrite:false,fog:false,side:three.DoubleSide});
    const kit=hullParts(three);
    if(ring&&!kit.ring)kit.ring=new three.RingGeometry(.86,1,72);
    const mesh=new three.Mesh(ring?kit.ring:kit.ball,material);
    mesh.position.set(x,y,z);mesh.visible=false;mesh.frustumCulled=false;mesh.matrixAutoUpdate=true;mesh.renderOrder=5;
    if(ring)mesh.rotation.set(-Math.PI/2+Math.random()*.5-.25,0,0);
    scene.add(mesh);
    booms.push({mesh,age:-delay,life,from,to,ring});
  }
  function burstShip(three,scene,mesh,size) {
    const big=size>20, c=mesh.position;
    if(!big){
      fireball(three,scene,c.x,c.y,c.z,.6,3.2,.45,0,'#ff7a22');
      fireball(three,scene,c.x,c.y,c.z,.3,1.6,.25,0,'#ffe2a0');
      shed(three,scene,c.x,c.y,c.z,8,.45,11);
      breakApart(three,scene,mesh,mesh.userData.kind);
      return;
    }
    mesh.updateMatrixWorld(true);
    // small blasts walking along the hull
    for(let i=0;i<14;i++){
      const at=c.clone().set(-.42+i*.064+(Math.random()-.5)*.06,.03+Math.random()*.06,(Math.random()-.5)*.24).applyMatrix4(mesh.matrixWorld);
      const delay=i*.13+Math.random()*.15;
      fireball(three,scene,at.x,at.y,at.z,.5,2.6+Math.random()*2.4,.55,delay,i%3?'#ff6a1c':'#ffb347');
    }
    fireball(three,scene,c.x,c.y,c.z,2,size*.42,.9,2.1,'#ff8a2a');
    fireball(three,scene,c.x,c.y,c.z,1,size*.22,.55,2.1,'#fff0c0');
    fireball(three,scene,c.x,c.y,c.z,3,size*1.7,1.6,2.15,'#6fb8ff',true);
    mesh.userData.burstLate=2.2;
  }
  function drift3d(scene,now) {
    const dt=Math.max(0,Math.min(.1,now-(hullClock??now)));hullClock=now;
    booms=booms.filter(b=>{
      b.age+=dt;
      if(b.age>=b.life){scene.remove(b.mesh);b.mesh.material.dispose();return false;}
      if(b.age<0)return true;
      const k=b.age/b.life, grow=1-(1-k)*(1-k);
      b.mesh.visible=true;b.mesh.scale.setScalar(b.from+(b.to-b.from)*grow);
      b.mesh.material.opacity=(b.ring?.5:.85)*(1-k)*(1-k*.4);
      b.mesh.updateMatrix();b.mesh.updateMatrixWorld(true);
      return true;
    });
    wreckage=wreckage.filter(d=>{
      d.age+=dt;
      if(d.age>=d.life){scene.remove(d.mesh);return false;}
      d.mesh.position.x+=d.vx*dt;d.mesh.position.y+=d.vy*dt;d.mesh.position.z+=d.vz*dt;
      d.mesh.rotation.x+=d.rx*dt;d.mesh.rotation.y+=d.ry*dt;
      d.mesh.scale.setScalar(d.size*Math.min(1,(d.life-d.age)/(d.hot?.4:2)));
      d.mesh.updateMatrix();d.mesh.updateMatrixWorld(true);
      return true;
    });
  }
  // scorched holes that burn, on the hull itself so they turn with it
  function wound(three,scene,unit,mesh,big,now) {
    const kit=hullParts(three), data=mesh.userData, lost=unit.alive?lostShare(unit):1;
    const wanted=Math.floor(lost*(big?12:3.5));
    data.fires=data.fires||[];
    while(data.fires.length<wanted){
      const n=data.fires.length, at=mesh.geometry.attributes.position, tris=at.count/3;
      let k=(unit.id*97+n*389+53)%tris, point=null;
      // take the upper hull, where it can be seen from above
      for(let tries=0;tries<40&&!point;tries++,k=(k+61)%tris){
        const c=[0,1,2].map(a=>(at.array[k*9+a]+at.array[k*9+3+a]+at.array[k*9+6+a])/3);
        if(c[1]>(big?.004:-.05)&&Math.abs(c[0])<.42)point=c;
      }
      point=point||[0,.05,0];
      const r=big?.016+(n%3)*.007:.07;
      // a torn black hole, its broken plates, and tongues of flame out of it
      const add=(geometry,material,dx,dy,dz)=>{const part=new three.Mesh(geometry,material);part.position.set(point[0]+dx*r,point[1]+dy*r,point[2]+dz*r);part.matrixAutoUpdate=true;mesh.add(part);return part;};
      for(let i=0;i<3;i++){const soot=add(kit.lumps[(n+i)%6],kit.soot,(i-1)*.9,.05,((i*7+n)%3-1)*.6);soot.scale.set(r*2.6,r*.5,r*2.2);soot.rotation.y=i*2.1+n;}
      for(let i=0;i<2;i++){const plate=add(kit.lumps[(n+i+3)%6],kit.plate,i?1.3:-1.2,.35,i?-.7:.8);plate.scale.set(r*1.5,r*.5,r);plate.rotation.set(.5-i,n+i*2.4,.4);}
      const flames=[[0,.55,0,.8],[.7,.35,.25,.55],[-.6,.35,-.3,.5],[.1,.3,.7,.4]].map(([dx,dy,dz,k])=>({mesh:add(kit.ball,kit.fire,dx,dy,dz),k:k*r}));
      const fire=flames[0].mesh, heart=add(kit.ball,kit.heart,0,.6,0);
      data.fires.push({flames,heart,r,phase:n*2.3+unit.id});
      mesh.updateMatrixWorld(true);
      const w=fire.position.clone().applyMatrix4(mesh.matrixWorld);
      shed(three,scene,w.x,w.y,w.z,big?7:3,big?.9:.3,big?5:7);
    }
    for(const f of data.fires){
      f.flames.forEach((flame,i)=>{
        const lick=.75+.35*Math.sin(now*17+f.phase+i*1.9)+.2*Math.sin(now*31+f.phase*2+i);
        flame.mesh.scale.set(flame.k*lick*.7,flame.k*lick*1.7,flame.k*lick*.7);
        if(!i)f.heart.scale.setScalar(f.r*.4*lick);
      });
    }
  }
  function shipModel(three,kind) {
    let geometry=shipGeometry[kind];
    if(geometry)return geometry;
    const at=[], colour=[];
    for(const [a,b,c,tone] of shipShapes(kind)){at.push(...a,...b,...c);colour.push(...tone,...tone,...tone);}
    geometry=shipGeometry[kind]=new three.BufferGeometry();
    geometry.setAttribute('position',new three.Float32BufferAttribute(at,3));
    geometry.setAttribute('color',new three.Float32BufferAttribute(colour,3));
    geometry.computeBoundingSphere();
    return geometry;
  }
  function manTurrets(three,unit,mesh,kind,size) {
    const guns=turretsFor(unit), data=mesh.userData, kit=hullParts(three);
    if(!data.turrets)data.turrets=guns.map(gun=>{
      const part=new three.Mesh(shipModel(three,'turret_'+kind),mesh.material);
      part.position.set(gun.x/size,gun.y/size,gun.z/size);part.scale.setScalar(gun.scale);
      part.matrixAutoUpdate=true;part.frustumCulled=false;
      const flash=new three.Mesh(kit.ball,kit.heart);
      flash.position.set(2.8,.66,0);flash.scale.set(.9,.45,.45);flash.matrixAutoUpdate=true;flash.visible=false;
      part.add(flash);mesh.add(part);
      return {part,flash};
    });
    const clock=fleetTime();
    data.turrets.forEach(({part,flash},i)=>{
      const gun=guns[i];
      part.rotation.y=-(gun.base+gun.off);
      const age=clock-gun.flash;flash.visible=unit.alive&&age>=0&&age<.09;
    });
  }
  // a bubble that shows where it is hit: a honeycomb flaring out from each strike
  const shieldShader={
    vertex:'varying vec3 vAt; varying vec3 vN; varying vec3 vEye; void main(){ vAt=position; vec4 mv=modelViewMatrix*vec4(position,1.0); vN=normalMatrix*normal; vEye=-mv.xyz; gl_Position=projectionMatrix*mv; }',
    fragment:[
      'uniform float uTime; uniform float uLevel; uniform float uBreak; uniform vec3 uColor; uniform vec4 uHits[8];',
      'varying vec3 vAt; varying vec3 vN; varying vec3 vEye;',
      'float honey(vec2 p){ vec2 s=vec2(1.0,1.732); vec2 a=mod(p,s)-s*0.5; vec2 b=mod(p-s*0.5,s)-s*0.5; vec2 q=abs(dot(a,a)<dot(b,b)?a:b); return smoothstep(0.40,0.49,max(dot(q,s*0.5),q.x)); }',
      'void main(){',
      '  vec3 at=normalize(vAt);',
      '  float cells=honey(vec2(atan(at.z,at.x)*7.9577, asin(clamp(at.y,-1.0,1.0))*13.0));',
      '  float a=0.0;',
      '  for(int i=0;i<8;i++){',
      '    float age=uTime-uHits[i].w;',
      '    if(age<0.0||age>1.0) continue;',
      '    float d=distance(at,uHits[i].xyz), fade=1.0-age;',
      '    float near=1.0-smoothstep(0.18,0.55,d);',
      '    a+=near*fade*fade*(exp(-d*d*30.0)*0.7+cells*0.85);',
      '    a+=near*(1.0-smoothstep(0.0,0.07,abs(d-age*0.7)))*fade*0.6;',
      '  }',
      '  float b=uTime-uBreak;',
      '  if(b>=0.0&&b<0.7) a+=(1.0-b/0.7)*cells*0.65;',
      '  if(a<0.004) discard;',
      '  gl_FragColor=vec4(uColor+vec3(a*0.35),clamp(a,0.0,1.0));',
      '}'].join('\n'),
  };
  let shieldBall=null;
  function raiseShield(three,unit,mesh,size,now) {
    if(!three.ShaderMaterial||!three.Vector4)return;
    const data=mesh.userData;
    if(!data.shield){
      shieldBall=shieldBall||new three.SphereGeometry(1,64,40);
      const colour=unitKey(unit)==='cw_isd'?[.35,1,.62]:[.3,.68,1];
      const material=new three.ShaderMaterial({vertexShader:shieldShader.vertex,fragmentShader:shieldShader.fragment,transparent:true,depthWrite:false,blending:three.AdditiveBlending,
        uniforms:{uTime:{value:0},uLevel:{value:1},uBreak:{value:-99},uColor:{value:new three.Color(...colour)},uHits:{value:Array.from({length:8},()=>new three.Vector4(0,1,0,-99))}}});
      data.shield=new three.Mesh(shieldBall,material);
      data.shield.scale.set(.66,.27,.42);data.shield.position.set(-.01,.05,0);
      data.shield.matrixAutoUpdate=true;data.shield.frustumCulled=false;data.shield.renderOrder=4;
      mesh.add(data.shield);
    }
    const uniforms=data.shield.material.uniforms, broke=unit.cwShieldBroke??-99;
    data.shield.visible=unit.alive&&(unit.cwShield>0||now-broke<1.3);
    uniforms.uTime.value=now;uniforms.uBreak.value=broke;
    uniforms.uLevel.value=unit.cwShield>0?Math.min(1,unit.cwShield/unit.cwShieldMax+.25):0;
    (unit.cwShieldHits||[]).forEach(([x,y,z,when],i)=>uniforms.uHits.value[i].set(x,y,z,when));
  }
  // the model cut into the pieces it would break into: nose, middle, tail, port and starboard
  const fragments={};
  function fragmentsOf(three,kind) {
    if(fragments[kind])return fragments[kind];
    const groups=new Map(), big=kind==='isd'||kind==='rebel';
    for(const tri of shipShapes(kind)){
      const x=(tri[0][0]+tri[1][0]+tri[2][0])/3, z=(tri[0][2]+tri[1][2]+tri[2][2])/3;
      const key=(x>(big?.14:.12)?'nose':x<(big?-.17:-.18)?'tail':'mid')+(Math.abs(z)<(big?.001:.1)?'':z>0?'+':'-');
      if(!groups.has(key))groups.set(key,[]);
      groups.get(key).push(tri);
    }
    return fragments[kind]=[...groups.values()].map(tris=>{
      const middle=[0,1,2].map(i=>tris.reduce((s,t)=>s+t[0][i]+t[1][i]+t[2][i],0)/(tris.length*3));
      const at=[], colour=[];
      for(const [a,b,c,tone] of tris){
        for(const p of [a,b,c])at.push(p[0]-middle[0],p[1]-middle[1],p[2]-middle[2]);
        colour.push(...tone,...tone,...tone);
      }
      const geometry=new three.BufferGeometry();
      geometry.setAttribute('position',new three.Float32BufferAttribute(at,3));
      geometry.setAttribute('color',new three.Float32BufferAttribute(colour,3));
      return {geometry,middle};
    });
  }
  function breakApart(three,scene,mesh,kind) {
    const big=kind==='isd'||kind==='rebel', kit=hullParts(three);
    const scorched=kit.scorched||(kit.scorched=new three.MeshBasicMaterial({vertexColors:true,fog:false,side:three.DoubleSide,color:'#b4aaa4'}));
    mesh.updateMatrixWorld(true);
    for(const {geometry,middle} of fragmentsOf(three,kind)){
      const piece=new three.Mesh(geometry,scorched);
      piece.position.set(...middle).applyMatrix4(mesh.matrixWorld);
      piece.rotation.order='YZX';piece.rotation.copy(mesh.rotation);piece.scale.copy(mesh.scale);
      piece.frustumCulled=false;piece.matrixAutoUpdate=true;piece.updateMatrix();piece.updateMatrixWorld(true);
      scene.add(piece);
      // the halves drift apart from the middle of the ship, turning
      const dx=piece.position.x-mesh.position.x, dz=piece.position.z-mesh.position.z, far=Math.hypot(dx,dz)||1, push=big?2+Math.random()*2.5:4+Math.random()*5, spin=big?.35:3;
      wreckage.push({mesh:piece,hot:false,vx:dx/far*push+(Math.random()-.5)*2,vy:(Math.random()-.6)*(big?2:4),vz:dz/far*push+(Math.random()-.5)*2,
        rx:(Math.random()-.5)*spin*2,ry:(Math.random()-.5)*spin,age:0,life:big?18+Math.random()*6:7+Math.random()*3,size:mesh.scale.x,burn:big?0:.02});
    }
  }
  // flat plates of the ship's own paint, torn off where it is struck
  function shedPlates(three,scene,mesh,kind,count,big) {
    const kit=hullParts(three);
    if(!kit.plates){
      kit.plates={};kit.sheet=new three.BoxGeometry(1,.12,.66);
      for(const [name,colour] of [['isd','#8b92a0'],['rebel','#c4c5c6'],['tie','#4c525e'],['xwing','#d4d4cc'],['red','#96302a'],['dark','#35383f']])
        kit.plates[name]=new three.MeshBasicMaterial({color:colour,fog:false});
    }
    const at=mesh.geometry.attributes.position.array, tris=at.length/9, spot=Math.floor(Math.random()*tris)*9;
    const local=mesh.position.clone().set((at[spot]+at[spot+3]+at[spot+6])/3,(at[spot+1]+at[spot+4]+at[spot+7])/3,(at[spot+2]+at[spot+5]+at[spot+8])/3);
    const world=local.applyMatrix4(mesh.matrixWorld);
    for(let i=0;i<count&&wreckage.length<240;i++){
      const shade=i%4===3?'dark':kind==='rebel'&&i%3===1?'red':kind, plate=new three.Mesh(kit.sheet,kit.plates[shade]);
      const size=(big?1:.42)*(.6+Math.random()*.9), a=Math.random()*Math.PI*2, v=(big?5:6)*(.4+Math.random());
      plate.position.copy(world);plate.scale.setScalar(size);plate.rotation.set(Math.random()*6,Math.random()*6,Math.random()*6);
      plate.frustumCulled=false;plate.matrixAutoUpdate=true;scene.add(plate);
      wreckage.push({mesh:plate,hot:false,vx:Math.cos(a)*v,vy:2+Math.random()*3,vz:Math.sin(a)*v,rx:(Math.random()-.5)*7,ry:(Math.random()-.5)*7,age:0,life:2.5+Math.random()*3,size});
    }
    shed(three,scene,world.x,world.y,world.z,big?3:1,big?.9:.4,big?7:8);
  }
  function chipHull(three,scene,unit,mesh,kind,big) {
    const data=mesh.userData, top=unit.cwMax||unit.hp||1;
    if(data.seenHp==null||unit.hp>data.seenHp)data.seenHp=unit.hp;
    const lost=data.seenHp-unit.hp;
    if(!unit.alive||lost<top*(big?.008:.05))return;
    data.seenHp=unit.hp;
    shedPlates(three,scene,mesh,kind,big?5:3,big);
  }
  function dropShips(scene,keep) {
    if(!keep){for(const b of booms)scene.remove(b.mesh);booms=[];for(const d of wreckage)scene.remove(d.mesh);wreckage=[];hullClock=null;}
    for(const [unit,mesh] of shipMeshes)if(!keep?.has(unit)){scene.remove(mesh);mesh.material.dispose?.();shipMeshes.delete(unit);}
  }
  function fighterFinish(material) {
    material.onBeforeCompile=shader=>{
      shader.vertexShader='varying vec3 cwHullPoint;\n'+shader.vertexShader.replace(
        '#include <begin_vertex>','#include <begin_vertex>\ncwHullPoint=position;'
      );
      shader.fragmentShader=`varying vec3 cwHullPoint;
        float cwSeam(vec2 p) {
          vec2 cell = fract(p);
          vec2 edge = min(cell, 1.0 - cell);
          vec2 width = max(fwidth(p), vec2(0.001));
          vec2 ink = (1.0 - smoothstep(vec2(0.035), vec2(0.035) + width, edge)) *
            (1.0 - smoothstep(vec2(0.10), vec2(0.33), width));
          return max(ink.x, ink.y);
        }
      `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        vec3 surface = abs(cross(dFdx(cwHullPoint), dFdy(cwHullPoint)));
        surface /= max(surface.x + surface.y + surface.z, 1e-8);
        vec3 panels = cwHullPoint * vec3(14.0, 17.0, 15.0) + vec3(0.39, 0.21, 0.11);
        float seam = dot(surface, vec3(cwSeam(panels.yz), cwSeam(panels.xz), cwSeam(panels.xy)));
        vec3 brush = cwHullPoint * vec3(210.0, 325.0, 290.0);
        float grain = cos(brush.x) * cos(brush.y + brush.z);
        grain *= 1.0 - smoothstep(0.35, 2.5, max(fwidth(brush.x), fwidth(brush.y + brush.z)));
        diffuseColor.rgb *= 1.0 - 0.24 * seam + 0.045 * grain;
      `);
    };
  }
  function drawFleet(three,scene,renderTime) {
    dropShips(scene,fleet);
    const now=fleetTime();
    // a new battle leaves the old one's wreckage behind
    if(fleetDrawn!==fleetBattle){dropShips(scene);fleetDrawn=fleetBattle;}
    drift3d(scene,now);
    for(const unit of fleet){
      const [kind,size]=SHIP[unitKey(unit)]||[], big=size>20;
      if(!kind)continue;
      let mesh=shipMeshes.get(unit);
      if(!mesh){
        const geometry=shipModel(three,kind);
        mesh=new three.Mesh(geometry,new three.MeshBasicMaterial({vertexColors:true,fog:false,side:three.DoubleSide}));
        if(!big)fighterFinish(mesh.material);
        mesh.userData.kind=kind;mesh.rotation.order='YZX';mesh.frustumCulled=false;mesh.matrixAutoUpdate=true;
        shipMeshes.set(unit,mesh);scene.add(mesh);
      }
      const dead=unit.alive?null:now-(unit.cwWreckAt??(unit.cwWreckAt=now));
      if(unit.alive)unit.cwWreckAt=null;
      // it comes apart into the void
      if(dead==null){mesh.userData.burst=false;mesh.userData.burstLate=null;}
      else if(!mesh.userData.burst&&!unit.cwDocked){mesh.userData.burst=true;burstShip(three,scene,mesh,size);}
      // the big one breaks up only when the last blast goes off
      if(dead!=null&&mesh.userData.burstLate!=null&&dead>mesh.userData.burstLate){
        mesh.userData.burstLate=null;
        const at=mesh.position;
        shed(three,scene,at.x,at.y,at.z,40,1.4,11);
        breakApart(three,scene,mesh,kind);
        mesh.visible=false;
      }
      // once it has burst only its pieces are left
      mesh.visible=!unit.gone&&!unit.cwDocked&&!(dead!=null&&(size<=20||dead>2.15&&mesh.userData.burstLate==null));
      if(!mesh.visible)continue;
      const climb=unit.y-(unit.cwPrevY??unit.y);unit.cwPrevY=unit.y;
      unit.cwPitch=(unit.cwPitch||0)+(Math.max(-.5,Math.min(.5,climb*2.5))-(unit.cwPitch||0))*.08;
      const out=simClock()-(unit.cwLaunched??-9), grow=out<0?1:Math.min(1,.3+out*.7);
      const rolled=simClock()-(unit.cwRollAt??-Infinity), roll=rolled>=0&&rolled<.8?rolled/.8*Math.PI*2:0;
      unit.cwBankNow=(unit.cwBankNow||0)+(Math.max(-.9,Math.min(.9,(unit.cwBank||0)*(big?.25:.5)))-(unit.cwBankNow||0))*.1;
      const path=unit.cwFly;
      if(big){
        mesh.position.set(path?path.x:unit.x,(unit.y||0)+.55*(unit.sc||1),path?path.z:unit.z);
        mesh.rotation.set(unit.cwBankNow+(dead||0)*.12,-(path?path.h:unit.face||0)+(dead||0)*.05,unit.cwPitch-(dead||0)*.04);
      }else{
        const view=mesh.userData.flightPose=(unit===pilot.unit&&pilot.render)||
          updateFighterPose(mesh.userData.flightPose,unit,renderTime);
        mesh.position.set(view.x,view.y,view.z);
        mesh.rotation.set(view.bank+roll,-view.yaw,view.pitch);
      }
      mesh.scale.setScalar(size*grow);
      if(big){manTurrets(three,unit,mesh,kind,size);raiseShield(three,unit,mesh,size,now);}
      mesh.updateMatrix();mesh.updateMatrixWorld(true);
      mesh.material.color.setScalar(dead!=null?Math.max(.28,1-dead*.4):!big&&hurtAge(unit,simClock())<.06?1.2:1);
      wound(three,scene,unit,mesh,big,now);
      chipHull(three,scene,unit,mesh,kind,big);
      if(unit===pilot.unit&&!pilot.chase)mesh.visible=false;
    }
  }

  // ---- deep space: no ground under the fleet, only layers of stars, clouds and a planet far below ----
  let sky=null, skyBroken=false;
  const roll=(a,b,c)=>{const v=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453;return v-Math.floor(v);};
  // smooth noise over the surface of a ball, several grains laid over each other
  function cloudiness(x,y,z,grains) {
    let sum=0, weight=.5, size=2.2;
    for(let o=0;o<grains;o++,weight*=.5,size*=2.1){
      const px=x*size, py=y*size, pz=z*size, ix=Math.floor(px), iy=Math.floor(py), iz=Math.floor(pz);
      const fx=px-ix, fy=py-iy, fz=pz-iz, sx=fx*fx*(3-2*fx), sy=fy*fy*(3-2*fy), sz=fz*fz*(3-2*fz);
      const mix=(p,q,k)=>p+(q-p)*k, at=(i,j,k)=>roll(ix+i,iy+j,iz+k);
      sum+=weight*mix(mix(mix(at(0,0,0),at(1,0,0),sx),mix(at(0,1,0),at(1,1,0),sx),sy),mix(mix(at(0,0,1),at(1,0,1),sx),mix(at(0,1,1),at(1,1,1),sx),sy),sz);
    }
    return sum;
  }
  const DISH=(()=>{const v=[.82,.34,.45], size=Math.hypot(...v);return v.map(c=>c/size);})(), DISH_SIZE=.36;
  const clamp01=v=>v<0?0:v>1?1:v;
  // the armoured skin of the battle station, at the point d of the ball
  function plating(d,u,v) {
    const [x,y,z]=d;
    let tone=.46+(roll(Math.floor(u*40),Math.floor(v*22),1)-.5)*.13+(roll(Math.floor(u*160),Math.floor(v*88),2)-.5)*.1;
    if((u*160)%1<.09||(v*88)%1<.11)tone-=.07;
    if((v*14)%1<.035)tone-=.14;
    let warm=[tone,tone*1.02,tone*1.07];
    // lit windows huddle into districts
    if(roll(Math.floor(u*72),Math.floor(v*40),3)>.62&&roll(Math.floor(u*1024),Math.floor(v*512),4)>.93)warm=[1,.92,.66];
    // the great trench round the middle, and two smaller ones
    const belt=Math.abs(y);
    if(belt<.024){warm=[.1,.11,.13];if(belt>.008&&belt<.017&&roll(Math.floor(u*900),y>0?1:0,5)>.55)warm=[1,.86,.55];if(belt<.004&&(u*220)%1<.5)warm=[.3,.32,.36];}
    else if(belt<.033)warm=[.66,.68,.72];
    if(Math.abs(belt-.52)<.006||y>.1&&Math.abs(((u*6)%1)-.5)<.004)warm=[.2,.21,.24];
    // the dish of the superlaser
    const near=Math.acos(Math.max(-1,Math.min(1,x*DISH[0]+y*DISH[1]+z*DISH[2])));
    if(near<DISH_SIZE+.035){
      // round the dish's own axis, so the spokes are even however it is turned
      const flat=Math.hypot(DISH[0],DISH[2]), east=[DISH[2]/flat,0,-DISH[0]/flat];
      const north=[DISH[1]*east[2]-DISH[2]*east[1],DISH[2]*east[0]-DISH[0]*east[2],DISH[0]*east[1]-DISH[1]*east[0]];
      const k=near/DISH_SIZE, side=Math.atan2(x*north[0]+y*north[1]+z*north[2],x*east[0]+y*east[1]+z*east[2]);
      if(k>1)warm=[.62,.64,.69];
      else if(k>.93)warm=[.82,.84,.9];
      else{
        const ring=(k*6)%1<.12?.62:.27+k*.12;
        warm=[ring,ring,ring*1.08];
        if(Math.abs(((side/(Math.PI*2)*8+8)%1)-.5)<.035/(k+.1))warm=[.55,.57,.63];
        if(k<.24)warm=[.4,.42,.46];
        if(k<.15)warm=[.12,.14,.15];
        if(k<.085)warm=[.5,1,.55];
      }
    }
    return warm;
  }
  // worlds: sand, ice or a banded giant
  function ground(d,kind) {
    const [x,y,z]=d;
    if(/ice/.test(kind)){
      const n=cloudiness(x*2,y*2,z*2,5), crack=Math.abs(cloudiness(x*4+9,y*4,z*4,4)-.48)<.012;
      const tone=n>.55?[.93,.96,1]:n>.46?[.66,.8,.93]:[.32,.48,.7];
      return crack?[.22,.4,.62]:tone;
    }
    const n=cloudiness(x*1.6,y*1.6,z*1.6,6), swirl=cloudiness(x*3+5,y*3,z*3,4);
    if(/desert/.test(kind)){
      const ridge=cloudiness(x*7,y*7,z*7,4), mix=clamp01((n-.38)*4);
      return [.5+mix*.42+ridge*.12-.06,.28+mix*.45+ridge*.08-.04,.17+mix*.29];
    }
    const band=Math.sin(y*17+swirl*9+Math.sin(x*3)*.7), k=clamp01(band*.5+.5), fine=(n-.5)*.5;
    return [.32+k*.5+fine,.22+k*.42+fine*.8,.3+k*.2+fine*.6];
  }
  function heavenly(three,kind,add) {
    const moon=/deathstar/.test(kind), radius=moon?118:96;
    const ball=new three.SphereGeometry(radius,192,128), points=ball.attributes.position, shade=[];
    const light=[-.55,.65,.52], far=Math.hypot(...light);
    for(let i=0;i<points.count;i++){
      const d=[points.getX(i)/radius,points.getY(i)/radius,points.getZ(i)/radius];
      let n=d, r=radius, fill=0;
      if(moon){
        const near=Math.acos(Math.max(-1,Math.min(1,d[0]*DISH[0]+d[1]*DISH[1]+d[2]*DISH[2])));
        if(near<DISH_SIZE){
          // the dish is a real hollow, and is lit like one
          r=radius*(1-.13*(1-(near/DISH_SIZE)**2));
          const hollow=d.map((c,j)=>DISH[j]*2-c), size=Math.hypot(...hollow);n=hollow.map(c=>c/size);fill=.42;
        }else if(Math.abs(d[1])<.02)r=radius*.985;
        if(r!==radius)points.setXYZ?.(i,d[0]*r,d[1]*r,d[2]*r);
      }
      const lit=Math.max(fill,(n[0]*light[0]+n[1]*light[1]+n[2]*light[2])/far), sun=.035+1.05*Math.pow(lit,.9);
      shade.push(sun,sun,sun*1.04);
    }
    ball.setAttribute('color',new three.Float32BufferAttribute(shade,3));
    const W=moon?2048:1024, H=W/2, pixels=new Uint8Array(W*H*4);
    for(let row=0;row<H;row++){
      const v=(row+.5)/H, theta=(1-v)*Math.PI, st=Math.sin(theta), ct=Math.cos(theta);
      for(let col=0;col<W;col++){
        const u=(col+.5)/W, phi=u*Math.PI*2, d=[-Math.cos(phi)*st,ct,Math.sin(phi)*st];
        const tone=moon?plating(d,u,v):ground(d,kind), at=(row*W+col)*4;
        pixels[at]=clamp01(tone[0])*255;pixels[at+1]=clamp01(tone[1])*255;pixels[at+2]=clamp01(tone[2])*255;pixels[at+3]=255;
      }
    }
    const skin=new three.DataTexture(pixels,W,H,three.RGBAFormat,three.UnsignedByteType);
    skin.colorSpace=three.SRGBColorSpace;skin.magFilter=three.LinearFilter;skin.minFilter=three.LinearMipmapLinearFilter;skin.generateMipmaps=true;skin.anisotropy=8;skin.needsUpdate=true;
    const planet=add(new three.Mesh(ball,new three.MeshBasicMaterial({map:skin,vertexColors:true,fog:false})),-20);
    planet.position.set(moon?-118:-135,moon?-196:-200,moon?-165:-170);
    if(!moon&&three.ShaderMaterial){
      // a rim of air
      const air=new three.ShaderMaterial({transparent:true,depthWrite:false,side:three.BackSide,blending:three.AdditiveBlending,
        uniforms:{uColor:{value:new three.Color(...(/ice/.test(kind)?[.45,.75,1]:/desert/.test(kind)?[1,.62,.3]:[.75,.55,1]))}},
        vertexShader:'varying vec3 vN; varying vec3 vEye; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.0); vN=normalMatrix*normal; vEye=-mv.xyz; gl_Position=projectionMatrix*mv; }',
        fragmentShader:'uniform vec3 uColor; varying vec3 vN; varying vec3 vEye; void main(){ float k=clamp(abs(dot(normalize(vN),normalize(vEye)))/0.36,0.0,1.0); gl_FragColor=vec4(uColor,k*k*0.75); }'});
      const halo=add(new three.Mesh(new three.SphereGeometry(radius*1.07,96,64),air),-19);
      halo.position.copy(planet.position);planet.userData.halo=halo;
    }
    if(!moon)return {planet,beam:null};
    const rig=add(new three.Group(),-18);
    const mount=(mesh,order)=>{mesh.frustumCulled=false;mesh.renderOrder=order;rig.add(mesh);return mesh;};
    const beam=superweapon(three,mount,new three.Vector3(),radius);
    if(beam){beam.rig=rig;rig.position.copy(planet.position);}
    return {planet,beam};
  }
  // ---- the superlaser ----
  // light with soft edges: brightest where the tube faces the eye, with power running along it
  function beamSkin(three,colour,sharp,white) {
    return new three.ShaderMaterial({transparent:true,depthWrite:false,blending:three.AdditiveBlending,
      uniforms:{uColor:{value:new three.Color(...colour)},uTime:{value:0},uOpacity:{value:0},uSharp:{value:sharp},uWhite:{value:white},uLength:{value:1}},
      vertexShader:'varying vec3 vN; varying vec3 vEye; varying float vAlong; void main(){ vAlong=position.y+0.5; vec4 mv=modelViewMatrix*vec4(position,1.0); vN=normalMatrix*normal; vEye=-mv.xyz; gl_Position=projectionMatrix*mv; }',
      fragmentShader:[
        'uniform vec3 uColor; uniform float uTime; uniform float uOpacity; uniform float uSharp; uniform float uWhite; uniform float uLength;',
        'varying vec3 vN; varying vec3 vEye; varying float vAlong;',
        'void main(){',
        '  float k=abs(dot(normalize(vN),normalize(vEye)));',
        '  float run=vAlong*uLength;',
        '  float pulse=0.8+0.2*sin(run*0.11-uTime*31.0)+0.12*sin(run*0.37-uTime*57.0);',
        '  float ends=smoothstep(0.0,0.01,vAlong)*(1.0-smoothstep(0.65,1.0,vAlong));',
        '  vec3 tint=mix(uColor,vec3(1.0),pow(k,5.0)*uWhite);',
        '  gl_FragColor=vec4(tint,clamp(pow(k,uSharp)*pulse*ends*uOpacity,0.0,1.0));',
        '}'].join('\n')});
  }
  // a blinding point with its flare
  function flareTexture(three) {
    const n=128, pixels=new Uint8Array(n*n*4);
    for(let row=0;row<n;row++)for(let col=0;col<n;col++){
      const x=(col+.5)/n*2-1, y=(row+.5)/n*2-1, r=Math.hypot(x,y);
      const rays=Math.exp(-Math.abs(y)*38)*Math.max(0,1-Math.abs(x))+Math.exp(-Math.abs(x)*38)*Math.max(0,1-Math.abs(y))*.6;
      const light=Math.min(1,Math.exp(-r*r*26)+Math.exp(-r*r*5)*.45+rays*.55)*Math.max(0,1-r*r*r);
      const white=Math.exp(-r*r*30), at=(row*n+col)*4;
      pixels[at]=90+165*white;pixels[at+1]=255;pixels[at+2]=120+135*white;pixels[at+3]=light*255;
    }
    const texture=new three.DataTexture(pixels,n,n,three.RGBAFormat,three.UnsignedByteType);
    texture.magFilter=texture.minFilter=three.LinearFilter;texture.needsUpdate=true;
    return texture;
  }
  function superweapon(three,add,middle,radius) {
    if(!three.ShaderMaterial||!three.Sprite)return null;
    const rod=new three.CylinderGeometry(1,1,1,28,24,true), up=new three.Vector3(0,1,0);
    const strut=(from,to,width,skin)=>{
      const way=to.clone().sub(from), mesh=add(new three.Mesh(rod,skin),-18);
      mesh.position.copy(from).add(to).multiplyScalar(.5);skin.uniforms.uLength.value=way.length();
      mesh.scale.set(width,way.length(),width);mesh.quaternion.setFromUnitVectors(up,way.clone().normalize());
      mesh.visible=false;mesh.userData.width=width;
      return mesh;
    };
    const axis=new three.Vector3(...DISH), focus=middle.clone().addScaledVector(axis,radius*1.2);
    const east=new three.Vector3().crossVectors(up,axis).normalize(), north=new three.Vector3().crossVectors(axis,east);
    const rimAt=i=>{
      const a=i/8*Math.PI*2, lean=radius*Math.sin(DISH_SIZE*.93);
      return middle.clone().addScaledVector(axis,radius*Math.cos(DISH_SIZE*.93)).addScaledVector(east,Math.cos(a)*lean).addScaledVector(north,Math.sin(a)*lean);
    };
    const thin=Array.from({length:8},(_,i)=>strut(rimAt(i),focus,1.5,beamSkin(three,[.2,1,.35],2.2,.9)));
    // dead along the dish's axis: a white-hot core inside two sheaths of light
    const out=focus.clone().addScaledVector(axis,900);
    const main=[[1.7,[.55,1,.6],.8,1],[4.6,[.2,1,.35],2.4,.55],[11,[.05,.85,.3],4,0]].map(([width,colour,sharp,white])=>strut(focus,out,width,beamSkin(three,colour,sharp,white)));
    const map=flareTexture(three);
    const flare=add(new three.Sprite(new three.SpriteMaterial({map,transparent:true,depthWrite:false,blending:three.AdditiveBlending,fog:false})),-17);
    flare.position.copy(focus);flare.visible=false;
    // motes of light drawn in while it charges
    const count=160, motes=new Float32Array(count*3), seeds=Array.from({length:count},(_,i)=>[i*2.399,Math.acos(1-2*((i*37)%count)/count),(i*.618)%1]);
    const cloud=new three.BufferGeometry();cloud.setAttribute('position',new three.BufferAttribute(motes,3));
    const sparks=add(new three.Points(cloud,new three.PointsMaterial({color:'#8dff9a',size:2.6,sizeAttenuation:false,transparent:true,blending:three.AdditiveBlending,depthWrite:false,fog:false})),-17);
    sparks.visible=false;
    return {thin,main,flare,sparks,motes,seeds,focus,born:null};
  }
  // once in a while: three and a half seconds of charging, two of fire
  function superlaser(beam,now) {
    if(beam.born==null)beam.born=now;
    const beat=(now-beam.born+66)%75, charge=beat<3.5?beat/3.5:0, fire=beat>=3.5&&beat<5.6?(beat-3.5)/2.1:null, on=beat<5.6;
    beam.thin.forEach((mesh,i)=>{
      const lit=on?Math.max(0,Math.min(1,(beat-.3-i*.22)*3)):0;
      mesh.visible=lit>0;if(!mesh.visible)return;
      const skin=mesh.material.uniforms, swell=fire!=null?1.3*(1-fire*fire):.35+charge*charge;
      mesh.scale.x=mesh.scale.z=mesh.userData.width*swell*(1+.25*Math.sin(now*47+i));
      skin.uTime.value=now;skin.uOpacity.value=lit*(fire!=null?1-fire*fire:.35+charge*.65);
      mesh.updateMatrix();
    });
    // the great beam bursts out wide, holds, and narrows to nothing
    const swell=fire==null?0:Math.min(1,fire*9)*(1+.5*Math.exp(-fire*14))*(fire>.65?1-(fire-.65)/.35:1);
    beam.main.forEach((mesh,i)=>{
      mesh.visible=swell>.02;if(!mesh.visible)return;
      mesh.scale.x=mesh.scale.z=mesh.userData.width*swell*(1+.08*Math.sin(now*39+i*2));
      mesh.material.uniforms.uTime.value=now;mesh.material.uniforms.uOpacity.value=[1,.85,.55][i]*Math.min(1,swell);
      mesh.updateMatrix();
    });
    beam.flare.visible=on;
    if(on)beam.flare.scale.setScalar(fire!=null?95*Math.max(.05,swell)+8*Math.sin(now*51):6+charge*charge*34+2*Math.sin(now*33));
    beam.sparks.visible=on&&fire==null;
    if(beam.sparks.visible){
      beam.seeds.forEach(([a,b,phase],i)=>{
        const reach=(1-(now*.9+phase)%1)*26*(.4+charge);
        beam.motes[i*3]=beam.focus.x+Math.sin(b)*Math.cos(a)*reach;beam.motes[i*3+1]=beam.focus.y+Math.cos(b)*reach;beam.motes[i*3+2]=beam.focus.z+Math.sin(b)*Math.sin(a)*reach;
      });
      beam.sparks.geometry.attributes.position.needsUpdate=true;
    }
  }
  function buildSky(three,kind) {
    let seed=7;
    const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
    const group=new three.Group(), layers=[];
    const add=(mesh,order)=>{mesh.frustumCulled=false;mesh.renderOrder=order;group.add(mesh);return mesh;};
    const flat={fog:false,depthWrite:false};
    // Three depths of stars: the nearer layer slides faster when the camera moves
    for(const [count,depth,size,drift] of [[1500,-260,1,.6],[800,-110,2,1.8],[260,-40,3,4.5]]){
      const at=new Float32Array(count*3), colour=new Float32Array(count*3), span=520;
      for(let i=0;i<count;i++){
        at.set([(rnd()-.5)*span*2,depth+(rnd()-.5)*24,(rnd()-.5)*span*2],i*3);
        const warm=rnd(), light=.45+rnd()*.55;
        colour.set([light*(warm>.85?1:.82),light*(warm>.85?.85:.9),light*(warm>.85?.65:1)],i*3);
      }
      const geometry=new three.BufferGeometry();
      geometry.setAttribute('position',new three.BufferAttribute(at,3));
      geometry.setAttribute('color',new three.BufferAttribute(colour,3));
      const material=new three.PointsMaterial({size,sizeAttenuation:false,vertexColors:true,...flat});
      layers.push({mesh:add(new three.Points(geometry,material),-30),drift,span});
    }
    // Nebulae: flat clouds of light that fade out towards their rims
    const cloud=(x,y,z,radius,hex)=>{
      const tone=new three.Color(hex), at=[0,0,0], colour=[tone.r,tone.g,tone.b];
      for(let i=0;i<=24;i++){
        const a=i/24*Math.PI*2, r=radius*(.7+.3*Math.sin(a*3+x));
        at.push(Math.cos(a)*r,0,Math.sin(a)*r*.6);colour.push(0,0,0);
      }
      const order=[];for(let i=1;i<=24;i++)order.push(0,i+1,i);
      const geometry=new three.BufferGeometry();
      geometry.setAttribute('position',new three.Float32BufferAttribute(at,3));
      geometry.setAttribute('color',new three.Float32BufferAttribute(colour,3));
      geometry.setIndex(order);
      const mesh=add(new three.Mesh(geometry,new three.MeshBasicMaterial({vertexColors:true,blending:three.AdditiveBlending,transparent:true,side:three.DoubleSide,...flat})),-40);
      mesh.position.set(x,y,z);
    };
    cloud(-150,-230,-90,190,'#241a52');cloud(190,-240,30,170,'#3d1230');cloud(30,-250,-260,230,'#0d2748');cloud(-60,-235,160,120,'#123a44');
    // What hangs below the fleet depends on the map
    const {planet,beam}=heavenly(three,kind,add);
    {
      const count=2600, at=new Float32Array(count*3), colour=new Float32Array(count*3);
      for(let i=0;i<count;i++){
        const y=rnd()*2-1, a=rnd()*Math.PI*2, w=Math.sqrt(1-y*y), light=.25+rnd()*.7;
        at.set([Math.cos(a)*w*520,y*520,Math.sin(a)*w*520],i*3);
        colour.set([light,light*(.85+rnd()*.15),light*(.85+rnd()*.3)],i*3);
      }
      const shell=new three.BufferGeometry();
      shell.setAttribute('position',new three.BufferAttribute(at,3));shell.setAttribute('color',new three.BufferAttribute(colour,3));
      add(new three.Points(shell,new three.PointsMaterial({size:2,sizeAttenuation:false,vertexColors:true,...flat})),-30);
    }
    // Dust all around the fleet, above and below, rushing in from ahead
    const motes=420, streak=new Float32Array(motes*6), tint=new Float32Array(motes*6), seeds=[];
    for(let i=0;i<motes;i++){
      seeds.push([(rnd()-.5)*320,rnd()<.8?-6-rnd()*90:4+rnd()*30,rnd()*360,18+rnd()*46]);
      const light=.35+rnd()*.5;
      tint.set([light*.7,light*.8,light,0,0,0],i*6);
    }
    const lines=new three.BufferGeometry();
    lines.setAttribute('position',new three.BufferAttribute(streak,3));
    lines.setAttribute('color',new three.BufferAttribute(tint,3));
    const dust=add(new three.LineSegments(lines,new three.LineBasicMaterial({vertexColors:true,blending:three.AdditiveBlending,transparent:true,...flat})),-10);
    return {kind,group,layers,planet,beam,dust,seeds,spin:/deathstar/.test(kind)?0:.02,hidden:new Set(),dark:new three.Color('#03040b'),time:null};
  }
  function spaceSky(three,scene,camera,space,now,kind) {
    if(!three)return;
    try{drawDomes(three,scene);drawBlasts(three,scene);drawSwords(three,scene,simClock());}catch(e){console.warn('clone wars dome',e);}
    if(skyBroken)return;
    try{
      if(!space){
        if(sky&&sky.group.parent){scene.remove(sky.group);for(const mesh of sky.hidden)mesh.visible=true;sky.hidden.clear();}
        dropShips(scene);shipsLive=false;
        return;
      }
      if(sky&&sky.kind!==kind){scene.remove(sky.group);for(const mesh of sky.hidden)mesh.visible=true;sky=null;}
      sky=sky||buildSky(three,kind);
      if(sky.group.parent!==scene)scene.add(sky.group);
      // whatever is as wide as a landscape is the landscape: it goes
      for(const child of scene.children){
        if(child.isGroup&&child.visible&&child.children.some(tile=>tile.isLOD||tile.userData?.ci!=null)){child.visible=false;sky.hidden.add(child);continue;}
        if(child===sky.group||!child.isMesh||!child.visible)continue;
        // round blob shadows lie on a floor that is not there
        if(child.isInstancedMesh){if(child.geometry.type==='CircleGeometry'){child.visible=false;sky.hidden.add(child);}continue;}
        const geometry=child.geometry;
        if(!geometry.boundingBox)geometry.computeBoundingBox();
        const box=geometry.boundingBox;
        if(Math.max(box.max.x-box.min.x,box.max.z-box.min.z)*Math.max(child.scale.x,child.scale.z)<60)continue;
        child.visible=false;sky.hidden.add(child);
      }
      for(const mesh of sky.hidden)mesh.visible=false;
      try{drawFleet(three,scene,now);shipsLive=true;}catch(e){shipsLive=false;console.warn('clone wars ships',e);}
      if(scene.background?.copy)scene.background.copy(sky.dark);
      if(scene.fog?.color){scene.fog.color.copy(sky.dark);scene.fog.near=600;scene.fog.far=1600;}
      const dt=Math.max(0,Math.min(.1,now-(sky.time??now)));sky.time=now;
      if(sky.beam)superlaser(sky.beam,now);
      for(const layer of sky.layers){
        layer.mesh.position.x-=layer.drift*dt;
        if(layer.mesh.position.x<-layer.span*.4)layer.mesh.position.x+=layer.span*.4;
        layer.mesh.updateMatrix();
      }
      sky.planet.rotation.y+=dt*sky.spin;
      // so far away that it barely slides when the camera moves
      if(camera?.position){sky.planet.position.set(camera.position.x*.35-120,-200,camera.position.z*.35-190);sky.planet.updateMatrix();const halo=sky.planet.userData.halo;if(halo){halo.position.copy(sky.planet.position);halo.updateMatrix();}if(sky.beam){sky.beam.rig.position.copy(sky.planet.position);sky.beam.rig.updateMatrix();}}
      const at=sky.dust.geometry.attributes.position, cx=camera?.position?.x||0, cz=(camera?.position?.z||0)-90;
      // the box around the camera only decides where a speck reappears, not where it is
      const near=(v,mid,size)=>mid+((((v-mid+size/2)%size)+size)%size)-size/2;
      sky.seeds.forEach((seed,i)=>{
        seed[2]+=seed[3]*dt;
        const x=near(seed[0],cx,320), z=near(seed[2],cz,360), length=seed[3]*.16;
        at.array.set([x,seed[1],z,x,seed[1],z-length],i*6);
      });
      at.needsUpdate=true;
      sky.group.updateMatrixWorld(true);
    }catch(error){skyBroken=true;console.warn('clone wars sky',error);}
  }

  function isFighter(unit){return !!fighterArt[unitKey(unit)];}
  // Called from the game's vehicle painter; returns the point shots leave from
  function paintFighter(layer,rect,color,ground,unit,t) {
    const name=fighterArt[unitKey(unit)], sprite=droidArt[name], dir=unit.dir;
    // Keep every pixel inside the game's 96-pixel sprite cell
    let side=dir;
    if(!sprite.ground){
      const dt=Math.max(0,Math.min(.1,t-(unit.cwSideT??t)));unit.cwSideT=t;
      if(unit.cwHead==null){unit.cwHead=unit.cwSide=dir;unit.cwOff=0;}
      // the nose may point almost straight at the camera: wait until the new side is certain
      unit.cwOff=dir===unit.cwHead?0:unit.cwOff+dt;
      if(unit.cwOff>.4){unit.cwHead=dir;unit.cwOff=0;}
      const rate=2*dt/(flight[unitKey(unit)]?.big?3:.45);
      unit.cwSide=Math.max(-1,Math.min(1,unit.cwSide+Math.max(-rate,Math.min(rate,unit.cwHead-unit.cwSide))));
      side=(unit.cwSide<0?-1:1)*Math.max(.22,Math.abs(unit.cwSide));
    }
    if(unit.cwDocked&&unit.alive){unit.dirty=true;unit.cwAnim=true;return [Cc(),ground-20];}
    const grow=Math.min(1,.3+(t-(unit.cwLaunched??-9))*.7);
    // the game mirrors what is drawn when the unit faces left
    const k=side*dir*grow;
    const model=shipsLive&&!sprite.ground&&inSpace(), sink=model?2+Math.round(sprite.rows.length/2):0;
    const put=(x,y,w,h,c)=>{
      y+=sink;
      let left=Math.round(x*k), right=Math.round((x+w)*k);
      if(left>right)[left,right]=[right,left];
      const from=Math.max(-47,left), to=Math.min(47,Math.max(right,left+1)), top=Math.max(-83,y), end=Math.min(11,y+h);
      if(c&&to>from&&end>top)rect(layer,from,ground+top,to-from,end-top,color(c),false);
    };
    const width=sprite.rows[0].length, height=sprite.rows.length, left=-Math.round(width/2);
    unit.dirty=true;
    unit.cwMax=Math.max(unit.cwMax||0,unit.hp);
    const shots=unit.lastShotT??(unit.mflash>0?t:null);
    if(!sprite.ground&&shots!=null&&shots!==unit.cwSeen){unit.cwSeen=shots;unit.cwGun=unit.cwNext||0;unit.cwNext=1-unit.cwGun;}
    const mouth=sprite.guns[unit.cwGun||0], next=sprite.guns[unit.cwNext||0];
    unit.cwAnim=unit.alive||unit.cwDead==null||t-unit.cwDead<9;
    if(sprite.ground)return paintGround(put,unit,t,sprite,name,ground,mouth);
    if(!unit.alive){
      if(unit.cwDead==null||t<unit.cwDead)unit.cwDead=t;
      const age=t-unit.cwDead, space=inSpace();
      if(!unit.cwStyle){unit.cwStyle=DEATHS.fighter[unit.id%DEATHS.fighter.length];unit.cwThrown=[];}
      const style=unit.cwStyle, burnt=age>.9?burntPal(name,sprite):sprite.pal;
      if(model)return [Cc(),ground-20];
      const lifted=-13-Math.round(height/2);
      if(style==='adrift'&&model){
        for(let i=0;i<3;i++){const n=Math.floor(age*12)+i*19+unit.id;if(n%5<2)put((n*7)%27-13,lifted+(n*5)%13-6,2,1,'#bfe8ff');}
        return [Cc(),ground-20];
      }
      if(style==='adrift'){
        // dead stick: the lamps go out and the hull drifts, turning slowly
        const angle=space?age*.28:Math.min(1,age)*.5, cs=Math.cos(angle), sn=Math.sin(angle), mid=width/2, half=height/2;
        const cy=Math.round(lifted+(space?Math.sin(age*.5)*3:Math.min(1,age/1.6)**2*(-8-lifted)));
        const dull=age>1.5?dimPal(name,sprite.pal,.55):Math.floor(age*10)%3===0?dimPal(name,sprite.pal,.8):sprite.pal;
        for(let y=-34;y<=34;y++)for(let x=-46;x<=46;x++){
          const c=sprite.rows[Math.round(y*cs-x*sn+half)]?.[Math.round(x*cs+y*sn+mid)];
          if(c&&c!=='.')put(x,cy+y,1,1,dull[c]);
        }
        for(let i=0;i<3;i++){const n=Math.floor(age*12)+i*19+unit.id;if(n%5<2)put((n*7)%27-13,cy+(n*5)%13-6,2,1,'#bfe8ff');}
        return [Cc(),ground-20];
      }
      if(style==='spiral'||space&&style!=='blast'){
        // The hull tumbles: down to a crash, or slowly end over end in space
        const fall=space?0:Math.min(1,age/1.1), angle=space?age*.7:Math.min(age*7,Math.PI*2+.7);
        const cs=Math.cos(angle), sn=Math.sin(angle), mid=width/2, half=height/2;
        const cy=Math.round(lifted+(-8-lifted)*fall*fall+(space?Math.sin(age*.8)*4:0));
        if(!model)for(let y=-34;y<=34;y++)for(let x=-46;x<=46;x++){
          const sx=Math.round(x*cs+y*sn+mid), sy=Math.round(y*cs-x*sn+half);
          const c=sprite.rows[sy]?.[sx];
          if(c&&c!=='.'&&!(style==='wingoff'&&sx<width*.3&&sy<half))put(x,cy+y,1,1,burnt[c]);
        }
        for(let i=0;i<6;i++){const back=i*4;put(Math.round(Math.cos(angle+3.14)*back*2),cy+Math.round(Math.sin(angle+3.14)*back)-i*2,3,3,i<2?'#ff8a3a':'#55514b');}
        if(!space&&fall>=1&&age<1.4){disc(put,0,-10,13,'#ffb23c');disc(put,0,-10,7,'#fff6cf');ring(put,0,-10,18+Math.round((age-1.1)*80),'#ffd9a0');}
      }else{
        if(!model)wreckPieces(name).forEach((piece,i)=>{
          if(unit.cwThrown.includes(i))return;
          const p=Math.max(0,Math.min(1,(age-i*.05)/.7)), turn=piece.turns[Math.round(p*8)];
          const x=Math.round(piece.mx+(piece.landX-piece.mx)*p*(space?.35:1));
          const y=Math.round(space?piece.my-13+Math.sin(age*.9+i)*3:piece.my-13+(-turn.low-piece.my+13)*p*p-Math.sin(p*Math.PI)*(6+(i*7)%11));
          for(const [dx,dy,c] of turn.out)put(x+dx,y+dy,1,1,burnt[c]);
        });
      }
      if(style!=='spiral'){
        if(age<.1){disc(put,0,-24,17,'#ffb23c');disc(put,0,-24,11,'#fff6cf');}
        else if(age<.22){disc(put,0,-22,13,'#ff7a26');disc(put,2,-24,7,'#ffd76a');}
        if(age<.4)ring(put,0,-22,12+Math.round(age*80),age<.22?'#ffd9a0':'#a8825c');
      }
      for(let i=0;i<26;i++){
        const seed=unit.id*31+i*67, a=(seed%628)/100, v=30+seed%55, life=Math.min(age,space?2.5:.9);
        const y=Math.round(-24+Math.sin(a)*v*life*(space?.35:.6)+(space?0:60*life*life));
        if(!space||age<2.5)put(Math.round(Math.cos(a)*v*life),space?y:Math.min(0,y),i%3?2:3,2,age<.3?'#ffb347':age<.8?'#c05a2a':'#4a443b');
      }
      if(age<5)for(let i=0;i<7;i++){
        const rise=(age*16+i*7)%42, size=rise<16?4:rise<30?3:2;
        put(-18+i*6+Math.round(Math.sin(age*3+i)*3),(space?-18:-8)-Math.round(rise),size,size,rise<12?'#3f3b36':rise<28?'#625f59':'#85827a');
        if(!space&&i%2===0){const f=Math.floor(age*13+i)%3;put(-16+i*6,-5-f,3,4+f,'#e85a1c');put(-15+i*6,-4-f,1,3,'#ffc23c');}
      }
      return [Cc(),ground-20];
    }
    unit.cwDead=null;unit.cwStyle=null;
    const hover=Math.round(Math.sin(t*2.4+unit.id)*2), lift=-13+hover, top=lift-height;
    const shot=unit.mflash>0, jolt=shudder(unit,t), ox=left+Math.round(jolt*.6)-(shot?1:0);
    const speed=Math.hypot(unit.vx3||0,unit.vz3||0), bank=speed>.3?.06:0;
    const pal=hurtAge(unit,t)<.045?whitePal(name,sprite):sprite.pal;
    if(!model)    for(const [ex,ey] of sprite.engines){
      const long=2+Math.floor(t*30+ex+ey)%3+Math.min(14,Math.round(speed*.45));
      put(ox+ex-long,top+ey-1,long,3,'#ff6a2a');put(ox+ex-Math.ceil(long/2),top+ey,Math.ceil(long/2),1,'#ffe7a0');
    }
    const bites=bitesFor(unit,sprite,sprite.rows), sick=lostShare(unit)>.55;
    unit.cwLeanShip=(unit.cwLeanShip||0)+(Math.max(-.14,Math.min(.14,(unit.cwBank||0)*.07))-(unit.cwLeanShip||0))*.08;
    const tilt=(flight[unitKey(unit)]?.big?bank*.4:bank+unit.cwLeanShip)+Math.sin(t*(sick?9:1.3)+unit.id)*(sick?.07:.015);
    // A barrel roll squeezes the hull flat, turns it over and back
    const rolled=t-(unit.cwRollAt??-Infinity), flat=rolled>=0&&rolled<.8?Math.cos(rolled/.8*Math.PI*2):1;
    if(!model)blit(sprite.rows,pal,put,ox,top,(col,row)=>bites.length&&bitten(bites,col,row,6)?null:[0,Math.round((col-width/2)*tilt+(row-height/2)*(flat-1))]);
    if(!model)breakOff(put,unit,t,sprite,sprite.rows,bites,ox,top,0);
    const lost=lostShare(unit), huge=!!flight[unitKey(unit)]?.big;
    if(lost>.2&&!model){
      const fires=Math.min(huge?7:2,1+Math.floor(lost*(huge?8:2)));
      for(let i=0;i<fires;i++){
        const x=ox+8+(unit.id*37+i*29)%Math.max(1,width-16), y=top+3+(unit.id*11+i*13)%Math.max(1,height-6), flick=Math.floor(t*14+i*3)%3;
        put(x,y-flick,3,2+flick,'#ff7a26');put(x+1,y-flick+1,1,1+flick,'#ffd76a');
        for(let k=0;k<3;k++){const d=(t*1.3+i*.37+k/3)%1, size=d<.4?2:3;put(x-Math.round(d*18),y-3-Math.round(d*9),size,size,d<.35?'#5a554e':d<.7?'#7d7a73':'#a19e97');}
      }
      if(huge&&lost>.5){
        // something inside goes off every so often
        const beat=(t+unit.id*.7)%1.7, n=Math.floor((t+unit.id*.7)/1.7)*53+unit.id;
        if(beat<.22){const x=ox+10+n%Math.max(1,width-20), y=top+4+n%Math.max(1,height-8);disc(put,x,y,beat<.1?7:5,'#ff7a26');disc(put,x,y,3,'#fff6cf');ring(put,x,y,8+Math.round(beat*40),'#ffd9a0');}
      }
      unit.cwAnim=true;unit.dirty=true;
    }
    // an ace wears a gold mark that blinks above the hull
    if(unit.cwAce){const y=top-5,x=ox+Math.round(width/2)-2;put(x,y,5,1,'#ffd34a');put(x+1,y+1,3,1,'#ffd34a');put(x+2,y+2,1,1,Math.floor(t*3+unit.id)&1?'#fff3b0':'#ffd34a');}
    if(!model)battleDamage(put,unit,t,sprite,sprite.rows,ox,top);
    sparks(put,unit,t,height,lift);
    if(sprite.capital&&!model){
      const spots=sprite.lamps||(sprite.lamps=Array.from({length:9},(_,i)=>{
        const x=Math.round(width*(.1+i*.095)), y=sprite.rows.findIndex((r,n)=>n>height*.55&&r[x]!=='.');
        return y<0?null:[x,y];
      }).filter(Boolean));
      spots.forEach(([x,y],i)=>{if(Math.floor(t*2.5+i*.7+unit.id)%4===0)put(ox+x,top+y,1,1,i%3?'#ffe9a8':'#ff5a4a');});
      if(unit.mflash>0)unit.cwShot=t;
      const since=shotAge(unit,t);
      // Broadside: the turrets along the hull fire one after another
      if(since<.5)spots.forEach(([x,y],i)=>{
        const a=since-i*.045;
        if(a>=0&&a<.07){disc(put,ox+x,top+y-2,2,sprite.bolt);put(ox+x,top+y-2,1,1,'#ffffff');}
        else if(a>=.07&&a<.3)put(ox+x+Math.round(a*30),top+y-2-Math.round(a*22),5,1,sprite.bolt);
      });
    }else if(speed>.3&&!model){
      for(const [ex,ey] of sprite.engines)for(let i=0;i<4;i++){
        const p=(t*4+i/4+ey)%1;
        put(ox+ex-4-Math.round(p*16),top+ey,p<.5?2:1,1,p<.4?'#ffb070':'#6d6a66');
      }
    }
    const mx=ox+mouth[0], my=top+mouth[1];
    if(shot){disc(put,mx+2,my,3,sprite.bolt);put(mx+1,my-1,4,3,'#ffffff');put(mx+4,my,7,1,sprite.bolt);}
    return [Cc()+Math.round(side*(ox+next[0])),ground+top+next[1]];
  }
  const Cc=()=>48;

  // Walkers and the hover tank: legs stride in the game's own pace, the hull rides on them
  function paintGround(put,unit,t,sprite,name,ground,mouth) {
    const rows=sprite.rows, width=rows[0].length, height=rows.length, ox=-sprite.cx, top=-height+1;
    const hipRow=Math.round(height*(sprite.hip||1));
    if(!unit.alive){
      wreckGround(put,unit,t,sprite,name,hipRow);
      return [Cc(),ground-20];
    }
    unit.cwDead=null;unit.cwStyle=null;
    const speed=Math.hypot(unit.vx3||0,unit.vz3||0), moving=speed>.12;
    const dt=Math.max(0,Math.min(.1,t-(unit.cwLast??t)));unit.cwLast=t;
    const way=(unit.vx3||0)*Math.cos(unit.face||0)+(unit.vz3||0)*Math.sin(unit.face||0)<-.05?-1:1;
    if(moving)unit.cwPhase=((unit.cwPhase||0)+way*dt*(sprite.pace||.6)*Math.min(1.6,.5+speed*.5)+1)%1;
    const phase=unit.cwPhase||0, hover=!sprite.legs4;
    const firing=unit.mflash>0;if(firing)unit.cwShot=t;
    const since=shotAge(unit,t), kick=kickAt(since), jolt=shudder(unit,t), lost=lostShare(unit);
    const bob=hover?Math.round(Math.sin(t*2.2+unit.id)*1.4)-3:moving?Math.round(Math.abs(Math.sin(phase*Math.PI*(sprite.beats||2)))*1.6):(Math.floor(t*1.3+unit.id)&1);
    const bites=bitesFor(unit,sprite,rows);
    unit.cwAnim=hover||moving||!!unit.target?.alive||since<.6||hurtAge(unit,t)<1||lost>.45;
    const pal=hurtAge(unit,t)<.045?whitePal(name,sprite):sprite.pal;
    const step=(leg)=>{
      const p=(phase+leg[2])%1, swing=p<.35;
      return {p,x:moving?(swing?-1+2*p/.35:1-2*(p-.35)/.65):0,lift:moving&&swing?Math.sin(Math.PI*p/.35):0};
    };
    const legs=(sprite.legs4||[]).map(leg=>({mid:(leg[0]+leg[1])/2*width,...step(leg)}));
    // The gun follows the target up and down, and looks around when there is none
    const aim=unit.target?.alive?Math.max(-.2,Math.min(.3,(unit.aimEl||0)*1.6)):Math.sin(t*.8+unit.id)*.14;
    const tilts=(col,row)=>{
      const [x0,x1,y0,y1]=sprite.aim;
      if(col<width*x0||col>width*x1||row<height*y0||row>=height*y1)return 0;
      return -Math.round((col-width*(x0+x1)/2)*aim);
    };
    for(let i=0;i<3;i++)put(ox+8+i*5,i,width-16-i*10,1,'#24261f');
    blit(rows,pal,put,ox,top,(col,row)=>{
      if(bites.length&&bitten(bites,col,row,sprite.bite||4))return null;
      const hurt=Math.round(jolt*.6*(1-row/height));
      if(hover)return [hurt-(kick>1&&row<height*.5?kick-1:0),bob+tilts(col,row)+Math.round((col-width/2)*(moving?.035:0))];
      if(row>=hipRow){
        const d=(row-hipRow)/(height-1-hipRow||1);
        let leg=legs[0];for(const l of legs)if(Math.abs(col-l.mid)<Math.abs(col-leg.mid))leg=l;
        return [Math.round(leg.x*sprite.stride*d),Math.round(bob*(1-d))-Math.round(leg.lift*sprite.rise*Math.min(1,d*1.6))];
      }
      // Idle walkers look around with the head, the big gun jumps back on each shot
      const head=sprite.head&&col>width*sprite.head[0]&&row>height*sprite.head[1]&&!moving?Math.round(Math.sin(t*.9+unit.id)*1.6):0;
      const turret=sprite.turret&&row<height*sprite.turret;
      return [hurt-(turret?kick*2:kick>1?1:0),bob+head+tilts(col,row)];
    });
    if(moving&&!hover)for(const leg of legs){
      const age=(leg.p-.35)/.2;
      dust(put,Math.round(leg.mid+ox+leg.x*sprite.stride),age,sprite.heavy||1.6);
      if(age>=0&&age<.25)put(Math.round(leg.mid+ox)-5,0,10,1,'#d8c79c');
    }
    if(hover){
      for(let i=0;i<4;i++){const x=ox+10+i*15, n=Math.floor(t*19+i+unit.id)%3;put(x,bob-1+n,5,1,'#ff8a50');put(x+1,bob+1+n,3,1,'#c24a2a');}
      if(moving)for(let i=0;i<3;i++)dust(put,ox-2-i*5,(t*2.2+i/3)%1,1.8);
    }
    const shift=hover?bob:0;
    breakOff(put,unit,t,sprite,rows,bites,ox,top+shift);
    battleDamage(put,unit,t,sprite,rows,ox,top+shift);
    scorch(put,unit,t,height);
    const point=g=>[ox+g[0],top+g[1]+bob+tilts(g[0],g[1])];
    const main=point(sprite.guns[0]), second=point(sprite.guns[1]);
    const screen=p=>[Cc()+unit.dir*p[0],ground+p[1]];
    unit.cwMuz2=screen(second);
    // Which of the two has just fired: the one nearer to where the game put the flash
    let [mx,my]=main;
    if(unit.mfAt&&unit.L2W){
      const far=p=>{const w=unit.L2W(...screen(p));return Math.hypot(w[0]-unit.mfAt[0],w[1]-unit.mfAt[1],w[2]-unit.mfAt[2]);};
      if(far(second)<far(main))[mx,my]=second;
    }
    if(since<.05){disc(put,mx+2,my,4,sprite.bolt);disc(put,mx+2,my,2,'#ffffff');put(mx+4,my,9,1,sprite.bolt);}
    else if(since<.4){const p=(since-.05)/.35;put(mx+2+Math.round(p*5),my-Math.round(p*7),p<.5?3:2,2,p<.5?'#b9b4aa':'#85837a');}
    sparks(put,unit,t,height,0);
    return screen(main);
  }

  function wreckGround(put,unit,t,sprite,name,hipRow) {
    if(unit.cwDead==null||t<unit.cwDead)unit.cwDead=t;
    if(!unit.cwStyle){const list=DEATHS[kindOf(unit)];unit.cwStyle=list[unit.id%list.length];unit.cwThrown=[];}
    const age=t-unit.cwDead, style=unit.cwStyle, rows=sprite.rows, width=rows[0].length, height=rows.length, ox=-sprite.cx, top=-height+1;
    const burnt=age>1.6?burntPal(name,sprite):sprite.pal, chest=-Math.round(height*.6), space=inSpace();
    if(style==='powerdown'||style==='smoke'){
      // no blast: the drive winds down, the hull settles and only smokes
      const k=Math.min(style==='smoke'?.12:.5,age*age*.09), drop=Math.round((height-1-hipRow)*k);
      const dull=age>2?dimPal(name,sprite.pal,.62):age>.3&&Math.floor(age*9)%3===0?dimPal(name,sprite.pal,.82):sprite.pal;
      for(let row=height-1;row>=0;row--){
        const low=row>=hipRow, y=style==='smoke'?top+row+Math.round(Math.min(1,age)*3):low?Math.round(top+hipRow+drop+(row-hipRow)*(1-k)):top+row+drop;
        for(let col=0;col<width;col++){const c=rows[row][col];if(c!=='.')put(ox+col,Math.min(0,y),1,1,dull[c]);}
      }
      if(age<9)for(let i=0;i<6;i++){
        const rise=(age*11+i*8)%38, size=rise<14?3:2;
        put(-14+i*5+Math.round(Math.sin(age*2+i)*3),chest+drop-Math.round(rise),size,size,rise<12?'#45423d':rise<26?'#66635d':'#8a877f');
      }
      return;
    }
    if(age<5)unit.dirty=true;
    if(age>.6)for(let x=ox+4;x<ox+width-4;x+=5)put(x,0,3,1,'#2f2a22');
    const blast=(x,y,from,size)=>{
      const a=age-from;
      if(a<0)return;
      if(a<.08){disc(put,x,y,size,'#ffb23c');disc(put,x,y,Math.round(size*.65),'#fff6cf');}
      else if(a<.18){disc(put,x,y,Math.round(size*.75),'#ff7a26');disc(put,x+1,y-1,Math.round(size*.35),'#ffd76a');}
      if(a>=.08&&a<.34)ring(put,x,y,size+Math.round(a*60),a<.2?'#ffd9a0':'#a8825c');
      for(let i=0;i<14;i++){
        const seed=unit.id*31+i*67+x, dir=(seed%628)/100, v=22+seed%46, life=Math.min(a,.9);
        if(a<1.2)put(Math.round(x+Math.cos(dir)*v*life),Math.min(0,Math.round(y+Math.sin(dir)*v*life*.6+60*life*life)),i%3?2:3,2,a<.3?'#ffb347':'#8a4a2a');
      }
    };
    if(style==='blast'){
      wreckPieces(name).forEach((piece,i)=>{
        if(unit.cwThrown.includes(i))return;
        const p=Math.max(0,Math.min(1,(age-.1-i*.05)/.7)), turn=piece.turns[Math.round(p*8)];
        const x=Math.round(piece.mx+(piece.landX-piece.mx)*p);
        const y=Math.round(piece.my+(-turn.low-piece.my)*p*p-Math.sin(p*Math.PI)*(4+(i*7)%9));
        for(const [dx,dy,c] of turn.out)if(y+dy<=0)put(x+dx,y+dy,1,1,burnt[c]);
      });
      blast(0,chest,0,13);blast(-14,chest+9,.45,7);blast(17,chest-4,.8,8);
    }else if(style==='topple'){
      // Legs tangle, the whole machine pitches forward and slams down
      const fall=Math.max(0,Math.min(1,(age-.35)/1.1)), angle=.62*fall*fall, drop=fall*fall*height*.3;
      const cs=Math.cos(angle), sn=Math.sin(angle), pivot=width*.18;
      for(let y=-86;y<=0;y++)for(let x=-47;x<=47;x++){
        const rx=x-pivot, ry=y-drop;
        const c=rows[Math.round(ry*cs-rx*sn-top)]?.[Math.round(rx*cs+ry*sn+pivot-ox)];
        if(c&&c!=='.')put(x,y,1,1,burnt[c]);
      }
      if(age<.6)for(let i=0;i<8;i++)put(ox+(i*11+Math.floor(age*30))%width,-8-(i*5)%14,2,1,'#bfe8ff');
      for(let i=0;i<6;i++)dust(put,-30+i*13,(age-1.4-i*.03)/.7,4);
      blast(20,-20,1.5,13);blast(-8,-30,2.1,8);
    }else if(style==='crash'){
      // The repulsors die: the tank drops, skids and burns
      const fall=Math.min(1,age/.45), skid=Math.round(Math.min(1,age/.9)*5);
      blit(rows,burnt,put,ox+skid,top,(col,row)=>[0,Math.round(-3*(1-fall*fall)+(col-width/2)*.09*fall+Math.max(0,row-height*.6)*-.12*fall)]);
      for(let i=0;i<5;i++)dust(put,ox+i*16,(age-.4-i*.04)/.6,3);
      blast(-6,-18,.55,11);blast(16,-30,1.3,8);
    }else{
      // Knees buckle, the hull sags onto the wreck of its legs
      const k=Math.min(.82,age*age*1.4), drop=Math.round((height-1-hipRow)*k), shake=age<.7?(Math.floor(age*26)%3)-1:0;
      const lean=Math.min(1,age/.9)*.12;
      for(let row=height-1;row>=0;row--){
        const low=row>=hipRow, y=low?Math.round(top+hipRow+drop+(row-hipRow)*(1-k)):top+row+drop;
        for(let col=0;col<width;col++){
          const c=rows[row][col];
          if(c!=='.')put(ox+col+shake,Math.min(0,y+Math.round(low?0:(col-width/2)*lean)),1,1,burnt[c]);
        }
      }
      for(let i=0;i<3;i++)dust(put,ox+8+i*Math.round(width/3),(age-.65)/.7,3);
      blast(-10,chest+drop,.75,9);blast(14,chest+drop+4,1.4,12);
    }
    if(age>.9&&age<9)for(let i=0;i<8;i++){
      const rise=(age*15+i*7)%46, size=rise<16?4:rise<32?3:2;
      put(-22+i*6+Math.round(Math.sin(age*2.5+i)*3),(space?-22:-10)-Math.round(rise),size,size,rise<12?'#3f3b36':rise<30?'#625f59':'#85827a');
      if(!space&&i%2===0){const f=Math.floor(age*13+i)%3;put(-20+i*6,-6-f,3,5+f,'#e85a1c');put(-19+i*6,-5-f,1,3,'#ffc23c');}
    }
  }

  // Falls flat and later pushes itself back up (p: 0 standing, 1 lying)
  // an energy plate carried in front; it cracks as it takes fire and is gone when spent
  function handShield(put,unit,t,sprite) {
    const value=unit.cwPlate==null?1:Math.max(0,unit.cwPlate/PLATE);
    if(value<=0){unit.cwAnim=true;return;}
    const low=unit.stance==='stand'?0:sprite.kneelDrop||10, top=-38+low, height=34-Math.round(low*.5);
    const struck=unit.cwPlateHit!=null&&t>=unit.cwPlateHit&&t-unit.cwPlateHit<.14, edge=struck?'#ffffff':'#6fe0ff';
    put(11,top,2,height,edge);put(13,top+2,1,height-4,'#2a86c8');put(9,top,4,1,edge);put(9,top+height-1,4,1,edge);
    for(let y=top+2;y<top+height-2;y+=2)put(9+(Math.floor(t*8)+y&1),y,1,1,struck?'#d8f6ff':'#3fb8ee');
    if(value<.66)for(let i=0;i<5;i++)put(10+i%3,top+5+i*5,2,1,'#0d2a40');
    if(value<.33)for(let i=0;i<4;i++)put(9+i,top+height-8-i*4,3,2,'#0d2a40');
    unit.cwAnim=true;unit.dirty=true;
  }

  function sprawl(put,unit,t,sprite,id,side,p,pal,sink=0) {
    const wound=woundsFor(unit,id,sprite), rig=rigs[id]||rigs.clone, H=sprite.height, legs=sprite.legs[sprite.walk], hip=legs.top, neck=14;
    const body=bodyOf(wound?wound.key:id,wound?{upper:wound.upper}:sprite,rig), legLen=H-hip, chest=hip-neck;
    const slide=-side*(legLen+chest)*.6;
    // from where the part is when he stands to where it comes to rest
    const part=(read,from,to,angle)=>turned(put,read,pal,angle*p,from,[Math.round(mix(from[0],to[0]+slide,p)),Math.round(mix(from[1]+sink,to[1],p*p))]);
    const leftLeg=(x,y)=>x<0?legs.rows[y+H-1-hip]?.[x+sprite.cx]:null, rightLeg=(x,y)=>x>=0?legs.rows[y+H-1-hip]?.[x+sprite.cx]:null;
    // the read functions above work in sprite pixels, so their pivot is the part's own middle
    const centre=hip+legLen/2-H, tilt=unit.id&1?1:-1;
    const shoulder=[mix(0,side*(legLen+chest*.75)+slide,p),mix(neck+4-H+sink,-6,p*p)];
    const reach=(dx,dy)=>[shoulder[0]+dx,Math.min(-1,shoulder[1]+dy)];
    part(leftLeg,[-3,centre],[side*legLen*.5,-7-(tilt>0?3:0)],side*(tilt>0?1.22:1.52));
    if(!unit.sev?.oa)arm(put,shoulder,reach(mix(3,side*11,p),mix(12,-5,p)),'#a9adb8','#6f7380');
    part((x,y)=>y+H-1>=neck&&y+H-1<hip+1?body[y+H-1]?.[x+sprite.cx]:null,[0,(neck+hip)/2-H],[side*(legLen+chest*.5),-6],side*1.57);
    if(!unit.sev?.hd)part((x,y)=>y+H-1<neck?body[y+H-1]?.[x+sprite.cx]:null,[0,neck/2-H],[side*(legLen+chest+5),-6+tilt],side*(1.57+tilt*.3));
    part(rightLeg,[3,centre],[side*legLen*.42,-3],side*(tilt>0?1.57:1.76));
    if(!unit.sev?.wa)arm(put,shoulder,reach(mix(5,-side*(tilt>0?8:2),p),mix(10,tilt>0?3:-9,p)),'#d9dce3','#8b909c');
  }

  function lie(layer,unit,color,box,t,p) {
    p=Math.max(0,Math.min(1,p||0)); // the game's clock restarts with each battle
    const id=artName(unit), sprite=droidArt[id], dir=unit.dir, j=unit.j;
    const root=Math.round(chassisCenter??j.hip[0]), floor=Math.round(chassisGround??Math.max(j.fF[1],j.fN[1]));
    const put=(x,y,w,h,c)=>{if(c)box(layer,root+(dir>0?x:-x-w+1),floor+y,w,h,color(c),false);};
    sprawl(put,unit,t,sprite,id,unit.id&1?1:-1,p,{...paletteFor(unit,sprite),...woundPal});
    if(p>.7){dust(put,-16,(p-.7)/.3,1.8);dust(put,14,(p-.7)/.3,1.8);}
    scorch(put,unit,t,10);
  }

  // Arm winds back with the grenade, then whips forward
  function throwArm(put,sprite,pal,top,done,unit) {
    const marks=trooperMarks[unitKey(unit)];
    const skin=marks?['#e9e9ee','#8f929c']:unitKey(unit)==='cw_super_droid'?['#4a5060','#2a2e38']:['#c9a877','#7d6444'];
    blit(sprite.gun,pal,put,-sprite.cx-3,top+4,col=>[0,Math.round((col-sprite.cx)*.35)]);
    const sx=-2, sy=top+Math.round(sprite.height*.32);
    const wind=Math.min(1,done/.45), swing=Math.max(0,Math.min(1,(done-.45)/.2)), after=Math.max(0,(done-.65)/.35);
    const hx=Math.round(sx-9*wind+20*swing-3*after), hy=Math.round(sy+4-13*wind+6*swing+12*after);
    for(let i=0;i<=8;i++){
      const x=Math.round(sx+(hx-sx)*i/8), y=Math.round(sy+(hy-sy)*i/8-Math.sin(i/8*Math.PI)*3);
      put(x-1,y-1,3,3,'#1c1d22');put(x-1,y-1,2,2,i<5?skin[0]:skin[1]);
    }
    if(done<.6){put(hx-1,hy-3,4,4,'#20241c');put(hx,hy-2,2,2,'#7f9050');put(hx+1,hy-4,1,1,done*20&1?'#ffd27a':'#ff5a32');}
    else if(done<.75)for(let i=0;i<4;i++)put(hx-3-i*3,hy-3+i,2,1,'#d8d2c4');
  }

  // Small habits of a man or droid with nothing to shoot at: which one, and how far through it (0..1)
  function fidget(unit,t,length=1.7) {
    const period=5+unit.id%5, clock=t+unit.id*1.7, into=clock%period;
    if(into>=length)return null;
    return {kind:(Math.floor(clock/period)+unit.id)%3, p:into/length, swing:Math.sin(into/length*Math.PI)};
  }

  // ---- clone soldiers: separate arms, a shouldered rifle, smooth crouch and prone ----
  const rigs={
    clone:{torso:[13,21],near:[12,13],far:[19,13],grip:[18,21],fore:[25,20],head:19},
    cw_phase1:{torso:[12,20],near:[11,13],far:[18,13],grip:[17,22],fore:[24,21],head:18},
  };
  for(const key of ['cw_p1_shield','cw_p1_support','cw_p1_scout','cw_p1_grenadier'])rigs[key]=rigs.cw_phase1;
  const STAMPS='ЖЮЯЩ';
  const armless={};
  function bodyOf(id,sprite,rig) {
    return armless[id]||(armless[id]=sprite.upper.map((row,y)=>y<17?row:[...row].map((c,x)=>
      (x<rig.torso[0]||x>rig.torso[1])&&!STAMPS.includes(c)?'.':c).join('')));
  }
  // Wounds are painted into the man himself, so they stay on him standing, prone, falling and dead
  const woundPal={'δ':'#33241c','ε':'#0e0b0a','ζ':'#a12c1e'};
  const woundCache={};
  function woundsFor(unit,id,sprite) {
    const lost=lostShare(unit), level=[0,.3,.55,.78].filter(limit=>lost>limit).length;
    const headless=!!unit.sev?.hd, variant=unit.id%6;
    if(!level&&!headless)return null;
    const key=id+'/w'+variant+level+(headless?'h':'');
    if(woundCache[key])return woundCache[key];
    const rig=rigs[id]||rigs.clone, rows=sprite.upper.map(r=>[...r]);
    const solid=(x,y)=>!!rows[y]?.[x]&&rows[y][x]!=='.';
    const paint=(x,y,c)=>{if(solid(x,y))rows[y][x]=c;};
    const spots=[];
    for(let y=4;y<36;y++)for(let x=rig.torso[0]+1;x<rig.torso[1];x++)if(solid(x,y)&&solid(x-1,y)&&solid(x+1,y))spots.push([x,y]);
    // scorched blaster hits, one or two more with every stage
    for(let i=0;i<level+1&&level&&spots.length;i++){
      const [x,y]=spots[(variant*53+i*(spots.length*3/7|0)+i*i*11+17)%spots.length];
      for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1],[1,1],[-1,-1]])paint(x+dx,y+dy,'δ');
      paint(x,y,'ε');
      if(i&1)paint(x,y+2,'ζ');
    }
    // pieces of armour knocked off the outline
    for(let i=0;i<level-1&&spots.length;i++){
      const y=12+(variant*7+i*11)%22, xs=[];
      rows[y]?.forEach((c,x)=>{if(c!=='.'&&x>=rig.torso[0]&&x<=rig.torso[1])xs.push(x);});
      if(!xs.length)continue;
      const x=(i+variant)&1?xs[0]:xs[xs.length-1];
      for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++){
        const d=Math.abs(dx)+Math.abs(dy);
        if(d<=1)rows[y+dy]?.[x+dx]&&(rows[y+dy][x+dx]='.');else if(d===2)paint(x+dx,y+dy,dy>0?'ζ':'δ');
      }
    }
    if(headless){
      for(let y=0;y<14;y++)rows[y]=rows[y].map(()=>'.');
      for(let x=rig.head-3;x<=rig.head+2;x++){paint(x,14,'ζ');paint(x,15,x&1?'ζ':'ε');}
    }
    return woundCache[key]={key,upper:rows.map(r=>r.join(''))};
  }
  const mix=(a,b,p)=>a+(b-a)*p;
  const ease=(unit,key,goal,dt,speed)=>{
    const now=unit[key]||0, next=goal>now?Math.min(goal,now+dt*speed):Math.max(goal,now-dt*speed);
    unit[key]=next;return next;
  };
  // Two bones from shoulder to hand, elbow hanging down and back
  function arm(put,from,to,light,dark) {
    const L=6, dx=to[0]-from[0], dy=to[1]-from[1], d=Math.max(.5,Math.min(L*2-.1,Math.hypot(dx,dy)));
    const a=Math.atan2(dy,dx)+Math.acos(d/(2*L)), elbow=[from[0]+Math.cos(a)*L,from[1]+Math.sin(a)*L];
    const bone=(p,q,draw)=>{for(let i=0;i<=6;i++)draw(Math.round(mix(p[0],q[0],i/6)),Math.round(mix(p[1],q[1],i/6)));};
    for(const [p,q] of [[from,elbow],[elbow,to]])bone(p,q,(x,y)=>put(x-2,y-2,4,4,'#22242a'));
    for(const [p,q] of [[from,elbow],[elbow,to]])bone(p,q,(x,y)=>{put(x-1,y-1,3,2,light);put(x-1,y+1,3,1,dark);});
    put(Math.round(elbow[0])-1,Math.round(elbow[1])-1,2,2,dark);
    put(Math.round(to[0])-1,Math.round(to[1])-1,3,3,'#2b2d33');
  }
  // Turns a part of the sprite around the hips; samples backwards so no holes appear
  function turned(put,read,pal,angle,pivot,moved) {
    const cs=Math.cos(angle), sn=Math.sin(angle);
    for(let y=-64;y<=0;y++){
      let run=null, start=0;
      for(let x=-46;x<=47;x++){
        const dx=x-moved[0], dy=y-moved[1];
        const c=x<47?read(Math.round(pivot[0]+dx*cs+dy*sn),Math.round(pivot[1]-dx*sn+dy*cs)):null;
        const colour=c&&c!=='.'?pal[c]:null;
        if(colour!==run){if(run)put(start,y,x-start,1,run);run=colour;start=x;}
      }
    }
  }
  function soldier(put,unit,t,sprite) {
    const id=artName(unit), rig=rigs[id]||rigs.clone, marks=trooperMarks[unitKey(unit)];
    const top=-sprite.height+1, ox=-sprite.cx;
    const speed=Math.hypot(unit.vx3||0,unit.vz3||0), walking=speed>.18;
    const dt=Math.max(0,Math.min(.1,t-(unit.cwLast??t)));unit.cwLast=t;
    const fired=shotAge(unit,t), jolt=shudder(unit,t), lost=lostShare(unit), supp=unit.supp||0;
    const act=unit.state==='act'&&unit.act, done=act?Math.max(0,Math.min(1,(unit.st||0)/(act.dur||1))):0;
    // A grenade leaves the hand when the game releases it; the rifle butt is only swung at a man in reach
    const throwing=!!act&&!!act.nade;
    const melee=!!act&&!throwing&&!act.A?.missile&&!!unit.target&&Math.hypot(unit.target.x-unit.x,unit.target.z-unit.z)<3.2;
    const busy=throwing||melee;
    const release=act?Math.max(.2,Math.min(.8,((act.wind||0)+(act.act||0)*.5)/(act.dur||1)||.5)):.5;
    const wind=throwing?Math.min(1,done/(release*.8)):0, swing=throwing?Math.max(0,Math.min(1,(done-release*.8)/(release*.25))):0;
    const after=throwing?Math.max(0,(done-release*1.1)/Math.max(.1,1-release*1.1)):0;
    const running=walking&&speed>1.6&&!!sprite.run;
    if(running)unit.cwRun=((unit.cwRun||0)+dt*Math.max(1.3,Math.min(2,speed*.55)))%1;
    const reload=!busy&&unit.reload>0?Math.floor(t*8+unit.id)%8:-1;
    const threat=!!unit.target?.alive||fired<1.6;
    const lying=!walking&&!busy&&(unit.stance==='prone'||unit.proneB>.5||supp>.7);
    const low=!walking&&!lying&&!busy&&(unit.stance==='kneel'||!!unit.inCov||(threat&&unit.id%3===0));
    const prone=ease(unit,'cwProne',lying?1:0,dt,2.4), kneel=ease(unit,'cwKneel',low?1:0,dt,3.6);
    const aim=ease(unit,'cwAim',(threat||lying)&&!busy&&reload<0&&speed<1.4?1:0,dt,5);

    // Legs: a walk frame, or one of the steps between standing and kneeling
    const phase=running?unit.cwRun:(unit.cwStride||0);
    const step=Math.ceil(kneel*4), frame=walking?Math.floor(phase*sprite.walk)%sprite.walk
      :step===0?sprite.walk:step===4?sprite.walk+1:sprite.walk+1+step;
    const legs=running?sprite.run[frame]:sprite.legs[frame];
    const drop=running?-sprite.runBob[frame]:walking?-sprite.bob[frame]:Math.round(sprite.kneelDrop*step/4)+(step?0:Math.floor(t*1.6+unit.id*.37)&1);
    const limp=lost>.55&&walking&&frame<sprite.walk/2?2:0;
    // The back bends into a run, into an aim and behind a throw
    const bent=ease(unit,'cwLean',running?.3:walking?.08:0,dt,1.6)+(throwing?-.2*wind*(1-swing)+.28*swing*(1-after):melee?.16*Math.sin(done*Math.PI):.05*aim);
    const sway=walking?Math.round(Math.sin(phase*Math.PI*2)*(running?2.4:1.4)):0;
    const marksPal=marks?{'α':marks[0],'β':marks[1]}:{};
    const pal={...(hurtAge(unit,t)<.045?whitePal(id,sprite):sprite.pal),...marksPal,...woundPal};
    const wound=woundsFor(unit,id,sprite), upper=wound?wound.upper:sprite.upper;
    const body=bodyOf(wound?wound.key:id,wound?{upper}:sprite,rig), neck=14;
    const noOff=!!unit.sev?.oa, noMain=!!unit.sev?.wa;
    const shakeX=Math.round(jolt*.5);

    // Where the torso is: upright on the legs, or swung down towards the ground
    const hipRow=sprite.legs[sprite.walk].top, pivot=[0,hipRow+top], angle=prone*1.45+bent*(1-prone);
    const moved=[Math.round(-7*prone),Math.round(mix(pivot[1]+drop+limp,-6,prone))];
    const place=(col,row)=>{
      const x=col+ox-pivot[0], y=row+top-pivot[1], cs=Math.cos(angle), sn=Math.sin(angle);
      return [moved[0]+x*cs-y*sn+shakeX,moved[1]+x*sn+y*cs];
    };
    const near=place(...rig.near), far=place(...rig.far);
    // The rifle and both hands move with the right shoulder
    const shift=[Math.round(near[0]-(rig.near[0]+ox)),Math.round(near[1]-(rig.near[1]+top))];
    const elevation=unit.target?.alive?Math.max(-.22,Math.min(.22,((unit.y||0)-(unit.target.y||0))/(Math.hypot(unit.target.x-unit.x,unit.target.z-unit.z)||1))):0;
    const kick=kickAt(fired);
    let gdx=mix(-1,-2,aim)+sway-kick, gdy=mix(1,-7,aim)+(walking&&frame%8<4?1:0)-(kick>2?1:0)+prone*2, tilt=mix(.3,elevation,aim);
    if(running){tilt=-.5;gdy+=Math.round(Math.abs(Math.cos(phase*Math.PI*2))*2)-3;gdx-=3;}
    if(reload>=0){tilt=.35;gdy+=3;gdx-=1;}
    if(melee){
      gdx+=done<.35?-done*9:done<.6?-3+(done-.35)*36:6*(1-done)/.4;
      tilt=done<.35?-done:done<.6?.3:.3*(1-done)/.4;gdy-=3;
    }
    if(throwing){tilt=.45;gdy+=1;gdx-=2;}
    const cheering=unit.state==='victory';
    const habit=!cheering&&!walking&&!busy&&!threat&&reload<0&&prone<.02&&kneel<.02&&hurtAge(unit,t)>1?fidget(unit,t):null;
    // look the rifle over / glance back / wave the others forward
    if(habit?.kind===0){tilt-=.75*habit.swing;gdy-=Math.round(3*habit.swing);gdx+=Math.sin(habit.p*14)*habit.swing;}
    if(cheering){tilt=-1.1;gdy-=7+Math.round(Math.abs(Math.sin(t*7+unit.id))*3);gdx-=2;}
    const waving=habit?.kind===2&&!noMain;
    gdx=Math.round(gdx)+shift[0];gdy=Math.round(gdy)+shift[1];
    const at=([col,row])=>[col+ox+gdx,row+top+gdy+Math.round((col-rig.grip[0])*tilt)];
    const grip=at(rig.grip), fore=reload>=0?[at(rig.grip)[0]+(reload<4?reload:7-reload),grip[1]+4+(reload<4?reload:7-reload)]:at(rig.fore);

    if(walking){const since=((phase-(running?.6:.4)+1)%.5)/.22;dust(put,6,since,running?1.8:1);}
    if(!noOff)arm(put,far,fore,'#a9adb8','#6f7380');
    if(prone<.02&&Math.abs(angle)<.03){
      blit(legs.rows,pal,put,ox+shakeX,top+legs.top);
      const back=habit?.kind===1&&habit.p>.18&&habit.p<.82;
      blit(body,pal,put,ox+shakeX,top+drop+limp,back?(col,row)=>row<13&&Math.abs(col-rig.head)<6?[2*(rig.head-col),0]:[0,0]:undefined);
    }else{
      if(prone<.02)blit(legs.rows,pal,put,ox+shakeX,top+legs.top);
      else turned(put,(x,y)=>{const col=x-ox,row=y-top-legs.top;return legs.rows[row]?.[col];},pal,angle,pivot,moved);
      turned(put,(x,y)=>{const col=x-ox,row=y-top;return row>=neck?body[row]?.[col]:null;},pal,angle*.96,pivot,moved);
      // The head stays up and looks forward
      const chin=place(rig.head,neck);
      blit(upper.slice(0,neck),pal,put,Math.round(chin[0]-rig.head)+(prone>.3?1:0),Math.round(chin[1]-neck)-(prone>.3?1:0));
    }
    if(!noMain)blit(sprite.gun,pal,put,ox+gdx,top+gdy,col=>[0,Math.round((col-rig.grip[0])*tilt)]);
    if(noMain){
      put(Math.round(near[0])-1,Math.round(near[1])+1,3,3,'#a12c1e');
    }else if(throwing){
      // wind back over the shoulder, whip forward, follow through
      const hand=[near[0]+2-13*wind+23*swing-4*after,near[1]+7-16*wind+2*swing+12*after];
      arm(put,near,hand,'#e9ebef','#a7abb5');
      if(done<release){
        const x=Math.round(hand[0]), y=Math.round(hand[1]);
        put(x-2,y-4,5,5,'#20241c');put(x-1,y-3,3,3,'#8fa35a');put(x,y-5,1,1,Math.floor(done*30)&1?'#ffd27a':'#ff5a32');
      }else if(done<release+.2)for(let i=0;i<4;i++)put(Math.round(hand[0])-4-i*3,Math.round(hand[1])-5+i,2,1,'#e8e4d6');
    }else{
      const up=waving?habit.swing:0;
      arm(put,near,waving?[mix(grip[0],near[0]+2+Math.sin(habit.p*22)*3,up),mix(grip[1],near[1]-10,up)]:reload>=0?fore:grip,'#e9ebef','#a7abb5');
      if(reload>=0&&reload<4)put(Math.round(grip[0])+reload,Math.round(grip[1])+6+reload*reload,2,3,'#6fd0e8');
    }
    // The shoulder plate sits over the arm
    put(Math.round(near[0])-2,Math.round(near[1])-2,5,3,marks&&marks[0]!=='#e9e9ee'?marks[0]:'#e9ebef');
    put(Math.round(near[0])-2,Math.round(near[1])+1,4,1,marks&&marks[0]!=='#e9e9ee'?marks[1]:'#a7abb5');

    const muzzle=[sprite.muzzle[0]+gdx+kick,sprite.muzzle[1]+gdy+Math.round((sprite.muzzle[0]+sprite.cx-rig.grip[0])*tilt)];
    unit.cwMuzzle=muzzle;
    if(!noMain)muzzleFlash(put,muzzle[0]+1-kick,muzzle[1],fired);
    if(prone>.3&&prone<.95)dust(put,4,(prone-.3)/.65,2.2);
    if(prone<.5)scorch(put,unit,t,sprite.height);
    sparks(put,unit,t,Math.round(sprite.height*(1-prone*.7)),0);
    unit.cwAnim=cheering||!!habit||walking||!!busy||reload>=0||threat||hurtAge(unit,t)<1||(prone>0&&prone<1)||(kneel>0&&kneel<1)||lost>.45;
    if(unit.cwAnim)unit.dirty=true;
  }

  // ---- space flight: speed, momentum, attack runs and evasion ----
  const flight={cw_xwing:{speed:26,turn:2.3},cw_tie:{speed:32,turn:2.9},cw_isd:{speed:9,turn:.16,big:true},cw_rebel_cruiser:{speed:10,turn:.18,big:true}};
  const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
  function installFlight(Unit,battle,units,bounds,player,shoot,weapons) {
    for(const drop of ['dropWeapon','dropOff']){
      const original=Unit.prototype[drop];
      if(original)Unit.prototype[drop]=function(...args){if(!flight[unitKey(this)])return original.apply(this,args);};
    }
    const update=Unit.prototype.update;
    Unit.prototype.update=function(dt) {
      // open space takes only spacecraft, the ground takes none
      if(!this.gone&&typeof window!=='undefined'&&window.__cwSpace!=null&&window.__cwSpace!==!!flight[unitKey(this)]){this.alive=false;this.gone=true;}
      if(this.gone)return update.call(this,dt);
      const lain=this.down&&this.alive&&isTrooper(this)&&!this.cwHeldBy?[this.x,this.z]:null;
      update.call(this,dt);
      // thrown by a kick he still flies, otherwise he stays put
      if(lain&&Math.hypot(this.kbx||0,this.kbz||0)<1){this.x=this.rx=lain[0];this.z=this.rz=lain[1];this.vx3=this.vz3=0;}
      const craft=flight[unitKey(this)];
      if(craft)try{fly(this,craft,dt,battle(),units(),bounds(),player(),shoot,weapons);}catch(e){console.warn('clone wars flight',e);}
    };
  }
  // One bolt from a point of the ship towards where the target will be
  function bolt(unit,target,weapon,shoot,forward,aside,dmg,lift=0) {
    const face=Math.atan2(target.z-unit.z,target.x-unit.x), h=unit.face;
    const x=unit.x+Math.cos(h)*forward-Math.sin(h)*aside, z=unit.z+Math.sin(h)*forward+Math.cos(h)*aside, y=(unit.y||0)+.55*(unit.sc||1)+lift;
    const speed=weapon.speed||230, time=Math.hypot(target.x-x,target.z-z)/speed;
    const tx=target.x+(target.vx3||0)*time, tz=target.z+(target.vz3||0)*time;
    const ty=(target.y||0)+.55*(target.bodyH?target.bodyH()*(target.sc||1):1);
    const miss=(Math.random()-.5)*(weapon.spread||.02), a=Math.atan2(tz-z,tx-x)+miss;
    const flat=Math.hypot(tx-x,tz-z)/speed||.01;
    shoot(unit,x,y,z,Math.cos(a)*speed,(ty-y)/flat+2.75*flat,Math.sin(a)*speed,{...weapon,dmg:dmg||weapon.dmg});
    return face;
  }
  // The guns a capital ship carries, in the order they sit on its model
  const turretPlans={};
  function turretsFor(unit) {
    if(unit.cwTurrets)return unit.cwTurrets;
    const [kind,size]=SHIP[unitKey(unit)]||[];
    if(!kind)return [];
    const plan=turretPlans[kind]||(turretPlans[kind]=shipShapes(kind).turrets);
    return unit.cwTurrets=plan.map((t,i)=>{
      const base=t.z>0?Math.PI/2:-Math.PI/2;
      // every third one is a quick gun for fighters
      return {x:t.x*size,y:t.y*size,z:t.z*size,len:t.size*size*2.5,scale:t.size,base,off:-base,small:i%3===2,wait:i*.11,left:0,target:null,think:0,flash:-9};
    });
  }
  function turretFire(unit,p,t,dt,all,shoot,weapon) {
    const h=p.h, cos=Math.cos(h), sin=Math.sin(h);
    for(const gun of turretsFor(unit)){
      const gx=unit.x+cos*gun.x-sin*gun.z, gz=unit.z+sin*gun.x+cos*gun.z, range=gun.small?62:165;
      // how far round from straight out of its own side the target sits
      const bear=o=>wrap(Math.atan2(o.z-gz,o.x-gx)-h-gun.base);
      const fits=o=>o&&o.alive&&!o.gone&&!o.cwDocked&&Math.hypot(o.x-gx,o.z-gz)<range&&Math.abs(bear(o))<2.3;
      if(t>=gun.think||!fits(gun.target)){
        gun.think=t+.5;
        let best=1e9;gun.target=null;
        for(const o of all){
          if(o.team===unit.team||!flight[unitKey(o)]||!fits(o))continue;
          const big=flight[unitKey(o)].big;
          if(gun.small&&big)continue;
          const score=Math.hypot(o.x-gx,o.z-gz)*(!gun.small&&big?.3:1);
          if(score<best){best=score;gun.target=o;}
        }
      }
      // it swings round at its own pace, never through the hull
      const want=gun.target?bear(gun.target):-gun.base, step=(gun.small?3.2:1.3)*dt;
      gun.off+=Math.max(-step,Math.min(step,want-gun.off));
      if((gun.wait-=dt)>0||!gun.target||!weapon||!shoot||t<p.hold||Math.abs(want-gun.off)>.07)continue;
      const a=gun.base+gun.off;
      if(gun.left<=0)gun.left=gun.small?3:1;
      // the lighter cruiser makes up for it with harder-hitting guns
      const power=unitKey(unit)==='cw_isd'?2.2:3.55;
      bolt(unit,gun.target,weapon,shoot,gun.x+Math.cos(a)*gun.len,gun.z+Math.sin(a)*gun.len,gun.small?[6,10]:weapon.dmg.map(v=>v*power),gun.y);
      unit.lastShotT=t;gun.flash=fleetTime();
      gun.left--;gun.wait=gun.left>0?.12:(gun.small?1:1.35)*(.8+Math.random()*.5);
    }
  }
  // Fighters have nose cannons; capital ships a deck full of turrets
  function gunnery(unit,craft,p,t,dt,all,shoot,weapons) {
    const weapon=weapons?.[unit.T.main];
    unit.cd1=unit.cd2=99;
    if(craft.big){turretFire(unit,p,t,dt,all,shoot,weapon);return;}
    if(!weapon||!shoot||t<p.hold)return;
    const guns=p.guns||(p.guns=[{f:2,a:1,wait:0,left:0,range:90,rate:.12,burst:3,pause:.55,cone:.5},{f:2,a:-1,wait:.06,left:0,range:90,rate:.12,burst:3,pause:.55,cone:.5}]);
    for(const gun of guns){
      if((gun.wait-=dt)>0)continue;
      const target=p.target;
      if(!target?.alive||target.cwDocked){gun.wait=.2;continue;}
      const dx=target.x-unit.x, dz=target.z-unit.z;
      if(Math.hypot(dx,dz)>gun.range||gun.cone&&Math.abs(wrap(Math.atan2(dz,dx)-p.h))>gun.cone){gun.wait=.1;continue;}
      if(gun.left<=0)gun.left=gun.burst;
      bolt(unit,target,unit.cwAce?{...weapon,spread:.004}:weapon,shoot,gun.f,gun.a,gun.small?[14,22]:unit.cwAce?weapon.dmg.map(v=>v*1.3):null);
      unit.lastShotT=t;unit.mflash=.05;
      gun.left--;gun.wait=gun.left>0?gun.rate:gun.pause*(.8+Math.random()*.5);
    }
  }

  function fly(unit,craft,dt,now,all,area,player,shoot,weapons) {
    let p=unit.cwFly;
    if(!unit.alive){
      // A dead hull keeps its momentum and drifts off
      if(p){p.vx*=1-.35*dt;p.vz*=1-.35*dt;p.x+=p.vx*dt;p.z+=p.vz*dt;unit.x=p.x;unit.z=p.z;}
      return;
    }
    joinFleet(unit,now.n);
    seatPilot(all,now,player);
    const height=()=>{
      const t=now.t;
      return craft.big?5+(unit.id%4)*4:4+(unit.id*7%19);
    };
    // each fleet has its own end of the field, far out of the other's reach
    const station=()=>{
      const end=unit.cwEnd??(unit.cwEnd=unit.x>0?1:-1), mates=all.filter(o=>o.team===unit.team&&!!flight[unitKey(o)]?.big===!!craft.big&&flight[unitKey(o)]);
      const place=Math.max(0,mates.indexOf(unit));
      const show=typeof window!=='undefined'&&window.__cwTitle;
      return {end,place,x:end*area.x*(craft.big?(show?.45:.8)-(place%2)*.1:(show?.4:.5)+(unit.id*7%13)/13*.22),
        z:area.cz+(craft.big?(mates.length>1?(place/(mates.length-1)-.5)*1.3:unit.team?-.25:.25):((unit.id*29%23)/23-.5)*1.1)*area.z};
    };
    const mine=unit===player;
    // every third fighter is already out, the others wait inside a carrier for their wave
    const carrier=!craft.big&&all.find(o=>o.alive&&o.team===unit.team&&flight[unitKey(o)]?.big);
    if(now.phase==='deploy'&&!mine){
      unit.cwFly=null;unit.cwCarrier=null;unit.cwBay=null;
      const s=station();
      unit.cwDocked=!!carrier&&s.place%3!==0&&!(typeof window!=='undefined'&&window.__cwTitle);
      unit.x=unit.rx=s.x;unit.z=unit.rz=s.z;unit.vx3=unit.vz3=0;unit.y=unit.ry=(unit.cwFloor??(unit.cwFloor=unit.y||0))+height();
      unit.face=unit.hull=s.end>0?Math.PI:0;unit.dirty=true;
      return;
    }
    if(now.phase!=='fight'||mine){unit.cwFly=null;unit.cwDocked=false;unit.cwCarrier=null;if(unit===player)unit.cd1=Math.min(unit.cd1||0,1);if(now.phase!=='fight')unit.cwBay=null;return;}
    // fighters start inside their carrier and leave it one after another
    if(!craft.big&&unit.cwBay==null){
      if(carrier&&station().place%3!==0&&!(typeof window!=='undefined'&&window.__cwTitle)){unit.cwCarrier=carrier;unit.cwBay=Infinity;}
      else unit.cwBay=now.t;
    }
    if(unit.cwCarrier){
      const carrier=unit.cwCarrier;
      if(now.t<unit.cwBay&&carrier.alive){unit.cwDocked=true;unit.cd1=unit.cd2=99;unit.x=carrier.x;unit.z=carrier.z;unit.vx3=unit.vz3=0;return;}
      unit.cwCarrier=null;unit.cwDocked=false;unit.cwLaunched=now.t;
      const out=carrier.face+(unit.id&1?.5:-.5);
      p=unit.cwFly={x:carrier.x,z:carrier.z,h:out,v:craft.speed*.6,vx:Math.cos(out)*craft.speed*.6,vz:Math.sin(out)*craft.speed*.6,mode:'extend',until:now.t+1.2,side:unit.id&1?1:-1,think:0,target:null};
    }
    if(!p){
      const s=station();
      p=unit.cwFly={x:s.x,z:s.z,h:s.end>0?Math.PI:0,v:craft.speed*.5,vx:-s.end*craft.speed*.5,vz:0,mode:'attack',until:0,side:unit.id&1?1:-1,think:0,target:null,hold:now.t+3};
    }
    const t=now.t;
    if(unit===pilot.unit){steerByHand(unit,craft,p,t,dt,area,shoot,weapons);return;}
    if(craft.big){
      if(unit.cwShieldMax==null)unit.cwShield=unit.cwShieldMax=unit.hp*1.5;
      // the generators catch up once the fire lets off
      else if(unit.cwShield<unit.cwShieldMax&&simClock()-(unit.cwShieldHitAt??0)>0&&t-(unit.cwShieldHit??-99)>5)unit.cwShield=Math.min(unit.cwShieldMax,Math.max(0,unit.cwShield)+unit.cwShieldMax*.025*dt);
    }
    if(t>=p.think||!p.target?.alive){
      p.think=t+.6;let best=1e9;p.target=null;
      for(const other of all){
        if(!other.alive||other.gone||other.team===unit.team||other.cwDocked)continue;
        // other ships first, big ones before anything else for the big guns
        const kind=flight[unitKey(other)];
        // and not all on the same one
        const taken=kind?.big?0:(other.cwHunted||0);
        const score=Math.hypot(other.x-p.x,other.z-p.z)*(kind?(craft.big&&kind.big?.35:.55):1)+taken*45;
        // a bomber run on our own carrier comes first
        const prey=other.cwFly?.target, menace=!kind?.big&&prey&&prey.team===unit.team&&flight[unitKey(prey)]?.big;
        if((menace?score*.6:score)<best){best=menace?score*.6:score;p.target=other;}
      }
    }
    if(t>=(p.claim||0)){
      p.claim=t+.6;
      if(p.had&&p.had.cwHunted>0)p.had.cwHunted--;
      p.had=p.target;if(p.had)p.had.cwHunted=(p.had.cwHunted||0)+1;
    }
    if(!craft.big&&unit.cwAce==null){
      // enough hull for a dogfight worth watching
      unit.hp*=1.8;unit.cwMax=unit.hp;
      // a few pilots on each side are far better than the rest; the Empire fields more of them
      unit.cwAce=unit.id%(unitKey(unit)==='cw_tie'?6:7)===0;
      if(unit.cwAce){unit.hp*=1.8;unit.cwMax=unit.hp;}
    }
    if(unit.cwAce)craft={...craft,speed:craft.speed*1.18,turn:craft.turn*1.3};
    const order=unit.cmdG?.ord, spot=order&&['move','fall','form','hold'].includes(order.k)?(unit.cmdSpot||order):null;
    const goal=spot||p.target||{x:0,z:area.cz};
    const dist=Math.hypot(goal.x-p.x,goal.z-p.z), bearing=Math.atan2(goal.z-p.z,goal.x-p.x);
    const hurt=unit.cwHurt!=null&&t-unit.cwHurt<1;
    let course=bearing, speed=craft.speed;
    let rate=craft.big?.22:craft.turn*.75, swing=craft.big?.12:2.6;
    if(craft.big){
      if(spot){if(dist<8)speed=0;}
      else{
        // a broadside duel: all circle the same way round, so hulls pass side by side
        const close=Math.max(-1,Math.min(1,(95-dist)/45));
        course=bearing+Math.PI/2*(1+close*.75);speed*=.62;
      }
    }else{
      const prey=spot?null:p.target, big=prey&&flight[unitKey(prey)]?.big, path=!big&&prey?.cwFly;
      // lead the target, not the place it has already left
      const lead=prey?Math.min(1.1,dist/70):0;
      const aim=prey?Math.atan2(goal.z+(prey.vz3||0)*lead-p.z,goal.x+(prey.vx3||0)*lead-p.x):bearing;
      const behind=!!path&&Math.cos(wrap(bearing-path.h))>.35;
      if(p.mode==='break'&&t>p.until){p.mode='extend';p.until=t+1+Math.random()*1.6;}
      else if(p.mode==='extend'&&t>p.until)p.mode='attack';
      if(p.mode==='attack'&&!spot&&dist<(big?50:behind?13:24)){p.mode='break';p.side=(unit.id+Math.floor(t/3))&1?1:-1;p.until=t+.8+Math.random()*.9;}
      if(p.mode==='break')course=bearing+p.side*2;
      else if(p.mode==='extend')course=p.h;
      else{
        course=aim+(dist>70?((unit.id%5)-2)*.3:0);
        // on his tail: hold back to his speed. Meeting nose to nose: pass him by
        if(behind&&dist<45)speed=Math.max(craft.speed*.55,Math.min(speed,path.v*(dist<24?.85:1.1)));
        else if(path&&dist<60)course=aim+Math.atan2(15,dist);
      }
      // someone on our tail: break hard
      if(p.mode==='attack'&&t>=(p.check||0)){
        p.check=t+.8;
        for(const other of all){
          if(!other.alive||other.cwFly?.target!==unit||Math.hypot(other.x-p.x,other.z-p.z)>34)continue;
          if(Math.abs(wrap(Math.atan2(other.z-p.z,other.x-p.x)-p.h))>2.1){p.mode='break';p.side=Math.random()<.5?-1:1;p.until=t+.9+Math.random();unit.cwRollAt=t;break;}
        }
      }
      // badly shot up: run for the carrier and come back
      if((unit.cwMax||0)>0&&unit.hp<unit.cwMax*.35&&!p.ran){
        const home=all.find(o=>o.alive&&o.team===unit.team&&flight[unitKey(o)]?.big);
        if(home){p.ran=true;p.mode='home';p.until=t+5;p.home=home;}
      }
      if(p.mode==='home'){
        if(t>p.until||!p.home.alive)p.mode='attack';
        else course=Math.atan2(p.home.z-p.z,p.home.x-p.x);
      }
      // under fire: one clean barrel roll on the same course
      if(hurt&&!(t-unit.cwRollAt<6))unit.cwRollAt=t;
    }
    // look ahead: whoever would be too close in a moment is steered around now
    let danger=0, away=0;
    const vx=Math.cos(p.h)*p.v, vz=Math.sin(p.h)*p.v, horizon=craft.big?9:1.7;
    for(const other of all){
      const kind=flight[unitKey(other)];
      if(other===unit||!kind||!other.alive||other.cwDocked||craft.big&&!kind.big)continue;
      const rx=other.x-p.x, rz=other.z-p.z, ux=(other.vx3||0)-vx, uz=(other.vz3||0)-vz, uu=ux*ux+uz*uz;
      const when=uu>.01?Math.max(0,Math.min(horizon,-(rx*ux+rz*uz)/uu)):0;
      const cx=rx+ux*when, cz=rz+uz*when, room=kind.big?(craft.big?65:32):11, miss=Math.hypot(cx,cz);
      const urgency=(1-miss/room)*(1-when/(horizon*1.5));
      if(miss<room&&urgency>danger){
        danger=urgency;
        const angle=wrap(Math.atan2(cz,cx)-p.h);
        // dead ahead: both turn the same way, and so pass each other
        away=p.h-(Math.abs(angle)<.3?1:Math.sign(angle))*1.5;
      }
    }
    if(danger>.04){
      course+=wrap(away-course)*Math.min(1,danger*2.2);
      if(!craft.big){rate=craft.turn;swing=6;}
    }
    // stay inside the battlefield: once turning back, finish the turn
    const edge=craft.big?40:28, over=Math.max(Math.abs(p.x)-area.x,Math.abs(p.z-area.cz)-area.z)+edge;
    if(over>0)p.back=true;else if(over<-22)p.back=false;
    if(p.back){course=Math.atan2(area.cz-p.z,-p.x);if(!craft.big)p.mode='attack';}
    // a hard, clean line: the turn builds up and dies away, and the ship flies where it points
    const error=wrap(course-p.h), want=Math.max(-rate,Math.min(rate,error*1.5));
    p.w=(p.w||0)+Math.max(-swing*dt,Math.min(swing*dt,want-(p.w||0)));
    p.h=wrap(p.h+p.w*dt);unit.cwBank=p.w;
    p.v+=(speed*(1-Math.min(.25,Math.abs(error)*.12))-p.v)*Math.min(1,dt*(craft.big?.5:1));
    p.vx=Math.cos(p.h)*p.v;p.vz=Math.sin(p.h)*p.v;
    p.x=Math.max(-area.x+6,Math.min(area.x-6,p.x+p.vx*dt));
    p.z=Math.max(area.cz-area.z+6,Math.min(area.cz+area.z-6,p.z+p.vz*dt));
    if(craft.big)for(const other of all){
      // two hulls never crowd into one heap
      if(other===unit||!other.alive||!flight[unitKey(other)]?.big)continue;
      const ax=p.x-other.x, az=p.z-other.z, d=Math.hypot(ax,az)||1;
      if(d<34){const push=(34-d)/34*9*dt;p.x+=ax/d*push;p.z+=az/d*push;}
    }
    unit.x=p.x;unit.z=p.z;unit.vx3=p.vx;unit.vz3=p.vz;
    if(craft.big&&t>=(unit.cwWave??(unit.cwWave=t+5+Math.random()*6))) {
      // a random handful at once
      let count=1+Math.floor(Math.random()*5), k=0;
      for(const other of all){
        if(k>=count)break;
        if(other.alive&&other.cwCarrier===unit&&other.cwBay===Infinity)other.cwBay=t+k++*.3;
      }
      unit.cwWave=t+8+Math.random()*12;
    }
    const high=height();
    const floor=unit.cwFloor??(unit.cwFloor=unit.y||0);
    unit.y=unit.ry=floor+high*Math.min(1,(t-(unit.cwLaunched??-9))/2);
    unit.face=unit.hull=p.h;
    gunnery(unit,craft,p,t,dt,all,shoot,weapons);
  }

  function drawMarcher(layer, unit, color, line, box, t) {
    if(!rigidDroid(unit)&&unitKey(unit)!=='cw_droid_sniper'&&!isTrooper(unit))return false;
    if(!unit.alive){
      // A soldier who was already lying does not stand up again just to die
      if(unit.cwFell!=null&&unit.cwDead==null&&trooperMarks[unitKey(unit)]){unit.cwDead=t-3;unit.cwStyle=unit.id&1?'front':'back';unit.cwThrown=[];}
      drawWreck(layer,unit,color,line,box,t,false);return true;
    }
    unit.cwDead=null;
    const floored=unit.down||unit.state==='fall'||unit.state==='kd';
    if(floored){
      if(unit.cwFell==null)unit.cwFell=t;
      unit.cwRose=null;unit.cwAnim=t-unit.cwFell<.6;
      lie(layer,unit,color,box,t,Math.min(1,(t-unit.cwFell)/.35));
      return true;
    }
    if(unit.cwFell!=null){unit.cwFell=null;unit.cwRose=t;}
    const rising=t-(unit.cwRose??-Infinity);
    if(rising>=0&&rising<.5){unit.cwAnim=true;unit.dirty=true;lie(layer,unit,color,box,t,1-rising/.5);return true;}
    const sprite=droidSprite(unit), dir=unit.dir, j=unit.j;
    const root=Math.round(chassisCenter??j.hip[0]), floor=Math.round(chassisGround??Math.max(j.fF[1],j.fN[1]));
    // A turn is squeezed through the middle instead of snapping to the other side
    if(unit.cwFace!==dir){if(unit.cwFace!=null)unit.cwTurn=t;unit.cwFace=dir;}
    const turning=t-(unit.cwTurn??-Infinity), wide=turning>=0&&turning<.14?.3+.7*turning/.14:1;
    const hidden=unit.cwCloak>t&&unit.alive;
    if(hidden){unit.cwAnim=true;unit.dirty=true;}
    const put=(x,y,w,h,c)=>{
      if(!c)return;
      if(hidden){
        // only a shimmer is left of it
        const beat=Math.floor(t*9);
        for(let i=0;i<w;i++)for(let j=0;j<h;j++)if((((x+i)*3+(y+j)*5+beat)%11+11)%11===0)box(layer,root+(dir>0?x+i:-x-i),floor+y+j,1,1,color(beat&1?'#bfe6ff':'#7fb6d8'),false);
        return;
      }
      const from=Math.round(x*wide), size=Math.max(1,Math.round((x+w)*wide)-from);
      box(layer,root+(dir>0?from:-from-size+1),floor+y,size,h,color(c),false);
    };
    if(isTrooper(unit)){
      // a hit throws the chest back; a badly hurt man sags over
      const age=hurtAge(unit,t), flinch=age<.2?-Math.round((1-age/.2)*3):0, sag=lostShare(unit)>.6&&unit.stance==='stand'?2:0;
      soldier(flinch||sag?(x,y,w,h,c)=>put(x+(y<-18?flinch+sag:0),y+(y<-24?sag:0),w,h,c):put,unit,t,sprite);
      if(age<.16)for(let i=0;i<5;i++){const n=unit.id*7+i*13;put(-2+(n%9)-Math.round(age*40),-30+(n*3)%11+Math.round(age*(n%30)),1,1,i%2?'#ffe7a0':'#d8402c');}
      if(/cw_(p1_)?shield$/.test(unitKey(unit))&&unit.stance==='stand'){put(-9,-24,5,5,'#22242a');put(-8,-23,3,3,Math.floor(t*3)&1?'#8fe6ff':'#2f9fd0');}
      return true;
    }
    const speed=Math.hypot(unit.vx3||0,unit.vz3||0), kneel=unit.stance!=='stand';
    const walking=!kneel&&speed>.18;
    const frame=walking?Math.floor((unit.cwStride||0)*sprite.walk)%sprite.walk:kneel?sprite.walk+1:sprite.walk;
    const top=-sprite.height+1, fired=shotAge(unit,t), kick=kickAt(fired), jolt=shudder(unit,t);
    // Slow breathing when standing, a step bounce when walking
    const bob=kneel?sprite.kneelDrop:walking?-sprite.bob[frame]:(Math.floor(t*1.6+unit.id*.37)&1);
    const lost=lostShare(unit), bites=bitesFor(unit,sprite,sprite.upper);
    // A badly damaged unit sags and hitches with every other step
    const limp=lost>.55?(walking?(frame<sprite.walk/2?2:0):1):0;
    const idle=!walking&&!kneel&&fired>1.2&&hurtAge(unit,t)>1&&!(unit.reload>0);
    const beat=(t*.55+unit.id*.73)%4;
    const glance=idle&&beat>2.6&&beat<3.4;
    const nod=idle&&beat>1&&beat<1.35?1:0;
    const kind=artName(unit), neck=kind==='b2'?15:trooperMarks[unitKey(unit)]?14:11;
    const headCols=sprite.headCols||(sprite.headCols=(()=>{
      const used=sprite.upper.slice(0,neck-2).flatMap(r=>[...r].map((c,i)=>c==='.'?-1:i).filter(i=>i>=0));
      return Math.min(...used)+Math.max(...used);
    })());
    const lean=Math.round(jolt*.7)-(kick>1?1:0)+(lost>.55?1:0);
    const sway=(col,row)=>{
      if(bites.length&&bitten(bites,col,row,3))return null;
      const dx=Math.round((lean+(kind==='b3'&&walking&&speed>.9?6:0))*(1-row/sprite.upper.length));
      if(row>=neck)return [dx,0];
      // Looking over the shoulder mirrors the head about its own middle
      return [dx+(glance&&kind!=='b2'?headCols-2*col:0)-(kind==='b3'&&hurtAge(unit,t)<.3?3:0),nod+(hurtAge(unit,t)<.18?2:0)];
    };
    const legs=sprite.legs[frame];
    const marks=trooperMarks[unitKey(unit)], name=artName(unit);
    const base=hurtAge(unit,t)<.045?whitePal(name,sprite):sprite.pal;
    const pal=marks?{...base,'α':marks[0],'β':marks[1]}:base;
    if(walking){
      // Each foot lands once per half cycle
      const since=(((unit.cwStride||0)-.4+1)%.5)/.22, heavy=unitKey(unit)==='cw_super_droid';
      dust(put,heavy?7:6,since,heavy?1.6:1);
    }
    blit(legs.rows,pal,put,-sprite.cx+Math.round(jolt*.3),top+legs.top);
    const act=unit.state==='act'&&unit.act, done=act?Math.max(0,Math.min(1,(unit.st||0)/(act.dur||1))):0;
    const reload=!act&&unit.reload>0?Math.floor(t*8+unit.id)%8:-1;
    const cheering=unit.state==='victory', habit=idle&&!act&&!cheering?fidget(unit,t,1.4):null;
    unit.cwAnim=cheering||!!habit||walking||!!act||reload>=0||fired<.6||hurtAge(unit,t)<1||turning<.2||lost>.45;
    const trick=kind==='b3'&&unit.cwDo&&t<unit.cwDo.end?unit.cwDo:null, part=trick?(t-trick.start)/(trick.end-trick.start):0;
    if(trick||unit.cwHold)unit.cwAnim=true;
    // the afterimage of a sidestep
    const ducked=kind==='b3'?t-(unit.cwDodgeAt??-9):9;
    if(ducked>=0&&ducked<.3){unit.cwAnim=true;unit.dirty=true;blit(sprite.upper,dimPal(name,pal,.45),put,-sprite.cx+Math.round(12*(1-ducked/.3))*(unit.id&1?1:-1),top+bob+2,(col,row)=>(row+col)%2?[0,0]:null);}
    if(kind==='b3'&&!(unit.cwSlash!=null&&t>=unit.cwSlash&&t-unit.cwSlash<.42)&&!(unit.cwCharge>t)&&trick?.kind!=='throw'){
      // the hilt stands up behind the shoulder, the blade crosses the back
      const y=top+bob+limp;
      for(let i=0;i<20;i++)put(-13+Math.round(i*.55),y+3+i,2,1,i<6?'#3a3f4a':'#c9ced8');
      put(-15,y+1,3,3,'#c23a2a');put(-14,y+8,4,1,'#1a1d22');
    }
    const lunge=kind==='b3'&&unit.cwSlash!=null&&t>=unit.cwSlash&&t-unit.cwSlash<.3?Math.round(4*Math.sin((t-unit.cwSlash)/.3*Math.PI)):0;
    const dodging=ducked>=0&&ducked<.3?-Math.round(6*Math.sin(ducked/.3*Math.PI)):0;
    const blink=trick?.kind==='boom'&&Math.floor(t*(6+part*20))&1;
    blit(sprite.upper,blink?whitePal(name,sprite):pal,put,-sprite.cx+Math.round(jolt*.5)+lunge+dodging,top+bob+limp+(dodging?3:0),sway);
    if(trick?.kind==='kick'){
      // the leg shoots out from the hip
      const out=Math.sin(Math.min(1,part*1.4)*Math.PI), hip=top+Math.round(sprite.height*.58)+bob;
      for(let i=0;i<Math.round(20*out);i++)put(3+i,hip+Math.round(i*.25),2,4,i>15?'#1c1a1e':'#5a5058');
    }
    if(trick&&(trick.kind==='throw'&&part<.25||trick.kind==='nade'&&part<.6)){
      const hand=[-6,top+bob+8];
      arm(put,[1,top+bob+20],hand,'#6a5f68','#3a343a');
      if(trick.kind==='nade'){put(hand[0]-2,hand[1]-3,4,4,'#22242a');put(hand[0]-1,hand[1]-2,2,2,Math.floor(t*10)&1?'#9dff70':'#4a8a30');}
    }
    const cut=kind==='b3'&&unit.cwSlash!=null&&t>=unit.cwSlash?(t-unit.cwSlash)/.42:2, charging=kind==='b3'&&unit.cwCharge>t;
    if(cut<1||charging){
      // blade in hand: held high on the run, then a wide cut from over the head
      unit.cwAnim=true;
      const hand=[8,top+bob+Math.round(sprite.height*.42)], swept=cut<1?cut:0;
      for(let trail=0;trail<(cut<1?4:1);trail++){
        // every other cut comes from below
        const a=(unit.cwCombo&1&&cut<1?.8-2.9*Math.max(0,swept-trail*.11):-2.1+2.9*Math.max(0,swept-trail*.11));
        for(let n=3;n<22;n++)put(Math.round(hand[0]+Math.cos(a)*n),Math.round(hand[1]+Math.sin(a)*n),trail?1:2,trail?1:2,trail?(trail<2?'#ff8a7a':'#a83a30'):'#fff0ec');
      }
      put(hand[0]-2,hand[1]-1,4,3,'#3a3f4a');
    }
    else if(act&&act.nade)throwArm(put,sprite,pal,top+bob+limp,done,unit);
    else if(act&&!act.A?.missile){
      // Rifle butt: draw back, then drive it forward
      const jab=done<.35?-Math.round(done/.35*3):done<.6?Math.round((done-.35)/.25*9)-3:Math.round((1-done)/.4*6);
      const tip=done<.35?-done*.5:done<.6?.3:.3*(1-done)/.4;
      blit(sprite.gun,pal,put,-sprite.cx+jab,top+bob+limp,col=>[0,Math.round((col-sprite.cx)*tip)]);
      // the commando droid draws a blade: a wide cut from over the head
      if(kind==='b3'&&done>.3&&done<.8){
        const swept=(done-.3)/.5, hand=[8,top+Math.round(sprite.height*.42)];
        for(let trail=0;trail<4;trail++){
          const a=-2.1+2.8*Math.max(0,swept-trail*.09);
          for(let r=5;r<19;r++)put(Math.round(hand[0]+Math.cos(a)*r),Math.round(hand[1]+Math.sin(a)*r),trail?1:2,trail?1:2,trail?(trail<2?'#8fd8ff':'#3f7fb0'):'#f4fbff');
        }
      }else if(done>.45&&done<.7){
        const x=sprite.muzzle[0]+jab, y=sprite.muzzle[1]+bob;
        for(let i=0;i<5;i++)put(x+i,y-4+i*2,2,1,'#fff1c0');
      }
    }
    else if(cheering){
      const pump=Math.round(Math.abs(Math.sin(t*7+unit.id))*3);
      blit(sprite.gun,pal,put,-sprite.cx-2,top+bob+limp-8-pump,col=>[0,-Math.round((col-sprite.cx)*.7)]);
    }
    else if(habit&&habit.kind!==1){
      // lift the weapon to look at it, or swing it round to check behind
      const lift=habit.kind===0?.6*habit.swing:0, jiggle=habit.kind===2?Math.round(Math.sin(habit.p*18)*2*habit.swing):0;
      blit(sprite.gun,pal,put,-sprite.cx+jiggle,top+bob+limp-Math.round(3*lift),col=>[0,-Math.round((col-sprite.cx)*lift)]);
    }
    else if(reload<0)blit(sprite.gun,pal,put,-sprite.cx+Math.round(jolt*.5)-kick,top+bob+limp-(kick>2?1:0));
    else{
      // Weapon dips and tilts while a fresh cell goes in
      const mid=sprite.gunMid||(sprite.gunMid=sprite.muzzle[0]+sprite.cx-8);
      blit(sprite.gun,pal,put,-sprite.cx-2,top+bob+limp+3,col=>[0,Math.round((col-mid)*.3)]);
      const hand=mid-sprite.cx-4, low=top+bob+limp+Math.round(sprite.height*.62);
      if(reload<4){put(hand+reload,low+reload*reload,2,3,'#3a3f4a');put(hand+reload,low+reload*reload,2,1,'#6fd0e8');}
      else put(hand+7-reload,low-(reload-4),2,2,'#6fd0e8');
    }
    if(kind==='b2'&&idle&&beat>3.6)put(-1,top+bob+9,2,2,'#ffb0a0');
    breakOff(put,unit,t,sprite,sprite.upper,bites,-sprite.cx,top+bob+limp,0);
    battleDamage(put,unit,t,sprite,sprite.upper,-sprite.cx+Math.round(jolt*.5),top+bob+limp);
    scorch(put,unit,t,sprite.height);
    const [mx,my]=sprite.muzzle;
    muzzleFlash(put,mx+1-kick,my+bob,fired);
    sparks(put,unit,t,sprite.height,0);
    return true;
  }

  // Pieces of the sprite: [name, column from..to, row from..to as fractions, landing x, landing angle]
  const wreckPlan={
    atat:[['rear',0,.3,0,.52,-30,-1.2],['mid',.3,.5,0,.52,-12,.6],['front',.5,.7,0,.55,10,-.5],['head',.7,1,.1,.55,32,1.4],['leg',0,.22,.52,1,-36,-1.5],['leg',.22,.43,.52,1,-20,1.3],['leg',.43,.63,.52,1,5,-1.4],['leg',.63,.84,.52,1,22,1.5]],
    atst:[['roof',0,1,0,.24,-20,-1.8],['cab',0,1,.24,.5,14,1.2],['leg',0,.46,.5,1,-14,-1.4],['leg',.46,1,.5,1,12,1.5]],
    atte:[['turret',.2,.5,0,.24,-18,-2.2],['gun',.5,.85,0,.24,22,1.1],['rear',0,.34,.22,.68,-28,-.8],['mid',.34,.66,.22,.68,0,.4],['front',.66,1,.22,.68,28,.9],['leg',0,.36,.68,1,-24,-1.3],['leg',.36,.64,.68,1,2,1],['leg',.64,1,.68,1,24,1.4]],
    aat:[['top',0,1,0,.24,-14,-2],['hull',0,.55,.24,.62,-20,-.9],['nose',.55,1,.24,.62,18,.8],['skirt',0,.5,.62,1,-18,-.4],['skirt',.5,1,.62,1,18,.4]],
    clone:[['body',0,1,0,1,-13,-1.57]],
    clonefront:[['body',0,1,0,1,13,1.57]],
    b1:[['thigh',0,.36,.55,.78,-6,-1.2],['shin',0,.36,.78,1,-17,-1.6],['thigh',.36,1,.55,.78,5,1.3],['shin',.36,1,.78,1,16,1.7],['pelvis',0,.6,.45,.55,0,.8],['gun',.6,1,.3,.58,19,.5],['torso',0,.6,.25,.45,-9,-1.57],['head',0,1,0,.25,12,2.6]],
    b3:[['thigh',0,.36,.55,.78,-6,-1.2],['shin',0,.36,.78,1,-17,-1.6],['thigh',.36,1,.55,.78,5,1.3],['shin',.36,1,.78,1,16,1.7],['pelvis',0,.6,.45,.55,0,.8],['gun',.6,1,.3,.58,19,.5],['torso',0,.6,.25,.45,-9,-1.57],['head',0,1,0,.25,12,2.6]],
    sniper:[['thigh',0,.27,.55,.78,-6,-1.2],['shin',0,.27,.78,1,-17,-1.6],['thigh',.27,1,.55,.78,5,1.3],['shin',.27,1,.78,1,16,1.7],['pelvis',0,.45,.45,.55,0,.8],['gun',.45,1,.3,.58,17,.4],['torso',0,.45,.25,.45,-9,-1.57],['head',0,1,0,.25,11,2.6]],
    b2:[['thigh',0,.62,.56,.78,-8,-1.2],['shin',0,.62,.78,1,-19,-1.5],['shin',.62,1,.6,1,17,1.6],['arm',.6,1,.2,.45,20,1.1],['belly',0,.6,.42,.56,2,.7],['chest',0,.6,.26,.42,-7,-1.3],['head',0,.6,0,.26,10,2.2]],
    droideka:[['legs',0,.3,.66,1,-20,-1.4],['legs',.3,.6,.66,1,-3,.9],['legs',.6,1,.66,1,17,1.4],['hip',0,1,.5,.66,4,-.6],['gun',.6,1,.3,.5,21,.4],['arc',0,.6,0,.3,-15,-2.6],['body',0,.6,.3,.5,-6,-.8],['head',.6,1,0,.3,11,2.2]],
    xwing:[['tail',0,.3,0,.5,-32,-2.4],['tail',0,.3,.5,1,-24,1.8],['mid',.3,.55,0,.5,-10,-.9],['mid',.3,.55,.5,1,-3,1.1],['nose',.55,.78,0,1,11,.4],['tip',.78,1,0,1,32,.7]],
    isd:[['engine',0,.22,0,1,-36,-.9],['rear',.22,.45,0,.55,-18,-1.3],['tower',.22,.45,.55,1,-12,.5],['mid',.45,.7,0,1,7,.6],['bow',.7,1,0,1,30,.4]],
    rebel:[['engine',0,.22,0,1,-36,-.9],['rear',.22,.45,0,.55,-18,-1.3],['tower',.22,.45,.55,1,-12,.5],['mid',.45,.7,0,1,7,.6],['bow',.7,1,0,1,30,.4]],
    tie:[['wing',0,.34,0,.5,-32,-1.9],['wing',0,.34,.5,1,-19,-1.3],['pod',.34,.66,0,1,0,2.6],['wing',.66,1,0,.5,30,1.9],['wing',.66,1,.5,1,20,1.3]],
  };
  const wreckCache={};
  function wreckPieces(id,plan=id,wound=null,bare=false) {
    const cached=id+'/'+plan+(wound?'/'+wound.key:'')+(bare?'/bare':'');
    if(wreckCache[cached])return wreckCache[cached];
    const sprite=droidArt[id];
    const canvas=Array.from({length:sprite.height},()=>[]);
    const stamp=(rows,top)=>rows.forEach((text,y)=>[...text].forEach((c,x)=>{if(c!=='.'&&canvas[y+top])canvas[y+top][x]=c;}));
    if(sprite.legs){stamp(sprite.legs[sprite.walk].rows,sprite.legs[sprite.walk].top);stamp(wound?wound.upper:sprite.upper,0);if(!bare)stamp(sprite.gun,0);}
    else stamp(sprite.rows,0);
    const width=Math.max(...canvas.map(r=>r.length));
    return wreckCache[cached]=wreckPlan[plan].map(([name,x0,x1,y0,y1,landX,angle])=>{
      const dots=[];
      for(let y=Math.floor(sprite.height*y0);y<Math.floor(sprite.height*y1);y++)
        for(let x=Math.floor(width*x0);x<Math.floor(width*x1);x++)if(canvas[y][x])dots.push([x-sprite.cx,y-sprite.height+1,canvas[y][x]]);
      const mx=dots.reduce((s,d)=>s+d[0],0)/(dots.length||1), my=dots.reduce((s,d)=>s+d[1],0)/(dots.length||1);
      const map=new Map(dots.map(([x,y,c])=>[Math.round(x-mx)+','+Math.round(y-my),c]));
      const radius=Math.ceil(Math.max(1,...dots.map(([x,y])=>Math.hypot(x-mx,y-my))));
      // Rotated copies, sampled backwards so no holes appear
      const turns=Array.from({length:9},(_,step)=>{
        const a=angle*step/8,cs=Math.cos(a),sn=Math.sin(a),out=[];
        let low=-radius;
        for(let y=-radius;y<=radius;y++)for(let x=-radius;x<=radius;x++){
          const c=map.get(Math.round(x*cs+y*sn)+','+Math.round(y*cs-x*sn));
          if(c){out.push([x,y,c]);low=Math.max(low,y);}
        }
        return {out,low};
      });
      return {name,mx,my,landX,turns};
    });
  }

  // ---- real debris, thrown into the game's own physics ----
  let debris=null;
  const inSpace=()=>{try{return !!debris?.space();}catch{return false;}};
  const partsFor=unit=>isFighter(unit)?fighterArt[unitKey(unit)]:artName(unit);
  const paletteFor=(unit,sprite)=>{const m=trooperMarks[unitKey(unit)];return m?{...sprite.pal,'α':m[0],'β':m[1]}:sprite.pal;};
  // pixels are [x,y,colourKey] around the part's centre; dx,dy are sprite offsets from the unit's feet
  function throwPart(unit,key,pixels,pal,dx,dy,side,up,spin) {
    if(!debris||!pixels.length)return false;
    const dir=unit.dir>0?1:-1, id='cw_'+key+(dir>0?'r':'l');
    const reach=Math.max(3,...pixels.map(([x,y])=>Math.hypot(x,y)));
    debris.make(id,reach*.045,(dot)=>{
      for(const [x,y,c] of pixels)if(Math.abs(x)<23&&Math.abs(y)<23)dot(24+(dir>0?x:-x),24+y,pal[c]);
    });
    const at=unit.L2W(48+dir*dx,84+dy), space=inSpace(), force=space?.55:1;
    const around=(unit.id*17+key.length*29)%7-3;
    debris.throwAt(id,unit.sc,at,dir*side*force+around*.25,(space?up*.2:up),around*.45*force,spin);
    return true;
  }
  function throwPiece(unit,art,piece,i,power) {
    const sprite=droidArt[art];
    const side=(piece.mx>0?1:-1)*(.8+(i*7+unit.id)%5*.35)*power;
    return throwPart(unit,art+'p'+i+(trooperMarks[unitKey(unit)]?unitKey(unit):''),piece.turns[0].out,paletteFor(unit,sprite),
      piece.mx,piece.my,side,(2.6+(i*3+unit.id)%5*.7)*power,((i&1)?1:-1)*(3+i%4*2));
  }
  // A chip of armour, cut out of the sprite where the hole appears
  function throwChip(unit,art,level) {
    const sprite=droidArt[art], rows=sprite.upper||sprite.rows, big=isFighter(unit)?5:3;
    const spot=bitesFor(unit,sprite,rows)[level];
    if(!spot)return;
    const pixels=[];
    for(let dy=-big;dy<=big;dy++)for(let dx=-big;dx<=big;dx++){
      const c=rows[spot[1]+dy]?.[spot[0]+dx];
      if(c&&c!=='.'&&Math.abs(dx)+Math.abs(dy)<=big+((dx*7+dy*3)&1))pixels.push([dx,dy,c]);
    }
    const half=sprite.upper?sprite.cx:Math.round(rows[0].length/2), lift=sprite.upper?sprite.height:rows.length+(sprite.ground?0:13);
    throwPart(unit,art+'chip'+level+'u'+(unit.id%6),pixels,paletteFor(unit,sprite),
      spot[0]-half,spot[1]-lift,(spot[0]<half?-1:1)*2.2,3.4,level&1?9:-7);
  }

  // Which way each kind of unit can be destroyed
  const DEATHS={b1:['blast','shutdown','headless','faceplant','buckle','slump','halves'],b3:['buckle','faceplant','halves','slump','headless','shutdown','blast'],
    sniper:['headless','shutdown','halves','faceplant','blast','slump','buckle'],b2:['shutdown','buckle','timber','vent','headless','shutdown','timber','blast'],
    droideka:['blast','shutdown','buckle','shutdown'],clone:['back','front','slump','knees'],fighter:['blast','adrift','spiral','wingoff'],walker:['topple','powerdown','blast','kneel'],tank:['blast','smoke','crash']};
  const QUIET=new Set(['shutdown','faceplant','slump','timber','vent']);
  const dimPals={};
  const dimPal=(id,pal,f)=>dimPals[id+f]||(dimPals[id+f]=Object.fromEntries(Object.entries(pal).map(([k,v])=>{
    const c=[1,3,5].map(i=>parseInt(v.slice(i,i+2),16)), grey=(c[0]+c[1]+c[2])/3, lit=Math.max(...c)-Math.min(...c)>90;
    // lamps and eyes go out, the plating only dulls
    return [k,'#'+c.map(n=>Math.round((lit?grey*.35:n*f)).toString(16).padStart(2,'0')).join('')];
  })));
  const poseCache={};
  function poses(id,style,plan=id,wound=null) {
    const cached=id+'/'+style+(wound?'/'+wound.key:'');
    if(poseCache[cached])return poseCache[cached];
    const dots=new Map(), H=droidArt[id].height, hip=-Math.round(H*.42);
    for(const piece of wreckPieces(id,plan,wound,true))for(const [dx,dy,c] of piece.turns[0].out)dots.set(Math.round(piece.mx+dx)+','+Math.round(piece.my+dy),c);
    const list=[...dots].map(([key,c])=>[...key.split(',').map(Number),c]);
    const smooth=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v);};
    const turned=(x,y,a,px,py)=>[px+(x-px)*Math.cos(a)-(y-py)*Math.sin(a),py+(x-px)*Math.sin(a)+(y-py)*Math.cos(a)];
    return poseCache[cached]=Array.from({length:13},(_,step)=>{
      const p=step/12, out=new Map(), moved=[];
      for(const [x0,y0,c] of list){
        let x=x0,y=y0;
        const upper=y<hip;
        if(style==='shutdown'){
          // knees fold, then the chest sags over them and the head drops
          const knee=smooth(p/.55), nod=smooth((p-.35)/.65);
          y=upper?y+Math.round(-hip*.55*knee):y*(1-.55*knee);
          if(upper){const high=(hip-y0)/(H+hip||1);x+=high*high*H*.3*nod;y+=high*high*H*.22*nod;}
          else x+=Math.sin(-y0/-hip*Math.PI)*4*knee;
        }else if(style==='slump'){
          // sits down hard, then the back goes
          const sit=smooth(p/.45), lay=smooth((p-.5)/.5);
          if(upper){y+=-hip*.78*sit;[x,y]=turned(x,y,-1.25*lay,0,hip*.22);}
          else{x+=(-y0)*.55*sit;y=y*(1-.78*sit);}
        }else{
          // stiff as a plank: forward, or for a heavy frame after a stagger
          const wait=style==='vent'?.45:0, fall=Math.max(0,(p-wait)/(1-wait)), back=style==='timber'?-1:1;
          if(wait&&p<wait&&upper)x+=Math.sin(p/wait*Math.PI*3)*4;
          [x,y]=turned(x,y,back*1.5*fall*fall,back*5,0);
        }
        moved.push([x,y,c]);
      }
      // the body rests on the ground instead of being squashed into it
      const under=Math.max(0,...moved.map(d=>d[1]));
      for(const [x,y,c] of moved)out.set(Math.round(x)+','+Math.round(y-under),c);
      return [...out].map(([key,c])=>[...key.split(',').map(Number),c]);
    });
  }
  function quietDeath(put,unit,age,sprite,id,style) {
    const heavy=id==='b2', length=style==='slump'?1.6:style==='vent'?1.8:heavy?1.5:1.1;
    const p=Math.min(1,age/length), pose=poses(id,style)[Math.round(p*12)];
    // lamps stutter before they go out
    const out=age>length*.8||age>.2&&Math.floor(age*14+unit.id)%3===0;
    const pal=age>length+.6?dimPal(id,sprite.pal,.66):out?dimPal(id,sprite.pal,.85):sprite.pal;
    for(const [x,y,c] of pose)put(x,y,1,1,pal[c]);
    const chest=-Math.round(sprite.height*.55*(1-p*.6));
    if(age<.5)for(let i=0;i<3;i++){const n=Math.floor(age*26)+i*17+unit.id;put((n*7)%11-5,chest+(n*5)%9-4,1,1+(n&1),n&1?'#bfe8ff':'#ffd27a');}
    if(style==='vent'&&age<1.6)for(let i=0;i<7;i++){
      const flow=(age*3+i/7)%1;
      put(Math.round(4+flow*13),Math.round(chest-flow*flow*10+(i%3-1)*3*flow),flow<.5?1:2,flow<.5?1:2,flow<.3?'#f4f6f8':'#a9adb2');
    }
    if(age>length*.7&&age<length+3.5)for(let i=0;i<(heavy?4:2);i++){
      const rise=(age*9+i*9)%22;
      put(Math.round(-4+i*4+Math.sin(age*2+i*2)*2),Math.round(-6-rise),rise<10?2:1,rise<10?2:1,rise<8?'#55514b':'#86837c');
    }
    if(p>=1&&age<length+.5&&(style==='timber'||heavy)){dust(put,-14,(age-length)/.5,2.4);dust(put,14,(age-length)/.5,2.4);}
  }
  function destroy(unit,t) {
    const art=partsFor(unit), list=DEATHS[isFighter(unit)?kindOf(unit):art]||DEATHS.clone;
    const style=list[(unit.id*5+Math.floor(t*7))%list.length];
    unit.cwStyle=style;unit.cwThrown=[];
    if(!debris||trooperMarks[unitKey(unit)])return;
    // eslint-disable-next-line
    if(QUIET.has(style))return;
    const pieces=wreckPieces(art,art,null,true);
    pieces.forEach((piece,i)=>{
      const name=piece.name;
      const gone=style==='blast'||(style==='headless'&&(name==='head'||name==='gun'))||
        (style==='halves'&&['head','torso','chest','gun','arm','arc','body'].includes(name))||(style==='wingoff'&&i<2);
      if(!gone)return;
      // A part only leaves the sprite once the game has really taken it over
      try{if(throwPiece(unit,art,piece,i,style==='blast'?1.25:.8))unit.cwThrown.push(i);}catch(e){console.warn('clone wars debris',e);debris=null;}
    });
  }

  function installDebris(Unit,make,throwAt,space) {
    debris={make,throwAt,space};
    const hit=Unit.prototype.takeHit;
    Unit.prototype.takeHit=function(...args) {
      const key=String(unitKey(this));
      const ours=this.alive&&(isFighter(this)||isTrooper(this)||rigidDroid(this)||key==='cw_droid_sniper'||key==='cw_droideka');
      if(!ours)return hit.apply(this,args);
      this.cwMax=Math.max(this.cwMax||0,this.hp);
      const result=hit.apply(this,args), t=simClock();
      if(!this.alive)destroy(this,t);
      else{
        const level=BREAKS.filter(limit=>lostShare(this)>limit).length;
        for(let i=this.cwShed||0;i<level;i++)try{throwChip(this,partsFor(this),i);}catch(e){console.warn('clone wars debris',e);debris=null;}
        this.cwShed=level;
      }
      return result;
    };
  }
  // Weightless parts keep drifting and turning instead of falling
  function drift(part,dt,ground) {
    part.t+=dt;
    const slow=Math.max(0,1-.22*dt);
    part.vx*=slow;part.vz*=slow;part.vy=part.vy*Math.max(0,1-.9*dt)+Math.sin(part.t*1.3+part.born)*.12*dt;
    part.x+=part.vx*dt;part.z+=part.vz*dt;part.y+=part.vy*dt;
    if(part.y<ground+1){part.y=ground+1;part.vy=Math.abs(part.vy)*.6+.25;}
    part.rot+=part.spin*dt*.22;
    if(part.t>45){part.rest=true;part.vx=part.vy=part.vz=0;}
  }

  function drawWreck(layer,unit,color,line,box,t,heavyShell) {
    const id=heavyShell?'droideka':artName(unit);
    const sprite=droidArt[id], dir=unit.dir, j=unit.j;
    unit.cwFace=dir;
    const root=Math.round(chassisCenter??j.hip[0]), floor=Math.round(chassisGround??Math.max(j.fF[1],j.fN[1]));
    const put=(x,y,w,h,c)=>{if(c)box(layer,root+(dir>0?x:-x-w+1),floor+y,w,h,color(c),false);};
    if(unit.cwDead==null||t<unit.cwDead)unit.cwDead=t;
    if(!unit.cwStyle){const list=DEATHS[id]||DEATHS.clone;unit.cwStyle=list[unit.id%list.length];unit.cwThrown=[];}
    const age=t-unit.cwDead, style=unit.cwStyle;
    unit.cwAnim=age<4.5;
    if(age<4)unit.dirty=true;

    const marks=trooperMarks[unitKey(unit)];
    if(marks){
      // A soldier is not a machine: he falls back, forward, or sinks to his knees first
      const p=Math.max(0,Math.min(1,age/.38));
      sprawl(put,unit,t,sprite,id,style==='front'?1:-1,p,{...paletteFor(unit,sprite),...woundPal});
      dust(put,-20,(age-.3)/.5,2);dust(put,4,(age-.35)/.5,2);
      return;
    }

    const wait=style==='headless'?1:style==='halves'?.75:style==='buckle'?.55:0;
    const paintPal=age>wait+1.1?burntPal(id,sprite):sprite.pal, pieces=wreckPieces(id,id,null,true);
    if(QUIET.has(style)){quietDeath(put,unit,age,sprite,id,style);return;}
    if(age>.4)for(let x=-9;x<=9;x+=3)put(x,0,2,1,'#3b352c');
    const shaking=age<wait?(Math.floor(age*24)%3)-1:0;
    pieces.forEach((piece,i)=>{
      if(unit.cwThrown.includes(i))return;
      const p=Math.max(0,Math.min(1,(age-wait-i*.03)/.5));
      const turn=piece.turns[Math.round(p*8)];
      const legs=['legs','shin','thigh'].includes(piece.name);
      // Knees give way before the body topples
      const sink=style==='buckle'&&!legs?Math.round(Math.min(1,age/wait)*9):0;
      const x=Math.round(piece.mx+(piece.landX-piece.mx)*p)+shaking*(legs?0:1);
      const hop=p>=1||!p?0:Math.round(Math.sin(p*Math.PI)*(3+(i*5)%8));
      const y=Math.round(piece.my+sink*(1-p)+(-turn.low-piece.my)*p*p)-hop;
      for(const [dx,dy,c] of turn.out)if(y+dy<=0)put(x+dx,y+dy,1,1,paintPal[c]);
    });

    const chest=-Math.round(sprite.height*.55);
    if(style==='blast'){
      if(age<.06){disc(put,0,chest,9,'#ffb23c');disc(put,0,chest,6,'#fff6cf');}
      else if(age<.14){disc(put,0,chest,7,'#ff7a26');disc(put,1,chest-1,3,'#ffd76a');}
      if(age>=.06&&age<.32)ring(put,0,chest,7+Math.round(age*55),age<.18?'#ffd9a0':'#a8825c');
    }else if(age<wait){
      // Short circuit: arcs crawl over what is left standing
      const neck=-sprite.height+(style==='halves'?Math.round(sprite.height*.5):11);
      for(let i=0;i<5;i++){
        const n=Math.floor(age*30)+i*13+unit.id;
        put((n*7)%9-4,neck+(n*11)%9-4,1,1+(n&1),n%3?'#bfe8ff':'#ffffff');
        put((n*5)%7-3,neck-(n%6),1,1,'#ffd27a');
      }
    }else dust(put,0,(age-.3)/.5,2.4);
    for(let i=0;i<10;i++){
      const seed=unit.id*31+i*67, vx=(seed%51)-25, vy=-(16+seed%37), life=Math.min(age,.8);
      if(age<1.4)put(Math.round(vx*life),Math.min(0,Math.round(chest+vy*life+80*life*life)),1,1,age<.35?'#ffb347':'#c05a2a');
    }
    if(age<3.8)for(let i=0;i<5;i++){
      const rise=(age*13+i*5)%24;
      if(age<2.8||i<2)put(-5+i*2+Math.round(Math.sin(age*4+i*2)*(1+rise*.12)),-5-Math.round(rise),rise<14?2:1,rise<14?2:1,rise<8?'#4c4842':rise<16?'#6d6a63':'#8e8b83');
      if(i<2&&age>.5&&!inSpace())put(-3+i*6,-3-(Math.floor(age*11+i)%3),1,2,Math.floor(age*17+i)&1?'#ffb13d':'#e0521f');
    }
  }


  // ---- menu: colours of the war and a music player ----
  function dressMenu() {
    if(!document?.head||!document.body?.appendChild||document.getElementById('cw-player'))return;
    const style=document.createElement('style');
    style.textContent='html:root{--gold:#6fb7f0!important;--gold-l:#d6ecff!important;--brz-d:#12324f!important;--go1:35,95,175!important}'+
      '#cw-player{position:fixed;left:8px;bottom:8px;z-index:99999;font:12px monospace;color:#d6ecff;user-select:none}'+
      '#cw-player button,#cw-player label{background:#0b1a2b;color:#d6ecff;border:1px solid #6fb7f0;padding:4px 8px;cursor:pointer;font:inherit}'+
      '#cw-player .cw-panel{display:none;background:#06101cee;border:1px solid #6fb7f0;padding:8px;margin-bottom:4px;width:230px}'+
      '#cw-player.open .cw-panel{display:block}#cw-player .cw-name{margin:6px 0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}#cw-player input[type=range]{width:100%}';
    document.head.appendChild(style);
    const box=document.createElement('div');box.id='cw-player';
    box.innerHTML='<div class="cw-panel"><b>CLONE WARS · MUSIC</b><div class="cw-name"></div><button data-a="play">▶ / ❚❚</button> <button data-a="next">▶▶</button> <label>+ tracks<input type="file" accept="audio/*" multiple hidden></label> <button data-a="clear">clear</button><input type="range" min="0" max="100" value="40"></div><button data-a="open">♫</button>';
    document.body.appendChild(box);
    // clicks and keys on the player stay out of the game
    for(const type of ['pointerdown','pointerup','mousedown','mouseup','click','wheel','keydown','keyup'])box.addEventListener(type,e=>e.stopPropagation());
    const name=box.querySelector('.cw-name'), volume=box.querySelector('input[type=range]'), picker=box.querySelector('input[type=file]');
    const audio=new Audio();
    let own=[], at=0, playing=false, synth=null;
    const title=()=>{name.textContent=own.length?(at+1)+'/'+own.length+' '+own[at].name:'our march (add your own tracks)';};
    const loud=()=>volume.value/100;
    function march() {
      // an original tune written for the mod, made on the spot
      const context=new AudioContext(), master=context.createGain();master.connect(context.destination);master.gain.value=loud()*.5;
      const lead=[62,0,62,65,69,0,67,65,64,0,64,67,72,0,70,69,62,65,69,74,72,0,69,65,67,64,60,64,62,0,0,0], bass=[38,38,36,36,38,41,36,38];
      let step=0, when=context.currentTime+.1;
      const tone=(note,start,length,type,level)=>{const o=context.createOscillator(), g=context.createGain();o.type=type;o.frequency.value=440*2**((note-69)/12);
        g.gain.setValueAtTime(0,start);g.gain.linearRampToValueAtTime(level,start+.02);g.gain.exponentialRampToValueAtTime(.001,start+length);o.connect(g);g.connect(master);o.start(start);o.stop(start+length+.02);};
      const timer=setInterval(()=>{
        while(when<context.currentTime+.5){
          const note=lead[step%lead.length];
          if(note){tone(note,when,.3,'square',.13);tone(note-12,when,.3,'triangle',.12);}
          if(step%2===0)tone(bass[Math.floor(step/4)%bass.length],when,.26,'sawtooth',.14);
          if(step%4===2){tone(96,when,.05,'square',.05);tone(96,when+.12,.04,'square',.035);}
          step++;when+=.24;
        }
      },120);
      return {set:v=>{master.gain.value=v*.5;},stop:()=>{clearInterval(timer);context.close();}};
    }
    function halt(){playing=false;audio.pause();synth?.stop();synth=null;}
    function start(){
      halt();playing=true;
      if(own.length){const url=URL.createObjectURL(own[at]);if(audio.src)URL.revokeObjectURL(audio.src);audio.src=url;audio.volume=loud();audio.play().catch(()=>{playing=false;});}
      else synth=march();
      title();
    }
    const next=()=>{if(own.length)at=(at+1)%own.length;start();};
    audio.addEventListener('ended',next);
    // the chosen tracks are remembered between launches
    const store=(mode,work)=>{try{const open=indexedDB.open('cw-music',1);open.onupgradeneeded=()=>open.result.createObjectStore('tracks',{autoIncrement:true});open.onsuccess=()=>work(open.result.transaction('tracks',mode).objectStore('tracks'));}catch{}};
    store('readonly',tracks=>{const all=tracks.getAll();all.onsuccess=()=>{own=all.result||[];title();};});
    picker.addEventListener('change',()=>{const files=[...picker.files];if(!files.length)return;own.push(...files);store('readwrite',tracks=>files.forEach(f=>tracks.add(f)));at=own.length-files.length;start();});
    volume.addEventListener('input',()=>{audio.volume=loud();synth?.set(loud());});
    box.addEventListener('click',e=>{
      const action=e.target.dataset?.a;if(!action)return;
      e.target.blur();
      if(action==='open')box.classList.toggle('open');
      else if(action==='play')playing?halt():start();
      else if(action==='next')next();
      else if(action==='clear'){halt();own=[];at=0;store('readwrite',tracks=>tracks.clear());title();}
    });
    title();
  }
  if(typeof document!=='undefined'&&typeof setTimeout==='function')setTimeout(()=>{try{dressMenu();}catch(e){console.warn('clone wars menu',e);}},1500);
  const shellFrames = Array.from({length:16},(_,frame)=>{
    const art=droidArt.ball, size=art.rows.length, mid=(size-1)/2;
    const angle=frame*Math.PI/8, cs=Math.cos(angle),sn=Math.sin(angle);
    return art.rows.map((_,y)=>art.rows[0].split('').map((__,x)=>{
      const dx=x-art.cx+.5, dy=y-mid;
      return art.rows[Math.round(dy*cs-dx*sn+mid)]?.[Math.round(dx*cs+dy*sn+art.cx-.5)]||'.';
    }).join(''));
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
    const fired=shotAge(unit,t), jolt=shudder(unit,t), kick=kickAt(fired);
    const put = (dx,dy,w,h,c) => pixel(dx+Math.round(jolt*.5),base-y+dy,w,h,c);
    unit.cwDead=null;

    if (roll > .7) {
      const art=droidArt.ball;
      blit(shellFrames[Math.floor((unit.cwWheel||0)*16)%16],art.pal,put,-art.cx,-art.rows.length+1);
      if(Math.abs(unit.gsp||0)>2){
        for(let i=0;i<6;i++){
          const p=(t*3.2+i/6)%1;
          put(-art.cx-Math.round(p*20),-3-i*4,Math.round((1-p)*9)+2,1,p<.45?'#d7c9a4':'#a89d7c');
        }
        for(let i=0;i<3;i++)dust(put,-12-i*7,(t*2.6+i/3)%1,1.8);
        for(let i=0;i<9;i++){const a=2.2+i*.22;put(Math.round(Math.cos(a)*19),-15+Math.round(Math.sin(a)*16),1,1,'#c8b792');}
      }
    } else {
      const way=(unit.vx3||0)*Math.cos(unit.face||0)+(unit.vz3||0)*Math.sin(unit.face||0)<-.05?-1:1;
      const step=Math.max(0,Math.min(.1,t-(unit.cwPaceT??t)));unit.cwPaceT=t;
      if(Math.hypot(unit.vx3||0,unit.vz3||0)>.12)unit.cwPace=(unit.cwPace||0)+way*step*7;
      const art=droidArt.droideka, stride=unit.cwPace||0;
      const squash=.55+.45*Math.min(1,deployed/.9), legs=art.rows.length-art.hip;
      const walking=Math.hypot(unit.vx3||0,unit.vz3||0)>.12, breathe=Math.floor(t*2+unit.id)&1;
      const upperGun=(unit.cwGun||0)<2;
      blit(art.rows,art.pal,put,-art.cx,-art.rows.length+1,(col,row)=>{
        const sink=Math.round((art.rows.length-1-row)*(1-squash));
        if(row<art.hip){
          const gun=col>art.cx+4&&(upperGun?row>=19&&row<24:row>=24&&row<29);
          return [(gun?-kick:0)+Math.round(jolt*.6*(1-row/art.hip)),sink+breathe];
        }
        const leg=col<art.cx-6?0:col>art.cx+6?2:1;
        const swing=walking?Math.sin(stride+leg*2.1):0, down=(row-art.hip)/legs;
        return [walking?-Math.round(Math.cos(stride+leg*2.1)*2*down):0,sink-Math.round(Math.max(0,swing)*3*down)+(row<art.rows.length-2?breathe:0)];
      });
      if(deployed>.3&&deployed<.99){
        dust(put,-13,(deployed-.3)/.7,2);dust(put,14,(deployed-.3)/.7,2);
        for(let i=0;i<4;i++)put(-14+i*9,-2-Math.round(deployed*6+i),1,1,'#ffd27a');
      }
      muzzleFlash(put,upperGun?23:8,upperGun?-21:-17,fired);
      scorch(put,unit,t,art.height);
    }
    sparks(put,unit,t,roll>.7?30:42,0);

    const stored = shieldAmount(unit,t);
    const impact=unit.cwShieldImpact;
    const age=impact?t-impact.at:Infinity;
    const pulse=age>=0&&age<.38 ? 1-age/.38 : 0;
    const breaking=pulse>0&&impact.broken;
    if (roll<.05 && ((droidekaReady(unit) && stored > 1)||breaking)) {
      const ry=15+11*deployed, rx=15+10*deployed, cy=base-y-ry, rim=stored<65?'#3b7697':'#4bb7dc';
      const arc=(a,b,rx,ry,c,w=1)=>paint(Math.cos(a)*rx,cy+Math.sin(a)*ry,Math.cos(b)*rx,cy+Math.sin(b)*ry,w,c);
      const expansion=breaking?age/.38*5:0;
      for(let i=0;i<32;i++){
        if(breaking&&(i+Math.floor(age*24))%3===0)continue;
        const a=i*Math.PI/16,b=(i+1)*Math.PI/16;
        arc(a,b,rx+expansion,ry+expansion,breaking?'#82ddec':rim);
        if(!breaking&&i>17&&i<28)arc(a,b,rx-1,ry-1,'#78cee7');
      }
      if(!breaking) {
        for(let i=0;i<16;i++){
          const a=i*Math.PI/8;
          pixel(Math.round(Math.cos(a)*(rx-5)),Math.round(cy+Math.sin(a)*(ry-2)),1,1,'#396982');
        }
      }
      if(pulse) {
        const sweep=(1-pulse)*1.25+.15;
        for(let i=0;i<8;i++){
          const a=impact.angle-sweep+i*sweep*.25,b=a+sweep*.25;
          arc(a,b,rx+expansion,ry+expansion,pulse>.48?'#b8f1ff':'#63c4e3',pulse>.66?2:1);
        }
        pixel(Math.round(Math.cos(impact.angle)*(rx+1))-1,Math.round(cy+Math.sin(impact.angle)*(ry+1))-1,2,2,'#ddfaff');
      }
    }

    return true;
  }

  function heavyBolt(projectile) {
    const key=projectile.sh&&unitKey(projectile.sh);
    return ['cw_droideka','cw_atrt','cw_aat','cw_atte','cw_atst','cw_atat'].includes(key);
  }

  return { pilotCamera, titleEnd, shipShapes, fleetView, fleetRule, spaceSky, driveArmor, installFlight, installDebris, drift, tankEffects, isFighter, paintFighter, heavyBolt, registerArmies, registerVisuals, registerVehicleRig, paintWalkerCockpit, paintAat, hasSaber, fireMovement, armoryTab, drawBlade, installCombat, installTactics, poseDroidAndGuard, guardVisible, drawGuardTrail, drawDamage, drawMarcher, drawDroideka, beginSalvo };
})();
