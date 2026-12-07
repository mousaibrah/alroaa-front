import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { paths } from '@/routes/paths';
import ClientLogo from '../components/site/ClientLogo';
import Cta from '../components/site/Cta';
import Faq, { type FaqEntry } from '../components/site/Faq';
import CourseCard from '../components/courses/CourseCard';
import { CourseGridSkeleton } from '../components/feedback/skeletons';
import { fetchAllCourses } from '../api/courses';
import { CLIENTS } from '../data/site';
import { useApiQuery } from '../hooks/useApiQuery';
import { usePageTitle } from '../hooks/usePageTitle';

// How many of the newest published programs the home page shows.
const HOME_COURSES = 4;

interface Item {
	title: string;
	text: string;
}

export default function HomePage() {
	const { t, i18n } = useTranslation();
	usePageTitle(t('site.home.title'));
	const navigate = useNavigate();
	// The published catalogue, shared with the programs page (same cache key),
	// so going from here to /courses costs no extra request.
	const courses = useApiQuery((signal) => fetchAllCourses({}, signal), 'courses:published', {
		staleMs: 60_000,
	});
	const [query, setQuery] = useState('');
	const arrow = i18n.dir() === 'rtl' ? '←' : '→';

	const search = (e: FormEvent) => {
		e.preventDefault();
		const q = query.trim();
		navigate(q ? `${paths.courses}?q=${encodeURIComponent(q)}` : paths.courses);
	};

	const list = courses.data ?? [];
	const latest = list.slice(0, HOME_COURSES);
	const ach = t('site.consulting.ach.items', { returnObjects: true }) as { value: string; label: string }[];
	const stats = [
		...(courses.data
			? [
					{ value: String(list.length), label: t('site.home.stats.programs') },
					{ value: String(list.filter((c) => c.price === 0).length), label: t('site.home.stats.free') },
				]
			: []),
		ach[9],
		ach[5],
	];
	const why = t('site.home.why.items', { returnObjects: true }) as Item[];
	const steps = t('site.home.steps.items', { returnObjects: true }) as Item[];
	const audience = t('site.home.audience.items', { returnObjects: true }) as Item[];
	const checks = t('site.home.cert.checks', { returnObjects: true }) as string[];
	const trust = t('site.home.hero.trust', { returnObjects: true }) as string[];
	const faq = t('site.home.faq.items', { returnObjects: true }) as FaqEntry[];

	return (
		<>
			<section className="hero-photo">
				<div className="container">
					<div className="hp-text">
						<span className="hp-kicker">{t('site.home.hero.kicker')}</span>
						<h1>
							{t('site.home.hero.title')} <em>{t('site.home.hero.titleEm')}</em>
						</h1>
						<p className="hp-lead">{t('site.home.hero.lead')}</p>
						<div className="hp-cta">
							<Link className="hp-btn gold" to={paths.courses}>
								{t('site.home.hero.programs')} {arrow}
							</Link>
							<Link className="hp-btn ghost" to={`${paths.services}#contact-c`}>
								{t('site.home.hero.consult')}
							</Link>
						</div>
						<form className="hp-search" role="search" onSubmit={search}>
							<span className="hs-ic" aria-hidden="true">
								⌕
							</span>
							<input
								type="search"
								value={query}
								onChange={(e) => setQuery(e.target.value)}
								placeholder={t('site.home.search.placeholder')}
								aria-label={t('site.home.search.placeholder')}
							/>
							<button type="submit">{t('site.home.search.button')}</button>
						</form>
						<p className="hp-help">{t('site.home.hero.help')}</p>
						<div className="hp-trust">
							{trust.map((item) => (
								<span key={item}>✓ {item}</span>
							))}
						</div>
					</div>
				</div>
			</section>

			<section className="stats-strip">
				<div className="container">
					{stats.map((s) => (
						<div key={s.label} className="stat">
							<b>{s.value}</b>
							<span>{s.label}</span>
						</div>
					))}
				</div>
			</section>

			<section className="section">
				<div className="container">
					<div className="sec-head reveal">
						<div className="sh-l">
							<span className="eyebrow">{t('site.home.why.eyebrow')}</span>
							<h2>{t('site.home.why.title')}</h2>
							<p>{t('site.home.why.text')}</p>
						</div>
						<Link className="link-more" to={paths.about}>
							{t('site.home.why.more')} {arrow}
						</Link>
					</div>
					<div className="grid grid-4">
						{why.map((f, i) => (
							<div key={f.title} className="feature reveal">
								<div className="fi">{i + 1}</div>
								<h3>{f.title}</h3>
								<p>{f.text}</p>
							</div>
						))}
					</div>
				</div>
			</section>

			{/* Latest programs: real courses from the API; the section stays hidden
			    when there are none (or the server is unreachable) */}
			{(courses.loading || latest.length > 0) && (
				<section className="section alt">
					<div className="container">
						<div className="sec-head reveal">
							<div className="sh-l">
								<span className="eyebrow">{t('site.home.programs.eyebrow')}</span>
								<h2>{t('site.home.programs.title')}</h2>
								<p>{t('site.home.programs.text')}</p>
							</div>
							<Link className="link-more" to={paths.courses}>
								{t('site.home.programs.all')}
								{courses.data ? ` (${list.length})` : ''} {arrow}
							</Link>
						</div>
						{courses.data ? (
							<div className="grid grid-4">
								{latest.map((course) => (
									<CourseCard key={course.id} course={course} />
								))}
							</div>
						) : (
							<CourseGridSkeleton count={HOME_COURSES} columns={4} />
						)}
					</div>
				</section>
			)}

			<section className="section">
				<div className="container">
					<div className="sec-head reveal">
						<div className="sh-l">
							<span className="eyebrow">{t('site.home.steps.eyebrow')}</span>
							<h2>{t('site.home.steps.title')}</h2>
						</div>
					</div>
					<div className="steps">
						{steps.map((s) => (
							<div key={s.title} className="step reveal">
								<h4>{s.title}</h4>
								<p>{s.text}</p>
							</div>
						))}
					</div>
				</div>
			</section>

			<section className="section alt">
				<div className="container">
					<div className="cert-promo reveal">
						<div>
							<span className="eyebrow">{t('site.home.cert.eyebrow')}</span>
							<h2>{t('site.home.cert.title')}</h2>
							<p className="muted">{t('site.home.cert.text')}</p>
							<ul className="cert-checks">
								{checks.map((c) => (
									<li key={c}>{c}</li>
								))}
							</ul>
							<div className="mt-6 flex flex-wrap gap-2.5">
								<Link className="btn btn-primary" to={paths.verify}>
									{t('site.home.cert.verify')}
								</Link>
							</div>
						</div>
						<div className="cert-visual" aria-hidden="true">
							<div className="cv-top">
								<img src="/assets/img/logo-mark.png" alt="" />
								<h5>{t('site.home.cert.visualTitle')}</h5>
							</div>
							<div style={{ textAlign: 'center', margin: '8px 0 14px' }}>
								<div style={{ fontSize: '1.05rem', color: '#245a40', fontWeight: 700 }}>
									{t('site.home.cert.visualName')}
								</div>
								<div className="small muted">{t('site.home.cert.visualDone')}</div>
								<div style={{ fontWeight: 700, color: '#1a4330', marginTop: 6 }}>
									{t('site.home.cert.visualCourse')}
								</div>
							</div>
							<div className="cv-line" />
							<div className="cv-line w40" />
							<div className="cv-seal">{t('site.home.cert.seal')}</div>
						</div>
					</div>
				</div>
			</section>

			<section className="section">
				<div className="container">
					<div className="sec-head reveal">
						<div className="sh-l">
							<span className="eyebrow">{t('site.home.audience.eyebrow')}</span>
							<h2>{t('site.home.audience.title')}</h2>
							<p>{t('site.home.audience.text')}</p>
						</div>
					</div>
					<div className="steps">
						{audience.map((a) => (
							<div key={a.title} className="step reveal" style={{ paddingTop: 26 }}>
								<h4>{a.title}</h4>
								<p>{a.text}</p>
							</div>
						))}
					</div>
				</div>
			</section>

			<section className="section alt">
				<div className="container">
					<div className="sec-head reveal">
						<div className="sh-l">
							<span className="eyebrow">{t('site.home.partners.eyebrow')}</span>
							<h2>{t('site.home.partners.title')}</h2>
						</div>
						<Link className="link-more" to={paths.clients}>
							{t('nav.clients')} {arrow}
						</Link>
					</div>
					<div className="grid grid-4">
						{CLIENTS.map((c) => (
							<div key={c.id} className="panel reveal grid h-32 place-items-center">
								<ClientLogo id={c.id} logo={c.logo} className="logo-grey max-h-20 w-auto object-contain" />
							</div>
						))}
					</div>
				</div>
			</section>

			<section className="section ivory">
				<div className="container">
					<div className="sec-head reveal">
						<div className="sh-l">
							<span className="eyebrow">{t('site.home.faq.eyebrow')}</span>
							<h2>{t('site.home.faq.title')}</h2>
						</div>
						<Link className="link-more" to={paths.contact}>
							{t('nav.contact')} {arrow}
						</Link>
					</div>
					<div style={{ maxWidth: 840 }}>
						<Faq items={faq} />
					</div>
				</div>
			</section>

			<div className="pt-14">
				<Cta />
			</div>
		</>
	);
}
