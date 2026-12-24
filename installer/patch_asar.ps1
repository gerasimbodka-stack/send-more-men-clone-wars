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
  if (-not $current.Contains('cloneWars.registerArmies(Gt,')) {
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
$isCurrentPatched = [System.Text.Encoding]::UTF8.GetString([System.IO.File]::ReadAllBytes($asarPath)).Contains('cloneWars.registerArmies(Gt,')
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
  if ($Text.Contains('gamePermissionHandler')) { return $Text }  # game 1.11.11+ grants pointer lock to its own page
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

  if ($Text.Contains('window.__dbg.knobs={grade:$I,lod:vXe,grass:e=>a$e=e,fit:rle};')) {
    $anchor = 'for(const i1t in an){const E1t=EA[i1t];'
    $Text = Replace-Anchor $Text $anchor ($modSource + [char]10 + 'cloneWars.registerArmies(EA,cA,dA);' + $anchor)

    $anchor = 'const JRe=["line","column","wedge","loose","horns","schiltron"],ZRe=Object.keys(EA).filter(X)'
    $combat = 'const cloneWarsFlush=cloneWars.installCombat(ay,()=>j7,VK,NK,(p,c,r)=>{const ink=B2({bolt:c});ym(p.x,p.y,p.z,ink.c,2.8,.18,r);for(let i=0;i<6;i++)fI(p.x,p.y,p.z,Math.cos(i*2.4)*2,1+i*.7,Math.sin(i*2.4)*2,.075,i%2?ink.c:ink.l,.22,2)});'
    $Text = Replace-Anchor $Text $anchor ('cloneWars.registerVisuals(_u,AR,Yu,Ku,ju,Su,Xs,zR,hu,du-1);' + $combat + $anchor)
    $anchor = 'draw(){const e=this.j,t=this.pal,A=this.dir,n=this.sev,a=this.G;JR=this.flash>0,ooe=this.mel?.pw||this.rng?.pw||this.T.cwOff||this.T.cwSh?Jl(this):t,this.cwO=null;const o=QR,s=Zl(this),r=Qs(zs),i=Qs(Js),E=Qs(Zs);'
    $Text = Replace-Anchor $Text $anchor ($anchor + 'if(cloneWars.drawMarcher(E,this,o,qs,Xs,j7.t)||cloneWars.drawDroideka(E,this,o,qs,Xs,j7.t)){$s(E);return;}')
    $anchor = 't.band&&qs(E,so(e.sB[0],e.eB[0],.3),so(e.sB[1],e.eB[1],.3),so(e.sB[0],e.eB[0],.65),so(e.sB[1],e.eB[1],.65),nR[a.body]||3,o(t.band),!1),'
    $Text = Replace-Anchor $Text $anchor ($anchor + 'cloneWars.drawGuardTrail(E,this,A,o,qs,j7.t),cloneWars.drawDamage(E,this,A,o,Xs,j7.t),')
    $anchor = 'case"skiff":case"slance":{const A=o(e.D&&e.D.palette&&e.D.palette.plasma'
    $Text = Replace-Anchor $Text $anchor 'case"skiff":case"slance":{if(cloneWars.isFighter(e)){D=cloneWars.paintFighter(d,S,o,a,e,j7.t),L=e.cwMuz2||L;break;}if(t.key==="cw_aat"||t.pkey==="cw_aat"){D=cloneWars.paintAat(d,T,S,O,M,o,a,n);n||cloneWars.tankEffects(S,o,a,e,j7.t);break;}const A=o(e.D&&e.D.palette&&e.D.palette.plasma'
    $anchor = 'const Q2=.6,q2=e=>e.T&&"mech"===e.T.vehicle?Z2[e.T.rig]||Z2.std:null;'
    $Text = Replace-Anchor $Text $anchor ('cloneWars.registerVehicleRig(Z2);' + $anchor)
    $anchor = '$s(d),$s(h),$s(T),e._muz=D,e._muz2=L'
    $Text = Replace-Anchor $Text $anchor ('"cw_atrt"===t.rig&&!a&&cloneWars.paintWalkerCockpit(T,I,s,y),' + $anchor)
    $anchor = 'case"act":this.updAct(e),this.act.A.missile&&u9e(this)&&det(this)?t=Tet(this)'
    $Text = Replace-Anchor $Text $anchor 'case"act":this.updAct(e),(t=cloneWars.fireMovement(this,j7.t))?t:this.act.A.missile&&u9e(this)&&det(this)?t=Tet(this)'
    $anchor = 'Bu=this.clubKit;const i=Fet(this);'
    $Text = Replace-Anchor $Text $anchor 'Bu=this.clubKit;const i=cloneWars.hasSaber(this)?1:Fet(this);'
    $anchor = 'finally{Po(),n4e.on&&('
    $Text = Replace-Anchor $Text $anchor 'finally{cloneWarsFlush();cloneWarsForce();Po(),n4e.on&&('
    $anchor = 'n[2];for(let A=0;A<(t.pellets||1);A++){let n=e.dx,a=e.dz,o=E;'
    $Text = Replace-Anchor $Text $anchor 'n[2],cw=cloneWars.beginSalvo(this);for(let A=0;A<(cw?cw.length:t.pellets||1);A++){let n=e.dx,a=e.dz,o=E;'
    $anchor = 'VK(this,"ball",l,c,d,n*i,o,a*i,t.dmg,t,e.precision);const s=NK[NK.length-1];s&&s.sh===this&&(this.muzzleWorld(),s.ox=YB[0]-l,'
    $Text = Replace-Anchor $Text $anchor 'VK(this,"ball",cw?cw[A][0]:l,cw?cw[A][1]:c,cw?cw[A][2]:d,n*i,o,a*i,cw&&cw.length===2?t.dmg.map(d=>d*.72):t.dmg,t,e.precision);const s=NK[NK.length-1];s&&s.sh===this&&(this.muzzleWorld(),s.ox=cw?0:YB[0]-l,'
    $anchor = 'Math.min(a.plasma?4.5:5.5,l?l.length:(a.t-(a.rt||0))*s),1,!!a.plasma&&2,d);'
    $Text = Replace-Anchor $Text $anchor 'Math.min(a.plasma?(cloneWars.heavyBolt(a)?6.4:4.5):5.5,l?l.length:(a.t-(a.rt||0))*s),cloneWars.heavyBolt(a)?1.35:1,!!a.plasma&&(cloneWars.heavyBolt(a)?3:2),d);'
    $anchor = 'case"sword":yu(e,-3,0,1,0,2,s("#4a3020"))'
    $Text = Replace-Anchor $Text $anchor ('case"cw_jedi_blade":case"cw_sith_blade":cloneWars.drawBlade(e,t,s,yu);break;' + $anchor)
    $anchor = '"modern","horror","fantasy","scifi","misc"],qRe=300'
    $Text = Replace-Anchor $Text $anchor '"modern","horror","fantasy","scifi","star wars","force heroes","vehicles","space fleet","misc"],qRe=300'
    $anchor = 'pSe=e=>e.custom?"custom":OSe[e.key]||e.era||"medieval";'
    $Text = Replace-Anchor $Text $anchor 'pSe=e=>cloneWars.armoryTab(e.key)||(e.custom?"custom":OSe[e.key]||e.era||"medieval");'
    $anchor = 'const bOe=e=>Fa(e,EA[e],pMt(e)),COe=["custom","workshop",...Ga.map(e=>e.k),"other"]'
    $Text = Replace-Anchor $Text $anchor 'const bOe=e=>cloneWars.armoryTab(e)||Fa(e,EA[e],pMt(e)),COe=["custom","workshop","star wars","force heroes","vehicles","space fleet",...Ga.map(e=>e.k),"other"]'
    $anchor = '"volcanic","alien","tech"],RN={k:"temperate"}'
    $Text = Replace-Anchor $Text $anchor '"volcanic","alien","tech","space"],RN={k:"temperate"}'
    $anchor = 'tech:N("TECH")},Gpe='
    $Text = Replace-Anchor $Text $anchor 'tech:N("TECH"),space:N("SPACE")},Gpe='
    $anchor = 'tech:"TECH"},uUe='
    $Text = Replace-Anchor $Text $anchor 'tech:"TECH",space:"SPACE"},uUe='
    $anchor = 'tech:N("TECH")}[t]'
    $Text = Replace-Anchor $Text $anchor 'tech:N("TECH"),space:N("SPACE")}[t]'
    $anchor = 'hedge:[.8,.84,.9],tree:8}}'
    $Text = Replace-Anchor $Text $anchor 'hedge:[.8,.84,.9],tree:8},space:{haze:["#070914",.92],rocks:0,rock:"#3a3d52"}}'
    $anchor = 'tO={volcanic:['
    $Text = Replace-Anchor $Text $anchor 'tO={space:["#1a1e36","#222745","#151930","#2b3154","#1e2240","#252b4a"],volcanic:['
    $anchor = 'const r=RN.k;if("temperate"===r||"arctic"===r)return e;'
    $Text = Replace-Anchor $Text $anchor 'const r=RN.k;if("space"===r){const sm=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},h=Math.abs(43758.5453*Math.sin(12.9898*Math.floor(2.5*t)+78.233*Math.floor(2.5*A)))%1,q=PS(.035*t+5,.035*A+9),w=PS(.02*t+31,.02*A+17);if(h>.994)return h>.998?[236,242,255]:[150,170,220];return[8+46*sm(.55,.8,w)|0,10+12*sm(.5,.75,q)|0,24+52*sm(.45,.8,q)|0]}if("temperate"===r||"arctic"===r)return e;'
    $anchor = 'function xN(e){const t=RN.k,'
    $Text = Replace-Anchor $Text $anchor 'function xN(e){if("space"===RN.k)return[];const t=RN.k,'
    $anchor = 'if(A.rest)continue;A.t+=e,A.vy-=Xa*e,'
    $Text = Replace-Anchor $Text $anchor 'if(A.rest)continue;if(A.S&&A.S.cwPart&&"space"===RN.k){cloneWars.drift(A,e,YS(A.x,A.z));continue}A.t+=e,A.vy-=Xa*e,'
    $anchor = 't.dirty=!1,t.rdOwe=!1,t.rdF=BXe,!t.alive&&t.settled&&(t.frozen=!0,OS(t))'
    $Text = Replace-Anchor $Text $anchor 't.dirty=!!t.cwAnim,t.rdOwe=!1,t.rdF=BXe,!t.alive&&t.settled&&!t.cwAnim&&(t.frozen=!0,OS(t))'
    $anchor = 'vxe=e=>!(!e.T||!e.T.hover||f1e(e)),'
    $Text = Replace-Anchor $Text $anchor 'vxe=e=>!(!e.T||!e.T.hover||f1e(e)||/^cw_/.test(e.T.pkey||e.T.key||"")),'
    $anchor = 'return(vxe(this)||Fxe(this))&&this.alive'
    $Text = Replace-Anchor $Text $anchor 'return(vxe(this)||Fxe(this)||this.T&&this.T.hover)&&this.alive'
    $anchor = 'function v$(e,t){if(e.mflash='
    $Text = Replace-Anchor $Text $anchor 'function v$(e,t){if(/^cw_/.test(e.T.pkey||e.T.key||"")&&!e.T.hover&&"mech"!==e.T.vehicle)return cloneWars.driveArmor(e,t,YS,xB,j7.phase);if(e.mflash='
    $anchor = 'const jO=new e.Scene;jO.matrixAutoUpdate=!1;'
    $Text = Replace-Anchor $Text $anchor 'const jO=new e.Scene;jO.matrixAutoUpdate=!1;window.__cwThree=e;'
    $anchor = 'VO.lost||XI.render();'
    $Text = Replace-Anchor $Text $anchor 'cloneWars.spaceSky(window.__cwThree,jO,zO,!!window.__cwSpace,performance.now()/1e3,window.__cwSpaceKey);VO.lost||XI.render();'
    $anchor = 'if(Fn&&Fn.edit)return Fn.edit.z;'
    $Text = Replace-Anchor $Text $anchor 'if(Fn&&Fn.edit)return Fn.edit.z;if(Fn&&"space"===Fn.biome)return"l";'
    $anchor = 'const v3=e=>!!e.T&&!!e.T.vehicle&&"mech"!==e.T.vehicle&&!e.T.hover;'
    $Text = Replace-Anchor $Text $anchor 'const v3=e=>!!e.T&&!!e.T.vehicle&&"mech"!==e.T.vehicle&&!e.T.hover&&!/^cw_/.test(e.T.pkey||e.T.key||"");'
    $anchor = 'let Fn=vn.field;'
    $Text = Replace-Anchor $Text $anchor 'let Fn=vn.field;Object.assign(vn,{cw_geonosis:{key:"cw_geonosis",name:"GEONOSIS WASTES",era:"modern",biome:"desert",trees:.15,cover:1,craters:.8,pond:0,road:0,ruin:0,rocks:34,tufts:.15,fog:"#c48a5e",ffa:[3,4],blurb:"GEONOSIS: RED ROCK, BOULDERS AND SHELL HOLES UNDER A DUSTY SKY."},cw_felucia:{key:"cw_felucia",name:"FELUCIA JUNGLE",era:"modern",biome:"alien",trees:1,cover:.6,craters:.15,pond:1,road:0,ruin:0,rocks:6,tufts:1.8,fog:"#7a86b0",ffa:[3,4],blurb:"FELUCIA: GIANT FUNGI AND CRYSTALS, THICK UNDERGROWTH AND A STILL POOL."},cw_space_deathstar:{key:"cw_space_deathstar",name:"DEATH STAR ORBIT",era:"modern",biome:"space",trees:0,cover:0,craters:0,pond:0,road:0,ruin:0,rocks:0,tufts:0,minSz:"h",fog:"#070914",blurb:"OUTER SPACE: OPEN VOID FOR THE FLEETS. NO TRENCHES, NO HILLS, NO COVER.",fit:e=>e.every(e=>e&&/^cw_(rebels|empire)$/.test(e.src||e.key))},cw_space_ice:{key:"cw_space_ice",name:"ICE WORLD ORBIT",era:"modern",biome:"space",trees:0,cover:0,craters:0,pond:0,road:0,ruin:0,rocks:0,tufts:0,minSz:"h",fog:"#070914",blurb:"OUTER SPACE: OPEN VOID FOR THE FLEETS. NO TRENCHES, NO HILLS, NO COVER.",fit:e=>e.every(e=>e&&/^cw_(rebels|empire)$/.test(e.src||e.key))},cw_space_desert:{key:"cw_space_desert",name:"DESERT WORLD ORBIT",era:"modern",biome:"space",trees:0,cover:0,craters:0,pond:0,road:0,ruin:0,rocks:0,tufts:0,minSz:"h",fog:"#070914",blurb:"OUTER SPACE: OPEN VOID FOR THE FLEETS. NO TRENCHES, NO HILLS, NO COVER.",fit:e=>e.every(e=>e&&/^cw_(rebels|empire)$/.test(e.src||e.key))},cw_space:{key:"cw_space",name:"OUTER SPACE",era:"modern",biome:"space",trees:0,cover:0,craters:0,pond:0,road:0,ruin:0,rocks:0,tufts:0,minSz:"h",fog:"#070914",blurb:"OUTER SPACE: OPEN VOID FOR THE FLEETS. NO TRENCHES, NO HILLS, NO COVER.",fit:e=>e.every(e=>e&&/^cw_(rebels|empire)$/.test(e.src||e.key))}});'
    $anchor = 'RN.k=pN();'
    $Text = Replace-Anchor $Text $anchor 'RN.k=pN();window.__cwSpace="space"===RN.k,window.__cwSpaceKey=Fn&&Fn.key;'
    $anchor = '"victory"!==j7.phase&&"fade"!==j7.phase||(n=44)}const a="duel"===_b.dm&&!_b.manual,'
    $Text = Replace-Anchor $Text $anchor '"victory"!==j7.phase&&"fade"!==j7.phase||(n=44)}if(window.__cwSpace&&!_b.manual&&("fight"===j7.phase||"deploy"===j7.phase)){const cwv=cloneWars.fleetView(xB);cwv&&(t=cwv[0],A=cwv[1],n=cwv[2])}const a="duel"===_b.dm&&!_b.manual,'
    $anchor = 'if(!n.ram){const o=function(e,t,A,n,a,o){'
    $Text = Replace-Anchor $Text $anchor 'if(!n.ram&&!/^cw_/.test(n.pkey||n.key||"")){const o=function(e,t,A,n,a,o){'
    $anchor = 'function mC(e,t,A,n,a){if(_b.manual)return;'
    $Text = Replace-Anchor $Text $anchor 'function mC(e,t,A,n,a){if(_b.manual||window.__cwSpace)return;'
    $anchor = 'o=I,s=IRe[a],r=n?n[1]%s.length:D.peek(a,s.length);'
    $Text = Replace-Anchor $Text $anchor 'o=I,s=IRe[a],r=N&&s.some(x=>x.includes("smm_hype-seed990101"))?s.findIndex(x=>x.includes("smm_hype-seed990101")):n?n[1]%s.length:D.peek(a,s.length);'
    $anchor = 'e&&(J=new e,"running"===J.state&&J.suspend())'
    $Text = Replace-Anchor $Text $anchor 'J=window.__cwStartupMusic?.context??null,J||e&&(J=new e,"running"===J.state&&J.suspend())'
    $anchor = 'n=t.currentTime+.5},feed(e){s=e}'
    $startupHandoff = 'const startup=window.__cwStartupMusic,trackIndex=startup?IRe.hype.indexOf(startup.file):-1;if(trackIndex>=0&&startup.context===t){delete window.__cwStartupMusic;startup.handoff(A);O=!0;startup.track.then(track=>{O=!1;if(track&&track.end>t.currentTime){S=track;H="hype";u.push(["hype",trackIndex]);LRe(void 0!==NRe&&NRe.hype?NRe.hype[trackIndex]:"hype-"+(trackIndex+1))}else B(t.currentTime)})}'
    $Text = Replace-Anchor $Text $anchor ('n=t.currentTime+.5},feed(e){s=e},cwStartup(){' + $startupHandoff + '}')
    if (Test-Path -LiteralPath (Join-Path $repoRoot 'intro\hero.jpg')) {
      $picture = Join-Path $repoRoot 'intro\hero.jpg'
      $style = '<style>#cwIntro{position:fixed;inset:0;z-index:99999;background:#000;overflow:hidden;pointer-events:none;animation:cwFallback 1s ease 14s forwards}#cwIntro img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;opacity:0}#cwIntro .cwMain{opacity:1;animation:cwIn 1.4s ease forwards}#cwIntro .cwSlide{object-fit:cover;filter:brightness(.42) saturate(.8);animation:cwSlide 8.4s linear infinite}#cwIntro::after{content:"";position:absolute;inset:0;background:#000;opacity:0}#cwIntro.leave{animation:cwReveal 2.8s ease-in-out .9s forwards}#cwIntro.leave::after{animation:cwShade .9s ease-in-out forwards}@keyframes cwOut{to{opacity:0}}@keyframes cwShade{to{opacity:1}}#cwIntro.leave .cwSlide{animation-play-state:paused}@keyframes cwIn{from{opacity:0;transform:scale(1.04)}to{opacity:1;transform:scale(1)}}@keyframes cwSlide{0%{opacity:0;transform:scale(1)}4.7%{opacity:1}16.7%{opacity:1}21.4%{opacity:0;transform:scale(1.06)}100%{opacity:0}}@keyframes cwFallback{to{opacity:0;visibility:hidden}}@keyframes cwReveal{to{opacity:0;visibility:hidden}}</style>'
      $asData = { param($file) 'data:image/jpeg;base64,' + [Convert]::ToBase64String([IO.File]::ReadAllBytes($file)) }
      $shots = '<img class="cwMain" alt="" src="' + (& $asData $picture) + '">'
      $delays = @('1.4s', '2.8s', '4.2s', '5.6s', '7s', '8.4s')
      for ($i = 0; $i -lt $delays.Count; $i++) {
        $slide = Join-Path $repoRoot ('intro\slide' + ($i + 1) + '.jpg')
        if (Test-Path -LiteralPath $slide) { $shots += '<img class="cwSlide" alt="" style="animation-delay:' + $delays[$i] + '" src="' + (& $asData $slide) + '">' }
      }
      $intro = $style + '<div id="cwIntro">' + $shots + '</div><script>' + $startupSource + '</script>'
      $anchor = '<body class="booting">'
      $Text = Replace-Anchor $Text $anchor ($anchor + $intro)
    }
    $anchor = 'function*Mte(e){j7.vHeld=0,'
    $Text = Replace-Anchor $Text $anchor 'function*Mte(e){cloneWars.fleetRule(Hee,EA,"undefined"!=typeof bDe&&bDe.open);j7.vHeld=0,'
    $anchor = 'if(t.fly||t.T.hover||t.T.glide)return A[n]=s,'
    $Text = Replace-Anchor $Text $anchor 'if(window.__cwSpace)return A[n]=s,A[n+1]=A[n+2]=0,void(A[n+3]=0);if(t.fly||t.T.hover||t.T.glide)return A[n]=s,'
    $anchor = 'function WS(e,t){const A=t-xS.cz;let n=1.6+'
    $Text = Replace-Anchor $Text $anchor 'function WS(e,t){if(window.__cwSpace)return 1.3;const A=t-xS.cz;let n=1.6+'
    $anchor = 'if(!Hee.dig)return yeA.call(this,e);'
    $Text = Replace-Anchor $Text $anchor 'if(!Hee.dig||"space"===RN.k)return yeA.call(this,e);'
    $anchor = 'const n=oGe[e.T.mbt?"mbt":e.T.vehicle]||oGe.tank;'
    $Text = Replace-Anchor $Text $anchor 'const n=/^cw_/.test(e.T.pkey||e.T.key||"")?{t:1.2,acc:1.4,tr:2.4}:oGe[e.T.mbt?"mbt":e.T.vehicle]||oGe.tank;'
    $anchor = 'window.__dbg.knobs={grade:$I,lod:vXe,grass:e=>a$e=e,fit:rle};'
    $tactics = 'void 0;const cloneWarsForce=cloneWars.installTactics(ay,()=>j7,fw,pne,()=>1,S=>S===(d9e[DAt.on?DAt.me:0]&&d9e[DAt.on?DAt.me:0].u)||!!S.fireFlee||S.morS==="broken",()=>xB,()=>(d9e[DAt.on?DAt.me:0]&&d9e[DAt.on?DAt.me:0].u),(S,v,c,k)=>{const ink=B2({bolt:c});ym(v.x,v.y+1,v.z,ink.c,2.4,.25,5);if(k==="lightning"){for(let i=1;i<=6;i++){const f=i/7;fI(S.x+(v.x-S.x)*f,S.y+1.25+(v.y-S.y)*f,S.z+(v.z-S.z)*f,Math.cos(i*2.4)*.7,.3,Math.sin(i*2.4)*.7,.14,i%2?ink.c:ink.l,.24,2)}MRe.at("ehit",v.x,v.y+1,v.z,.45,.6)}},YS,(v,dx,dz)=>{v.vx+=dx;v.vz+=dz});const cloneWarsSolve=ay.prototype.solve;ay.prototype.solve=function(){const r=cloneWarsSolve.call(this);cloneWars.poseDroidAndGuard(this,j7.t);return r;};cloneWars.installDebris(ay,(k,r,f)=>{if(!FR[k]){KR(k,r,.3,()=>{const l=Qs(Zs);f((x,y,c)=>Xs(l,x,y,1,1,c,!1));$s(l)});FR[k].cwPart=1}},(k,sc,p,vx,vy,vz,spin)=>RK(k,sc,p,vx,vy,vz,spin,null,null),()=>"space"===RN.k);cloneWars.installFlight(ay,()=>j7,()=>xB,()=>({x:kS,z:US,cz:xS.cz}),()=>(d9e[DAt.on?DAt.me:0]&&d9e[DAt.on?DAt.me:0].u),(S,x,y,z,vx,vy,vz,w)=>{VK(S,"ball",x,y,z,vx,vy,vz,w.dmg);const s=NK[NK.length-1];s&&s.sh===S&&(s.tr=!0,s.plasma=!0,s.ox=s.oy=s.oz=0);MRe.at(w.sound,x,y,z,.6,.5)},cA);'
    return (Replace-Anchor $Text $anchor ($tactics + $anchor))
  }

  if ($Text.Contains('window.__dbg.knobs={grade:KI,lod:IJe,grass:e=>vJe=e,fit:kre};')) {
    $anchor = 'for(const _Yt in tn){const eKt=EA[_Yt];'
    $Text = Replace-Anchor $Text $anchor ($modSource + [char]10 + 'cloneWars.registerArmies(EA,cA,dA);' + $anchor)

    $anchor = 'const RTe=["line","column","wedge","loose","horns","schiltron"],STe=Object.keys(EA).filter(X)'
    $combat = 'const cloneWarsFlush=cloneWars.installCombat(QB,()=>J8,eK,WY,(p,c,r)=>{const ink=W1({bolt:c});Hm(p.x,p.y,p.z,ink.c,2.8,.18,r);for(let i=0;i<6;i++)uI(p.x,p.y,p.z,Math.cos(i*2.4)*2,1+i*.7,Math.sin(i*2.4)*2,.075,i%2?ink.c:ink.l,.22,2)});'
    $Text = Replace-Anchor $Text $anchor ('cloneWars.registerVisuals(ju,Zu,wu,Pu,Gu,Eu,Ys,xR,ou,au-1);' + $combat + $anchor)
    $anchor = 'draw(){const e=this.j,t=this.pal,A=this.dir,n=this.sev,a=this.G;vR=this.flash>0,ene=this.mel?.pw||this.rng?.pw||this.T.cwOff||this.T.cwSh?vl(this):t,this.cwO=null;const o=WR,s=Fl(this),r=Ws(xs),i=Ws(vs),E=Ws(Fs);'
    $Text = Replace-Anchor $Text $anchor ($anchor + 'if(cloneWars.drawMarcher(E,this,o,Vs,Ys,J8.t)||cloneWars.drawDroideka(E,this,o,Vs,Ys,J8.t)){Ks(E);return;}')
    $anchor = 't.band&&Vs(E,$a(e.sB[0],e.eB[0],.3),$a(e.sB[1],e.eB[1],.3),$a(e.sB[0],e.eB[0],.65),$a(e.sB[1],e.eB[1],.65),qu[a.body]||3,o(t.band),!1),'
    $Text = Replace-Anchor $Text $anchor ($anchor + 'cloneWars.drawGuardTrail(E,this,A,o,Vs,J8.t),cloneWars.drawDamage(E,this,A,o,Ys,J8.t),')
    $anchor = 'case"skiff":case"slance":{const A=o(e.D&&e.D.palette&&e.D.palette.plasma'
    $Text = Replace-Anchor $Text $anchor 'case"skiff":case"slance":{if(cloneWars.isFighter(e)){D=cloneWars.paintFighter(d,S,o,a,e,J8.t),L=e.cwMuz2||L;break;}if(t.key==="cw_aat"||t.pkey==="cw_aat"){D=cloneWars.paintAat(d,T,S,O,M,o,a,n);n||cloneWars.tankEffects(S,o,a,e,J8.t);break;}const A=o(e.D&&e.D.palette&&e.D.palette.plasma'
    $anchor = 'const n0=.6,a0=e=>e.T&&"mech"===e.T.vehicle?A0[e.T.rig]||A0.std:null;'
    $Text = Replace-Anchor $Text $anchor ('cloneWars.registerVehicleRig(A0);' + $anchor)
    $anchor = 'Ks(d),Ks(h),Ks(T),e._muz=D,e._muz2=b'
    $Text = Replace-Anchor $Text $anchor ('"cw_atrt"===t.rig&&!a&&cloneWars.paintWalkerCockpit(T,I,s,y),' + $anchor)
    $anchor = 'case"act":this.updAct(e),this.act.A.missile&&j1e(this)&&W2e(this)?t=Y2e(this)'
    $Text = Replace-Anchor $Text $anchor 'case"act":this.updAct(e),(t=cloneWars.fireMovement(this,J8.t))?t:this.act.A.missile&&j1e(this)&&W2e(this)?t=Y2e(this)'
    $anchor = 'Mu=this.clubKit;const i=T4e(this);'
    $Text = Replace-Anchor $Text $anchor 'Mu=this.clubKit;const i=cloneWars.hasSaber(this)?1:T4e(this);'
    $anchor = 'finally{bo(),EQe.on&&('
    $Text = Replace-Anchor $Text $anchor 'finally{cloneWarsFlush();cloneWarsForce();bo(),EQe.on&&('
    $anchor = 'n[2];for(let A=0;A<(t.pellets||1);A++){let n=e.dx,a=e.dz,o=E;'
    $Text = Replace-Anchor $Text $anchor 'n[2],cw=cloneWars.beginSalvo(this);for(let A=0;A<(cw?cw.length:t.pellets||1);A++){let n=e.dx,a=e.dz,o=E;'
    $anchor = 'eK(this,"ball",l,c,d,n*i,o,a*i,t.dmg,t,e.precision);const s=WY[WY.length-1];s&&s.sh===this&&(this.muzzleWorld(),s.ox=wB[0]-l,'
    $Text = Replace-Anchor $Text $anchor 'eK(this,"ball",cw?cw[A][0]:l,cw?cw[A][1]:c,cw?cw[A][2]:d,n*i,o,a*i,cw&&cw.length===2?t.dmg.map(d=>d*.72):t.dmg,t,e.precision);const s=WY[WY.length-1];s&&s.sh===this&&(this.muzzleWorld(),s.ox=cw?0:wB[0]-l,'
    $anchor = 'Math.min(a.plasma?4.5:5.5,(a.t-(a.rt||0))*s),1,!!a.plasma&&2,c)'
    $Text = Replace-Anchor $Text $anchor 'Math.min(a.plasma?(cloneWars.heavyBolt(a)?6.4:4.5):5.5,(a.t-(a.rt||0))*s),cloneWars.heavyBolt(a)?1.35:1,!!a.plasma&&(cloneWars.heavyBolt(a)?3:2),c)'
    $anchor = 'case"sword":Hu(e,-3,0,1,0,2,s("#4a3020"))'
    $Text = Replace-Anchor $Text $anchor ('case"cw_jedi_blade":case"cw_sith_blade":cloneWars.drawBlade(e,t,s,Hu);break;' + $anchor)
    $anchor = '"modern","horror","fantasy","scifi","misc"],pTe=300'
    $Text = Replace-Anchor $Text $anchor '"modern","horror","fantasy","scifi","star wars","force heroes","vehicles","space fleet","misc"],pTe=300'
    $anchor = 'WTe=e=>e.custom?"custom":FTe[e.key]||e.era||"medieval";'
    $Text = Replace-Anchor $Text $anchor 'WTe=e=>cloneWars.armoryTab(e.key)||(e.custom?"custom":FTe[e.key]||e.era||"medieval");'
    $anchor = 'const zue=e=>Ua(e,EA[e],ORt(e)),Jue=["custom","workshop",...La.map(e=>e.k),"other"]'
    $Text = Replace-Anchor $Text $anchor 'const zue=e=>cloneWars.armoryTab(e)||Ua(e,EA[e],ORt(e)),Jue=["custom","workshop","star wars","force heroes","vehicles","space fleet",...La.map(e=>e.k),"other"]'
    $anchor = '"volcanic","alien","tech"],iN={k:"temperate"}'
    $Text = Replace-Anchor $Text $anchor '"volcanic","alien","tech","space"],iN={k:"temperate"}'
    $anchor = 'tech:N("TECH")},_Re='
    $Text = Replace-Anchor $Text $anchor 'tech:N("TECH"),space:N("SPACE")},_Re='
    $anchor = 'tech:"TECH"},Bbe='
    $Text = Replace-Anchor $Text $anchor 'tech:"TECH",space:"SPACE"},Bbe='
    $anchor = 'tech:N("TECH")}[t]'
    $Text = Replace-Anchor $Text $anchor 'tech:N("TECH"),space:N("SPACE")}[t]'
    $anchor = 'hedge:[.8,.84,.9],tree:8}}'
    $Text = Replace-Anchor $Text $anchor 'hedge:[.8,.84,.9],tree:8},space:{haze:["#070914",.92],rocks:0,rock:"#3a3d52"}}'
    $anchor = 'JS={volcanic:['
    $Text = Replace-Anchor $Text $anchor 'JS={space:["#1a1e36","#222745","#151930","#2b3154","#1e2240","#252b4a"],volcanic:['
    $anchor = 'const r=iN.k;if("temperate"===r||"arctic"===r)return e;'
    $Text = Replace-Anchor $Text $anchor 'const r=iN.k;if("space"===r){const sm=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},h=Math.abs(43758.5453*Math.sin(12.9898*Math.floor(2.5*t)+78.233*Math.floor(2.5*A)))%1,q=bS(.035*t+5,.035*A+9),w=bS(.02*t+31,.02*A+17);if(h>.994)return h>.998?[236,242,255]:[150,170,220];return[8+46*sm(.55,.8,w)|0,10+12*sm(.5,.75,q)|0,24+52*sm(.45,.8,q)|0]}if("temperate"===r||"arctic"===r)return e;'
    $anchor = 'function CN(e){const t=iN.k,'
    $Text = Replace-Anchor $Text $anchor 'function CN(e){if("space"===iN.k)return[];const t=iN.k,'
    $anchor = 'if(A.rest)continue;A.t+=e,A.vy-=Ya*e,'
    $Text = Replace-Anchor $Text $anchor 'if(A.rest)continue;if(A.S&&A.S.cwPart&&"space"===iN.k){cloneWars.drift(A,e,wS(A.x,A.z));continue}A.t+=e,A.vy-=Ya*e,'
    $anchor = 't.dirty=!1,t.rdOwe=!1,t.rdF=TJe,!t.alive&&t.settled&&(t.frozen=!0,lS(t))'
    $Text = Replace-Anchor $Text $anchor 't.dirty=!!t.cwAnim,t.rdOwe=!1,t.rdF=TJe,!t.alive&&t.settled&&!t.cwAnim&&(t.frozen=!0,lS(t))'
    $anchor = 'Jye=e=>!(!e.T||!e.T.hover),'
    $Text = Replace-Anchor $Text $anchor 'Jye=e=>!(!e.T||!e.T.hover||/^cw_/.test(e.T.pkey||e.T.key||"")),'
    $anchor = 'return(Jye(this)||Zye(this))&&this.alive'
    $Text = Replace-Anchor $Text $anchor 'return(Jye(this)||Zye(this)||this.T&&this.T.hover)&&this.alive'
    $anchor = 'function qX(e,t){if(e.mflash='
    $Text = Replace-Anchor $Text $anchor 'function qX(e,t){if(/^cw_/.test(e.T.pkey||e.T.key||"")&&!e.T.hover&&"mech"!==e.T.vehicle)return cloneWars.driveArmor(e,t,wS,CB,J8.phase);if(e.mflash='
    $anchor = 'const GO=new e.Scene;GO.matrixAutoUpdate=!1;'
    $Text = Replace-Anchor $Text $anchor 'const GO=new e.Scene;GO.matrixAutoUpdate=!1;window.__cwThree=e;'
    $anchor = 'yO.lost||YI.render();'
    $Text = Replace-Anchor $Text $anchor 'cloneWars.spaceSky(window.__cwThree,GO,xO,!!window.__cwSpace,performance.now()/1e3,window.__cwSpaceKey);yO.lost||YI.render();'
    $anchor = 'if(wn&&wn.edit)return wn.edit.z;'
    $Text = Replace-Anchor $Text $anchor 'if(wn&&wn.edit)return wn.edit.z;if(wn&&"space"===wn.biome)return"l";'
    $anchor = 'const J2=e=>!!e.T&&!!e.T.vehicle&&"mech"!==e.T.vehicle&&!e.T.hover;'
    $Text = Replace-Anchor $Text $anchor 'const J2=e=>!!e.T&&!!e.T.vehicle&&"mech"!==e.T.vehicle&&!e.T.hover&&!/^cw_/.test(e.T.pkey||e.T.key||"");'
    $anchor = 'let wn=yn.field;'
    $Text = Replace-Anchor $Text $anchor 'let wn=yn.field;Object.assign(yn,{cw_geonosis:{key:"cw_geonosis",name:"GEONOSIS WASTES",era:"modern",biome:"desert",trees:.15,cover:1,craters:.8,pond:0,road:0,ruin:0,rocks:34,tufts:.15,fog:"#c48a5e",ffa:[3,4],blurb:"GEONOSIS: RED ROCK, BOULDERS AND SHELL HOLES UNDER A DUSTY SKY."},cw_felucia:{key:"cw_felucia",name:"FELUCIA JUNGLE",era:"modern",biome:"alien",trees:1,cover:.6,craters:.15,pond:1,road:0,ruin:0,rocks:6,tufts:1.8,fog:"#7a86b0",ffa:[3,4],blurb:"FELUCIA: GIANT FUNGI AND CRYSTALS, THICK UNDERGROWTH AND A STILL POOL."},cw_space_deathstar:{key:"cw_space_deathstar",name:"DEATH STAR ORBIT",era:"modern",biome:"space",trees:0,cover:0,craters:0,pond:0,road:0,ruin:0,rocks:0,tufts:0,minSz:"h",fog:"#070914",blurb:"OUTER SPACE: OPEN VOID FOR THE FLEETS. NO TRENCHES, NO HILLS, NO COVER.",fit:e=>e.every(e=>e&&/^cw_(rebels|empire)$/.test(e.src||e.key))},cw_space_ice:{key:"cw_space_ice",name:"ICE WORLD ORBIT",era:"modern",biome:"space",trees:0,cover:0,craters:0,pond:0,road:0,ruin:0,rocks:0,tufts:0,minSz:"h",fog:"#070914",blurb:"OUTER SPACE: OPEN VOID FOR THE FLEETS. NO TRENCHES, NO HILLS, NO COVER.",fit:e=>e.every(e=>e&&/^cw_(rebels|empire)$/.test(e.src||e.key))},cw_space_desert:{key:"cw_space_desert",name:"DESERT WORLD ORBIT",era:"modern",biome:"space",trees:0,cover:0,craters:0,pond:0,road:0,ruin:0,rocks:0,tufts:0,minSz:"h",fog:"#070914",blurb:"OUTER SPACE: OPEN VOID FOR THE FLEETS. NO TRENCHES, NO HILLS, NO COVER.",fit:e=>e.every(e=>e&&/^cw_(rebels|empire)$/.test(e.src||e.key))},cw_space:{key:"cw_space",name:"OUTER SPACE",era:"modern",biome:"space",trees:0,cover:0,craters:0,pond:0,road:0,ruin:0,rocks:0,tufts:0,minSz:"h",fog:"#070914",blurb:"OUTER SPACE: OPEN VOID FOR THE FLEETS. NO TRENCHES, NO HILLS, NO COVER.",fit:e=>e.every(e=>e&&/^cw_(rebels|empire)$/.test(e.src||e.key))}});'
    $anchor = 'iN.k=cN();'
    $Text = Replace-Anchor $Text $anchor 'iN.k=cN();window.__cwSpace="space"===iN.k,window.__cwSpaceKey=wn&&wn.key;'
    $anchor = '"victory"!==J8.phase&&"fade"!==J8.phase||(n=44)}const a="duel"===jL.dm&&!jL.manual,'
    $Text = Replace-Anchor $Text $anchor '"victory"!==J8.phase&&"fade"!==J8.phase||(n=44)}if(window.__cwSpace&&!jL.manual&&("fight"===J8.phase||"deploy"===J8.phase)){const cwv=cloneWars.fleetView(CB);cwv&&(t=cwv[0],A=cwv[1],n=cwv[2])}const a="duel"===jL.dm&&!jL.manual,'
    $anchor = 'if(!n.ram){const o=function(e,t,A,n,a,o){'
    $Text = Replace-Anchor $Text $anchor 'if(!n.ram&&!/^cw_/.test(n.pkey||n.key||"")){const o=function(e,t,A,n,a,o){'
    $anchor = 'function TC(e,t,A,n,a){if(jL.manual)return;'
    $Text = Replace-Anchor $Text $anchor 'function TC(e,t,A,n,a){if(jL.manual||window.__cwSpace)return;'
    $anchor = 'o=I,s=Yhe[a],r=n?n[1]%s.length:D.peek(a,s.length);'
    $Text = Replace-Anchor $Text $anchor 'o=I,s=Yhe[a],r=N&&s.some(x=>x.includes("smm_hype-seed990101"))?s.findIndex(x=>x.includes("smm_hype-seed990101")):n?n[1]%s.length:D.peek(a,s.length);'
    $anchor = 'e&&(J=new e,"running"===J.state&&J.suspend())'
    $Text = Replace-Anchor $Text $anchor 'J=window.__cwStartupMusic?.context??null,J||e&&(J=new e,"running"===J.state&&J.suspend())'
    $anchor = 'n=t.currentTime+.5},feed(e){s=e}'
    $startupHandoff = 'const startup=window.__cwStartupMusic,trackIndex=startup?Yhe.hype.indexOf(startup.file):-1;if(trackIndex>=0&&startup.context===t){delete window.__cwStartupMusic;startup.handoff(A);O=!0;startup.track.then(track=>{O=!1;if(track&&track.end>t.currentTime){S=track;H="hype";u.push(["hype",trackIndex]);Xhe(void 0!==Khe&&Khe.hype?Khe.hype[trackIndex]:"hype-"+(trackIndex+1))}else B(t.currentTime)})}'
    $Text = Replace-Anchor $Text $anchor ('n=t.currentTime+.5},feed(e){s=e},cwStartup(){' + $startupHandoff + '}')
    if (Test-Path -LiteralPath (Join-Path $repoRoot 'intro\hero.jpg')) {
      $picture = Join-Path $repoRoot 'intro\hero.jpg'
      $style = '<style>#cwIntro{position:fixed;inset:0;z-index:99999;background:#000;overflow:hidden;pointer-events:none;animation:cwFallback 1s ease 14s forwards}#cwIntro img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;opacity:0}#cwIntro .cwMain{opacity:1;animation:cwIn 1.4s ease forwards}#cwIntro .cwSlide{object-fit:cover;filter:brightness(.42) saturate(.8);animation:cwSlide 8.4s linear infinite}#cwIntro::after{content:"";position:absolute;inset:0;background:#000;opacity:0}#cwIntro.leave{animation:cwReveal 2.8s ease-in-out .9s forwards}#cwIntro.leave::after{animation:cwShade .9s ease-in-out forwards}@keyframes cwOut{to{opacity:0}}@keyframes cwShade{to{opacity:1}}#cwIntro.leave .cwSlide{animation-play-state:paused}@keyframes cwIn{from{opacity:0;transform:scale(1.04)}to{opacity:1;transform:scale(1)}}@keyframes cwSlide{0%{opacity:0;transform:scale(1)}4.7%{opacity:1}16.7%{opacity:1}21.4%{opacity:0;transform:scale(1.06)}100%{opacity:0}}@keyframes cwFallback{to{opacity:0;visibility:hidden}}@keyframes cwReveal{to{opacity:0;visibility:hidden}}</style>'
      $asData = { param($file) 'data:image/jpeg;base64,' + [Convert]::ToBase64String([IO.File]::ReadAllBytes($file)) }
      $shots = '<img class="cwMain" alt="" src="' + (& $asData $picture) + '">'
      $delays = @('1.4s', '2.8s', '4.2s', '5.6s', '7s', '8.4s')
      for ($i = 0; $i -lt $delays.Count; $i++) {
        $slide = Join-Path $repoRoot ('intro\slide' + ($i + 1) + '.jpg')
        if (Test-Path -LiteralPath $slide) { $shots += '<img class="cwSlide" alt="" style="animation-delay:' + $delays[$i] + '" src="' + (& $asData $slide) + '">' }
      }
      $intro = $style + '<div id="cwIntro">' + $shots + '</div><script>' + $startupSource + '</script>'
      $anchor = '<body class="booting">'
      $Text = Replace-Anchor $Text $anchor ($anchor + $intro)
    }
    $anchor = 'function*g7(e){J8.vHeld=0,'
    $Text = Replace-Anchor $Text $anchor 'function*g7(e){cloneWars.fleetRule(b9,EA,"undefined"!=typeof Jfe&&Jfe.open);J8.vHeld=0,'
    $anchor = 'if(t.fly||t.T.hover||t.T.glide)return A[n]=s,'
    $Text = Replace-Anchor $Text $anchor 'if(window.__cwSpace)return A[n]=s,A[n+1]=A[n+2]=0,void(A[n+3]=0);if(t.fly||t.T.hover||t.T.glide)return A[n]=s,'
    $anchor = 'function BS(e,t){const A=t-CS.cz;let n=1.6+'
    $Text = Replace-Anchor $Text $anchor 'function BS(e,t){if(window.__cwSpace)return 1.3;const A=t-CS.cz;let n=1.6+'
    $anchor = 'if(!b9.dig)return M1t.call(this,e);'
    $Text = Replace-Anchor $Text $anchor 'if(!b9.dig||"space"===iN.k)return M1t.call(this,e);'
    $anchor = 'const n=hBe[e.T.mbt?"mbt":e.T.vehicle]||hBe.tank;'
    $Text = Replace-Anchor $Text $anchor 'const n=/^cw_/.test(e.T.pkey||e.T.key||"")?{t:1.2,acc:1.4,tr:2.4}:hBe[e.T.mbt?"mbt":e.T.vehicle]||hBe.tank;'
    $anchor = 't.sev.hd||t.T.vehicle||t.T.beast||t.T.big||t.fly&&"bats"===t.kind||(t.severHead(c,d),t.hp=0)'
    $Text = Replace-Anchor $Text $anchor 't.sev.hd||t.T.vehicle||t.T.beast||t.T.big||"cw_super_droid"===(t.T.pkey||t.T.key)||t.fly&&"bats"===t.kind||(t.severHead(c,d),t.hp=0)'
    $anchor = 'window.__dbg.knobs={grade:KI,lod:IJe,grass:e=>vJe=e,fit:kre};'
    $tactics = 'void 0;const cloneWarsForce=cloneWars.installTactics(QB,()=>J8,uw,Ste,()=>1,S=>S===(V1e[i3e.on?i3e.me:0]&&V1e[i3e.on?i3e.me:0].u)||!!S.fireFlee||S.morS==="broken",()=>CB,()=>(V1e[i3e.on?i3e.me:0]&&V1e[i3e.on?i3e.me:0].u),(S,v,c,k)=>{const ink=W1({bolt:c});Hm(v.x,v.y+1,v.z,ink.c,2.4,.25,5);if(k==="lightning"){for(let i=1;i<=6;i++){const f=i/7;uI(S.x+(v.x-S.x)*f,S.y+1.25+(v.y-S.y)*f,S.z+(v.z-S.z)*f,Math.cos(i*2.4)*.7,.3,Math.sin(i*2.4)*.7,.14,i%2?ink.c:ink.l,.24,2)}Zhe.at("ehit",v.x,v.y+1,v.z,.45,.6)}},wS,(v,dx,dz)=>{v.vx+=dx;v.vz+=dz});const cloneWarsSolve=QB.prototype.solve;QB.prototype.solve=function(){const r=cloneWarsSolve.call(this);cloneWars.poseDroidAndGuard(this,J8.t);return r;};cloneWars.installDebris(QB,(k,r,f)=>{if(!UR[k]){PR(k,r,.3,()=>{const l=Ws(Fs);f((x,y,c)=>Ys(l,x,y,1,1,c,!1));Ks(l)});UR[k].cwPart=1}},(k,sc,p,vx,vy,vz,spin)=>PY(k,sc,p,vx,vy,vz,spin,null,null),()=>"space"===iN.k);cloneWars.installFlight(QB,()=>J8,()=>CB,()=>({x:fS,z:gS,cz:CS.cz}),()=>(V1e[i3e.on?i3e.me:0]&&V1e[i3e.on?i3e.me:0].u),(S,x,y,z,vx,vy,vz,w)=>{eK(S,"ball",x,y,z,vx,vy,vz,w.dmg);const s=WY[WY.length-1];s&&s.sh===S&&(s.tr=!0,s.plasma=!0,s.ox=s.oy=s.oz=0);Zhe.at(w.sound,x,y,z,.6,.5)},cA);'
    return (Replace-Anchor $Text $anchor ($tactics + $anchor))
  }

  if ($Text.Contains('window.__dbg.knobs={grade:vp,lod:BVe,grass:e=>qVe=e,fit:Sae};')) {
    $anchor = 'for(const wGt in kA){const PGt=xt[wGt];'
    $Text = Replace-Anchor $Text $anchor ($modSource + [char]10 + 'cloneWars.registerArmies(xt,vt,Wt);' + $anchor)

    $anchor = 'const _le=["line","column","wedge","loose","horns","schiltron"],ece=Object.keys(xt).filter(X)'
    $combat = 'const cloneWarsFlush=cloneWars.installCombat(CU,()=>A5,WW,bW,(p,c,r)=>{const ink=M$({bolt:c});mN(p.x,p.y,p.z,ink.c,2.8,.18,r);for(let i=0;i<6;i++)dp(p.x,p.y,p.z,Math.cos(i*2.4)*2,1+i*.7,Math.sin(i*2.4)*2,.075,i%2?ink.c:ink.l,.22,2)});'
    $Text = Replace-Anchor $Text $anchor ('cloneWars.registerVisuals(lR,hR,eR,tR,AR,bT,Ss,nu,gT,fT-1);' + $combat + $anchor)
    $anchor = 'draw(){const e=this.j,t=this.pal,A=this.dir,n=this.sev,a=this.G;au=this.flash>0,V7=this.mel?.pw||this.rng?.pw||this.T.cwOff||this.T.cwSh?dl(this):t,this.cwO=null;const o=su,s=hl(this),r=Rs(ds),i=Rs(hs),E=Rs(Ts);'
    $Text = Replace-Anchor $Text $anchor ($anchor + 'if(cloneWars.drawMarcher(E,this,o,us,Ss,A5.t)||cloneWars.drawDroideka(E,this,o,us,Ss,A5.t)){Os(E);return;}')
    $anchor = 't.band&&us(E,Ha(e.sB[0],e.eB[0],.3),Ha(e.sB[1],e.eB[1],.3),Ha(e.sB[0],e.eB[0],.65),Ha(e.sB[1],e.eB[1],.65),TR[a.body]||3,o(t.band),!1),'
    $Text = Replace-Anchor $Text $anchor ($anchor + 'cloneWars.drawGuardTrail(E,this,A,o,us,A5.t),cloneWars.drawDamage(E,this,A,o,Ss,A5.t),')
    $anchor = 'case"skiff":case"slance":{const A=o(e.D&&e.D.palette&&e.D.palette.plasma'
    $Text = Replace-Anchor $Text $anchor 'case"skiff":case"slance":{if(cloneWars.isFighter(e)){D=cloneWars.paintFighter(d,S,o,a,e,A5.t),L=e.cwMuz2||L;break;}if(t.key==="cw_aat"||t.pkey==="cw_aat"){D=cloneWars.paintAat(d,T,S,O,M,o,a,n);n||cloneWars.tankEffects(S,o,a,e,A5.t);break;}const A=o(e.D&&e.D.palette&&e.D.palette.plasma'
    $anchor = 'const W$=.6,V$=e=>e.T&&"mech"===e.T.vehicle?v$[e.T.rig]||v$.std:null;'
    $Text = Replace-Anchor $Text $anchor ('cloneWars.registerVehicleRig(v$);' + $anchor)
    $anchor = 'Os(d),Os(h),Os(T),e._muz=D,e._muz2=b'
    $Text = Replace-Anchor $Text $anchor ('"cw_atrt"===t.rig&&!a&&cloneWars.paintWalkerCockpit(T,I,s,y),' + $anchor)
    $anchor = 'case"act":this.updAct(e),this.act.A.missile&&yQe(this)&&kXe(this)?t=UXe(this)'
    $Text = Replace-Anchor $Text $anchor 'case"act":this.updAct(e),(t=cloneWars.fireMovement(this,A5.t))?t:this.act.A.missile&&yQe(this)&&kXe(this)?t=UXe(this)'
    $anchor = 'KT=this.clubKit;const i=n$e(this);'
    $Text = Replace-Anchor $Text $anchor 'KT=this.clubKit;const i=cloneWars.hasSaber(this)?1:n$e(this);'
    $anchor = 'finally{to(),nje.on&&('
    $Text = Replace-Anchor $Text $anchor 'finally{cloneWarsFlush();cloneWarsForce();to(),nje.on&&('
    $anchor = 'n[2];for(let A=0;A<(t.pellets||1);A++){let n=e.dx,a=e.dz,o=E;'
    $Text = Replace-Anchor $Text $anchor 'n[2],cw=cloneWars.beginSalvo(this);for(let A=0;A<(cw?cw.length:t.pellets||1);A++){let n=e.dx,a=e.dz,o=E;'
    $anchor = 'WW(this,"ball",l,c,d,n*i,o,a*i,t.dmg,t,e.precision);const s=bW[bW.length-1];s&&s.sh===this&&(this.muzzleWorld(),s.ox=uU[0]-l,'
    $Text = Replace-Anchor $Text $anchor 'WW(this,"ball",cw?cw[A][0]:l,cw?cw[A][1]:c,cw?cw[A][2]:d,n*i,o,a*i,cw&&cw.length===2?t.dmg.map(d=>d*.72):t.dmg,t,e.precision);const s=bW[bW.length-1];s&&s.sh===this&&(this.muzzleWorld(),s.ox=cw?0:uU[0]-l,'
    $anchor = 'Math.min(a.plasma?4.5:5.5,(a.t-(a.rt||0))*s),1,!!a.plasma&&2,c)'
    $Text = Replace-Anchor $Text $anchor 'Math.min(a.plasma?(cloneWars.heavyBolt(a)?6.4:4.5):5.5,(a.t-(a.rt||0))*s),cloneWars.heavyBolt(a)?1.35:1,!!a.plasma&&(cloneWars.heavyBolt(a)?3:2),c)'
    $anchor = 'case"sword":jT(e,-3,0,1,0,2,s("#4a3020"))'
    $Text = Replace-Anchor $Text $anchor ('case"cw_jedi_blade":case"cw_sith_blade":cloneWars.drawBlade(e,t,s,jT);break;' + $anchor)
    $anchor = '"modern","horror","fantasy","scifi","misc"],Ace=300'
    $Text = Replace-Anchor $Text $anchor '"modern","horror","fantasy","scifi","star wars","force heroes","vehicles","space fleet","misc"],Ace=300'
    $anchor = 'gce=e=>e.custom?"custom":fce[e.key]||e.era||"medieval";'
    $Text = Replace-Anchor $Text $anchor 'gce=e=>cloneWars.armoryTab(e.key)||(e.custom?"custom":fce[e.key]||e.era||"medieval");'
    $anchor = 'const Lde=e=>sa(e,xt[e],sct(e)),kde=["custom","workshop",...na.map(e=>e.k),"other"]'
    $Text = Replace-Anchor $Text $anchor 'const Lde=e=>cloneWars.armoryTab(e)||sa(e,xt[e],sct(e)),kde=["custom","workshop","star wars","force heroes","vehicles","space fleet",...na.map(e=>e.k),"other"]'
    $anchor = '"volcanic","alien","tech"],aI={k:"temperate"}'
    $Text = Replace-Anchor $Text $anchor '"volcanic","alien","tech","space"],aI={k:"temperate"}'
    $anchor = 'tech:N("TECH")},Phe='
    $Text = Replace-Anchor $Text $anchor 'tech:N("TECH"),space:N("SPACE")},Phe='
    $anchor = 'tech:"TECH"},Oge='
    $Text = Replace-Anchor $Text $anchor 'tech:"TECH",space:"SPACE"},Oge='
    $anchor = 'tech:N("TECH")}[t]'
    $Text = Replace-Anchor $Text $anchor 'tech:N("TECH"),space:N("SPACE")}[t]'
    $anchor = 'hedge:[.8,.84,.9],tree:8}}'
    $Text = Replace-Anchor $Text $anchor 'hedge:[.8,.84,.9],tree:8},space:{haze:["#070914",.92],rocks:0,rock:"#3a3d52"}}'
    $anchor = 'zu={volcanic:['
    $Text = Replace-Anchor $Text $anchor 'zu={space:["#1a1e36","#222745","#151930","#2b3154","#1e2240","#252b4a"],volcanic:['
    $anchor = 'const r=aI.k;if("temperate"===r||"arctic"===r)return e;'
    $Text = Replace-Anchor $Text $anchor 'const r=aI.k;if("space"===r){const sm=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},h=Math.abs(43758.5453*Math.sin(12.9898*Math.floor(2.5*t)+78.233*Math.floor(2.5*A)))%1,q=Du(.035*t+5,.035*A+9),w=Du(.02*t+31,.02*A+17);if(h>.994)return h>.998?[236,242,255]:[150,170,220];return[8+46*sm(.55,.8,w)|0,10+12*sm(.5,.75,q)|0,24+52*sm(.45,.8,q)|0]}if("temperate"===r||"arctic"===r)return e;'
    $anchor = 'function HI(e){const t=aI.k,'
    $Text = Replace-Anchor $Text $anchor 'function HI(e){if("space"===aI.k)return[];const t=aI.k,'
    $anchor = 'if(A.rest)continue;A.t+=e,A.vy-=Sa*e,'
    $Text = Replace-Anchor $Text $anchor 'if(A.rest)continue;if(A.S&&A.S.cwPart&&"space"===aI.k){cloneWars.drift(A,e,yu(A.x,A.z));continue}A.t+=e,A.vy-=Sa*e,'
    $anchor = 't.dirty=!1,t.rdOwe=!1,t.rdF=DVe,!t.alive&&t.settled&&(t.frozen=!0)'
    $Text = Replace-Anchor $Text $anchor 't.dirty=!!t.cwAnim,t.rdOwe=!1,t.rdF=DVe,!t.alive&&t.settled&&!t.cwAnim&&(t.frozen=!0)'
    $anchor = 'Cke=e=>!(!e.T||!e.T.hover),'
    $Text = Replace-Anchor $Text $anchor 'Cke=e=>!(!e.T||!e.T.hover||/^cw_/.test(e.T.pkey||e.T.key||"")),'
    $anchor = 'return(Cke(this)||Uke(this))&&this.alive'
    $Text = Replace-Anchor $Text $anchor 'return(Cke(this)||Uke(this)||this.T&&this.T.hover)&&this.alive'
    $anchor = 'function wQ(e,t){if(e.mflash='
    $Text = Replace-Anchor $Text $anchor 'function wQ(e,t){if(/^cw_/.test(e.T.pkey||e.T.key||"")&&!e.T.hover&&"mech"!==e.T.vehicle)return cloneWars.driveArmor(e,t,yu,cU,A5.phase);if(e.mflash='
    $anchor = 'const PS=new e.Scene;PS.matrixAutoUpdate=!1;'
    $Text = Replace-Anchor $Text $anchor 'const PS=new e.Scene;PS.matrixAutoUpdate=!1;window.__cwThree=e;'
    $anchor = 'BS.lost||Fp.render();'
    $Text = Replace-Anchor $Text $anchor 'cloneWars.spaceSky(window.__cwThree,PS,GS,!!window.__cwSpace,performance.now()/1e3,window.__cwSpaceKey);BS.lost||Fp.render();'
    $anchor = 'if(En&&En.edit)return En.edit.z;'
    $Text = Replace-Anchor $Text $anchor 'if(En&&En.edit)return En.edit.z;if(En&&"space"===En.biome)return"l";'
    $anchor = 'const C1=e=>!!e.T&&!!e.T.vehicle&&"mech"!==e.T.vehicle&&!e.T.hover;'
    $Text = Replace-Anchor $Text $anchor 'const C1=e=>!!e.T&&!!e.T.vehicle&&"mech"!==e.T.vehicle&&!e.T.hover&&!/^cw_/.test(e.T.pkey||e.T.key||"");'
    $anchor = 'let En=rn.field;'
    $Text = Replace-Anchor $Text $anchor 'let En=rn.field;Object.assign(rn,{cw_geonosis:{key:"cw_geonosis",name:"GEONOSIS WASTES",era:"modern",biome:"desert",trees:.15,cover:1,craters:.8,pond:0,road:0,ruin:0,rocks:34,tufts:.15,fog:"#c48a5e",ffa:[3,4],blurb:"GEONOSIS: RED ROCK, BOULDERS AND SHELL HOLES UNDER A DUSTY SKY."},cw_felucia:{key:"cw_felucia",name:"FELUCIA JUNGLE",era:"modern",biome:"alien",trees:1,cover:.6,craters:.15,pond:1,road:0,ruin:0,rocks:6,tufts:1.8,fog:"#7a86b0",ffa:[3,4],blurb:"FELUCIA: GIANT FUNGI AND CRYSTALS, THICK UNDERGROWTH AND A STILL POOL."},cw_space_deathstar:{key:"cw_space_deathstar",name:"DEATH STAR ORBIT",era:"modern",biome:"space",trees:0,cover:0,craters:0,pond:0,road:0,ruin:0,rocks:0,tufts:0,minSz:"h",fog:"#070914",blurb:"OUTER SPACE: OPEN VOID FOR THE FLEETS. NO TRENCHES, NO HILLS, NO COVER.",fit:e=>e.every(e=>e&&/^cw_(rebels|empire)$/.test(e.src||e.key))},cw_space_ice:{key:"cw_space_ice",name:"ICE WORLD ORBIT",era:"modern",biome:"space",trees:0,cover:0,craters:0,pond:0,road:0,ruin:0,rocks:0,tufts:0,minSz:"h",fog:"#070914",blurb:"OUTER SPACE: OPEN VOID FOR THE FLEETS. NO TRENCHES, NO HILLS, NO COVER.",fit:e=>e.every(e=>e&&/^cw_(rebels|empire)$/.test(e.src||e.key))},cw_space_desert:{key:"cw_space_desert",name:"DESERT WORLD ORBIT",era:"modern",biome:"space",trees:0,cover:0,craters:0,pond:0,road:0,ruin:0,rocks:0,tufts:0,minSz:"h",fog:"#070914",blurb:"OUTER SPACE: OPEN VOID FOR THE FLEETS. NO TRENCHES, NO HILLS, NO COVER.",fit:e=>e.every(e=>e&&/^cw_(rebels|empire)$/.test(e.src||e.key))},cw_space:{key:"cw_space",name:"OUTER SPACE",era:"modern",biome:"space",trees:0,cover:0,craters:0,pond:0,road:0,ruin:0,rocks:0,tufts:0,minSz:"h",fog:"#070914",blurb:"OUTER SPACE: OPEN VOID FOR THE FLEETS. NO TRENCHES, NO HILLS, NO COVER.",fit:e=>e.every(e=>e&&/^cw_(rebels|empire)$/.test(e.src||e.key))}});'
    $anchor = 'aI.k=rI();'
    $Text = Replace-Anchor $Text $anchor 'aI.k=rI();window.__cwSpace="space"===aI.k,window.__cwSpaceKey=En&&En.key;'
    $anchor = '"victory"!==A5.phase&&"fade"!==A5.phase||(n=44)}const a="duel"===Hb.dm&&!Hb.manual,'
    $Text = Replace-Anchor $Text $anchor '"victory"!==A5.phase&&"fade"!==A5.phase||(n=44)}if(window.__cwSpace&&!Hb.manual&&("fight"===A5.phase||"deploy"===A5.phase)){const cwv=cloneWars.fleetView(cU);cwv&&(t=cwv[0],A=cwv[1],n=cwv[2])}const a="duel"===Hb.dm&&!Hb.manual,'
    $anchor = 'if(!n.ram){const o=function(e,t,A,n,a,o){'
    $Text = Replace-Anchor $Text $anchor 'if(!n.ram&&!/^cw_/.test(n.pkey||n.key||"")){const o=function(e,t,A,n,a,o){'
    $anchor = 'function Qb(e,t,A,n,a){if(Hb.manual)return;'
    $Text = Replace-Anchor $Text $anchor 'function Qb(e,t,A,n,a){if(Hb.manual||window.__cwSpace)return;'
    $anchor = 'o=I,s=Hle[a],r=n?n[1]%s.length:D.peek(a,s.length);'
    $Text = Replace-Anchor $Text $anchor 'o=I,s=Hle[a],r=N&&s.some(x=>x.includes("smm_hype-seed990101"))?s.findIndex(x=>x.includes("smm_hype-seed990101")):n?n[1]%s.length:D.peek(a,s.length);'
    $anchor = 'e&&(J=new e,"running"===J.state&&J.suspend())'
    $Text = Replace-Anchor $Text $anchor 'J=window.__cwStartupMusic?.context??null,J||e&&(J=new e,"running"===J.state&&J.suspend())'
    $anchor = 'n=t.currentTime+.5},feed(e){s=e}'
    $startupHandoff = 'const startup=window.__cwStartupMusic,trackIndex=startup?Hle.hype.indexOf(startup.file):-1;if(trackIndex>=0&&startup.context===t){delete window.__cwStartupMusic;startup.handoff(A);O=!0;startup.track.then(track=>{O=!1;if(track&&track.end>t.currentTime){S=track;H="hype";u.push(["hype",trackIndex]);yle(void 0!==Dle&&Dle.hype?Dle.hype[trackIndex]:"hype-"+(trackIndex+1))}else B(t.currentTime)})}'
    $Text = Replace-Anchor $Text $anchor ('n=t.currentTime+.5},feed(e){s=e},cwStartup(){' + $startupHandoff + '}')
    if (Test-Path -LiteralPath (Join-Path $repoRoot 'intro\hero.jpg')) {
      $picture = Join-Path $repoRoot 'intro\hero.jpg'
      $style = '<style>#cwIntro{position:fixed;inset:0;z-index:99999;background:#000;overflow:hidden;pointer-events:none;animation:cwFallback 1s ease 14s forwards}#cwIntro img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;opacity:0}#cwIntro .cwMain{opacity:1;animation:cwIn 1.4s ease forwards}#cwIntro .cwSlide{object-fit:cover;filter:brightness(.42) saturate(.8);animation:cwSlide 8.4s linear infinite}#cwIntro::after{content:"";position:absolute;inset:0;background:#000;opacity:0}#cwIntro.leave{animation:cwReveal 2.8s ease-in-out .9s forwards}#cwIntro.leave::after{animation:cwShade .9s ease-in-out forwards}@keyframes cwOut{to{opacity:0}}@keyframes cwShade{to{opacity:1}}#cwIntro.leave .cwSlide{animation-play-state:paused}@keyframes cwIn{from{opacity:0;transform:scale(1.04)}to{opacity:1;transform:scale(1)}}@keyframes cwSlide{0%{opacity:0;transform:scale(1)}4.7%{opacity:1}16.7%{opacity:1}21.4%{opacity:0;transform:scale(1.06)}100%{opacity:0}}@keyframes cwFallback{to{opacity:0;visibility:hidden}}@keyframes cwReveal{to{opacity:0;visibility:hidden}}</style>'
      $asData = { param($file) 'data:image/jpeg;base64,' + [Convert]::ToBase64String([IO.File]::ReadAllBytes($file)) }
      $shots = '<img class="cwMain" alt="" src="' + (& $asData $picture) + '">'
      $delays = @('1.4s', '2.8s', '4.2s', '5.6s', '7s', '8.4s')
      for ($i = 0; $i -lt $delays.Count; $i++) {
        $slide = Join-Path $repoRoot ('intro\slide' + ($i + 1) + '.jpg')
        if (Test-Path -LiteralPath $slide) { $shots += '<img class="cwSlide" alt="" style="animation-delay:' + $delays[$i] + '" src="' + (& $asData $slide) + '">' }
      }
      $intro = $style + '<div id="cwIntro">' + $shots + '</div><script>' + $startupSource + '</script>'
      $anchor = '<body class="booting">'
      $Text = Replace-Anchor $Text $anchor ($anchor + $intro)
    }
    $anchor = 'function*L6(e){A5.vHeld=0,'
    $Text = Replace-Anchor $Text $anchor 'function*L6(e){cloneWars.fleetRule(w5,xt,"undefined"!=typeof Ppe&&Ppe.open);A5.vHeld=0,'
    $anchor = 'if(t.fly||t.T.hover||t.T.glide)return A[n]=s,'
    $Text = Replace-Anchor $Text $anchor 'if(window.__cwSpace)return A[n]=s,A[n+1]=A[n+2]=0,void(A[n+3]=0);if(t.fly||t.T.hover||t.T.glide)return A[n]=s,'
    $anchor = 'function Uu(e,t){const A=t-Lu.cz;let n=1.6+'
    $Text = Replace-Anchor $Text $anchor 'function Uu(e,t){if(window.__cwSpace)return 1.3;const A=t-Lu.cz;let n=1.6+'
    $anchor = 'if(!w5.dig)return sZt.call(this,e);'
    $Text = Replace-Anchor $Text $anchor 'if(!w5.dig||"space"===aI.k)return sZt.call(this,e);'
    $anchor = 'const n=Xbe[e.T.mbt?"mbt":e.T.vehicle]||Xbe.tank;'
    $Text = Replace-Anchor $Text $anchor 'const n=/^cw_/.test(e.T.pkey||e.T.key||"")?{t:1.2,acc:1.4,tr:2.4}:Xbe[e.T.mbt?"mbt":e.T.vehicle]||Xbe.tank;'
    $anchor = 't.sev.hd||t.T.vehicle||t.T.beast||t.T.big||t.fly&&"bats"===t.kind||(t.severHead(c,d),t.hp=0)'
    $Text = Replace-Anchor $Text $anchor 't.sev.hd||t.T.vehicle||t.T.beast||t.T.big||"cw_super_droid"===(t.T.pkey||t.T.key)||t.fly&&"bats"===t.kind||(t.severHead(c,d),t.hp=0)'
    $anchor = 'window.__dbg.knobs={grade:vp,lod:BVe,grass:e=>qVe=e,fit:Sae};'
    $tactics = 'void 0;const cloneWarsForce=cloneWars.installTactics(CU,()=>A5,WB,o9,()=>1,S=>S===(CQe[X$e.on?X$e.me:0]&&CQe[X$e.on?X$e.me:0].u)||!!S.fireFlee||S.morS==="broken",()=>cU,()=>(CQe[X$e.on?X$e.me:0]&&CQe[X$e.on?X$e.me:0].u),(S,v,c,k)=>{const ink=M$({bolt:c});mN(v.x,v.y+1,v.z,ink.c,2.4,.25,5);if(k==="lightning"){for(let i=1;i<=6;i++){const f=i/7;dp(S.x+(v.x-S.x)*f,S.y+1.25+(v.y-S.y)*f,S.z+(v.z-S.z)*f,Math.cos(i*2.4)*.7,.3,Math.sin(i*2.4)*.7,.14,i%2?ink.c:ink.l,.24,2)}Cle.at("ehit",v.x,v.y+1,v.z,.45,.6)}},yu,(v,dx,dz)=>{v.vx+=dx;v.vz+=dz});const cloneWarsSolve=CU.prototype.solve;CU.prototype.solve=function(){const r=cloneWarsSolve.call(this);cloneWars.poseDroidAndGuard(this,A5.t);return r;};cloneWars.installDebris(CU,(k,r,f)=>{if(!XR[k]){tu(k,r,.3,()=>{const l=Rs(Ts);f((x,y,c)=>Ss(l,x,y,1,1,c,!1));Os(l)});XR[k].cwPart=1}},(k,sc,p,vx,vy,vz,spin)=>fW(k,sc,p,vx,vy,vz,spin,null,null),()=>"space"===aI.k);cloneWars.installFlight(CU,()=>A5,()=>cU,()=>({x:mu,z:fu,cz:Lu.cz}),()=>(CQe[X$e.on?X$e.me:0]&&CQe[X$e.on?X$e.me:0].u),(S,x,y,z,vx,vy,vz,w)=>{WW(S,"ball",x,y,z,vx,vy,vz,w.dmg);const s=bW[bW.length-1];s&&s.sh===S&&(s.tr=!0,s.plasma=!0,s.ox=s.oy=s.oz=0);Cle.at(w.sound,x,y,z,.6,.5)},vt);'
    return (Replace-Anchor $Text $anchor ($tactics + $anchor))
  }

  if ($Text.Contains('window.__dbg.knobs={grade:Up,lod:AWe,grass:e=>pWe=e,fit:Rne};')) {
    $anchor = 'for(const Uyt in kA){const Byt=xt[Uyt];'
    $Text = Replace-Anchor $Text $anchor ($modSource + [char]10 + 'cloneWars.registerArmies(xt,vt,Wt);' + $anchor)

    $anchor = 'const CEe=["line","column","wedge","loose","horns","schiltron"],UEe=Object.keys(xt).filter(X)'
    $combat = 'const cloneWarsFlush=cloneWars.installCombat(fU,()=>e3,iW,Qv,(p,c,r)=>{const ink=vX({bolt:c});TN(p.x,p.y,p.z,ink.c,2.8,.18,r);for(let i=0;i<6;i++)ap(p.x,p.y,p.z,Math.cos(i*2.4)*2,1+i*.7,Math.sin(i*2.4)*2,.075,i%2?ink.c:ink.l,.22,2)});'
    $Text = Replace-Anchor $Text $anchor ('cloneWars.registerVisuals(AR,oR,zT,JT,ZT,IT,Ts,QR,uT,RT-1);' + $combat + $anchor)
    $anchor = 'draw(){const e=this.j,t=this.pal,A=this.dir,n=this.sev,a=this.G;qR=this.flash>0,v9=this.mel?.pw||this.rng?.pw||this.T.cwOff||this.T.cwSh?al(this):t,this.cwO=null;const o=$R,s=ol(this),r=hs(ls),i=hs(cs),E=hs(ds);'
    $Text = Replace-Anchor $Text $anchor ($anchor + 'if(cloneWars.drawMarcher(E,this,o,ns,Ts,e3.t)||cloneWars.drawDroideka(E,this,o,ns,Ts,e3.t)){us(E);return;}')
    $anchor = 't.band&&Ts(E,Ha(e.sB[0],e.eB[0],.3),Ha(e.sB[1],e.eB[1],.3),Ha(e.sB[0],e.eB[0],.65),Ha(e.sB[1],e.eB[1],.65),sR[a.body]||3,o(t.band),!1),'
    $Text = Replace-Anchor $Text $anchor ($anchor + 'cloneWars.drawGuardTrail(E,this,A,o,ns,e3.t),cloneWars.drawDamage(E,this,A,o,Ts,e3.t),')
    $anchor = 'case"skiff":case"slance":{const A=o(e.D&&e.D.palette&&e.D.palette.plasma'
    $Text = Replace-Anchor $Text $anchor 'case"skiff":case"slance":{if(cloneWars.isFighter(e)){D=cloneWars.paintFighter(d,S,o,a,e,e3.t),L=e.cwMuz2||L;break;}if(t.key==="cw_aat"||t.pkey==="cw_aat"){D=cloneWars.paintAat(d,T,S,O,M,o,a,n);n||cloneWars.tankEffects(S,o,a,e,e3.t);break;}const A=o(e.D&&e.D.palette&&e.D.palette.plasma'
    $anchor = 'const A$=.6,n$=e=>e.T&&"mech"===e.T.vehicle?t$[e.T.rig]||t$.std:null;'
    $Text = Replace-Anchor $Text $anchor ('cloneWars.registerVehicleRig(t$);' + $anchor)
    $anchor = 'us(d),us(h),us(T),e._muz=D,e._muz2=b'
    $Text = Replace-Anchor $Text $anchor ('"cw_atrt"===t.rig&&!a&&cloneWars.paintWalkerCockpit(T,I,s,y),' + $anchor)
    $anchor = 'case"act":this.updAct(e),this.act.A.missile&&XJe(this)&&CQe(this)?t=BQe(this)'
    $Text = Replace-Anchor $Text $anchor 'case"act":this.updAct(e),(t=cloneWars.fireMovement(this,e3.t))?t:this.act.A.missile&&XJe(this)&&CQe(this)?t=BQe(this)'
    $anchor = 'PT=this.clubKit;const i=XQe(this);'
    $Text = Replace-Anchor $Text $anchor 'PT=this.clubKit;const i=cloneWars.hasSaber(this)?1:XQe(this);'
    $anchor = 'finally{_a(),HYe.on&&('
    $Text = Replace-Anchor $Text $anchor 'finally{cloneWarsFlush();cloneWarsForce();_a(),HYe.on&&('
    $anchor = 'n[2];for(let A=0;A<(t.pellets||1);A++){let n=e.dx,a=e.dz,o=E;'
    $Text = Replace-Anchor $Text $anchor 'n[2],cw=cloneWars.beginSalvo(this);for(let A=0;A<(cw?cw.length:t.pellets||1);A++){let n=e.dx,a=e.dz,o=E;'
    $anchor = 'iW(this,"ball",l,c,d,n*i,o,a*i,t.dmg,t,e.precision);const s=Qv[Qv.length-1];s&&s.sh===this&&(this.muzzleWorld(),s.ox=iU[0]-l,'
    $Text = Replace-Anchor $Text $anchor 'iW(this,"ball",cw?cw[A][0]:l,cw?cw[A][1]:c,cw?cw[A][2]:d,n*i,o,a*i,cw&&cw.length===2?t.dmg.map(d=>d*.72):t.dmg,t,e.precision);const s=Qv[Qv.length-1];s&&s.sh===this&&(this.muzzleWorld(),s.ox=cw?0:iU[0]-l,'
    $anchor = 'Math.min(a.plasma?4.5:5.5,(a.t-(a.rt||0))*s),1,!!a.plasma&&2,c)'
    $Text = Replace-Anchor $Text $anchor 'Math.min(a.plasma?(cloneWars.heavyBolt(a)?6.4:4.5):5.5,(a.t-(a.rt||0))*s),cloneWars.heavyBolt(a)?1.35:1,!!a.plasma&&(cloneWars.heavyBolt(a)?3:2),c)'
    $anchor = 'case"sword":GT(e,-3,0,1,0,2,s("#4a3020"))'
    $Text = Replace-Anchor $Text $anchor ('case"cw_jedi_blade":case"cw_sith_blade":cloneWars.drawBlade(e,t,s,GT);break;' + $anchor)
    $anchor = '"modern","horror","fantasy","scifi","misc"],yEe=300'
    $Text = Replace-Anchor $Text $anchor '"modern","horror","fantasy","scifi","star wars","force heroes","vehicles","space fleet","misc"],yEe=300'
    $anchor = 'Ale=e=>e.custom?"custom":tle[e.key]||e.era||"medieval";'
    $Text = Replace-Anchor $Text $anchor 'Ale=e=>cloneWars.armoryTab(e.key)||(e.custom?"custom":tle[e.key]||e.era||"medieval");'
    $anchor = 'const rce=e=>sa(e,xt[e],cit(e)),ice=["custom","workshop",...na.map(e=>e.k),"other"]'
    $Text = Replace-Anchor $Text $anchor 'const rce=e=>cloneWars.armoryTab(e)||sa(e,xt[e],cit(e)),ice=["custom","workshop","star wars","force heroes","vehicles","space fleet",...na.map(e=>e.k),"other"]'
    $anchor = '"volcanic","alien","tech"],qp={k:"temperate"}'
    $Text = Replace-Anchor $Text $anchor '"volcanic","alien","tech","space"],qp={k:"temperate"}'
    $anchor = 'tech:N("TECH")},Tde='
    $Text = Replace-Anchor $Text $anchor 'tech:N("TECH"),space:N("SPACE")},Tde='
    $anchor = 'tech:"TECH"},Yme='
    $Text = Replace-Anchor $Text $anchor 'tech:"TECH",space:"SPACE"},Yme='
    $anchor = 'tech:N("TECH")}[t]'
    $Text = Replace-Anchor $Text $anchor 'tech:N("TECH"),space:N("SPACE")}[t]'
    $anchor = 'hedge:[.8,.84,.9],tree:8}}'
    $Text = Replace-Anchor $Text $anchor 'hedge:[.8,.84,.9],tree:8},space:{haze:["#070914",.92],rocks:0,rock:"#3a3d52"}}'
    $anchor = 'xu={volcanic:['
    $Text = Replace-Anchor $Text $anchor 'xu={space:["#1a1e36","#222745","#151930","#2b3154","#1e2240","#252b4a"],volcanic:['
    $anchor = 'const r=qp.k;if("temperate"===r||"arctic"===r)return e;'
    $Text = Replace-Anchor $Text $anchor 'const r=qp.k;if("space"===r){const sm=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},h=Math.abs(43758.5453*Math.sin(12.9898*Math.floor(2.5*t)+78.233*Math.floor(2.5*A)))%1,q=pu(.035*t+5,.035*A+9),w=pu(.02*t+31,.02*A+17);if(h>.994)return h>.998?[236,242,255]:[150,170,220];return[8+46*sm(.55,.8,w)|0,10+12*sm(.5,.75,q)|0,24+52*sm(.45,.8,q)|0]}if("temperate"===r||"arctic"===r)return e;'
    $anchor = 'function OI(e){const t=qp.k,'
    $Text = Replace-Anchor $Text $anchor 'function OI(e){if("space"===qp.k)return[];const t=qp.k,'
    $anchor = 'if(A.rest)continue;A.t+=e,A.vy-=Sa*e,'
    $Text = Replace-Anchor $Text $anchor 'if(A.rest)continue;if(A.S&&A.S.cwPart&&"space"===qp.k){cloneWars.drift(A,e,Hu(A.x,A.z));continue}A.t+=e,A.vy-=Sa*e,'
    $anchor = 't.dirty=!1,t.rdOwe=!1,t.rdF=qve,!t.alive&&t.settled&&(t.frozen=!0)'
    $Text = Replace-Anchor $Text $anchor 't.dirty=!!t.cwAnim,t.rdOwe=!1,t.rdF=qve,!t.alive&&t.settled&&!t.cwAnim&&(t.frozen=!0)'
    $anchor = 'ALe=e=>!(!e.T||!e.T.hover),'
    $Text = Replace-Anchor $Text $anchor 'ALe=e=>!(!e.T||!e.T.hover||/^cw_/.test(e.T.pkey||e.T.key||"")),'
    $anchor = 'return(ALe(this)||nLe(this))&&this.alive'
    $Text = Replace-Anchor $Text $anchor 'return(ALe(this)||nLe(this)||this.T&&this.T.hover)&&this.alive'
    $anchor = 'function XZ(e,t){if(e.mflash='
    $Text = Replace-Anchor $Text $anchor 'function XZ(e,t){if(/^cw_/.test(e.T.pkey||e.T.key||"")&&!e.T.hover&&"mech"!==e.T.vehicle)return cloneWars.driveArmor(e,t,Hu,nU,e3.phase);if(e.mflash='
    $anchor = 'const bS=new e.Scene;bS.matrixAutoUpdate=!1;'
    $Text = Replace-Anchor $Text $anchor 'const bS=new e.Scene;bS.matrixAutoUpdate=!1;window.__cwThree=e;'
    $anchor = 'MS.lost||Cp.render();'
    $Text = Replace-Anchor $Text $anchor 'cloneWars.spaceSky(window.__cwThree,bS,LS,!!window.__cwSpace,performance.now()/1e3,window.__cwSpaceKey);MS.lost||Cp.render();'
    $anchor = 'if(En&&En.edit)return En.edit.z;'
    $Text = Replace-Anchor $Text $anchor 'if(En&&En.edit)return En.edit.z;if(En&&"space"===En.biome)return"l";'
    $anchor = 'const z_=e=>!!e.T&&!!e.T.vehicle&&"mech"!==e.T.vehicle&&!e.T.hover;'
    $Text = Replace-Anchor $Text $anchor 'const z_=e=>!!e.T&&!!e.T.vehicle&&"mech"!==e.T.vehicle&&!e.T.hover&&!/^cw_/.test(e.T.pkey||e.T.key||"");'
    $anchor = 'let En=rn.field;'
    $Text = Replace-Anchor $Text $anchor 'let En=rn.field;Object.assign(rn,{cw_geonosis:{key:"cw_geonosis",name:"GEONOSIS WASTES",era:"modern",biome:"desert",trees:.15,cover:1,craters:.8,pond:0,road:0,ruin:0,rocks:34,tufts:.15,fog:"#c48a5e",ffa:[3,4],blurb:"GEONOSIS: RED ROCK, BOULDERS AND SHELL HOLES UNDER A DUSTY SKY."},cw_felucia:{key:"cw_felucia",name:"FELUCIA JUNGLE",era:"modern",biome:"alien",trees:1,cover:.6,craters:.15,pond:1,road:0,ruin:0,rocks:6,tufts:1.8,fog:"#7a86b0",ffa:[3,4],blurb:"FELUCIA: GIANT FUNGI AND CRYSTALS, THICK UNDERGROWTH AND A STILL POOL."},cw_space_deathstar:{key:"cw_space_deathstar",name:"DEATH STAR ORBIT",era:"modern",biome:"space",trees:0,cover:0,craters:0,pond:0,road:0,ruin:0,rocks:0,tufts:0,minSz:"h",fog:"#070914",blurb:"OUTER SPACE: OPEN VOID FOR THE FLEETS. NO TRENCHES, NO HILLS, NO COVER.",fit:e=>e.every(e=>e&&/^cw_(rebels|empire)$/.test(e.src||e.key))},cw_space_ice:{key:"cw_space_ice",name:"ICE WORLD ORBIT",era:"modern",biome:"space",trees:0,cover:0,craters:0,pond:0,road:0,ruin:0,rocks:0,tufts:0,minSz:"h",fog:"#070914",blurb:"OUTER SPACE: OPEN VOID FOR THE FLEETS. NO TRENCHES, NO HILLS, NO COVER.",fit:e=>e.every(e=>e&&/^cw_(rebels|empire)$/.test(e.src||e.key))},cw_space_desert:{key:"cw_space_desert",name:"DESERT WORLD ORBIT",era:"modern",biome:"space",trees:0,cover:0,craters:0,pond:0,road:0,ruin:0,rocks:0,tufts:0,minSz:"h",fog:"#070914",blurb:"OUTER SPACE: OPEN VOID FOR THE FLEETS. NO TRENCHES, NO HILLS, NO COVER.",fit:e=>e.every(e=>e&&/^cw_(rebels|empire)$/.test(e.src||e.key))},cw_space:{key:"cw_space",name:"OUTER SPACE",era:"modern",biome:"space",trees:0,cover:0,craters:0,pond:0,road:0,ruin:0,rocks:0,tufts:0,minSz:"h",fog:"#070914",blurb:"OUTER SPACE: OPEN VOID FOR THE FLEETS. NO TRENCHES, NO HILLS, NO COVER.",fit:e=>e.every(e=>e&&/^cw_(rebels|empire)$/.test(e.src||e.key))}});'
    $anchor = 'qp.k=_p();'
    $Text = Replace-Anchor $Text $anchor 'qp.k=_p();window.__cwSpace="space"===qp.k,window.__cwSpaceKey=En&&En.key;'
    $anchor = '"victory"!==e3.phase&&"fade"!==e3.phase||(n=44)}const a="duel"===Ob.dm&&!Ob.manual,'
    $Text = Replace-Anchor $Text $anchor '"victory"!==e3.phase&&"fade"!==e3.phase||(n=44)}if(window.__cwSpace&&!Ob.manual&&("fight"===e3.phase||"deploy"===e3.phase)){const cwv=cloneWars.fleetView(nU);cwv&&(t=cwv[0],A=cwv[1],n=cwv[2])}const a="duel"===Ob.dm&&!Ob.manual,'
    $anchor = 'if(!n.ram){const o=function(e,t,A,n,a,o){'
    $Text = Replace-Anchor $Text $anchor 'if(!n.ram&&!/^cw_/.test(n.pkey||n.key||"")){const o=function(e,t,A,n,a,o){'
    $anchor = 'function Wb(e,t,A,n,a){if(Ob.manual)return;'
    $Text = Replace-Anchor $Text $anchor 'function Wb(e,t,A,n,a){if(Ob.manual||window.__cwSpace)return;'
    $anchor = 'o=I,s=aEe[a],r=n?n[1]%s.length:D.peek(a,s.length);'
    $Text = Replace-Anchor $Text $anchor 'o=I,s=aEe[a],r=N&&s.some(x=>x.includes("smm_hype-seed990101"))?s.findIndex(x=>x.includes("smm_hype-seed990101")):n?n[1]%s.length:D.peek(a,s.length);'
    $anchor = 'e&&(J=new e,"running"===J.state&&J.suspend())'
    $Text = Replace-Anchor $Text $anchor 'J=window.__cwStartupMusic?.context??null,J||e&&(J=new e,"running"===J.state&&J.suspend())'
    $anchor = 'n=t.currentTime+.5},feed(e){s=e}'
    $startupHandoff = 'const startup=window.__cwStartupMusic,trackIndex=startup?aEe.hype.indexOf(startup.file):-1;if(trackIndex>=0&&startup.context===t){delete window.__cwStartupMusic;startup.handoff(A);O=!0;startup.track.then(track=>{O=!1;if(track&&track.end>t.currentTime){S=track;H="hype";u.push(["hype",trackIndex]);dEe(void 0!==oEe&&oEe.hype?oEe.hype[trackIndex]:"hype-"+(trackIndex+1))}else B(t.currentTime)})}'
    $Text = Replace-Anchor $Text $anchor ('n=t.currentTime+.5},feed(e){s=e},cwStartup(){' + $startupHandoff + '}')
    if (Test-Path -LiteralPath (Join-Path $repoRoot 'intro\hero.jpg')) {
      $picture = Join-Path $repoRoot 'intro\hero.jpg'
      $style = '<style>#cwIntro{position:fixed;inset:0;z-index:99999;background:#000;overflow:hidden;pointer-events:none;animation:cwFallback 1s ease 14s forwards}#cwIntro img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;opacity:0}#cwIntro .cwMain{opacity:1;animation:cwIn 1.4s ease forwards}#cwIntro .cwSlide{object-fit:cover;filter:brightness(.42) saturate(.8);animation:cwSlide 8.4s linear infinite}#cwIntro::after{content:"";position:absolute;inset:0;background:#000;opacity:0}#cwIntro.leave{animation:cwReveal 2.8s ease-in-out .9s forwards}#cwIntro.leave::after{animation:cwShade .9s ease-in-out forwards}@keyframes cwOut{to{opacity:0}}@keyframes cwShade{to{opacity:1}}#cwIntro.leave .cwSlide{animation-play-state:paused}@keyframes cwIn{from{opacity:0;transform:scale(1.04)}to{opacity:1;transform:scale(1)}}@keyframes cwSlide{0%{opacity:0;transform:scale(1)}4.7%{opacity:1}16.7%{opacity:1}21.4%{opacity:0;transform:scale(1.06)}100%{opacity:0}}@keyframes cwFallback{to{opacity:0;visibility:hidden}}@keyframes cwReveal{to{opacity:0;visibility:hidden}}</style>'
      $asData = { param($file) 'data:image/jpeg;base64,' + [Convert]::ToBase64String([IO.File]::ReadAllBytes($file)) }
      $shots = '<img class="cwMain" alt="" src="' + (& $asData $picture) + '">'
      $delays = @('1.4s', '2.8s', '4.2s', '5.6s', '7s', '8.4s')
      for ($i = 0; $i -lt $delays.Count; $i++) {
        $slide = Join-Path $repoRoot ('intro\slide' + ($i + 1) + '.jpg')
        if (Test-Path -LiteralPath $slide) { $shots += '<img class="cwSlide" alt="" style="animation-delay:' + $delays[$i] + '" src="' + (& $asData $slide) + '">' }
      }
      $intro = $style + '<div id="cwIntro">' + $shots + '</div><script>' + $startupSource + '</script>'
      $anchor = '<body class="booting">'
      $Text = Replace-Anchor $Text $anchor ($anchor + $intro)
    }
    $anchor = 'function*D5(e){e3.vHeld=0,'
    $Text = Replace-Anchor $Text $anchor 'function*D5(e){cloneWars.fleetRule(B3,xt,"undefined"!=typeof TOe&&TOe.open);e3.vHeld=0,'
    $anchor = 'if(t.fly||t.T.hover||t.T.glide)return A[n]=s,'
    $Text = Replace-Anchor $Text $anchor 'if(window.__cwSpace)return A[n]=s,A[n+1]=A[n+2]=0,void(A[n+3]=0);if(t.fly||t.T.hover||t.T.glide)return A[n]=s,'
    $anchor = 'function gu(e,t){const A=t-Nu.cz;let n=1.6+'
    $Text = Replace-Anchor $Text $anchor 'function gu(e,t){if(window.__cwSpace)return 1.3;const A=t-Nu.cz;let n=1.6+'
    $anchor = 'if(!B3.dig)return njt.call(this,e);'
    $Text = Replace-Anchor $Text $anchor 'if(!B3.dig||"space"===qp.k)return njt.call(this,e);'
    $anchor = 'const n=mDe[e.T.mbt?"mbt":e.T.vehicle]||mDe.tank;'
    $Text = Replace-Anchor $Text $anchor 'const n=/^cw_/.test(e.T.pkey||e.T.key||"")?{t:1.2,acc:1.4,tr:2.4}:mDe[e.T.mbt?"mbt":e.T.vehicle]||mDe.tank;'
    $anchor = 't.sev.hd||t.T.vehicle||t.T.beast||t.T.big||t.fly&&"bats"===t.kind||(t.severHead(c,d),t.hp=0)'
    $Text = Replace-Anchor $Text $anchor 't.sev.hd||t.T.vehicle||t.T.beast||t.T.big||"cw_super_droid"===(t.T.pkey||t.T.key)||t.fly&&"bats"===t.kind||(t.severHead(c,d),t.hp=0)'
    $anchor = 'window.__dbg.knobs={grade:Up,lod:AWe,grass:e=>pWe=e,fit:Rne};'
    $tactics = 'void 0;const cloneWarsForce=cloneWars.installTactics(fU,()=>e3,BB,n8,()=>1,S=>S===(ZJe[jqe.on?jqe.me:0]&&ZJe[jqe.on?jqe.me:0].u)||!!S.fireFlee||S.morS==="broken",()=>nU,()=>(ZJe[jqe.on?jqe.me:0]&&ZJe[jqe.on?jqe.me:0].u),(S,v,c,k)=>{const ink=vX({bolt:c});TN(v.x,v.y+1,v.z,ink.c,2.4,.25,5);if(k==="lightning"){for(let i=1;i<=6;i++){const f=i/7;ap(S.x+(v.x-S.x)*f,S.y+1.25+(v.y-S.y)*f,S.z+(v.z-S.z)*f,Math.cos(i*2.4)*.7,.3,Math.sin(i*2.4)*.7,.14,i%2?ink.c:ink.l,.24,2)}EEe.at("ehit",v.x,v.y+1,v.z,.45,.6)}},Hu,(v,dx,dz)=>{v.vx+=dx;v.vz+=dz});const cloneWarsSolve=fU.prototype.solve;fU.prototype.solve=function(){const r=cloneWarsSolve.call(this);cloneWars.poseDroidAndGuard(this,e3.t);return r;};cloneWars.installDebris(fU,(k,r,f)=>{if(!YR[k]){JR(k,r,.3,()=>{const l=hs(ds);f((x,y,c)=>Ts(l,x,y,1,1,c,!1));us(l)});YR[k].cwPart=1}},(k,sc,p,vx,vy,vz,spin)=>Kv(k,sc,p,vx,vy,vz,spin,null,null),()=>"space"===qp.k);cloneWars.installFlight(fU,()=>e3,()=>nU,()=>({x:Tu,z:Ru,cz:Nu.cz}),()=>(ZJe[jqe.on?jqe.me:0]&&ZJe[jqe.on?jqe.me:0].u),(S,x,y,z,vx,vy,vz,w)=>{iW(S,"ball",x,y,z,vx,vy,vz,w.dmg);const s=Qv[Qv.length-1];s&&s.sh===S&&(s.tr=!0,s.plasma=!0,s.ox=s.oy=s.oz=0);EEe.at(w.sound,x,y,z,.6,.5)},vt);'
    return (Replace-Anchor $Text $anchor ($tactics + $anchor))
  }

  if ($Text.Contains('window.__dbg.knobs={grade:gO,lod:MPe,grass:e=>YPe=e,fit:_7};')) {
    $anchor = 'for(const mbt in LA){const fbt=xt[mbt];'
    $Text = Replace-Anchor $Text $anchor ($modSource + [char]10 + 'cloneWars.registerArmies(xt,vt,Wt);' + $anchor)

    $anchor = 'const rse=["line","column","wedge","loose","horns","schiltron"],ise=Object.keys(xt).filter(X)'
    $combat = 'const cloneWarsFlush=cloneWars.installCombat(zk,()=>v0,mF,TF,(p,c,r)=>{const ink=yQ({bolt:c});sI(p.x,p.y,p.z,ink.c,2.8,.18,r);for(let i=0;i<6;i++)qu(p.x,p.y,p.z,Math.cos(i*2.4)*2,1+i*.7,Math.sin(i*2.4)*2,.075,i%2?ink.c:ink.l,.22,2)});'
    $Text = Replace-Anchor $Text $anchor ('cloneWars.registerVisuals(qd,_d,vd,Wd,Vd,Td,Es,VT,ld,Ed-1);' + $combat + $anchor)
    $anchor = 'draw(){const e=this.j,t=this.pal,A=this.dir,n=this.sev,a=this.G;var o;YT=this.flash>0,I6=this.mel?.pw||this.rng?.pw||this.T.cwOff||this.T.cwSh?(o=this,xE.u===o?o.pal:VE(o).colors):t,this.cwO=null;const s=jT,r=YE(this),i=rs(as),E=rs(os),l=rs(ss);'
    $Text = Replace-Anchor $Text $anchor ($anchor + 'if(cloneWars.drawMarcher(E,this,s,is,Es,v0.t)||cloneWars.drawDroideka(E,this,s,is,Es,v0.t)){ls(E);return;}')
    $anchor = 't.band&&is(l,Ia(e.sB[0],e.eB[0],.3),Ia(e.sB[1],e.eB[1],.3),Ia(e.sB[0],e.eB[0],.65),Ia(e.sB[1],e.eB[1],.65),eT[a.body]||3,s(t.band),!1),'
    $Text = Replace-Anchor $Text $anchor ($anchor + 'cloneWars.drawGuardTrail(E,this,A,s,is,v0.t),cloneWars.drawDamage(E,this,A,s,Es,v0.t),')
    $anchor = 'case"skiff":case"slance":{const A=o(e.D&&e.D.palette&&e.D.palette.plasma'
    $Text = Replace-Anchor $Text $anchor 'case"skiff":case"slance":{if(cloneWars.isFighter(e)){D=cloneWars.paintFighter(d,S,o,a,e,v0.t),L=e.cwMuz2||L;break;}if(t.key==="cw_aat"||t.pkey==="cw_aat"){D=cloneWars.paintAat(d,T,S,O,M,o,a,n);n||cloneWars.tankEffects(S,o,a,e,v0.t);break;}const A=o(e.D&&e.D.palette&&e.D.palette.plasma'
    $anchor = 'const qQ=.6,XQ=e=>e.T&&"mech"===e.T.vehicle?QQ[e.T.rig]||QQ.std:null;'
    $Text = Replace-Anchor $Text $anchor ('cloneWars.registerVehicleRig(QQ);' + $anchor)
    $anchor = 'ls(h),ls(d),ls(T),e._muz=D,e._muz2=b'
    $Text = Replace-Anchor $Text $anchor ('"cw_atrt"===t.rig&&!a&&cloneWars.paintWalkerCockpit(T,I,s,y),' + $anchor)
    $anchor = 'case"act":this.updAct(e),this.act.A.missile&&yVe(this)&&$Ye(this)?t=eKe(this)'
    $Text = Replace-Anchor $Text $anchor 'case"act":this.updAct(e),(t=cloneWars.fireMovement(this,v0.t))?t:this.act.A.missile&&yVe(this)&&$Ye(this)?t=eKe(this)'
    $anchor = 'kd=this.clubKit;const o=OKe(this);'
    $Text = Replace-Anchor $Text $anchor 'kd=this.clubKit;const o=cloneWars.hasSaber(this)?1:OKe(this);'
    $anchor = 'finally{Ja(),Jxe.on&&('
    $Text = Replace-Anchor $Text $anchor 'finally{cloneWarsFlush();cloneWarsForce();Ja(),Jxe.on&&('
    $anchor = 'n[2];for(let A=0;A<(t.pellets||1);A++){let n=e.dx,a=e.dz,o=E;'
    $Text = Replace-Anchor $Text $anchor 'n[2],cw=cloneWars.beginSalvo(this);for(let A=0;A<(cw?cw.length:t.pellets||1);A++){let n=e.dx,a=e.dz,o=E;'
    $anchor = 'mF(this,"ball",l,c,h,n*i,o,a*i,t.dmg,t);const s=TF[TF.length-1];s&&s.sh===this&&(this.muzzleWorld(),s.ox=Uk[0]-l,s.oy=Uk[1]-c,s.oz=Uk[2]-h,'
    $Text = Replace-Anchor $Text $anchor 'mF(this,"ball",cw?cw[A][0]:l,cw?cw[A][1]:c,cw?cw[A][2]:h,n*i,o,a*i,cw&&cw.length===2?t.dmg.map(d=>d*.72):t.dmg,t);const s=TF[TF.length-1];s&&s.sh===this&&(this.muzzleWorld(),s.ox=cw?0:Uk[0]-l,s.oy=cw?0:Uk[1]-c,s.oz=cw?0:Uk[2]-h,'
    $anchor = 'Math.min(a.plasma?4.5:5.5,(a.t-(a.rt||0))*s),1,!!a.plasma&&2)'
    $Text = Replace-Anchor $Text $anchor 'Math.min(a.plasma?(cloneWars.heavyBolt(a)?6.4:4.5):5.5,(a.t-(a.rt||0))*s),cloneWars.heavyBolt(a)?1.35:1,!!a.plasma&&(cloneWars.heavyBolt(a)?3:2))'
    $anchor = 'case"sword":Cd(e,-3,0,1,0,2,s("#4a3020"))'
    $Text = Replace-Anchor $Text $anchor ('case"cw_jedi_blade":case"cw_sith_blade":cloneWars.drawBlade(e,t,s,Cd);break;' + $anchor)
    $anchor = '"modern","horror","fantasy","scifi","misc"],lse=300'
    $Text = Replace-Anchor $Text $anchor '"modern","horror","fantasy","scifi","star wars","force heroes","vehicles","space fleet","misc"],lse=300'
    $anchor = 'Use=e=>e.custom?"custom":Cse[e.key]||e.era||"medieval";'
    $Text = Replace-Anchor $Text $anchor 'Use=e=>cloneWars.armoryTab(e.key)||(e.custom?"custom":Cse[e.key]||e.era||"medieval");'
    $anchor = 'const Pre=e=>ea(e,xt[e],hAt(e)),Gre=["custom","workshop",...Xn.map(e=>e.k),"other"]'
    $Text = Replace-Anchor $Text $anchor 'const Pre=e=>cloneWars.armoryTab(e)||ea(e,xt[e],hAt(e)),Gre=["custom","workshop","star wars","force heroes","vehicles","space fleet",...Xn.map(e=>e.k),"other"]'
    $anchor = '"volcanic","alien","tech"],VO={k:"temperate"}'
    $Text = Replace-Anchor $Text $anchor '"volcanic","alien","tech","space"],VO={k:"temperate"}'
    $anchor = 'tech:N("TECH")},Wie='
    $Text = Replace-Anchor $Text $anchor 'tech:N("TECH"),space:N("SPACE")},Wie='
    $anchor = 'tech:"TECH"},pOe='
    $Text = Replace-Anchor $Text $anchor 'tech:"TECH",space:"SPACE"},pOe='
    $anchor = 'tech:N("TECH")}[t]'
    $Text = Replace-Anchor $Text $anchor 'tech:N("TECH"),space:N("SPACE")}[t]'
    $anchor = 'hedge:[.8,.84,.9],tree:8}}'
    $Text = Replace-Anchor $Text $anchor 'hedge:[.8,.84,.9],tree:8},space:{haze:["#070914",.92],rocks:0,rock:"#3a3d52"}}'
    $anchor = 'CR={volcanic:['
    $Text = Replace-Anchor $Text $anchor 'CR={space:["#1a1e36","#222745","#151930","#2b3154","#1e2240","#252b4a"],volcanic:['
    $anchor = 'const r=VO.k;if("temperate"===r||"arctic"===r)return e;'
    $Text = Replace-Anchor $Text $anchor 'const r=VO.k;if("space"===r){const sm=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},h=Math.abs(43758.5453*Math.sin(12.9898*Math.floor(2.5*t)+78.233*Math.floor(2.5*A)))%1,q=hR(.035*t+5,.035*A+9),w=hR(.02*t+31,.02*A+17);if(h>.994)return h>.998?[236,242,255]:[150,170,220];return[8+46*sm(.55,.8,w)|0,10+12*sm(.5,.75,q)|0,24+52*sm(.45,.8,q)|0]}if("temperate"===r||"arctic"===r)return e;'
    $anchor = 'function lp(e){const t=VO.k,'
    $Text = Replace-Anchor $Text $anchor 'function lp(e){if("space"===VO.k)return[];const t=VO.k,'
    $anchor = 'if(A.rest)continue;A.t+=e,A.vy-=ca*e,'
    $Text = Replace-Anchor $Text $anchor 'if(A.rest)continue;if(A.S&&A.S.cwPart&&"space"===VO.k){cloneWars.drift(A,e,pR(A.x,A.z));continue}A.t+=e,A.vy-=ca*e,'
    $anchor = 't.dirty=!1,t.rdOwe=!1,t.rdF=IPe,!t.alive&&t.settled&&(t.frozen=!0)'
    $Text = Replace-Anchor $Text $anchor 't.dirty=!!t.cwAnim,t.rdOwe=!1,t.rdF=IPe,!t.alive&&t.settled&&!t.cwAnim&&(t.frozen=!0)'
    $anchor = 'Mge=e=>!(!e.T||!e.T.hover),'
    $Text = Replace-Anchor $Text $anchor 'Mge=e=>!(!e.T||!e.T.hover||/^cw_/.test(e.T.pkey||e.T.key||"")),'
    $anchor = 'return(Mge(this)||Dge(this))&&this.alive'
    $Text = Replace-Anchor $Text $anchor 'return(Mge(this)||Dge(this)||this.T&&this.T.hover)&&this.alive'
    $anchor = 'function jz(e,t){if(e.mflash='
    $Text = Replace-Anchor $Text $anchor 'function jz(e,t){if(/^cw_/.test(e.T.pkey||e.T.key||"")&&!e.T.hover&&"mech"!==e.T.vehicle)return cloneWars.driveArmor(e,t,pR,Dk,v0.phase);if(e.mflash='
    $anchor = 'const NS=new e.Scene;NS.matrixAutoUpdate=!1;'
    $Text = Replace-Anchor $Text $anchor 'const NS=new e.Scene;NS.matrixAutoUpdate=!1;window.__cwThree=e;'
    $anchor = 'OS.lost||fO.render();'
    $Text = Replace-Anchor $Text $anchor 'cloneWars.spaceSky(window.__cwThree,NS,mS,!!window.__cwSpace,performance.now()/1e3,window.__cwSpaceKey);OS.lost||fO.render();'
    $anchor = 'if(rn&&rn.edit)return rn.edit.z;'
    $Text = Replace-Anchor $Text $anchor 'if(rn&&rn.edit)return rn.edit.z;if(rn&&"space"===rn.biome)return"l";'
    $anchor = 'const vX=e=>!!e.T&&!!e.T.vehicle&&"mech"!==e.T.vehicle&&!e.T.hover;'
    $Text = Replace-Anchor $Text $anchor 'const vX=e=>!!e.T&&!!e.T.vehicle&&"mech"!==e.T.vehicle&&!e.T.hover&&!/^cw_/.test(e.T.pkey||e.T.key||"");'
    $anchor = 'let rn=sn.field;'
    $Text = Replace-Anchor $Text $anchor 'let rn=sn.field;Object.assign(sn,{cw_geonosis:{key:"cw_geonosis",name:"GEONOSIS WASTES",era:"modern",biome:"desert",trees:.15,cover:1,craters:.8,pond:0,road:0,ruin:0,rocks:34,tufts:.15,fog:"#c48a5e",ffa:[3,4],blurb:"GEONOSIS: RED ROCK, BOULDERS AND SHELL HOLES UNDER A DUSTY SKY."},cw_felucia:{key:"cw_felucia",name:"FELUCIA JUNGLE",era:"modern",biome:"alien",trees:1,cover:.6,craters:.15,pond:1,road:0,ruin:0,rocks:6,tufts:1.8,fog:"#7a86b0",ffa:[3,4],blurb:"FELUCIA: GIANT FUNGI AND CRYSTALS, THICK UNDERGROWTH AND A STILL POOL."},cw_space_deathstar:{key:"cw_space_deathstar",name:"DEATH STAR ORBIT",era:"modern",biome:"space",trees:0,cover:0,craters:0,pond:0,road:0,ruin:0,rocks:0,tufts:0,minSz:"h",fog:"#070914",blurb:"OUTER SPACE: OPEN VOID FOR THE FLEETS. NO TRENCHES, NO HILLS, NO COVER.",fit:e=>e.every(e=>e&&/^cw_(rebels|empire)$/.test(e.src||e.key))},cw_space_ice:{key:"cw_space_ice",name:"ICE WORLD ORBIT",era:"modern",biome:"space",trees:0,cover:0,craters:0,pond:0,road:0,ruin:0,rocks:0,tufts:0,minSz:"h",fog:"#070914",blurb:"OUTER SPACE: OPEN VOID FOR THE FLEETS. NO TRENCHES, NO HILLS, NO COVER.",fit:e=>e.every(e=>e&&/^cw_(rebels|empire)$/.test(e.src||e.key))},cw_space_desert:{key:"cw_space_desert",name:"DESERT WORLD ORBIT",era:"modern",biome:"space",trees:0,cover:0,craters:0,pond:0,road:0,ruin:0,rocks:0,tufts:0,minSz:"h",fog:"#070914",blurb:"OUTER SPACE: OPEN VOID FOR THE FLEETS. NO TRENCHES, NO HILLS, NO COVER.",fit:e=>e.every(e=>e&&/^cw_(rebels|empire)$/.test(e.src||e.key))},cw_space:{key:"cw_space",name:"OUTER SPACE",era:"modern",biome:"space",trees:0,cover:0,craters:0,pond:0,road:0,ruin:0,rocks:0,tufts:0,minSz:"h",fog:"#070914",blurb:"OUTER SPACE: OPEN VOID FOR THE FLEETS. NO TRENCHES, NO HILLS, NO COVER.",fit:e=>e.every(e=>e&&/^cw_(rebels|empire)$/.test(e.src||e.key))}});'
    $anchor = 'VO.k=jO();'
    $Text = Replace-Anchor $Text $anchor 'VO.k=jO();window.__cwSpace="space"===VO.k,window.__cwSpaceKey=rn&&rn.key;'
    $anchor = '"victory"!==v0.phase&&"fade"!==v0.phase||(n=44)}const a="duel"===JM.dm&&!JM.manual,'
    $Text = Replace-Anchor $Text $anchor '"victory"!==v0.phase&&"fade"!==v0.phase||(n=44)}if(window.__cwSpace&&!JM.manual&&("fight"===v0.phase||"deploy"===v0.phase)){const cwv=cloneWars.fleetView(Dk);cwv&&(t=cwv[0],A=cwv[1],n=cwv[2])}const a="duel"===JM.dm&&!JM.manual,'
    $anchor = 'if(!yVe(e)&&!Fz(e,t,A,a,c,h))return Ao.objHold='
    $Text = Replace-Anchor $Text $anchor 'if(!yVe(e)&&!/^cw_/.test(e.T.pkey||e.T.key||"")&&!Fz(e,t,A,a,c,h))return Ao.objHold='
    $anchor = 'function SD(e,t,A,n,a){if(JM.manual)return;'
    $Text = Replace-Anchor $Text $anchor 'function SD(e,t,A,n,a){if(JM.manual||window.__cwSpace)return;'
    $anchor = 'o=I,s=yoe[a],r=n?n[1]%s.length:D.peek(a,s.length);'
    $Text = Replace-Anchor $Text $anchor 'o=I,s=yoe[a],r=N&&s.some(x=>x.includes("smm_hype-seed990101"))?s.findIndex(x=>x.includes("smm_hype-seed990101")):n?n[1]%s.length:D.peek(a,s.length);'
    $anchor = 'e&&(J=new e,"running"===J.state&&J.suspend())'
    $Text = Replace-Anchor $Text $anchor 'J=window.__cwStartupMusic?.context??null,J||e&&(J=new e,"running"===J.state&&J.suspend())'
    $anchor = 'n=t.currentTime+.5},feed(e){s=e}'
    $startupHandoff = 'const startup=window.__cwStartupMusic,trackIndex=startup?yoe.hype.indexOf(startup.file):-1;if(trackIndex>=0&&startup.context===t){delete window.__cwStartupMusic;startup.handoff(A);O=!0;startup.track.then(track=>{O=!1;if(track&&track.end>t.currentTime){S=track;H="hype";u.push(["hype",trackIndex]);Voe(void 0!==woe&&woe.hype?woe.hype[trackIndex]:"hype-"+(trackIndex+1))}else B(t.currentTime)})}'
    $Text = Replace-Anchor $Text $anchor ('n=t.currentTime+.5},feed(e){s=e},cwStartup(){' + $startupHandoff + '}')
    if (Test-Path -LiteralPath (Join-Path $repoRoot 'intro\hero.jpg')) {
      $picture = Join-Path $repoRoot 'intro\hero.jpg'
      $style = '<style>#cwIntro{position:fixed;inset:0;z-index:99999;background:#000;overflow:hidden;pointer-events:none;animation:cwFallback 1s ease 14s forwards}#cwIntro img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;opacity:0}#cwIntro .cwMain{opacity:1;animation:cwIn 1.4s ease forwards}#cwIntro .cwSlide{object-fit:cover;filter:brightness(.42) saturate(.8);animation:cwSlide 8.4s linear infinite}#cwIntro::after{content:"";position:absolute;inset:0;background:#000;opacity:0}#cwIntro.leave{animation:cwReveal 2.8s ease-in-out .9s forwards}#cwIntro.leave::after{animation:cwShade .9s ease-in-out forwards}@keyframes cwOut{to{opacity:0}}@keyframes cwShade{to{opacity:1}}#cwIntro.leave .cwSlide{animation-play-state:paused}@keyframes cwIn{from{opacity:0;transform:scale(1.04)}to{opacity:1;transform:scale(1)}}@keyframes cwSlide{0%{opacity:0;transform:scale(1)}4.7%{opacity:1}16.7%{opacity:1}21.4%{opacity:0;transform:scale(1.06)}100%{opacity:0}}@keyframes cwFallback{to{opacity:0;visibility:hidden}}@keyframes cwReveal{to{opacity:0;visibility:hidden}}</style>'
      $asData = { param($file) 'data:image/jpeg;base64,' + [Convert]::ToBase64String([IO.File]::ReadAllBytes($file)) }
      $shots = '<img class="cwMain" alt="" src="' + (& $asData $picture) + '">'
      $delays = @('1.4s', '2.8s', '4.2s', '5.6s', '7s', '8.4s')
      for ($i = 0; $i -lt $delays.Count; $i++) {
        $slide = Join-Path $repoRoot ('intro\slide' + ($i + 1) + '.jpg')
        if (Test-Path -LiteralPath $slide) { $shots += '<img class="cwSlide" alt="" style="animation-delay:' + $delays[$i] + '" src="' + (& $asData $slide) + '">' }
      }
      $intro = $style + '<div id="cwIntro">' + $shots + '</div><script>' + $startupSource + '</script>'
      $anchor = '<body class="booting">'
      $Text = Replace-Anchor $Text $anchor ($anchor + $intro)
    }
    $anchor = 'function*c4(e){v0.vHeld=0,'
    $Text = Replace-Anchor $Text $anchor 'function*c4(e){cloneWars.fleetRule(u2,xt,"undefined"!=typeof jde&&jde.open);v0.vHeld=0,'
    $anchor = 'if(t.fly||t.T.hover||t.T.glide)return A[n]=s,'
    $Text = Replace-Anchor $Text $anchor 'if(window.__cwSpace)return A[n]=s,A[n+1]=A[n+2]=0,void(A[n+3]=0);if(t.fly||t.T.hover||t.T.glide)return A[n]=s,'
    $anchor = 'function uR(e,t){const A=t-TR.cz;let n=1.6+'
    $Text = Replace-Anchor $Text $anchor 'function uR(e,t){if(window.__cwSpace)return 1.3;const A=t-TR.cz;let n=1.6+'
    $anchor = 'if(!u2.dig)return $xt.call(this,e);'
    $Text = Replace-Anchor $Text $anchor 'if(!u2.dig||"space"===VO.k)return $xt.call(this,e);'
    $anchor = 'if(!n.ram){const o=function(e,t,A,n,a,o){'
    $Text = Replace-Anchor $Text $anchor 'if(!n.ram&&!/^cw_/.test(n.pkey||n.key||"")){const o=function(e,t,A,n,a,o){'
    $anchor = 'const n=zme[e.T.mbt?"mbt":e.T.vehicle]||zme.tank;'
    $Text = Replace-Anchor $Text $anchor 'const n=/^cw_/.test(e.T.pkey||e.T.key||"")?{t:1.2,acc:1.4,tr:2.4}:zme[e.T.mbt?"mbt":e.T.vehicle]||zme.tank;'
    $anchor = 't.sev.hd||t.T.vehicle||t.T.beast||t.T.big||t.fly&&"bats"===t.kind||(t.severHead(c,h),t.hp=0)'
    $Text = Replace-Anchor $Text $anchor 't.sev.hd||t.T.vehicle||t.T.beast||t.T.big||"cw_super_droid"===(t.T.pkey||t.T.key)||t.fly&&"bats"===t.kind||(t.severHead(c,h),t.hp=0)'
    $anchor = 'window.__dbg.knobs={grade:gO,lod:MPe,grass:e=>YPe=e,fit:_7};'
    $tactics = 'void 0;const cloneWarsForce=cloneWars.installTactics(zk,()=>v0,_C,v3,()=>1,S=>S===(CVe[hje.on?hje.me:0]&&CVe[hje.on?hje.me:0].u)||!!S.fireFlee||S.morS==="broken",()=>Dk,()=>(CVe[hje.on?hje.me:0]&&CVe[hje.on?hje.me:0].u),(S,v,c,k)=>{const ink=yQ({bolt:c});sI(v.x,v.y+1,v.z,ink.c,2.4,.25,5);if(k==="lightning"){for(let i=1;i<=6;i++){const f=i/7;qu(S.x+(v.x-S.x)*f,S.y+1.25+(v.y-S.y)*f,S.z+(v.z-S.z)*f,Math.cos(i*2.4)*.7,.3,Math.sin(i*2.4)*.7,.14,i%2?ink.c:ink.l,.24,2)}Foe.at("ehit",v.x,v.y+1,v.z,.45,.6)}},pR,(v,dx,dz)=>{v.vx+=dx;v.vz+=dz});const cloneWarsSolve=zk.prototype.solve;zk.prototype.solve=function(){const r=cloneWarsSolve.call(this);cloneWars.poseDroidAndGuard(this,v0.t);return r;};cloneWars.installDebris(zk,(k,r,f)=>{if(!PT[k]){vT(k,r,.3,()=>{const l=rs(ss);f((x,y,c)=>Es(l,x,y,1,1,c,!1));ls(l)});PT[k].cwPart=1}},(k,sc,p,vx,vy,vz,spin)=>EF(k,sc,p,vx,vy,vz,spin,null,null),()=>"space"===VO.k);cloneWars.installFlight(zk,()=>v0,()=>Dk,()=>({x:rR,z:iR,cz:TR.cz}),()=>(CVe[hje.on?hje.me:0]&&CVe[hje.on?hje.me:0].u),(S,x,y,z,vx,vy,vz,w)=>{mF(S,"ball",x,y,z,vx,vy,vz,w.dmg);const s=TF[TF.length-1];s&&s.sh===S&&(s.tr=!0,s.plasma=!0,s.ox=s.oy=s.oz=0);Foe.at(w.sound,x,y,z,.6,.5)},vt);'
    return (Replace-Anchor $Text $anchor ($tactics + $anchor))
  }

  if ($Text.Contains('window.__dbg.knobs={grade:iO,lod:nye,grass:e=>Iye=e,fit:H9};')) {
    $anchor = 'for(const jgt in HA){const zgt=Gt[jgt];'
    $Text = Replace-Anchor $Text $anchor ($modSource + [char]10 + 'cloneWars.registerArmies(Gt,vt,Ft);' + $anchor)

    $anchor = 'const kae=["line","column","wedge","loose","horns","schiltron"],Cae=Object.keys(Gt).filter(X)'
    $combat = 'const cloneWarsFlush=cloneWars.installCombat(Lk,()=>f1,zx,Fx,(p,c,r)=>{const ink=DZ({bolt:c});Kp(p.x,p.y,p.z,ink.c,2.8,.18,r);for(let i=0;i<6;i++)yu(p.x,p.y,p.z,Math.cos(i*2.4)*2,1+i*.7,Math.sin(i*2.4)*2,.075,i%2?ink.c:ink.l,.22,2)});'
    $Text = Replace-Anchor $Text $anchor ('cloneWars.registerVisuals(Pd,Gd,eT,mT,Ld,bd,as,AT,ed,_h-1);' + $combat + $anchor)
    $anchor = 'draw(){const e=this.j,t=this.pal,A=this.dir,n=this.sev,a=this.G;var o;kT=this.flash>0,e5=this.mel?.pw||this.rng?.pw||this.T.cwOff||this.T.cwSh?(o=this,LE.u===o?o.pal:UE(o).colors):t,this.cwO=null;const s=CT,r=BE(this),i=As(_o),E=As(es),l=As(ts);'
    $Text = Replace-Anchor $Text $anchor ($anchor + 'if(cloneWars.drawMarcher(E,this,s,ns,as,f1.t)||cloneWars.drawDroideka(E,this,s,ns,as,f1.t)){os(E);return;}')
    $anchor = 't.band&&ns(E,T(.95,-2.5),R(.95),T(.1,2.5),R(.1),2,s(t.band),!1),os(i),'
    $Text = Replace-Anchor $Text $anchor ($anchor.Replace(',os(i),', ',cloneWars.drawGuardTrail(E,this,A,s,ns,f1.t),cloneWars.drawDamage(E,this,A,s,as,f1.t),os(i),'))
    $anchor = 'case"skiff":case"slance":{const A=o(e.D&&e.D.palette&&e.D.palette.plasma'
    $Text = Replace-Anchor $Text $anchor 'case"skiff":case"slance":{if(cloneWars.isFighter(e)){D=cloneWars.paintFighter(d,S,o,a,e,f1.t),L=e.cwMuz2||L;break;}if(t.key==="cw_aat"||t.pkey==="cw_aat"){D=cloneWars.paintAat(d,T,S,O,M,o,a,n);n||cloneWars.tankEffects(S,o,a,e,f1.t);break;}const A=o(e.D&&e.D.palette&&e.D.palette.plasma'
    $anchor = 'const YZ=.6,KZ=e=>e.T&&"mech"===e.T.vehicle?VZ[e.T.rig]||VZ.std:null;'
    $Text = Replace-Anchor $Text $anchor ('cloneWars.registerVehicleRig(VZ);' + $anchor)
    $anchor = 'os(h),os(d),os(T),e._muz=D,e._muz2=L'
    $Text = Replace-Anchor $Text $anchor ('"cw_atrt"===t.rig&&!a&&cloneWars.paintWalkerCockpit(T,I,s,y),' + $anchor)
    $anchor = 'case"act":this.updAct(e),this.act.A.missile&&gFe(this)&&Vve(this)?t=Kve(this)'
    $Text = Replace-Anchor $Text $anchor 'case"act":this.updAct(e),(t=cloneWars.fireMovement(this,f1.t))?t:this.act.A.missile&&gFe(this)&&Vve(this)?t=Kve(this)'
    $anchor = 'if(Id=this.clubKit,1!==iWe(this)||'
    $Text = Replace-Anchor $Text $anchor 'if(Id=this.clubKit,cloneWars.hasSaber(this)||1!==iWe(this)||'
    $anchor = 'finally{Va(),iPe.on&&('
    $Text = Replace-Anchor $Text $anchor 'finally{cloneWarsFlush();cloneWarsForce();Va(),iPe.on&&('
    $anchor = 'n[2];for(let A=0;A<(t.pellets||1);A++){let n=e.dx,a=e.dz,o=E;'
    $Text = Replace-Anchor $Text $anchor 'n[2],cw=cloneWars.beginSalvo(this);for(let A=0;A<(cw?cw.length:t.pellets||1);A++){let n=e.dx,a=e.dz,o=E;'
    $anchor = 'zx(this,"ball",l,c,h,n*i,o,a*i,t.dmg,t);const s=Fx[Fx.length-1];s&&s.sh===this&&(this.muzzleWorld(),s.ox=Rk[0]-l,s.oy=Rk[1]-c,s.oz=Rk[2]-h,'
    $Text = Replace-Anchor $Text $anchor 'zx(this,"ball",cw?cw[A][0]:l,cw?cw[A][1]:c,cw?cw[A][2]:h,n*i,o,a*i,cw&&cw.length===2?t.dmg.map(d=>d*.72):t.dmg,t);const s=Fx[Fx.length-1];s&&s.sh===this&&(this.muzzleWorld(),s.ox=cw?0:Rk[0]-l,s.oy=cw?0:Rk[1]-c,s.oz=cw?0:Rk[2]-h,'
    $anchor = 'Math.min(a.plasma?4.5:5.5,(a.t-(a.rt||0))*s),1,!!a.plasma&&2)'
    $Text = Replace-Anchor $Text $anchor 'Math.min(a.plasma?(cloneWars.heavyBolt(a)?6.4:4.5):5.5,(a.t-(a.rt||0))*s),cloneWars.heavyBolt(a)?1.35:1,!!a.plasma&&(cloneWars.heavyBolt(a)?3:2))'
    $anchor = 'case"sword":Nd(e,-3,0,1,0,2,s("#4a3020"))'
    $Text = Replace-Anchor $Text $anchor ('case"cw_jedi_blade":case"cw_sith_blade":cloneWars.drawBlade(e,t,s,Nd);break;' + $anchor)
    $anchor = '"modern","horror","fantasy","scifi","misc"],Bae=300'
    $Text = Replace-Anchor $Text $anchor '"modern","horror","fantasy","scifi","star wars","force heroes","vehicles","space fleet","misc"],Bae=300'
    $anchor = 'toe=e=>e.custom?"custom":eoe[e.key]||e.era||"medieval";'
    $Text = Replace-Anchor $Text $anchor 'toe=e=>cloneWars.armoryTab(e.key)||(e.custom?"custom":eoe[e.key]||e.era||"medieval");'
    $anchor = 'const nse=e=>Qn(e,Gt[e],J9e(e)),ase=["custom","workshop",...zn.map(e=>e.k),"other"]'
    $Text = Replace-Anchor $Text $anchor 'const nse=e=>cloneWars.armoryTab(e)||Qn(e,Gt[e],J9e(e)),ase=["custom","workshop","star wars","force heroes","vehicles","space fleet",...zn.map(e=>e.k),"other"]'
    $anchor = '"volcanic","alien","tech"],MO={k:"temperate"}'
    $Text = Replace-Anchor $Text $anchor '"volcanic","alien","tech","space"],MO={k:"temperate"}'
    $anchor = 'tech:N("TECH")},ire='
    $Text = Replace-Anchor $Text $anchor 'tech:N("TECH"),space:N("SPACE")},ire='
    $anchor = 'tech:"TECH"},LSe='
    $Text = Replace-Anchor $Text $anchor 'tech:"TECH",space:"SPACE"},LSe='
    $anchor = 'tech:N("TECH")},LSe='
    # fallback if LSe vs rUe differs: already matched ire/LSe above
    $anchor = 'tech:N("TECH")}[t]'
    $Text = Replace-Anchor $Text $anchor 'tech:N("TECH"),space:N("SPACE")}[t]'
    $anchor = 'hedge:[.8,.84,.9],tree:8}}'
    $Text = Replace-Anchor $Text $anchor 'hedge:[.8,.84,.9],tree:8},space:{haze:["#070914",.92],rocks:0,rock:"#3a3d52"}}'
    $anchor = 'RR={volcanic:['
    $Text = Replace-Anchor $Text $anchor 'RR={space:["#1a1e36","#222745","#151930","#2b3154","#1e2240","#252b4a"],volcanic:['
    $anchor = 'const r=MO.k;if("temperate"===r||"arctic"===r)return e;'
    $Text = Replace-Anchor $Text $anchor 'const r=MO.k;if("space"===r){const h=Math.abs(43758.5453*Math.sin(12.9898*Math.floor(2.5*t)+78.233*Math.floor(2.5*A)))%1,q=bd(.035*t+5,.035*A+9),w=bd(.02*t+31,.02*A+17);if(h>.994)return h>.998?[236,242,255]:[150,170,220];return[8+46*Oa(.55,.8,w)|0,10+12*Oa(.5,.75,q)|0,24+52*Oa(.45,.8,q)|0]}if("temperate"===r||"arctic"===r)return e;'
    $anchor = 'function ZO(e){const t=MO.k,'
    $Text = Replace-Anchor $Text $anchor 'function ZO(e){if("space"===MO.k)return[];const t=MO.k,'
    $anchor = 'if(A.rest)continue;A.t+=e,A.vy-=sa*e,'
    $Text = Replace-Anchor $Text $anchor 'if(A.rest)continue;if(A.S&&A.S.cwPart&&"space"===MO.k){cloneWars.drift(A,e,nR(A.x,A.z));continue}A.t+=e,A.vy-=sa*e,'
    $anchor = 't.dirty=!1,t.rdOwe=!1,t.rdF=XBe,!t.alive&&t.settled&&(t.frozen=!0)'
    $Text = Replace-Anchor $Text $anchor 't.dirty=!!t.cwAnim,t.rdOwe=!1,t.rdF=XBe,!t.alive&&t.settled&&!t.cwAnim&&(t.frozen=!0)'
    $anchor = 'Nme=e=>!(!e.T||!e.T.hover),'
    $Text = Replace-Anchor $Text $anchor 'Nme=e=>!(!e.T||!e.T.hover||/^cw_/.test(e.T.pkey||e.T.key||"")),'
    $anchor = 'return(Nme(this)||mme(this))&&this.alive'
    $Text = Replace-Anchor $Text $anchor 'return(Nme(this)||mme(this)||this.T&&this.T.hover)&&this.alive'
    $anchor = 'function zj(e,t){if(e.mflash='
    $Text = Replace-Anchor $Text $anchor 'function zj(e,t){if(/^cw_/.test(e.T.pkey||e.T.key||"")&&!e.T.hover&&"mech"!==e.T.vehicle)return cloneWars.driveArmor(e,t,nR,lk,f1.phase);if(e.mflash='
    $anchor = 'const oS=new e.Scene;oS.matrixAutoUpdate=!1;'
    $Text = Replace-Anchor $Text $anchor 'const oS=new e.Scene;oS.matrixAutoUpdate=!1;window.__cwThree=e;'
    $anchor = 'AS.lost||rO.render();'
    $Text = Replace-Anchor $Text $anchor 'cloneWars.spaceSky(window.__cwThree,oS,rS,!!window.__cwSpace,performance.now()/1e3,window.__cwSpaceKey);AS.lost||rO.render();'
    $anchor = 'if(nn&&nn.edit)return nn.edit.z;'
    $Text = Replace-Anchor $Text $anchor 'if(nn&&nn.edit)return nn.edit.z;if(nn&&"space"===nn.biome)return"l";'
    $anchor = 'const Dq=e=>!!e.T&&!!e.T.vehicle&&"mech"!==e.T.vehicle&&!e.T.hover;'
    $Text = Replace-Anchor $Text $anchor 'const Dq=e=>!!e.T&&!!e.T.vehicle&&"mech"!==e.T.vehicle&&!e.T.hover&&!/^cw_/.test(e.T.pkey||e.T.key||"");'
    $anchor = 'let nn=An.field;'
    $Text = Replace-Anchor $Text $anchor 'let nn=An.field;Object.assign(An,{cw_geonosis:{key:"cw_geonosis",name:"GEONOSIS WASTES",era:"modern",biome:"desert",trees:.15,cover:1,craters:.8,pond:0,road:0,ruin:0,rocks:34,tufts:.15,fog:"#c48a5e",ffa:[3,4],blurb:"GEONOSIS: RED ROCK, BOULDERS AND SHELL HOLES UNDER A DUSTY SKY."},cw_felucia:{key:"cw_felucia",name:"FELUCIA JUNGLE",era:"modern",biome:"alien",trees:1,cover:.6,craters:.15,pond:1,road:0,ruin:0,rocks:6,tufts:1.8,fog:"#7a86b0",ffa:[3,4],blurb:"FELUCIA: GIANT FUNGI AND CRYSTALS, THICK UNDERGROWTH AND A STILL POOL."},cw_space_deathstar:{key:"cw_space_deathstar",name:"DEATH STAR ORBIT",era:"modern",biome:"space",trees:0,cover:0,craters:0,pond:0,road:0,ruin:0,rocks:0,tufts:0,minSz:"h",fog:"#070914",blurb:"OUTER SPACE: OPEN VOID FOR THE FLEETS. NO TRENCHES, NO HILLS, NO COVER.",fit:e=>e.every(e=>e&&/^cw_(rebels|empire)$/.test(e.src||e.key))},cw_space_ice:{key:"cw_space_ice",name:"ICE WORLD ORBIT",era:"modern",biome:"space",trees:0,cover:0,craters:0,pond:0,road:0,ruin:0,rocks:0,tufts:0,minSz:"h",fog:"#070914",blurb:"OUTER SPACE: OPEN VOID FOR THE FLEETS. NO TRENCHES, NO HILLS, NO COVER.",fit:e=>e.every(e=>e&&/^cw_(rebels|empire)$/.test(e.src||e.key))},cw_space_desert:{key:"cw_space_desert",name:"DESERT WORLD ORBIT",era:"modern",biome:"space",trees:0,cover:0,craters:0,pond:0,road:0,ruin:0,rocks:0,tufts:0,minSz:"h",fog:"#070914",blurb:"OUTER SPACE: OPEN VOID FOR THE FLEETS. NO TRENCHES, NO HILLS, NO COVER.",fit:e=>e.every(e=>e&&/^cw_(rebels|empire)$/.test(e.src||e.key))},cw_space:{key:"cw_space",name:"OUTER SPACE",era:"modern",biome:"space",trees:0,cover:0,craters:0,pond:0,road:0,ruin:0,rocks:0,tufts:0,minSz:"h",fog:"#070914",blurb:"OUTER SPACE: OPEN VOID FOR THE FLEETS. NO TRENCHES, NO HILLS, NO COVER.",fit:e=>e.every(e=>e&&/^cw_(rebels|empire)$/.test(e.src||e.key))}});'
    $anchor = 'MO.k=bO();'
    $Text = Replace-Anchor $Text $anchor 'MO.k=bO();window.__cwSpace="space"===MO.k,window.__cwSpaceKey=nn&&nn.key;'
    $anchor = '"victory"!==f1.phase&&"fade"!==f1.phase||(n=44)}const a="duel"===CM.dm&&!CM.manual,'
    $Text = Replace-Anchor $Text $anchor '"victory"!==f1.phase&&"fade"!==f1.phase||(n=44)}if(window.__cwSpace&&!CM.manual&&("fight"===f1.phase||"deploy"===f1.phase)){const cwv=cloneWars.fleetView(lk);cwv&&(t=cwv[0],A=cwv[1],n=cwv[2])}const a="duel"===CM.dm&&!CM.manual,'
    $anchor = 'if(!gFe(e)&&!vj(e,t,A,a,c,h))return Xa.objHold='
    $Text = Replace-Anchor $Text $anchor 'if(!gFe(e)&&!/^cw_/.test(e.T.pkey||e.T.key||"")&&!vj(e,t,A,a,c,h))return Xa.objHold='
    $anchor = 'function _M(e,t,A,n,a){if(CM.manual)return;'
    $Text = Replace-Anchor $Text $anchor 'function _M(e,t,A,n,a){if(CM.manual||window.__cwSpace)return;'
    $anchor = 'o=I,s=nae[a],r=n?n[1]%s.length:D.peek(a,s.length);'
    $Text = Replace-Anchor $Text $anchor 'o=I,s=nae[a],r=N&&s.some(x=>x.includes("smm_hype-seed990101"))?s.findIndex(x=>x.includes("smm_hype-seed990101")):n?n[1]%s.length:D.peek(a,s.length);'
    $anchor = 'e&&(J=new e,"running"===J.state&&J.suspend())'
    $Text = Replace-Anchor $Text $anchor 'J=window.__cwStartupMusic?.context??null,J||e&&(J=new e,"running"===J.state&&J.suspend())'
    $anchor = 'n=t.currentTime+.5},feed(e){s=e}'
    $startupHandoff = 'const startup=window.__cwStartupMusic,trackIndex=startup?nae.hype.indexOf(startup.file):-1;if(trackIndex>=0&&startup.context===t){delete window.__cwStartupMusic;startup.handoff(A);O=!0;startup.track.then(track=>{O=!1;if(track&&track.end>t.currentTime){S=track;H="hype";u.push(["hype",trackIndex]);cae(aae.hype[trackIndex])}else B(t.currentTime)})}'
    $Text = Replace-Anchor $Text $anchor ('n=t.currentTime+.5;' + $startupHandoff + '},feed(e){s=e}')
    $anchor = 'title(e){e!==N&&(N=e,e&&C())}'
    $Text = Replace-Anchor $Text $anchor 'title(e){e!==N&&(N=e,e&&(H=null,C()))}'
    $anchor = 'function Tne(){mne.g&&Cne(),'
    $Text = Replace-Anchor $Text $anchor 'function Tne(){mne.g&&Cne(),cloneWars.titleEnd(_1),'
    $anchor = 'function Kye(){XBe++,'
    $Text = Replace-Anchor $Text $anchor 'function Kye(){if(cloneWars.pilotCamera(rS,performance.now()/1e3)){CS.uCam.value.copy(rS.position);rS.getWorldDirection(CS.uFoc.value).multiplyScalar(35).add(rS.position);bM.setFromMatrixColumn(rS.matrixWorld,0);kM.setFromMatrixColumn(rS.matrixWorld,1)}XBe++,'
    $cockpitStyle = [IO.File]::ReadAllText((Join-Path $repoRoot 'src\cockpit.css'))
    foreach ($kind in @('xwing', 'tie')) {
      $texturePath = Join-Path (Join-Path $repoRoot 'cockpit') "$kind.webp"
      $textureUrl = 'data:image/webp;base64,' + [Convert]::ToBase64String([IO.File]::ReadAllBytes($texturePath))
      $cockpitStyle = $cockpitStyle.Replace(('CW_' + $kind.ToUpperInvariant() + '_CABIN'), $textureUrl)
    }
    $anchor = '</head>'
    $Text = Replace-Anchor $Text $anchor ('<style>' + $cockpitStyle + '</style>' + $anchor)
    $picture = Join-Path $repoRoot 'intro\splash.jpg'
    if (Test-Path -LiteralPath $picture) {
      $style = '<style>#cwIntro{position:fixed;inset:0;z-index:2147483000;background:#000;pointer-events:none;overflow:hidden;animation:cwFallback 1.6s ease-in-out 40s forwards}#cwIntro img{position:absolute;inset:0;width:100%;height:100%;opacity:0}#cwIntro .cwMain{object-fit:contain;animation:cwIn .75s ease-out forwards,cwOut .3s linear 1.65s forwards}#cwIntro .cwSlide{object-fit:cover;filter:brightness(.42) saturate(.8);animation:cwSlide 8.4s linear infinite}#cwIntro::after{content:"";position:absolute;inset:0;background:#000;opacity:0}#cwIntro.leave{animation:cwReveal 2.8s ease-in-out .9s forwards}#cwIntro.leave::after{animation:cwShade .9s ease-in-out forwards}@keyframes cwOut{to{opacity:0}}@keyframes cwShade{to{opacity:1}}#cwIntro.leave .cwSlide{animation-play-state:paused}@keyframes cwIn{from{opacity:0;transform:scale(1.04)}to{opacity:1;transform:scale(1)}}@keyframes cwSlide{0%{opacity:0;transform:scale(1)}4.7%{opacity:1}16.7%{opacity:1}21.4%{opacity:0;transform:scale(1.06)}100%{opacity:0}}@keyframes cwFallback{to{opacity:0;visibility:hidden}}@keyframes cwReveal{to{opacity:0;visibility:hidden}}</style>'
      $asData = { param($file) 'data:image/jpeg;base64,' + [Convert]::ToBase64String([IO.File]::ReadAllBytes($file)) }
      $shots = '<img class="cwMain" alt="" src="' + (& $asData $picture) + '">'
      $delays = @('1.4s', '2.8s', '4.2s', '5.6s', '7s', '8.4s')
      for ($i = 0; $i -lt $delays.Count; $i++) {
        $slide = Join-Path $repoRoot ('intro\slide' + ($i + 1) + '.jpg')
        if (Test-Path -LiteralPath $slide) { $shots += '<img class="cwSlide" alt="" style="animation-delay:' + $delays[$i] + '" src="' + (& $asData $slide) + '">' }
      }
      $intro = $style + '<div id="cwIntro">' + $shots + '</div><script>' + $startupSource + '</script>'
      $anchor = '<body class="booting">'
      $Text = Replace-Anchor $Text $anchor ($anchor + $intro)
    }
    $anchor = 'function*J0(e){f1.vHeld=0,'
    $Text = Replace-Anchor $Text $anchor 'function*J0(e){cloneWars.fleetRule(_1,Gt,"undefined"!=typeof _Ae&&_Ae.open);f1.vHeld=0,'
    $anchor = 'if(t.fly||t.T.hover||t.T.glide)return A[n]=s,'
    $Text = Replace-Anchor $Text $anchor 'if(window.__cwSpace)return A[n]=s,A[n+1]=A[n+2]=0,void(A[n+3]=0);if(t.fly||t.T.hover||t.T.glide)return A[n]=s,'
    $anchor = 'function tR(e,t){const A=t-$T.cz;let n=1.6+'
    $Text = Replace-Anchor $Text $anchor 'function tR(e,t){if(window.__cwSpace)return 1.3;const A=t-$T.cz;let n=1.6+'
    $anchor = 'if(!_1.dig)return pwt.call(this,e);'
    $Text = Replace-Anchor $Text $anchor 'if(!_1.dig||"space"===MO.k)return pwt.call(this,e);'
    $anchor = 'if(!n.ram){const o=function(e,t,A,n,a,o){'
    $Text = Replace-Anchor $Text $anchor 'if(!n.ram&&!/^cw_/.test(n.pkey||n.key||"")){const o=function(e,t,A,n,a,o){'
    $anchor = 'const n=YIe[e.T.mbt?"mbt":e.T.vehicle]||YIe.tank;'
    $Text = Replace-Anchor $Text $anchor 'const n=/^cw_/.test(e.T.pkey||e.T.key||"")?{t:1.2,acc:1.4,tr:2.4}:YIe[e.T.mbt?"mbt":e.T.vehicle]||YIe.tank;'
    $anchor = 't.sev.hd||t.T.vehicle||t.T.beast||t.T.big||t.fly&&"bats"===t.kind||(t.severHead(c,h),t.hp=0)'
    $Text = Replace-Anchor $Text $anchor 't.sev.hd||t.T.vehicle||t.T.beast||t.T.big||"cw_super_droid"===(t.T.pkey||t.T.key)||t.fly&&"bats"===t.kind||(t.severHead(c,h),t.hp=0)'
    $anchor = 'window.__dbg.knobs={grade:iO,lod:nye,grass:e=>Iye=e,fit:H9};'
    $tactics = 'void 0;const cloneWarsForce=cloneWars.installTactics(Lk,()=>f1,MC,Ik,d1,S=>S===(NFe[qKe.on?qKe.me:0]&&NFe[qKe.on?qKe.me:0].u)||!!FV(S)||!!S.fireFlee||S.morS==="broken",()=>lk,()=>(NFe[qKe.on?qKe.me:0]&&NFe[qKe.on?qKe.me:0].u),(S,v,c,k)=>{const ink=DZ({bolt:c});Kp(v.x,v.y+1,v.z,ink.c,2.4,.25,5);if(k==="lightning"){for(let i=1;i<=6;i++){const f=i/7;yu(S.x+(v.x-S.x)*f,S.y+1.25+(v.y-S.y)*f,S.z+(v.z-S.z)*f,Math.cos(i*2.4)*.7,.3,Math.sin(i*2.4)*.7,.14,i%2?ink.c:ink.l,.24,2)}iae.at("ehit",v.x,v.y+1,v.z,.45,.6)}},nR,h$);const cloneWarsSolve=Lk.prototype.solve;Lk.prototype.solve=function(){const r=cloneWarsSolve.call(this);cloneWars.poseDroidAndGuard(this,f1.t);return r;};cloneWars.installDebris(Lk,(k,r,f)=>{if(!mT[k]){DT(k,r,.3,()=>{const l=As($o);f((x,y,c)=>as(l,x,y,1,1,c,!1));os(l)});mT[k].cwPart=1}},(k,sc,p,vx,vy,vz,spin)=>yx(k,sc,p,vx,vy,vz,spin,null,null),()=>"space"===MO.k);cloneWars.installFlight(Lk,()=>f1,()=>lk,()=>({x:jT,z:zT,cz:$T.cz}),()=>(NFe[qKe.on?qKe.me:0]&&NFe[qKe.on?qKe.me:0].u),(S,x,y,z,vx,vy,vz,w)=>{zx(S,"ball",x,y,z,vx,vy,vz,w.dmg);const s=Fx[Fx.length-1];s&&s.sh===S&&(s.tr=!0,s.plasma=!0,s.ox=s.oy=s.oz=0);iae.at(w.sound,x,y,z,.6,.5)},vt);'
    return (Replace-Anchor $Text $anchor ($tactics + $anchor))
  }

  $anchor = 'for(const Cgt in Gt){const Ugt=Gt[Cgt];'
  $Text = Replace-Anchor $Text $anchor ($modSource + [char]10 + 'cloneWars.registerArmies(Gt,vt,Ft);' + $anchor)

  $anchor = 'const cae=["line","column","wedge","loose","horns","schiltron"],hae=Object.keys(Gt).filter(X)'
  $combat = 'const cloneWarsFlush=cloneWars.installCombat(Ik,()=>s1,Px,Cx,(p,c,r)=>{const ink=SZ({bolt:c});Gp(p.x,p.y,p.z,ink.c,2.8,.18,r);for(let i=0;i<6;i++)Du(p.x,p.y,p.z,Math.cos(i*2.4)*2,1+i*.7,Math.sin(i*2.4)*2,.075,i%2?ink.c:ink.l,.22,2)});'
  $Text = Replace-Anchor $Text $anchor ('cloneWars.registerVisuals(bd,kd,Zd,mT,Nd,fd,$o,Qd,Jh,zh-1);' + $combat + $anchor)
  $anchor = 'draw(){const e=this.j,t=this.pal,A=this.dir,n=this.sev,a=this.G;var o;fT=this.flash>0,w3=this.mel?.pw||this.rng?.pw||this.T.cwOff||this.T.cwSh?(o=this,mE.u===o?o.pal:ME(o).colors):t,this.cwO=null;const s=gT,r=DE(this),i=qo(Jo),E=qo(Zo),l=qo(Qo);'
  $Text = Replace-Anchor $Text $anchor ($anchor + 'if(cloneWars.drawMarcher(E,this,s,Xo,$o,s1.t)||cloneWars.drawDroideka(E,this,s,Xo,$o,s1.t)){_o(E);return;}')
  $anchor = 't.band&&Xo(E,T(.95,-2.5),R(.95),T(.1,2.5),R(.1),2,s(t.band),!1),_o(i),'
  $Text = Replace-Anchor $Text $anchor ($anchor.Replace(',_o(i),', ',cloneWars.drawGuardTrail(E,this,A,s,Xo,s1.t),cloneWars.drawDamage(E,this,A,s,$o,s1.t),_o(i),'))
  $anchor = 'case"skiff":case"slance":{const A=o(e.D&&e.D.palette&&e.D.palette.plasma'
  $Text = Replace-Anchor $Text $anchor 'case"skiff":case"slance":{if(cloneWars.isFighter(e)){D=cloneWars.paintFighter(d,S,o,a,e,s1.t),L=e.cwMuz2||L;break;}if(t.key==="cw_aat"||t.pkey==="cw_aat"){D=cloneWars.paintAat(d,T,S,O,M,o,a,n);n||cloneWars.tankEffects(S,o,a,e,s1.t);break;}const A=o(e.D&&e.D.palette&&e.D.palette.plasma'
  $anchor = 'const UZ=.6,BZ=e=>e.T&&"mech"===e.T.vehicle?CZ[e.T.rig]||CZ.std:null;'
  $Text = Replace-Anchor $Text $anchor ('cloneWars.registerVehicleRig(CZ);' + $anchor)
  $anchor = '_o(S),_o(u),_o(O),e._muz=K||j||'
  $Text = Replace-Anchor $Text $anchor ('"cw_atrt"===t.rig&&!a&&cloneWars.paintWalkerCockpit(O,I,s,y),'+$anchor)
  $anchor = 'case"act":this.updAct(e),this.act.A.missile&&jxe(this)&&ive(this)?t=lve(this)'
  $Text = Replace-Anchor $Text $anchor 'case"act":this.updAct(e),(t=cloneWars.fireMovement(this,s1.t))?t:this.act.A.missile&&jxe(this)&&ive(this)?t=lve(this)'
  $anchor = 'if(dd=this.clubKit,1!==Lve(this)||'
  $Text = Replace-Anchor $Text $anchor 'if(dd=this.clubKit,cloneWars.hasSaber(this)||1!==Lve(this)||'
  $anchor = 'finally{Pa(),Fwe.on&&('
  $Text = Replace-Anchor $Text $anchor 'finally{cloneWarsFlush();cloneWarsForce();Pa(),Fwe.on&&('
  $anchor = 'c=A[2];for(let A=0;A<(t.pellets||1);A++){let n=e.dx,a=e.dz,o=i;'
  $Text = Replace-Anchor $Text $anchor 'c=A[2],cw=cloneWars.beginSalvo(this);for(let A=0;A<(cw?cw.length:t.pellets||1);A++){let n=e.dx,a=e.dz,o=i;'
  $anchor = 'Px(this,"ball",E,l,c,n*r,o,a*r,t.dmg,t);const s=Cx[Cx.length-1];s&&s.sh===this&&(this.muzzleWorld(),s.ox=ik[0]-E,s.oy=ik[1]-l,s.oz=ik[2]-c,'
  $Text = Replace-Anchor $Text $anchor 'Px(this,"ball",cw?cw[A][0]:E,cw?cw[A][1]:l,cw?cw[A][2]:c,n*r,o,a*r,cw&&cw.length===2?t.dmg.map(d=>d*.72):t.dmg,t);const s=Cx[Cx.length-1];s&&s.sh===this&&(this.muzzleWorld(),s.ox=cw?0:ik[0]-E,s.oy=cw?0:ik[1]-l,s.oz=cw?0:ik[2]-c,'
  $anchor = 'Math.min(a.plasma?4.5:5.5,(a.t-(a.rt||0))*s),1,!!a.plasma&&2)'
  $Text = Replace-Anchor $Text $anchor 'Math.min(a.plasma?(cloneWars.heavyBolt(a)?6.4:4.5):5.5,(a.t-(a.rt||0))*s),cloneWars.heavyBolt(a)?1.35:1,!!a.plasma&&(cloneWars.heavyBolt(a)?3:2))'
  $anchor = 'case"sword":Td(e,-3,0,1,0,2,s("#4a3020"))'
  $Text = Replace-Anchor $Text $anchor ('case"cw_jedi_blade":case"cw_sith_blade":cloneWars.drawBlade(e,t,s,Td);break;' + $anchor)
  $anchor = '"modern","horror","fantasy","scifi","misc"],Tae=300'
  $Text = Replace-Anchor $Text $anchor '"modern","horror","fantasy","scifi","star wars","force heroes","vehicles","space fleet","misc"],Tae=300'
  $anchor = 'Pae=e=>e.custom?"custom":wae[e.key]||e.era||"medieval";'
  $Text = Replace-Anchor $Text $anchor 'Pae=e=>cloneWars.armoryTab(e.key)||(e.custom?"custom":wae[e.key]||e.era||"medieval");'
  $anchor = 'const xoe=e=>Yn(e,Gt[e],d9e(e)),Foe=["custom","workshop",...vn.map(e=>e.k),"other"]'
  $Text = Replace-Anchor $Text $anchor 'const xoe=e=>cloneWars.armoryTab(e)||Yn(e,Gt[e],d9e(e)),Foe=["custom","workshop","star wars","force heroes","vehicles","space fleet",...vn.map(e=>e.k),"other"]'
  # Space battlefield
  $anchor = '"volcanic","alien","tech"],pO={k:"temperate"}'
  $Text = Replace-Anchor $Text $anchor '"volcanic","alien","tech","space"],pO={k:"temperate"}'
  $anchor = 'tech:N("TECH")},Yse='
  $Text = Replace-Anchor $Text $anchor 'tech:N("TECH"),space:N("SPACE")},Yse='
  $anchor = 'tech:"TECH"},iSe='
  $Text = Replace-Anchor $Text $anchor 'tech:"TECH",space:"SPACE"},iSe='
  $anchor = 'tech:N("TECH")},rUe='
  $Text = Replace-Anchor $Text $anchor 'tech:N("TECH"),space:N("SPACE")},rUe='
  $anchor = 'tech:N("TECH")}[t]'
  $Text = Replace-Anchor $Text $anchor 'tech:N("TECH"),space:N("SPACE")}[t]'
  $anchor = 'hedge:[.8,.84,.9],tree:8}}'
  $Text = Replace-Anchor $Text $anchor 'hedge:[.8,.84,.9],tree:8},space:{haze:["#070914",.92],rocks:0,rock:"#3a3d52"}}'
  $anchor = 'iR={volcanic:['
  $Text = Replace-Anchor $Text $anchor 'iR={space:["#1a1e36","#222745","#151930","#2b3154","#1e2240","#252b4a"],volcanic:['
  $anchor = 'const r=pO.k;if("temperate"===r||"arctic"===r)return e;'
  $Text = Replace-Anchor $Text $anchor 'const r=pO.k;if("space"===r){const h=Math.abs(43758.5453*Math.sin(12.9898*Math.floor(2.5*t)+78.233*Math.floor(2.5*A)))%1,q=bd(.035*t+5,.035*A+9),w=bd(.02*t+31,.02*A+17);if(h>.994)return h>.998?[236,242,255]:[150,170,220];return[8+46*Ha(.55,.8,w)|0,10+12*Ha(.5,.75,q)|0,24+52*Ha(.45,.8,q)|0]}if("temperate"===r||"arctic"===r)return e;'
  $anchor = 'function WO(e){const t=pO.k,'
  $Text = Replace-Anchor $Text $anchor 'function WO(e){if("space"===pO.k)return[];const t=pO.k,'
  # Real debris: register part pictures in the prop atlas and throw them with the game physics
  $anchor = 'if(A.rest)continue;A.t+=e,A.vy-=ea*e,'
  $Text = Replace-Anchor $Text $anchor 'if(A.rest)continue;if(A.S&&A.S.cwPart&&"space"===pO.k){cloneWars.drift(A,e,qT(A.x,A.z));continue}A.t+=e,A.vy-=ea*e,'
  # Keep redrawing while a mod animation is running
  $anchor = 't.dirty=!1,t.rdOwe=!1,t.rdF=kBe,!t.alive&&t.settled&&(t.frozen=!0)'
  $Text = Replace-Anchor $Text $anchor 't.dirty=!!t.cwAnim,t.rdOwe=!1,t.rdF=kBe,!t.alive&&t.settled&&!t.cwAnim&&(t.frozen=!0)'
  # The game swaps ground vehicles for its own 3D models; mod vehicles must keep their pictures
  # The game draws (and plays) every hovering unit as a flying saucer: the mod's ships are not saucers, but still fly
  $anchor = 'tme=e=>!(!e.T||!e.T.hover),'
  $Text = Replace-Anchor $Text $anchor 'tme=e=>!(!e.T||!e.T.hover||/^cw_/.test(e.T.pkey||e.T.key||"")),'
  $anchor = 'return(tme(this)||Ame(this))&&this.alive'
  $Text = Replace-Anchor $Text $anchor 'return(tme(this)||Ame(this)||this.T&&this.T.hover)&&this.alive'
  # Walkers and the hover tank drive themselves: stand off instead of walking into the enemy
  $anchor = 'function Pj(e,t){if(e.mflash='
  $Text = Replace-Anchor $Text $anchor 'function Pj(e,t){if(/^cw_/.test(e.T.pkey||e.T.key||"")&&!e.T.hover&&"mech"!==e.T.vehicle)return cloneWars.driveArmor(e,t,Wj,nk,s1.phase);if(e.mflash='
  # Outer space is drawn as depth: stars and a planet behind the fleet instead of ground
  $anchor = 'const $R=new e.Scene;$R.matrixAutoUpdate=!1;'
  $Text = Replace-Anchor $Text $anchor 'const $R=new e.Scene;$R.matrixAutoUpdate=!1;window.__cwThree=e;'
  $anchor = 'QR.lost||eO.render();'
  $Text = Replace-Anchor $Text $anchor 'cloneWars.spaceSky(window.__cwThree,$R,eS,!!window.__cwSpace,performance.now()/1e3,window.__cwSpaceKey);QR.lost||eO.render();'
  # Space battles are always fought on the widest map
  $anchor = 'if(_A&&_A.edit)return _A.edit.z;'
  $Text = Replace-Anchor $Text $anchor 'if(_A&&_A.edit)return _A.edit.z;if(_A&&"space"===_A.biome)return"l";'
  $anchor = 'const Sq=e=>!!e.T&&!!e.T.vehicle&&"mech"!==e.T.vehicle&&!e.T.hover;'
  $Text = Replace-Anchor $Text $anchor 'const Sq=e=>!!e.T&&!!e.T.vehicle&&"mech"!==e.T.vehicle&&!e.T.hover&&!/^cw_/.test(e.T.pkey||e.T.key||"");'
  # A separate, empty space map
  $anchor = 'let _A=$A.field;'
  $Text = Replace-Anchor $Text $anchor 'let _A=$A.field;Object.assign($A,{cw_geonosis:{key:"cw_geonosis",name:"GEONOSIS WASTES",era:"modern",biome:"desert",trees:.15,cover:1,craters:.8,pond:0,road:0,ruin:0,rocks:34,tufts:.15,fog:"#c48a5e",ffa:[3,4],blurb:"GEONOSIS: RED ROCK, BOULDERS AND SHELL HOLES UNDER A DUSTY SKY."},cw_felucia:{key:"cw_felucia",name:"FELUCIA JUNGLE",era:"modern",biome:"alien",trees:1,cover:.6,craters:.15,pond:1,road:0,ruin:0,rocks:6,tufts:1.8,fog:"#7a86b0",ffa:[3,4],blurb:"FELUCIA: GIANT FUNGI AND CRYSTALS, THICK UNDERGROWTH AND A STILL POOL."},cw_space_deathstar:{key:"cw_space_deathstar",name:"DEATH STAR ORBIT",era:"modern",biome:"space",trees:0,cover:0,craters:0,pond:0,road:0,ruin:0,rocks:0,tufts:0,minSz:"h",fog:"#070914",blurb:"OUTER SPACE: OPEN VOID FOR THE FLEETS. GO TRENCHES, GO HILLS, GO COVER.",fit:e=>e.every(e=>e&&/^cw_(rebels|empire)$/.test(e.src||e.key))},cw_space_ice:{key:"cw_space_ice",name:"ICE WORLD ORBIT",era:"modern",biome:"space",trees:0,cover:0,craters:0,pond:0,road:0,ruin:0,rocks:0,tufts:0,minSz:"h",fog:"#070914",blurb:"OUTER SPACE: OPEN VOID FOR THE FLEETS. GO TRENCHES, GO HILLS, GO COVER.",fit:e=>e.every(e=>e&&/^cw_(rebels|empire)$/.test(e.src||e.key))},cw_space_desert:{key:"cw_space_desert",name:"DESERT WORLD ORBIT",era:"modern",biome:"space",trees:0,cover:0,craters:0,pond:0,road:0,ruin:0,rocks:0,tufts:0,minSz:"h",fog:"#070914",blurb:"OUTER SPACE: OPEN VOID FOR THE FLEETS. GO TRENCHES, GO HILLS, GO COVER.",fit:e=>e.every(e=>e&&/^cw_(rebels|empire)$/.test(e.src||e.key))},cw_space:{key:"cw_space",name:"OUTER SPACE",era:"modern",biome:"space",trees:0,cover:0,craters:0,pond:0,road:0,ruin:0,rocks:0,tufts:0,minSz:"h",fog:"#070914",blurb:"OUTER SPACE: OPEN VOID FOR THE FLEETS. GO TRENCHES, GO HILLS, GO COVER.",fit:e=>e.every(e=>e&&/^cw_(rebels|empire)$/.test(e.src||e.key))}});'
  # Remember that the battle is in space
  $anchor = 'pO.k=mO();'
  $Text = Replace-Anchor $Text $anchor 'pO.k=mO();window.__cwSpace="space"===pO.k,window.__cwSpaceKey=jA&&jA.key;'
  # The camera frames the whole fleet unless the player moves it
  $anchor = '"victory"!==s1.phase&&"fade"!==s1.phase||(n=44)}const a="duel"===gM.dm&&!gM.manual,'
  $Text = Replace-Anchor $Text $anchor '"victory"!==s1.phase&&"fade"!==s1.phase||(n=44)}if(window.__cwSpace&&!gM.manual&&("fight"===s1.phase||"deploy"===s1.phase)){const cwv=cloneWars.fleetView(nk);cwv&&(t=cwv[0],A=cwv[1],n=cwv[2])}const a="duel"===gM.dm&&!gM.manual,'
  # Walkers and tanks fire over walls instead of standing silent behind them
  $anchor = 'if(!jxe(e)&&!kj(e,t,A,a,c,h))return ja.objHold='
  $Text = Replace-Anchor $Text $anchor 'if(!jxe(e)&&!/^cw_/.test(e.T.pkey||e.T.key||"")&&!kj(e,t,A,a,c,h))return ja.objHold='

  # No close-up of a dying ship: the camera stays on the fleets
  $anchor = 'function zM(e,t,A,n,a){if(gM.manual)return;'
  $Text = Replace-Anchor $Text $anchor 'function zM(e,t,A,n,a){if(gM.manual||window.__cwSpace)return;'
  # The main menu always opens on one of the game's own tracks
  $anchor = 'o=I,s=xne[a],r=n?n[1]%s.length:D.peek(a,s.length);'
  $Text = Replace-Anchor $Text $anchor 'o=I,s=xne[a],r=N&&s.some(x=>x.includes("smm_hype-seed990101"))?s.findIndex(x=>x.includes("smm_hype-seed990101")):n?n[1]%s.length:D.peek(a,s.length);'
  # Reuse the startup audio context, then hand the playing track to the native mixer and playlist.
  $anchor = 'e&&(J=new e,"running"===J.state&&J.suspend())'
  $Text = Replace-Anchor $Text $anchor 'J=window.__cwStartupMusic?.context??null,J||e&&(J=new e,"running"===J.state&&J.suspend())'
  $anchor = 'n=t.currentTime+.5},feed(e){s=e}'
  $startupHandoff = 'const startup=window.__cwStartupMusic,trackIndex=startup?xne.hype.indexOf(startup.file):-1;if(trackIndex>=0&&startup.context===t){delete window.__cwStartupMusic;startup.handoff(A);O=!0;startup.track.then(track=>{O=!1;if(track&&track.end>t.currentTime){S=track;H="hype";u.push(["hype",trackIndex]);zne(Fne.hype[trackIndex])}else B(t.currentTime)})}'
  $Text = Replace-Anchor $Text $anchor ('n=t.currentTime+.5;' + $startupHandoff + '},feed(e){s=e}')
  # Leaving the menu gives the player their setup back
  $anchor = 'title(e){e!==N&&(N=e,e&&C())}'
  $Text = Replace-Anchor $Text $anchor 'title(e){e!==N&&(N=e,e&&(H=null,C()))}'
  $anchor = 'function QAe(){nne.g&&hne(),'
  $Text = Replace-Anchor $Text $anchor 'function QAe(){nne.g&&hne(),cloneWars.titleEnd(P1),'

  # Update the cockpit before culling and drawing, using the latest simulation step.
  $anchor = 'function fye(){kBe++,'
  $Text = Replace-Anchor $Text $anchor 'function fye(){if(cloneWars.pilotCamera(eS,performance.now()/1e3)){gS.uCam.value.copy(eS.position);eS.getWorldDirection(gS.uFoc.value).multiplyScalar(35).add(eS.position);mM.setFromMatrixColumn(eS.matrixWorld,0);fM.setFromMatrixColumn(eS.matrixWorld,1)}kBe++,'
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
  $anchor = 'function*L0(e){s1.vHeld=0,'
  $Text = Replace-Anchor $Text $anchor 'function*L0(e){cloneWars.fleetRule(P1,Gt,"undefined"!=typeof yAe&&yAe.open);s1.vHeld=0,'
  # Ships cast no shadow on a floor that is not there
  $anchor = 'if(t.fly||t.T.hover||t.T.glide)return A[n]=s,'
  $Text = Replace-Anchor $Text $anchor 'if(window.__cwSpace)return A[n]=s,A[n+1]=A[n+2]=0,void(A[n+3]=0);if(t.fly||t.T.hover||t.T.glide)return A[n]=s,'
  # Space is flat: no hills and no mountains on the horizon
  $anchor = 'function ZT(e,t){const A=t-jT.cz;let n=1.6+'
  $Text = Replace-Anchor $Text $anchor 'function ZT(e,t){if(window.__cwSpace)return 1.3;const A=t-jT.cz;let n=1.6+'
  # Nobody digs trenches in space
  $anchor = 'if(!P1.dig)return Fyt.call(this,e);'
  $Text = Replace-Anchor $Text $anchor 'if(!P1.dig||"space"===pO.k)return Fyt.call(this,e);'
  # Mod vehicles hold their distance instead of driving up to a blocked target
  $anchor = 'if(!n.ram){const o=function(e,t,A,n,a,o){'
  $Text = Replace-Anchor $Text $anchor 'if(!n.ram&&!/^cw_/.test(n.pkey||n.key||"")){const o=function(e,t,A,n,a,o){'
  # Mod vehicles turn to face their target much faster
  $anchor = 'const n=fIe[e.T.mbt?"mbt":e.T.vehicle]||fIe.tank;'
  $Text = Replace-Anchor $Text $anchor 'const n=/^cw_/.test(e.T.pkey||e.T.key||"")?{t:1.2,acc:1.4,tr:2.4}:fIe[e.T.mbt?"mbt":e.T.vehicle]||fIe.tank;'
  # A blast cannot knock the head off a B2
  $anchor = 't.sev.hd||t.T.vehicle||t.T.beast||t.T.big||t.fly&&"bats"===t.kind||(t.severHead(c,h),t.hp=0)'
  $Text = Replace-Anchor $Text $anchor 't.sev.hd||t.T.vehicle||t.T.beast||t.T.big||"cw_super_droid"===(t.T.pkey||t.T.key)||t.fly&&"bats"===t.kind||(t.severHead(c,h),t.hp=0)'
  $anchor = 'window.__dbg.knobs={grade:tO,lod:PBe,grass:e=>_Be=e,fit:s9};'
  $tactics = 'void 0;const cloneWarsForce=cloneWars.installTactics(Ik,()=>s1,OC,dk,q_,S=>S===(Vxe[SKe.on?SKe.me:0]&&Vxe[SKe.on?SKe.me:0].u)||!!Xy(S)||!!S.fireFlee||S.morS==="broken",()=>nk,()=>(Vxe[SKe.on?SKe.me:0]&&Vxe[SKe.on?SKe.me:0].u),(S,v,c,k)=>{const ink=SZ({bolt:c});Gp(v.x,v.y+1,v.z,ink.c,2.4,.25,5);if(k==="lightning"){for(let i=1;i<=6;i++){const f=i/7;Du(S.x+(v.x-S.x)*f,S.y+1.25+(v.y-S.y)*f,S.z+(v.z-S.z)*f,Math.cos(i*2.4)*.7,.3,Math.sin(i*2.4)*.7,.14,i%2?ink.c:ink.l,.24,2)}Yne.at("ehit",v.x,v.y+1,v.z,.45,.6)}},qT,QX);const cloneWarsSolve=Ik.prototype.solve;Ik.prototype.solve=function(){const r=cloneWarsSolve.call(this);cloneWars.poseDroidAndGuard(this,s1.t);return r;};cloneWars.installDebris(Ik,(k,r,f)=>{if(!RT[k]){IT(k,r,.3,()=>{const l=qo(zo);f((x,y,c)=>$o(l,x,y,1,1,c,!1));_o(l)});RT[k].cwPart=1}},(k,sc,p,vx,vy,vz,spin)=>Mx(k,sc,p,vx,vy,vz,spin,null,null),()=>"space"===pO.k);cloneWars.installFlight(Ik,()=>s1,()=>nk,()=>({x:xT,z:FT,cz:jT.cz}),()=>(Vxe[SKe.on?SKe.me:0]&&Vxe[SKe.on?SKe.me:0].u),(S,x,y,z,vx,vy,vz,w)=>{Px(S,"ball",x,y,z,vx,vy,vz,w.dmg);const s=Cx[Cx.length-1];s&&s.sh===S&&(s.tr=!0,s.plasma=!0,s.ox=s.oy=s.oz=0);Yne.at(w.sound,x,y,z,.6,.5)},vt);'
  return (Replace-Anchor $Text $anchor ($tactics + $anchor))
}
Write-Host "Patching app.asar from app.asar.bak..."
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
Write-Host "Clone Wars mod v1.1.15: support for game update 1.12.10 (and 1.12.6, 1.12.5, 1.12.4, 1.12.1, 1.12.0, 1.11.11)" -ForegroundColor Cyan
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
