/** Om's mark: the circle is the O; pause bars and a play triangle make the M. Same drawing as public/icon.svg, on a 16-unit grid. */
export default function Mark({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="32" fill="var(--blue)" />
      <path fill="#fff" d="M12 20h8v24h-8zM44 20h8v24h-8zM24 20h16l-8 16z" />
    </svg>
  );
}
