import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { paths } from '@/routes/paths';
import { sendContactMessage } from '../api';
import PageHead from '../components/site/PageHead';
import { CONTACT } from '../data/site';
import { usePageTitle } from '../hooks/usePageTitle';
import { contactSchema, type ContactFormValues } from '../schemas/contact.schema';

const EMPTY: ContactFormValues = { name: '', phone: '', email: '', message: '', website: '' };

export default function ContactPage() {
	const { t } = useTranslation();
	usePageTitle(t('site.contact.pageTitle'));
	const types = t('site.contact.types', { returnObjects: true }) as string[];

	// Extra details the endpoint has no field for; written at the top of the message.
	const [type, setType] = useState(types[0] ?? '');
	const [who, setWho] = useState<'person' | 'org'>('person');
	const [org, setOrg] = useState('');
	const [subject, setSubject] = useState('');
	const [agree, setAgree] = useState(true);

	const {
		register,
		handleSubmit,
		reset,
		formState: { errors, isSubmitting },
	} = useForm<ContactFormValues>({
		mode: 'onTouched',
		resolver: zodResolver(contactSchema),
		defaultValues: EMPTY,
	});

	const onSubmit = async (values: ContactFormValues) => {
		if (values.website) return; // bots fill the hidden field
		const lines = [
			`${t('site.contact.messageLines.type')}: ${type}`,
			`${t('site.contact.messageLines.who')}: ${who === 'org' ? t('site.contact.whoOrg') : t('site.contact.whoPerson')}`,
			org.trim() && `${t('site.contact.messageLines.org')}: ${org.trim()}`,
			subject.trim() && `${t('site.contact.messageLines.subject')}: ${subject.trim()}`,
		].filter(Boolean);
		try {
			await sendContactMessage({
				fullName: values.name,
				phoneNumber: values.phone,
				email: values.email,
				message: `${lines.join('\n')}\n\n${values.message}`,
			});
			toast.success(t('site.contact.sent'));
			reset(EMPTY);
			setOrg('');
			setSubject('');
		} catch {
			toast.error(t('site.contact.errors.send'));
		}
	};

	const err = (message?: string) =>
		message && (
			<span role="alert" className="err show">
				{t(message as never)}
			</span>
		);

	const [phone1, phone2] = CONTACT.phones;
	const phoneLink = (n: string) => (
		<a href={`tel:+${n}`} dir="ltr" style={{ color: '#245a40' }}>
			+{n}
		</a>
	);

	return (
		<>
			<PageHead
				title={t('site.contact.title')}
				sub={t('site.contact.sub')}
				crumbs={[{ label: t('site.contact.title') }]}
			/>

			<section className="section tight">
				<div className="container grid items-start gap-[30px] lg:grid-cols-[1.2fr_0.8fr]">
					<form className="panel" onSubmit={handleSubmit(onSubmit)} noValidate>
						<h2>{t('site.contact.formTitle')}</h2>
						{/* Honeypot: hidden from people */}
						<input type="text" tabIndex={-1} autoComplete="off" className="hidden" {...register('website')} />

						<div className="form-row">
							<label htmlFor="c-type">{t('site.contact.type')}</label>
							<select id="c-type" value={type} onChange={(e) => setType(e.target.value)}>
								{types.map((item) => (
									<option key={item}>{item}</option>
								))}
							</select>
						</div>
						<fieldset style={{ border: 0, padding: 0, margin: '0 0 16px' }}>
							<legend className="mb-1.5 text-[0.86rem] font-semibold">{t('site.contact.who')}</legend>
							<div className="flex flex-wrap gap-4">
								<label className="check-inline" style={{ margin: 0 }}>
									<input type="radio" name="who" checked={who === 'person'} onChange={() => setWho('person')} />
									<span>{t('site.contact.whoPerson')}</span>
								</label>
								<label className="check-inline" style={{ margin: 0 }}>
									<input type="radio" name="who" checked={who === 'org'} onChange={() => setWho('org')} />
									<span>{t('site.contact.whoOrg')}</span>
								</label>
							</div>
						</fieldset>
						<div className="form-grid-2">
							<div className="form-row">
								<label htmlFor="c-name">{t('site.contact.form.name')}</label>
								<input
									type="text"
									id="c-name"
									autoComplete="name"
									placeholder={t('site.contact.form.namePh')}
									aria-invalid={errors.name ? true : undefined}
									{...register('name')}
								/>
								{err(errors.name?.message)}
							</div>
							<div className="form-row">
								<label htmlFor="c-email">{t('site.contact.form.email')}</label>
								<input
									type="email"
									id="c-email"
									dir="ltr"
									autoComplete="email"
									placeholder="name@example.com"
									aria-invalid={errors.email ? true : undefined}
									{...register('email')}
								/>
								{err(errors.email?.message)}
							</div>
						</div>
						<div className="form-grid-2">
							<div className="form-row">
								<label htmlFor="c-phone">{t('site.contact.form.phone')}</label>
								<input
									type="tel"
									id="c-phone"
									dir="ltr"
									autoComplete="tel"
									placeholder="05XXXXXXXX"
									aria-invalid={errors.phone ? true : undefined}
									{...register('phone')}
								/>
								{err(errors.phone?.message)}
							</div>
							<div className="form-row">
								<label htmlFor="c-org">{t('site.contact.org')}</label>
								<input
									type="text"
									id="c-org"
									autoComplete="organization"
									placeholder={t('site.contact.orgPh')}
									value={org}
									maxLength={200}
									onChange={(e) => setOrg(e.target.value)}
								/>
							</div>
						</div>
						<div className="form-row">
							<label htmlFor="c-subject">{t('site.contact.subject')}</label>
							<input
								type="text"
								id="c-subject"
								placeholder={t('site.contact.subjectPh')}
								value={subject}
								maxLength={200}
								onChange={(e) => setSubject(e.target.value)}
							/>
						</div>
						<div className="form-row">
							<label htmlFor="c-message">{t('site.contact.form.message')}</label>
							<textarea
								id="c-message"
								rows={5}
								placeholder={t('site.contact.form.messagePh')}
								aria-invalid={errors.message ? true : undefined}
								{...register('message')}
							/>
							{err(errors.message?.message)}
						</div>
						<label className="check-inline">
							<input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
							<span>
								{t('site.contact.agree')} <Link to={paths.privacy}>{t('site.footer.privacyFull')}</Link>.
							</span>
						</label>
						<button className="btn btn-primary btn-lg" type="submit" disabled={isSubmitting || !agree}>
							{isSubmitting ? t('site.contact.form.sending') : t('site.contact.form.send')}
						</button>
					</form>

					<aside>
						<div className="panel">
							<h3 style={{ marginTop: 0 }}>{t('site.contact.details')}</h3>
							<p className="small mb-1">
								<b>{t('site.contact.hq')}</b> {t('site.contact.addressValue')}
							</p>
							<p className="small mb-1">
								<b>{t('site.contact.emailLabel')}</b>
								<br />
								<a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
							</p>
							<p className="small mb-1">
								<b>{t('site.contact.phoneLabel')}</b>
								<br />
								{phoneLink(phone1)}
								<br />
								{phoneLink(phone2)}
								<br />
								{phoneLink(CONTACT.sales)} <span className="muted">· {t('site.contact.salesNote')}</span>
							</p>
							<p className="small mb-1">
								<b>{t('site.contact.crLabel')}</b> <bdi dir="ltr">{CONTACT.cr}</bdi>
							</p>
							<p className="small mb-1">
								<b>{t('site.contact.siteLabel')}</b>{' '}
								<a href={CONTACT.website} target="_blank" rel="noopener noreferrer">
									{CONTACT.website.replace(/^https?:\/\/|\/$/g, '')}
								</a>
							</p>
							<p className="small muted mb-0" style={{ marginTop: 10 }}>
								{t('site.contact.hours')}
							</p>
						</div>
						<div className="panel mt-4">
							<h3 style={{ marginTop: 0 }}>{t('site.contact.consultTitle')}</h3>
							<p className="small">{t('site.contact.consultText')}</p>
							<Link className="btn btn-outline btn-sm" to={paths.services}>
								{t('site.contact.consultButton')}
							</Link>
						</div>
						<div className="panel mt-4" style={{ background: '#fdf9ef', borderColor: '#e6dcc2' }}>
							<h3 style={{ marginTop: 0, color: '#7d6a38' }}>{t('site.contact.verifyTitle')}</h3>
							<p className="small">{t('site.contact.verifyText')}</p>
							<Link className="btn btn-ghost btn-sm" to={paths.verify}>
								{t('site.contact.verifyButton')}
							</Link>
						</div>
					</aside>
				</div>
			</section>
		</>
	);
}
