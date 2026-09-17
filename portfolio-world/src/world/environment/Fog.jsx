export default function Fog({ color = '#87ceeb', near = 60, far = 400 }) {
  return <fog attach="fog" args={[color, near, far]} />;
}
