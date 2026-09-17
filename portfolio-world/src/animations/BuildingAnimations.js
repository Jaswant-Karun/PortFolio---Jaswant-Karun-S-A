export function animateBuilding(mesh, elapsed = 0, index = 0) {
  if (!mesh) {
    return mesh;
  }

  const pulse = 1 + Math.sin(elapsed * 0.7 + index) * 0.012;
  mesh.scale.x = pulse;
  mesh.scale.z = pulse;
  mesh.position.y += Math.sin(elapsed * 0.5 + index * 0.8) * 0.002;
  return mesh;
}

export default animateBuilding;
