import type { InputHTMLAttributes } from 'react';
import { useTranslation } from 'react-i18next';

interface FormFieldProps extends InputHTMLAttributes<HTMLInputElement> {
	id: string;
	label: string;
	// Small grey line under the input.
	hint?: string;
	// Translation key coming from the zod schema.
	error?: string;
}

// Label + input + hint + error, styled by `.form-row` in the design.
export default function FormField({ id, label, hint, error, ...inputProps }: FormFieldProps) {
	const { t } = useTranslation();

	return (
		<div className="form-row">
			<label htmlFor={id}>{label}</label>
			<input id={id} aria-invalid={error ? true : undefined} {...inputProps} />
			{hint && <span className="hint">{hint}</span>}
			{error && (
				<span role="alert" className="err show">
					{t(error as never)}
				</span>
			)}
		</div>
	);
}
