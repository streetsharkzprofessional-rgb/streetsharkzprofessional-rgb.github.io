/* Sharked Up quiz popup — Captain hook 2026-12-23.
   "Are you a shark? Take the short quiz to see if your Sharked up."
   Shows Captain scorecard example (assets/captain-scorecard-example.png).
   Shows once per session (sessionStorage) + 7-day localStorage snooze after close.
   Never shows on pirate-quiz.html itself. Silver SS aesthetic, mobile friendly. */
(function () {
  'use strict';
  if (/pirate-quiz\.html$/i.test(location.pathname)) return;
  var KEY = 'ss-quiz-popup';
  try {
    if (sessionStorage.getItem(KEY)) return;
    var until = +localStorage.getItem(KEY + '-until') || 0;
    if (Date.now() < until) return;
  } catch (e) { /* storage blocked: still show once this load */ }

  var css = [
    '.ssq-veil{position:fixed;inset:0;z-index:9998;background:rgba(4,6,10,.72);backdrop-filter:blur(3px);display:flex;align-items:center;justify-content:center;padding:18px;box-sizing:border-box}',
    '.ssq-card{position:relative;max-width:420px;width:100%;box-sizing:border-box;text-align:center;color:#eef2f7;background:linear-gradient(160deg,#232a35,#0d1118 55%,#1a212d);border:1px solid #9fb0c3;border-radius:18px;padding:26px 24px 24px;max-height:calc(100vh - 36px);overflow-y:auto;box-shadow:0 24px 60px rgba(0,0,0,.65),inset 0 1px 0 rgba(255,255,255,.25);font-family:inherit}',
    '.ssq-card:before{content:"";position:absolute;inset:7px;border:1px solid rgba(190,205,224,.35);border-radius:13px;pointer-events:none}',
    '.ssq-logo{width:56px;height:56px;object-fit:cover;border-radius:50%;border:2px solid #c7d3e2;box-shadow:0 0 0 4px rgba(160,178,200,.18),0 8px 22px rgba(0,0,0,.5)}',
    '.ssq-kicker{letter-spacing:.22em;font-size:11px;color:#aebdd0;text-transform:uppercase;margin:10px 0 6px}',
    '.ssq-title{font-size:clamp(26px,7vw,34px);line-height:1.12;margin:0 0 10px;font-weight:800;background:linear-gradient(180deg,#ffffff,#aebdd0);-webkit-background-clip:text;background-clip:text;color:transparent}',
    '.ssq-body{font-size:16px;line-height:1.45;color:#d7e0ec;margin:0 0 14px}',
    '.ssq-cta{display:block;background:linear-gradient(180deg,#f4f7fb,#aebdd0);color:#0d1118;font-weight:800;font-size:17px;text-decoration:none;padding:15px 20px;border-radius:12px;box-shadow:0 10px 26px rgba(0,0,0,.45)}',
    '.ssq-cta:active{transform:translateY(1px)}',
    '.ssq-sub{font-size:13px;color:#93a5bb;margin:14px 0 0}',
    '.ssq-close{position:absolute;top:10px;right:12px;z-index:2;width:38px;height:38px;border-radius:50%;border:1px solid rgba(190,205,224,.5);background:rgba(13,17,24,.7);color:#d7e0ec;font-size:20px;line-height:1;cursor:pointer}',
    '.ssq-example{width:168px;max-width:58vw;height:auto;display:block;margin:0 auto 8px;border-radius:12px;border:1px solid #9fb0c3;box-shadow:0 14px 34px rgba(0,0,0,.55)}',
    '.ssq-example-cap{font-size:12.5px;color:#aebdd0;margin:0 0 16px}',
    '@media (max-width:480px){.ssq-card{padding:24px 18px 20px}.ssq-logo{width:52px;height:52px}.ssq-example{width:150px}}'
  ].join('');

  function mark() {
    try {
      sessionStorage.setItem(KEY, '1');
      localStorage.setItem(KEY + '-until', String(Date.now() + 7 * 24 * 3600 * 1000));
    } catch (e) {}
  }

  function show() {
    var style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);

    var veil = document.createElement('div');
    veil.className = 'ssq-veil';
    veil.innerHTML =
      '<div class="ssq-card" role="dialog" aria-modal="true" aria-labelledby="ssq-title">' +
      '<button class="ssq-close" type="button" aria-label="Close">&times;</button>' +
      '<img class="ssq-logo" src="assets/crm/ss-logo.jpg" alt="Street Sharkz Professional silver SS logo">' +
      '<p class="ssq-kicker">Joining the crew starts here</p>' +
      '<h2 class="ssq-title" id="ssq-title">Are you a shark?<br>Take the short quiz to see if your Sharked up.</h2>' +
      '<p class="ssq-body">Enter first for free gifts 🎁, then 60 seconds about YOU. Get your 🪎 WANTED ☠️ DEAD OR ALIVE ☠️ poster, pirate name, rank, badge, destiny job &amp; bounty off YOUR answers.</p>' +
      '<img class="ssq-example" src="assets/captain-scorecard-example.png" alt="Example wanted poster: Treasure Deucey the Captain, Pro Pirate badge, Finesse Score 85, bounty $850,000">' +
      '<p class="ssq-example-cap">The Captain\'s wanted poster — $850,000 bounty. Yours is made from YOUR answers.</p>' +
      '<a class="ssq-cta" href="pirate-quiz.html">Take the Sharked Up quiz</a>' +
      '<p class="ssq-sub">Pirate, Sharked Up, or Pro Pirate? No one crosses alone.</p>' +
      '</div>';
    document.body.appendChild(veil);
    mark();

    function close() { veil.remove(); document.removeEventListener('keydown', onKey); }
    function onKey(e) { if (e.key === 'Escape') close(); }
    veil.querySelector('.ssq-close').addEventListener('click', close);
    veil.addEventListener('click', function (e) { if (e.target === veil) close(); });
    document.addEventListener('keydown', onKey);
    veil.querySelector('.ssq-cta').focus();
  }

  // Let the page land first; popup after a short beat, not instant ambush.
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(show, 1600); });
  } else {
    setTimeout(show, 1600);
  }
})();
