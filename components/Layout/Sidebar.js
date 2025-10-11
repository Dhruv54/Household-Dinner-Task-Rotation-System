import Link from 'next/link';
import { useRouter } from 'next/router';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  ChefHat,
  Calendar,
  FileText,
  Users,
  Settings,
  X,
} from 'lucide-react';

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Recipes', href: '/recipes', icon: ChefHat },
  { name: 'Rotation', href: '/rotation', icon: Calendar },
  { name: 'Reports', href: '/reports', icon: FileText },
  { name: 'Users', href: '/users', icon: Users },
  { name: 'Settings', href: '/settings', icon: Settings },
];

export default function Sidebar({ onClose }) {
  const router = useRouter();

  return (
    <div className="flex h-full flex-col bg-primary-900">
      {/* Logo */}
      <div className="flex h-16 items-center justify-between px-4">
        <Link href="/">
          <span className="text-2xl font-bold text-white">
            DinnerRotation
          </span>
        </Link>
        {onClose && (
          <button
            onClick={onClose}
            className="text-white hover:text-gray-200 lg:hidden"
          >
            <X className="h-6 w-6" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-2 py-4">
        {navigation.map(item => {
          const isActive = router.pathname === item.href;
          const Icon = item.icon;

          return (
            <Link key={item.name} href={item.href}>
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`
                  group flex items-center px-3 py-2 text-sm font-medium rounded-md
                  ${
                    isActive
                      ? 'bg-primary-800 text-white'
                      : 'text-primary-100 hover:bg-primary-800 hover:text-white'
                  }
                `}
              >
                <Icon
                  className={`
                    mr-3 h-5 w-5 flex-shrink-0
                    ${
                      isActive
                        ? 'text-white'
                        : 'text-primary-300 group-hover:text-white'
                    }
                  `}
                />
                {item.name}
              </motion.div>
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="flex-shrink-0 border-t border-primary-800 p-4">
        <p className="text-center text-xs text-primary-300">
          © 2024 DinnerRotation
        </p>
      </div>
    </div>
  );
}

