// petite pièce lumineuse neutre, pour les reflets (remplace l'addon RoomEnvironment de three.js)
import * as THREE from "three";
export class RoomEnvironment extends THREE.Scene { constructor() { super();
  const box = new THREE.BoxGeometry(), room = new THREE.Mesh(box, new THREE.MeshStandardMaterial({ side: THREE.BackSide, color: '#b8b4ae' })); room.scale.set(30, 24, 30); this.add(room);
  const l = new THREE.PointLight(0xffffff, 900, 60, 2); l.position.set(0, 8, 0); this.add(l);
  for (const [x, y, z, a, b, c, k] of [[-14, 4, 4, .2, 6, 8, 18], [14, 6, -4, .2, 7, 8, 14], [0, 11.5, 0, 9, .2, 9, 20], [3, 3, 14, 8, 5, .2, 9]]) { const m = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k) })); m.position.set(x, y, z); m.scale.set(a, b, c); this.add(m); }
} }
