import { useEffect, useRef } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ROUTES } from '../../utils/constants.js';
import { useCanAccess } from '../../utils/permissions.js';

export default function RoleRoute({ section, children }) {
  const allowed = useCanAccess(section);
  const location = useLocation();
  const toasted = useRef(false);

  useEffect(() => {
    if (!allowed && !toasted.current) {
      toasted.current = true;
      toast.error("You don't have access to this section");
    }
    if (allowed) toasted.current = false;
  }, [allowed, location.pathname]);

  if (!allowed) return <Navigate to={ROUTES.DASHBOARD} replace />;
  return children;
}
