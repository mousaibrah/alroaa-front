import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { paths } from '@/routes/paths';
import ConsultForm from '../components/site/ConsultForm';
import Faq, { type FaqEntry } from '../components/site/Faq';
import ServiceIcon from '../components/site/ServiceIcon';
import { CONTACT } from '../data/site';
import { usePageTitle } from '../hooks/usePageTitle';

interface Item {
	title: string;
	text: string;
}

// Environmental consulting: what the company does, how, for whom, and a
// consultation request form at the bottom (#contact-c).
export default function ServicesPage() {
	const { t, i18n } = useTranslation();
	usePageTitle(t('site.consulting.title'));
	// Service picked with a "request this service" button, pre-selected in the form.
	const [service, setService] = useState('');

	const requestService = (title: string) => {
		setService(title);
		document.getElementById('contact-c')?.scrollIntoView({ behavior: 'smooth' });
	};

	const list = <T,>(key: string) => t(key as never, { returnObjects: true }) as unknown as T[];
	const trust = list<string>('site.consulting.trust');
	const ach = list<{ value: string; label: string }>('site.consulting.ach.items');
	const achSectors = list<string>('site.consulting.ach.sectors');
	const trustItems = list<Item & { value: string }>('site.consulting.trustSection.items');
	const services = list<Item & { chips: string[] }>('site.consulting.services.items');
	const artItems = list<string>('site.consulting.featured.artItems');
	const facts = list<{ value: string; label: string }>('site.consulting.featured.facts');
	const steps = list<Item>('site.consulting.process.items');
	const values = list<Item>('site.consulting.why.values');
	const licensed = list<string>('site.consulting.cred.licensedItems');
	const sectors = list<string>('site.consulting.sectors.items');
	const cases = list<Item & { tags: string[] }>('site.consulting.cases.items');
	const faq = list<FaqEntry>('site.consulting.faq.items');
	const num = (n: number) => new Intl.NumberFormat(i18n.language).format(n);
	const arrow = i18n.dir() === 'rtl' ? '←' : '→';
	const [phone1, phone2] = CONTACT.phones;

	return (
		<>
			<section className="consult-hero">
				<div className="ch-overlay" />
				<div className="container">
					<div className="ch-grid">
						<div className="ch-copy">
							<div className="ch-lockup">
								<img src="/assets/img/logo-mark.png" alt={t('site.consulting.company')} />
								<span>
									<b>{t('site.consulting.company')}</b>
									<span dir="ltr">{t('site.consulting.companyEn')}</span>
								</span>
							</div>
							<span className="ch-kicker">{t('site.consulting.kicker')}</span>
							<h1>
								{t('site.consulting.heading')}
								<br />
								<em>{t('site.consulting.headingEm')}</em>
							</h1>
							<p className="ch-lead">{t('site.consulting.lead')}</p>
							<div className="ch-cta">
								<a className="cs-btn gold lg" href="#contact-c">
									{t('site.consulting.request')} {arrow}
								</a>
								<a className="cs-btn hair lg" href="#services">
									{t('site.consulting.browse')}
								</a>
							</div>
							<div className="ch-trust">
								{trust.map((item) => (
									<span key={item}>{item}</span>
								))}
							</div>
						</div>
						<aside className="ch-card">
							<h3>{t('site.consulting.card.title')}</h3>
							<p>{t('site.consulting.card.text')}</p>
							<div className="ch-card-row">
								<span>{t('site.consulting.card.sales')}</span>
								<a href={`tel:+${CONTACT.sales}`} dir="ltr">
									+{CONTACT.sales}
								</a>
							</div>
							<div className="ch-card-row">
								<span>{t('site.consulting.card.call')}</span>
								<a href={`tel:+${phone1}`} dir="ltr">
									+{phone1}
								</a>
							</div>
							<div className="ch-card-row">
								<span>{t('site.consulting.card.projects')}</span>
								<a href={`tel:+${phone2}`} dir="ltr">
									+{phone2}
								</a>
							</div>
							<div className="ch-card-row">
								<span>{t('site.consulting.card.email')}</span>
								<a href={`mailto:${CONTACT.email}`} dir="ltr">
									{CONTACT.email}
								</a>
							</div>
							<div className="ch-card-row">
								<span>{t('site.consulting.card.address')}</span>
								<b>{t('site.contact.addressValue')}</b>
							</div>
							<div className="ch-card-row">
								<span>{t('site.consulting.card.cr')}</span>
								<b dir="ltr">{CONTACT.cr}</b>
							</div>
							<a className="cs-btn gold cs-wide sm" href="#contact-c">
								{t('site.consulting.card.book')}
							</a>
						</aside>
					</div>
				</div>
			</section>

			<section className="cs-stats cs-ach" aria-label={t('site.consulting.ach.eyebrow')}>
				<div className="container">
					<div className="ach-head">
						<span className="ach-eyebrow">{t('site.consulting.ach.eyebrow')}</span>
						<h2>{t('site.consulting.ach.title')}</h2>
						<p>{t('site.consulting.ach.text')}</p>
					</div>
					<div className="ach-grid">
						{ach.map((a) => (
							<div key={a.label} className="ach-cell">
								<b>{a.value}</b>
								<span>{a.label}</span>
							</div>
						))}
					</div>
					<div className="ach-foot">
						<span className="lbl">{t('site.consulting.ach.sectorsLabel')}</span>
						{achSectors.map((s) => (
							<span key={s} className="ach-chip">
								{s}
							</span>
						))}
					</div>
				</div>
			</section>

			<section className="cs-section cs-trust" aria-label={t('site.consulting.trustSection.title')}>
				<div className="container">
					<div className="cs-head center">
						<div>
							<span className="cs-eyebrow">{t('site.consulting.trustSection.eyebrow')}</span>
							<h2>{t('site.consulting.trustSection.title')}</h2>
							<p>{t('site.consulting.trustSection.text')}</p>
						</div>
					</div>
					<div className="trust-grid">
						{trustItems.map((item) => (
							<article key={item.title} className="trust-card">
								<b>{item.value}</b>
								<h3>{item.title}</h3>
								<p>{item.text}</p>
							</article>
						))}
					</div>
				</div>
			</section>

			<section id="services" className="cs-section scroll-mt-24">
				<div className="container">
					<div className="cs-head">
						<div>
							<span className="cs-eyebrow">{t('site.consulting.services.eyebrow')}</span>
							<h2>{t('site.consulting.services.title')}</h2>
							<p>{t('site.consulting.services.text')}</p>
						</div>
						<div className="cs-count">{t('site.consulting.services.count')}</div>
					</div>
					<div className="cs-grid">
						{services.map((s, i) => (
							<article key={s.title} className="cs-card">
								<div className="cs-head">
									<span className="cs-ico">
										<ServiceIcon index={i} />
									</span>
									<span className="cs-idx">{String(i + 1).padStart(2, '0')}</span>
								</div>
								<h3>{s.title}</h3>
								<p>{s.text}</p>
								<div className="cs-chips">
									{s.chips.map((c) => (
										<span key={c}>{c}</span>
									))}
								</div>
								<button type="button" className="cs-more" onClick={() => requestService(s.title)}>
									{t('site.consulting.services.requestThis')} <span aria-hidden="true">{arrow}</span>
								</button>
							</article>
						))}
					</div>
				</div>
			</section>

			<section className="cs-section alt">
				<div className="container">
					<div className="feature-split">
						<div className="fs-art">
							<div className="fs-badge">{t('site.consulting.featured.badge')}</div>
							<h3>{t('site.consulting.featured.artTitle')}</h3>
							<ul>
								{artItems.map((item) => (
									<li key={item}>{item}</li>
								))}
							</ul>
							<button
								type="button"
								className="cs-btn gold"
								onClick={() => requestService(services[1]?.title ?? '')}>
								{t('site.consulting.featured.request')} {arrow}
							</button>
						</div>
						<div className="fs-body">
							<h2>{t('site.consulting.featured.title')}</h2>
							<p>{t('site.consulting.featured.text')}</p>
							<div className="fs-facts">
								{facts.map((f) => (
									<div key={f.label}>
										<b>{f.value}</b>
										<span>{f.label}</span>
									</div>
								))}
							</div>
							<div className="fs-note">{t('site.consulting.featured.note')}</div>
						</div>
					</div>
				</div>
			</section>

			<section className="cs-section">
				<div className="container">
					<div className="cs-head center">
						<div>
							<span className="cs-eyebrow">{t('site.consulting.process.eyebrow')}</span>
							<h2>{t('site.consulting.process.title')}</h2>
							<p>{t('site.consulting.process.text')}</p>
						</div>
					</div>
					<div className="pr-grid">
						{steps.map((step, i) => (
							<div key={step.title} className="pr-step">
								<span className="pr-n">{t('site.consulting.process.step', { n: num(i + 1) })}</span>
								<h4>{step.title}</h4>
								<p>{step.text}</p>
							</div>
						))}
					</div>
				</div>
			</section>

			<section className="cs-section alt">
				<div className="container">
					<div className="two-col">
						<div>
							<span className="cs-eyebrow">{t('site.consulting.why.eyebrow')}</span>
							<h2 className="sec-title">{t('site.consulting.why.title')}</h2>
							<p className="sec-lead">{t('site.consulting.why.text')}</p>
							<div className="vl-grid">
								{values.map((v) => (
									<div key={v.title} className="vl-card">
										<h4>{v.title}</h4>
										<p>{v.text}</p>
									</div>
								))}
							</div>
						</div>
						<aside className="cred-card">
							<h3>{t('site.consulting.cred.title')}</h3>
							<div className="cred-row">
								<span>{t('site.consulting.cred.entity')}</span>
								<b>{t('site.consulting.company')}</b>
							</div>
							<div className="cred-row">
								<span>{t('site.consulting.cred.cr')}</span>
								<b dir="ltr">{CONTACT.cr}</b>
							</div>
							<div className="cred-row">
								<span>{t('site.consulting.cred.scope')}</span>
								<b>{t('site.consulting.cred.scopeValue')}</b>
							</div>
							<div className="cred-row" style={{ alignItems: 'flex-start' }}>
								<span>{t('site.consulting.cred.licensed')}</span>
								<b style={{ textAlign: 'end', lineHeight: 1.7 }}>
									{licensed.map((item, i) => (
										<span key={item} className="block">
											{num(i + 1)}. {item}
										</span>
									))}
								</b>
							</div>
							<div className="cred-empty">
								<b>{t('site.consulting.cred.cardTitle')}</b>
								<p>{t('site.consulting.cred.cardText')}</p>
							</div>
							<a
								className="cs-btn ghost sm"
								href={CONTACT.profileUrl}
								target="_blank"
								rel="noopener noreferrer"
								style={{ color: '#FAF5E9', borderColor: '#B49B61', textAlign: 'center', display: 'block' }}>
								{t('site.consulting.cred.profile')}
							</a>
						</aside>
					</div>
				</div>
			</section>

			<section className="cs-section">
				<div className="container">
					<div className="cs-head">
						<div>
							<span className="cs-eyebrow">{t('site.consulting.sectors.eyebrow')}</span>
							<h2>{t('site.consulting.sectors.title')}</h2>
							<p>{t('site.consulting.sectors.text')}</p>
						</div>
					</div>
					<div className="sec-wrap">
						{sectors.map((s) => (
							<span key={s} className="sec-chip">
								{s}
							</span>
						))}
					</div>
					<div className="partner-strip">
						<b>{t('site.consulting.sectors.partnersTitle')}</b>
						<p>{t('site.consulting.sectors.partners')}</p>
						<span className="p-note">{t('site.consulting.sectors.partnersNote')}</span>
					</div>
				</div>
			</section>

			<section className="cs-section alt">
				<div className="container">
					<div className="cs-head">
						<div>
							<span className="cs-eyebrow">{t('site.consulting.cases.eyebrow')}</span>
							<h2>{t('site.consulting.cases.title')}</h2>
							<p>{t('site.consulting.cases.text')}</p>
						</div>
					</div>
					<div className="case-grid">
						{cases.map((c) => (
							<article key={c.title} className="case-card">
								<div className="cc-top">
									{c.tags.map((tag) => (
										<span key={tag}>{tag}</span>
									))}
								</div>
								<h3>{c.title}</h3>
								<p>{c.text}</p>
							</article>
						))}
					</div>
				</div>
			</section>

			<section className="cs-section">
				<div className="container">
					<div className="cs-head center">
						<div>
							<span className="cs-eyebrow">{t('site.consulting.faq.eyebrow')}</span>
							<h2>{t('site.consulting.faq.title')}</h2>
						</div>
					</div>
					<div className="faq-list">
						<Faq items={faq} numbered />
					</div>
				</div>
			</section>

			<section className="cs-bridge">
				<div className="container">
					<div className="bridge-in">
						<div>
							<span className="cs-eyebrow light">{t('site.consulting.bridge.eyebrow')}</span>
							<h2>{t('site.consulting.bridge.title')}</h2>
							<p>{t('site.consulting.bridge.text')}</p>
						</div>
						<div className="bridge-actions">
							<Link className="cs-btn gold" to={paths.courses}>
								{t('site.consulting.bridge.programs')}
							</Link>
							<Link className="cs-btn ghost" to={paths.clients}>
								{t('site.consulting.bridge.clients')}
							</Link>
						</div>
					</div>
				</div>
			</section>

			<section className="cs-section scroll-mt-24" id="contact-c">
				<div className="container">
					<div className="contact-split">
						<div>
							<span className="cs-eyebrow">{t('site.consulting.contact.eyebrow')}</span>
							<h2 className="sec-title">{t('site.consulting.contact.title')}</h2>
							<p className="sec-lead">{t('site.consulting.contact.text')}</p>
							<div className="contact-cards">
								<a className="ct-card" href={`tel:+${phone1}`}>
									<span className="ct-ic">☎</span>
									<span>
										<b dir="ltr">+{phone1}</b>
										<span>{t('site.consulting.contact.direct')}</span>
									</span>
								</a>
								<a className="ct-card" href={`tel:+${phone2}`}>
									<span className="ct-ic">☎</span>
									<span>
										<b dir="ltr">+{phone2}</b>
										<span>{t('site.consulting.contact.projects')}</span>
									</span>
								</a>
								<a className="ct-card" href={`tel:+${CONTACT.sales}`}>
									<span className="ct-ic">☎</span>
									<span>
										<b dir="ltr">+{CONTACT.sales}</b>
										<span>{t('site.consulting.contact.sales')}</span>
									</span>
								</a>
								<a className="ct-card" href={`mailto:${CONTACT.email}`}>
									<span className="ct-ic">✉</span>
									<span>
										<b dir="ltr">{CONTACT.email}</b>
										<span>{t('site.consulting.contact.email')}</span>
									</span>
								</a>
								<div className="ct-card is-static">
									<span className="ct-ic">◉</span>
									<span>
										<b>{t('site.contact.addressValue')}</b>
										<span>{t('site.consulting.contact.address')}</span>
									</span>
								</div>
							</div>
							<p className="ct-fine">
								{t('site.consulting.card.cr')} {CONTACT.cr} · {t('site.consulting.contact.hours')} ·{' '}
								<a href={CONTACT.website} target="_blank" rel="noopener noreferrer">
									{CONTACT.website.replace(/^https?:\/\/|\/$/g, '')}
								</a>
							</p>
						</div>
						<ConsultForm service={service} />
					</div>
				</div>
			</section>
		</>
	);
}
