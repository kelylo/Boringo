"""Boringo V2.10 — Electric Acid Lime (#D6FF00) + Pitch Obsidian (#0A0B0A) + Crisp Mist (#F4F6F0) Liquid Glass.
Strict WCAG AA/AAA contrast:
  - Light canvas: #F4F6F0 with pure-white frosted cards, #0A0B0A ink, deep olive #3B5800 accent links/text
  - Dark canvas:  #0A0B0A with frosted obsidian cards, #F4F6F0 ink, Acid Lime #D6FF00 accent highlights
  - Primary buttons, active nav lens & toggles: Acid Lime #D6FF00 with Pitch Obsidian #0A0B0A ink/icons
  - ZERO Mineral Teal leftovers; frosted double-layered .tick-btn with tactile Acid Lime pop animation.
"""
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(HERE, "..", "boringo-upload", "assets")

CSS_PATH = os.path.join(ASSETS, "styles.css")
SH_PATH = os.path.join(ASSETS, "shell.js")
assert os.path.isfile(CSS_PATH) and os.path.isfile(SH_PATH)

css = open(CSS_PATH, encoding="utf-8").read()
b_start = css.find("/*BOBO:START*/")
b_end = css.find("/*BOBO:END*/")
assert b_start > 0 and b_end > b_start
bobo_keep = css[b_start:]
base = css[:b_start]

# Strip any previously appended refinement block so re-runs are 100% idempotent
prev_marker = base.find("/* ═══ Boringo V2.")
if prev_marker > 0:
    base = base[:prev_marker]

font_end = base.find(":root,:root[data-t=light]{")
if font_end < 0:
    font_end = base.find(":root{")
body_start = base.find(":root[data-s=s]")
assert font_end > 0 and body_start > font_end

NEW_TOKENS = (
    ':root,:root[data-t=light]{'
    '--pri:#0A0B0A;--pri2:#3B5800;--sec:#D6FF00;--sec2:#4CE062;--sec-ink:#0A0B0A;'
    '--cat-sky:#7EB5E6;--cat-sage:#4CE062;--cat-gold:#D6FF00;--cat-rose:#B5AEDB;--cat-coral:#D6FF00;'
    '--bg:#F4F6F0;'
    '--blob1:rgba(214,255,0,.22);--blob2:rgba(76,224,98,.14);--blob3:rgba(190,235,40,.12);--blob4:rgba(10,11,10,.05);'
    '--ink:#0A0B0A;--ink2:#363C32;--mu:#5B6355;--sub:#5B6355;'
    '--ln:rgba(10,11,10,.08);--ln2:rgba(10,11,10,.14);'
    '--sf:rgba(255,255,255,.88);--srf:rgba(255,255,255,.86);--sf-hi:rgba(255,255,255,.98);--sf-solid:#FFFFFF;--sf2:rgba(232,237,224,.78);'
    '--glass:rgba(244,246,240,.78);--glass2:rgba(251,252,248,.90);'
    '--rim:rgba(255,255,255,.94);--rim-outer:rgba(10,11,10,.085);'
    '--tint:rgba(10,11,10,.05);'
    '--ac:#D6FF00;--ac-l:#EEFF7A;--acfg:#0A0B0A;'
    '--on:rgba(214,255,0,.28);--onln:rgba(116,158,0,.38);--track:rgba(10,11,10,.09);'
    '--ok:#178A47;--okbg:rgba(23,138,71,.12);'
    '--warn:#9E6B0C;--warnbg:rgba(158,107,12,.12);'
    '--bad:#C43B2B;--badbg:rgba(196,59,43,.10);'
    '--liq1:#D6FF00;--liq2:#4CE062;--full1:#D6FF00;--full2:#22B854;'
    '--nav-bg:rgba(255,255,255,.72);--nav-btn:rgba(255,255,255,.88);--nav-act:#D6FF00;--nav-act-fg:#0A0B0A;--nav-rim:rgba(255,255,255,.94);'
    '--lens-sh:0 8px 20px -6px rgba(130,170,0,.42),inset 0 1px 0 rgba(255,255,255,.65);'
    '--sh:0 1px 2px rgba(10,11,10,.04),0 10px 26px -18px rgba(10,11,10,.12);'
    '--sh2:0 22px 48px -20px rgba(10,11,10,.20);'
    '--blur:saturate(190%) blur(24px);'
    '--r:20px;--r2:13px;--toph:58px;--tabh:62px;'
    '--f:"Manrope",ui-sans-serif,-apple-system,"Segoe UI",Roboto,sans-serif;'
    '--d:"Fraunces",Georgia,"Times New Roman",serif;'
    '--ease:cubic-bezier(.22,.8,.22,1);--spring:cubic-bezier(.28,1.3,.42,1);color-scheme:light}'
    ':root[data-t=dark]{'
    '--pri:#F4F6F0;--pri2:#D6FF00;--sec:#D6FF00;--sec2:#4CE062;--sec-ink:#0A0B0A;'
    '--cat-sky:#7EB5E6;--cat-sage:#4CE062;--cat-gold:#D6FF00;--cat-rose:#B5AEDB;--cat-coral:#D6FF00;'
    '--bg:#0A0B0A;'
    '--blob1:rgba(214,255,0,.14);--blob2:rgba(76,224,98,.08);--blob3:rgba(214,255,0,.05);--blob4:rgba(255,255,255,.03);'
    '--ink:#F4F6F0;--ink2:#C2C9BD;--mu:#8C9587;--sub:#8C9587;'
    '--ln:rgba(244,246,240,.08);--ln2:rgba(244,246,240,.15);'
    '--sf:rgba(20,23,19,.86);--srf:rgba(23,26,21,.84);--sf-hi:rgba(244,246,240,.07);--sf-solid:#141713;--sf2:rgba(30,34,28,.86);'
    '--glass:rgba(10,11,10,.78);--glass2:rgba(18,21,17,.90);'
    '--rim:rgba(244,246,240,.12);--rim-outer:rgba(244,246,240,.09);'
    '--tint:rgba(214,255,0,.10);'
    '--ac:#D6FF00;--ac-l:#EEFF7A;--acfg:#0A0B0A;'
    '--on:rgba(214,255,0,.18);--onln:rgba(214,255,0,.44);--track:rgba(244,246,240,.12);'
    '--ok:#5CE67F;--okbg:rgba(92,230,127,.14);'
    '--warn:#E8C95A;--warnbg:rgba(232,201,90,.14);'
    '--bad:#FF8F82;--badbg:rgba(255,143,130,.14);'
    '--liq1:#D6FF00;--liq2:#4CE062;--full1:#D6FF00;--full2:#4CE062;'
    '--nav-bg:rgba(18,21,17,.74);--nav-btn:rgba(30,34,28,.80);--nav-act:#D6FF00;--nav-act-fg:#0A0B0A;--nav-rim:rgba(244,246,240,.16);'
    '--lens-sh:0 8px 24px -6px rgba(214,255,0,.38),inset 0 1px 0 rgba(255,255,255,.55);'
    '--sh:0 2px 6px rgba(0,0,0,.46),0 14px 30px -18px rgba(0,0,0,.70);'
    '--sh2:0 24px 56px -20px rgba(0,0,0,.84);color-scheme:dark}'
    '@media(prefers-color-scheme:dark){:root[data-t=auto]{'
    '--pri:#F4F6F0;--pri2:#D6FF00;--sec:#D6FF00;--sec2:#4CE062;--sec-ink:#0A0B0A;'
    '--cat-sky:#7EB5E6;--cat-sage:#4CE062;--cat-gold:#D6FF00;--cat-rose:#B5AEDB;--cat-coral:#D6FF00;'
    '--bg:#0A0B0A;'
    '--blob1:rgba(214,255,0,.14);--blob2:rgba(76,224,98,.08);--blob3:rgba(214,255,0,.05);--blob4:rgba(255,255,255,.03);'
    '--ink:#F4F6F0;--ink2:#C2C9BD;--mu:#8C9587;--sub:#8C9587;'
    '--ln:rgba(244,246,240,.08);--ln2:rgba(244,246,240,.15);'
    '--sf:rgba(20,23,19,.86);--srf:rgba(23,26,21,.84);--sf-hi:rgba(244,246,240,.07);--sf-solid:#141713;--sf2:rgba(30,34,28,.86);'
    '--glass:rgba(10,11,10,.78);--glass2:rgba(18,21,17,.90);'
    '--rim:rgba(244,246,240,.12);--rim-outer:rgba(244,246,240,.09);'
    '--tint:rgba(214,255,0,.10);'
    '--ac:#D6FF00;--ac-l:#EEFF7A;--acfg:#0A0B0A;'
    '--on:rgba(214,255,0,.18);--onln:rgba(214,255,0,.44);--track:rgba(244,246,240,.12);'
    '--ok:#5CE67F;--okbg:rgba(92,230,127,.14);'
    '--warn:#E8C95A;--warnbg:rgba(232,201,90,.14);'
    '--bad:#FF8F82;--badbg:rgba(255,143,130,.14);'
    '--liq1:#D6FF00;--liq2:#4CE062;--full1:#D6FF00;--full2:#4CE062;'
    '--nav-bg:rgba(18,21,17,.74);--nav-btn:rgba(30,34,28,.80);--nav-act:#D6FF00;--nav-act-fg:#0A0B0A;--nav-rim:rgba(244,246,240,.16);'
    '--lens-sh:0 8px 24px -6px rgba(214,255,0,.38),inset 0 1px 0 rgba(255,255,255,.55);'
    '--sh:0 2px 6px rgba(0,0,0,.46),0 14px 30px -18px rgba(0,0,0,.70);'
    '--sh2:0 24px 56px -20px rgba(0,0,0,.84);color-scheme:dark}}'
)
base = base[:font_end] + NEW_TOKENS + base[body_start:]

# Normalize legacy Mineral Teal literals in base bundle CSS to Acid Lime / Pitch Obsidian / Mist
base = base.replace("#238B8C", "#D6FF00").replace("#238b8c", "#D6FF00")
base = base.replace("#45B5B6", "#D6FF00").replace("#176668", "#A6CF00").replace("#145658", "#0A0B0A")
base = base.replace("#8AD4D7", "#D6FF00").replace("#47CC7B", "#4CE062")
base = base.replace("rgba(35,139,140,", "rgba(214,255,0,").replace("rgba(35, 139, 140,", "rgba(214, 255, 0,")
base = base.replace("#F2F7F6", "#F4F6F0").replace("#111616", "#0A0B0A").replace("#192020", "#141713")
base = base.replace("#151818", "#0A0B0A").replace("#0E3B3C", "#161B12")
base = base.replace("rgba(21,24,24,", "rgba(10,11,10,").replace("rgba(21, 24, 24,", "rgba(10, 11, 10,")
base = base.replace("rgba(242,247,246,", "rgba(244,246,240,").replace("rgba(242, 247, 246,", "rgba(244, 246, 240,")
base = base.replace("input:checked+.tg{background:var(--ac)}", "input:checked+.tg{background:var(--sec)}")
base = re.sub(r"min-width:\s*1000px", "min-width:860px", base)
base = re.sub(r"max-width:\s*999px", "max-width:859px", base)

