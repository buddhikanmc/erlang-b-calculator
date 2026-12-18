"use strict";

const MAX_TRAFFIC = 200000;
const MAX_BATCH_VALUES = 4;

function erlangBBlockingProbability(traffic, channels) {
  // Stable Erlang B recurrence; avoids factorials and large intermediate values.
  let blocking = 1;
  for (let n = 1; n <= channels; n += 1) {
    blocking = (traffic * blocking) / (n + traffic * blocking);
  }
  return blocking;
}

function requiredChannels(traffic, targetGoS) {
  let channels = 0;
  let blocking = 1;

  while (blocking > targetGoS) {
    channels += 1;
    blocking = (traffic * blocking) / (channels + traffic * blocking);
    if (channels > 300000) {
      throw new Error("Calculation exceeded the supported channel limit.");
    }
  }

  const previousBlocking = channels > 0
    ? erlangBBlockingProbability(traffic, channels - 1)
    : 1;

  if (blocking > targetGoS || (channels > 0 && previousBlocking <= targetGoS)) {
    throw new Error("Minimum-channel verification failed.");
  }

  return { channels, blocking, previousBlocking };
}

function validateTraffic(value) {
  if (!Number.isFinite(value) || value < 1 || value > MAX_TRAFFIC) {
    throw new Error("Offered traffic must be between 1 and 200,000 Erlangs.");
  }
}

function validateGoS(value) {
  if (!Number.isFinite(value) || value <= 0 || value >= 100) {
    throw new Error("GoS must be greater than 0 and less than 100 percent.");
  }
}

function formatInput(value) {
  return String(value);
}

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const helper = document.createElement("textarea");
  helper.value = text;
  helper.setAttribute("readonly", "");
  helper.style.position = "fixed";
  helper.style.opacity = "0";
  document.body.appendChild(helper);
  helper.select();
  const ok = document.execCommand("copy");
  helper.remove();
  if (!ok) throw new Error("Clipboard access was blocked by the browser.");
}

const $ = (id) => document.getElementById(id);

function showError(id, message) {
  $(id).textContent = message || "";
}

function switchTab(tabName) {
  const single = tabName === "single";
  $("single-panel").hidden = !single;
  $("batch-panel").hidden = single;
  document.querySelectorAll(".tab").forEach((tab) => {
    const active = tab.dataset.tab === tabName;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", String(active));
  });
}

document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => switchTab(tab.dataset.tab));
});

let lastSingleChannels = null;
$("single-form").addEventListener("submit", (event) => {
  event.preventDefault();
  showError("single-error", "");
  $("single-copy-status").textContent = "";
  try {
    const traffic = Number($("traffic").value);
    const gosPercent = Number($("gos").value);
    validateTraffic(traffic);
    validateGoS(gosPercent);
    const result = requiredChannels(traffic, gosPercent / 100);
    lastSingleChannels = result.channels;

    $("single-channels").textContent = String(result.channels);
    $("single-summary").textContent = `Target GoS: ${gosPercent}%`;
    $("single-details").textContent =
      `Minimum verified: ${result.channels} channels meet the target; ${result.channels - 1} channels do not.`;
    $("single-details").hidden = false;
    $("single-verified").hidden = false;
    $("copy-single").disabled = false;
    const card = $("single-result");
    card.classList.remove("pop");
    void card.offsetWidth;
    card.classList.add("pop");
  } catch (error) {
    lastSingleChannels = null;
    $("single-channels").textContent = "—";
    $("single-summary").textContent = "Please check the entered values.";
    $("single-details").hidden = true;
    $("single-verified").hidden = true;
    $("copy-single").disabled = true;
    showError("single-error", error.message);
  }
});

$("copy-single").addEventListener("click", async () => {
  if (lastSingleChannels === null) return;
  try {
    await copyText(String(lastSingleChannels));
    $("single-copy-status").textContent = "Channel value copied.";
  } catch (error) {
    $("single-copy-status").textContent = error.message;
  }
});

$("single-reset").addEventListener("click", () => {
  $("traffic").value = "";
  $("gos").value = "";
  $("single-channels").textContent = "—";
  $("single-summary").textContent = "Enter offered traffic and target GoS, then calculate.";
  $("single-details").hidden = true;
  $("single-verified").hidden = true;
  $("copy-single").disabled = true;
  $("single-copy-status").textContent = "";
  showError("single-error", "");
  lastSingleChannels = null;
  document.querySelectorAll(".chip").forEach((c) => c.classList.remove("selected"));
});

