import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { startExam } from '../api/attempts';
import { paths } from '@/routes/paths';

// Starts (or resumes) an exam and opens the attempt page.
export function useStartExam(examId: number) {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const [busy, setBusy] = useState(false);

	const start = async () => {
		setBusy(true);
		try {
			const attempt = await startExam(examId);
			void navigate(paths.attempt(attempt.id));
		} catch {
			toast.error(t('exam.startError'));
			setBusy(false);
		}
	};
	return { start, busy };
}
