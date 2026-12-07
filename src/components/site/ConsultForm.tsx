import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { paths } from '@/routes/paths';
import { sendContactMessage } from '../../api';
import { consultSchema, type ConsultFormValues } from '../../schemas/consult.schema';

const EMPTY: ConsultFormValues = {
	name: '',
	phone: '',
	email: '',
	message: '',
	website: '',
	org: '',
	sector: '',
	service: '',
};

// "Request a consultation" form. It goes through the same endpoint as the
// contact page; the organization, sector and service are written at the top
// of the message. `service` pre-selects a service (the "request this service"
// buttons above the form).
export default function ConsultForm({ service }: { service: string }) {
	const { t } = useTranslation();
	const services = t('site.consulting.services.items', { returnObjects: true }) as { title: string }[];
	const sectors = t('site.consulting.sectors.items', { returnObjects: true }) as string[];

	const {
		register,
		handleSubmit,
		reset,
		setValue,
		formState: { errors, isSubmitting },
	} = useForm<ConsultFormValues>({
		mode: 'onTouched',
		resolver: zodResolver(consultSchema),
		defaultValues: EMPTY,
	});

	useEffect(() => {
		if (service) setValue('service', service);
	}, [service, setValue]);

	const onSubmit = async (values: ConsultFormValues) => {
		if (values.website) return; // bots fill the hidden field
		const lines = [
			`${t('site.consulting.form.subject')}`,
			values.org && `${t('site.contact.messageLines.org')}: ${values.org}`,
			values.sector && `${t('site.contact.messageLines.sector')}: ${values.sector}`,
			values.service && `${t('site.contact.messageLines.service')}: ${values.service}`,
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

	return (
		<form className="cs-form" onSubmit={handleSubmit(onSubmit)} noValidate>
			<h3>{t('site.consulting.form.title')}</h3>
			{/* Honeypot: hidden from people */}
			<input type="text" tabIndex={-1} autoComplete="off" className="hidden" {...register('website')} />
			<div className="form-grid-2">
				<div className="form-row">
					<label htmlFor="cq-name">{t('site.consulting.form.name')}</label>
					<input
						type="text"
						id="cq-name"
						autoComplete="name"
						placeholder={t('site.consulting.form.namePh')}
						aria-invalid={errors.name ? true : undefined}
						{...register('name')}
					/>
					{err(errors.name?.message)}
				</div>
				<div className="form-row">
					<label htmlFor="cq-org">{t('site.consulting.form.org')}</label>
					<input
						type="text"
						id="cq-org"
						autoComplete="organization"
						placeholder={t('site.consulting.form.orgPh')}
						{...register('org')}
					/>
				</div>
			</div>
			<div className="form-grid-2">
				<div className="form-row">
					<label htmlFor="cq-email">{t('site.consulting.form.email')}</label>
					<input
						type="email"
						id="cq-email"
						dir="ltr"
						autoComplete="email"
						placeholder="name@company.sa"
						aria-invalid={errors.email ? true : undefined}
						{...register('email')}
					/>
					{err(errors.email?.message)}
				</div>
				<div className="form-row">
					<label htmlFor="cq-phone">{t('site.consulting.form.phone')}</label>
					<input
						type="tel"
						id="cq-phone"
						dir="ltr"
						autoComplete="tel"
						placeholder="05XXXXXXXX"
						aria-invalid={errors.phone ? true : undefined}
						{...register('phone')}
					/>
					{err(errors.phone?.message)}
				</div>
			</div>
			<div className="form-grid-2">
				<div className="form-row">
					<label htmlFor="cq-sector">{t('site.consulting.form.sector')}</label>
					<select id="cq-sector" {...register('sector')}>
						<option value="">{t('site.consulting.form.choose')}</option>
						{sectors.map((s) => (
							<option key={s}>{s}</option>
						))}
					</select>
				</div>
				<div className="form-row">
					<label htmlFor="cq-service">{t('site.consulting.form.service')}</label>
					<select id="cq-service" {...register('service')}>
						<option value="">{t('site.consulting.form.choose')}</option>
						{services.map((s) => (
							<option key={s.title}>{s.title}</option>
						))}
					</select>
				</div>
			</div>
			<div className="form-row">
				<label htmlFor="cq-message">{t('site.consulting.form.message')}</label>
				<textarea
					id="cq-message"
					rows={4}
					placeholder={t('site.consulting.form.messagePh')}
					aria-invalid={errors.message ? true : undefined}
					{...register('message')}
				/>
				{err(errors.message?.message)}
			</div>
			<p className="small muted">
				{t('site.consulting.form.agree')} <Link to={paths.privacy}>{t('site.footer.privacyFull')}</Link>.
			</p>
			<button className="cs-btn gold cs-wide" type="submit" disabled={isSubmitting}>
				{isSubmitting ? t('site.consulting.form.sending') : t('site.consulting.form.submit')}
			</button>
		</form>
	);
}
