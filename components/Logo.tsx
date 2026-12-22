export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`font-logo text-xl font-bold tracking-tight ${className}`}>
      <span className="text-g-blue">A</span>
      <span className="text-g-red">B</span>
      <span className="text-g-yellow">C</span>
      <span className="ml-1 text-ink">Regia</span>
    </span>
  );
}
