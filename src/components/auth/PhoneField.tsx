import type { InputHTMLAttributes } from 'react';
import { useTranslation } from 'react-i18next';
import { COUNTRY_CODES, countryLabel } from '../../utils/phone';

interface PhoneFieldProps extends InputHTMLAttributes<HTMLInputElement> {
	id: string;
	label: string;
	countryCode: string;
	onCountryCodeChange: (code: string) => void;
	// Translation key coming from the zod schema.
	error?: string;
}

// Dialing code picker plus the number. Always left to right, also in Arabic,
// so the code stays in front of the number.
export default function PhoneField({
	id,
	label,
	countryCode,
	onCountryCodeChange,
	error,
	...inputProps
}: PhoneFieldProps) {
	const { t } = useTranslation();
	// Keep a stored code that is not in the list selectable.
	const codes: string[] = COUNTRY_CODES.map((c) => c.code);
	if (!codes.includes(countryCode)) codes.push(countryCode);

	return (
		<div className="form-row">
			<label htmlFor={id}>{label}</label>
			<div dir="ltr" className="flex gap-2">
				<select
					aria-label={t('phone.countryCode')}
					value={countryCode}
					onChange={(e) => onCountryCodeChange(e.target.value)}
					style={{ width: '8.5rem', flexShrink: 0 }}>
					{codes.map((code) => (
						<option key={code} value={code}>
							{countryLabel(code)}
						</option>
					))}
				</select>
				<input
					id={id}
					type="tel"
					inputMode="tel"
					autoComplete="tel-national"
					placeholder={countryCode === '+966' ? '05XXXXXXXX' : undefined}
					aria-invalid={error ? true : undefined}
					{...inputProps}
				/>
			</div>
			{error && (
				<span role="alert" className="err show">
					{t(error as never)}
				</span>
			)}
		</div>
	);
}
