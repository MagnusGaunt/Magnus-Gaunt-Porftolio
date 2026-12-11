import {
  Box3, Color, DirectionalLight, Euler, Group, HemisphereLight, MOUSE, PerspectiveCamera,
  Quaternion, Raycaster, Scene, Sphere, Spherical, Vector2, Vector3, WebGLRenderer,
} from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { makeDemoAssembly } from './demo-geometry.js';
import { createStepLoader } from './step-loader.js';

async function loadGlb(url) {
  const [{ GLTFLoader }, { MeshoptDecoder }] = await Promise.all([
    import('three/addons/loaders/GLTFLoader.js'),
    import('three/addons/libs/meshopt_decoder.module.js'),
  ]);
  const { scene } = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(url);
  return scene;
}

const homeDirection = new Vector3(1.05, .82, 1.25).normalize();

function disposeGroup(group) {
  group.traverse(object => {
    object.geometry?.dispose();
    object.material?.dispose();
  });
}

async function loadParts(moving, fixed) {
  const parts = await Promise.allSettled([moving, fixed]);
  const failed = parts.find(part => part.status === 'rejected');
  if (failed) {
    for (const part of parts) {
      if (part.status === 'fulfilled' && part.value) disposeGroup(part.value);
    }
    throw failed.reason;
  }
  return { group: parts[0].value, fixedGroup: parts[1].value };
}

