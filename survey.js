/* Street Sharkz Professional — Buyer Survey page logic (config-driven).
   No external libraries. The engine is reached only through PortalAPI.call
   (api.js). ONE page runs every survey: ?s=<slug> picks a config from
   CONFIGS below; no slug (or an unknown slug) runs "general".
   Angles: per pillar — pain / buyer / switch — plus general, pack-buyers,
   and ready-buyer. Every survey has exactly five questions; the "where do
   you go" question is a SHORT ANSWER everywhere, so respondents name the
   specific brand, business, or person. */
(function () {
  "use strict";

  /* ---------------- shared option sets ---------------- */

  var PAIN_SETS = {
    nutrition: [
      "I don't know what to eat",
      "Eating right costs too much",
      "No time to cook",
      "I start, then fall off",
      "A health scare — I need to change"
    ],
    fitness: [
      "No time",
      "Don't know where to start",
      "Start strong, fall off",
      "Too expensive",
      "No one holding me accountable"
    ],
    mind: [
      "Stress runs my day",
      "Can't focus",
      "Sleep is broken",
      "My mind won't quiet down",
      "Going it alone"
    ],
    career: [
      "Stuck in the wrong job",
      "Can't get hired",
      "No clear next step",
      "My skills need upgrading",
      "Starting over"
    ],
    money: [
      "Living check to check",
      "Debt I can't see past",
      "No system for my money",
      "Don't know who to trust",
      "Business money is a mess"
    ]
  };

  var LOOKING_SETS = {
    nutrition: [
      "A meal plan built for me",
      "A nutritionist or dietitian",
      "Meal prep done for me",
      "Help eating right on a budget",
      "Not sure yet"
    ],
    fitness: [
      "A gym membership",
      "A personal trainer",
      "Classes with real coaching",
      "A program I can follow at home",
      "Not sure yet"
    ],
    mind: [
      "Guided meditation",
      "Help quieting stress",
      "Better sleep",
      "One-on-one coaching",
      "Not sure yet"
    ],
    career: [
      "A better job",
      "Help getting hired",
      "Training or certification",
      "A career coach",
      "Not sure yet"
    ],
    money: [
      "A budget that works",
      "A way out of debt",
      "A financial coach or advisor",
      "Help with business money",
      "Not sure yet"
    ]
  };

  var SWITCH_SETS = {
    nutrition: [
      "The plan doesn't fit my life",
      "Too expensive for what I get",
      "No real guidance",
      "I stopped seeing results",
      "They never check on me"
    ],
    fitness: [
      "Too crowded, too far, or too dirty",
      "Too expensive for what I get",
      "No coaching or plan",
      "I stopped seeing results",
      "Nobody notices when I stop showing up"
    ],
    mind: [
      "It's just an app — no real help",
      "Too expensive for what I get",
      "Doesn't fit my schedule",
      "I stopped feeling a difference",
      "No one checks on me"
    ],
    career: [
      "They went quiet on me",
      "Too expensive for what I got",
      "No real opportunities",
      "Bad fit from the start",
      "No follow-through"
    ],
    money: [
      "They talk over my head",
      "Too expensive for what I get",
      "No real plan",
      "I don't fully trust them",
      "They never check on me"
    ]
  };

  var SPEND = [
    "Under $50 a month",
    "$50–$150 a month",
    "$150–$500 a month",
    "Over $500 a month",
    "One-time payments only"
  ];

  var LAST_PAID = [
    "In the last 90 days",
    "In the last year",
    "Over a year ago",
    "Never paid for help with this"
  ];

  var MATTERS = [
    "Price",
    "Trust — a real person, not a brand",
    "Close to home",
    "Proven results",
    "Someone who checks on me"
  ];

  var START = ["This week", "This month", "Just looking right now"];
  var MOVE = ["Immediately", "This month", "When it gets worse"];
  var WHEN = ["This week", "This month", "Planning ahead"];

  var WHERE_LABEL = "Where do you go now when you need help with this? Name the brand, business, or person.";

  var PILLAR_OPTIONS = [
    { value: "nutrition", label: "Nutrition" },
    { value: "fitness", label: "Fitness" },
    { value: "mind", label: "Mind & focus" },
    { value: "career", label: "Career & work" },
    { value: "money", label: "Money" }
  ];

  var AREA_OPTIONS = PILLAR_OPTIONS.concat([
    { value: "home", label: "Home services" }
  ]);

  /* ---------------- question factories ---------------- */

  function qPain(pillar) {
    return {
      key: "pain",
      label: "What's the hardest part of it right now?",
      type: "radio",
      options: PAIN_SETS[pillar],
      required: true,
      error: "pick the hardest part right now."
    };
  }

  function qRelief() {
    return {
      key: "relief",
      label: "What would relief look like?",
      type: "text",
      maxlength: 300,
      fieldLabel: "What would have to change for this to feel handled?",
      required: false
    };
  }

  function qWhere(key) {
    return {
      key: key,
      label: WHERE_LABEL,
      type: "text",
      maxlength: 200,
      required: false
    };
  }

  function qLastPaid() {
    return {
      key: "last_paid",
      label: "When did you last pay for help with this?",
      type: "radio",
      options: LAST_PAID,
      required: true,
      error: "tell us when you last paid for help with this."
    };
  }

  function qSpend(key, label) {
    return {
      key: key,
      label: label,
      type: "radio",
      options: SPEND,
      required: false
    };
  }

  /* ---------------- column maps (question key -> stored column) -------- */

  var MAP_PAIN = { pain: "pain", relief: "relief", fulfillment: "fulfillment", last_paid: "last_paid", spend: "spend" };
  var MAP_BUYER = { pain: "looking", relief: "matters", fulfillment: "who", last_paid: "start", spend: "budget" };
  var MAP_SWITCH = { pain: "notworking", relief: "trigger", fulfillment: "who", last_paid: "move", spend: "paynow" };
  var MAP_PACK = { pain: "problem", relief: "relief", fulfillment: "where", last_paid: "last_paid" };
  var MAP_READY = { pain: "need", fulfillment: "who", last_paid: "when", spend: "budget" };

  /* ---------------- angle builders ---------------- */

  function painSurvey(pillar, title, lede) {
    return {
      slug: pillar + "-pain",
      title: title,
      lede: lede,
      pillar: pillar,
      map: MAP_PAIN,
      questions: [
        qPain(pillar),
        qRelief(),
        qWhere("fulfillment"),
        qLastPaid(),
        qSpend("spend", "Roughly what does it cost you?")
      ]
    };
  }

  function buyerSurvey(pillar, title, lede) {
    return {
      slug: pillar + "-buyer",
      title: title,
      lede: lede,
      pillar: pillar,
      map: MAP_BUYER,
      questions: [
        {
          key: "looking",
          label: "What are you looking for right now?",
          type: "radio",
          options: LOOKING_SETS[pillar],
          required: true,
          error: "tell us what you're looking for."
        },
        {
          key: "matters",
          label: "What matters most when you choose?",
          type: "radio",
          options: MATTERS,
          required: false
        },
        {
          key: "who",
          label: "Who's doing it for you now — or is it nobody yet? Name them.",
          type: "text",
          maxlength: 200,
          required: false
        },
        {
          key: "start",
          label: "When do you want to start?",
          type: "radio",
          options: START,
          required: true,
          error: "tell us when you want to start."
        },
        qSpend("budget", "What could you put toward it?")
      ]
    };
  }

  function switchSurvey(pillar, title, lede) {
    return {
      slug: pillar + "-switch",
      title: title,
      lede: lede,
      pillar: pillar,
      map: MAP_SWITCH,
      questions: [
        {
          key: "who",
          label: "Who do you use now? Name the brand, business, or person.",
          type: "text",
          maxlength: 200,
          required: false
        },
        {
          key: "notworking",
          label: "What's not working?",
          type: "radio",
          options: SWITCH_SETS[pillar],
          required: true,
          error: "tell us what's not working."
        },
        {
          key: "trigger",
          label: "What would make you switch?",
          type: "text",
          maxlength: 300,
          required: false
        },
        qSpend("paynow", "What do you pay them now?"),
        {
          key: "move",
          label: "How soon would you move?",
          type: "radio",
          options: MOVE,
          required: true,
          error: "tell us how soon you'd move."
        }
      ]
    };
  }

  /* ---------------- the configs ---------------- */

  var REWARD = "every survey comes with a free personal Sharked Up Assessment and one RPA picked for you.";

  var CONFIGS = {

    "general": {
      slug: "general",
      title: "Tell us what you need",
      lede: "Two minutes, five questions. Answer where you actually stand — not where you post like you stand. We count real answers from real buyers in Camden County, and the numbers shape what gets built and who gets called. Two things come back to you free: a personal Sharked Up Assessment — your map across the five pillars — and one RPA picked for you, a revenue-producing action matched to the answers you give here.",
      pillar: "select",
      map: MAP_PAIN,
      questions: [
        {
          key: "pillar",
          label: "Which area of your life needs the most work right now?",
          type: "radio",
          options: PILLAR_OPTIONS,
          required: true,
          error: "pick the area that needs the most work."
        },
        {
          key: "pain",
          label: "What's the hardest part of it right now?",
          type: "radio",
          options: PAIN_SETS.fitness,
          swap: "pain",
          required: true,
          error: "pick the hardest part right now."
        },
        qRelief(),
        qWhere("fulfillment"),
        qLastPaid(),
        {
          key: "spend",
          label: "And roughly what does it cost you? (optional)",
          type: "radio",
          options: SPEND,
          required: false,
          numbered: false
        }
      ]
    },

    "pack-buyers": {
      slug: "pack-buyers",
      title: "Camden County — what are you buying?",
      lede: "Five questions on what you're paying for right now — " + REWARD,
      pillar: "select",
      map: MAP_PACK,
      questions: [
        {
          key: "area",
          label: "Which area is it in?",
          type: "radio",
          options: AREA_OPTIONS,
          required: true,
          error: "pick the area this falls in."
        },
        {
          key: "problem",
          label: "What's the problem you're trying to solve?",
          type: "text",
          maxlength: 300,
          required: false
        },
        {
          key: "relief",
          label: "What would handled look like?",
          type: "text",
          maxlength: 300,
          required: false
        },
        qWhere("where"),
        qLastPaid()
      ]
    },

    "ready-buyer": {
      slug: "ready-buyer",
      title: "Need it handled now?",
      lede: "Five questions on what you need handled and when — " + REWARD,
      pillar: "select",
      map: MAP_READY,
      questions: [
        {
          key: "area",
          label: "Which area is it in?",
          type: "radio",
          options: AREA_OPTIONS,
          required: true,
          error: "pick the area this falls in."
        },
        {
          key: "need",
          label: "What exactly do you need handled?",
          type: "text",
          maxlength: 300,
          required: false
        },
        {
          key: "when",
          label: "When do you need it?",
          type: "radio",
          options: WHEN,
          required: true,
          error: "tell us when you need it."
        },
        qSpend("budget", "What have you budgeted for it?"),
        {
          key: "who",
          label: "Who's doing it now — or is this brand new? Name them.",
          type: "text",
          maxlength: 200,
          required: false
        }
      ]
    }
  };

  [
    painSurvey("nutrition", "The Nutrition Survey — where does it hurt?",
      "Five questions on where food and eating actually break down for you — " + REWARD),
    painSurvey("fitness", "The Fitness Survey — where does it hurt?",
      "Five questions on where training actually breaks down for you — " + REWARD),
    painSurvey("mind", "The Mind Survey — where does it hurt?",
      "Five questions on where stress and focus actually break down for you — " + REWARD),
    painSurvey("career", "The Career Survey — where does it hurt?",
      "Five questions on where work actually breaks down for you — " + REWARD),
    painSurvey("money", "The Money Survey — where does it hurt?",
      "Five questions on where money actually breaks down for you — " + REWARD),

    buyerSurvey("nutrition", "Looking for nutrition help?",
      "Five questions on what you're actually shopping for — " + REWARD),
    buyerSurvey("fitness", "Looking for fitness help?",
      "Five questions on what you're actually shopping for — " + REWARD),
    buyerSurvey("mind", "Looking for a calmer mind?",
      "Five questions on what you're actually shopping for — " + REWARD),
    buyerSurvey("career", "Looking for career help?",
      "Five questions on what you're actually shopping for — " + REWARD),
    buyerSurvey("money", "Looking for money help?",
      "Five questions on what you're actually shopping for — " + REWARD),

    switchSurvey("nutrition", "Thinking of switching your nutrition plan?",
      "Five questions on what's not working with your current setup — " + REWARD),
    switchSurvey("fitness", "Thinking of switching your gym?",
      "Five questions on what's not working with your current setup — " + REWARD),
    switchSurvey("mind", "Thinking of switching your meditation help?",
      "Five questions on what's not working with your current setup — " + REWARD),
    switchSurvey("career", "Thinking of switching career help?",
      "Five questions on what's not working with your current setup — " + REWARD),
    switchSurvey("money", "Thinking of switching financial help?",
      "Five questions on what's not working with your current setup — " + REWARD)
  ].forEach(function (cfg) { CONFIGS[cfg.slug] = cfg; });

  /* ---------------- page wiring ---------------- */

  var form = document.getElementById("survey-form");
  if (!form) return;
  var errorsBox = document.getElementById("form-errors");
  var doneBox = document.getElementById("survey-done");
  var doneText = document.getElementById("survey-done-text");
  var submitBtn = document.getElementById("send-survey");
  var questionsBox = document.getElementById("survey-questions");
  var titleEl = document.getElementById("survey-title");
  var ledeEl = document.getElementById("survey-lede");
  var sending = false;

  function slugFromUrl() {
    var match = /[?&]s=([^&#]*)/.exec(window.location.search || "");
    var slug = match ? decodeURIComponent(match[1]) : "";
    return CONFIGS.hasOwnProperty(slug) ? slug : "general";
  }

  var config = CONFIGS[slugFromUrl()];

  function optionParts(opt) {
    if (opt && typeof opt === "object") return { value: opt.value, label: opt.label };
    return { value: String(opt), label: String(opt) };
  }

  function makeChoice(type, name, opt, required) {
    var parts = optionParts(opt);
    var label = document.createElement("label");
    label.className = "choice";
    var input = document.createElement("input");
    input.type = type;
    input.name = name;
    input.value = parts.value;
    if (required) input.required = true;
    label.appendChild(input);
    label.appendChild(document.createTextNode(" " + parts.label));
    return label;
  }

  function renderOptions(q) {
    var box = document.getElementById("options-" + q.key);
    if (!box) return;
    box.innerHTML = "";
    var type = q.type === "checks" ? "checkbox" : "radio";
    (q.options || []).forEach(function (opt, i) {
      box.appendChild(makeChoice(type, q.key, opt, q.required && i === 0));
    });
  }

  function buildQuestion(q, number) {
    var fieldset = document.createElement("fieldset");
    fieldset.className = "q";
    fieldset.id = "field-" + q.key;
    var legend = document.createElement("legend");
    legend.textContent = (q.numbered === false ? "" : number + ". ") + q.label;
    fieldset.appendChild(legend);

    if (q.type === "text") {
      var wrap = document.createElement("div");
      wrap.className = "field";
      var inputId = "q-" + q.key;
      if (q.fieldLabel) {
        var lab = document.createElement("label");
        lab.setAttribute("for", inputId);
        lab.textContent = q.fieldLabel;
        wrap.appendChild(lab);
      }
      var input = document.createElement("input");
      input.id = inputId;
      input.name = q.key;
      input.type = "text";
      if (q.maxlength) input.maxLength = q.maxlength;
      if (q.required) input.required = true;
      if (!q.fieldLabel) input.setAttribute("aria-label", q.label);
      wrap.appendChild(input);
      fieldset.appendChild(wrap);
    } else {
      var box = document.createElement("div");
      box.id = "options-" + q.key;
      fieldset.appendChild(box);
    }
    return fieldset;
  }

  function renderConfig() {
    if (titleEl) titleEl.textContent = config.title;
    if (ledeEl) ledeEl.textContent = config.lede;
    questionsBox.innerHTML = "";
    var number = 0;
    config.questions.forEach(function (q) {
      if (q.numbered !== false) number += 1;
      questionsBox.appendChild(buildQuestion(q, number));
      if (q.type !== "text") renderOptions(q);
    });
    if (config.pillar === "select") {
      // General survey only: the pain set swaps with the pillar picked.
      var painQ = null;
      config.questions.forEach(function (q) { if (q.swap === "pain") painQ = q; });
      if (painQ) {
        var selectKey = config.questions[0].key;
        var selectInputs = form.querySelectorAll('input[name="' + selectKey + '"]');
        Array.prototype.forEach.call(selectInputs, function (input) {
          input.addEventListener("change", function () {
            if (input.checked && PAIN_SETS[input.value]) {
              painQ.options = PAIN_SETS[input.value];
              renderOptions(painQ);
            }
          });
        });
      }
    }
  }

  renderConfig();

  /* ---------------- answers + submit ---------------- */

  function answerFor(q) {
    if (q.type === "text") {
      var el = form.querySelector('input[name="' + q.key + '"]');
      var text = el ? el.value.trim() : "";
      return { value: text, label: text, list: text ? [text] : [] };
    }
    if (q.type === "checks") {
      var labels = [];
      var els = form.querySelectorAll('input[name="' + q.key + '"]:checked');
      Array.prototype.forEach.call(els, function (el) {
        var opt = null;
        (q.options || []).forEach(function (o) {
          if (optionParts(o).value === el.value) opt = optionParts(o);
        });
        labels.push(opt ? opt.label : el.value);
      });
      return { value: labels.join("; "), label: labels.join("; "), list: labels };
    }
    var checked = form.querySelector('input[name="' + q.key + '"]:checked');
    if (!checked) return { value: "", label: "", list: [] };
    var found = null;
    (q.options || []).forEach(function (o) {
      if (optionParts(o).value === checked.value) found = optionParts(o);
    });
    var parts = found || { value: checked.value, label: checked.value };
    return { value: parts.value, label: parts.label, list: [parts.value] };
  }

  function fieldValue(id) {
    var el = document.getElementById(id);
    return el ? el.value.trim() : "";
  }

  function showErrors(lines) {
    errorsBox.innerHTML = "";
    lines.forEach(function (line) {
      var p = document.createElement("p");
      p.textContent = line;
      errorsBox.appendChild(p);
    });
    errorsBox.hidden = false;
    errorsBox.focus();
  }

  function showSendFailure() {
    showErrors(["Something went wrong sending your survey. Call us at +1 862-310-0775 and we'll take it by phone."]);
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (sending) return;

    var answersByKey = {};
    var answersList = [];
    config.questions.forEach(function (q) {
      var a = answerFor(q);
      answersByKey[q.key] = a;
      answersList.push({ q: q.label, a: a.label });
    });

    function column(name) {
      var key = config.map[name];
      if (!key || !answersByKey[key]) return "";
      return answersByKey[key].value;
    }

    var fulfillmentKey = config.map.fulfillment;
    var fulfillment = [];
    if (fulfillmentKey && answersByKey[fulfillmentKey]) {
      var f = answersByKey[fulfillmentKey];
      if (f.value) fulfillment = [f.value];
    }

    var pillar = config.pillar === "select"
      ? (answersByKey[config.questions[0].key] || { value: "" }).value
      : config.pillar;

    var payload = {
      name: fieldValue("survey-name"),
      email: fieldValue("survey-email"),
      phone: fieldValue("survey-phone"),
      zip: fieldValue("survey-zip"),
      pillar: pillar,
      pain: column("pain"),
      relief: column("relief"),
      fulfillment: fulfillment,
      last_paid: column("last_paid"),
      spend: column("spend"),
      consent: document.getElementById("survey-consent").checked,
      hp: fieldValue("survey-hp"),
      survey: config.slug,
      answers: answersList,
      ts: new Date().toISOString()
    };

    var problems = [];
    var number = 0;
    config.questions.forEach(function (q) {
      if (q.numbered !== false) number += 1;
      if (q.required && !answersByKey[q.key].value) {
        problems.push("Question " + number + ": " + (q.error || "this one needs an answer."));
      }
    });
    if (!payload.name) problems.push("Your first name is required — it puts your name on your Assessment.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) problems.push("Your email looks wrong — your Assessment and RPA go there.");
    if (!payload.zip) problems.push("Your ZIP is required — it places your answers in the right territory.");
    if (problems.length) {
      showErrors(problems);
      return;
    }

    if (!window.PortalAPI || typeof window.PortalAPI.call !== "function") {
      showSendFailure();
      return;
    }

    sending = true;
    submitBtn.disabled = true;
    errorsBox.hidden = true;

    window.PortalAPI.call("submitSurvey", payload).then(function (result) {
      if (result && result.ok) {
        doneText.textContent = payload.consent
          ? "Counted. Your free Assessment and your RPA are on the way to " + payload.email + " — start the Assessment now and your map builds from your own answers."
          : "Counted. You left the send box unchecked, so we recorded your answers only — no Assessment or RPA can be sent. Take the free Assessment now and it still builds your map.";
        form.hidden = true;
        doneBox.hidden = false;
        doneBox.focus();
      } else {
        sending = false;
        submitBtn.disabled = false;
        showSendFailure();
      }
    }).catch(function () {
      sending = false;
      submitBtn.disabled = false;
      showSendFailure();
    });
  });
})();
