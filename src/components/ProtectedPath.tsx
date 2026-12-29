import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '../store/store';

const ProtectedPath = () => {
  const { token } = useSelector((state: RootState) => state.auth);
  const previewMode =
    import.meta.env.DEV && new URLSearchParams(window.location.search).get('preview') === '1';

  return token || previewMode ? <Outlet /> : <Navigate to="/login" replace />;
};

export default ProtectedPath;
