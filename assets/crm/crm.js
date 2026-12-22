// Chummy CRM — portal deck (Captain's order 2026-12-01, Portal Phase).
// Team sign-in by emailed code (crmSendCode / crmConfirmCode via PortalAPI,
// the same JSONP adapter the other Street Sharkz pages use), then the full
// Call Deck experience with state loaded LIVE from the Chummy workbook
// (crmGetState) and every log / task / outbox action written back (crmLog).
// The pass lives in localStorage as { pass, user, expiresAt } — the crew
// page's storage pattern. If the engine is unreachable or the pass dies,
// the page falls back to the sign-in view with a plain message.
(function () {
  "use strict";

  var KEY = "ss_crm_pass";
  var DAY = 24 * 3600 * 1000;

  // ---- static desk content (scripts + close links ride with the page,
  // exactly as they did in the standalone deck's data.js) ----
  var SCRIPTS = {
    "opener": {
      "label": "Opener",
      "status": "DRAFT",
      "lines": [
        "STANCE: First 4 seconds decide it — name, company, reason, zero filler. Bottled enthusiasm: certain, unhurried, curious. Familiar, not formal. Disqualify early — the seller who might walk away is the one they lean toward. Questions over pitch: ask, then be quiet. When they push back, slow down and drop your pitch — late-night FM DJ voice. Agree first, always. AUTHORITY: You are not a salesman calling. You are a systems analyst & engineer who found a leak in their system. Analysts don't pitch — they diagnose. Precision is the pitch.",
        "Hey [Name], this is just Deuce — Street Sharkz Professional. I'm a systems analyst. I look at how a business takes in money and where it leaks, and [one true specific about their business] fits the profile of where we keep finding the same leak. [Use the personalized opener in this contact's notes FIRST when one is written — it's built for that business.]",
        "I'm not even sure it fits your shop yet — that's what the call's for. What are you doing right now to bring in new buyers, just so I understand?",
        "[LISTEN. Do not pitch. Their answer is the map.]",
        "CONSEQUENCE: And when somebody asks about your work and doesn't buy — where do they end up going? … What's that costing you in a month, roughly? Because that's the term for it — a REVENUE LEAK: money that already reached your business and drained out before it landed. Not money you never had. Money that was yours and left.",
        "NUTRITION: 'What are you doing now to keep clients after the first plan ends, just so I understand? … When they drift, where do they drift to — and what would a month of buyers who already said what they need be worth to the practice?'",
        "FITNESS: 'How are you filling classes and memberships right now? … When a member goes quiet, do you ever find out why — or do they just disappear? What happens if that leak runs another six months?'",
        "MIND: 'Where do most of your bookings come from today? … When someone reaches out once and never books, what do you think they chose instead? What's one empty slot a week worth across a year?'",
        "CAREER: 'How are you finding candidates and clients right now? … When a placement goes to another firm, do you know which one — and what a steady flow of people who already said they're ready to move would do to your board?'",
        "MONEY: 'What brings new clients in outside of tax season? … When a client only calls when something's wrong, what does the quiet rest of the year cost you? What would it change if buyers arrived already knowing what they need?'"
      ]
    },
    "lead-engine": {
      "label": "Lead Engine",
      "status": "DRAFT",
      "lines": [
        "Straight answer, since you asked: we run the Buyer Survey in Camden County. Five questions to real buyers in your line of work — what they need, what's not working, who they use now, what they'd pay. [STAT SLOT: quote a survey stat only when the Surveys sheet holds 30+ answers for that pillar + territory — below that, counts or nothing.]",
        "Two things come out of it. One: we know exactly who is ready to buy, because they told us. Two: we build packs from those answers — qualified buyers, verified one by one. Not a list. Nobody scraped anything.",
        "An engineer would call this ALLOCATION: putting the right resource in front of the right need, on purpose, instead of spraying and hoping. Your next buyers already exist and already said what they want. We just allocate your name to them — deliberately, in order.",
        "Value, plain: the pack is built for what you sell, in your hands in 24 hours, nothing for you to set up. And nothing unverified carries my name — emails come off the business's own pages, numbers get checked twice.",
        "Proof: Raheem Medley sells solar in our network. He worked a pack built this way and closed four prospects — over $1,300 in commission. Individual result. Not a guarantee of earnings. The guarantee is the verification: if it isn't checked, it isn't in the pack.",
        "ASSUMPTIVE CLOSE: 'I'll build your Starter for [town] — you want it aimed at [their specialty] first, or the whole trade?' Yes either way → 'Done. $125, one time, and it's in your hands in 24 hours' + the Starter link from the payment panel. Hesitation → loop, don't discount: 'Sounds like you've been burned by lead lists before.' [Silence.] 'That's exactly why we survey first and verify everything. The $50 Test Pack is how you check my work instead of taking my word for it.' (Objections tab.)"
      ]
    },
    "assessment": {
      "label": "Assessment",
      "status": "DRAFT",
      "lines": [
        "I'd like two minutes of your honesty. I'm Deuce Skywalker, Street Sharkz Professional — founder, systems analyst & engineer. We run the Buyer Survey in Camden County. Five questions: what you need, what's not working, who you use now, what you'd pay.",
        "Your answers come back as a free Sharked Up Assessment and one revenue-producing action, built from what you said. Not a template. Yours.",
        "The link is right there. Answer like a buyer, get treated like one.",
        "The survey: streetsharkz.com/survey.html — one for every pillar and every angle."
      ]
    },
    "conversion-fix": {
      "label": "Partner Call",
      "status": "DRAFT",
      "lines": [
        "If you'd rather see the survey data for your pillar before you spend anything, take the partner call — fifteen minutes, we map where you fit, and if the buyers don't belong in front of you, I'll tell you that on the call.",
        "The booking page is the application: https://calendar.app.google/QCC9XTxx6At6wpf49"
      ]
    },
    "objections": {
      "label": "Objections",
      "status": "DRAFT",
      "lines": [
        "NOT INTERESTED — 'You're right, and I get it — most of the people we do business with started out not interested. The purpose of the call is just so that when you are interested, I get a shot. The buyers in your market are answering the survey either way; I'd rather your name be in front of them. Fair enough?'",
        "SEND ME INFO — 'Yeah, I can do that for sure. Just so I put together the right information for you — what exactly are you looking for?' [Let them specify.] 'Done. Where's the best email? You'll have it today, and I'll call you [day] to hear what you thought. Fair?'",
        "ALREADY GET CLIENTS — 'Totally understood — that's exactly who this works for. This isn't volume; it's the ones who asked about your business and didn't buy. Do you know where they went? That's the leak the survey finds.'",
        "PRICE — 'I understand how you feel. A seller in our network felt the same way — what he found was the pack paid for itself on the first close: four closes, $1,300-plus off one Starter pack. Individual result. Not a guarantee of earnings. It's worth what it does, not what it costs. And if it doesn't fit, the partner call costs you fifteen minutes and nothing else.'",
        "BURNED BEFORE — [Label, DJ voice, silence.] 'Sounds like somebody sold you names and called them leads.' … 'That's the whole reason we built it the other way — surveyed, verified, and my name on the standard. Check it with the $50 Test Pack, not with your trust.'",
        "BAD TIME — 'You're right, no problem at all. Give me a day and a time that's yours and I'll be exact.' [Set it in the desk before the call ends — the fortune is in the follow-up.]",
        "WHERE'D YOU GET MY NUMBER — 'Off your own page. We only work with what's printed publicly, and we only call businesses that fit the profile. Yours does.'"
      ]
    },
    "voicemail": {
      "label": "Voicemail Drop",
      "status": "DRAFT",
      "lines": [
        "Hey [Name], just Deuce — Street Sharkz Professional. I analyze where businesses lose buyers, and we're surveying buyers in Camden County in your line of work. Your business keeps fitting the profile of who they choose. I'd like to show you what they're saying.",
        "856-315-1810 — or streetsharkz.com. Stay sharked UP."
      ]
    },
    "crew-invite": {
      "label": "Crew Invite",
      "status": "READY",
      "lines": [
        "TEXT THIS AFTER EVERY CALL, YES OR NO:",
        "Join the crew — free Pirate Radio Global Crew group chat on Telegram: https://t.me/+kjlVlRxetfVlZDEx",
        "We outside. Show up, do the daily work, finish what you start. Own a piece, sell us a skill, or learn the trade — three doors, pick yours. Stay Sharked Up.",
        "Free 15-min diagnostic — book here: https://calendar.app.google/QCC9XTxx6At6wpf49"
      ]
    }
  };
  var PAYMENTS = [
    { "label": "Lead Engine Test Pack (20)", "price": "$50", "url": "https://buy.stripe.com/00weVe5Sadq5cko9iE7kc0p", "plink": "plink_1UoRc3LbzWxy67TMqkteX5iw" },
    { "label": "Lead Engine Starter (25 shared)", "price": "$125", "url": "https://buy.stripe.com/cNiaEY0xQfydacg0M87kc0m", "plink": "plink_1UoRbuLbzWxy67TMUjK2AJhl" },
    { "label": "Lead Engine Exclusive (25, never resold)", "price": "$250", "url": "https://buy.stripe.com/00waEYbcu4Tz1FKdyU7kc0n", "plink": "plink_1UoRbzLbzWxy67TMRmMT3wtI" },
    { "label": "Lead Engine Prospect Plus (+$15/set)", "price": "$300", "url": "https://buy.stripe.com/4gMaEY6Weeu9gAE7aw7kc0o", "plink": "plink_1UoRc1LbzWxy67TMckFPOTtK" },
    { "label": "Diagnostic Zoom Call", "price": "$50", "url": "https://buy.stripe.com/3cI9AU80ifydesw2Ug7kc0q", "plink": "plink_1UoRc6LbzWxy67TMv7g6eG5Z" },
    { "label": "Fix Session", "price": "$100", "url": "https://buy.stripe.com/6oUbJ2cgy0DjbgkeCY7kc0r", "plink": "plink_1UoRc8LbzWxy67TM8gnI6xsH" },
    { "label": "Fix Session", "price": "$800", "url": "https://buy.stripe.com/9B6dRadkC3Pvbgk7aw7kc0t", "plink": "plink_1UoRcCLbzWxy67TM4kFqi9OK" },
    { "label": "Peak Performance Beta", "price": "$10", "url": "https://buy.stripe.com/00waEYfsK99P70466s7kc0l", "plink": "plink_1Uc5ugLbzWxy67TMds8rYM41" },
    { "label": "Sharked Up Bundle", "price": "$30", "url": "https://buy.stripe.com/4gM14o4O64Tz5W09iE7kc0i", "plink": "plink_1UbPpuLbzWxy67TMjYi2HTQx" },
    { "label": "Founding Sharkz", "price": "$50", "url": "https://buy.stripe.com/aFa6oIcgy1Hn4RW7aw7kc0u", "plink": "plink_1UbQUsLbzWxy67TMYOkDqbtG" }
  ];

  var LINKS = [
    { "label": "Free diagnostic (15 min)", "url": "https://calendar.app.google/QCC9XTxx6At6wpf49", "text": "Free 15-min diagnostic — book your slot: https://calendar.app.google/QCC9XTxx6At6wpf49" },
    { "label": "Crew group chat (Telegram)", "url": "https://t.me/+kjlVlRxetfVlZDEx", "text": "Join the crew — free group chat: https://t.me/+kjlVlRxetfVlZDEx" },
    { "label": "Crew Deck (free)", "url": "https://streetsharkz.com/crew.html", "text": "Step aboard the free Crew Deck: https://streetsharkz.com/crew.html" },
    { "label": "Book — Sharked Up (Amazon)", "url": "https://www.amazon.com/dp/B0GTK1TNHN", "text": "Sharked Up: The Art of Finesse — get the book: https://www.amazon.com/dp/B0GTK1TNHN" },
    { "label": "Sharked Up Assessment (free)", "url": "https://streetsharkz.com/assessment.html", "text": "Free Sharked Up Assessment — find your leak: https://streetsharkz.com/assessment.html" },
    { "label": "Consumer match survey", "url": "https://form.jotform.com/263525789624066", "text": "Tell us what you need, get matched free: https://form.jotform.com/263525789624066" },
    { "label": "Crew sign-aboard survey", "url": "https://form.jotform.com/263526079694066", "text": "Pirate ready to cross? Sign aboard free: https://form.jotform.com/263526079694066" },
    { "label": "Peak Performance app", "url": "https://app.streetsharkz.com", "text": "Peak Performance app — Pup deck free with crew: https://app.streetsharkz.com" },
    { "label": "Street Sharkz site", "url": "https://streetsharkz.com", "text": "Street Sharkz Professional: https://streetsharkz.com" }
  ];
  var OUTCOMES = [
    { k: "Answered", pts: 10, cls: "good", contact: true },
    { k: "Voicemail", pts: 3, cls: "", contact: false },
    { k: "No Answer", pts: 2, cls: "", contact: false },
    { k: "Hung Up", pts: 0, cls: "bad", contact: false },
    { k: "Gatekeeper", pts: 5, cls: "", contact: true },
    { k: "Callback Set", pts: 25, cls: "hot", contact: true },
    { k: "Info Requested", pts: 20, cls: "hot", contact: true },
    { k: "Not Interested", pts: 5, cls: "bad", contact: true },
    { k: "Closed", pts: 100, cls: "hot", contact: true }
  ];
  var RANK_AT = [0, 50, 120, 220, 350, 500, 700, 1000]; // points thresholds, ladder order

  var $ = function (id) { return document.getElementById(id); };
  var D = null;        // workbook state from crmGetState (+ scripts/payments)
  var S = {};          // settings
  var session = null;  // { pass, user, expiresAt }
  var byName = {};
  var queueContacts = [];

  var state = {
    idx: 0, points: 0, streak: 0, bestStreak: 0, worked: 0,
    counts: {}, log: [], notes: {}, outcome: null, followUp: null, outbox: [],
    timerSec: 0, timerId: null, callStartedAt: null, timerContact: null, lastTextIdx: null
  };
  OUTCOMES.forEach(function (o) { state.counts[o.k] = 0; });

  /* ---------------- pass storage (crew page pattern) ---------------- */
  function expiryMs(value) {
    if (value == null || value === "") return Date.now() + (30 * DAY);
    if (typeof value === "number" && isFinite(value)) return value < 1e12 ? value * 1000 : value;
    var parsed = new Date(value).getTime();
    return isNaN(parsed) ? 0 : parsed;
  }
  function readSession() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return null;
      var data = JSON.parse(raw);
      if (!data || typeof data.pass !== "string" || !data.pass) { localStorage.removeItem(KEY); return null; }
      var exp = data.expiresAt ? new Date(data.expiresAt).getTime() : 0;
      if (!exp || isNaN(exp) || exp <= Date.now()) { localStorage.removeItem(KEY); return null; }
      return { pass: data.pass, user: data.user || {}, expiresAt: data.expiresAt };
    } catch (ignore) {
      try { localStorage.removeItem(KEY); } catch (again) {}
      return null;
    }
  }
  function saveSession(pass, user, expiresAt) {
    var exp = expiryMs(expiresAt);
    if (!exp || exp <= Date.now()) return false;
    try {
      localStorage.setItem(KEY, JSON.stringify({ pass: String(pass), user: user || {}, expiresAt: new Date(exp).toISOString() }));
      return true;
    } catch (ignore) { return false; }
  }
  function clearSession() { try { localStorage.removeItem(KEY); } catch (ignore) {} }

  /* ---------------- engine ---------------- */
  function api(fn) {
    var args = Array.prototype.slice.call(arguments, 1);
    if (!window.PortalAPI || typeof window.PortalAPI.call !== "function") {
      return Promise.reject(new Error("unwired"));
    }
    return window.PortalAPI.call.apply(null, [fn].concat(args));
  }
  function engineTrouble(result) {
    if (result == null || typeof result !== "object") return true;
    if (result.ok !== true && result.ok !== false) return true;
    var err = String(result.error || "").toLowerCase();
    if (!err) return false;
    return /unknown action|unknown function|unknown_action|unknown_function|is not a function|not implemented|not deployed|script function|exception:|google|https?:|macros\//.test(err);
  }
  function syncNote(text) { var n = $("syncNote"); if (n) n.textContent = text; }
  function postLog(entry) {
    if (!session) return;
    api("crmLog", session.pass, entry).then(function (res) {
      syncNote(res && res.ok ? "Workbook synced ✓ " + new Date().toLocaleTimeString() : "Workbook sync failed — keep the session log download.");
    }).catch(function () {
      syncNote("Workbook sync failed — keep the session log download.");
    });
  }

  /* ---------------- views ---------------- */
  function showSignin(message) {
    clearCallTimer();
    $("deckView").hidden = true;
    $("signinView").hidden = false;
    if (message) say(message);
  }
  function say(message) { $("signinStatus").textContent = message || ""; }
  function setBusy(on) {
    ["btnSendCode", "btnConfirm", "btnResend"].forEach(function (id) { var b = $(id); if (b) b.disabled = on; });
  }

  function sendCode() {
    var email = $("signinEmail").value.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      $("signinEmail").setAttribute("aria-invalid", "true");
      say("Enter the email on your team record.");
      return;
    }
    $("signinEmail").removeAttribute("aria-invalid");
    setBusy(true);
    say("Sending…");
    api("crmSendCode", { email: email }).then(function (res) {
      setBusy(false);
      if (engineTrouble(res)) { say("The CRM engine didn't answer. Try again in a moment."); return; }
      // Same words whether or not the email is on the roll — the engine
      // only actually sends to active team rows.
      $("codeForm").hidden = false;
      say("If that email is on the team roll, your code is on its way. It expires in 15 minutes.");
      $("signinCode").focus();
    }).catch(function () {
      setBusy(false);
      say("Could not reach the CRM. Check your connection and try again.");
    });
  }

  function confirmCode() {
    var email = $("signinEmail").value.trim().toLowerCase();
    var code = $("signinCode").value.trim();
    if (!/^\d{6}$/.test(code)) {
      $("signinCode").setAttribute("aria-invalid", "true");
      say("Enter the 6-digit code from the email.");
      return;
    }
    $("signinCode").removeAttribute("aria-invalid");
    setBusy(true);
    say("Checking…");
    api("crmConfirmCode", { email: email, code: code }).then(function (res) {
      setBusy(false);
      if (engineTrouble(res)) { say("The CRM engine didn't answer. Try again in a moment."); return; }
      if (!res || !res.ok || !res.pass) {
        // One plain answer for every failure — never reveals which part failed.
        say("That sign-in didn't go through. Check the code, or send a new one.");
        return;
      }
      if (!saveSession(res.pass, res.user, res.expiresAt)) {
        say("Signed in, but this browser wouldn't keep the session. Try a regular window.");
        return;
      }
      session = readSession();
      loadState("Welcome aboard.");
    }).catch(function () {
      setBusy(false);
      say("Could not reach the CRM. Check your connection and try again.");
    });
  }

  function loadState(greeting) {
    if (!session) { showSignin(""); return; }
    api("crmGetState", session.pass).then(function (res) {
      if (engineTrouble(res)) { showSignin("The CRM engine didn't answer. Try again in a moment."); return; }
      if (!res || !res.ok) {
        clearSession(); session = null;
        showSignin("Your session needs a fresh sign-in.");
        return;
      }
      D = res;
      D.scripts = SCRIPTS;
      D.payments = PAYMENTS;
      S = D.settings || {};
      byName = {};
      (D.contacts || []).forEach(function (c) { byName[c.business] = c; });
      queueContacts = (D.queue || []).map(function (n) { return byName[n]; }).filter(Boolean);
      state.outbox = (D.outbox || []).slice();
      state.idx = 0; state.points = 0; state.streak = 0; state.bestStreak = 0; state.worked = 0;
      state.log = []; state.notes = {};
      OUTCOMES.forEach(function (o) { state.counts[o.k] = 0; });

      $("userName").textContent = (D.user && D.user.name) || (session.user && session.user.name) || "Team";
      $("userRole").textContent = (D.user && D.user.role) || (session.user && session.user.role) || "";
      $("outboxProvider").textContent = "provider: " + (S.sms_provider || "manual") + " (setting) · texts send assisted from Google Voice 856-315-1810";
      $("signinView").hidden = true;
      $("deckView").hidden = false;
      syncNote(greeting || "");
      renderScripts("opener");
      renderPayments();
      renderLinks();
      renderTasks();
      renderTeam();
      renderOutbox();
      renderCall();
    }).catch(function () {
      showSignin("Could not reach the CRM. Check your connection and try again.");
    });
  }

  /* ---------------- deck (ported from the standalone Call Deck) ---------------- */
  function rankFor(points) {
    var RANKS = (S.rank_ladder || "Deckhand").split(",");
    var r = 0;
    for (var i = 0; i < RANK_AT.length; i++) { if (points >= RANK_AT[i]) r = i; }
    return { now: RANKS[Math.min(r, RANKS.length - 1)], next: RANKS[r + 1] || null, nextAt: RANK_AT[r + 1] || null };
  }

  function renderRunbar() {
    var rk = rankFor(state.points);
    $("rankNow").textContent = rk.now;
    $("rankNext").textContent = rk.next ? ("→ " + rk.next + " at " + rk.nextAt + " pts") : "top of the ladder";
    $("pointsNow").textContent = state.points;
    $("streakNow").textContent = state.streak;
    $("workedNow").textContent = state.worked;
    $("queueSize").textContent = queueContacts.length;
    $("progressFill").style.width = (queueContacts.length ? (state.worked / queueContacts.length * 100) : 0) + "%";
  }

  function historyFor(name) {
    return (D.activities || []).filter(function (a) { return a.contact === name; })
      .concat(state.log.filter(function (a) { return a.contact === name; }));
  }

  function renderCall() {
    var c = queueContacts[state.idx];
    // The call timer is NOT stopped here: it is bound to the contact it was
    // started for (state.timerContact) and keeps running across cards until
    // that contact's outcome is logged or the timer is cancelled with ✕.
    state.outcome = null; state.followUp = null;
    $("btnTextSent").hidden = true; state.lastTextIdx = null;
    updateTimerChrome();
    document.querySelectorAll(".tile").forEach(function (t) { t.classList.remove("sel"); });
    document.querySelectorAll("#followChips button").forEach(function (b) { b.classList.remove("sel"); });
    $("fuDate").hidden = true;
    if (!c) {
      $("ccBusiness").textContent = "Board cleared 🏴‍☠️";
      $("ccPhone").textContent = "—";
      $("ccMeta").textContent = "Every queued call is worked. End the session and read the scorecard.";
      $("ccWhy").textContent = ""; $("ccContact").textContent = ""; $("ccStage").textContent = "";
      $("logCard").hidden = true; $("historyList").innerHTML = "";
      renderQueueList(); renderRunbar(); return;
    }
    $("ccBusiness").textContent = c.business;
    $("ccMeta").textContent = [c.trade, c.territory].filter(Boolean).join(" · ") || "—";
    $("ccPhone").textContent = c.phone || "no number on file";
    $("ccStage").textContent = c.stage;
    $("ccStage").className = "cc-stage" + (c.stage === "DO NOT CALL" ? " dnc" : "");
    var reason = "";
    (D.tasks || []).forEach(function (t) { if (t.contact === c.business) reason = t.task; });
    $("ccWhy").textContent = "WHY: " + (reason || c.nextAction || "Queued prospect") + (c.nextDate ? " · due " + c.nextDate : "");
    $("ccContact").textContent = (c.email ? "✉ " + c.email + " · " : "") + (c.notes || "");
    $("telFallback").href = c.phone ? "tel:" + c.phone.replace(/[^+\d]/g, "") : "#";
    $("callNotes").value = state.notes[c.business] || "";
    $("logCard").hidden = true;
    var h = historyFor(c.business);
    $("historyList").innerHTML = h.length ? h.slice().reverse().map(function (a) {
      return '<div class="hrow"><b>' + a.timestamp + " · " + a.type + " · " + a.outcome + "</b>" + (a.actor ? " · by " + a.actor : "") + "<br>" + (a.note || "") + "</div>";
    }).join("") : '<div class="empty">No history yet — this call writes the first line.</div>';
    renderQueueList(); renderRunbar();
  }

  function renderQueueList() {
    $("queueList").innerHTML = queueContacts.map(function (c, i) {
      var doneCls = i < state.idx ? ' class="done"' : "";
      return "<li" + doneCls + ">" + c.business + ' <span class="qdue">' + (c.nextDate || "") + "</span></li>";
    }).join("");
  }

  function composeInfoText(c, kind) {
    return "Hey, just Deuce — Street Sharkz Professional. As promised: we survey buyers in Camden County in your line of work and build verified packs from their answers. " +
      "Starter $125: https://buy.stripe.com/cNiaEY0xQfydacg0M87kc0m — partner call: https://calendar.app.google/QCC9XTxx6At6wpf49 Join the free crew group chat: https://t.me/+kjlVlRxetfVlZDEx I'll follow up to hear what you thought.";
  }

  function queueOutbox(c, source) {
    var entry = {
      queued_at: new Date().toISOString(), contact: c.business, phone: c.phone || "",
      channel: "sms", message: composeInfoText(c), source: source, status: "QUEUED", sent_at: ""
    };
    state.outbox.push(entry);
    if (D) D.outbox = state.outbox;
    renderOutbox();
    postLog({ type: "outbox_add", contact: entry.contact, phone: entry.phone, message: entry.message, source: entry.source, queued_at: entry.queued_at });
    return entry;
  }

  function renderOutbox() {
    var box = $("outboxList");
    if (!state.outbox.length) {
      box.innerHTML = '<div class="empty">Outbox empty — nothing owed. Compose a text from the call card, or set the follow-up to “Text info” when you log a call.</div>';
      return;
    }
    box.innerHTML = state.outbox.map(function (e, i) { return { e: e, i: i }; }).reverse().map(function (p) {
      var e = p.e;
      var actions = "";
      if (e.status === "QUEUED") {
        actions = '<div class="oactions"><button type="button" data-send="' + p.i + '">Send via Google Voice</button>' +
          '<button type="button" data-sent="' + p.i + '">Mark sent</button></div>';
      }
      return '<div class="orow"><div class="ohead"><b>' + e.contact + "</b> · " + e.phone +
        ' <span class="chip chip-' + String(e.status).toLowerCase() + '">' + e.status + '</span></div>' +
        '<div class="omsg">' + e.message + '</div><div class="ometa">' + e.source + " · queued " + String(e.queued_at).slice(0, 16).replace("T", " ") + "</div>" + actions + "</div>";
    }).join("");
    box.querySelectorAll("[data-send]").forEach(function (b) {
      b.addEventListener("click", function () { sendViaVoice(parseInt(b.getAttribute("data-send"), 10)); });
    });
    box.querySelectorAll("[data-sent]").forEach(function (b) {
      b.addEventListener("click", function () { markOutboxSent(parseInt(b.getAttribute("data-sent"), 10)); });
    });
  }

  function sendViaVoice(i) {
    var e = state.outbox[i];
    if (!e) return;
    if (navigator.clipboard) { navigator.clipboard.writeText(e.message); }
    var smsUrl = (S.dialer_route === "google-voice") ? "https://voice.google.com/u/0/messages" : (S.dialer_url || "");
    window.open(smsUrl, "_blank");
  }

  function markOutboxSent(i) {
    var e = state.outbox[i];
    if (!e) return;
    e.status = "SENT";
    e.sent_at = new Date().toISOString();
    renderOutbox();
    postLog({ type: "outbox_sent", queued_at: e.queued_at, phone: e.phone });
  }

  // Per-card TEXT: queue the contact's info text (the Outbox entry is the
  // record), copy it, and open Google Voice messages. Marking sent runs
  // markOutboxSent — the exact code path the Outbox panel's button uses.
  // If the clipboard refuses, the text lands in the script panel so it can
  // be copied by hand — never a silent failure.
  function showTextFallback(text) {
    $("scriptBody").innerHTML = '<div class="draft">CLIPBOARD BLOCKED — COPY THIS TEXT BY HAND, THEN PASTE IT IN GOOGLE VOICE (pick any script tab to bring the scripts back)</div><p>' + text + "</p>";
  }
  function textCurrentCard() {
    var c = queueContacts[state.idx]; if (!c) return;
    if (!c.phone) { alert("No phone on file for " + c.business + " — nothing to text."); return; }
    var entry = queueOutbox(c, "card");
    state.lastTextIdx = state.outbox.indexOf(entry);
    var smsUrl = (S.dialer_route === "google-voice") ? "https://voice.google.com/u/0/messages" : (S.dialer_url || "");
    window.open(smsUrl, "_blank");
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(entry.message).catch(function () { showTextFallback(entry.message); });
    } else {
      showTextFallback(entry.message);
    }
    $("btnTextSent").hidden = false;
  }

  function renderTasks() {
    $("taskList").innerHTML = (D.tasks || []).map(function (t) {
      return '<li><span class="tdue">' + t.due + "</span> — " + t.contact + ": " + t.task + "</li>";
    }).join("");
  }

  function renderTeam() {
    $("teamList").innerHTML = (D.team || []).map(function (m) {
      return "<li>" + m.name + ' <span class="tdue">' + m.role + "</span></li>";
    }).join("") || "<li>Just you, for now.</li>";
  }

  function renderScripts(key) {
    var keys = Object.keys(D.scripts);
    $("scriptTabs").innerHTML = keys.map(function (k) {
      return '<button type="button" data-script="' + k + '"' + (k === key ? ' class="sel"' : "") + ">" + D.scripts[k].label + "</button>";
    }).join("");
    document.querySelectorAll("#scriptTabs button").forEach(function (b) {
      b.addEventListener("click", function () { renderScripts(b.getAttribute("data-script")); });
    });
    var sc = D.scripts[key];
    $("scriptBody").innerHTML = '<div class="draft">STATUS: ' + sc.status + " — fresh desk script, Captain's voice, not loaded from any archive</div>" +
      sc.lines.map(function (l) { return "<p>" + l + "</p>"; }).join("");
  }

  function renderPayments() {
    $("payList").innerHTML = D.payments.map(function (p, i) {
      return '<div class="prow"><div><span class="plabel">' + p.label + '</span> <span class="pprice">' + p.price + '</span></div>' +
        '<button type="button" data-pay="' + i + '">Copy link</button></div>';
    }).join("");
    document.querySelectorAll("[data-pay]").forEach(function (b) {
      b.addEventListener("click", function () {
        var p = D.payments[Number(b.getAttribute("data-pay"))];
        copyText(p.url); b.textContent = "Copied ✓"; setTimeout(function () { b.textContent = "Copy link"; }, 1500);
      });
    });
  }

  function renderLinks() {
    var all = LINKS.concat(D.payments.map(function (p) {
      return { label: p.label + " " + p.price, url: p.url, text: p.label + " " + p.price + ": " + p.url };
    }));
    $("linkList").innerHTML = all.map(function (l, i) {
      return '<div class="prow"><div><span class="plabel">' + l.label + '</span></div>' +
        '<span><button type="button" data-link-copy="' + i + '">Copy</button> ' +
        '<button type="button" data-link-text="' + i + '">Text</button></span></div>';
    }).join("");
    document.querySelectorAll("[data-link-copy]").forEach(function (b) {
      b.addEventListener("click", function () {
        copyText(all[Number(b.getAttribute("data-link-copy"))].url);
        b.textContent = "Copied ✓"; setTimeout(function () { b.textContent = "Copy"; }, 1500);
      });
    });
    document.querySelectorAll("[data-link-text]").forEach(function (b) {
      b.addEventListener("click", function () {
        var l = all[Number(b.getAttribute("data-link-text"))];
        var c = queueContacts[state.idx];
        if (!c || !c.phone) { copyText(l.text); b.textContent = "Copied ✓"; setTimeout(function () { b.textContent = "Text"; }, 1500); return; }
        var entry = { queued_at: new Date().toISOString(), contact: c.business, phone: c.phone || "",
          channel: "sms", message: l.text, source: "link-card", status: "QUEUED", sent_at: "" };
        state.outbox.push(entry); if (D) D.outbox = state.outbox; renderOutbox();
        postLog({ type: "outbox_add", contact: entry.contact, phone: entry.phone, message: entry.message, source: entry.source, queued_at: entry.queued_at });
        copyText(l.text);
        window.open((S.dialer_route === "google-voice") ? "https://voice.google.com/u/0/messages" : (S.dialer_url || ""), "_blank");
        b.textContent = "Queued ✓"; setTimeout(function () { b.textContent = "Text"; }, 1500);
      });
    });
  }

  function copyText(t) {
    if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(t).catch(function () {}); }
  }

  function fmtDuration(sec) { // "3:42" — the shape that rides the log notes
    return Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0");
  }
  function fmtClock(sec) { // "03:42" — the on-card timer display
    return String(Math.floor(sec / 60)).padStart(2, "0") + ":" + String(sec % 60).padStart(2, "0");
  }

  // The timer belongs to a contact, not to the card on screen. It starts on
  // CALL, survives queue navigation, and ends only when that contact's
  // outcome is logged (duration stamps onto the log) or the Captain cancels
  // it with the ✕ beside the timer — cancelling logs nothing extra; the
  // dial activity from the CALL click already stands.
  function startCallTimer(business) {
    stopTimer();
    state.timerSec = 0; state.callStartedAt = new Date(); state.timerContact = business;
    $("callTimer").textContent = "00:00";
    state.timerId = setInterval(function () {
      state.timerSec++;
      $("callTimer").textContent = fmtClock(state.timerSec);
    }, 1000);
    updateTimerChrome();
  }
  function stopTimer() { if (state.timerId) { clearInterval(state.timerId); state.timerId = null; } }
  function clearCallTimer() {
    stopTimer();
    state.timerSec = 0; state.callStartedAt = null; state.timerContact = null;
    $("callTimer").textContent = "00:00";
    updateTimerChrome();
  }
  function updateTimerChrome() {
    var running = !!state.timerId;
    var x = $("btnTimerCancel"); if (x) x.hidden = !running;
    var t = $("callTimer");
    if (t) { if (running) t.classList.add("live"); else t.classList.remove("live"); }
    var cur = queueContacts[state.idx];
    var label = "";
    if (running && state.timerContact && (!cur || cur.business !== state.timerContact)) {
      label = "timing: " + state.timerContact;
    }
    var f = $("timerFor"); if (f) f.textContent = label;
  }

  function addDays(days) {
    var d = new Date(); d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  }
  function nextFriday() {
    var d = new Date(); var add = (5 - d.getDay() + 7) % 7; if (add === 0) add = 7;
    d.setDate(d.getDate() + add); return d.toISOString().slice(0, 10);
  }

  function resolveFollowUp(fu) {
    if (!fu) return null;
    if (fu === "tomorrow") return { kind: "callback", date: addDays(1) };
    if (fu === "friday") return { kind: "callback", date: nextFriday() };
    if (fu === "date") return { kind: "callback", date: $("fuDate").value || null };
    if (fu === "email-info") return { kind: "email-info", date: null };
    if (fu === "text-info") return { kind: "text-info", date: null };
    if (fu === "not-a-good-time") return { kind: "requeue", date: addDays(Number(S.not_good_time_requeue_days || 2)) };
    return null;
  }

  // Map the outcome tile + follow-up onto the workbook's stage language,
  // the same words the seed rows use.
  function stageUpdate(c, outcomeKey, fu) {
    var u = { stage: "", nextAction: "", nextDate: "" };
    if (outcomeKey === "Hung Up") {
      u.stage = "CALLED";
      u.nextAction = "Cool off " + Number(S.hungup_cooloff_days || 14) + " days (hung-up rule)";
      u.nextDate = addDays(Number(S.hungup_cooloff_days || 14));
    } else if (outcomeKey === "Not Interested") {
      u.stage = "NOT INTERESTED"; u.nextAction = "None"; u.nextDate = "";
    } else if (outcomeKey === "Closed") {
      u.stage = "INTAKE"; u.nextAction = "Intake — send payment link / start delivery"; u.nextDate = "";
    } else if (outcomeKey === "Callback Set") {
      u.stage = "CALLBACK DUE"; u.nextAction = "Callback"; u.nextDate = fu && fu.date ? fu.date : "";
    } else if (outcomeKey === "Info Requested") {
      if (fu && (fu.kind === "email-info" || fu.kind === "text-info")) {
        u.stage = "INFO SENT"; u.nextAction = "Follow up on the info"; u.nextDate = addDays(2);
      } else {
        u.stage = "CALLED"; u.nextAction = "Send info"; u.nextDate = "";
      }
    } else {
      u.stage = "CALLED"; u.nextAction = c.nextAction || ""; u.nextDate = c.nextDate || "";
    }
    if (fu && fu.kind === "callback" && fu.date && outcomeKey !== "Callback Set") {
      u.stage = "CALLBACK DUE"; u.nextAction = "Callback"; u.nextDate = fu.date;
    }
    if (fu && fu.kind === "requeue") {
      u.nextAction = "Re-queue — not a good time"; u.nextDate = fu.date;
      if (!u.stage) u.stage = "CALLED";
    }
    return u;
  }

  /* ---------------- wiring ---------------- */
  $("emailForm").addEventListener("submit", function (ev) { ev.preventDefault(); sendCode(); });
  $("codeForm").addEventListener("submit", function (ev) { ev.preventDefault(); confirmCode(); });
  $("btnResend").addEventListener("click", function () { sendCode(); });
  $("btnSignOut").addEventListener("click", function () {
    clearSession(); session = null; D = null;
    $("signinCode").value = "";
    $("codeForm").hidden = true;
    showSignin("Signed out. The deck remembers nothing on this browser now.");
  });

  $("outcomeTiles").innerHTML = OUTCOMES.map(function (o) {
    return '<button type="button" class="tile ' + o.cls + '" data-outcome="' + o.k + '">' + o.k + " · +" + o.pts + "</button>";
  }).join("");
  document.querySelectorAll(".tile").forEach(function (t) {
    t.addEventListener("click", function () {
      document.querySelectorAll(".tile").forEach(function (x) { x.classList.remove("sel"); });
      t.classList.add("sel"); state.outcome = t.getAttribute("data-outcome");
    });
  });
  document.querySelectorAll("#followChips button").forEach(function (b) {
    b.addEventListener("click", function () {
      document.querySelectorAll("#followChips button").forEach(function (x) { x.classList.remove("sel"); });
      b.classList.add("sel"); state.followUp = b.getAttribute("data-fu");
      $("fuDate").hidden = state.followUp !== "date";
    });
  });
  $("callNotes").addEventListener("input", function () {
    var c = queueContacts[state.idx]; if (c) state.notes[c.business] = $("callNotes").value;
  });

  $("btnCall").addEventListener("click", function () {
    var c = queueContacts[state.idx]; if (!c || !c.phone) return;
    copyText(c.phone.replace(/[^+\d]/g, ""));
    var digits = c.phone.replace(/\D/g, ""); if (digits.length === 10) { digits = "1" + digits; }
    var callUrl = (S.dialer_route === "google-voice") ? ("https://voice.google.com/u/0/calls?a=nc,%2B" + digits) : (S.dialer_url || "");
    window.open(callUrl, "_blank");
    // The dial is on the record the moment CALL is clicked — the attempt
    // stands even if the outcome never gets logged. Rides the engine's
    // "activity" type with activityType "dial"; the engine stamps the
    // actor + timestamp server-side from the pass.
    postLog({
      type: "activity", activityType: "dial", contact: c.business,
      outcome: "Dialed", note: "Dialed from the desk — Google Voice opened, number loaded."
    });
    state.log.push({
      timestamp: new Date().toISOString(), contact: c.business, type: "dial",
      outcome: "Dialed", points: 0, durationSec: 0, note: "",
      actor: (D.user && D.user.name) || ""
    });
    startCallTimer(c.business);
    $("logCard").hidden = false;
    $("logCard").scrollIntoView({ behavior: "smooth", block: "nearest" });
  });

  $("btnLog").addEventListener("click", function () {
    var c = queueContacts[state.idx]; if (!c) return;
    if (!state.outcome) { alert("Pick an outcome tile first."); return; }
    var o = OUTCOMES.filter(function (x) { return x.k === state.outcome; })[0];
    state.points += o.pts; state.counts[o.k]++; state.worked++;
    if (o.k === "Hung Up") { state.streak = 0; } else if (o.contact) { state.streak++; }
    if (state.streak > state.bestStreak) state.bestStreak = state.streak;
    var fu = resolveFollowUp(state.followUp);
    var note = $("callNotes").value || "";
    // A timer running against THIS contact stamps its duration onto the
    // log (session entry + workbook note) and clears. A timer running
    // against another contact is left running, untouched.
    var durSec = 0;
    if (state.timerContact && state.timerContact === c.business) {
      durSec = state.timerSec;
      var durLine = "Call duration " + fmtDuration(durSec);
      note = note ? note + " · " + durLine : durLine;
      clearCallTimer();
    }
    var entry = {
      timestamp: new Date().toISOString(), contact: c.business, type: "call",
      outcome: o.k, points: o.pts, durationSec: durSec,
      note: note || c.lastOutcome || "",
      followUp: fu, actor: (D.user && D.user.name) || ""
    };
    if (o.k === "Hung Up") entry.coolOffUntil = addDays(Number(S.hungup_cooloff_days || 14));
    if (fu && fu.kind === "text-info") { entry.outbox = queueOutbox(c, "info"); }
    if (fu && fu.kind === "email-info") { entry.followUpNote = "Email info owed — send from the business Gmail and log it."; }
    state.log.push(entry);

    // Write back to the workbook: the activity (+ stage update rides with
    // it), and a Tasks row whenever a callback date was set.
    var u = stageUpdate(c, o.k, fu);
    postLog({
      type: "activity", contact: c.business, activityType: "call",
      outcome: o.k, note: note,
      stage: u.stage, nextAction: u.nextAction, nextDate: u.nextDate
    });
    if (fu && fu.kind === "callback" && fu.date) {
      var taskRow = { due: fu.date, contact: c.business, task: "Callback — " + o.k, status: "open" };
      D.tasks.push(taskRow);
      postLog({ type: "task", contact: taskRow.contact, task: taskRow.task, due: taskRow.due });
      renderTasks();
    }
    // Keep the local contact in step with what the workbook now says.
    c.stage = u.stage || c.stage; c.lastOutcome = o.k;
    c.nextAction = u.nextAction; c.nextDate = u.nextDate;
    state.idx++;
    renderCall();
  });
  $("btnSkip").addEventListener("click", function () { state.idx++; renderCall(); });

  $("btnText").addEventListener("click", function () { textCurrentCard(); });
  $("btnTextSent").addEventListener("click", function () {
    if (state.lastTextIdx == null) return;
    var e = state.outbox[state.lastTextIdx];
    if (e && e.status === "QUEUED") markOutboxSent(state.lastTextIdx);
    state.lastTextIdx = null;
    $("btnTextSent").hidden = true;
  });
  $("btnTimerCancel").addEventListener("click", function () { clearCallTimer(); });

  $("btnComposeText").addEventListener("click", function () {
    var c = queueContacts[state.idx]; if (!c) return;
    if (!c.phone) { alert("No phone on file for " + c.business + " — nothing to queue."); return; }
    queueOutbox(c, "manual");
    $("btnComposeText").textContent = "Queued ✓ — see Outbox";
    setTimeout(function () { $("btnComposeText").textContent = "✉ Compose text → Outbox"; }, 1600);
  });

  $("btnDownload").addEventListener("click", function () {
    var payload = {
      product: "Chummy CRM — portal session log", tenant_id: "street-sharkz",
      actor: (D && D.user) || null,
      exportedAt: new Date().toISOString(), points: state.points, worked: state.worked,
      bestStreak: state.bestStreak, counts: state.counts, activities: state.log, notes: state.notes, outbox: state.outbox
    };
    var blob = new Blob([JSON.stringify(payload, null, 1)], { type: "application/json" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "chummy-session-log.json"; a.click();
    URL.revokeObjectURL(a.href);
  });

  $("btnScorecard").addEventListener("click", function () {
    var rk = rankFor(state.points);
    var cells = [
      ["Calls worked", state.worked], ["Contacts", OUTCOMES.filter(function (o) { return o.contact; }).reduce(function (n, o) { return n + state.counts[o.k]; }, 0)],
      ["Infos (requested)", state.counts["Info Requested"]], ["Callbacks set", state.counts["Callback Set"]],
      ["Closes", state.counts["Closed"]], ["Points", state.points],
      ["Best streak", state.bestStreak], ["Rank", rk.now], ["Hung up on", state.counts["Hung Up"]]
    ];
    $("scGrid").innerHTML = cells.map(function (c) { return '<div class="cell"><b>' + c[1] + "</b>" + c[0] + "</div>"; }).join("");
    $("scorecard").hidden = false;
    $("scorecard").scrollIntoView({ behavior: "smooth" });
  });
  $("btnCloseScore").addEventListener("click", function () { $("scorecard").hidden = true; });

  /* ---------------- boot ---------------- */
  session = readSession();
  if (session) loadState("");
  else showSignin("");
})();
