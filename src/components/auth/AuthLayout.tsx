import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

type Side = 'login' | 'register' | 'recover' | 'verify';

// Two halves: a green panel with what the account gives you, and the form.
// The green panel is hidden on small screens (design.css).
export default function AuthLayout({ side, children }: { side: Side; children: ReactNode }) {
	const { t } = useTranslation();
	const items = t(`auth.side.${side}.items`, { returnObjects: true }) as string[];
	return (
		<div className="auth-wrap">
			<aside className="auth-side">
				<h2>{t(`auth.side.${side}.title`)}</h2>
				<p>{t(`auth.side.${side}.text`)}</p>
				<ul>
					{items.map((item) => (
						<li key={item}>{item}</li>
					))}
				</ul>
				{side === 'register' && (
					<p className="small" style={{ color: '#bfd3c6', marginTop: 22 }}>
						{t('auth.side.register.note')}
					</p>
				)}
			</aside>
			<div className="auth-form-wrap">
				<div className="auth-form">{children}</div>
			</div>
		</div>
	);
}
