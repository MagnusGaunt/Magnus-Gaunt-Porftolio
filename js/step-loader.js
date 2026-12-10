import { BufferAttribute, BufferGeometry, Color, DoubleSide, Group, Mesh, MeshStandardMaterial } from 'three';

function vertexColors(mesh, baseColor) {
  const colors = new Float32Array(mesh.position.length);
  for (let i = 0; i < colors.length; i += 3) baseColor.toArray(colors, i);
  const color = new Color();
  for (const face of mesh.faces) {
    if (!face.color) continue;
    color.setRGB(...face.color);
    for (let offset = face.first * 3; offset < (face.last + 1) * 3; offset++) {
      color.toArray(colors, mesh.index[offset] * 3);
    }
  }
  return new BufferAttribute(colors, 3);
}

function createGroup(meshes) {
  const group = new Group();
  group.rotation.x = -Math.PI / 2;
  for (const mesh of meshes) {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(mesh.position, 3));
    geometry.setIndex(new BufferAttribute(mesh.index, 1));
    if (mesh.normal?.length === mesh.position.length) {
      geometry.setAttribute('normal', new BufferAttribute(mesh.normal, 3));
    } else {
      geometry.computeVertexNormals();
    }
    const color = mesh.color ? new Color().setRGB(...mesh.color) : new Color(0x9e9cab);
    const paintedFaces = mesh.faces?.some(face => face.color);
    if (paintedFaces) geometry.setAttribute('color', vertexColors(mesh, color));
    const material = new MeshStandardMaterial({
      color: paintedFaces ? 0xffffff : color,
      vertexColors: Boolean(paintedFaces),
      side: DoubleSide,
      forceSinglePass: true,
      metalness: .12,
      roughness: .55,
    });
    group.add(new Mesh(geometry, material));
  }
  return group;
}

function selectMeshes({ meshes, root }, path) {
  if (!path) return meshes;
  let node = root;
  for (const name of path) {
    node = node.children.find(child => child.name === name);
    if (!node) throw new Error(`STEP assembly not found: ${path.join(' / ')}.`);
  }
  const indices = new Set();
  function collect(part) {
    for (const index of part.meshes) indices.add(index);
    part.children.forEach(collect);
  }
  collect(node);
  if (!indices.size) throw new Error('The STEP assembly contains no geometry.');
  return Array.from(indices, index => meshes[index]);
}

export function createStepLoader() {
  const worker = new Worker(new URL('./step-worker.js', import.meta.url), { type: 'module' });
  const controller = new AbortController();
  const jobs = new Map();
  const imports = new Map();
  let nextId = 0;
  let workerError;

  function rejectJobs(error) {
    for (const job of jobs.values()) job.reject(error);
    jobs.clear();
  }

  worker.onmessage = ({ data: { id, meshes, root, error } }) => {
    const job = jobs.get(id);
    if (!job) return;
    jobs.delete(id);
    if (error) job.reject(new Error(error));
    else job.resolve({ meshes, root });
  };
  worker.onerror = () => {
    workerError = new Error('The STEP importer could not start.');
    rejectJobs(workerError);
  };

  async function readStep(url) {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new Error(`STEP download failed (${response.status}).`);
    const bytes = await response.arrayBuffer();
    controller.signal.throwIfAborted();
    if (workerError) throw workerError;
    return new Promise((resolve, reject) => {
      const id = nextId++;
      jobs.set(id, { resolve, reject });
      worker.postMessage({ id, bytes }, [bytes]);
    });
  }

  return {
    async load(url, path) {
      if (!imports.has(url)) {
        imports.set(url, readStep(url).finally(() => imports.delete(url)));
      }
      const result = await imports.get(url);
      return createGroup(selectMeshes(result, path));
    },
    dispose() {
      controller.abort();
      worker.terminate();
      rejectJobs(controller.signal.reason);
    },
  };
}
