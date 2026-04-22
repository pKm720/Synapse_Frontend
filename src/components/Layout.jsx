import { Outlet, Link, useNavigate } from 'react-router-dom';
import { Network, Settings, LogOut, LayoutDashboard } from 'lucide-react';

export default function Layout() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('synapse_token');
    navigate('/login');
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-gray-50 text-gray-900 font-sans">
      {/* Left Sidebar */}
      <div className="w-16 flex flex-col items-center py-5 bg-white border-r border-gray-200 z-50 shrink-0">
        {/* Logo */}
        <div className="mb-8">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-md shadow-indigo-200">
            S
          </div>
        </div>

        {/* Nav Icons */}
        <nav className="flex-1 flex flex-col gap-1 w-full px-2">
          <Link
            to="/"
            title="Pipelines"
            className="p-3 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-colors flex items-center justify-center"
          >
            <LayoutDashboard size={22} />
          </Link>
          <Link
            to="/"
            title="Workflows"
            className="p-3 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-colors flex items-center justify-center"
          >
            <Network size={22} />
          </Link>
        </nav>

        {/* Bottom actions */}
        <div className="flex flex-col gap-1 w-full px-2">
          <button
            title="Settings"
            className="p-3 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl transition-colors flex items-center justify-center w-full"
          >
            <Settings size={22} />
          </button>
          <button
            onClick={handleLogout}
            title="Logout"
            className="p-3 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors flex items-center justify-center w-full"
          >
            <LogOut size={22} />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 h-full overflow-hidden relative">
        <Outlet />
      </div>
    </div>
  );
}
