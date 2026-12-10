import openCascade from 'occt-import-js';
import wasmUrl from 'occt-import-js/dist/occt-import-js.wasm?url';

let importer;

self.onmessage = async ({ data: { id, bytes } }) => {
  try {
    importer ??= openCascade({ locateFile: () => wasmUrl });
    const kernel = await importer;
    const result = kernel.ReadStepFile(new Uint8Array(bytes), {
      linearUnit: 'millimeter',
      linearDeflectionType: 'absolute_value',
      linearDeflection: .35,
      angularDeflection: .35,
    });
    if (!result.success || !result.meshes.length) throw new Error('No solid or surface geometry was found.');
    const buffers = [];
    const meshes = result.meshes.map(mesh => {
      const position = Float32Array.from(mesh.attributes.position.array);
      const index = Uint32Array.from(mesh.index.array);
      const normal = mesh.attributes.normal && Float32Array.from(mesh.attributes.normal.array);
      buffers.push(position.buffer, index.buffer);
      if (normal) buffers.push(normal.buffer);
      return { position, index, normal, color: mesh.color, faces: mesh.brep_faces };
    });
    self.postMessage({ id, meshes, root: result.root }, buffers);
  } catch (error) {
    self.postMessage({ id, error: error.message || 'STEP import failed.' });
  }
};
