import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { createExam, deleteExam, listExams } from '../../api/admin';
import { useApiQuery } from '../../hooks/useApiQuery';
import { ListSkeleton } from '../feedback/skeletons';
import ExamBuilder from './ExamBuilder';
import SimpleSelect from '../common/SimpleSelect';
import { Badge } from '@/components/ui/badge';
import type { Section } from '../../types/courses';
import { ErrorBanner } from '../common/ErrorBanner';
import { errorMessage } from '../../utils/errors';
import { toast } from 'sonner';
import { useLocalize } from '../../hooks/useLocalize';

// What a new exam is attached to: the whole course (final exam) or a lesson.
const COURSE = 'course';

export default function ExamsTab({ courseId, sections }: { courseId: number; sections: Section[] }) {
	const { t } = useTranslation();
	const { l } = useLocalize();
	const {
		data: exams,
		error,
		loading,
		reload,
	} = useApiQuery((signal) => listExams(courseId, signal), `exams:${courseId}`);
	const [editingId, setEditingId] = useState<number | null>(null);
	const [title, setTitle] = useState({ en: '', ar: '' });
	const [target, setTarget] = useState<string>(COURSE);
	const [actionError, setActionError] = useState<string | null>(null);

	if (editingId !== null) {
		return (
			<ExamBuilder
				examId={editingId}
				onClose={() => {
					setEditingId(null);
					reload();
				}}
			/>
		);
	}

	const create = async (e: FormEvent) => {
		e.preventDefault();
		setActionError(null);
		try {
			const exam = await createExam(courseId, {
				titleEn: title.en.trim(),
				titleAr: title.ar.trim(),
				...(target !== COURSE ? { lessonId: Number(target) } : {}),
			});
			setTitle({ en: '', ar: '' });
			setTarget(COURSE);
			setEditingId(exam.id); // go straight into the builder
		} catch (err) {
			setActionError(errorMessage(err));
		}
	};

	const remove = async (id: number) => {
		if (!window.confirm(t('admin.exam.confirmDelete'))) return;
		setActionError(null);
		try {
			await deleteExam(id);
			toast.success(t('toast.deleted'));
			reload();
		} catch (err) {
			setActionError(errorMessage(err));
		}
	};

	// Lessons are numbered like the curriculum: "2.1" is section 2, lesson 1.
	const numbered = sections.flatMap((section, s) =>
		section.lessons.map((lesson, i) => ({ lesson, label: `${s + 1}.${i + 1} ${l(lesson, 'title')}` }))
	);
	const withExam = new Set(exams?.flatMap((e) => (e.lessonId !== null ? [e.lessonId] : [])) ?? []);
	const targets = [
		{ value: COURSE, label: t('admin.exam.attachCourse') },
		...numbered
			.filter(({ lesson }) => !withExam.has(lesson.id))
			.map(({ lesson, label }) => ({ value: String(lesson.id), label: t('admin.exam.attachLesson', { lesson: label }) })),
	];
	const lessonLabel = (lessonId: number) => numbered.find((n) => n.lesson.id === lessonId)?.label;

	return (
		<div className="space-y-4">
			<p className="text-sm text-muted-foreground">{t('admin.exam.kindsHint')}</p>
			<ErrorBanner message={actionError ?? (error ? errorMessage(error) : null)} />
			{loading && <ListSkeleton rows={2} />}
			{exams && exams.length === 0 && (
				<p className="text-sm text-muted-foreground">{t('admin.exam.empty')}</p>
			)}

			{exams && exams.length > 0 && (
				<Card className="py-0">
					<ul className="divide-y">
						{exams.map((exam) => (
							<li key={exam.id} className="flex items-center gap-3 px-4 py-3 text-sm">
								<div className="flex-1">
									<p className="flex flex-wrap items-center gap-2 font-medium text-foreground">
										{l(exam, 'title')}
										<Badge
											variant="secondary"
											className={exam.lessonId !== null ? 'bg-info-soft text-info-ink' : undefined}>
											{exam.lessonId !== null
												? t('admin.exam.lessonBadge', { lesson: lessonLabel(exam.lessonId) ?? '' })
												: t('admin.exam.courseBadge')}
										</Badge>
									</p>
									<p className="text-xs text-muted-foreground">
										{t('admin.exam.summary', {
											count: exam.questionCount,
											passing: exam.passingScore,
										})}
									</p>
								</div>
								<Button
									type="button"
									onClick={() => setEditingId(exam.id)}
									variant="outline"
									size="sm">
									{t('admin.edit')}
								</Button>
								<Button
									type="button"
									onClick={() => void remove(exam.id)}
									variant="destructive"
									size="sm">
									{t('admin.delete')}
								</Button>
							</li>
						))}
					</ul>
				</Card>
			)}

			<form onSubmit={(e) => void create(e)} className="flex flex-wrap gap-2 sm:flex-nowrap">
				<SimpleSelect
					aria-label={t('admin.exam.attachTo')}
					value={target}
					onValueChange={setTarget}
					options={targets}
					className="w-full sm:w-64"
				/>
				<Input
					required
					dir="ltr"
					maxLength={255}
					placeholder={`${t('admin.exam.newTitle')} (${t('common.english')})`}
					value={title.en}
					onChange={(e) => setTitle({ ...title, en: e.target.value })}
				/>
				<Input
					required
					dir="rtl"
					maxLength={255}
					placeholder={`${t('admin.exam.newTitle')} (${t('common.arabic')})`}
					value={title.ar}
					onChange={(e) => setTitle({ ...title, ar: e.target.value })}
				/>
				<Button type="submit">+ {t('admin.exam.create')}</Button>
			</form>
		</div>
	);
}
