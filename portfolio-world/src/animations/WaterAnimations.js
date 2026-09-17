export function animateWater(mesh, elapsed = 0, offset = 0) {
  if (!mesh) {
    return mesh;
  }

  mesh.position.y = (mesh.userData.baseY ?? mesh.position.y) + Math.sin(elapsed * 1.4 + offset) * 0.01;
  mesh.rotation.z = Math.sin(elapsed * 0.6 + offset) * 0.01;
  return mesh;
}

export default animateWater;
