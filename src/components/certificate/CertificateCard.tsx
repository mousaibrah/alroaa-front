import { useTranslation } from 'react-i18next';
import { paths } from '@/routes/paths';
import { CONTACT } from '../../data/site';
import type { Certificate } from '../../types/certificates';
import { useLocalize } from '../../hooks/useLocalize';

// "8 learning hours", or minutes for short programs (same wording as the course page).
function learningTime(seconds: number, t: (key: never, options?: object) => string): string {
	const minutes = Math.round(seconds / 60);
	return minutes < 60
		? t('courses.durationMinutes' as never, { value: Math.max(minutes, 1) })
		: t('courses.durationHours' as never, { value: Math.round(minutes / 6) / 10 });
}

// Gold ornament drawn in each corner of the certificate (the design's artwork);
// the bottom ones are mirrored by CSS.
function Corner({ position, flip }: { position: 'tl' | 'tr' | 'bl' | 'br'; flip: boolean }) {
	return (
		<svg className={`cert-corner ${position}`} viewBox="0 0 80 80" aria-hidden="true">
			{flip ? (
				<g fill="none" stroke="currentColor">
					<rect x="44" y="2" width="34" height="34" strokeWidth="2" />
					<rect x="51" y="9" width="20" height="20" strokeWidth="1.6" />
					<path d="M76 44 36 4M76 58 38 20" strokeWidth="1.3" />
					<g fill="currentColor">
						<rect x="69" y="3" width="8" height="8" />
						<rect x="46" y="26" width="8" height="8" />
					</g>
				</g>
			) : (
				<g fill="none" stroke="currentColor">
					<rect x="2" y="2" width="34" height="34" strokeWidth="2" />
					<rect x="9" y="9" width="20" height="20" strokeWidth="1.6" />
					<path d="M4 44 44 4M4 58 58 4" strokeWidth="1.3" />
					<g fill="currentColor">
						<rect x="3" y="3" width="8" height="8" />
						<rect x="26" y="26" width="8" height="8" />
					</g>
				</g>
			)}
		</svg>
	);
}

// The printable certificate. The `certificate-print` class is what the print
// stylesheet (index.css) keeps on the page.
export default function CertificateCard({ certificate }: { certificate: Certificate }) {
	const { t, i18n } = useTranslation();
	const { l, lang } = useLocalize();
	// The Arabic spelling is optional: fall back to the name as entered.
	const holder =
		lang === 'ar' ? certificate.holderNameAr || certificate.holderName : certificate.holderName;
	const date = new Intl.DateTimeFormat(i18n.language, { dateStyle: 'long' }).format(
		new Date(certificate.issuedAt)
	);
	const url = `${window.location.origin}${paths.verifyCode(certificate.code)}`;

	return (
		<article aria-label={t('certificate.heading')} className="cert-doc certificate-print">
			<div className="cd-inner">
				<div className="cd-gold">
					<Corner position="tl" flip={false} />
					<Corner position="tr" flip />
					<Corner position="bl" flip />
					<Corner position="br" flip={false} />
					<div className="cert-seal" role="img" aria-label={`${t('certificate.seal')} — ${t('certificate.sealDone')}`}>
						<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#1b2a22" strokeWidth="2.4" aria-hidden="true">
							<path d="m5 13 4 4L19 7" />
						</svg>
						{t('certificate.seal')}
						{t('certificate.sealEn') && <span dir="ltr">{t('certificate.sealEn')}</span>}
						{t('certificate.sealDone')}
					</div>

					<div className="cd-top">
						<img src="/assets/img/logo-mark.png" alt={t('common.appName')} />
						<div className="cd-type" dir="ltr">
							<b>{t('certificate.issuer')}</b>
							{t('certificate.number', { code: certificate.code, interpolation: { escapeValue: false } })}
						</div>
					</div>
					<h1>{t('certificate.heading')}</h1>
					<div className="cd-sub">CERTIFICATE OF COMPLETION</div>
					<p className="cd-text" style={{ marginBottom: 6 }}>
						{t('certificate.certifies')}
					</p>
					<div className="cd-name">{holder}</div>
					<p className="cd-text">{t('certificate.completed')}</p>
					<div className="cd-course">{l(certificate, 'courseTitle')}</div>
					<div
						style={{
							display: 'flex',
							justifyContent: 'center',
							gap: 36,
							flexWrap: 'wrap',
							fontSize: '0.82rem',
							color: '#55655c',
							marginBottom: 18,
						}}>
						<span>
							{t('certificate.hours')}:{' '}
							<b style={{ color: '#1a4330' }}>{learningTime(certificate.learningSeconds, t as never)}</b>
						</span>
						<span>
							{t('certificate.issued')}: <b style={{ color: '#1a4330' }}>{date}</b>
						</span>
					</div>
					<div className="cd-foot">
						<div className="sig">
							<b>{t('common.appName')}</b>
							{t('common.appTagline')}
							<div className="line" />
						</div>
						<div className="sig">
							<b>{t('certificate.signature')}</b>
							<span dir="ltr">CR {CONTACT.cr}</span>
							<div className="line" />
						</div>
					</div>
					<p className="small center break-all" style={{ color: '#7a8a80', margin: '14px 0 0', fontSize: '0.72rem' }}>
						{t('certificate.verifyAt', { url })}
					</p>
				</div>
			</div>
		</article>
	);
}
