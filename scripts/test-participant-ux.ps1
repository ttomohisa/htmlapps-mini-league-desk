$ErrorActionPreference = "Stop"
Set-StrictMode -Version Latest

$Root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$SourcePath = Join-Path $Root "src\index.template.html"
$source = Get-Content -Raw -Encoding UTF8 $SourcePath

$required = @(
  'id="participantForm"',
  'id="addParticipantButton"',
  'id="setupOptions"',
  'id="bulkDetails"',
  "function startParticipantEdit",
  "function commitParticipantEdit",
  "participant-edit-input",
  "createActionButton('edit'",
  "createActionButton('save'",
  "createActionButton('cancel'",
  "participant-drag-ghost",
  "is-drag-placeholder",
  "function positionRosterDragGhost",
  "function animateRosterReflow",
  "function rosterOrderFromPlaceholder",
  "function cancelParticipantDrag",
  "cloneNode(true)",
  "ghost.style.left",
  "window.addEventListener('pointermove'",
  "window.addEventListener('pointerup'",
  "window.addEventListener('pointercancel'",
  "window.addEventListener('blur'",
  "element.animate(",
  "window.scrollBy",
  "body.is-roster-dragging",
  "document.body.classList.add('is-roster-dragging')",
  "document.body.classList.remove('is-roster-dragging')"
)

foreach ($token in $required) {
  if (-not $source.Contains($token)) {
    throw "Participant UX marker is missing: $token"
  }
}

$jaHeadline = ([string][char]0x7D50) + [char]0x679C + [char]0x3092 + [char]0x5165 + [char]0x308C + [char]0x308B + [char]0x3068 + [char]0x9806 + [char]0x4F4D + [char]0x304C + [char]0x3059 + [char]0x3050 + [char]0x5206 + [char]0x304B + [char]0x308B
$jaOldHeadline = ([string][char]0x7D50) + [char]0x679C + [char]0x3092 + [char]0x5165 + [char]0x308C + [char]0x308B + [char]0x3068 + [char]0x3001 + [char]0x9806 + [char]0x4F4D + [char]0x304C + [char]0x3059 + [char]0x3050 + [char]0x5206 + [char]0x304B + [char]0x308B
if ($source.Contains($jaOldHeadline)) {
  throw "Old Japanese hero punctuation remains."
}
if ($source.Contains($jaHeadline) -or $source.Contains('id="heroTitle"')) {
  throw "The removed hero headline must not return."
}
if (-not $source.Contains('id="pageIntro" class="page-intro"')) {
  throw "The compact page introduction is missing."
}

$formStart = $source.IndexOf('id="participantForm"')
$optionsStart = $source.IndexOf('id="setupOptions"')
$startButton = $source.IndexOf('id="confirmParticipantsButton"')
$listStart = $source.IndexOf('id="rosterList"')
if ($formStart -lt 0 -or $formStart -gt $optionsStart -or $startButton -gt $listStart) {
  throw "The name field and start action must be available before optional settings or a long roster."
}
if ($source.Contains('id="showParticipantAddButton"')) {
  throw "Single entry must not require a preliminary button."
}
if ($source -notmatch '<details[^>]+id="bulkDetails"') {
  throw "Bulk entry must remain available without blocking individual entry."
}

if (-not $source.Contains("candidate.id !== participantId")) {
  throw "Inline rename must exclude the participant being edited from duplicate checks."
}
if (-not $source.Contains("translate('duplicateName')")) {
  throw "Inline rename duplicate-name error handling is missing."
}

Write-Host "[OK] Participant setup UX regression checks passed." -ForegroundColor Green

$addAreaMatch = [regex]::Match($source, '(?s)\.participant-add-area\s*\{(?<body>.*?)\}')
if (-not $addAreaMatch.Success) { throw "Participant add-area CSS block is missing." }
if ($addAreaMatch.Groups['body'].Value -match 'border-top|padding-top') {
  throw "Participant add area must not render a horizontal separator."
}
if ($source -notmatch 'details\.participant-bulk-details\s*\{[\s\S]*?border-top:\s*0') {
  throw "Bulk participant disclosure must not render a horizontal separator."
}
