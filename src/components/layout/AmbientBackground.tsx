export function AmbientBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <div
        className="animate-orb-a absolute -top-24 -left-24 h-96 w-96 rounded-full opacity-40 blur-3xl"
        style={{ background: "var(--cs-orb-1)" }}
      />
      <div
        className="animate-orb-b absolute top-1/3 -right-24 h-[28rem] w-[28rem] rounded-full opacity-35 blur-3xl"
        style={{ background: "var(--cs-orb-2)" }}
      />
      <div
        className="animate-orb-c absolute -bottom-24 left-1/3 h-96 w-96 rounded-full opacity-30 blur-3xl"
        style={{ background: "var(--cs-orb-3)" }}
      />
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "radial-gradient(var(--cs-grid) 0.8px, transparent 0.8px)",
          backgroundSize: "24px 24px",
        }}
      />
    </div>
  );
}

