import { m } from 'motion/react';
import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { EASE } from '../components/motion/ease';
import Footer from '../components/layout/Footer';
import Header from '../components/layout/Header';
import WhatsAppButton from '../components/site/WhatsAppButton';
import { useScrollReveal } from '../hooks/useScrollReveal';

// Top bar + sticky header + page + footer, shared by every page. Each page
// lays out its own full-width sections (see styles/design.css).
// - site: the public pages.
// - app: platform pages (programs, admin, login...), with a short fade on
//   every page change.
export default function Shell({ variant }: { variant: 'site' | 'app' }) {
	const { pathname, hash } = useLocation();

	// Back to the top on a new page, or to the #anchor (e.g. /services#services).
	useEffect(() => {
		if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
		else window.scrollTo({ top: 0, behavior: 'instant' });
	}, [pathname, hash]);

	useScrollReveal(pathname);

	return (
		<>
			<Header />
			<main id="main">
				{variant === 'app' ? (
					<m.div
						key={pathname}
						initial={{ opacity: 0, y: 8 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.28, ease: EASE }}>
						<Outlet />
					</m.div>
				) : (
					<Outlet />
				)}
			</main>
			<Footer />
			<WhatsAppButton />
		</>
	);
}
