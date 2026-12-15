for (const figure of document.querySelectorAll("[data-diagram]")) {
  const viewport = figure.querySelector(".diagram-viewport");
  const image = figure.querySelector("img");
  const controls = figure.querySelector(".diagram-controls");
  const status = figure.querySelector(".diagram-status");
  const width = Number(image.dataset.width);
  const zoomIn = controls.querySelector('[data-zoom="in"]');
  const zoomOut = controls.querySelector('[data-zoom="out"]');
  const output = controls.querySelector("output");
  let scale = 1;
  let fitted = false;
  let drag = null;

  function update(next, preserveCenter = true) {
    const x = (viewport.scrollLeft + viewport.clientWidth / 2) / scale;
    const y = (viewport.scrollTop + viewport.clientHeight / 2) / scale;
    const minimum = Math.min(0.1, Math.max(1, viewport.clientWidth) / width);
    scale = Math.max(minimum, Math.min(4, next));
    image.style.width = `${width * scale}px`;
    output.value = `${Math.round(scale * 100)}%`;
    zoomIn.disabled = scale >= 4;
    zoomOut.disabled = scale <= minimum;
    viewport.scrollLeft = preserveCenter ? x * scale - viewport.clientWidth / 2 : 0;
    viewport.scrollTop = preserveCenter ? y * scale - viewport.clientHeight / 2 : 0;
  }

  function action(name) {
    fitted = name === "fit";
    update(fitted ? viewport.clientWidth / width : name === "reset" ? 1 : scale * (name === "in" ? 1.25 : 0.8), !fitted);
  }

  function failed() {
    controls.hidden = true;
    status.textContent = figure.dataset.error;
  }

  image.addEventListener("error", failed);
  if (!(Number.isFinite(width) && width > 0)) {
    failed();
    console.error("Architecture diagram has invalid dimensions.");
    continue;
  }
  for (const button of controls.querySelectorAll("button")) {
    button.addEventListener("click", () => action(button.dataset.zoom));
  }
  viewport.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "mouse" || event.button !== 0 || drag) return;
    if (event.clientX >= viewport.getBoundingClientRect().left + viewport.clientWidth
      || event.clientY >= viewport.getBoundingClientRect().top + viewport.clientHeight) return;
    event.preventDefault();
    viewport.focus({ preventScroll: true });
    viewport.setPointerCapture(event.pointerId);
    drag = {
      id: event.pointerId, x: event.clientX, y: event.clientY,
      left: viewport.scrollLeft, top: viewport.scrollTop,
    };
    viewport.classList.add("is-dragging");
  });
  viewport.addEventListener("pointermove", (event) => {
    if (event.pointerId !== drag?.id) return;
    viewport.scrollLeft = drag.left - (event.clientX - drag.x);
    viewport.scrollTop = drag.top - (event.clientY - drag.y);
  });
  function stopDrag(event) {
    if (event.pointerId !== drag?.id) return;
    drag = null;
    viewport.classList.remove("is-dragging");
    if (viewport.hasPointerCapture(event.pointerId)) viewport.releasePointerCapture(event.pointerId);
  }
  viewport.addEventListener("pointerup", stopDrag);
  viewport.addEventListener("pointercancel", stopDrag);
  viewport.addEventListener("lostpointercapture", stopDrag);
  image.addEventListener("dragstart", (event) => event.preventDefault());
  viewport.addEventListener("keydown", (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.target !== viewport) return;
    const name = { "+": "in", "=": "in", "-": "out", "0": "fit" }[event.key];
    if (name) {
      event.preventDefault();
      action(name);
    }
  });
  window.addEventListener("resize", () => {
    if (fitted) action("fit");
  });
  update(1, false);
  if (image.complete && !image.naturalWidth) failed();
  else controls.hidden = false;
}
