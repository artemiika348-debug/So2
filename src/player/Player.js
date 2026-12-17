import * as THREE from 'three';

export class Player {
  constructor(camera, domElement, colliders) {
    this.camera = camera;
    this.domElement = domElement;
    this.colliders = colliders;
    this.position = new THREE.Vector3(0, 1.7, 8);
    this.velocityY = 0;
    this.yaw = 0;
    this.pitch = 0;
    this.speed = 7.5;
    this.radius = 0.38;
    this.height = 1.7;
    this.keys = new Set();
    this.onGround = true;

    this.onKeyDown = (event) => {
      this.keys.add(event.code);
      if (['Space', 'ArrowUp', 'ArrowDown'].includes(event.code)) event.preventDefault();
      if (event.code === 'Space' && this.onGround && document.pointerLockElement === this.domElement) {
        this.velocityY = 6.2;
        this.onGround = false;
      }
    };
    this.onKeyUp = (event) => this.keys.delete(event.code);
    this.onMouseMove = (event) => {
      if (document.pointerLockElement !== this.domElement) return;
      this.yaw -= event.movementX * 0.0022;
      this.pitch -= event.movementY * 0.0022;
      this.pitch = THREE.MathUtils.clamp(this.pitch, -Math.PI / 2 + 0.03, Math.PI / 2 - 0.03);
    };
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    document.addEventListener('mousemove', this.onMouseMove);
    this.syncCamera();
  }

  lock() {
    this.domElement.requestPointerLock();
  }

  collidesAt(position) {
    const playerBox = new THREE.Box3(
      new THREE.Vector3(position.x - this.radius, position.y - this.height, position.z - this.radius),
      new THREE.Vector3(position.x + this.radius, position.y + 0.15, position.z + this.radius)
    );
    return this.colliders.some((box) => playerBox.intersectsBox(box));
  }

  update(delta) {
    if (document.pointerLockElement !== this.domElement) return;

    const forwardInput = Number(this.keys.has('KeyW')) - Number(this.keys.has('KeyS'));
    const sideInput = Number(this.keys.has('KeyD')) - Number(this.keys.has('KeyA'));
    const forward = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    const right = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
    const move = forward.multiplyScalar(forwardInput).add(right.multiplyScalar(sideInput));
    if (move.lengthSq() > 0) move.normalize().multiplyScalar(this.speed * delta);

    const nextX = this.position.clone();
    nextX.x += move.x;
    if (!this.collidesAt(nextX)) this.position.x = nextX.x;

    const nextZ = this.position.clone();
    nextZ.z += move.z;
    if (!this.collidesAt(nextZ)) this.position.z = nextZ.z;

    this.velocityY -= 18 * delta;
    this.position.y += this.velocityY * delta;
    if (this.position.y <= this.height) {
      this.position.y = this.height;
      this.velocityY = 0;
      this.onGround = true;
    } else {
      const vertical = this.collidesAt(this.position);
      if (vertical && this.velocityY > 0) {
        this.position.y = Math.floor(this.position.y);
        this.velocityY = 0;
      }
    }
    this.syncCamera();
  }

  syncCamera() {
    this.camera.position.copy(this.position);
    this.camera.rotation.order = 'YXZ';
    this.camera.rotation.y = this.yaw;
    this.camera.rotation.x = this.pitch;
  }
}
