import { NavLink, useLocation } from 'react-router-dom';
import { getAllDepartments } from '../../data/questions';
import { useChecklistStore } from '../../store/useChecklistStore';

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const location = useLocation();
  const { getDepartmentProgress } = useChecklistStore();
  const departments = getAllDepartments();

  return (
    <div className="min-h-screen bg-wheat">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <header className="text-center mb-6 md:mb-8">
          <div className="flex items-center justify-center gap-3 md:gap-4 mb-3">
            <img
              src="/SEA_Logomark_WhiteBG.png"
              alt="Sustainable Entertainment Alliance"
              className="h-12 w-12 md:h-16 md:w-16"
            />
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-sea-green">
              PEACH Checklist
            </h1>
          </div>
          <p className="text-sm md:text-base text-sea-green-shadow px-2">
            <span className="font-bold">P</span>roduction <span className="font-bold">E</span>nvironmental <span className="font-bold">A</span>ction <span className="font-bold">CH</span>ecklist
          </p>
        </header>

        {/* Main Navigation Tabs */}
        <div className="flex justify-center mb-6 md:mb-8">
          <div className="inline-flex rounded-lg border border-sea-green/20 bg-white p-1 flex-wrap gap-1 max-w-full">
            <NavLink
              to="/production-info"
              className={({ isActive }) => `
                px-3 py-1.5 md:px-6 md:py-2 rounded-md text-sm md:text-base font-medium transition-all
                ${isActive
                  ? 'bg-sea-bright-green text-sea-green shadow-sm'
                  : 'text-sea-green hover:bg-sea-green/10'
                }
              `}
            >
              <span className="hidden sm:inline">Production </span>Info
            </NavLink>
            <NavLink
              to="/dashboard"
              className={({ isActive }) => `
                px-3 py-1.5 md:px-6 md:py-2 rounded-md text-sm md:text-base font-medium transition-all
                ${isActive
                  ? 'bg-sea-bright-green text-sea-green shadow-sm'
                  : 'text-sea-green hover:bg-sea-green/10'
                }
              `}
            >
              📊 <span className="hidden sm:inline">Dashboard</span>
            </NavLink>
            <NavLink
              to="/export"
              className={({ isActive }) => `
                px-3 py-1.5 md:px-6 md:py-2 rounded-md text-sm md:text-base font-medium transition-all
                ${isActive
                  ? 'bg-sea-green text-white shadow-sm'
                  : 'text-sea-green hover:bg-sea-green/10'
                }
              `}
            >
              📄 <span className="hidden sm:inline">Export</span>
            </NavLink>
          </div>
        </div>

        {/* Department Tabs */}
        {!location.pathname.startsWith('/production-info') && !location.pathname.startsWith('/export') && (
          <div className="flex justify-center mb-6">
            <div className="inline-flex rounded-lg border border-sea-green/20 bg-white p-1 flex-wrap gap-1 max-w-full overflow-x-auto">
              {departments.map(dept => {
                const isActive = location.pathname === `/department/${dept}`;
                const progress = getDepartmentProgress(dept as any);
                const completionPct = progress.totalQuestions > 0
                  ? Math.round((progress.answeredQuestions / progress.totalQuestions) * 100)
                  : 0;

                return (
                  <NavLink
                    key={dept}
                    to={`/department/${dept}`}
                    className={`
                      flex flex-col px-2 md:px-3 py-1.5 md:py-2 rounded-md text-xs md:text-sm font-medium transition-all whitespace-nowrap
                      ${isActive
                        ? 'bg-sea-bright-green text-sea-green shadow-sm'
                        : 'text-sea-green hover:bg-sea-green/10'
                      }
                    `}
                  >
                    <span className="font-semibold">{dept}</span>
                    <span className="text-xs opacity-75 mt-0.5">
                      {progress.answeredQuestions}/{progress.totalQuestions} • {completionPct}%
                    </span>
                  </NavLink>
                );
              })}
            </div>
          </div>
        )}

        {/* Main Content */}
        <main>
          {children}
        </main>

        {/* Footer */}
        <footer className="text-center mt-16 text-sea-green-shadow text-sm">
          <p className="font-medium text-sea-green">PEACH v2.0</p>
          <p className="mt-2">Sustainable Entertainment Alliance</p>
        </footer>
      </div>
    </div>
  );
}
