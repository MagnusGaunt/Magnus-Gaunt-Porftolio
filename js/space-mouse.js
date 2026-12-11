const deviceFilters = [
  { vendorId: 0x256f, usagePage: 0x01, usage: 0x08 }, // 3Dconnexion
  { vendorId: 0x046d, usagePage: 0x01, usage: 0x08 }, // Older Logitech devices
];
const reportTimeout = 160;

function readAxes(data, offset) {
  return [offset, offset + 2, offset + 4].map(index => {
    const value = data.getInt16(index, true);
    return Math.abs(value) < 12 ? 0 : Math.max(-1, Math.min(1, value / 350));
  });
}

export function bindSpaceMouse(button, status, viewport, viewer) {
  const hid = navigator.hid;
  if (!hid) return;

  let device;
  let frame = 0;
  let previousTime;
  let visible = false;
  let translation;
  let rotation;
  const neutral = [0, 0, 0];

  function stopMotion() {
    cancelAnimationFrame(frame);
    frame = 0;
    if (previousTime !== undefined) viewer.stopSpaceMouse();
    previousTime = undefined;
    translation = rotation = undefined;
  }

  function draw(time) {
    frame = 0;
    const movement = translation && time - translation.time < reportTimeout ? translation.axes : neutral;
    const turning = rotation && time - rotation.time < reportTimeout ? rotation.axes : neutral;
    if (!movement.some(Boolean) && !turning.some(Boolean)) {
      if (previousTime !== undefined) viewer.stopSpaceMouse();
      previousTime = undefined;
      return;
    }
    const elapsed = previousTime === undefined ? 1 / 60 : Math.min((time - previousTime) / 1000, .05);
    previousTime = time;
    viewer.moveWithSpaceMouse(movement, turning, elapsed);
    frame = requestAnimationFrame(draw);
  }

  function onReport({ reportId, data }) {
    if (!visible || document.hidden || data.byteLength < 6) return;
    const time = performance.now();
    if (reportId === 1) {
      translation = { axes: readAxes(data, 0), time };
      // Some models send all six axes in report 1.
      if (data.byteLength >= 12) rotation = { axes: readAxes(data, 6), time };
    } else if (reportId === 2) {
      rotation = { axes: readAxes(data, 0), time };
    } else return;
    if (!frame) frame = requestAnimationFrame(draw);
  }

  function setStatus(message) {
    status.hidden = false;
    status.textContent = message;
  }

  function detach() {
    device.removeEventListener('inputreport', onReport);
    device = undefined;
    button.textContent = 'Connect SpaceMouse';
    stopMotion();
  }

  button.addEventListener('click', async () => {
    button.disabled = true;
    try {
      if (device) {
        const connected = device;
        detach();
        await connected.close();
        setStatus('SpaceMouse disconnected.');
      } else {
        const [selected] = await hid.requestDevice({ filters: deviceFilters });
        if (!selected) return;
        if (!selected.opened) await selected.open();
        device = selected;
        device.addEventListener('inputreport', onReport);
        button.textContent = 'Disconnect SpaceMouse';
        setStatus('SpaceMouse connected.');
      }
    } catch {
      setStatus('SpaceMouse connection failed. Check that it is plugged in and try again.');
    } finally {
      button.disabled = false;
    }
  });
  hid.addEventListener('disconnect', event => {
    if (event.device !== device) return;
    detach();
    setStatus('SpaceMouse unplugged.');
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) stopMotion();
  }).observe(viewport);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopMotion();
  });
  button.hidden = false;
}
