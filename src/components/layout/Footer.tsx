import { paths } from '@/routes/paths';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { CONTACT } from '../../data/site';
import { ApplePayIcon } from '../icons/ApplePayIcon';
import { MadaPayIcon } from '../icons/MadapayIcon';
import { MastercardIcon } from '../icons/MastercardIcon';
import { VisaIcon } from '../icons/VisaIcon';

// Each viewBox crops the icon to its artwork so all four show at the same size.
// Visa and Mastercard draw their own card (logo cut out of it); the others get one.
const PAYMENT_METHODS = [
	{ name: 'Visa', Icon: VisaIcon, viewBox: '0 186 1000 628', card: true },
	{ name: 'Mastercard', Icon: MastercardIcon, viewBox: '0 195 1000 628', card: true },
	{ name: 'mada', Icon: MadaPayIcon, viewBox: '4 10.5 40 27', card: false },
	{ name: 'Apple Pay', Icon: ApplePayIcon, viewBox: '0 8.5 32 15', card: false },
];

// Card size: 48×30, the shape of a payment card.
const CARD = 'h-7.5 w-12 rounded-xs';

export default function Footer() {
	const { t } = useTranslation();
	const services = t('site.consulting.services.items', { returnObjects: true }) as { title: string }[];
	const badges = t('site.footer.badges', { returnObjects: true }) as string[];

	return (
		<footer className="site-footer">
			<div className="container">
				<div className="footer-grid">
					<div className="footer-brand">
						<img src="/assets/img/logo-mark.png" alt={t('common.appName')} />
						<p>{t('site.footer.about')}</p>
						<div className="footer-badges">
							{badges.map((b) => (
								<span key={b} className="fbadge">
									{b}
								</span>
							))}
						</div>
						<ul className="footer-contact">
							<li>
								<span className="fc-lbl">{t('site.footer.labels.address')}</span>
								{t('site.contact.addressValue')}
							</li>
							<li>
								<span className="fc-lbl">{t('site.footer.labels.email')}</span>
								<a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
							</li>
							<li>
								<span className="fc-lbl">{t('site.footer.labels.phone')}</span>
								{CONTACT.phones.map((phone, i) => (
									<span key={phone}>
										{i > 0 && ' · '}
										<a href={`tel:+${phone}`} dir="ltr">
											+{phone}
										</a>
									</span>
								))}
							</li>
							<li>
								<span className="fc-lbl">{t('site.footer.labels.cr')}</span>
								{t('site.footer.crValue', { cr: CONTACT.cr })}
							</li>
							<li>
								<a href={CONTACT.website} target="_blank" rel="noopener noreferrer">
									rnec.sa
								</a>
								{Object.entries(CONTACT.social).map(([name, url]) => (
									<span key={name}>
										{' · '}
										<a href={url} target="_blank" rel="noopener noreferrer">
											{name}
										</a>
									</span>
								))}
							</li>
						</ul>
						<ul className="mt-4 flex flex-wrap gap-2" aria-label={t('site.footer.payments')}>
							{PAYMENT_METHODS.map(({ name, Icon, viewBox, card }) => (
								<li key={name} title={name} className="mb-0">
									{card ? (
										<Icon role="img" aria-label={name} viewBox={viewBox} className={`${CARD} text-white`} />
									) : (
										<span
											role="img"
											aria-label={name}
											className={`${CARD} grid place-items-center bg-white text-primary-dark`}>
											<Icon aria-hidden viewBox={viewBox} strokeWidth={2.5} className="h-4 w-9" />
										</span>
									)}
								</li>
							))}
						</ul>
					</div>
					<div>
						<h4>{t('site.footer.learn')}</h4>
						<ul>
							<li>
								<Link to={paths.courses}>{t('site.footer.allPrograms')}</Link>
							</li>
							<li>
								<Link to={`${paths.courses}?price=free`}>{t('nav.freePrograms')}</Link>
							</li>
							<li>
								<Link to={paths.profile}>{t('nav.profile')}</Link>
							</li>
							<li>
								<Link to={paths.verify}>{t('nav.verify')}</Link>
							</li>
						</ul>
					</div>
					<div>
						<h4>{t('site.footer.services')}</h4>
						<ul>
							{services.slice(0, 5).map((s) => (
								<li key={s.title}>
									<Link to={`${paths.services}#services`}>{s.title}</Link>
								</li>
							))}
						</ul>
					</div>
					<div>
						<h4>{t('site.footer.platform')}</h4>
						<ul>
							<li>
								<Link to={paths.about}>{t('nav.about')}</Link>
							</li>
							<li>
								<Link to={paths.services}>{t('nav.services')}</Link>
							</li>
							<li>
								<Link to={paths.clients}>{t('nav.clients')}</Link>
							</li>
							<li>
								<Link to={paths.contact}>{t('nav.contact')}</Link>
							</li>
							<li>
								<Link to={paths.privacy}>{t('site.footer.privacyFull')}</Link>
							</li>
						</ul>
					</div>
				</div>
				<div className="footer-bottom">
					<span>
						© {new Date().getFullYear()} {t('site.footer.rights')} · {t('site.footer.crValue', { cr: CONTACT.cr })}
					</span>
					<span className="fb-links">
						<Link to={paths.privacy}>{t('site.footer.privacy')}</Link>
						<Link to={paths.contact}>{t('site.footer.help')}</Link>
						<span>{t('site.contact.addressValue')}</span>
					</span>
				</div>
			</div>
		</footer>
	);
}