document.querySelectorAll(".chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    $("gos").value = chip.dataset.gos;
    document.querySelectorAll(".chip").forEach((c) => c.classList.toggle("selected", c === chip));
    $("gos").focus();
  });
});
$("gos").addEventListener("input", () => {
  document.querySelectorAll(".chip").forEach((c) => c.classList.toggle("selected", c.dataset.gos === $("gos").value.trim()));
});

let batchResults = [];

function parseBatchValues(raw) {
  // Excel copies cells separated by tabs and/or line breaks. Commas and semicolons
  // are also accepted as convenient separators; blank cells are ignored.
  const tokens = raw.trim().split(/[\t\r\n,;]+/).map((item) => item.trim()).filter(Boolean);
  if (tokens.length === 0) throw new Error("Paste at least one traffic value.");
  if (tokens.length > MAX_BATCH_VALUES) {
    throw new Error("Please enter no more than four traffic values at a time.");
  }
  const values = tokens.map((token) => {
    const value = Number(token);
    validateTraffic(value);
    return value;
  });
  return values;
}

$("calculate-batch").addEventListener("click", () => {
  showError("batch-error", "");
  $("batch-copy-status").textContent = "";
  try {
    const trafficValues = parseBatchValues($("batch-traffic").value);
    const gosPercent = Number($("batch-gos").value);
    validateGoS(gosPercent);
    batchResults = trafficValues.map((traffic) => {
      const result = requiredChannels(traffic, gosPercent / 100);
      return {
        traffic,
        gosPercent,
        channels: result.channels
      };
    });
    renderBatchResults();
  } catch (error) {
    batchResults = [];
    $("batch-results-wrap").hidden = true;
    showError("batch-error", error.message);
  }
});

function renderBatchResults() {
  const tbody = $("batch-table-body");
  tbody.replaceChildren();
  const metrics = [
    { label: "Traffic (Erlangs)", value: (item) => formatInput(item.traffic) },
    { label: "Target GoS (%)", value: (item) => String(item.gosPercent) },
    { label: "Required channels", value: (item) => String(item.channels), className: "channels-cell" }
  ];
  metrics.forEach((metric) => {
    const row = document.createElement("tr");
    const label = document.createElement("th");
    label.scope = "row";
    label.textContent = metric.label;
    row.appendChild(label);
    for (let index = 0; index < MAX_BATCH_VALUES; index += 1) {
      const cell = document.createElement("td");
      const item = batchResults[index];
      cell.textContent = item ? metric.value(item) : "—";
      if (metric.className) cell.className = metric.className;
      row.appendChild(cell);
    }
    tbody.appendChild(row);
  });
  $("batch-count").textContent = `${batchResults.length} value(s) calculated successfully.`;
  $("batch-results-wrap").hidden = false;
}

$("copy-batch-channels").addEventListener("click", async () => {
  if (!batchResults.length) return;
  try {
    await copyText(batchResults.map((item) => item.channels).join("\t"));
    $("batch-copy-status").textContent = "Channel values copied. Paste into Excel.";
  } catch (error) {
    $("batch-copy-status").textContent = error.message;
  }
});

$("copy-batch-full").addEventListener("click", async () => {
  if (!batchResults.length) return;
  const rows = [
    ["Metric", "Value 1", "Value 2", "Value 3", "Value 4"],
    ["Traffic (Erlangs)", ...Array.from({ length: MAX_BATCH_VALUES }, (_, i) => batchResults[i] ? formatInput(batchResults[i].traffic) : "")],
    ["Target GoS (%)", ...Array.from({ length: MAX_BATCH_VALUES }, (_, i) => batchResults[i] ? String(batchResults[i].gosPercent) : "")],
    ["Required channels", ...Array.from({ length: MAX_BATCH_VALUES }, (_, i) => batchResults[i] ? String(batchResults[i].channels) : "")]
  ];
  try {
    await copyText(rows.map((row) => row.join("\t")).join("\n"));
    $("batch-copy-status").textContent = "Full horizontal results copied as TSV.";
  } catch (error) {
    $("batch-copy-status").textContent = error.message;
  }
});

$("batch-clear").addEventListener("click", () => {
  $("batch-traffic").value = "";
  $("batch-gos").value = "1";
  $("batch-results-wrap").hidden = true;
  $("batch-copy-status").textContent = "";
  showError("batch-error", "");
  batchResults = [];
});

$("traffic").addEventListener("keydown", (event) => {
  if (event.key === "Enter") $("single-form").requestSubmit();
});
