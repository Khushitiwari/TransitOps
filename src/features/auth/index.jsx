import { Link } from 'react-router-dom';
import { ROUTES } from '../../utils/constants';
import { typography } from '../../utils/theme';

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100">
      <div className="rounded-xl bg-white p-8 shadow-sm">
        <h1 className={typography.pageTitle}>Login</h1>
        <p className={`mt-2 ${typography.body}`}>Authentication placeholder</p>
        <Link
          to={ROUTES.dashboard}
          className="mt-4 inline-block text-sm font-medium text-primary hover:text-primary-600"
        >
          Go to Dashboard →
        </Link>
      </div>
    </div>
  );
}
