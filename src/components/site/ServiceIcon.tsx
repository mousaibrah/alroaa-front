// Line icons of the nine consulting services (the design's artwork), in the
// order of `site.consulting.services.items`.
const GOLD = '#b49b61';

const ICONS = [
	<>
		<path d="M7 3h7l4 4v14H7z" />
		<path d="M14 3v4h4" />
		<path d="M10 12h5M10 15.5h5" />
		<circle cx="9.6" cy="8" r="1.1" fill={GOLD} stroke="none" />
	</>,
	<>
		<circle cx="12" cy="12" r="8.5" />
		<circle cx="12" cy="12" r="4.5" />
		<circle cx="12" cy="12" r="1.2" fill={GOLD} stroke="none" />
		<path d="M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3" />
	</>,
	<>
		<path d="M4 21V8l8-5 8 5v13" />
		<path d="M9 21v-6h6v6" />
		<path d="M9 12h.01M12 12h.01M15 12h.01" />
	</>,
	<>
		<path d="M12 3 2 20h20z" />
		<path d="M12 10v4" />
		<circle cx="12" cy="16.6" r="1" fill={GOLD} stroke="none" />
	</>,
	<>
		<path d="M9 2v6l-5 9.5A2 2 0 0 0 5.8 21h12.4A2 2 0 0 0 20 17.5L15 8V2" />
		<path d="M7.5 2h9" />
		<path d="M7 14h10" />
		<circle cx="13" cy="17.5" r="1" fill={GOLD} stroke="none" />
	</>,
	<>
		<path d="M4 7h12l-1.5 12h-9z" />
		<path d="M7 7a5 5 0 0 1 10 0" />
		<path d="M9.5 11v4M12.5 11v4" />
		<path d="M19 5.5l1.6 1.6-1.6 1.6" stroke={GOLD} />
	</>,
	<>
		<path d="M12 2s6 5.2 6 10a6 6 0 0 1-12 0c0-4.8 6-10 6-10z" />
		<path d="M12 14v4" />
		<circle cx="12" cy="11" r="1" fill={GOLD} stroke="none" />
	</>,
	<>
		<path d="M4 20V9M10 20V4M16 20v-8" />
		<circle cx="20" cy="6" r="2.4" />
		<path d="M18.4 8 15 12" />
	</>,
	<>
		<path d="M4 20c6-2 5-9 4-12 4 1 6 4 6 7" />
		<path d="M13 15c0-3 2.5-6 7-7-1 4-3 8-8 9" />
		<path d="M4 20h12" />
	</>,
];

export default function ServiceIcon({ index }: { index: number }) {
	return (
		<svg
			viewBox="0 0 24 24"
			fill="none"
			stroke="#245a40"
			strokeWidth="1.7"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true">
			{ICONS[index % ICONS.length]}
		</svg>
	);
}
