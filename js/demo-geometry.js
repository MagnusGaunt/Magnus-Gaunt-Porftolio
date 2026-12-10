import { BoxGeometry, CylinderGeometry, EdgesGeometry, Group, LineBasicMaterial, LineSegments, Mesh, MeshStandardMaterial } from 'three';

export function makeDemoAssembly(style, id, state, accent) {
  const group = new Group();
  function add(geometry, position, color, rotation = [0, 0, 0]) {
    const mesh = new Mesh(geometry, new MeshStandardMaterial({ color, roughness: .58, metalness: .13 }));
    mesh.position.set(...position);
    mesh.rotation.set(...rotation);
    const edge = new LineSegments(
      new EdgesGeometry(geometry, 26),
      new LineBasicMaterial({ color: accent, opacity: .45, transparent: true, depthWrite: false }),
    );
    mesh.add(edge);
    group.add(mesh);
  }
  const dark = 0x3e384d;
  const light = 0x777087;
  const tinted = accent.clone().lerp({ r: .13, g: .11, b: .16 }, .46);
  const box = (size, position, color = light, rotation) => add(new BoxGeometry(...size), position, color, rotation);
  const roller = (radius, length, position, color = tinted) =>
    add(new CylinderGeometry(radius, radius, length, 48), position, color, [0, 0, Math.PI / 2]);

  function frame() {
    for (const sign of [-1, 1]) {
      box([625, 58, 52], [0, 63, sign * 292], dark);
      box([52, 58, 530], [sign * 292, 63, 0], dark);
      for (const direction of [-1, 1]) {
        roller(49, 48, [sign * 266, 39, direction * 256], light);
      }
    }
    box([530, 12, 530], [0, 38, 0], dark);
  }

  if (style === 'swerve') {
    if (id === 'mount') {
      box([260, 16, 190], [0, 156, 0], light);
      box([260, 16, 190], [0, 130, 0], dark);
      for (const sign of [-1, 1]) {
        add(new CylinderGeometry(32, 32, 105, 48), [sign * 76, 211, 0], dark);
      }
    } else {
      for (const sign of [-1, 1]) {
        box([18, 133, 130], [sign * 81, 60, 0], tinted);
      }
      roller(66, 85, [0, 66, 0]);
      roller(24, 181, [0, 66, 0], light);
    }
    return group;
  }

  if (id === 'chassis') frame();
  if (id === 'indexer') {
    for (let i = 0; i < 6; i++) {
      const x = style === 'drizzle' ? (i % 2 ? 36 : -36) : 0;
      roller(i % 2 ? 21 : 16, style === 'drizzle' ? 340 : 475, [x, 112, -150 + i * 60]);
    }
    for (const sign of [-1, 1]) box([16, 52, 354], [sign * 244, 111, 0], tinted);
  }
  if (id === 'shooter') {
    for (const sign of [-1, 1]) box([20, 215, 217], [sign * 244, 235, -123], tinted, [.18, 0, 0]);
    roller(66, 463, [0, 266, -132]);
    roller(33, 463, [0, 205, -62], light);
    const position = state === 'open' ? [0, 390, -178] : [0, 334, -108];
    box([500, 15, 160], position, tinted, [state === 'open' ? -.8 : .26, 0, 0]);
  }
  if (id === 'scoring') {
    const isV2 = style === 'deadlock-v2';
    box([isV2 ? 252 : 190, 34, 156], [0, 466, 45], tinted, [-.16, 0, 0]);
    for (const sign of [-1, 1]) box([15, isV2 ? 85 : 51, 120], [sign * 79, 496, 53], tinted);
    roller(26, 138, [0, 494, 91], light);
    if (isV2) roller(20, 150, [0, 482, 157], tinted);
  }
  if (id === 'rest') {
    if (!['downpour', 'drizzle', 'deadlock-v1', 'deadlock-v2'].includes(style)) frame();
    if (style.startsWith('deadlock')) {
      for (const sign of [-1, 1]) {
        box([34, 427, 49], [sign * 149, 254, -70], light);
        box([24, 397, 30], [sign * 105, 266, -40], tinted);
      }
      box([330, 31, 49], [0, 440, -70], light);
    } else {
      for (const sign of [-1, 1]) box([16, 122, 300], [sign * 261, 176, 57], dark, [0, 0, sign * .16]);
      roller(28, 514, [0, 110, 265], light);
      if (style === 'drizzle') {
        add(new CylinderGeometry(118, 118, 22, 64), [0, 255, -137], dark);
        box([185, 118, 192], [0, 314, -135], light, [.27, 0, 0]);
      } else if (style === 'flatline') {
        for (const sign of [-1, 1]) box([25, 320, 92], [sign * 172, 216, -91], light);
        box([373, 65, 247], [0, 365, -68], tinted, [.27, 0, 0]);
        roller(46, 339, [0, 363, 0], light);
      }
    }
  }
  return group;
}
