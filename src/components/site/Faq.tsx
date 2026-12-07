import { useState } from 'react';
import { useTranslation } from 'react-i18next';

export interface FaqEntry {
	q: string;
	a: string;
}

// Question rows that open one answer at a time. `numbered` numbers the
// questions instead of showing a question mark.
export default function Faq({ items, numbered = false }: { items: FaqEntry[]; numbered?: boolean }) {
	const { i18n } = useTranslation();
	const [open, setOpen] = useState<number | null>(null);
	const mark = i18n.dir() === 'rtl' ? '؟' : '?';
	return (
		<>
			{items.map((item, i) => {
				const expanded = open === i;
				return (
					<div key={item.q} className="faq-item">
						<button
							type="button"
							className="faq-q"
							aria-expanded={expanded}
							onClick={() => setOpen(expanded ? null : i)}>
							<span className="qmark">{numbered ? i + 1 : mark}</span>
							{item.q}
							<span className="car" aria-hidden>
								▾
							</span>
						</button>
						<div className={expanded ? 'faq-a open' : 'faq-a'}>{item.a}</div>
					</div>
				);
			})}
		</>
	);
}
