import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { paths } from '@/routes/paths';
import { ApiError } from '../api/client';
import { verifyCertificate } from '../api/certificates';
import CertificateCard from '../components/certificate/CertificateCard';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { Skeleton } from '../components/feedback/Skeleton';
import PageHead from '../components/site/PageHead';
import { useApiQuery } from '../hooks/useApiQuery';
import { usePageTitle } from '../hooks/usePageTitle';
import { useLocalize } from '../hooks/useLocalize';

// Public page: type a certificate code (or open /verify/<code>, the address
// printed on the certificate) and see whether it is genuine.
export default function VerifyCertificatePage() {
	const { t, i18n } = useTranslation();
	const { l, lang } = useLocalize();
	usePageTitle(t('certificate.title'));
	const { code = '' } = useParams();
	const navigate = useNavigate();
	const [input, setInput] = useState(code);

	const result = useApiQuery((signal) => verifyCertificate(code, signal), `certificate:${code}`, {
		enabled: code !== '',
	});

	const submit = (e: FormEvent) => {
		e.preventDefault();
		const value = input.trim();
		if (value) void navigate(paths.verifyCode(value));
	};

	const copyLink = async () => {
		try {
			await navigator.clipboard.writeText(window.location.href);
			toast.success(t('certificate.copied'));
		} catch {
			toast.error(window.location.href);
		}
	};

	const notFound = result.error instanceof ApiError && result.error.status === 404;
	const certificate = result.data;
	const features = t('certificate.features', { returnObjects: true }) as { title: string; text: string }[];

	return (
		<>
			<div className="print:hidden">
				<PageHead
					title={t('certificate.title')}
					sub={t('certificate.sub')}
					crumbs={[{ label: t('certificate.title') }]}
				/>
			</div>

			<section className="section tight print:hidden">
				<div className="container">
					<div className="verify-box">
						<form onSubmit={submit} noValidate>
							<div className="form-row">
								<label htmlFor="certificate-code">{t('certificate.codeLabel')}</label>
								<input
									type="text"
									id="certificate-code"
									dir="ltr"
									autoComplete="off"
									spellCheck={false}
									value={input}
									onChange={(e) => setInput(e.target.value)}
									placeholder={t('certificate.codePlaceholder')}
									style={{ textTransform: input ? 'uppercase' : undefined }}
								/>
								<span className="hint">{t('certificate.codeHint')}</span>
							</div>
							<button className="btn btn-primary btn-block" type="submit" disabled={!input.trim()}>
								{t('certificate.check')}
							</button>
						</form>

						{code !== '' && result.loading && !certificate && (
							<div role="status" aria-label={t('certificate.checking')} className="mt-4">
								<Skeleton className="h-24 w-full" />
							</div>
						)}
						{certificate && (
							<div className="verify-result ok" role="status">
								<h4 style={{ color: 'var(--brand-success)' }}>✓ {t('certificate.valid')}</h4>
								<p className="small mb-0">{t('certificate.validSub')}</p>
								<dl>
									<dt>{t('certificate.dl.holder')}</dt>
									<dd>
										{lang === 'ar' ? certificate.holderNameAr || certificate.holderName : certificate.holderName}
									</dd>
									<dt>{t('certificate.dl.course')}</dt>
									<dd>{l(certificate, 'courseTitle')}</dd>
									<dt>{t('certificate.dl.issued')}</dt>
									<dd>
										{new Intl.DateTimeFormat(i18n.language, { dateStyle: 'long' }).format(
											new Date(certificate.issuedAt)
										)}
									</dd>
									<dt>{t('certificate.dl.code')}</dt>
									<dd dir="ltr" className="text-start">
										{certificate.code}
									</dd>
								</dl>
							</div>
						)}
						{!certificate && notFound && (
							<div className="verify-result bad" role="alert">
								<h4 style={{ color: 'var(--brand-danger)' }}>✕ {t('certificate.notFound')}</h4>
							</div>
						)}
						{!certificate && result.error != null && !notFound && (
							<div className="mt-4">
								<ErrorBanner message={t('certificate.loadError')} />
							</div>
						)}
					</div>

					{!certificate && (
						<div className="grid grid-3 mt-8">
							{features.map((f, i) => (
								<div key={f.title} className="feature">
									<div className="fi">{i + 1}</div>
									<h3>{f.title}</h3>
									<p>{f.text}</p>
								</div>
							))}
						</div>
					)}
				</div>
			</section>

			{certificate && (
				<section className="cert-page">
					<div className="container">
						<CertificateCard certificate={certificate} />
						<div className="cert-actions">
							<button type="button" className="btn btn-primary" onClick={() => window.print()}>
								{t('certificate.print')}
							</button>
							<button type="button" className="btn btn-outline" onClick={() => void copyLink()}>
								{t('certificate.copyLink')}
							</button>
						</div>
						<p className="small muted center mt-4 print:hidden">{t('certificate.printHint')}</p>
					</div>
				</section>
			)}
		</>
	);
}
