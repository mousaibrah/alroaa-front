// A red notice above a form or list.
export function ErrorBanner({ message }: { message: string | null }) {
	if (!message) return null;
	return (
		<div
			role="alert"
			className="small mb-4 rounded-[11px] border px-3.5 py-3 font-medium motion-safe:animate-fade-in"
			style={{ borderColor: '#efc2bc', background: '#fdf4f3', color: 'var(--brand-danger)' }}>
			{message}
		</div>
	);
}
