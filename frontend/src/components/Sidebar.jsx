
import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  ListTodo,
  Clock3,
  CheckCircle2,
  Settings,
  Menu,
  X,
} from "lucide-react";

function Sidebar({ activeSection, onNavigate }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navigationItems = [
    { name: "Overview", icon: LayoutDashboard },
    { name: "All Tasks", icon: ListTodo },
    { name: "Active Tasks", icon: Clock3 },
    { name: "Completed", icon: CheckCircle2 },
  ];

  // Close mobile menu when switching to desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setIsMobileMenuOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Prevent background scrolling when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileMenuOpen]);

  const handleNavigation = (section) => {
    onNavigate(section);
    setIsMobileMenuOpen(false);
  };

  const navigationContent = (
    <>
      <nav className="flex-1 space-y-2">
        <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
          Workspace
        </p>

        {navigationItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.name;

          return (
            <button
              key={item.name}
              type="button"
              onClick={() => handleNavigation(item.name)}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                isActive
                  ? "bg-[#A02902] text-white"
                  : "text-gray-400 hover:bg-[#585755] hover:text-white"
              }`}
            >
              <Icon size={19} />
              {item.name}
            </button>
          );
        })}
      </nav>

      <div className="border-t border-gray-700 pt-5">
        <button
          type="button"
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-gray-400 hover:bg-[#585755] hover:text-white"
        >
          <Settings size={19} />
          Settings
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* MOBILE HEADER */}
      <header className="sticky top-0 z-40 flex items-center justify-between bg-[#090604] px-5 py-4 text-white shadow-md md:hidden">
        <div>
          <h2 className="text-xl font-bold">MichaelM Task Manager</h2>
          <p className="mt-1 text-xs text-gray-400">
            Stay organized. Stay productive.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsMobileMenuOpen(true)}
          aria-label="Open navigation menu"
          aria-expanded={isMobileMenuOpen}
          className="rounded-lg p-2 text-white transition hover:bg-[#585755]"
        >
          <Menu size={26} />
        </button>
      </header>

      {/* MOBILE SIDEBAR AND OVERLAY */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden">

          {/* Dark overlay */}
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setIsMobileMenuOpen(false)}
            className="absolute inset-0 h-full w-full bg-black/60"
          />

          {/* Sliding sidebar */}
          <aside
            id="mobile-navigation"
            className="absolute left-0 top-0 flex h-full w-64 max-w-[85vw] flex-col bg-[#090604] p-6 text-white shadow-2xl animate-[slideIn_300ms_ease-out]"
          >
            <div className="mb-12 flex items-start justify-between">
              <div>
                <h2 className="text-2xl font-bold">MichaelM Task Manager</h2>
                <p className="mt-1 text-xs text-gray-400">
                  Stay organized. Stay productive.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="rounded-lg p-2 text-gray-400 hover:bg-[#585755] hover:text-white"
              >
                <X size={22} />
              </button>
            </div>

            {navigationContent}
          </aside>
        </div>
      )}

      {/* DESKTOP SIDEBAR */}
      <aside className="hidden min-h-screen w-64 shrink-0 flex-col bg-[#090604] p-6 text-white md:flex">
        <div className="mb-12">
          <h2 className="text-2xl font-bold">MichaelM Task Manager</h2>
          <p className="mt-1 text-xs text-gray-400">
            Stay organized. Stay productive.
          </p>
        </div>

        {navigationContent}
      </aside>
    </>
  );
}

export default Sidebar;