REFINEMENT = """
/* ═══ Boringo V2.10 — Electric Acid Lime & Pitch Obsidian Liquid Glass ═══ */
html, body { overflow-x: clip; overflow-y: auto; }
body { background: var(--bg); color: var(--ink); font-family: var(--f); min-height: 100dvh; }
body:before {
  background:
    radial-gradient(50vmax 38vmax at 8% 0%, var(--blob1), transparent 70%),
    radial-gradient(46vmax 36vmax at 94% 6%, var(--blob2), transparent 68%),
    radial-gradient(42vmax 34vmax at 12% 98%, var(--blob3), transparent 72%),
    radial-gradient(40vmax 32vmax at 88% 92%, var(--blob4), transparent 72%);
}
dialog:focus, .bbb:focus, .shb:focus { outline: none; }
button:focus-visible, a:focus-visible, input:focus-visible, select:focus-visible, textarea:focus-visible {
  outline: 2px solid var(--pri2);
  outline-offset: 2px;
}

/* Crisp toggle contrast — dark thumb on Acid Lime track */
input:checked + .tg { background: var(--sec) !important; }
input:checked + .tg:after { background: #0A0B0A !important; }

/* Restrained Liquid Glass surface cards */
.card, .sum, .sset, .m3, .pg2, .gbx, .exc, .mrow, .ntl li, .wli, .trio div, .nudge, .dnav, .rwk, .kp, .lvls li, .phero, .stile, .sstat button, .nxt, .titem {
  background: var(--sf);
  border: 1px solid var(--rim-outer);
  box-shadow: var(--sh), inset 0 1px 0 var(--rim);
}
.stiles { gap: 1px; background: var(--ln); border-radius: 22px; overflow: hidden; border: 1px solid var(--rim-outer); box-shadow: var(--sh); }
.stiles .stile { border: 0; border-radius: 0; box-shadow: none; background: var(--sf-solid); }
.nxt { background: linear-gradient(155deg, var(--sf-hi) 0%, var(--sf) 72%); border-radius: 24px; }

/* True Liquid Glass on floating & layered chrome */
.top, .side, .tab, dialog.sheet, .toast, .pkbar, .rmc, .bnudge {
  -webkit-backdrop-filter: var(--blur);
  backdrop-filter: var(--blur);
}
.top { background: var(--glass); border-bottom: 1px solid var(--ln); }
.top.lift { background: var(--glass2); box-shadow: 0 12px 30px -22px rgba(10, 11, 10, .24); }
.top .ib, .rmc .ib, .dnav .ib {
  border-radius: 999px;
  background: var(--sf);
  border: 1px solid var(--rim-outer);
  box-shadow: inset 0 1px 0 var(--rim);
  transition: background-color .16s ease, color .16s ease, border-color .16s ease, transform .14s var(--spring);
}
@media (hover: hover) {
  .top .ib:hover, .rmc .ib:hover, .dnav .ib:hover { color: var(--pri2); border-color: var(--onln); }
}
.side {
  background: var(--glass2);
  border-right: 1px solid var(--rim-outer);
  box-shadow: var(--sh2), inset -1px 0 0 var(--rim);
  overflow-y: auto;
}
.side nav a { border-radius: 14px; font-weight: 600; color: var(--ink2); transition: background-color .18s ease, color .18s ease; }
@media (hover: hover) {
  .side nav a:not([aria-current=page]):hover { background: var(--tint); color: var(--ink); }
}
.side nav a[aria-current=page], .side nav a[aria-current=page]:hover {
  background: #D6FF00;
  color: #0A0B0A !important;
  box-shadow: var(--lens-sh);
}
.side nav a[aria-current=page] .ic, .side nav a[aria-current=page]:hover .ic { stroke-width: 2.25; color: #0A0B0A !important; }

/* Primary buttons — Electric Acid Lime with Pitch Obsidian text (WCAG AAA) */
.btn {
  border-radius: 999px;
  font-weight: 760;
  min-height: 44px;
  padding: 0 22px;
  letter-spacing: -0.015em;
  background: #D6FF00;
  color: #0A0B0A !important;
  border: 1px solid rgba(10, 11, 10, .10);
  box-shadow: 0 8px 20px -10px rgba(130, 170, 0, .46), inset 0 1px 0 rgba(255, 255, 255, .62);
  transition: transform .15s var(--spring), box-shadow .18s ease, filter .18s ease;
}
.btn .ic { stroke: #0A0B0A; }
.btn:hover { filter: brightness(1.04); }
.btn.sm { min-height: 38px; padding: 0 16px; font-size: .83rem; }
.btn.o {
  background: var(--sf-solid);
  color: var(--ink) !important;
  border: 1px solid var(--ln2);
  box-shadow: 0 1px 2px rgba(10, 11, 10, .05);
}
.btn.o .ic { stroke: var(--ink); }
:root[data-t=dark] .btn.o { background: var(--sf2); border-color: var(--ln2); color: var(--ink) !important; box-shadow: inset 0 1px 0 rgba(255, 255, 255, .07); }
@media(prefers-color-scheme:dark) { :root[data-t=auto] .btn.o { background: var(--sf2); border-color: var(--ln2); color: var(--ink) !important; box-shadow: inset 0 1px 0 rgba(255, 255, 255, .07); } }
.btn.danger { background: var(--badbg); color: var(--bad) !important; border-color: rgba(196, 59, 43, .24); box-shadow: none; }
.btn:active { transform: scale(.96); }
:root[data-t=dark] :is(.btn:not(.o,.danger),.gstop.done .gdot) {
  background: #D6FF00;
  color: #0A0B0A !important;
  border-color: rgba(255, 255, 255, .28);
  box-shadow: 0 8px 22px -10px rgba(214, 255, 0, .42), inset 0 1px 0 rgba(255, 255, 255, .55);
  text-shadow: none;
}
@media(prefers-color-scheme:dark) {
  :root[data-t=auto] :is(.btn:not(.o,.danger),.gstop.done .gdot) {
    background: #D6FF00;
    color: #0A0B0A !important;
    border-color: rgba(255, 255, 255, .28);
    box-shadow: 0 8px 22px -10px rgba(214, 255, 0, .42), inset 0 1px 0 rgba(255, 255, 255, .55);
    text-shadow: none;
  }
}
.gstop.done .gdot .ic { stroke: #0A0B0A !important; }
.qap-btn[aria-pressed="true"], .dpk.cur, .chiprow button[aria-pressed="true"], .qac button[aria-pressed="true"], .seg.days button[aria-pressed="true"] {
  background: #D6FF00 !important;
  border-color: #D6FF00 !important;
  color: #0A0B0A !important;
}
.in, select.in, textarea.in {
  border-radius: 14px;
  background: var(--sf-solid);
  border: 1px solid var(--ln2);
  color: var(--ink);
  max-width: 100%;
}
:root[data-t=dark] .in, :root[data-t=dark] select.in, :root[data-t=auto] .in { }
:root[data-t=dark] .in, :root[data-t=dark] select.in, :root[data-t=dark] textarea.in { background: var(--sf2); }
@media(prefers-color-scheme:dark) { :root[data-t=auto] .in, :root[data-t=auto] select.in, :root[data-t=auto] textarea.in { background: var(--sf2); } }
.in:focus, select.in:focus, textarea.in:focus { border-color: var(--pri2); box-shadow: 0 0 0 3px var(--on); outline: 0; }
.seg { border-radius: 999px; padding: 4px; background: var(--sf2); border: 1px solid var(--ln); }
.seg button { border-radius: 999px; font-weight: 660; min-height: 36px; }
.seg button[aria-pressed=true] { background: var(--sf-solid); color: var(--ink); box-shadow: 0 2px 8px -2px rgba(10, 11, 10, .14); }
:root[data-t=dark] .seg button[aria-pressed=true] { background: rgba(244, 246, 240, .14); color: #FFFFFF; }
@media(prefers-color-scheme:dark) { :root[data-t=auto] .seg button[aria-pressed=true] { background: rgba(244, 246, 240, .14); color: #FFFFFF; } }
.asklink, .lnk { color: var(--pri2); font-weight: 680; }
.tdk, .sti, .nxk { background: var(--on); color: var(--pri2); }

/* ═══ Frosted Layered Glass 1-Click Tick List (Image 4 inspiration) ═══ */
.tlist { display: flex; flex-direction: column; gap: 10px; }
.tlist-head { display: flex; align-items: center; justify-content: space-between; padding: 2px 4px; font-size: .88rem; }
.tlist-head b { font-weight: 760; color: var(--ink); }
.titem {
  border-radius: 20px;
  padding: 12px 12px 12px 14px;
  display: flex; flex-direction: column; gap: 10px;
  transition: border-color .2s ease, opacity .2s ease, transform .16s var(--spring);
}
.titem.ok { opacity: .78; border-color: var(--onln); }
.titem-main { display: flex; align-items: center; gap: 12px; min-width: 0; }
.tick-btn {
  position: relative; flex: 0 0 44px; width: 44px; height: 44px;
  border-radius: 15px; border: 1.5px solid var(--ln2); padding: 0;
  display: grid; place-items: center; cursor: pointer;
  background: linear-gradient(145deg, rgba(255, 255, 255, .72), rgba(235, 240, 226, .52));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, .82), 0 4px 12px -6px rgba(10, 11, 10, .18);
  transition: transform .18s var(--spring), background .2s ease, border-color .2s ease, box-shadow .22s ease;
}
:root[data-t=dark] .tick-btn {
  background: linear-gradient(145deg, rgba(255, 255, 255, .10), rgba(255, 255, 255, .04));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, .16), 0 6px 14px -8px rgba(0, 0, 0, .55);
}
@media(prefers-color-scheme:dark) {
  :root[data-t=auto] .tick-btn {
    background: linear-gradient(145deg, rgba(255, 255, 255, .10), rgba(255, 255, 255, .04));
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, .16), 0 6px 14px -8px rgba(0, 0, 0, .55);
  }
}
.tick-btn .tick-ic { display: grid; place-items: center; opacity: .28; transform: scale(.76); transition: opacity .16s ease, transform .22s var(--spring); }
.tick-btn .ic { width: 20px; height: 20px; stroke: var(--ink); stroke-width: 2.6; }
.tick-btn:active { transform: scale(.86); }
.tick-btn.on {
  background: linear-gradient(135deg, #D6FF00 0%, #4CE062 100%);
  border-color: rgba(255, 255, 255, .52);
  box-shadow: 0 8px 20px -6px rgba(76, 224, 98, .54), inset 0 1px 0 rgba(255, 255, 255, .72);
  animation: tickPop .34s var(--spring) 1;
}
.tick-btn.on .tick-ic { opacity: 1; transform: scale(1); }
.tick-btn.on .ic { stroke: #0A0B0A; stroke-width: 3; }
@keyframes tickPop { 0% { transform: scale(.84); } 55% { transform: scale(1.10); } 100% { transform: scale(1); } }
.titem-info {
  flex: 1 1 auto; min-width: 0; border: 0; background: none; padding: 2px 0; text-align: left; cursor: pointer;
  display: flex; flex-direction: column; gap: 2px;
}
.titem-info b { font: 700 .98rem/1.25 var(--f); color: var(--ink); overflow-wrap: anywhere; }
.titem.ok .titem-info b { text-decoration: line-through; text-decoration-color: var(--mu); }
.titem-info small { font: 550 .78rem/1.2 var(--f); color: var(--mu); }
.mchip-row { display: flex; flex-wrap: wrap; gap: 6px; padding-left: 56px; }
.mchip-row.wrap { padding-left: 0; margin: 12px 0; }
.mchip {
  display: inline-flex; align-items: center; gap: 5px;
  min-height: 32px; padding: 0 11px; border-radius: 999px;
  border: 1px solid var(--ln2); background: var(--sf2); color: var(--ink2);
  font: 660 .76rem/1 var(--f); cursor: pointer;
  transition: transform .13s var(--spring), background .15s ease, color .15s ease;
}
.mchip .ic { width: 13px; height: 13px; stroke-width: 2.8; }
.mchip.on { background: #D6FF00; border-color: #D6FF00; color: #0A0B0A; }
.mchip.on .ic { stroke: #0A0B0A; }
.mchip:active { transform: scale(.94); }

/* Individual Motivators editor (Progress -> Motivators) */
.mot-add-card { padding: 18px; }
.mot-add-row { display: flex; gap: 8px; align-items: center; }
.mot-add-row .in { flex: 1 1 auto; min-width: 0; }
.mot-what { margin-top: 8px; }
.mot-list { display: flex; flex-direction: column; gap: 10px; margin-top: 12px; }
.mot-row { display: flex; align-items: center; gap: 12px; padding: 12px; border-radius: 20px; }
.mot-av {
  flex: 0 0 42px; width: 42px; height: 42px; border-radius: 50%;
  background: #D6FF00; color: #0A0B0A;
  font: 800 1rem/1 var(--f); display: grid; place-items: center;
}
.mot-fields { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 6px; }
.mot-name { font-weight: 700; min-height: 38px; padding: 6px 10px; }
.mot-note { font-size: .82rem; min-height: 34px; padding: 5px 10px; }
.mot-del { flex: 0 0 auto; color: var(--mu); }
.mot-del:hover { color: var(--bad); }
.mot-chips { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 10px; }
.mot-chip { display: inline-flex; flex-direction: column; gap: 1px; padding: 8px 13px; border-radius: 14px; background: var(--sf2); border: 1px solid var(--ln); }
.mot-chip b { font-size: .88rem; } .mot-chip small { font-size: .74rem; color: var(--mu); }
.stage-hero .stage-main { border-radius: 24px; box-shadow: 0 14px 32px -12px rgba(214, 255, 0, .34); }
.stage-grid { grid-template-columns: repeat(4, minmax(0, 1fr)) !important; }
@media(max-width:440px) { .stage-grid { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; } }
.stage-lock { opacity: .4; filter: grayscale(0.85); }
.stage-grid .bcell img { border-radius: 14px; }
.quick-done-card { padding: 8px 0 4px; text-align: center; }

/* Clean Liquid Glass bottom sheets & desktop modals */
dialog.sheet {
  background: var(--glass2);
  border: 1px solid var(--rim-outer);
  box-shadow: var(--sh2), inset 0 1px 0 var(--rim);
  overflow-x: hidden; overflow-y: auto; max-height: 92dvh; max-width: 100%;
  -webkit-overflow-scrolling: touch;
}
dialog.sheet .shb { overflow-x: hidden; overflow-y: auto; max-height: calc(92dvh - 64px); -webkit-overflow-scrolling: touch; }
@media(min-width:601px) { dialog.sheet { width: min(500px, calc(100vw - 32px)); border-radius: 26px; } }
@media(max-width:600px) { dialog.sheet { margin: auto auto 0; width: 100%; max-width: 100%; border-radius: 26px 26px 0 0; } }
.shd { background: var(--glass2); border-bottom: 1px solid var(--ln); padding: 16px 18px 12px; position: sticky; top: 0; z-index: 2; }
.shb { padding: 14px 18px 22px; }
.chan, .srow { min-width: 0; }
.chan > span:not(.sti):not(.pill), .srow > span { min-width: 0; overflow-wrap: anywhere; }
.chan .btn, .srow .btn { flex: none; }
.srow.qh { flex-wrap: wrap; } .srow.qh > span { flex: 1 1 56%; } .srow.qh > .tg { order: 1; } .srow.qh > .in { order: 2; flex: 1 1 38%; }

/* ═══ Floating Liquid Glass Bottom Navbar — MOBILE ONLY ═══ */
.tab {
  position: fixed; z-index: 45; left: 50%;
  bottom: calc(14px + env(safe-area-inset-bottom, 0px));
  transform: translateX(-50%);
  width: min(336px, calc(100% - 28px));
  height: 62px; padding: 6px;
  display: flex; align-items: center; justify-content: space-between; gap: 6px;
  border-radius: 999px;
  background: var(--nav-bg) !important;
  border: 1px solid var(--rim-outer);
  box-shadow: var(--sh2), inset 0 1px 0 var(--nav-rim);
  -webkit-backdrop-filter: saturate(200%) blur(26px);
  backdrop-filter: saturate(200%) blur(26px);
  isolation: isolate;
}
.tab-lens {
  position: absolute; top: 6px; left: 0; width: 48px; height: 48px;
  border-radius: 999px;
  background: #D6FF00;
  box-shadow: var(--lens-sh);
  pointer-events: none; z-index: 0; opacity: 0;
  transform: translate3d(6px, 0, 0);
  transition: transform .32s cubic-bezier(.22, 1.12, .32, 1), opacity .18s ease;
  will-change: transform;
}
.tab a {
  position: relative; z-index: 1; flex: 1 1 0;
  min-width: 46px; max-width: 50px; height: 48px; margin: 0 auto;
  display: grid; place-items: center; border-radius: 999px;
  background: transparent; border: 0; box-shadow: none;
  color: var(--mu); text-decoration: none;
  transition: color .2s ease, transform .22s var(--spring);
}
@media (hover: hover) { .tab a:not([aria-current=page]):hover { color: var(--ink); } }
.tab a > span { display: grid; place-items: center; transition: transform .22s var(--spring); }
.tab a .ic { width: 21px; height: 21px; stroke-width: 1.9; stroke-linecap: round; stroke-linejoin: round; color: inherit; }
.tab a .tl { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.tab a[aria-current=page], .tab a[aria-current=page]:hover { background: transparent; border: 0; box-shadow: none; color: #0A0B0A !important; }
.tab a[aria-current=page] > span { transform: scale(1.06); }
.tab a[aria-current=page] .ic, .tab a[aria-current=page]:hover .ic { stroke-width: 2.3; color: #0A0B0A !important; }
.tab:not(.has-lens) a[aria-current=page] { background: #D6FF00; box-shadow: var(--lens-sh); }
.tab a:active > span { transform: scale(.86); }
@media(max-width:350px) {
  .tab { width: calc(100% - 20px); height: 56px; gap: 5px; padding: 5px; }
  .tab a { min-width: 42px; max-width: 44px; height: 44px; }
  .tab-lens { width: 44px; height: 44px; top: 5px; }
}
@media(min-width:860px) { body { padding-bottom: 0 !important; } .tab { display: none !important; } }
@media(hover:hover) and (pointer:fine) and (min-width:720px) { body { padding-bottom: 0 !important; } .tab { display: none !important; } }

svg.ic { stroke-linecap: round; stroke-linejoin: round; fill: none; stroke: currentColor; }
.cd b, .mbig, .igbig, .gdot, .bchain b, .trio b { font-variant-numeric: tabular-nums; }

/* Supporting components (Auth, Settings, Nudges, Salute) */
.rhythm-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.rhythm-grid label { display: flex; flex-direction: column; gap: 6px; padding: 12px; border-radius: 18px; background: var(--glass); border: 1px solid var(--rim-outer); font-size: .78rem; color: var(--ink2); font-weight: 650; }
.rhythm-grid .in { min-height: 40px; padding: 6px 10px; font-size: .9rem; }
.nmt-card { display: flex; flex-direction: column; gap: 10px; padding: 16px 18px; margin-bottom: 14px; border-radius: 20px; background: var(--sf); border: 1px solid color-mix(in srgb, var(--warn) 34%, var(--rim-outer)); box-shadow: var(--sh), inset 0 1px 0 var(--rim); }
.nmt-card h3 { font-size: .96rem; margin: 0; } .nmt-card p { margin: 0; font-size: .86rem; color: var(--ink2); line-height: 1.45; }
.road-empty { padding: 30px 22px; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 10px; }
.road-empty h2 { font-size: 1.25rem; margin: 0; } .road-empty p { color: var(--mu); max-width: 44ch; font-size: .9rem; margin: 0; }
.adcard { border: 1px dashed var(--ln2) !important; background: var(--sf2) !important; box-shadow: none !important; border-radius: 18px !important; }
.adzone { min-height: 92px; margin: 18px auto 8px; max-width: 1040px; padding: 0 16px; }
.adtag { display: inline-flex; font-size: .65rem; font-weight: 750; letter-spacing: .08em; text-transform: uppercase; color: var(--mu); padding: 2px 8px; border-radius: 999px; background: var(--tint); margin-bottom: 4px; }

.auth-wrap { display: flex; flex-direction: column; gap: 8px; }
.gbtn-wrap { display: flex; justify-content: center; min-height: 44px; padding: 4px 0; }
.auth-or { display: flex; align-items: center; gap: 10px; font-size: .76rem; color: var(--mu); margin: 4px 0 2px; }
.auth-or:before, .auth-or:after { content: ""; flex: 1; height: 1px; background: var(--ln2); }
.auth-links { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: 10px; flex-wrap: wrap; }
.auth-qbtns { display: flex; flex-direction: column; gap: 8px; }
.auth-gbtn { background: #FFFFFF; color: #0A0B0A; border-color: rgba(10,11,10,.14); }
:root[data-t=dark] .auth-gbtn { background: #1B1F19; color: #F4F6F0; border-color: rgba(244,246,240,.14); }
@media(prefers-color-scheme:dark) { :root[data-t=auto] .auth-gbtn { background: #1B1F19; color: #F4F6F0; border-color: rgba(244,246,240,.14); } }
.auth-forgot { display: flex; justify-content: flex-end; margin: 6px 0 0; }
.auth-forgot .lnk { font-size: 0.82rem; }
.gg-card { display: flex; flex-direction: column; gap: 12px; }
.gg-hero { display: flex; align-items: center; justify-content: center; gap: 14px; padding: 6px 0 2px; }
.gg-mark, .gg-g { width: 48px; height: 48px; border-radius: 16px; display: grid; place-items: center; overflow: hidden; border: 1px solid var(--ln); background: var(--srf); box-shadow: 0 8px 20px -12px rgba(0,0,0,.22); }
.gg-mark img { width: 100%; height: 100%; display: block; }
.gg-arrow .ic { width: 18px; height: 18px; stroke: var(--pri2); stroke-width: 2; }
.gg-lead { margin: 0; text-align: center; font-size: 0.94rem; line-height: 1.45; color: var(--ink); }
.gg-list { margin: 0; padding: 12px 14px; list-style: none; display: flex; flex-direction: column; gap: 8px; border-radius: 16px; background: var(--srf); border: 1px solid var(--ln); }
.gg-list li { display: grid; grid-template-columns: 18px minmax(0, 1fr); gap: 8px; align-items: start; font-size: 0.86rem; line-height: 1.38; color: var(--sub); }
.gg-list .ic { width: 16px; height: 16px; margin-top: 1px; stroke: var(--pri2); stroke-width: 2.4; }
.gg-slot { min-height: 44px; display: grid; place-items: center; }

.acct-card { padding: 16px; border-radius: 22px; background: var(--sf); border: 1px solid var(--rim-outer); box-shadow: var(--sh), inset 0 1px 0 var(--rim); margin-bottom: 18px; }
.acct-top { display: flex; align-items: center; gap: 12px; }
.acct-meta { flex: 1; min-width: 0; }
.acct-meta b { display: block; font-size: 1.02rem; font-weight: 700; color: var(--ink); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.acct-meta small { display: block; font-size: .8rem; color: var(--mu); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.acct-badges { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 5px; }
.acct-badge { display: inline-flex; padding: 2px 8px; border-radius: 999px; font-size: .69rem; font-weight: 700; background: var(--on); color: var(--pri2); border: 1px solid var(--onln); }
.avimg { width: 100%; height: 100%; object-fit: cover; border-radius: 50%; display: block; }
#av.has-img, .pav.has-img { padding: 0 !important; overflow: hidden; border-radius: 50%; background: var(--srf); }
.pav { position: relative; border-radius: 50%; overflow: hidden; aspect-ratio: 1 / 1; flex: 0 0 auto; }
.pav-btn { position: relative; padding: 0; border: 0; background: none; border-radius: 50%; cursor: pointer; display: inline-flex; flex: 0 0 auto; }
.pav-ed { position: absolute; right: -2px; bottom: -2px; width: 22px; height: 22px; border-radius: 50%; background: #D6FF00; color: #0A0B0A; border: 2px solid var(--bg); display: grid; place-items: center; box-shadow: 0 2px 6px rgba(0,0,0,.22); }
.pav-ed .ic { width: 11px; height: 11px; stroke: #0A0B0A; stroke-width: 2.3; }
.ave-wrap { display: flex; flex-direction: column; align-items: stretch; }
.ave-stage { position: relative; width: 220px; height: 220px; margin: 4px auto 0; border-radius: 50%; overflow: hidden; touch-action: none; cursor: grab; background: var(--srf); box-shadow: 0 12px 30px -10px rgba(0,0,0,.28); }
.ave-stage:active { cursor: grabbing; }
.ave-stage canvas { width: 100%; height: 100%; display: block; border-radius: 50%; }
.ave-ring { position: absolute; inset: 0; border-radius: 50%; border: 2px solid #D6FF00; pointer-events: none; }
.ave-zoom { display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: 10px; margin-top: 14px; }
.ave-zoom input[type=range] { width: 100%; accent-color: #D6FF00; }
.ave-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-top: 12px; }
@media(max-width:640px) {
  .stiles { grid-template-columns: 1fr !important; }
  .stile { flex-direction: row !important; align-items: center !important; text-align: left !important; justify-content: flex-start !important; padding: 13px 14px !important; }
  .stile .stt { flex: 1 1 auto !important; text-align: left !important; }
  .stile .chev { display: block !important; flex: 0 0 auto; }
}

.qap-row { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-top: 8px; }
.qap-lbl { font: 700 0.72rem/1 var(--f); text-transform: uppercase; letter-spacing: .06em; color: var(--mu); min-width: 58px; }
.qap-btn { padding: 6px 11px; border-radius: 999px; border: 1px solid var(--ln); background: var(--srf); color: var(--ink); font: 600 0.8rem/1 var(--f); cursor: pointer; }

.bnudge {
  position: fixed; z-index: 44; left: 50%;
  bottom: calc(90px + env(safe-area-inset-bottom, 0px));
  transform: translateX(-50%);
  width: min(350px, calc(100% - 32px));
  display: flex; align-items: center; gap: 10px;
  padding: 11px 14px; border-radius: 999px;
  background: var(--glass2); border: 1px solid var(--onln);
  box-shadow: 0 16px 36px -18px rgba(10, 11, 10, .38), inset 0 1px 0 var(--rim);
  font-size: .82rem; font-weight: 600; color: var(--ink);
  animation: bnudgeIn .34s var(--spring) both;
}
.bnudge i { width: 8px; height: 8px; border-radius: 50%; background: #D6FF00; flex: none; box-shadow: 0 0 0 4px var(--on); }
.bnudge > span { flex: 1; min-width: 0; line-height: 1.3; }
.bnudge button { border: 0; background: none; color: var(--mu); font-size: 1rem; padding: 2px 4px; cursor: pointer; line-height: 1; }
.bnudge.salute { border-radius: 20px; padding: 11px 14px; gap: 11px; left: 14px; right: 86px; transform: none; width: auto; max-width: 390px; z-index: 52; animation: bnudgeInD .34s var(--spring) both; }
.bsal-av { width: 34px !important; height: 34px !important; border-radius: 50%; overflow: hidden; flex: 0 0 34px !important; display: grid; place-items: center; background: var(--on); border: 1px solid var(--onln); }
.bsal-av img { width: 100%; height: 100%; object-fit: cover; display: block; border-radius: 50%; }
.bsal-tx { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.bsal-tx b { font: 700 .86rem/1.2 var(--f); color: var(--ink); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bsal-tx small { font: 500 .78rem/1.28 var(--f); color: var(--ink2); white-space: normal; }
@media(min-width:860px) {
  .bnudge { bottom: 26px; left: auto; right: 102px; transform: none; animation: bnudgeInD .34s var(--spring) both; }
  .bnudge.salute { left: auto; right: 102px; width: min(360px, calc(100vw - 130px)); }
}
@keyframes bnudgeIn { from { opacity: 0; transform: translate(-50%, 14px) scale(.96); } }
@keyframes bnudgeInD { from { opacity: 0; transform: translateY(14px) scale(.96); } }

/* ═══ V2.10 Onboarding — Pitch Obsidian + Acid Lime Hero (Image 1 inspiration) ═══ */
dialog.onb {
  position: fixed; inset: 0;
  width: 100vw; max-width: 100vw;
  height: 100dvh; max-height: 100dvh;
  margin: 0; padding: 0; border: 0; border-radius: 0;
  color: #F4F6F0;
  overflow-y: auto; overflow-x: hidden;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior: contain;
  background:
    radial-gradient(60vmax 46vmax at 50% 18%, rgba(214, 255, 0, .18), transparent 72%),
    radial-gradient(46vmax 36vmax at 88% 92%, rgba(76, 224, 98, .08), transparent 70%),
    #0A0B0A;
}
dialog.onb:not([open]) { display: none; }
dialog.onb::backdrop { background: #0A0B0A; }
dialog.onb form.ob-wrap {
  box-sizing: border-box;
  width: 100%; max-width: none; min-height: 100dvh; height: auto;
  display: flex; flex-direction: column;
  margin: 0 auto;
  padding: max(16px, env(safe-area-inset-top)) clamp(20px, 5vw, 56px) max(28px, env(safe-area-inset-bottom));
  gap: 16px;
}
.ob-top {
  width: 100%; max-width: 920px; margin: 0 auto;
  display: grid; grid-template-columns: 42px minmax(0, 1fr) 40px; align-items: center; gap: 12px;
  flex: 0 0 auto;
}
.ob-back { width: 40px; height: 40px; border-radius: 50%; border: 1px solid rgba(244, 246, 240, .14); background: rgba(255, 255, 255, .06); color: #F4F6F0; display: grid; place-items: center; cursor: pointer; }
.ob-logo { width: 38px; height: 38px; border-radius: 12px; overflow: hidden; display: grid; place-items: center; }
.ob-logo img { width: 100%; height: 100%; display: block; }
.ob-prog { height: 5px; border-radius: 999px; background: rgba(244, 246, 240, .12); overflow: hidden; }
.ob-prog i { display: block; height: 100%; border-radius: 999px; background: #D6FF00; transition: width .32s var(--ease); }
.ob-step { font: 700 0.78rem/1 var(--f); color: #8C9587; text-align: right; font-variant-numeric: tabular-nums; }

.ob-main {
  flex: 1 0 auto;
  width: 100%; max-width: 920px; margin: 0 auto;
  display: flex; flex-direction: column; justify-content: center; gap: 22px;
  padding: 8px 0;
}
.ob-hero-split {
  display: flex; flex-direction: column; align-items: center; text-align: center; gap: 22px;
}
@media(min-width:860px) {
  .ob-hero-split { flex-direction: row; justify-content: space-between; text-align: left; gap: 56px; }
  .ob-hero-split .ob-copy { align-items: flex-start; max-width: 460px; }
  .ob-hero-split .ob-actions { align-items: flex-start; width: 100%; }
}
.ob-blob-stage { display: flex; flex-direction: column; align-items: center; gap: 18px; }
.ob-mark-wrap { width: clamp(190px, 50vw, 310px); height: clamp(190px, 50vw, 310px); display: grid; place-items: center; }
.ob-mark-svg { width: 100%; height: 100%; display: block; overflow: visible; filter: drop-shadow(0 24px 48px rgba(214, 255, 0, .28)); animation: obFloat 5s ease-in-out infinite; }
.ob-eyes { transform-box: fill-box; transform-origin: center; animation: obBlink 5.2s ease-in-out infinite; }
.ob-pupils { translate: var(--mx, 0px) var(--my, 0px); transition: translate 0.14s ease-out; }
@keyframes obFloat { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-7px); } }
@keyframes obBlink { 0%, 92%, 96%, 100% { transform: scaleY(1); } 94% { transform: scaleY(0.10); } }
.ob-stages { display: flex; align-items: center; justify-content: center; gap: 12px; }
.ob-st { width: 52px; height: 52px; border-radius: 16px; display: grid; place-items: center; padding: 3px; background: rgba(255, 255, 255, .05); border: 1px solid rgba(255, 255, 255, .12); transition: transform .2s var(--spring), border-color .2s ease; }
.ob-st.active { border-color: #D6FF00; box-shadow: 0 0 0 3px rgba(214, 255, 0, .18); transform: scale(1.06); }
.ob-st img { width: 100%; height: 100%; border-radius: 12px; display: block; }
.ob-copy { display: flex; flex-direction: column; align-items: center; gap: 12px; max-width: 440px; }
.ob-kicker { font: 800 .72rem/1 var(--f); letter-spacing: .16em; color: #D6FF00; }
.ob-title { margin: 0; font: 700 clamp(2rem, 7.6vw, 3.1rem)/1.04 var(--d); letter-spacing: -0.035em; color: #F4F6F0; text-wrap: balance; }
.ob-title span { color: #8C9587; }
.ob-lead { margin: 0; font-size: clamp(0.95rem, 2.8vw, 1.05rem); line-height: 1.5; color: #C2C9BD; max-width: 38ch; }
.ob-actions { display: flex; flex-direction: column; align-items: center; gap: 10px; width: 100%; max-width: 380px; margin-top: 8px; }
.ob-center { max-width: 560px; margin: 0 auto; width: 100%; text-align: center; display: flex; flex-direction: column; gap: 8px; }
.ob-center .ob-lead { margin: 0 auto; }

.ob-card {
  width: 100%; max-width: 520px; margin: 0 auto; box-sizing: border-box;
  border-radius: 26px; padding: clamp(20px, 4vw, 28px);
  display: flex; flex-direction: column; gap: 14px;
  background: rgba(255, 255, 255, .055);
  border: 1px solid rgba(255, 255, 255, .13);
  box-shadow: 0 28px 60px -24px rgba(0, 0, 0, .72), inset 0 1px 0 rgba(255, 255, 255, .14);
  -webkit-backdrop-filter: saturate(180%) blur(24px);
  backdrop-filter: saturate(180%) blur(24px);
  text-align: left;
}
.ob-card .in { background: rgba(255, 255, 255, .07); border-color: rgba(255, 255, 255, .15); color: #F4F6F0; }
.ob-card .in::placeholder { color: #8C9587; }
.ob-lbl { display: block; font: 700 0.76rem/1.2 var(--f); color: #C2C9BD; text-transform: uppercase; letter-spacing: .07em; margin-bottom: 7px; }
.ob-presets { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
@media(min-width:520px) { .ob-presets { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
.ob-pcard {
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px;
  min-height: 54px; padding: 10px 8px; border-radius: 15px; cursor: pointer;
  border: 1px solid rgba(255, 255, 255, .14); background: rgba(255, 255, 255, .05); color: #F4F6F0;
  transition: transform .13s var(--spring), background .16s ease, border-color .16s ease, color .16s ease;
}
.ob-pcard b { font: 700 0.88rem/1.15 var(--f); }
.ob-pcard small { font-size: 0.72rem; color: #8C9587; line-height: 1.1; }
.ob-pcard.on { background: #D6FF00; border-color: #D6FF00; color: #0A0B0A; }
.ob-pcard.on small { color: rgba(10, 11, 10, .72); }
.ob-pcard:active { transform: scale(.96); }

.ob-authbtn {
  width: 100%; min-height: 52px; border-radius: 999px; padding: 0 20px;
  display: inline-flex; align-items: center; justify-content: center; gap: 10px;
  font: 700 0.96rem/1 var(--f); cursor: pointer;
  border: 1px solid rgba(255, 255, 255, .16);
  transition: transform .13s var(--spring), filter .16s ease;
}
.ob-authbtn:active { transform: scale(.985); }
.ob-authbtn.light { background: #FFFFFF; color: #0A0B0A; }
.ob-authbtn.dark { background: rgba(255, 255, 255, .08); color: #F4F6F0; }
.ob-authbtn .ic { width: 18px; height: 18px; stroke: currentColor; }

.ob-foot { width: 100%; max-width: 420px; margin: 0 auto; display: flex; flex-direction: column; align-items: center; gap: 8px; flex: 0 0 auto; padding-top: 4px; }
.ob-cta {
  width: 100%; min-height: 54px; border-radius: 999px; border: 0; padding: 0 24px;
  display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  background: #D6FF00; color: #0A0B0A; font: 800 1rem/1 var(--f);
  box-shadow: 0 12px 30px -10px rgba(214, 255, 0, .46), inset 0 1px 0 rgba(255, 255, 255, .58);
  cursor: pointer; transition: transform .13s var(--spring), filter .16s ease;
}
.ob-cta .ic { width: 18px; height: 18px; stroke: #0A0B0A; stroke-width: 2.5; }
.ob-cta:hover { filter: brightness(1.04); }
.ob-cta:active { transform: scale(.98); }
.ob-alt { display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: 10px; font-size: 0.88rem; color: #8C9587; }
.ob-skip { background: none; border: 0; color: #D6FF00; font: 660 0.88rem/1 var(--f); cursor: pointer; padding: 6px 4px; }
.ob-legal { margin: 0; text-align: center; font-size: 0.78rem; color: #8C9587; }
.ob-legal .lnk { color: #D6FF00; }

@media(prefers-reduced-transparency:reduce) {
  .top, .side, .tab, dialog.sheet, dialog.onb, .ob-card, .toast, .pkbar, .rmc, .bnudge {
    -webkit-backdrop-filter: none !important; backdrop-filter: none !important; background: var(--sf-solid) !important;
  }
  .tab a[aria-current=page] { background: #D6FF00 !important; }
  body:before { display: none !important; }
}
@media(prefers-reduced-motion:reduce) {
  .tab-lens, .tab a, .tab a > span, .btn, .ob-mark-svg, .ob-eyes, .ob-pupils, .ob-prog i, .tick-btn, .bnudge { transition: none !important; animation: none !important; }
}
/* 3D Sculpted Anatomical Body Map (Front & Back) — seamless Pitch Obsidian integration */
.b2d {
  background: linear-gradient(180deg, #070707 0%, #090A09 74%, #0A0B0A 100%) !important;
  border: 1px solid rgba(214,255,0,.14) !important;
  box-shadow: inset 0 0 48px rgba(0,0,0,.62), 0 18px 36px -22px rgba(0,0,0,.55) !important;
}
.bimg {
  pointer-events: none;
  -webkit-mask-image: linear-gradient(180deg, transparent 0%, #000 6%, #000 84%, transparent 100%);
  mask-image: linear-gradient(180deg, transparent 0%, #000 6%, #000 84%, transparent 100%);
}
.bsil { display: none !important; }
.bm, .bm.l0, .bm.l1, .bm.l2, .bm.l3, .bm.l4, .bm.pk, .bm.sel { fill: transparent !important; stroke: transparent !important; filter: none !important; cursor: pointer; }
@media (hover: hover) { .bm:hover { fill: transparent !important; stroke: transparent !important; } }
.blab polyline { stroke: rgba(244,246,240,.54) !important; stroke-width: 0.9 !important; }
.bdot0 { stroke: rgba(214,255,0,.72) !important; }
.blab.pk .bdot0 { stroke: #D6FF00 !important; stroke-width: 1.5 !important; }
.bdot { fill: #D6FF00 !important; }
.bpill { fill: rgba(10,11,10,.86) !important; stroke: rgba(214,255,0,.46) !important; stroke-width: 0.8 !important; }
.blab text { fill: #F4F6F0 !important; }
.blab.pk .bpill { stroke: #D6FF00 !important; }
.blab.on .bpill { fill: #D6FF00 !important; stroke: #D6FF00 !important; }
.blab.on text { fill: #0A0B0A !important; font-weight: 800 !important; }
.b2rot { background: rgba(214,255,0,.16) !important; color: #D6FF00 !important; border: 1px solid rgba(214,255,0,.38) !important; }
.b2rot .ic { stroke: #D6FF00 !important; }

/* V2.12 Consistency Stage Badges, Streak Share Card & 1-Click Install */
.stk-badge { display: inline-flex; align-items: center; justify-content: center; flex: none; border-radius: 26%; overflow: hidden; box-shadow: 0 4px 12px -4px rgba(10,11,10,.32); }
.stk-badge img { width: 100%; height: 100%; display: block; object-fit: contain; }
.stk-badge.locked { opacity: .82; }
.stage-hero { background: linear-gradient(160deg, #0D100B 0%, #151C0E 55%, #0A0B0A 100%) !important; border: 1px solid rgba(214,255,0,.24) !important; border-radius: 24px !important; padding: 24px 20px 20px !important; color: #F4F6F0 !important; box-shadow: 0 20px 44px -22px rgba(0,0,0,.62), inset 0 1px 0 rgba(214,255,0,.18) !important; text-align: center; }
.stage-hero b { color: #F4F6F0 !important; font-family: var(--d); font-size: 1.55rem !important; letter-spacing: -.02em; display: block; margin-top: 8px; }
.stage-hero p { color: #C2C9BD !important; font-size: .88rem !important; margin: 4px auto 14px !important; max-width: 30ch; }
.stage-hero .stage-main { width: 88px; height: 88px; margin: 0 auto; display: block; filter: drop-shadow(0 10px 22px rgba(214,255,0,.22)); }
.stage-dots { display: flex; justify-content: center; gap: 7px; margin: 4px 0 16px; }
.stage-dots span { width: 32px; height: 32px; border-radius: 10px; display: grid; place-items: center; font: 700 .76rem/1 var(--f); color: #B8C2B1; background: rgba(255,255,255,.07); border: 1px solid rgba(255,255,255,.12); }
.stage-dots span.p { background: rgba(214,255,0,.28); border-color: rgba(214,255,0,.48); color: #F4F6F0; }
.stage-dots span.f { background: #D6FF00; border-color: #D6FF00; color: #0A0B0A; }
.stage-hero .bnext { color: #B8C2B1 !important; margin-bottom: 14px; }
.stage-hero .bnext b { display: inline; font-family: var(--f); font-size: inherit !important; color: #D6FF00 !important; margin: 0; }
.stage-hero .bnext i { background: rgba(255,255,255,.12) !important; }
.stage-hero .bnext i::after { background: #D6FF00 !important; }
.stage-share { gap: 8px; background: #D6FF00 !important; color: #0A0B0A !important; font-weight: 760 !important; }
.stage-share .ic { width: 17px; height: 17px; stroke: #0A0B0A !important; stroke-width: 2.2; fill: none; }
.stage-opt { display: inline-flex; align-items: center; justify-content: center; gap: 8px; margin: 0 auto 12px; padding: 6px 12px 6px 10px; border-radius: 999px; background: rgba(255,255,255,.06); border: 1px solid rgba(255,255,255,.16); color: #E3E9DE; font: 600 .8rem/1 var(--f); cursor: pointer; transition: opacity .15s ease, border-color .15s ease; }
.stage-opt:has(input:checked) { border-color: rgba(214,255,0,.38); }
.stage-opt input { width: 15px; height: 15px; margin: 0; accent-color: #D6FF00; cursor: pointer; }
.stage-opt img { width: 22px; height: 22px; border-radius: 50%; object-fit: cover; flex: none; border: 1.5px solid rgba(214,255,0,.5); transition: opacity .15s ease, filter .15s ease; }
.stage-opt.off { color: #9DA896; border-color: rgba(255,255,255,.1); }
.stage-opt.off img { opacity: .32; filter: grayscale(1); border-color: rgba(255,255,255,.22); }
/* V2.12 Multi-Format Progress Share Sheet */
.sh-sheet { display: grid; gap: 7px; }
.sh-fmt { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; padding: 4px; border-radius: 14px; background: var(--sf-hi); border: 1px solid var(--ln); }
.sh-fmt button { min-height: 36px; border: 0; border-radius: 10px; background: transparent; color: var(--mt); font: 700 .78rem/1 var(--f); cursor: pointer; transition: background .15s ease, color .15s ease; }
.sh-fmt button.on { background: #D6FF00; color: #0A0B0A; box-shadow: 0 4px 12px -4px rgba(214,255,0,.45); }
.sh-prev { display: flex; align-items: center; justify-content: center; padding: 8px; border-radius: 18px; background: linear-gradient(160deg, #090A08, #11150D); border: 1px solid rgba(214,255,0,.22); min-height: 150px; max-height: 29dvh; overflow: hidden; }
.sh-cv { display: block; width: auto; height: auto; max-width: 100%; max-height: 37dvh; border-radius: 14px; box-shadow: 0 18px 36px -18px rgba(0,0,0,.78); }
.sh-prev[data-fmt="story"] .sh-cv { max-height: 37dvh; }
.sh-togs { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; }
.sh-tog { display: inline-flex; align-items: center; gap: 8px; min-height: 36px; padding: 6px 14px; border-radius: 999px; background: var(--sf-hi); border: 1px solid var(--ln); color: var(--ink); font: 650 .8rem/1 var(--f); cursor: pointer; }
.sh-tog:has(input:checked) { border-color: rgba(214,255,0,.46); background: rgba(214,255,0,.1); }
.sh-tog input { width: 15px; height: 15px; margin: 0; accent-color: #D6FF00; cursor: pointer; }
.sh-url { margin: 0; text-align: center; font: 600 .78rem/1.3 var(--f); color: var(--mt); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sh-pri { display: flex; align-items: center; justify-content: center; gap: 8px; min-height: 48px; background: #D6FF00 !important; color: #0A0B0A !important; font-weight: 800 !important; border-radius: 16px !important; box-shadow: 0 10px 26px -10px rgba(214,255,0,.5); }
.sh-pri .ic { width: 18px; height: 18px; stroke: #0A0B0A !important; stroke-width: 2.3; fill: none; }
.sh-acts { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.sh-act { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 5px; min-height: 54px; padding: 8px 6px; border-radius: 14px; background: var(--sf-hi); border: 1px solid var(--ln); color: var(--ink); font: 700 .75rem/1 var(--f); cursor: pointer; transition: border-color .15s ease, transform .12s ease; }
.sh-act:active { transform: scale(.97); }
.sh-act:hover { border-color: rgba(214,255,0,.45); }
.sh-act .ic { width: 18px; height: 18px; stroke: currentColor; stroke-width: 2; fill: none; }
@media (max-width: 390px) {
  .sh-prev { max-height: 42dvh; min-height: 190px; }
  .sh-cv { max-height: 38dvh; }
}
/* V2.12 Social Growth: Today, Sidebar, Platform Share Sheet, Settings & Onboarding Polish */
.thead { display: flex; align-items: flex-end; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
.tshare { display: inline-flex; align-items: center; gap: 7px; min-height: 36px; padding: 6px 13px; border-radius: 999px; font: 700 .78rem/1 var(--f); white-space: nowrap; flex: none; margin-bottom: 4px; border: 1px solid rgba(214,255,0,.38) !important; background: rgba(214,255,0,.1) !important; color: var(--ink) !important; }
.tshare:hover { background: #D6FF00 !important; color: #0A0B0A !important; }
.tshare .ic { width: 15px; height: 15px; stroke: currentColor; stroke-width: 2.2; fill: none; }
.s-share { display: flex; align-items: center; gap: 10px; width: 100%; min-height: 40px; margin-bottom: 8px; padding: 9px 12px; border-radius: 12px; border: 1px solid rgba(214,255,0,.28); background: rgba(214,255,0,.09); color: var(--ink); font: 700 .84rem/1 var(--f); cursor: pointer; transition: background .15s ease, color .15s ease, border-color .15s ease; }
.s-share:hover { background: #D6FF00; border-color: #D6FF00; color: #0A0B0A; }
.s-share .ic { width: 16px; height: 16px; stroke: currentColor; stroke-width: 2.2; fill: none; flex: none; }
.sh-plats { grid-template-columns: repeat(4, 1fr) !important; }
.sh-plats button { display: inline-flex; align-items: center; justify-content: center; gap: 5px; font-size: .74rem !important; padding: 0 4px; }
.sh-plats button .ic { width: 14px; height: 14px; stroke: currentColor; stroke-width: 2; fill: none; flex: none; }
.sh-wa-sub { display: flex; justify-content: center; gap: 6px; margin-top: -2px; }
.sh-wa-sub[hidden] { display: none; }
.sh-wa-sub button { min-height: 28px; padding: 4px 12px; border-radius: 999px; border: 1px solid var(--ln); background: var(--sf-hi); color: var(--mt); font: 700 .72rem/1 var(--f); cursor: pointer; }
.sh-wa-sub button.on { background: rgba(214,255,0,.16); border-color: rgba(214,255,0,.5); color: var(--ink); }
.sh-meta { margin: -4px 0 0; text-align: center; font: 600 .72rem/1.2 var(--f); color: var(--mt); letter-spacing: .02em; }
.sh-msgbox { display: grid; gap: 6px; padding: 8px; border-radius: 14px; background: var(--sf-hi); border: 1px solid var(--ln); }
.sh-presets { display: flex; flex-wrap: nowrap; gap: 5px; overflow-x: auto; scrollbar-width: none; padding-bottom: 2px; }
.sh-presets::-webkit-scrollbar { display: none; }
.sh-presets button { flex: none; min-height: 26px; padding: 4px 10px; border-radius: 999px; border: 1px solid var(--ln); background: transparent; color: var(--mt); font: 700 .7rem/1 var(--f); cursor: pointer; }
.sh-presets button.on { background: #D6FF00; border-color: #D6FF00; color: #0A0B0A; }
.sh-msg { width: 100%; min-height: 44px; max-height: 76px; resize: none; border-radius: 10px; border: 1px solid var(--ln); background: var(--bg); color: var(--ink); font: 500 .78rem/1.34 var(--f); padding: 6px 8px; outline: none; }
.sh-msg:focus { border-color: rgba(214,255,0,.6); }
.sh-msgacts { display: flex; justify-content: flex-end; gap: 6px; }
.sh-mini { min-height: 26px; padding: 4px 10px; border-radius: 8px; border: 1px solid var(--ln); background: var(--sf-solid); color: var(--ink); font: 700 .7rem/1 var(--f); cursor: pointer; }
.sh-mini:hover { border-color: rgba(214,255,0,.45); }
.sh-pri .ic { width: 17px; height: 17px; stroke: #0A0B0A !important; fill: none; }
.sh-pri .pic-x { fill: #0A0B0A !important; stroke: none !important; }
.sh-act .pic-x { fill: currentColor; stroke: none; }
.sh-linkbox { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 10px; border-radius: 12px; background: var(--sf-hi); border: 1px solid var(--ln); margin: 10px 0 4px; }
.sh-linkbox code { background: transparent !important; padding: 0 !important; border: 0 !important; font: 600 .76rem/1.2 var(--f); color: var(--ink); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sh-set-togs { display: grid; gap: 8px; margin-bottom: 10px; }
.sh-set-sw { display: flex; align-items: flex-start; gap: 12px; padding: 12px; border-radius: 14px; background: var(--sf-hi); border: 1px solid var(--ln); cursor: pointer; }
.sh-set-sw input { width: 18px; height: 18px; margin: 2px 0 0; accent-color: #D6FF00; flex: none; cursor: pointer; }
.sh-set-sw span { display: grid; gap: 2px; min-width: 0; }
.sh-set-sw b { font: 700 .88rem/1.25 var(--f); color: var(--ink); }
.sh-set-sw small { font: 500 .78rem/1.35 var(--f); color: var(--mt); }
.ob-pillars { display: inline-flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 8px; margin: 4px 0 18px; color: #D6FF00; font: 700 .72rem/1 var(--f); letter-spacing: .09em; text-transform: uppercase; opacity: .92; }
.ob-pillars i { width: 4px; height: 4px; border-radius: 50%; background: rgba(214,255,0,.55); display: inline-block; }
@media (min-width: 860px) { .ob-pillars { justify-content: flex-start; } }
@keyframes obFadeUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
.onb .ob-copy, .onb .ob-card { animation: obFadeUp .34s cubic-bezier(.22,1,.36,1) both; }
.sh-prev[data-fmt="x"] .sh-cv { max-height: 24dvh; }
.sh-prev[data-fmt="ig_story"] .sh-cv { max-height: 26dvh; }
.sh-prev[data-fmt="ig_feed"] .sh-cv, .sh-prev[data-fmt="wa_portrait"] .sh-cv, .sh-prev[data-fmt="wa_square"] .sh-cv { max-height: 26dvh; }
.sh-pri { min-height: 44px !important; }
.sh-act { min-height: 46px !important; padding: 6px 5px !important; }

/* V2.12 8-Screen Reactive Onboarding (SVG + WAAPI + CSS Springs) */
dialog.onb.ob2 { background: radial-gradient(64vmax 44vmax at 50% 16%, rgba(214,255,0,.17), transparent 72%), radial-gradient(46vmax 34vmax at 85% 90%, rgba(76,224,98,.07), transparent 72%), #0A0B0A; }
.ob2 .ob-wrap { width: 100%; max-width: 560px !important; min-height: 100dvh; margin: 0 auto; display: flex; flex-direction: column; padding: max(16px, env(safe-area-inset-top)) clamp(18px, 5vw, 36px) max(22px, env(safe-area-inset-bottom)) !important; gap: 12px !important; }
.ob2 .ob-top { max-width: 520px; grid-template-columns: 40px minmax(0,1fr) auto !important; }
.ob2 .ob-topskip { background: none; border: 0; color: #9DA896; font: 650 .86rem/1 var(--f); padding: 8px 4px; cursor: pointer; }
.ob2 .ob-topskip:hover { color: #F4F6F0; }
.ob2 .ob-prog i { transition: width .32s cubic-bezier(.22,1,.36,1); background: #D6FF00; }
.ob2 .ob-main { flex: 1 1 auto; display: flex; flex-direction: column; justify-content: flex-start; gap: 12px; width: 100%; max-width: 480px; margin: 0 auto; }
.ob2 .ob-stage { position: relative; height: clamp(118px, 20dvh, 152px); display: grid; place-items: center; pointer-events: none; flex: none; }
.ob2 .ob-stage.glow::before { content: ""; position: absolute; width: 136px; height: 136px; border-radius: 50%; background: radial-gradient(circle, rgba(214,255,0,.32), transparent 70%); }
.ob2 .ob-mascot-wrap { position: relative; width: clamp(104px, 16dvh, 128px); height: clamp(104px, 16dvh, 128px); display: grid; place-items: center; will-change: transform; animation: obBreathe 3.6s ease-in-out infinite; }
.ob2 .ob-mascot-svg { width: 100%; height: 100%; display: block; filter: drop-shadow(0 16px 32px rgba(214,255,0,.24)); }
.ob2 .ob-pupils { transform: translate3d(var(--mx, 0px), var(--my, 0px), 0); transition: transform 60ms linear; }
.ob2 .ob-eyes { transform-box: fill-box; transform-origin: center; }
@keyframes obBreathe { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-4px); } }
.ob2 .ob-prop { position: absolute; right: -16px; bottom: 8px; width: 42px; height: 42px; border-radius: 14px; background: rgba(18,22,16,.92); border: 1.5px solid rgba(214,255,0,.48); display: grid; place-items: center; box-shadow: 0 10px 22px -8px rgba(0,0,0,.7); animation: obPopIn .26s cubic-bezier(.22,1.35,.36,1) both; }
.ob2 .ob-prop svg { width: 26px; height: 26px; }
.ob2 .ob-prop-sm { width: 36px; height: 36px; right: -10px; color: #D6FF00; }
.ob2 .ob-prop-sm svg { width: 20px; height: 20px; }
.ob2 .ob-motcard { position: absolute; bottom: -6px; left: 50%; transform: translateX(-50%); max-width: 210px; padding: 6px 14px; border-radius: 999px; background: rgba(16,20,13,.92); border: 1.5px solid #D6FF00; color: #F4F6F0; font: 750 .82rem/1.1 var(--f); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; box-shadow: 0 8px 24px -6px rgba(214,255,0,.42); animation: obPopIn .26s cubic-bezier(.22,1.35,.36,1) both; }
@keyframes obPopIn { from { opacity: 0; transform: scale(.72); } to { opacity: 1; transform: scale(1); } }
.ob2 .ob-content { display: grid; gap: 16px; animation: obFadeUp .28s cubic-bezier(.22,1,.36,1) both; }
.ob2 .ob-center { text-align: center; display: grid; gap: 8px; }
.ob2 .ob-h1 { margin: 0; font: 700 clamp(1.75rem, 6.2vw, 2.35rem)/1.1 Fraunces, Georgia, serif; letter-spacing: -.028em; color: #F4F6F0; }
.ob2 .ob-h1 span { color: #D6FF00; }
.ob2 .ob-sub { margin: 0 auto; max-width: 34ch; color: #B8C2B1; font: 500 .96rem/1.45 var(--f); }
.ob2 .ob-sample { display: inline-flex; align-items: center; gap: 10px; margin: 14px auto 0; padding: 11px 16px; border-radius: 16px; background: rgba(255,255,255,.06); border: 1px solid rgba(255,255,255,.14); color: #E3E9DE; font: 650 .9rem/1 var(--f); transition: border-color .24s ease, background .24s ease; }
.ob2 .ob-sample-chk { width: 24px; height: 24px; border-radius: 8px; border: 2px solid rgba(255,255,255,.35); display: grid; place-items: center; color: #0A0B0A; transition: background .22s ease, border-color .22s ease, transform .22s cubic-bezier(.22,1.35,.36,1); }
.ob2 .ob-sample .ob-chk-svg { width: 15px; height: 15px; opacity: 0; stroke: #0A0B0A; stroke-width: 3.2; stroke-linecap: round; stroke-linejoin: round; fill: none; }
.ob2 .ob-sample.on { border-color: rgba(214,255,0,.5); background: rgba(214,255,0,.1); }
.ob2 .ob-sample.on .ob-sample-chk { background: #D6FF00; border-color: #D6FF00; transform: scale(1.06); }
.ob2 .ob-sample.on .ob-chk-svg { opacity: 1; }
.ob2 .ob-grid2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.ob2 .ob-tile { min-height: 76px; padding: 14px 12px; border-radius: 18px; background: rgba(255,255,255,.05); border: 1.5px solid rgba(255,255,255,.12); color: #F4F6F0; display: grid; align-content: center; justify-items: center; gap: 4px; cursor: pointer; text-align: center; transition: border-color .16s ease, background .16s ease, transform .12s ease; }
.ob2 .ob-tile b { font: 750 .98rem/1.2 var(--f); }
.ob2 .ob-tile small { font: 500 .78rem/1.2 var(--f); color: #9DA896; }
.ob2 .ob-tile.on { background: rgba(214,255,0,.14); border-color: #D6FF00; box-shadow: 0 0 0 3px rgba(214,255,0,.16); }
.ob2 .ob-tile:active { transform: scale(.97); }
.ob2 .ob-stack { display: grid; gap: 9px; }
.ob2 .ob-pill { min-height: 52px; padding: 12px 18px; border-radius: 999px; background: rgba(255,255,255,.05); border: 1.5px solid rgba(255,255,255,.12); color: #F4F6F0; font: 700 .96rem/1 var(--f); cursor: pointer; text-align: center; transition: border-color .16s ease, background .16s ease, transform .12s ease; }
.ob2 .ob-pill.on { background: rgba(214,255,0,.14); border-color: #D6FF00; color: #D6FF00; }
.ob2 .ob-pill:active { transform: scale(.98); }
.ob2 .ob-reply { margin: 2px auto 0; min-height: 1.5em; text-align: center; font: 600 .88rem/1.4 var(--f); color: #8C9587; transition: color .2s ease; max-width: 34ch; }
.ob2 .ob-reply.on { color: #D6FF00; }
.ob2 .ob-inwrap { width: 100%; }
.ob2 .ob-in { width: 100%; min-height: 48px; padding: 12px 16px; border-radius: 14px; border: 1.5px solid rgba(255,255,255,.16); background: rgba(255,255,255,.06); color: #F4F6F0; font: 600 .95rem/1.2 var(--f); outline: none; box-sizing: border-box; }
.ob2 .ob-in:focus { border-color: #D6FF00; }
.ob2 .ob-in::placeholder { color: #7D8677; }
.ob2 .ob-taskopt { min-height: 54px; padding: 12px 16px; border-radius: 16px; background: rgba(255,255,255,.05); border: 1.5px solid rgba(255,255,255,.12); color: #F4F6F0; display: flex; align-items: center; justify-content: space-between; gap: 12px; font: 700 .96rem/1.2 var(--f); cursor: pointer; text-align: left; transition: border-color .16s ease, background .16s ease, transform .12s ease; }
.ob2 .ob-taskopt small { font: 600 .78rem/1 var(--f); color: #9DA896; white-space: nowrap; }
.ob2 .ob-taskopt.on { background: rgba(214,255,0,.14); border-color: #D6FF00; }
.ob2 .ob-taskopt:active { transform: scale(.98); }
.ob2 .ob-place { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.ob2 .ob-place button { min-height: 40px; border-radius: 999px; border: 1.5px solid rgba(255,255,255,.14); background: rgba(255,255,255,.04); color: #C2C9BD; font: 700 .84rem/1 var(--f); cursor: pointer; }
.ob2 .ob-place button.on { background: #D6FF00; border-color: #D6FF00; color: #0A0B0A; }
.ob2 .ob-badge { display: inline-flex; margin: 0 auto; padding: 5px 12px; border-radius: 999px; background: rgba(255,255,255,.08); border: 1px solid rgba(255,255,255,.16); color: #C2C9BD; font: 800 .7rem/1 var(--f); letter-spacing: .12em; width: fit-content; }
.ob2 .ob-prac { display: flex; align-items: center; gap: 16px; padding: 18px; border-radius: 22px; background: rgba(255,255,255,.055); border: 1.5px solid rgba(255,255,255,.14); transition: border-color .25s ease, background .25s ease, box-shadow .25s ease; }
.ob2 .ob-prac.done { border-color: #D6FF00; background: rgba(214,255,0,.1); box-shadow: 0 18px 40px -18px rgba(214,255,0,.38); }
.ob2 .ob-chk { position: relative; width: 54px; height: 54px; border-radius: 16px; border: 2.5px solid #D6FF00; background: rgba(214,255,0,.08); display: grid; place-items: center; cursor: pointer; flex: none; transition: transform .12s cubic-bezier(.22,1.35,.36,1), background .2s ease; }
.ob2 .ob-chk.down { transform: scale(.9); }
.ob2 .ob-chk.on { background: #D6FF00; }
.ob2 .ob-chk .ob-chk-svg { width: 28px; height: 28px; stroke: #0A0B0A; stroke-width: 3.4; stroke-linecap: round; stroke-linejoin: round; fill: none; stroke-dasharray: 28; stroke-dashoffset: 28; transition: stroke-dashoffset .26s cubic-bezier(.22,1,.36,1); }
.ob2 .ob-chk.on .ob-chk-svg { stroke-dashoffset: 0; }
.ob2 .ob-ripple { position: absolute; inset: -10px; border-radius: 24px; border: 3px solid #D6FF00; opacity: 0; pointer-events: none; }
.ob2 .ob-ripple.go { animation: obRip .46s cubic-bezier(.16,1,.3,1) forwards; }
@keyframes obRip { 0% { opacity: .85; transform: scale(.86); } 100% { opacity: 0; transform: scale(1.65); } }
.ob2 .ob-prac-txt { display: grid; gap: 4px; min-width: 0; }
.ob2 .ob-prac-txt b { font: 750 1.06rem/1.25 var(--f); color: #F4F6F0; overflow-wrap: anywhere; }
.ob2 .ob-prac-txt small { font: 500 .84rem/1.35 var(--f); color: #B8C2B1; }
.ob2 .ob-sum { display: inline-flex; margin: 0 auto 2px; padding: 6px 14px; border-radius: 999px; background: rgba(214,255,0,.12); border: 1px solid rgba(214,255,0,.35); color: #D6FF00; font: 700 .78rem/1 var(--f); width: fit-content; }
.ob2 .ob-auth { display: grid; gap: 10px; }
.ob2 .ob-authbtn:disabled { opacity: .45; cursor: not-allowed; }
.ob2 .ob-note { margin: 0; text-align: center; font: 500 .84rem/1.4 var(--f); color: #B8C2B1; }
.ob2 .ob-err { margin: 0; text-align: center; font: 600 .84rem/1.3 var(--f); color: #FFD166; }
.ob2 .ob-foot { width: 100%; max-width: 480px; margin: auto auto 0; padding-top: 12px; display: flex; flex-direction: column; align-items: center; gap: 8px; flex: 0 0 auto; }
.ob2 .ob-cta:disabled { opacity: .38; cursor: not-allowed; box-shadow: none; }
.ob2 .ob-link { background: none; border: 0; color: #A8B2A1; font: 650 .9rem/1 var(--f); padding: 8px 6px; cursor: pointer; }
.ob2 .ob-link:hover { color: #F4F6F0; }
.ob2 .ob-link.strong { color: #D6FF00; }
.ob-fly { position: fixed; z-index: 99999; pointer-events: none; display: flex; align-items: center; padding: 0 16px; border-radius: 16px; background: #D6FF00; color: #0A0B0A; font: 750 .92rem/1 var(--f); box-shadow: 0 14px 30px -10px rgba(214,255,0,.55); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
@media (prefers-reduced-motion: reduce) {
  .ob2 .ob-mascot-wrap, .ob2 .ob-content, .ob2 .ob-prop, .ob2 .ob-motcard, .ob2 .ob-ripple.go { animation: none !important; }
  .ob2 .ob-pupils { transform: none !important; transition: none !important; }
}


.stage-grid .bcell { background: var(--sf-hi); border: 1px solid var(--ln); border-radius: 16px; padding: 12px 6px; }
.stage-grid .bcell.cur { border-color: #D6FF00; box-shadow: 0 0 0 2px rgba(214,255,0,.24); }
.stage-grid .stage-lock { opacity: .34; filter: grayscale(.85); }
.inst-btn { background: rgba(214,255,0,.22) !important; border-color: rgba(214,255,0,.55) !important; color: #0A0B0A !important; }
:root[data-t="dark"] .inst-btn { background: #D6FF00 !important; color: #0A0B0A !important; }
.inst-btn .ic { stroke: currentColor; }
.acct-inst { margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--ln); }

/* V2.10 final visual polish: AAA contrast on Settings tiles, Avatar, dark primary buttons & clean desktop chrome */
:root[data-t="dark"] :is(.btn:not(.o, .danger), .gstop.done .gdot) { color: #0A0B0A !important; }
@media (prefers-color-scheme: dark) { :root[data-t="auto"] :is(.btn:not(.o, .danger), .gstop.done .gdot) { color: #0A0B0A !important; } }
.pav:not(.has-img) { background: #0A0B0A !important; color: #D6FF00 !important; }
:root[data-t="dark"] .pav:not(.has-img) { background: #D6FF00 !important; color: #0A0B0A !important; }
@media (prefers-color-scheme: dark) { :root[data-t="auto"] .pav:not(.has-img) { background: #D6FF00 !important; color: #0A0B0A !important; } }
.sgrp .stile.on .sti { background: #0A0B0A !important; color: #D6FF00 !important; box-shadow: inset 0 1px 0 rgba(214,255,0,.22); }
.sgrp .stile.on .sti .ic { stroke: #D6FF00 !important; color: #D6FF00 !important; }
:root[data-t="dark"] .sgrp .stile.on .sti { background: #D6FF00 !important; color: #0A0B0A !important; }
:root[data-t="dark"] .sgrp .stile.on .sti .ic { stroke: #0A0B0A !important; color: #0A0B0A !important; }
@media (prefers-color-scheme: dark) {
  :root[data-t="auto"] .sgrp .stile.on .sti { background: #D6FF00 !important; color: #0A0B0A !important; }
  :root[data-t="auto"] .sgrp .stile.on .sti .ic { stroke: #0A0B0A !important; color: #0A0B0A !important; }
}
@media (min-width: 701px) {
  .sgrp .stiles { background: var(--sf-solid) !important; }
  .sgrp .stile { border-right: 1px solid var(--ln); border-bottom: 1px solid var(--ln); }
}
@media (min-width: 860px) {
  header.top #mb { display: none !important; }
  header.top { justify-content: flex-end; }
}
@media(max-width:420px) { .rhythm-grid { grid-template-columns: 1fr; } .remadd { grid-template-columns: 1fr; } .ighub { grid-template-columns: repeat(2, 1fr); } }

/* ── V2.16 Artwork-First Share Sheet, 4-Screen Onboarding & Notification Deep-Link Pulse ── */
.titem.pulse-hi { outline: 2px solid #D6FF00; box-shadow: 0 0 0 6px rgba(214,255,0,.18); animation: titemPulse 1.4s ease-out; }
@keyframes titemPulse { 0% { box-shadow: 0 0 0 0 rgba(214,255,0,.45); } 100% { box-shadow: 0 0 0 12px rgba(214,255,0,0); } }

.sh-sheet.sh-artfirst { gap: 8px; }
.sh-styles-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.sh-styles { display: flex; flex: 1; gap: 4px; padding: 3px; border-radius: 12px; background: var(--sf-hi); border: 1px solid var(--ln); }
.sh-styles button { flex: 1; min-height: 32px; border: 0; border-radius: 9px; background: transparent; color: var(--mt); font: 700 .76rem/1 var(--f); cursor: pointer; transition: background .15s ease, color .15s ease; }
.sh-styles button.on { background: rgba(214,255,0,.18); color: #D6FF00; box-shadow: inset 0 0 0 1px rgba(214,255,0,.48); }
.sh-artfirst .sh-wa-sub { margin-top: 0; }
.sh-artfirst .sh-wa-sub button { min-height: 32px; padding: 4px 10px; }
.sh-artfirst .sh-prev {
  min-height: min(46dvh, 420px) !important;
  max-height: 54dvh !important;
  padding: 6px !important;
  border-radius: 20px;
  background: radial-gradient(circle at 50% 42%, rgba(214,255,0,.08), #070807 72%);
  border: 1px solid rgba(214,255,0,.22);
}
.sh-artfirst .sh-cv {
  max-height: min(50dvh, 456px) !important;
  max-width: 100% !important;
  border-radius: 14px;
  box-shadow: 0 22px 44px -18px rgba(0,0,0,.85);
}
.sh-artfirst .sh-prev[data-fmt="ig_story"] .sh-cv { max-height: min(51dvh, 470px) !important; }
.sh-artfirst .sh-prev[data-fmt="x"] .sh-cv { max-width: 100% !important; max-height: 34dvh !important; }
.sh-artfirst .sh-meta { margin: -2px 0 0; text-align: center; font: 650 .74rem/1.2 var(--f); color: var(--mt); }
.sh-artfirst .sh-pri { min-height: 46px; }
.sh-artfirst .sh-acts { grid-template-columns: repeat(3, 1fr); gap: 6px; }
.sh-artfirst .sh-act { min-height: 46px; flex-direction: row; gap: 6px; padding: 6px 8px; }
.sh-cust { border-radius: 14px; border: 1px solid var(--ln); background: var(--sf-hi); overflow: hidden; }
.sh-cust > summary { list-style: none; display: flex; align-items: center; justify-content: space-between; min-height: 40px; padding: 0 14px; font: 700 .8rem/1 var(--f); color: var(--ink); cursor: pointer; user-select: none; }
.sh-cust > summary::-webkit-details-marker { display: none; }
.sh-cust > summary::after { content: "+"; font: 700 1.05rem/1 var(--f); color: #D6FF00; transition: transform .18s ease; }
.sh-cust[open] > summary::after { content: "\2212"; }
.sh-cust-body { display: grid; gap: 8px; padding: 0 12px 12px; border-top: 1px solid var(--ln); padding-top: 10px; }
.sh-cust-body .sh-msg { width: 100%; min-height: 58px; border-radius: 10px; border: 1px solid var(--ln); background: rgba(0,0,0,.22); color: var(--ink); padding: 8px 10px; font: 500 .84rem/1.35 var(--f); resize: vertical; }
@media (max-width: 480px) {
  .sh-artfirst .sh-prev { min-height: 43dvh !important; max-height: 49dvh !important; }
  .sh-artfirst .sh-cv { max-height: 46dvh !important; }
}

/* ── V2.16 Reconsidered 4-Screen Onboarding (Distinct Compositions) ── */
.ob2.ob4[open] { display: flex; flex-direction: column; align-items: center; justify-content: center; width: 100vw; max-width: 100vw; height: 100dvh; max-height: 100dvh; margin: 0; padding: 0; }
.ob2.ob4 .ob-shell { width: 100%; max-width: 600px; margin: 0 auto; min-height: 100%; padding: max(16px, env(safe-area-inset-top)) 20px max(22px, env(safe-area-inset-bottom)); gap: 10px; box-sizing: border-box; }
.ob2.ob4 .ob-content { max-width: 520px; width: 100%; margin: 0 auto; justify-content: center; gap: 14px; flex: 1; display: flex; flex-direction: column; }
.ob4-hero { display: grid; gap: 22px; align-items: center; }
.ob4-hero-art { position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 230px; padding: 24px 16px; border-radius: 28px; background: radial-gradient(circle at 50% 42%, rgba(214,255,0,.22), rgba(255,255,255,.03) 58%, transparent 80%); border: 1px solid rgba(214,255,0,.18); }
.ob2.ob4 .ob-mascot-wrap.ob4-big { width: clamp(136px, 34vw, 174px); height: clamp(136px, 34vw, 174px); }
.ob2.ob4 .ob-mascot-wrap.ob4-sm { position: relative; width: 64px; height: 64px; flex: 0 0 64px; margin-right: 4px; }
.ob2.ob4 .ob-mascot-wrap.ob4-sm .ob-prop { position: absolute; right: -8px; bottom: -6px; left: auto; top: auto; width: 30px; height: 30px; padding: 4px; border-radius: 10px; background: #10140D; border: 1.5px solid rgba(214,255,0,.6); box-shadow: 0 6px 16px -6px rgba(0,0,0,.85); display: flex; align-items: center; justify-content: center; }
.ob2.ob4 .ob-mascot-wrap.ob4-sm .ob-prop svg { width: 20px; height: 20px; }
.ob2.ob4 .ob-mascot-wrap.ob4-md { width: 104px; height: 104px; margin: 0 auto 4px; }
.ob4-hero-copy { display: grid; gap: 8px; text-align: left; }
.ob4-kicker { font: 800 .72rem/1 var(--f); letter-spacing: .16em; color: #D6FF00; }
.ob2.ob4 .ob-h1.ob4-left { text-align: left; }
.ob2.ob4 .ob-h1.ob4-left.sm { font-size: clamp(1.42rem, 5.2vw, 1.9rem); line-height: 1.12; }
.ob2.ob4 .ob-sub.ob4-left { text-align: left; margin: 0; }
.ob4-studio, .ob4-work { display: grid; gap: 14px; }
.ob4-comp-head { display: flex; align-items: center; gap: 16px; padding: 4px 2px; }
.ob4-comp-txt { display: grid; gap: 4px; min-width: 0; flex: 1; }
.ob4-comp-txt .ob-motcard { position: static; margin-top: 6px; width: fit-content; max-width: 100%; transform: none; animation: none; font: 700 .75rem/1 var(--f); padding: 5px 11px; border-radius: 999px; background: rgba(214,255,0,.15); border: 1px solid rgba(214,255,0,.48); color: #D6FF00; }
.ob4-ded-card { display: grid; gap: 6px; padding: 12px 14px; border-radius: 18px; background: rgba(255,255,255,.045); border: 1px solid rgba(255,255,255,.12); }
.ob4-lbl { font: 700 .8rem/1.2 var(--f); color: #E4EBE0; }
.ob4-lbl small { font-weight: 500; color: #9DA896; }
.ob4-prac[hidden] { display: none !important; }
.ob4-prac { margin-top: 2px; border-color: rgba(214,255,0,.38) !important; background: rgba(214,255,0,.06) !important; }
.ob4-prac .ob-badge { width: fit-content; margin: 0 0 2px 0 !important; align-self: flex-start; }
.ob4-ready { display: grid; gap: 14px; text-align: center; }
.ob4-preview { display: grid; gap: 8px; padding: 14px 16px; border-radius: 18px; background: rgba(255,255,255,.05); border: 1px solid rgba(214,255,0,.24); text-align: left; }
.ob4-prev-row { display: flex; align-items: center; gap: 12px; }
.ob4-prev-ring { width: 24px; height: 24px; border-radius: 9px; border: 2px solid #D6FF00; flex: 0 0 24px; }
.ob4-prev-row b { display: block; font: 700 .96rem/1.25 var(--f); color: #F4F6F0; }
.ob4-prev-row small { display: block; font: 500 .78rem/1.2 var(--f); color: #A6B09E; }
.ob4-prev-tag { font: 500 .82rem/1.2 var(--f); color: #C5CEC0; padding-top: 6px; border-top: 1px solid rgba(255,255,255,.1); }
.ob4-prev-tag b { color: #D6FF00; }
@media (min-width: 720px) {
  .ob2.ob4 .ob-shell { max-width: 820px; }
  .ob2.ob4 .ob-content { max-width: 700px; }
  .ob4-hero { grid-template-columns: 1fr 1.05fr; gap: 36px; }
}

/* ── V2.17 Streamlined Artwork-First Share Sheet & Contextual Install/Update Pill ── */
.sh-sheet.sh-simple { display: grid; gap: 10px; }
.sh-toprow { display: flex; align-items: center; gap: 8px; }
.sh-simple .sh-styles { display: flex; flex: 1; gap: 4px; padding: 3px; border-radius: 12px; background: var(--sf-hi); border: 1px solid var(--ln); }
.sh-simple .sh-styles button { flex: 1; min-height: 34px; border: 0; border-radius: 9px; background: transparent; color: var(--mt); font: 700 .78rem/1 var(--f); cursor: pointer; transition: background .15s ease, color .15s ease; }
.sh-simple .sh-styles button.on { background: #D6FF00; color: #0A0B0A; }
.sh-ratio { display: flex; gap: 3px; padding: 3px; border-radius: 12px; background: var(--sf-hi); border: 1px solid var(--ln); flex: none; }
.sh-ratio button { min-height: 34px; padding: 0 11px; border: 0; border-radius: 9px; background: transparent; color: var(--mt); font: 700 .75rem/1 var(--f); cursor: pointer; transition: background .15s ease, color .15s ease; }
.sh-ratio button.on { background: rgba(214,255,0,.18); color: #D6FF00; box-shadow: inset 0 0 0 1px rgba(214,255,0,.45); }
.sh-simple .sh-prev {
  min-height: min(49dvh, 450px) !important;
  max-height: 56dvh !important;
  padding: 6px !important;
  border-radius: 20px;
  background: radial-gradient(circle at 50% 42%, rgba(214,255,0,.08), #070807 72%);
  border: 1px solid rgba(214,255,0,.22);
}
.sh-simple .sh-cv {
  max-height: min(53dvh, 480px) !important;
  max-width: 100% !important;
  border-radius: 14px;
  box-shadow: 0 22px 44px -18px rgba(0,0,0,.85);
}
.sh-cap { width: 100%; min-height: 40px; padding: 0 13px; border-radius: 12px; border: 1px solid var(--ln); background: var(--sf-hi); color: var(--ink); font: 550 .86rem/1.2 var(--f); box-sizing: border-box; }
.sh-cap:focus { outline: none; border-color: rgba(214,255,0,.55); }
.sh-bar-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.sh-avtog { min-height: 36px; padding: 5px 12px; margin: 0; font-size: .8rem; }
.sh-linkbtn { background: none; border: 0; color: #D6FF00; font: 700 .8rem/1 var(--f); padding: 8px 6px; cursor: pointer; }
.sh-linkbtn:hover { text-decoration: underline; }
.sh-cta-row { display: grid; grid-template-columns: 1.45fr 1fr; gap: 8px; }
.sh-cta-row .sh-pri { min-height: 48px; margin: 0; }
.sh-dlbtn { display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 48px; border-radius: 16px !important; font-weight: 700 !important; }
.sh-dlbtn .ic { width: 17px; height: 17px; stroke: currentColor; stroke-width: 2.2; fill: none; }
.inst-btn.pill { width: auto !important; min-width: 0; height: 34px; padding: 0 12px !important; gap: 6px; border-radius: 999px !important; font: 750 .76rem/1 var(--f); display: inline-flex; align-items: center; white-space: nowrap; }
.inst-btn.pill .ic { width: 14px; height: 14px; stroke: currentColor; stroke-width: 2.4; fill: none; }
.inst-btn.upd-btn.pill { background: #D6FF00 !important; color: #0A0B0A !important; border-color: #D6FF00 !important; box-shadow: 0 6px 18px -6px rgba(214,255,0,.6); }
.inst-steps { margin: 0 0 16px; padding-left: 20px; display: grid; gap: 8px; font: 500 .9rem/1.4 var(--f); color: var(--ink); }
"""

final_css = base + REFINEMENT + "\n" + bobo_keep
open(CSS_PATH, "w", encoding="utf-8").write(final_css)
print("CSS rebuilt (V2.10 Acid Lime + Obsidian Liquid Glass):", len(final_css), "bytes")

# Ensure shell.js theme-color matches V2.10
sh = open(SH_PATH, encoding="utf-8").read()
sh = sh.replace('vr()?"#111616":"#F2F7F6"', 'vr()?"#0A0B0A":"#F4F6F0"')
open(SH_PATH, "w", encoding="utf-8").write(sh)
print("Shell chunk checked (V2.10):", len(sh), "bytes")
