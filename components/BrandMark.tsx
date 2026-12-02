export default function BrandMark({
  size = 40,
  accent = "#5b3df5",
  bg = "#14152b",
}: {
  size?: number;
  accent?: string;
  bg?: string;
}) {
  return (
    <svg
      className="shrink-0"
      style={{ width: size, height: size }}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="16" fill={bg} />
      <text
        x="32"
        y="46"
        textAnchor="middle"
        fontFamily="ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif"
        fontSize="40"
        fontWeight="800"
        fill={accent}
      >
        J
      </text>
    </svg>
  );
}