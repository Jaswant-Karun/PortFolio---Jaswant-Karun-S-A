export function animateLava(mesh, elapsed = 0, offset = 0) {
  if (!mesh) {
    return mesh;
  }

  const pulse = 1 + Math.sin(elapsed * 1.8 + offset) * 0.05;
  mesh.scale.setScalar(pulse);
  mesh.rotation.y = Math.sin(elapsed * 0.4 + offset) * 0.18;
  return mesh;
}

export default animateLava;
