import { Navigate } from 'react-router-dom';
import { useCanAccess } from '../../utils/permissions.js';
import { ROUTES } from '../../utils/constants.js';

export default function SectionRoute({ section, children }) {
  const allowed = useCanAccess(section);
  if (!allowed) return <Navigate to={ROUTES.DASHBOARD} replace />;
  return children;
}
