export function BallLoader({ label = "Carregando…" }: { label?: string }) {
  return (
    <div className="loader" role="status" aria-live="polite">
      <div className="loader__stage" aria-hidden="true">
        <span className="loader__shadow" />
        <svg className="loader__ball" width="40" height="40" viewBox="0 0 40 40">
          <circle cx="20" cy="20" r="18" fill="#fbfaf4" stroke="#0e3b24" strokeWidth="2.5" />
          <path
            d="M20 11.5l7.4 5.4-2.8 8.7h-9.2l-2.8-8.7z"
            fill="#0e3b24"
            stroke="#0e3b24"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M20 11.5V3.5M27.4 16.9l7.6-2.5M24.6 25.6l4.7 6.5M15.4 25.6l-4.7 6.5M12.6 16.9L5 14.4"
            stroke="#0e3b24"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <span>{label}</span>
    </div>
  );
}