export function createAssemblyViewer(canvas, viewport, callbacks) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const scene = new Scene();
  const camera = new PerspectiveCamera(36, 1, .1, 50000);
  const controls = new OrbitControls(camera, canvas);
  controls.enablePan = true;
  controls.mouseButtons.MIDDLE = MOUSE.PAN;
  controls.maxPolarAngle = Math.PI * .92;
  controls.target.set(0, 0, 0);
  camera.position.copy(homeDirection).multiplyScalar(1500);
  scene.add(new HemisphereLight(0xf7f4ff, 0x5f5367, 2.2));
  const key = new DirectionalLight(0xffffff, 2.1);
  key.position.set(600, 950, 850);
  scene.add(key);
  const fill = new DirectionalLight(0xd7deff, 1.25);
  fill.position.set(-720, 550, -640);
  scene.add(fill);
  const accent = new Color(getComputedStyle(canvas).getPropertyValue('--accent').trim());
  const models = new Group();
  scene.add(models);

  const entries = new Map();
  const pointer = new Vector2();
  const raycaster = new Raycaster();
  let loader;
  let epoch = 0;
  let currentFocus = null;
  let isolation = false;
  let framing = new Box3();
  let homeAzimuth = 0;
  let dragStart = null;
  let isDragging = false;
  const activePointers = new Set();
  let frame = 0;
  const interactionArea = viewport.parentElement ?? viewport;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const cameraOffset = new Vector3();
  const orbit = new Spherical();
  const homeTilt = new Spherical().setFromVector3(homeDirection).phi;
  let pointerInside = interactionArea.matches(':hover');
  let rotating = false;
  let previousCameraFrame = null;
  let rotationSpeed = 0;
  let idleTimer;
  let transition;
  let fixedCloseUp = false;
  const deviceTurn = new Euler();
  const deviceOrientation = new Quaternion();
  const viewDirection = new Vector3();
  let spaceMouseView = false;
  let cameraRoll = 0;

  function easeCameraToFit({ keepTilt = false } = {}) {
    if (framing.isEmpty()) return;
    if (!rotating) previousCameraFrame = null;
    orbit.setFromVector3(cameraOffset.copy(camera.position).sub(controls.target));
    const { radius, center } = visibleFraming();
    const distance = defaultDistance(radius);
    controls.minDistance = Math.min(controls.minDistance, radius * .18);
    controls.maxDistance = Math.max(controls.maxDistance, distance * 2);
    camera.near = Math.min(camera.near, Math.max(.01, radius * .002));
    camera.far = Math.max(camera.far, distance + radius * 30);
    camera.updateProjectionMatrix();
    transition = {
      elapsed: 0,
      fromCenter: controls.target.clone(),
      fromDistance: orbit.radius,
      fromTilt: orbit.phi,
      center,
      distance,
      tilt: keepTilt ? orbit.phi : homeTilt,
      keepTilt,
    };
    scheduleDraw();
  }

  function updateIdleRotation(delay = 2000) {
    clearTimeout(idleTimer);
    rotating = false;
    rotationSpeed = 0;
    previousCameraFrame = null;
    if (!transition?.keepTilt || activePointers.size || reducedMotion.matches) transition = null;
    if (fixedCloseUp || pointerInside || activePointers.size || spaceMouseView || reducedMotion.matches) return;
    const start = () => {
      rotating = true;
      if (delay) easeCameraToFit();
      scheduleDraw();
    };
    if (delay) idleTimer = setTimeout(start, delay);
    else start();
  }

  function updateCamera(time) {
    const elapsed = previousCameraFrame === null ? 0 : Math.min(time - previousCameraFrame, 50);
    previousCameraFrame = time;
    orbit.setFromVector3(cameraOffset.copy(camera.position).sub(controls.target));

    if (transition) {
      transition.elapsed += elapsed;
      const progress = Math.min(transition.elapsed / 1000, 1);
      const eased = progress * progress * (3 - 2 * progress);
      const { center, distance, tilt, fromCenter, fromDistance, fromTilt } = transition;
      orbit.radius = fromDistance + (distance - fromDistance) * eased;
      orbit.phi = fromTilt + (tilt - fromTilt) * eased;
      controls.target.copy(fromCenter).lerp(center, eased);
      if (progress === 1) transition = null;
    }

    if (rotating) {
      // CAD Z-up is rendered as Y-up in Three.js.
      const nextSpeed = Math.min(1, rotationSpeed + elapsed / 1000);
      orbit.theta += elapsed * (rotationSpeed + nextSpeed) / 2 * Math.PI / 30000;
      rotationSpeed = nextSpeed;
    }
    camera.position.copy(controls.target).add(cameraOffset.setFromSpherical(orbit));
    controls.update();
    if (rotating || transition) scheduleDraw();
    else previousCameraFrame = null;
  }

  interactionArea.addEventListener('pointerenter', event => {
    if (event.pointerType === 'touch') return;
    pointerInside = true;
    updateIdleRotation();
  });
  interactionArea.addEventListener('pointerleave', event => {
    if (event.pointerType === 'touch') return;
    pointerInside = false;
    updateIdleRotation();
  });
  reducedMotion.addEventListener('change', () => updateIdleRotation());

  function draw(time) {
    frame = 0;
    if ((rotating || transition) && !framing.isEmpty()) updateCamera(time);
    if (cameraRoll) {
      camera.lookAt(controls.target);
      camera.rotateZ(cameraRoll);
    }
    renderer.render(scene, camera);
    const markers = new Map();
    for (const [id, entry] of entries) {
      if (!entry.slot.hotspot || !entry.group?.visible || !entry.anchor) continue;
      const point = entry.anchor.clone().project(camera);
      const onScreen = point.z >= -1 && point.z <= 1 && Math.abs(point.x) < .97 && Math.abs(point.y) < .94;
      if (onScreen) {
        markers.set(id, { x: (point.x + 1) * viewport.clientWidth / 2, y: (1 - point.y) * viewport.clientHeight / 2 });
      }
    }
    callbacks.markers(markers);
  }

  function scheduleDraw() {
    if (!frame) frame = requestAnimationFrame(draw);
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = viewport;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    scheduleDraw();
  }
  resize();
  new ResizeObserver(resize).observe(viewport);
  controls.addEventListener('change', scheduleDraw);

  function setAppearance(group, materials, faded) {
    group.visible = !(faded && isolation);
    for (const [material, original] of materials) {
      material.opacity = faded ? original.opacity * .12 : original.opacity;
      material.depthWrite = faded ? false : original.depthWrite;
      const transparent = original.transparent || faded;
      if (transparent !== material.transparent) {
        material.transparent = transparent;
        material.needsUpdate = true;
      }
    }
  }

  function applyVisibility() {
    const hasFocus = Boolean(entries.get(currentFocus)?.group);
    for (const [id, entry] of entries) {
      if (!entry.group) continue;
      setAppearance(entry.group, entry.materials, hasFocus && currentFocus !== id);
      for (const [context, materials] of entry.contexts) {
        setAppearance(context, materials, hasFocus);
      }
      if (entry.attachments) {
        setAppearance(entry.attachments, entry.attachmentMaterials, hasFocus && currentFocus !== 'chassis');
      }
    }
    scheduleDraw();
  }

  function attach(entry, group, fixedGroup = null) {
    const priorMaterials = new Map(entry.materials);
    if (entry.group) {
      if (fixedGroup && fixedGroup === entry.fixedGroup) entry.group.remove(fixedGroup);
      models.remove(entry.group);
      disposeGroup(entry.group);
    }
    if (entry.attachments) {
      models.remove(entry.attachments);
      disposeGroup(entry.attachments);
    }
    entry.attachments = null;
    entry.fixedGroup = fixedGroup;
    if (fixedGroup) {
      const assembly = new Group();
      assembly.add(fixedGroup);
      if (group) assembly.add(group);
      group = assembly;
    }
    entry.group = group;
    entry.materials = [];
    entry.meshes = [];
    entry.contexts = new Map();
    if (!group) {
      entry.anchor = null;
      return;
    }
    models.add(group);
    const contextMeshes = new Set();
    function captureContextMaterials(context) {
      const copies = new Map();
      const materials = [];
      context.traverse(object => {
        const original = object.material;
        if (!original) return;
        contextMeshes.add(object);
        // GLB optimization can share a material across independently faded groups.
        if (!copies.has(original)) {
          const material = original.clone();
          const { opacity, transparent, depthWrite } = material;
          copies.set(original, material);
          materials.push([material, { opacity, transparent, depthWrite }]);
        }
        object.material = copies.get(original);
      });
      return materials;
    }

    const attachments = group.getObjectByName('ChassisAttachments');
    if (attachments) {
      models.attach(attachments);
      entry.attachments = attachments;
      entry.attachmentMaterials = captureContextMaterials(attachments);
    }
    for (const name of ['ScoringContext', 'FieldReference']) {
      const context = group.getObjectByName(name);
      if (context) entry.contexts.set(context, captureContextMaterials(context));
    }
    group.traverse(object => {
      if (contextMeshes.has(object)) return;
      if (object.isMesh) entry.meshes.push(object);
      if (!object.material) return;
      const { opacity, transparent, depthWrite } = object.material;
      entry.materials.push([object.material, priorMaterials.get(object.material) ?? { opacity, transparent, depthWrite }]);
    });
    group.updateMatrixWorld(true);
    const anchorNode = entry.slot.anchorNode && group.getObjectByName(entry.slot.anchorNode);
    if (anchorNode) {
      entry.anchor = anchorNode.getWorldPosition(new Vector3());
    } else if (entry.slot.anchor) {
      entry.anchor = group.localToWorld(new Vector3(...entry.slot.anchor));
    } else {
      const bounds = new Box3().setFromObject(fixedGroup ?? group);
      entry.anchor = bounds.getCenter(new Vector3());
      entry.anchor.y += (bounds.max.y - bounds.min.y) * .12;
    }
  }

  function defaultDistance(radius) {
    const verticalHalfFov = camera.fov * Math.PI / 360;
    const horizontalHalfFov = Math.atan(Math.tan(verticalHalfFov) * camera.aspect);
    return radius / Math.sin(Math.min(verticalHalfFov, horizontalHalfFov)) * 1.1;
  }

  function resetCamera(direction = homeDirection.clone().applyAxisAngle(camera.up, homeAzimuth * Math.PI / 180), framingOverride) {
    if (framing.isEmpty()) return;
    fixedCloseUp = Boolean(framingOverride);
    transition = null;
    resize();
    const fullSphere = framing.getBoundingSphere(new Sphere());
    const sphere = framingOverride ?? (isolation ? visibleFraming() : fullSphere);
    const distance = defaultDistance(sphere.radius);
    controls.target.copy(sphere.center);
    camera.position.copy(sphere.center).addScaledVector(direction, distance);
    camera.near = Math.max(.01, sphere.radius * .002);
    camera.far = distance + fullSphere.radius * 30;
    controls.minDistance = sphere.radius * .18;
    controls.maxDistance = Math.max(defaultDistance(fullSphere.radius) * 2, fullSphere.radius * 9);
    camera.updateProjectionMatrix();
    controls.update();
    scheduleDraw();
  }

  function updateFraming() {
    framing.makeEmpty();
    for (const entry of entries.values()) {
      if (entry.group) framing.expandByObject(entry.group);
      if (entry.attachments) framing.expandByObject(entry.attachments);
    }
    if (rotating) easeCameraToFit();
  }

  function visibleFraming() {
    if (!isolation) return framing.getBoundingSphere(new Sphere());

    const bounds = new Box3();
    models.updateMatrixWorld(true);
    models.traverseVisible(object => {
      if (object.isMesh) bounds.expandByObject(object);
    });
    return (bounds.isEmpty() ? framing : bounds).getBoundingSphere(new Sphere());
  }

  async function readModel(slot, url, demo, state) {
    if (demo) return makeDemoAssembly(demo, slot.id, state, accent);
    if (/\.glb(?:[?#]|$)/i.test(url ?? '')) return loadGlb(url);
    if (url) {
      loader ??= createStepLoader();
      return loader.load(url, slot.stepPath);
    }
    return null;
  }

  async function replace(slot, url, demo, state, fixedUrl) {
    const entry = entries.get(slot.id);
    const revision = ++entry.revision;
    let parts;
    try {
      parts = await loadParts(readModel(slot, url, demo, state), fixedUrl ? readModel(slot, fixedUrl) : null);
    } catch (error) {
      if (entries.get(slot.id) !== entry || entry.revision !== revision) return null;
      return error;
    }
    if (entries.get(slot.id) !== entry || entry.revision !== revision) {
      if (parts.group) disposeGroup(parts.group);
      if (parts.fixedGroup) disposeGroup(parts.fixedGroup);
      return null;
    }
    attach(entry, parts.group, parts.fixedGroup ?? entry.fixedGroup);
    applyVisibility();
    return null;
  }

  function pick(event) {
    const rect = canvas.getBoundingClientRect();
    pointer.set((event.clientX - rect.x) / rect.width * 2 - 1, 1 - (event.clientY - rect.y) / rect.height * 2);
    raycaster.setFromCamera(pointer, camera);
    const objects = [];
    for (const [id, { group, meshes }] of entries) {
      if (!group?.visible) continue;
      for (const mesh of meshes) {
        mesh.userData.assemblyId = id;
        objects.push(mesh);
      }
    }
    const id = raycaster.intersectObjects(objects, false)[0]?.object.userData.assemblyId ?? null;
    // Passive geometry still blocks picks through it. Only empty space clears a pin.
    return entries.get(id)?.slot.pickable === false ? undefined : id;
  }

  canvas.addEventListener('wheel', event => {
    if (spaceMouseView && event.deltaY) {
      spaceMouseView = false;
      updateIdleRotation();
    }
    if (!rotating && transition) {
      transition = null;
      previousCameraFrame = null;
    }
    if (activePointers.size && event.deltaY) isDragging = true;
    if (event.defaultPrevented) return;
    // OrbitControls ignores wheel events while a mouse gesture is active.
    event.preventDefault();
    if (!controls.enabled || !controls.enableZoom || !event.deltaY) return;
    let delta = event.deltaY;
    if (event.deltaMode === WheelEvent.DOM_DELTA_LINE) delta *= 16;
    if (event.deltaMode === WheelEvent.DOM_DELTA_PAGE) delta *= 100;
    const scale = .95 ** (controls.zoomSpeed * Math.abs(delta) / 100);
    if (delta < 0) controls.dollyIn(scale);
    else controls.dollyOut(scale);
  }, { passive: false });

  canvas.addEventListener('pointerdown', event => {
    if (event.button === 1) event.preventDefault();
    activePointers.add(event.pointerId);
    spaceMouseView = false;
    updateIdleRotation();
    if (activePointers.size === 1) {
      dragStart = { x: event.clientX, y: event.clientY };
      isDragging = event.button !== 0;
    } else {
      isDragging = true;
    }
    callbacks.preview(null);
  });
  canvas.addEventListener('pointermove', event => {
    if (dragStart) {
      if (Math.hypot(event.clientX - dragStart.x, event.clientY - dragStart.y) > 5) isDragging = true;
      return;
    }
    if (event.pointerType === 'mouse') callbacks.preview(pick(event) ?? null);
  });
  canvas.addEventListener('pointerup', event => {
    if (dragStart && !isDragging && event.button === 0) {
      const id = pick(event);
      if (id !== undefined) callbacks.pin(id);
    }
    activePointers.delete(event.pointerId);
    if (!activePointers.size) {
      dragStart = null;
      if (event.pointerType !== 'touch') pointerInside = interactionArea.matches(':hover');
      updateIdleRotation();
    }
  });
  canvas.addEventListener('pointercancel', event => {
    activePointers.delete(event.pointerId);
    if (!activePointers.size) {
      dragStart = null;
      if (event.pointerType !== 'touch') pointerInside = interactionArea.matches(':hover');
      updateIdleRotation();
    }
    callbacks.preview(null);
  });
  canvas.addEventListener('pointerleave', () => callbacks.preview(null));

  updateIdleRotation(0);

  return {
    async load(slots, urls, demo, state, previewUrls = {}, previewDemo, { fixedModels = {}, azimuth = 0 } = {}) {
      const renderId = ++epoch;
      homeAzimuth = azimuth;
      cameraRoll = 0;
      if (spaceMouseView) {
        spaceMouseView = false;
        updateIdleRotation();
      }
      loader?.dispose();
      loader = null;
      for (const entry of entries.values()) attach(entry, null);
      entries.clear();
      framing = new Box3();
      for (const slot of slots) entries.set(slot.id, { slot, revision: 0 });
      const modelSlots = slots.filter(slot => urls[slot.id] || fixedModels[slot.id]?.url);
      let allPreviewsAligned = false;
      if (modelSlots.length && (previewDemo || modelSlots.some(slot => previewUrls[slot.id] || fixedModels[slot.id]?.preview))) {
        const previews = await Promise.all(modelSlots.map(async slot => {
          const preview = previewUrls[slot.id];
          const fixed = fixedModels[slot.id];
          if (preview || fixed?.preview) {
            try {
              const parts = await loadParts(preview ? loadGlb(preview) : null, fixed?.preview ? loadGlb(fixed.preview) : null);
              return { ...parts, aligned: (!urls[slot.id] || Boolean(parts.group)) && (!fixed?.url || Boolean(parts.fixedGroup)) };
            } catch {
              // A missing preview should never block loading the STEP file.
            }
          }
          const group = previewDemo && makeDemoAssembly(previewDemo, slot.id, state, accent);
          return { group, aligned: false };
        }));
        if (renderId !== epoch) {
          for (const { group, fixedGroup } of previews) {
            if (group) disposeGroup(group);
            if (fixedGroup) disposeGroup(fixedGroup);
          }
          return null;
        }
        previews.forEach(({ group, fixedGroup }, index) => {
          if (group || fixedGroup) attach(entries.get(modelSlots[index].id), group, fixedGroup);
        });
        allPreviewsAligned = previews.every(({ aligned }) => aligned);
        applyVisibility();
        updateFraming();
        resetCamera();
      }
      const errors = await Promise.all(slots.map(slot => replace(slot, urls[slot.id], demo, state, fixedModels[slot.id]?.url)));
      if (renderId !== epoch) return null;
      updateFraming();
      if (!allPreviewsAligned) resetCamera();
      scheduleDraw();
      return {
        count: [...entries.values()].filter(entry => entry.group).length,
        failed: slots.filter((_, index) => errors[index]).map(slot => slot.name),
      };
    },
    async replace(slot, url, demo, state) {
      const entry = entries.get(slot.id);
      const replacement = replace(slot, url, demo, state);
      const revision = entry.revision;
      const error = await replacement;
      if (error || entries.get(slot.id) !== entry || entry.revision !== revision) return error;
      updateFraming();
      if (slot.fitOnStateChange && !rotating && !activePointers.size) {
        if (reducedMotion.matches) resetCamera(camera.position.clone().sub(controls.target).normalize());
        else easeCameraToFit({ keepTilt: true });
      }
      return null;
    },
    hasGeometry(id) {
      return Boolean(entries.get(id)?.group);
    },
    setFocus(id, isolate = false) {
      const reframe = (isolation || isolate) && (currentFocus !== id || isolation !== isolate);
      currentFocus = id;
      isolation = isolate;
      applyVisibility();
      if (reframe) {
        const direction = camera.position.clone().sub(controls.target).normalize();
        resetCamera(direction);
        if (rotating && !isolate) easeCameraToFit();
      }
    },
    focusFixedAssembly(id, { target, radius, azimuth, elevation }) {
      if (!entries.get(id)?.fixedGroup) return;
      const direction = new Vector3().setFromSphericalCoords(
        1, (90 - elevation) * Math.PI / 180, azimuth * Math.PI / 180,
      );
      resetCamera(direction, new Sphere(new Vector3(...target), radius));
      updateIdleRotation();
    },
    resetCamera() {
      cameraRoll = 0;
      spaceMouseView = false;
      resetCamera();
      updateIdleRotation();
    },
    // HID translation is left/right, forward/back, then down/up.
    // HID rotation is ordered pitch, bank, then twist.
    moveWithSpaceMouse([x, forward, down], [pitch, roll, yaw], elapsed) {
      if (framing.isEmpty() || activePointers.size || !controls.enabled) return;
      if (!spaceMouseView) {
        spaceMouseView = true;
        fixedCloseUp = false;
        transition = null;
        updateIdleRotation();
        callbacks.preview(null);
      }
      const distance = camera.position.distanceTo(controls.target);
      const turn = elapsed * 1.7;
      deviceTurn.set(-pitch * turn, -yaw * turn, -roll * turn);
      camera.quaternion.multiply(deviceOrientation.setFromEuler(deviceTurn)).normalize();
      camera.translateX(-x * distance * elapsed * .55);
      camera.translateY(-down * distance * elapsed * .55);
      camera.translateZ(-forward * distance * elapsed * 1.6);

      // Keep OrbitControls' target in front of the camera for the next mouse gesture.
      controls.target.copy(camera.position).addScaledVector(camera.getWorldDirection(viewDirection), distance);
      deviceOrientation.copy(camera.quaternion);
      camera.lookAt(controls.target);
      const relative = camera.quaternion.invert().multiply(deviceOrientation);
      cameraRoll = 2 * Math.atan2(relative.z, relative.w);
      camera.quaternion.copy(deviceOrientation);
      scheduleDraw();
    },
    releaseSpaceMouse() {
      if (!spaceMouseView) return;
      spaceMouseView = false;
      updateIdleRotation();
    },
    resumeIdleRotation() {
      fixedCloseUp = false;
      updateIdleRotation();
    },
  };
}
