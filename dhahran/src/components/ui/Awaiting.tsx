/** Marked gap: tells the owner what to send. Previews only, never on the public site. */
export function Awaiting({ label, needs }: { label: string; needs: string }) {
  return (
    <div className="awaiting" data-testid="awaiting">
      <p className="awaiting-label">{label}</p>
      <p>{needs}</p>
    </div>
  );
}
