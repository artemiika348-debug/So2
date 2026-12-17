import * as THREE from 'three';

const wallMaterial = new THREE.MeshStandardMaterial({ color: 0xb9a17c, roughness: 0.92 });
const groundMaterial = new THREE.MeshStandardMaterial({ color: 0x82745f, roughness: 1 });
const crateMaterial = new THREE.MeshStandardMaterial({ color: 0x6d5940, roughness: 0.88 });

function block(scene, colliders, x, y, z, w, h, d, material, solid = true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.position.set(x, y + h / 2, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);
  if (solid) colliders.push(new THREE.Box3().setFromObject(mesh));
  return mesh;
}

export function buildMap(scene, colliders) {
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), groundMaterial);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // Простая тренировочная арена с периметром и укрытиями.
  block(scene, colliders, 0, 0, -22, 46, 5, 1, wallMaterial);
  block(scene, colliders, 0, 0, 22, 46, 5, 1, wallMaterial);
  block(scene, colliders, -23, 0, 0, 1, 5, 44, wallMaterial);
  block(scene, colliders, 23, 0, 0, 1, 5, 44, wallMaterial);

  // Внутренние стены формируют проходы.
  block(scene, colliders, -10, 0, -7, 1.2, 3.2, 13, wallMaterial);
  block(scene, colliders, 9, 0, 7, 1.2, 3.2, 13, wallMaterial);
  block(scene, colliders, 0, 0, -13, 10, 2.8, 1.2, wallMaterial);
  block(scene, colliders, 0, 0, 13, 10, 2.8, 1.2, wallMaterial);

  // Ящики-укрытия.
  block(scene, colliders, -5, 0, 2, 3, 1.6, 3, crateMaterial);
  block(scene, colliders, 5, 0, -3, 3, 1.6, 3, crateMaterial);
  block(scene, colliders, 13, 0, -7, 2.5, 1.4, 2.5, crateMaterial);
  block(scene, colliders, -14, 0, 8, 2.5, 1.4, 2.5, crateMaterial);

  // Декоративные колонны.
  const pillarMaterial = new THREE.MeshStandardMaterial({ color: 0x9d8a6c, roughness: 0.9 });
  for (const [x, z] of [[-17, -15], [17, -15], [-17, 15], [17, 15]]) {
    block(scene, colliders, x, 0, z, 1.4, 3.8, 1.4, pillarMaterial);
  }
}
