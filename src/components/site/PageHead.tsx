import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { paths } from '@/routes/paths';

export interface Crumb {
	label: string;
	to?: string;
}

// Light band at the top of the inner pages: breadcrumb (Home first), the page
// title and a short line under it. `children` goes below, e.g. buttons.
export default function PageHead({
	title,
	sub,
	crumbs = [],
	children,
}: {
	title: string;
	sub?: string;
	// Trail after "Home"; the last one is the current page (no link).
	crumbs?: Crumb[];
	children?: ReactNode;
}) {
	const { t } = useTranslation();
	return (
		<section className="page-head">
			<div className="container">
				<Breadcrumb crumbs={[{ label: t('nav.home'), to: paths.home }, ...crumbs]} />
				<h1>{title}</h1>
				{sub && <p>{sub}</p>}
				{children}
			</div>
		</section>
	);
}

export function Breadcrumb({ crumbs, light = false }: { crumbs: Crumb[]; light?: boolean }) {
	const { t } = useTranslation();
	const color = light ? { color: '#cfe0d4' } : undefined;
	return (
		<nav className="breadcrumb" style={color} aria-label={t('courses.breadcrumb')}>
			{crumbs.map((c, i) => (
				<span key={`${c.label}-${i}`} style={{ display: 'contents' }}>
					{i > 0 && <span style={light ? { color: '#9db8a9' } : undefined}>/</span>}
					{c.to ? (
						<Link to={c.to} style={color}>
							{c.label}
						</Link>
					) : (
						<span aria-current="page" style={color}>
							{c.label}
						</span>
					)}
				</span>
			))}
		</nav>
	);
}
