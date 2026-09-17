export function animateTraffic(mesh, elapsed = 0, speed = 1, offset = 0) {
  if (!mesh) {
    return mesh;
  }

  mesh.position.y = (mesh.userData.baseY ?? mesh.position.y) + Math.sin(elapsed * 2.8 + offset) * 0.03;
  mesh.rotation.z = Math.sin(elapsed * 3.6 + offset) * 0.015;
  mesh.rotation.y = Math.sin(elapsed * 0.35 * speed + offset) * 0.08;
  return mesh;
}

export default animateTraffic;
