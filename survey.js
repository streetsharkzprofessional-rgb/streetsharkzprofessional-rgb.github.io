/* Street Sharkz Professional — Buyer Survey page logic.
   No external libraries. The engine is reached only through PortalAPI.call
   (api.js). Q2 (pain) and Q4 (fulfillment) option sets swap per the pillar
   picked in Q1; the Fitness set ships in the HTML as the default. */
(function () {
  "use strict";

  var SETS = {
    nutrition: {
      pain: [
        "I don't know what to eat",
        "Eating right costs too much",
        "No time to cook",
        "I start, then fall off",
        "A health scare — I need to change"
      ],
      fulfillment: [
        "Grocery store, figuring it out myself",
        "Meal-prep service",
        "Nutritionist or dietitian",
        "Apps and social media",
        "Nowhere yet — that's the problem"
      ]
    },
    fitness: {
      pain: [
        "No time",
        "Don't know where to start",
        "Start strong, fall off",
        "Too expensive",
        "No one holding me accountable"
      ],
      fulfillment: [
        "Big-box gym",
        "Local gym or studio",
        "Personal trainer",
        "Apps and videos at home",
        "Nowhere yet — that's the problem"
      ]
    },
    mind: {
      pain: [
        "Stress runs my day",
        "Can't focus",
        "Sleep is broken",
        "My mind won't quiet down",
        "Going it alone"
      ],
      fulfillment: [
        "Meditation apps",
        "Guided meditation or classes",
        "Therapy or coaching",
        "Books and videos",
        "Nowhere yet — that's the problem"
      ]
    },
    career: {
      pain: [
        "Stuck in the wrong job",
        "Can't get hired",
        "No clear next step",
        "My skills need upgrading",
        "Starting over"
      ],
      fulfillment: [
        "Job boards, on my own",
        "Staffing agency",
        "Career coach",
        "Training or certification program",
        "Nowhere yet — that's the problem"
      ]
    },
    money: {
      pain: [
        "Living check to check",
        "Debt I can't see past",
        "No system for my money",
        "Don't know who to trust",
        "Business money is a mess"
      ],
      fulfillment: [
        "Bank or credit union",
        "Financial advisor or coach",
        "Apps and spreadsheets",
        "Family and friends",
        "Nowhere yet — that's the problem"
      ]
    }
  };

  var form = document.getElementById("survey-form");
  if (!form) return;
  var errorsBox = document.getElementById("form-errors");
  var doneBox = document.getElementById("survey-done");
  var doneText = document.getElementById("survey-done-text");
  var submitBtn = document.getElementById("send-survey");
  var painBox = document.getElementById("pain-options");
  var fulfillmentBox = document.getElementById("fulfillment-options");
  var sending = false;

  function makeChoice(type, name, value, required) {
    var label = document.createElement("label");
    label.className = "choice";
    var input = document.createElement("input");
    input.type = type;
    input.name = name;
    input.value = value;
    if (required) input.required = true;
    label.appendChild(input);
    label.appendChild(document.createTextNode(" " + value));
    return label;
  }

  function renderSets(pillar) {
    var set = SETS[pillar];
    if (!set) return;
    painBox.innerHTML = "";
    set.pain.forEach(function (value, i) {
      painBox.appendChild(makeChoice("radio", "pain", value, i === 0));
    });
    fulfillmentBox.innerHTML = "";
    set.fulfillment.forEach(function (value) {
      fulfillmentBox.appendChild(makeChoice("checkbox", "fulfillment", value, false));
    });
  }

  var pillarInputs = form.querySelectorAll('input[name="pillar"]');
  Array.prototype.forEach.call(pillarInputs, function (input) {
    input.addEventListener("change", function () {
      if (input.checked) renderSets(input.value);
    });
  });

  function checkedValue(name) {
    var el = form.querySelector('input[name="' + name + '"]:checked');
    return el ? el.value : "";
  }

  function checkedValues(name) {
    var out = [];
    var els = form.querySelectorAll('input[name="' + name + '"]:checked');
    Array.prototype.forEach.call(els, function (el) { out.push(el.value); });
    return out;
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

    var payload = {
      name: fieldValue("survey-name"),
      email: fieldValue("survey-email"),
      phone: fieldValue("survey-phone"),
      zip: fieldValue("survey-zip"),
      pillar: checkedValue("pillar"),
      pain: checkedValue("pain"),
      relief: fieldValue("survey-relief"),
      fulfillment: checkedValues("fulfillment"),
      last_paid: checkedValue("last_paid"),
      spend: checkedValue("spend"),
      consent: document.getElementById("survey-consent").checked,
      hp: fieldValue("survey-hp"),
      ts: new Date().toISOString()
    };

    var problems = [];
    if (!payload.pillar) problems.push("Question 1: pick the area that needs the most work.");
    if (!payload.pain) problems.push("Question 2: pick the hardest part right now.");
    if (!payload.last_paid) problems.push("Question 5: tell us when you last paid for help with this.");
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
