import { LogOut, Menu, Search, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, matchPath, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { paths } from '@/routes/paths';
import { useAuth } from '../../auth/useAuth';
import { languageNames, supportedLanguages, type Language } from '../../i18n';
import { toast } from 'sonner';
import { firstName } from '../../utils/localized';

// Pages that need an account: after logging out of one of these the user goes
// home. Any other page is public, so they simply stay on it.
const protectedPatterns = [
	paths.profile,
	paths.legacyDashboard,
	'/courses/:id/learn',
	'/attempts/:attemptId',
	'/checkout/:paymentId',
	`${paths.admin}/*`,
];

const links = [
	{ to: paths.about, label: 'nav.about' },
	{ to: paths.services, label: 'nav.services' },
	{ to: paths.clients, label: 'nav.clients' },
	{ to: paths.contact, label: 'nav.contact' },
] as const;

// The thin dark bar above the header, and the white sticky header: logo, the
// main links (programs in a small menu), language switch and account buttons.
export default function Header() {
	const { t, i18n } = useTranslation();
	const { isAuthenticated, user, role, logout } = useAuth();
	const location = useLocation();
	const { pathname } = location;
	const navigate = useNavigate();
	const [open, setOpen] = useState(false);
	const [dropOpen, setDropOpen] = useState(false);
	const [menuPath, setMenuPath] = useState(pathname);
	const dropRef = useRef<HTMLDivElement>(null);

	// The menus close when the page changes.
	if (menuPath !== pathname) {
		setMenuPath(pathname);
		setOpen(false);
		setDropOpen(false);
	}

	// The programs menu closes on a click outside it or on Escape.
	useEffect(() => {
		if (!dropOpen) return;
		const onClick = (e: MouseEvent) => {
			if (!dropRef.current?.contains(e.target as Node)) setDropOpen(false);
		};
		const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setDropOpen(false);
		document.addEventListener('click', onClick);
		document.addEventListener('keydown', onKey);
		return () => {
			document.removeEventListener('click', onClick);
			document.removeEventListener('keydown', onKey);
		};
	}, [dropOpen]);

	const current = (i18n.resolvedLanguage ?? 'ar') as Language;
	const other = supportedLanguages.find((l) => l !== current) ?? 'en';

	const handleLogout = () => {
		setOpen(false);
		logout();
		toast.success(t('toast.loggedOut'));
		if (protectedPatterns.some((pattern) => matchPath(pattern, pathname))) {
			navigate(paths.home, { replace: true });
		}
	};

	// Come back to this page after signing in; on the auth pages themselves keep
	// the destination they already carry.
	const onAuthPage = pathname === paths.login || pathname === paths.register;
	const authState = onAuthPage ? location.state : { from: location };
	const programsActive = pathname.startsWith(paths.courses) || pathname.startsWith(paths.verify);

	return (
		<>
			<a className="skip-link" href="#main">
				{t('nav.skip')}
			</a>
			<div className="topbar">
				<div className="container">
					<div className="tb-right">
						<span>{t('site.topbar.tagline')}</span>
						<span>{t('site.topbar.verifiable')}</span>
					</div>
					<div className="tb-right">
						<Link to={paths.verify}>{t('nav.verify')}</Link>
						<Link to={paths.services}>{t('site.topbar.business')}</Link>
						<Link to={paths.contact}>{t('nav.contact')}</Link>
					</div>
				</div>
			</div>
			<header className="site-header">
				<div className="container">
					<Link className="brand" to={paths.home} aria-label={`${t('common.appName')} — ${t('nav.home')}`}>
						<img src="/assets/img/logo-mark.png" alt="" />
						<span className="bt">
							<b>{t('common.appName')}</b>
							<small>{t('common.appTagline')}</small>
						</span>
					</Link>
					<button
						type="button"
						className="icon-btn nav-toggle"
						aria-label={t('common.toggleMenu')}
						aria-expanded={open}
						aria-controls="mainNav"
						onClick={() => setOpen((o) => !o)}>
						{open ? <X size={20} /> : <Menu size={20} />}
					</button>
					<nav className={open ? 'main-nav open' : 'main-nav'} id="mainNav" aria-label={t('nav.main')}>
						{/* NavLink marks the current page with aria-current, which the design styles */}
						<NavLink to={paths.home} end>
							{t('nav.home')}
						</NavLink>
						<div className={dropOpen ? 'nav-drop open' : 'nav-drop'} ref={dropRef}>
							<button
								type="button"
								className="nav-drop-btn"
								aria-expanded={dropOpen}
								aria-haspopup="true"
								style={programsActive ? { color: 'var(--brand-primary)', fontWeight: 700 } : undefined}
								onClick={() => setDropOpen((o) => !o)}>
								{t('nav.training')}
								<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
									<path d="m6 9 6 6 6-6" />
								</svg>
							</button>
							<div className="nav-drop-menu" role="menu" aria-label={t('nav.training')}>
								<Link role="menuitem" to={paths.courses}>
									{t('nav.allPrograms')}
								</Link>
								<Link role="menuitem" to={`${paths.courses}?price=free`}>
									{t('nav.freePrograms')}
								</Link>
								<Link role="menuitem" to={paths.verify}>
									{t('nav.verify')}
								</Link>
							</div>
						</div>
						{links.map((l) => (
							<NavLink key={l.to} to={l.to}>
								{t(l.label)}
							</NavLink>
						))}
						{isAuthenticated && role === 'admin' && (
							<NavLink to={paths.admin}>{t('nav.admin')}</NavLink>
						)}
					</nav>
					<div className="header-actions">
						<Link className="icon-btn" to={paths.courses} aria-label={t('nav.search')} title={t('nav.search')}>
							<Search size={18} />
						</Link>
						<button
							type="button"
							className="icon-btn"
							onClick={() => void i18n.changeLanguage(other)}
							aria-label={t('common.language')}
							title={languageNames[other]}
							style={{ width: 'auto', paddingInline: 10, fontSize: '0.82rem', fontWeight: 700 }}>
							{other.toUpperCase()}
						</button>
						{isAuthenticated ? (
							<>
								<Link className="btn btn-sm btn-outline" to={paths.profile}>
									{user ? firstName(user) : t('nav.profile')}
								</Link>
								<button
									type="button"
									className="icon-btn"
									onClick={handleLogout}
									aria-label={t('nav.logout')}
									title={t('nav.logout')}>
									<LogOut size={17} />
								</button>
							</>
						) : (
							<>
								<Link className="btn btn-sm btn-outline" to={paths.login} state={authState}>
									{t('nav.login')}
								</Link>
								<Link className="btn btn-sm btn-primary" to={paths.register} state={authState}>
									{t('nav.register')}
								</Link>
							</>
						)}
					</div>
				</div>
			</header>
		</>
	);
}
