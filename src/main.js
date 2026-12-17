import * as THREE from 'three';
import './styles.css';
import { World } from './world/World.js';
import { Player } from './player/Player.js';
import { buildMap } from './map/Map.js';

const world = new World(document.querySelector('#game'));
buildMap(world.scene, world.colliders);
const player = new Player(world.camera, world.renderer.domElement, world.colliders);

const startScreen = document.querySelector('#start-screen');
const startButton = document.querySelector('#start-button');
const hint = document.querySelector('#hint');

startButton.addEventListener('click', () => player.lock());
document.addEventListener('pointerlockchange', () => {
  const locked = document.pointerLockElement === world.renderer.domElement;
  startScreen.classList.toggle('hidden', locked);
  hint.textContent = locked ? '' : 'Нажми ESC, чтобы открыть меню';
});

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.05);
  player.update(delta);
  world.render();
}
animate();

window.addEventListener('resize', () => world.resize());
