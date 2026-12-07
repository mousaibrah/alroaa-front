import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { paths } from '@/routes/paths';
import { useAuth } from '../../auth/useAuth';

// Dark green "start learning" band at the bottom of the site pages. Signed-in
// users already have an account, so they only get the programs button.
export default function Cta() {
	const { t } = useTranslation();
	const { isAuthenticated } = useAuth();
	return (
		<section className="section" style={{ paddingTop: 0 }}>
			<div className="container">
				<div className="cta-band">
					<div className="cb-in">
						<div>
							<h2>{t('site.cta.title')}</h2>
							<p>{t('site.cta.text')}</p>
						</div>
						<div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
							{!isAuthenticated && (
								<Link className="btn btn-gold btn-lg" to={paths.register}>
									{t('site.cta.register')}
								</Link>
							)}
							<Link className={isAuthenticated ? 'btn btn-gold btn-lg' : 'btn btn-light btn-lg'} to={paths.courses}>
								{t('site.cta.programs')}
							</Link>
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}

// "Does your organization need this?" card under a program, leading to the
// consultation form.
export function CtaConsult() {
	const { t, i18n } = useTranslation();
	return (
		<section className="cta-consult">
			<div className="container">
				<div className="cta-card">
					<div>
						<h3>{t('site.cta.consultTitle')}</h3>
						<p>{t('site.cta.consultText')}</p>
					</div>
					<Link className="btn btn-lg" to={`${paths.services}#contact-c`}>
						{t('site.cta.consultButton')} {i18n.dir() === 'rtl' ? '←' : '→'}
					</Link>
				</div>
			</div>
		</section>
	);
}
