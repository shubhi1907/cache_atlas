const get = id => document.getElementById(id);
const usd = n => new Intl.NumberFormat("en-US", {style:"currency", currency:"USD", maximumFractionDigits:0}).format(n);
const annual = 365 / 28;
let selected = "Jersey City";

function evaluate(city, rate, cost, flexible) {
  const traffic = (city.upstream - city.expanded) * annual * rate;
  const capacity = flexible ? (city.peak - city.newPeak) * 3000 : 0;
  const baseline = city.upstream * annual * rate + city.peak * 3000;
  return {...city, traffic, capacity, baseline, net:traffic + capacity - cost};
}

function row(label, value) {
  return '<div class="row"><span>' + label + '</span><b>' + value + '</b></div>';
}

function render() {
  const rate = Number(get("price").value);
  const cost = Number(get("cost").value);
  const flexible = get("contract").value === "flex";
  const ranked = cities.map(city => evaluate(city, rate, cost, flexible)).sort((a,b) => b.net - a.net);
  const best = ranked[0];
  const build = best.net > 0;
  get("priceOut").textContent = "$" + rate.toFixed(4) + "/GB";
  get("costOut").textContent = usd(cost);
  get("winner").textContent = build ? "Expand in " + best.city : "Keep current capacity";
  get("why").textContent = build ?
    "Avoid " + usd(best.traffic + best.capacity) + " in annual delivery costs for a " + usd(cost) + " annual cache investment." :
    "At these prices, no expansion pays back more than its annual cost. Keeping the current network has zero incremental cost.";
  get("net").textContent = usd(Math.max(0, best.net));
  const scale = Math.max(1, ...ranked.map(c => Math.abs(c.net)));
  const focused = document.activeElement?.dataset?.city;
  get("bars").innerHTML = ranked.map(c =>
    '<button class="bar" data-city="' + c.city + '" aria-pressed="' + (c.city === selected) + '"><span>' + c.city +
    '</span><span class="track"><i class="fill ' + (c.net < 0 ? 'loss' : '') + '" style="width:' + (100*Math.abs(c.net)/scale) +
    '%"></i></span><b>' + usd(c.net) + '</b></button>').join("");
  if (focused) get("bars").querySelector('[data-city="' + focused + '"]').focus();
  const c = ranked.find(city => city.city === selected);
  get("city").textContent = c.city;
  get("explain").textContent = Math.round(100*(1-c.upstream/c.delivered)) + "% of video bytes already come from the local cache. Expanding it would reduce upstream traffic by " +
    Math.round(100*(1-c.expanded/c.upstream)) + "% after daily refreshes.";
  get("math").innerHTML = row("Upstream delivery savings", usd(c.traffic)) + row("Capacity bill savings", usd(c.capacity)) +
    row("Annual cache expense", usd(-cost)) + row("Annual net benefit", usd(c.net)) + row("Break-even annual cache cost", usd(c.traffic+c.capacity));
  const unit = amount => "$" + (amount*1000/(c.hours*annual)).toFixed(2);
  get("traffic").innerHTML = row("28-day viewing hours", c.hours.toLocaleString("en-US")) +
    row("Peak Gbps · current → expanded", c.peak.toFixed(2)+" → "+c.newPeak.toFixed(2)) +
    row("Cost per 1,000 viewing hours · current → expanded", unit(c.baseline)+" → "+unit(c.baseline-c.net));
  const totalHours = ranked.reduce((s,c)=>s+c.hours*annual,0);
  const totalCost = ranked.reduce((s,c)=>s+c.baseline,0);
  get("fleet").textContent = "Across all cities, modeled cost per 1,000 viewing hours changes from $" +
    (totalCost*1000/totalHours).toFixed(2) + " to $" + ((totalCost-Math.max(0,best.net))*1000/totalHours).toFixed(2) +
    " under the recommended decision, weighted by viewing hours.";
}
get("bars").addEventListener("click", event => {
  const button = event.target.closest("button");
  if (button) { selected = button.dataset.city; render(); }
});
for (const id of ["price","cost","contract"]) get(id).addEventListener("input",render);
get("reset").addEventListener("click", () => {
  get("price").value = .005; get("cost").value = 50000; get("contract").value = "flex"; selected = "Jersey City"; render();
});
render();
