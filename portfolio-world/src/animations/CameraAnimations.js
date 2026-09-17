export function cameraWiggle(camera, elapsed = 0, intensity = 1) {
  if (!camera) {
    return camera;
  }

  camera.rotation.z = Math.sin(elapsed * 0.6) * 0.01 * intensity;
  camera.rotation.x += Math.sin(elapsed * 0.45) * 0.0005 * intensity;
  return camera;
}

export default cameraWiggle;
