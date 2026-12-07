import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

// Shown in the player area when the selected lesson can't be opened yet:
// either the visitor isn't enrolled, or the lesson is paid content.
export default function LessonGate({
	title,
	body,
	lessonTitle,
	children,
}: {
	title: string;
	body: string;
	lessonTitle: string;
	children?: ReactNode;
}) {
	const { t } = useTranslation();
	return (
		<div className="player motion-safe:animate-fade-in" style={{ aspectRatio: 'auto', minHeight: 320 }}>
			<span className="p-label">
				<span className="sr-only">{t('courses.locked')}: </span>
				🔒 {lessonTitle}
			</span>
			<div className="flex max-w-md flex-col items-center gap-3 px-6 py-14 text-center">
				<h2 className="text-white" style={{ margin: 0 }}>
					{title}
				</h2>
				<p className="small" style={{ color: '#cfe0d4', margin: 0 }}>
					{body}
				</p>
				{children}
			</div>
		</div>
	);
}
