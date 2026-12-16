param(
  [string]$GameDir = "",
  [switch]$Uninstall
)

$ErrorActionPreference = "Stop"

# Accepts the game folder, anything inside it (resources, SendMoreMen.exe, app.asar) or nothing
function Test-GameDir {
  param([string]$Path)
  if (-not $Path) { return $null }
  try {
    $p = $Path.Trim().Trim('"').Trim()
    for ($i = 0; $i -lt 3 -and $p; $i++) {
      if (Test-Path -LiteralPath (Join-Path $p "resources\app.asar")) { return (Resolve-Path -LiteralPath $p).Path }
      $p = Split-Path -Parent $p
    }
  } catch {}
  return $null
}

$savedPathFile = Join-Path $env:LOCALAPPDATA "SMM-CloneWars\game_path.txt"

function Get-SteamLibraries {
  $roots = @()
  foreach ($key in @("HKCU:\Software\Valve\Steam", "HKLM:\SOFTWARE\WOW6432Node\Valve\Steam", "HKLM:\SOFTWARE\Valve\Steam")) {
    try {
      $reg = Get-ItemProperty -Path $key -ErrorAction SilentlyContinue
      foreach ($value in @($reg.SteamPath, $reg.InstallPath)) { if ($value) { $roots += ($value -replace '/', '\') } }
    } catch {}
  }
  foreach ($drive in (Get-PSDrive -PSProvider FileSystem)) {
    foreach ($name in @("Steam", "SteamLibrary", "Program Files (x86)\Steam", "Program Files\Steam", "Games\Steam", "Games\SteamLibrary")) {
      $roots += (Join-Path $drive.Root $name)
    }
  }
  $libs = @()
  foreach ($root in $roots) {
    try {
      if (-not (Test-Path -LiteralPath $root)) { continue }
      $libs += $root
      $vdf = Join-Path $root "steamapps\libraryfolders.vdf"
      if (Test-Path -LiteralPath $vdf) {
        foreach ($line in (Get-Content -LiteralPath $vdf -Encoding UTF8)) {
          if ($line -match '"path"\s+"([^"]+)"') { $libs += ($matches[1] -replace '\\\\', '\') }
        }
      }
    } catch {}
  }
  return ($libs | Select-Object -Unique)
}

function Find-InSteam {
  foreach ($lib in (Get-SteamLibraries)) {
    try {
      $common = Join-Path $lib "steamapps\common"
      if (-not (Test-Path -LiteralPath $common)) { continue }
      foreach ($dir in (Get-ChildItem -LiteralPath $common -Directory)) {
        if (Test-Path -LiteralPath (Join-Path $dir.FullName "SendMoreMen.exe")) {
          $found = Test-GameDir $dir.FullName
          if ($found) { return $found }
        }
      }
    } catch {}
  }
  return $null
}

function Find-InLaunchers {
  # Epic Games manifests, the Windows list of installed programs, then shortcuts
  $places = @()
  try {
    foreach ($item in (Get-ChildItem -Path (Join-Path $env:ProgramData "Epic\EpicGamesLauncher\Data\Manifests") -Filter *.item -ErrorAction SilentlyContinue)) {
      $places += (Get-Content -LiteralPath $item.FullName -Raw -Encoding UTF8 | ConvertFrom-Json).InstallLocation
    }
  } catch {}
  try {
    $keys = @("HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\*", "HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\*",
      "HKLM:\SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\*")
    foreach ($app in (Get-ItemProperty -Path $keys -ErrorAction SilentlyContinue)) {
      if ($app.DisplayName -match '(?i)send\s*more\s*men') { $places += $app.InstallLocation }
    }
  } catch {}
  try {
    $shell = New-Object -ComObject WScript.Shell
    $folders = @([Environment]::GetFolderPath("Desktop"), [Environment]::GetFolderPath("CommonDesktopDirectory"),
      [Environment]::GetFolderPath("Programs"), [Environment]::GetFolderPath("CommonPrograms"))
    foreach ($folder in $folders) {
      if (-not $folder) { continue }
      foreach ($link in (Get-ChildItem -LiteralPath $folder -Filter *.lnk -Recurse -ErrorAction SilentlyContinue)) {
        $target = $shell.CreateShortcut($link.FullName).TargetPath
        if ($target -like "*\SendMoreMen.exe") { $places += $target }
      }
    }
  } catch {}
  foreach ($place in $places) {
    $found = Test-GameDir $place
    if ($found) { return $found }
  }
  return $null
}

function Find-OnDisks {
  Write-Host "Searching the disks for SendMoreMen.exe, this can take a minute..." -ForegroundColor Yellow
  foreach ($drive in (Get-PSDrive -PSProvider FileSystem)) {
    try {
      $hit = Get-ChildItem -Path $drive.Root -Filter SendMoreMen.exe -File -Recurse -Depth 5 -ErrorAction SilentlyContinue |
        Where-Object { Test-GameDir $_.DirectoryName } | Select-Object -First 1
      if ($hit) { return (Test-GameDir $hit.DirectoryName) }
    } catch {}
  }
  return $null
}

function Select-GameExe {
  # Last resort: a normal "open file" window, nothing to type
  try {
    Add-Type -AssemblyName System.Windows.Forms
    $dialog = New-Object System.Windows.Forms.OpenFileDialog
    $dialog.Title = "Select SendMoreMen.exe in the game folder"
    $dialog.Filter = "SendMoreMen.exe|SendMoreMen.exe"
    if ($dialog.ShowDialog() -eq [System.Windows.Forms.DialogResult]::OK) { return (Test-GameDir $dialog.FileName) }
  } catch {}
  return $null
}

function Find-GameDir {
  param([string]$Hint)
  $found = Test-GameDir $Hint
  if ($found) { return $found }
  try {
    if (Test-Path -LiteralPath $savedPathFile) {
      $found = Test-GameDir (Get-Content -LiteralPath $savedPathFile -Encoding UTF8 -TotalCount 1)
      if ($found) { return $found }
    }
  } catch {}
  # a game that is running right now tells where it is
  foreach ($process in (Get-Process -Name "SendMoreMen" -ErrorAction SilentlyContinue)) {
    $found = Test-GameDir $process.Path
    if ($found) { return $found }
  }
  $found = Find-InSteam
  if ($found) { return $found }
  $found = Find-InLaunchers
  if ($found) { return $found }
  return (Find-OnDisks)
}

# Game folders that exist but have lost app.asar: say so instead of asking where the game is
function Get-BrokenGameDirs {
  $broken = @()
  foreach ($lib in (Get-SteamLibraries)) {
    try {
      foreach ($dir in (Get-ChildItem -LiteralPath (Join-Path $lib "steamapps\common") -Directory -ErrorAction SilentlyContinue)) {
        $looksRight = ($dir.Name -match '(?i)send.?more.?men') -or (@(Get-ChildItem -LiteralPath $dir.FullName -Filter "SendMore*.exe" -ErrorAction SilentlyContinue).Count -gt 0)
        if ($looksRight -and -not (Test-Path -LiteralPath (Join-Path $dir.FullName "resources\app.asar"))) { $broken += $dir.FullName }
      }
    } catch {}
  }
  return $broken
}

function Write-SearchReport {
  param([string[]]$Broken)
  try {
    $report = @("Clone Wars installer: the game was not found automatically", "Steam libraries:") + @(Get-SteamLibraries | ForEach-Object { "  $_" })
    foreach ($dir in $Broken) {
      $report += "Game folder without resources\app.asar: $dir"
      $report += @(Get-ChildItem -LiteralPath $dir -ErrorAction SilentlyContinue | ForEach-Object { "  $($_.Name)" })
      $report += @(Get-ChildItem -LiteralPath (Join-Path $dir "resources") -ErrorAction SilentlyContinue | ForEach-Object { "  resources\$($_.Name)  $($_.Length)" })
    }
    Set-Content -LiteralPath (Join-Path (Split-Path -Parent $PSScriptRoot) "install_log.txt") -Value $report -Encoding UTF8
  } catch {}
}

$resolvedGame = Find-GameDir -Hint $GameDir
if (-not $resolvedGame) {
  $broken = @(Get-BrokenGameDirs)
  Write-SearchReport -Broken $broken
  if ($broken.Count -gt 0) {
    Write-Host ""
    Write-Host ("[ERROR] The game is here: " + $broken[0]) -ForegroundColor Red
    Write-Host "But the file resources\app.asar is missing from it." -ForegroundColor Red
    Write-Host "Fix: Steam > right-click SEND MORE MEN > Properties > Installed files > Verify integrity of game files." -ForegroundColor Yellow
    Write-Host "Then run this installer again." -ForegroundColor Yellow
    exit 1
  }
}
if (-not $resolvedGame) {
  Write-Host "Could not find the game by itself. Pick SendMoreMen.exe in the window that opens." -ForegroundColor Yellow
  $resolvedGame = Select-GameExe
}
if (-not $resolvedGame) {
  Write-Host "[ERROR] Could not find resources\app.asar of the game." -ForegroundColor Red
  exit 1
}
try {
  New-Item -ItemType Directory -Path (Split-Path -Parent $savedPathFile) -Force | Out-Null
  Set-Content -LiteralPath $savedPathFile -Value $resolvedGame -Encoding UTF8
} catch {}

$targetExe = Join-Path $resolvedGame "SendMoreMen.exe"
$running = Get-Process -Name "SendMoreMen" -ErrorAction SilentlyContinue | Where-Object { $_.Path -eq $targetExe }
if ($running) {
  Write-Host "[ERROR] SendMoreMen.exe is currently running! Please close the game first." -ForegroundColor Red
  exit 1
}

Write-Host "Found game at: $resolvedGame" -ForegroundColor Cyan
$resDir = Join-Path $resolvedGame "resources"
$asarPath = Join-Path $resDir "app.asar"
$bakPath = Join-Path $resDir "app.asar.bak"
$repoRoot = Split-Path -Parent $PSScriptRoot

if ($Uninstall) {
  $current = [Text.Encoding]::UTF8.GetString([IO.File]::ReadAllBytes($asarPath))
  if (-not $current.Contains('cloneWars.registerArmies(Gt,Wt')) {
    throw 'The installed game archive is not patched by Clone Wars.'
  }
  if (Test-Path $bakPath) {
    Copy-Item -LiteralPath $bakPath -Destination "$asarPath.restore" -Force
    [IO.File]::Replace("$asarPath.restore", $asarPath, "$asarPath.rollback")
    Remove-Item -LiteralPath "$asarPath.rollback" -ErrorAction SilentlyContinue
    Write-Host "[OK] Restored original vanilla app.asar from app.asar.bak." -ForegroundColor Green
  } else {
    throw 'Vanilla backup missing. Verify the game files in Steam.'
  }
  exit 0
}

# Create untouched backup once
$isCurrentPatched = [System.Text.Encoding]::UTF8.GetString([System.IO.File]::ReadAllBytes($asarPath)).Contains('cloneWars.registerArmies(Gt,Wt')
if (-not $isCurrentPatched -and [System.Text.Encoding]::UTF8.GetString([IO.File]::ReadAllBytes($asarPath)).Contains('window.__smmMod={')) {
  throw 'Another SMM script mod is installed. Restore vanilla through its uninstaller before installing Clone Wars.'
}
if ($isCurrentPatched -and -not (Test-Path $bakPath)) {
  throw 'Vanilla backup missing. Restore the original app.asar through Steam before reinstalling.'
}
if (-not (Test-Path $bakPath)) {
  Write-Host "Creating original backup: app.asar.bak..."
  Copy-Item -Path $asarPath -Destination $bakPath -Force
} elseif (-not $isCurrentPatched) {
  Write-Host "Detected fresh/updated vanilla app.asar - refreshing app.asar.bak..." -ForegroundColor Yellow
  Copy-Item -Path $asarPath -Destination $bakPath -Force
} else {
  Write-Host "Using existing original backup: app.asar.bak"
}

function Get-Sha256Hex {
  param([byte[]]$Bytes, [int]$Offset, [int]$Count)
  $sha = [System.Security.Cryptography.SHA256]::Create()
  try {
    $hash = $sha.ComputeHash($Bytes, $Offset, $Count)
    return ([System.BitConverter]::ToString($hash)).Replace("-", "").ToLowerInvariant()
  } finally {
    $sha.Dispose()
  }
}

function Get-AsarIntegrity {
  param([byte[]]$Bytes)
  $blockSize = 4194304
  $fullHash = Get-Sha256Hex -Bytes $Bytes -Offset 0 -Count $Bytes.Length
  $blocks = New-Object System.Collections.Generic.List[string]
  if ($Bytes.Length -eq 0) {
    $blocks.Add($fullHash)
  } else {
    for ($i = 0; $i -lt $Bytes.Length; $i += $blockSize) {
      $len = [Math]::Min($blockSize, $Bytes.Length - $i)
      $blocks.Add((Get-Sha256Hex -Bytes $Bytes -Offset $i -Count $len))
    }
  }
  $blocksArr = [string[]]$blocks.ToArray()
  $d = New-Object 'System.Collections.Generic.Dictionary[string,object]'
  $d["algorithm"] = "SHA256"
  $d["hash"] = $fullHash
  $d["blockSize"] = $blockSize
  $d["blocks"] = $blocksArr
  return ,$d
}


function Replace-Anchor {
  param([string]$Text, [string]$Anchor, [string]$Replacement)
  $first = $Text.IndexOf($Anchor, [StringComparison]::Ordinal)
  if ($first -lt 0 -or $first -ne $Text.LastIndexOf($Anchor, [StringComparison]::Ordinal)) {
    throw 'Unsupported game build. Clone Wars requires the tested Steam build.'
  }
  return $Text.Remove($first, $Anchor.Length).Insert($first, $Replacement)
}

function Patch-DesktopMain {
  param([string]$Text)
  $anchor = 'session.defaultSession.setPermissionRequestHandler((_, __, cb) => cb(false));'
  $pointerLock = @'
const permitsGamePointerLock = (contents, permission, details) =>
    permission === 'pointerLock' && details?.isMainFrame === true &&
    contents?.getURL() === 'app://game/index.html' && details.requestingUrl === 'app://game/index.html';
  session.defaultSession.setPermissionCheckHandler((contents, permission, _, details) =>
    permitsGamePointerLock(contents, permission, details));
  session.defaultSession.setPermissionRequestHandler((contents, permission, callback, details) =>
    callback(permitsGamePointerLock(contents, permission, details)));
'@
  return (Replace-Anchor $Text $anchor $pointerLock)
}

function Patch-IndexHtml {
  param([string]$Text)
  $sourcePath = Join-Path $repoRoot 'src\clone-wars.js'
  $modSource = ([IO.File]::ReadAllText($sourcePath) -replace ([string][char]13 + [char]10), ([string][char]10))
  $startupSource = [IO.File]::ReadAllText((Join-Path $repoRoot 'src\startup-music.js')).Replace("`r`n", "`n")
  $sha = [Security.Cryptography.SHA256]::Create()
  try {
    $startupHash = [Convert]::ToBase64String($sha.ComputeHash([Text.Encoding]::UTF8.GetBytes($startupSource)))
  } finally { $sha.Dispose() }
  $anchor = "; object-src 'none';"
  $Text = Replace-Anchor $Text $anchor (" 'sha256-$startupHash'" + $anchor)

  $anchor = 'for(const mIt in Gt){const fIt=Gt[mIt];'
  $Text = Replace-Anchor $Text $anchor ($modSource + [char]10 + 'cloneWars.registerArmies(Gt,Wt,Ft);' + $anchor)

  $anchor = 'const Wte=["line","column","wedge","loose","horns","schiltron"],vte=Object.keys(Gt).filter(X)'
  $combat = 'const cloneWarsFlush=cloneWars.installCombat(XL,()=>m$,$w,Jw,(p,c,r)=>{const ink=Uz({bolt:c});Nu(p.x,p.y,p.z,ink.c,2.8,.18,r);for(let i=0;i<6;i++)cS(p.x,p.y,p.z,Math.cos(i*2.4)*2,1+i*.7,Math.sin(i*2.4)*2,.075,i%2?ink.c:ink.l,.22,2)});'
  $Text = Replace-Anchor $Text $anchor ('cloneWars.registerVisuals(Sh,Oh,Ph,rd,ih,lh,Fo,wh,yc,Bc-1);' + $combat + $anchor)
  $anchor = 'draw(){const e=this.j,t=this.pal,A=this.dir,n=this.sev,a=this.G;id=this.flash>0,C2=t,this.cwO=null;const o=Ed,s=Ki(this),r=Go(yo),i=Go(Po),E=Go(wo);'
  $Text = Replace-Anchor $Text $anchor ($anchor + 'if(cloneWars.drawMarcher(i,this,o,xo,Fo,m$.t)||cloneWars.drawDroideka(i,this,o,xo,Fo,m$.t)){Wo(i);return;}')
  $anchor = 't.band&&xo(i,c(.95,-2.5),h(.95),c(.1,2.5),h(.1),2,o(t.band),!1),Wo(r),Wo(i),Wo(E)'
  $Text = Replace-Anchor $Text $anchor ($anchor.Replace(',Wo(r)', ',cloneWars.drawGuardTrail(i,this,A,o,xo,m$.t),cloneWars.drawDamage(i,this,A,o,Fo,m$.t),Wo(r)'))
  $anchor = 'case"skiff":case"slance":{const A=o(e.D&&e.D.palette&&e.D.palette.plasma'
  $Text = Replace-Anchor $Text $anchor 'case"skiff":case"slance":{if(cloneWars.isFighter(e)){D=cloneWars.paintFighter(d,S,o,a,e,m$.t),L=e.cwMuz2||L;break;}if(t.key==="cw_aat"||t.pkey==="cw_aat"){D=cloneWars.paintAat(d,T,S,O,M,o,a,n);n||cloneWars.tankEffects(S,o,a,e,m$.t);break;}const A=o(e.D&&e.D.palette&&e.D.palette.plasma'
  $anchor = 'const Zz=.6,Qz=e=>e.T&&"mech"===e.T.vehicle?Jz[e.T.rig]||Jz.std:null;'
  $Text = Replace-Anchor $Text $anchor ('cloneWars.registerVehicleRig(Jz);' + $anchor)
  $anchor = 'Wo(S),Wo(O),Wo(u),e._muz=K||j||'
  $Text = Replace-Anchor $Text $anchor ('"cw_atrt"===t.rig&&!a&&cloneWars.paintWalkerCockpit(u,I,s,y),'+$anchor)
  $anchor = 'case"act":this.updAct(e),this.act.A.missile&&cPe(this)&&Lwe(this)?t=kwe(this)'
  $Text = Replace-Anchor $Text $anchor 'case"act":this.updAct(e),(t=cloneWars.fireMovement(this,m$.t))?t:this.act.A.missile&&cPe(this)&&Lwe(this)?t=kwe(this)'
  $anchor = 'if(eh=this.clubKit,1!==Zwe(this)||'
  $Text = Replace-Anchor $Text $anchor 'if(eh=this.clubKit,cloneWars.hasSaber(this)||1!==Zwe(this)||'
  $anchor = 'finally{La(),SUe.on&&('
  $Text = Replace-Anchor $Text $anchor 'finally{cloneWarsFlush();cloneWarsForce();La(),SUe.on&&('
  $anchor = 'c=A[2];for(let A=0;A<(t.pellets||1);A++){let n=e.dx,a=e.dz,o=i;'
  $Text = Replace-Anchor $Text $anchor 'c=A[2],cw=cloneWars.beginSalvo(this);for(let A=0;A<(cw?cw.length:t.pellets||1);A++){let n=e.dx,a=e.dz,o=i;'
  $anchor = '$w(this,"ball",E,l,c,n*r,o,a*r,t.dmg);const s=Jw[Jw.length-1];s&&s.sh===this&&(this.muzzleWorld(),s.ox=FL[0]-E,s.oy=FL[1]-l,s.oz=FL[2]-c,'
  $Text = Replace-Anchor $Text $anchor '$w(this,"ball",cw?cw[A][0]:E,cw?cw[A][1]:l,cw?cw[A][2]:c,n*r,o,a*r,cw&&cw.length===2?t.dmg.map(d=>d*.72):t.dmg);const s=Jw[Jw.length-1];s&&s.sh===this&&(this.muzzleWorld(),s.ox=cw?0:FL[0]-E,s.oy=cw?0:FL[1]-l,s.oz=cw?0:FL[2]-c,'
  $anchor = 'Math.min(a.plasma?4.5:5.5,(a.t-(a.rt||0))*s),1,!!a.plasma&&2)'
  $Text = Replace-Anchor $Text $anchor 'Math.min(a.plasma?(cloneWars.heavyBolt(a)?6.4:4.5):5.5,(a.t-(a.rt||0))*s),cloneWars.heavyBolt(a)?1.35:1,!!a.plasma&&(cloneWars.heavyBolt(a)?3:2))'
  $anchor = 'case"sword":th(e,-3,0,1,0,2,s("#4a3020"))'
  $Text = Replace-Anchor $Text $anchor ('case"cw_jedi_blade":case"cw_sith_blade":cloneWars.drawBlade(e,t,s,th);break;' + $anchor)
  $anchor = '"modern","horror","fantasy","scifi","misc"],Yte=300'
  $Text = Replace-Anchor $Text $anchor '"modern","horror","fantasy","scifi","star wars","force heroes","vehicles","space fleet","misc"],Yte=300'
  $anchor = 'cAe=e=>e.custom?"custom":lAe[e.key]||e.era||"medieval";'
  $Text = Replace-Anchor $Text $anchor 'cAe=e=>cloneWars.armoryTab(e.key)||(e.custom?"custom":lAe[e.key]||e.era||"medieval");'
  $anchor = 'const dne=e=>Pn(e,Gt[e],O3e(e)),Tne=["custom","workshop",...Un.map(e=>e.k),"other"]'
  $Text = Replace-Anchor $Text $anchor 'const dne=e=>cloneWars.armoryTab(e)||Pn(e,Gt[e],O3e(e)),Tne=["custom","workshop","star wars","force heroes","vehicles","space fleet",...Un.map(e=>e.k),"other"]'
  # Space battlefield
  $anchor = '"volcanic","alien","tech"],nO={k:"temperate"}'
  $Text = Replace-Anchor $Text $anchor '"volcanic","alien","tech","space"],nO={k:"temperate"}'
  $anchor = 'tech:N("TECH")},cae='
  $Text = Replace-Anchor $Text $anchor 'tech:N("TECH"),space:N("SPACE")},cae='
  $anchor = 'tech:"TECH"},ode='
  $Text = Replace-Anchor $Text $anchor 'tech:"TECH",space:"SPACE"},ode='
  $anchor = 'tech:N("TECH")},xLe='
  $Text = Replace-Anchor $Text $anchor 'tech:N("TECH"),space:N("SPACE")},xLe='
  $anchor = 'tech:N("TECH")}[t]'
  $Text = Replace-Anchor $Text $anchor 'tech:N("TECH"),space:N("SPACE")}[t]'
  $anchor = 'hedge:[.8,.84,.9],tree:8}}'
  $Text = Replace-Anchor $Text $anchor 'hedge:[.8,.84,.9],tree:8},space:{haze:["#070914",.92],rocks:0,rock:"#3a3d52"}}'
  $anchor = 'Jd={volcanic:['
  $Text = Replace-Anchor $Text $anchor 'Jd={space:["#1a1e36","#222745","#151930","#2b3154","#1e2240","#252b4a"],volcanic:['
  $anchor = 'const r=nO.k;if("temperate"===r||"arctic"===r)return e;'
  $Text = Replace-Anchor $Text $anchor 'const r=nO.k;if("space"===r){const h=Math.abs(43758.5453*Math.sin(12.9898*Math.floor(2.5*t)+78.233*Math.floor(2.5*A)))%1,q=bd(.035*t+5,.035*A+9),w=bd(.02*t+31,.02*A+17);if(h>.994)return h>.998?[236,242,255]:[150,170,220];return[8+46*Oa(.55,.8,w)|0,10+12*Oa(.5,.75,q)|0,24+52*Oa(.45,.8,q)|0]}if("temperate"===r||"arctic"===r)return e;'
  $anchor = 'function HO(e){const t=nO.k,'
  $Text = Replace-Anchor $Text $anchor 'function HO(e){if("space"===nO.k)return[];const t=nO.k,'
  # Real debris: register part pictures in the prop atlas and throw them with the game physics
  $anchor = 'if(A.rest)continue;A.t+=e,A.vy-=zn*e,'
  $Text = Replace-Anchor $Text $anchor 'if(A.rest)continue;if(A.S&&A.S.cwPart&&"space"===nO.k){cloneWars.drift(A,e,Pd(A.x,A.z));continue}A.t+=e,A.vy-=zn*e,'
  # Keep redrawing while a mod animation is running
  $anchor = 't.dirty=!1,t.rdOwe=!1,t.rdF=rke,!t.alive&&t.settled&&(t.frozen=!0)'
  $Text = Replace-Anchor $Text $anchor 't.dirty=!!t.cwAnim,t.rdOwe=!1,t.rdF=rke,!t.alive&&t.settled&&!t.cwAnim&&(t.frozen=!0)'
  # The game swaps ground vehicles for its own 3D models; mod vehicles must keep their pictures
  # The game draws (and plays) every hovering unit as a flying saucer: the mod's ships are not saucers, but still fly
  $anchor = 'yue=e=>!(!e.T||!e.T.hover),'
  $Text = Replace-Anchor $Text $anchor 'yue=e=>!(!e.T||!e.T.hover||/^cw_/.test(e.T.pkey||e.T.key||"")),'
  $anchor = 'return(yue(this)||Pue(this))&&this.alive'
  $Text = Replace-Anchor $Text $anchor 'return(yue(this)||Pue(this)||this.T&&this.T.hover)&&this.alive'
  # Walkers and the hover tank drive themselves: stand off instead of walking into the enemy
  $anchor = 'function $Y(e,t){if(e.mflash='
  $Text = Replace-Anchor $Text $anchor 'function $Y(e,t){if(/^cw_/.test(e.T.pkey||e.T.key||"")&&!e.T.hover&&"mech"!==e.T.vehicle)return cloneWars.driveArmor(e,t,nK,yL,m$.phase);if(e.mflash='
  # Outer space is drawn as depth: stars and a planet behind the fleet instead of ground
  $anchor = 'const GT=new e.Scene;GT.matrixAutoUpdate=!1;'
  $Text = Replace-Anchor $Text $anchor 'const GT=new e.Scene;GT.matrixAutoUpdate=!1;window.__cwThree=e;'
  $anchor = 'yT.lost||xS.render();'
  $Text = Replace-Anchor $Text $anchor 'cloneWars.spaceSky(window.__cwThree,GT,FT,!!window.__cwSpace,performance.now()/1e3,window.__cwSpaceKey);yT.lost||xS.render();'
  # Space battles are always fought on the widest map
  $anchor = 'if(JA&&JA.edit)return JA.edit.z;'
  $Text = Replace-Anchor $Text $anchor 'if(JA&&JA.edit)return JA.edit.z;if(JA&&"space"===JA.biome)return"l";'
  $anchor = 'const UZ=e=>!!e.T&&!!e.T.vehicle&&"mech"!==e.T.vehicle&&!e.T.hover;'
  $Text = Replace-Anchor $Text $anchor 'const UZ=e=>!!e.T&&!!e.T.vehicle&&"mech"!==e.T.vehicle&&!e.T.hover&&!/^cw_/.test(e.T.pkey||e.T.key||"");'
  # A separate, empty space map
  $anchor = 'let JA=zA.field;'
  $Text = Replace-Anchor $Text $anchor 'let JA=zA.field;Object.assign(zA,{cw_geonosis:{key:"cw_geonosis",name:"GEONOSIS WASTES",era:"modern",biome:"desert",trees:.15,cover:1,craters:.8,pond:0,road:0,ruin:0,rocks:34,tufts:.15,fog:"#c48a5e",ffa:[3,4],blurb:"GEONOSIS: RED ROCK, BOULDERS AND SHELL HOLES UNDER A DUSTY SKY."},cw_felucia:{key:"cw_felucia",name:"FELUCIA JUNGLE",era:"modern",biome:"alien",trees:1,cover:.6,craters:.15,pond:1,road:0,ruin:0,rocks:6,tufts:1.8,fog:"#7a86b0",ffa:[3,4],blurb:"FELUCIA: GIANT FUNGI AND CRYSTALS, THICK UNDERGROWTH AND A STILL POOL."},cw_space_deathstar:{key:"cw_space_deathstar",name:"DEATH STAR ORBIT",era:"modern",biome:"space",trees:0,cover:0,craters:0,pond:0,road:0,ruin:0,rocks:0,tufts:0,minSz:"h",fog:"#070914",blurb:"OUTER SPACE: OPEN VOID FOR THE FLEETS. NO TRENCHES, NO HILLS, NO COVER.",fit:e=>e.every(e=>e&&/^cw_(rebels|empire)$/.test(e.src||e.key))},cw_space_ice:{key:"cw_space_ice",name:"ICE WORLD ORBIT",era:"modern",biome:"space",trees:0,cover:0,craters:0,pond:0,road:0,ruin:0,rocks:0,tufts:0,minSz:"h",fog:"#070914",blurb:"OUTER SPACE: OPEN VOID FOR THE FLEETS. NO TRENCHES, NO HILLS, NO COVER.",fit:e=>e.every(e=>e&&/^cw_(rebels|empire)$/.test(e.src||e.key))},cw_space_desert:{key:"cw_space_desert",name:"DESERT WORLD ORBIT",era:"modern",biome:"space",trees:0,cover:0,craters:0,pond:0,road:0,ruin:0,rocks:0,tufts:0,minSz:"h",fog:"#070914",blurb:"OUTER SPACE: OPEN VOID FOR THE FLEETS. NO TRENCHES, NO HILLS, NO COVER.",fit:e=>e.every(e=>e&&/^cw_(rebels|empire)$/.test(e.src||e.key))},cw_space:{key:"cw_space",name:"OUTER SPACE",era:"modern",biome:"space",trees:0,cover:0,craters:0,pond:0,road:0,ruin:0,rocks:0,tufts:0,minSz:"h",fog:"#070914",blurb:"OUTER SPACE: OPEN VOID FOR THE FLEETS. NO TRENCHES, NO HILLS, NO COVER.",fit:e=>e.every(e=>e&&/^cw_(rebels|empire)$/.test(e.src||e.key))}});'
  # Remember that the battle is in space
  $anchor = 'nO.k=sO();'
  $Text = Replace-Anchor $Text $anchor 'nO.k=sO();window.__cwSpace="space"===nO.k,window.__cwSpaceKey=jA&&jA.key;'
  # The camera frames the whole fleet unless the player moves it
  $anchor = '"victory"!==m$.phase&&"fade"!==m$.phase||(n=44)}const a="duel"===iH.dm&&!iH.manual,'
  $Text = Replace-Anchor $Text $anchor '"victory"!==m$.phase&&"fade"!==m$.phase||(n=44)}if(window.__cwSpace&&!iH.manual&&("fight"===m$.phase||"deploy"===m$.phase)){const cwv=cloneWars.fleetView(yL);cwv&&(t=cwv[0],A=cwv[1],n=cwv[2])}const a="duel"===iH.dm&&!iH.manual,'
  # Walkers and tanks fire over walls instead of standing silent behind them
  $anchor = 'if(!cPe(e)&&!zY(e,t,A,a,c,h))return Ga.objHold='
  $Text = Replace-Anchor $Text $anchor 'if(!cPe(e)&&!/^cw_/.test(e.T.pkey||e.T.key||"")&&!zY(e,t,A,a,c,h))return Ga.objHold='
  # A big walker needs more rectangles than a man
  $anchor = 'const Co=4096;function Uo()'
  $Text = Replace-Anchor $Text $anchor 'const Co=8192;function Uo()'

  # No close-up of a dying ship: the camera stays on the fleets
  $anchor = 'function HH(e,t,A,n,a){if(iH.manual)return;'
  $Text = Replace-Anchor $Text $anchor 'function HH(e,t,A,n,a){if(iH.manual||window.__cwSpace)return;'
  # The main menu always opens on one of the game's own tracks
  $anchor = 'o=I,s=Tte[a],r=n?n[1]%s.length:D.peek(a,s.length);'
  $Text = Replace-Anchor $Text $anchor 'o=I,s=Tte[a],r=N&&s.some(x=>x.includes("smm_hype-seed990101"))?s.findIndex(x=>x.includes("smm_hype-seed990101")):n?n[1]%s.length:D.peek(a,s.length);'
  # Reuse the startup audio context, then hand the playing track to the native mixer and playlist.
  $anchor = 'e&&(J=new e,"running"===J.state&&J.suspend())'
  $Text = Replace-Anchor $Text $anchor 'J=window.__cwStartupMusic?.context??null,J||e&&(J=new e,"running"===J.state&&J.suspend())'
  $anchor = 'n=t.currentTime+.5},feed(e){s=e}'
  $startupHandoff = 'const startup=window.__cwStartupMusic,trackIndex=startup?Tte.hype.indexOf(startup.file):-1;if(trackIndex>=0&&startup.context===t){delete window.__cwStartupMusic;startup.handoff(A);O=!0;startup.track.then(track=>{O=!1;if(track&&track.end>t.currentTime){S=track;H="hype";u.push(["hype",trackIndex]);mte(Rte.hype[trackIndex])}else B(t.currentTime)})}'
  $Text = Replace-Anchor $Text $anchor ('n=t.currentTime+.5;' + $startupHandoff + '},feed(e){s=e}')
  # Leaving the menu gives the player their setup back
  $anchor = 'title(e){e!==N&&(N=e,e&&C())}'
  $Text = Replace-Anchor $Text $anchor 'title(e){e!==N&&(N=e,e&&(H=null,C()))}'
  $anchor = 'function Mee(){Bee.g&&Vee(),'
  $Text = Replace-Anchor $Text $anchor 'function Mee(){Bee.g&&Vee(),cloneWars.titleEnd(K$),'

  # Update the cockpit before culling and drawing, using the latest simulation step.
  $anchor = 'function eCe(){rke++,'
  $Text = Replace-Anchor $Text $anchor 'function eCe(){if(cloneWars.pilotCamera(FT,performance.now()/1e3)){iR.uCam.value.copy(FT.position);FT.getWorldDirection(iR.uFoc.value).multiplyScalar(35).add(FT.position);sH.setFromMatrixColumn(FT.matrixWorld,0);rH.setFromMatrixColumn(FT.matrixWorld,1)}rke++,'
  $cockpitStyle = [IO.File]::ReadAllText((Join-Path $repoRoot 'src\cockpit.css'))
  foreach ($kind in @('xwing', 'tie')) {
    $texturePath = Join-Path (Join-Path $repoRoot 'cockpit') "$kind.webp"
    $textureUrl = 'data:image/webp;base64,' + [Convert]::ToBase64String([IO.File]::ReadAllBytes($texturePath))
    $cockpitStyle = $cockpitStyle.Replace(('CW_' + $kind.ToUpperInvariant() + '_CABIN'), $textureUrl)
  }
  $anchor = '</head>'
  $Text = Replace-Anchor $Text $anchor ('<style>' + $cockpitStyle + '</style>' + $anchor)

  # The title picture: on screen from the first frame, while the battle behind it is built
  $picture = Join-Path $repoRoot 'intro\splash.jpg'
  if (Test-Path -LiteralPath $picture) {
    $style = '<style>#cwIntro{position:fixed;inset:0;z-index:2147483000;background:#000;pointer-events:none;overflow:hidden;animation:cwFallback 1.6s ease-in-out 40s forwards}#cwIntro img{position:absolute;inset:0;width:100%;height:100%;opacity:0}#cwIntro .cwMain{object-fit:contain;animation:cwIn .75s ease-out forwards,cwOut .3s linear 1.65s forwards}#cwIntro .cwSlide{object-fit:cover;filter:brightness(.42) saturate(.8);animation:cwSlide 8.4s linear infinite}#cwIntro::after{content:"";position:absolute;inset:0;background:#000;opacity:0}#cwIntro.leave{animation:cwReveal 2.8s ease-in-out .9s forwards}#cwIntro.leave::after{animation:cwShade .9s ease-in-out forwards}@keyframes cwOut{to{opacity:0}}@keyframes cwShade{to{opacity:1}}#cwIntro.leave .cwSlide{animation-play-state:paused}@keyframes cwIn{from{opacity:0;transform:scale(1.04)}to{opacity:1;transform:scale(1)}}@keyframes cwSlide{0%{opacity:0;transform:scale(1)}4.7%{opacity:1}16.7%{opacity:1}21.4%{opacity:0;transform:scale(1.06)}100%{opacity:0}}@keyframes cwFallback{to{opacity:0;visibility:hidden}}@keyframes cwReveal{to{opacity:0;visibility:hidden}}</style>'
    $asData = { param($file) 'data:image/jpeg;base64,' + [Convert]::ToBase64String([IO.File]::ReadAllBytes($file)) }
    $shots = '<img class="cwMain" alt="" src="' + (& $asData $picture) + '">'
    # After the title picture, dimmed pictures take turns while the battle gets going
    $delays = @('1.4s', '2.8s', '4.2s', '5.6s', '7s', '8.4s')
    for ($i = 0; $i -lt $delays.Count; $i++) {
      $slide = Join-Path $repoRoot ('intro\slide' + ($i + 1) + '.jpg')
      if (Test-Path -LiteralPath $slide) { $shots += '<img class="cwSlide" alt="" style="animation-delay:' + $delays[$i] + '" src="' + (& $asData $slide) + '">' }
    }
    $intro = $style + '<div id="cwIntro">' + $shots + '</div><script>' + $startupSource + '</script>'
    $anchor = '<body class="booting">'
    $Text = Replace-Anchor $Text $anchor ($anchor + $intro)
  }

  # Fleets fight only in space, and space is only for fleets
  $anchor = 'function*P_(e){m$.vHeld=0,'
  $Text = Replace-Anchor $Text $anchor 'function*P_(e){cloneWars.fleetRule(K$,Gt,"undefined"!=typeof cee&&cee.open);m$.vHeld=0,'
  # Ships cast no shadow on a floor that is not there
  $anchor = 'if(t.fly||t.T.hover||t.T.glide)return A[n]=s,'
  $Text = Replace-Anchor $Text $anchor 'if(window.__cwSpace)return A[n]=s,A[n+1]=A[n+2]=0,void(A[n+3]=0);if(t.fly||t.T.hover||t.T.glide)return A[n]=s,'
  # Space is flat: no hills and no mountains on the horizon
  $anchor = 'function Bd(e,t){const A=t-kd.cz;let n=1.6+'
  $Text = Replace-Anchor $Text $anchor 'function Bd(e,t){if(window.__cwSpace)return 1.3;const A=t-kd.cz;let n=1.6+'
  # Nobody digs trenches in space
  $anchor = 'if(!K$.dig)return Lkt.call(this,e);'
  $Text = Replace-Anchor $Text $anchor 'if(!K$.dig||"space"===nO.k)return Lkt.call(this,e);'
  # Mod vehicles hold their distance instead of driving up to a blocked target
  $anchor = 'if(!n.ram){const o=function(e,t,A,n,a,o){'
  $Text = Replace-Anchor $Text $anchor 'if(!n.ram&&!/^cw_/.test(n.pkey||n.key||"")){const o=function(e,t,A,n,a,o){'
  # Mod vehicles turn to face their target much faster
  $anchor = 'const n=dOe[e.T.mbt?"mbt":e.T.vehicle]||dOe.tank;'
  $Text = Replace-Anchor $Text $anchor 'const n=/^cw_/.test(e.T.pkey||e.T.key||"")?{t:1.2,acc:1.4,tr:2.4}:dOe[e.T.mbt?"mbt":e.T.vehicle]||dOe.tank;'
  # A blast cannot knock the head off a B2
  $anchor = 't.sev.hd||t.T.vehicle||t.T.beast||t.T.big||t.fly&&"bats"===t.kind||(t.severHead(c,h),t.hp=0)'
  $Text = Replace-Anchor $Text $anchor 't.sev.hd||t.T.vehicle||t.T.beast||t.T.big||"cw_super_droid"===(t.T.pkey||t.T.key)||t.fly&&"bats"===t.kind||(t.severHead(c,h),t.hp=0)'
  $anchor = 'window.__dbg.knobs={grade:FS,lod:dke,grass:e=>kke=e,fit:W5};'
  $tactics = 'void 0;const cloneWarsForce=cloneWars.installTactics(XL,()=>m$,Qb,KL,h$,S=>S===(iPe[gWe.on?gWe.me:0]&&iPe[gWe.on?gWe.me:0].u)||!!dB(S)||!!S.fireFlee||S.morS==="broken",()=>yL,()=>(iPe[gWe.on?gWe.me:0]&&iPe[gWe.on?gWe.me:0].u),(S,v,c,k)=>{const ink=Uz({bolt:c});Nu(v.x,v.y+1,v.z,ink.c,2.4,.25,5);if(k==="lightning"){for(let i=1;i<=6;i++){const f=i/7;cS(S.x+(v.x-S.x)*f,S.y+1.25+(v.y-S.y)*f,S.z+(v.z-S.z)*f,Math.cos(i*2.4)*.7,.3,Math.sin(i*2.4)*.7,.14,i%2?ink.c:ink.l,.24,2)}pte.at("ehit",v.x,v.y+1,v.z,.45,.6)}},Pd,cq);const cloneWarsSolve=XL.prototype.solve;XL.prototype.solve=function(){const r=cloneWarsSolve.call(this);cloneWars.poseDroidAndGuard(this,m$.t);return r;};cloneWars.installDebris(XL,(k,r,f)=>{if(!ed[k]){od(k,r,.3,()=>{const l=Go(Bo);f((x,y,c)=>Fo(l,x,y,1,1,c,!1));Wo(l)});ed[k].cwPart=1}},(k,sc,p,vx,vy,vz,spin)=>Vw(k,sc,p,vx,vy,vz,spin,null,null),()=>"space"===nO.k);cloneWars.installFlight(XL,()=>m$,()=>yL,()=>({x:fd,z:gd,cz:kd.cz}),()=>(iPe[gWe.on?gWe.me:0]&&iPe[gWe.on?gWe.me:0].u),(S,x,y,z,vx,vy,vz,w)=>{$w(S,"ball",x,y,z,vx,vy,vz,w.dmg);const s=Jw[Jw.length-1];s&&s.sh===S&&(s.tr=!0,s.plasma=!0,s.ox=s.oy=s.oz=0);pte.at(w.sound,x,y,z,.6,.5)},Wt);'
  return (Replace-Anchor $Text $anchor ($tactics + $anchor))
}
Write-Host "Patching app.asar from app.asar.bak..."
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
Write-Host "Clone Wars mod v1.1.6: support for game update 1.11.7" -ForegroundColor Cyan
$tmpAsar = "$asarPath.tmp"

$fsIn = [System.IO.File]::OpenRead($bakPath)
try {
  $br = New-Object System.IO.BinaryReader($fsIn)
  $p1Size = $br.ReadUInt32()
  $hdrSize = $br.ReadUInt32()
  $p2Size = $br.ReadUInt32()
  $jsonLen = $br.ReadUInt32()
  $hdrBytes = $br.ReadBytes([int]$jsonLen)
  $dataOffset = [int64](8 + $hdrSize)
  $hdrJson = $utf8NoBom.GetString($hdrBytes)

  Add-Type -AssemblyName System.Web.Extensions
  $jsSer = New-Object System.Web.Script.Serialization.JavaScriptSerializer
  $jsSer.MaxJsonLength = 67108864
  $header = $jsSer.DeserializeObject($hdrJson)

  $chunks = New-Object System.Collections.Generic.List[byte[]]
  $script:curOffset = [int64]0

  function Rebuild-Node {
    param($Node, [string]$RelPath)
    $outFiles = New-Object 'System.Collections.Generic.Dictionary[string,object]'
    foreach ($key in $Node["files"].Keys) {
      $entry = $Node["files"][$key]
      $childRel = if ($RelPath) { "$RelPath/$key" } else { $key }
      if ($entry.ContainsKey("files")) {
        $outFiles[$key] = Rebuild-Node -Node $entry -RelPath $childRel
      } elseif ($entry.ContainsKey("unpacked") -and $entry["unpacked"]) {
        $outFiles[$key] = $entry
      } else {
        $origOff = [int64]$entry["offset"]
        $origSize = [int]$entry["size"]
        $fsIn.Position = $dataOffset + $origOff
        $raw = $br.ReadBytes($origSize)

        if ($childRel -eq "app/index.html") {
          $patched = Patch-IndexHtml -Text ($utf8NoBom.GetString($raw) -replace "`r`n", "`n")
          $raw = $utf8NoBom.GetBytes($patched)
          $integ = Get-AsarIntegrity -Bytes $raw
        } elseif ($childRel -eq "main.js") {
          $raw = $utf8NoBom.GetBytes((Patch-DesktopMain -Text $utf8NoBom.GetString($raw)))
          $integ = Get-AsarIntegrity -Bytes $raw
        } else {
          $integ = $entry["integrity"]
        }

        $chunks.Add($raw)
        $newEntry = New-Object 'System.Collections.Generic.Dictionary[string,object]'
        $newEntry["size"] = $raw.Length
        $newEntry["offset"] = [string]$script:curOffset
        $newEntry["integrity"] = $integ
        $outFiles[$key] = $newEntry
        $script:curOffset += $raw.Length
      }
    }
    $res = New-Object 'System.Collections.Generic.Dictionary[string,object]'
    $res["files"] = $outFiles
    return ,$res
  }

  if (-not $header["files"]["app"]["files"].ContainsKey("index.html")) { throw "Game archive does not contain app/index.html." }
  $newHeader = Rebuild-Node -Node $header -RelPath ""
  $newJsonStr = ConvertTo-Json -InputObject $newHeader -Depth 100 -Compress
  $newJsonBytes = $utf8NoBom.GetBytes($newJsonStr)
  $jLen = $newJsonBytes.Length
  $paddedLen = ($jLen + 3) -band (-bnot 3)
  $padCount = $paddedLen - $jLen

  $fsOut = [System.IO.File]::Create($tmpAsar)
  try {
    $bw = New-Object System.IO.BinaryWriter($fsOut)
    $bw.Write([uint32]4)
    $bw.Write([uint32](4 + 4 + $paddedLen))
    $bw.Write([uint32](4 + $paddedLen))
    $bw.Write([uint32]$jLen)
    $bw.Write($newJsonBytes)
    if ($padCount -gt 0) {
      $bw.Write((New-Object byte[] $padCount))
    }
    foreach ($c in $chunks) {
      $bw.Write($c)
    }
    $bw.Flush()
  } finally {
    $fsOut.Dispose()
  }
} finally {
  $fsIn.Dispose()
}

[IO.File]::Replace($tmpAsar, $asarPath, "$asarPath.rollback")
Remove-Item -LiteralPath "$asarPath.rollback" -ErrorAction SilentlyContinue
Write-Host "[OK] Clone Wars mod installed. Open Custom Battle and pick the STAR WARS category." -ForegroundColor Green
