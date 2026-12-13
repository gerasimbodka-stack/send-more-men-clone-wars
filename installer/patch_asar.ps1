param(
  [string]$GameDir = "",
  [switch]$Uninstall
)

$ErrorActionPreference = "Stop"

function Find-GameDir {
  param([string]$Hint)
  if ($Hint -and (Test-Path (Join-Path $Hint "resources\app.asar"))) {
    return (Resolve-Path $Hint).Path
  }

  $steamRoots = New-Object System.Collections.Generic.List[string]
  try {
    $reg = Get-ItemProperty -Path "HKCU:\Software\Valve\Steam" -ErrorAction SilentlyContinue
    if ($reg -and $reg.SteamPath) { $steamRoots.Add(($reg.SteamPath -replace '/', '\')) }
  } catch {}
  foreach ($p in @("C:\Program Files (x86)\Steam", "C:\Program Files\Steam", "D:\Steam", "E:\Steam", "F:\Steam", "D:\SteamLibrary", "E:\SteamLibrary")) {
    if ((Test-Path $p) -and -not $steamRoots.Contains($p)) { $steamRoots.Add($p) }
  }

  $libs = New-Object System.Collections.Generic.List[string]
  foreach ($root in $steamRoots) {
    if (-not $libs.Contains($root)) { $libs.Add($root) }
    $vdf = Join-Path $root "steamapps\libraryfolders.vdf"
    if (Test-Path $vdf) {
      $lines = Get-Content $vdf -ErrorAction SilentlyContinue
      foreach ($line in $lines) {
        if ($line -match '"path"\s+"([^"]+)"') {
          $lp = $matches[1] -replace '\\\\', '\'
          if ((Test-Path $lp) -and -not $libs.Contains($lp)) { $libs.Add($lp) }
        }
      }
    }
  }

  foreach ($lib in $libs) {
    $cand = Join-Path $lib "steamapps\common\SEND MORE MEN"
    if (Test-Path (Join-Path $cand "resources\app.asar")) {
      return $cand
    }
  }
  return $null
}

$resolvedGame = Find-GameDir -Hint $GameDir
if (-not $resolvedGame) {
  $inputDir = Read-Host "Could not auto-detect SEND MORE MEN. Paste full game folder path"
  $resolvedGame = Find-GameDir -Hint $inputDir.Trim('"')
}
if (-not $resolvedGame) {
  Write-Host "[ERROR] Could not find resources\app.asar in the specified folder." -ForegroundColor Red
  exit 1
}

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
  if (-not $current.Contains('cloneWars.registerArmies(xt,Ft')) {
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
$isCurrentPatched = [System.Text.Encoding]::UTF8.GetString([System.IO.File]::ReadAllBytes($asarPath)).Contains('cloneWars.registerArmies(xt,Ft')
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

function Patch-IndexHtml {
  param([string]$Text)
  $sourcePath = Join-Path $repoRoot 'src\clone-wars.js'
  $modSource = ([IO.File]::ReadAllText($sourcePath) -replace ([string][char]13 + [char]10), ([string][char]10))
  $anchor = 'for(const kSt in xt){const CSt=xt[kSt];'
  $Text = Replace-Anchor $Text $anchor ($modSource + [char]10 + 'cloneWars.registerArmies(xt,Ft,Gt);' + $anchor)

  $anchor = 'const lte=["line","column","wedge","loose","horns","schiltron"],Ete=Object.keys(xt).filter(q)'
  $combat = 'const cloneWarsFlush=cloneWars.installCombat(Kb,()=>A$,Ux,Dx,(p,c,r)=>{const ink=hz({bolt:c});TO(p.x,p.y,p.z,ink.c,2.8,.18,r);for(let i=0;i<6;i++)aS(p.x,p.y,p.z,Math.cos(i*2.4)*2,1+i*.7,Math.sin(i*2.4)*2,.075,i%2?ink.c:ink.l,.22,2)});'
  $Text = Replace-Anchor $Text $anchor ('cloneWars.registerVisuals(dh,Th,Uh,td,oh,rh,xo,Bh,Cc,kc-1);' + $combat + $anchor)
  $anchor = 'draw(){const e=this.j,t=this.pal,A=this.dir,n=this.sev,a=this.G;Ad=this.flash>0,c2=t,this.cwO=null;const o=nd,s=vi(this),r=yo(Co),i=yo(Uo),l=yo(Bo);'
  $Text = Replace-Anchor $Text $anchor ($anchor + 'if(cloneWars.drawMarcher(i,this,o,wo,xo,A$.t)||cloneWars.drawDroideka(i,this,o,wo,xo,A$.t)){Po(i);return;}')
  $anchor = 't.band&&wo(i,c(.95,-2.5),h(.95),c(.1,2.5),h(.1),2,o(t.band),!1),Po(r),Po(i),Po(l)'
  $Text = Replace-Anchor $Text $anchor ($anchor.Replace(',Po(r)', ',cloneWars.drawGuardTrail(i,this,A,o,wo,A$.t),cloneWars.drawDamage(i,this,A,o,xo,A$.t),Po(r)'))
  $anchor = 'case"skiff":case"slance":{const A=o(e.D&&e.D.palette&&e.D.palette.plasma'
  $Text = Replace-Anchor $Text $anchor 'case"skiff":case"slance":{if(t.key==="cw_aat"||t.pkey==="cw_aat"){D=cloneWars.paintAat(d,T,S,u,M,o,a,n);break;}const A=o(e.D&&e.D.palette&&e.D.palette.plasma'
  $anchor = 'const bz=.6,Lz=e=>e.T&&"mech"===e.T.vehicle?Dz[e.T.rig]||Dz.std:null;'
  $Text = Replace-Anchor $Text $anchor ('cloneWars.registerVehicleRig(Dz);' + $anchor)
  $anchor = 'Po(S),Po(u),Po(O),e._muz=K||j||'
  $Text = Replace-Anchor $Text $anchor ('"cw_atrt"===t.rig&&!a&&cloneWars.paintWalkerCockpit(O,I,s,y),'+$anchor)
  $anchor = 'case"act":this.updAct(e),this.act.A.missile&&Aye(this)&&twe(this)?t=nwe(this)'
  $Text = Replace-Anchor $Text $anchor 'case"act":this.updAct(e),(t=cloneWars.fireMovement(this,A$.t))?t:this.act.A.missile&&Aye(this)&&twe(this)?t=nwe(this)'
  $anchor = 'if(Xc=this.clubKit,1!==Nwe(this)||'
  $Text = Replace-Anchor $Text $anchor 'if(Xc=this.clubKit,cloneWars.hasSaber(this)||1!==Nwe(this)||'
  $anchor = 'finally{Ha(),hCe.on&&('
  $Text = Replace-Anchor $Text $anchor 'finally{cloneWarsFlush();cloneWarsForce();Ha(),hCe.on&&('
  $anchor = 'c=A[2];for(let A=0;A<(t.pellets||1);A++){let n=e.dx,a=e.dz,o=i;'
  $Text = Replace-Anchor $Text $anchor 'c=A[2],cw=cloneWars.beginSalvo(this);for(let A=0;A<(cw?cw.length:t.pellets||1);A++){let n=e.dx,a=e.dz,o=i;'
  $anchor = 'Ux(this,"ball",l,E,c,n*r,o,a*r,t.dmg);const s=Dx[Dx.length-1];s&&s.sh===this&&(this.muzzleWorld(),s.ox=Ub[0]-l,s.oy=Ub[1]-E,s.oz=Ub[2]-c,'
  $Text = Replace-Anchor $Text $anchor 'Ux(this,"ball",cw?cw[A][0]:l,cw?cw[A][1]:E,cw?cw[A][2]:c,n*r,o,a*r,cw&&cw.length===2?t.dmg.map(d=>d*.72):t.dmg);const s=Dx[Dx.length-1];s&&s.sh===this&&(this.muzzleWorld(),s.ox=cw?0:Ub[0]-l,s.oy=cw?0:Ub[1]-E,s.oz=cw?0:Ub[2]-c,'
  $anchor = 'Math.min(a.plasma?4.5:5.5,(a.t-(a.rt||0))*s),1,!!a.plasma&&2)'
  $Text = Replace-Anchor $Text $anchor 'Math.min(a.plasma?(cloneWars.heavyBolt(a)?6.4:4.5):5.5,(a.t-(a.rt||0))*s),cloneWars.heavyBolt(a)?1.35:1,!!a.plasma&&(cloneWars.heavyBolt(a)?3:2))'
  $anchor = 'case"sword":$c(e,-3,0,1,0,2,s("#4a3020"))'
  $Text = Replace-Anchor $Text $anchor ('case"cw_jedi_blade":case"cw_sith_blade":cloneWars.drawBlade(e,t,s,$c);break;' + $anchor)
  $anchor = '"modern","horror","fantasy","scifi","misc"],hte=300'
  $Text = Replace-Anchor $Text $anchor '"modern","horror","fantasy","scifi","star wars","force heroes","vehicles","misc"],hte=300'
  $anchor = 'Ute=e=>e.custom?"custom":Cte[e.key]||e.era||"medieval";'
  $Text = Replace-Anchor $Text $anchor 'Ute=e=>cloneWars.armoryTab(e.key)||(e.custom?"custom":Cte[e.key]||e.era||"medieval");'
  $anchor = 'const BAe=e=>Un(e,xt[e],C0e(e)),yAe=["custom","workshop",...Ln.map(e=>e.k),"other"]'
  $Text = Replace-Anchor $Text $anchor 'const BAe=e=>cloneWars.armoryTab(e)||Un(e,xt[e],C0e(e)),yAe=["custom","workshop","star wars","force heroes","vehicles",...Ln.map(e=>e.k),"other"]'
  $anchor = 'window.__dbg.knobs={grade:US,lod:TLe,grass:e=>CLe=e,fit:I5};'
  $tactics = 'void 0;const cloneWarsForce=cloneWars.installTactics(Kb,()=>A$,VL,Pb,zX,u=>u===$h||!!_U(u)||!!u.fireFlee||u.morS==="broken",()=>Db,()=>$h,(u,v,c,k)=>{const ink=hz({bolt:c});TO(v.x,v.y+1,v.z,ink.c,2.4,.25,5);if(k==="lightning"){for(let i=1;i<=6;i++){const f=i/7;aS(u.x+(v.x-u.x)*f,u.y+1.25+(v.y-u.y)*f,u.z+(v.z-u.z)*f,Math.cos(i*2.4)*.7,.3,Math.sin(i*2.4)*.7,.14,i%2?ink.c:ink.l,.24,2)}Yee.at("ehit",v.x,v.y+1,v.z,.45,.6)}},Ld,jQ);const cloneWarsSolve=Kb.prototype.solve;Kb.prototype.solve=function(){const r=cloneWarsSolve.call(this);cloneWars.poseDroidAndGuard(this,A$.t);return r;};'
  return (Replace-Anchor $Text $anchor ($tactics + $anchor))
}
Write-Host "Patching app.asar from app.asar.bak..."
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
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
Write-Host "[OK] Clone Wars installed. Open Custom Battle and pick the STAR WARS category." -ForegroundColor Green
