import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Server, Settings, LogOut } from 'lucide-react';
import { logout, getSession } from '../../lib/auth';
import { hasPermission } from '../../lib/permissions';

const links = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard', permission: 'server.view' },
  { to: '/server', icon: Server, label: 'Server', permission: 'server.view' },
  { to: '/config', icon: Settings, label: 'Config', permission: 'config.read' }
];

export default function Sidebar() {
  const session = getSession();

  return (
    <aside className="w-64 bg-gray-900 border-r border-gray-800 flex flex-col h-screen">
      <div className="p-4 border-b border-gray-800">
        <h1 className="text-xl font-bold text-emerald-400">ArkAse</h1>
        <p className="text-xs text-gray-500 mt-1">{session?.displayName}</p>
      </div>

      <nav className="flex-1 p-2">
        {links.filter(l => hasPermission(l.permission)).map(link => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                isActive ? 'bg-emerald-600 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'
              }`
            }
          >
            <link.icon size={18} />
            {link.label}
          </NavLink>
        ))}
      </nav>

      <div className="p-2 border-t border-gray-800">
        <button
          onClick={logout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-400 hover:bg-gray-800 hover:text-red-400 w-full transition-colors"
        >
          <LogOut size={18} />
          Đăng xuất
        </button>
      </div>
    </aside>
  );
}
