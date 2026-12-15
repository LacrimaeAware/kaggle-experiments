// The static markup shows balanced accuracy and the largest pair of bends.
// Only reveal a control once its data are ready.
function metricView(figure) {
  const rows = [...figure.querySelectorAll(".effect")];
  const size = rows.reduce((n, row) => n + Number(row.dataset.n), 0);
  const choice = figure.querySelector("select");

  function render() {
    const balanced = choice.value === "balanced";
    let net = 0;
    for (const row of rows) {
      const { n, corrected, errors } = row.dataset;
      const denominator = balanced ? Number(n) * rows.length : size;
      const change = 100 * (corrected - errors) / denominator;
      net += change;
      row.querySelector("i").style.setProperty("--change", change);
      row.querySelector("b").textContent = signed(change);
    }
    const caption = figure.querySelector("figcaption");
    caption.querySelector("strong").textContent = signed(net) + " points";
    caption.lastChild.textContent = balanced
      ? " Each class has equal weight."
      : " Each object has equal weight.";
  }

  function signed(number) {
    return (number < 0 ? "−" : "+") + Math.abs(number).toFixed(2);
  }
  choice.addEventListener("change", render);
  render();
  figure.querySelector(".study-controls").hidden = false;
}

function angleView(figure) {
  const slider = figure.querySelector("input");
  // Full-mask PCA angles from benchmark_lab/check_curvature.py, rounded once.
  const fullFit = ["18.44", "18.44", "18.47", "18.50"];

  function render() {
    const bend = Number(slider.value);
    const tangent = h => Math.atan((240 - 4 * h) / 720) * 180 / Math.PI;
    const steep = tangent(-bend);
    const shallow = tangent(bend);
    // 720 x 240 pixels in the mask correspond to 414 x 138 in the SVG.
    // A quadratic Bezier midpoint is halfway from chord to control point.
    const offset = 2 * bend * 414 / 720;
    figure.querySelector("#steep-curve").setAttribute("d", "M33 25Q240 " + (94 - offset) + " 447 163");
    figure.querySelector("#shallow-curve").setAttribute("d", "M33 25Q240 " + (94 + offset) + " 447 163");
    figure.querySelector("#steep-label").textContent = steep.toFixed(2) + "° at end";
    figure.querySelector("#shallow-label").textContent = shallow.toFixed(2) + "° at end";
    figure.querySelector("output").textContent = bend + " px";
    slider.setAttribute("aria-valuetext", bend + " pixels");
    figure.querySelector("desc").textContent = "The strands meet the lower boundary at "
      + steep.toFixed(2) + " and " + shallow.toFixed(2) + " degrees.";
    const caption = figure.querySelector("figcaption");
    caption.querySelector("strong").textContent = (steep - shallow).toFixed(2) + "° apart";
    caption.lastChild.textContent = " Both full-line fits give "
      + fullFit[bend / 15] + "°. The dashed line joins the endpoints.";
  }

  slider.addEventListener("input", render);
  render();
  figure.querySelector(".study-controls").hidden = false;
}

const metric = document.querySelector("#metric-demo");
const angle = document.querySelector("#bend-demo");
if (metric) metricView(metric);
if (angle) angleView(angle);
