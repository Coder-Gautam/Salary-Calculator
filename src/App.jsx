import React, { useEffect, useMemo, useState } from 'react';
import { Sparkles } from 'lucide-react';
import SmartCalendar from './components/SmartCalendar.jsx';
import SalaryPanel from './components/SalaryPanel.jsx';
import {
  calculateSalaryBreakdown,
  getMonthKey,
  getSecondAndFourthSaturdays,
} from './utils/salaryMath.js';

const STORAGE_KEY = 'smart_salary_calculator_v1';

function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function buildDefaultMonthLeaves(year, monthIndex) {
  const defaults = {};
  getSecondAndFourthSaturdays(year, monthIndex).forEach((key) => {
    defaults[key] = 'free';
  });
  return defaults;
}

export default function App() {
  const now = new Date();
  const saved = useMemo(() => loadSavedState(), []);

  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [monthlyIncomeInput, setMonthlyIncomeInput] = useState(
    saved?.monthlyIncomeInput ?? '50000'
  );
  const [currency, setCurrency] = useState(saved?.currency ?? 'INR');
  const [basisMode, setBasisMode] = useState(saved?.basisMode ?? 'calendar');
  const [weekendRule, setWeekendRule] = useState(saved?.weekendRule ?? 'sun');
  const [freePaidLeaves, setFreePaidLeaves] = useState(saved?.freePaidLeaves ?? 0);
  const [activeBrush, setActiveBrush] = useState('full');
  const [leavesByMonth, setLeavesByMonth] = useState(() => {
    const initial = saved?.leavesByMonth ? { ...saved.leavesByMonth } : {};
    const initialKey = getMonthKey(now.getFullYear(), now.getMonth());
    if (!Object.prototype.hasOwnProperty.call(initial, initialKey)) {
      initial[initialKey] = buildDefaultMonthLeaves(now.getFullYear(), now.getMonth());
    }
    return initial;
  });

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          monthlyIncomeInput,
          currency,
          basisMode,
          weekendRule,
          freePaidLeaves,
          leavesByMonth,
        })
      );
    } catch {
      // Ignore storage errors if quota/privacy mode blocks persistence
    }
  }, [
    monthlyIncomeInput,
    currency,
    basisMode,
    weekendRule,
    freePaidLeaves,
    leavesByMonth,
  ]);

  const monthKey = getMonthKey(viewYear, viewMonth);
  const monthLeaves = leavesByMonth[monthKey] || {};

  useEffect(() => {
    setLeavesByMonth((prev) => {
      if (Object.prototype.hasOwnProperty.call(prev, monthKey)) {
        return prev;
      }
      return {
        ...prev,
        [monthKey]: buildDefaultMonthLeaves(viewYear, viewMonth),
      };
    });
  }, [monthKey, viewYear, viewMonth]);

  const breakdown = useMemo(
    () =>
      calculateSalaryBreakdown({
        monthlyIncome: monthlyIncomeInput,
        year: viewYear,
        monthIndex: viewMonth,
        monthLeaves,
        basisMode,
        weekendRule,
        freePaidLeaves,
      }),
    [
      monthlyIncomeInput,
      viewYear,
      viewMonth,
      monthLeaves,
      basisMode,
      weekendRule,
      freePaidLeaves,
    ]
  );

  const handleToggleDate = (dateKey) => {
    setLeavesByMonth((prev) => {
      const currentMonth = { ...(prev[monthKey] || {}) };
      if (currentMonth[dateKey] === activeBrush) {
        delete currentMonth[dateKey];
      } else {
        currentMonth[dateKey] = activeBrush;
      }

      return { ...prev, [monthKey]: currentMonth };
    });
  };

  const handleRemoveMarkedDate = (dateKey) => {
    setLeavesByMonth((prev) => {
      const currentMonth = { ...(prev[monthKey] || {}) };
      delete currentMonth[dateKey];
      return { ...prev, [monthKey]: currentMonth };
    });
  };

  const handleClearMonth = () => {
    setLeavesByMonth((prev) => ({ ...prev, [monthKey]: {} }));
  };

  const secondFourthSats = useMemo(
    () => getSecondAndFourthSaturdays(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  const isSecondFourthSatActive =
    secondFourthSats.length > 0 &&
    secondFourthSats.every((key) => monthLeaves[key] === 'free');

  const handleToggleSecondFourthSat = () => {
    setLeavesByMonth((prev) => {
      const currentMonth = { ...(prev[monthKey] || {}) };
      if (isSecondFourthSatActive) {
        secondFourthSats.forEach((key) => {
          if (currentMonth[key] === 'free') {
            delete currentMonth[key];
          }
        });
      } else {
        secondFourthSats.forEach((key) => {
          currentMonth[key] = 'free';
        });
      }

      return { ...prev, [monthKey]: currentMonth };
    });
  };

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleJumpToday = () => {
    const today = new Date();
    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth());
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand-badge">
          <Sparkles size={15} />
          <span>Smart Payroll Workspace</span>
        </div>
        <h1 className="app-title">Salary &amp; Leave Calculator</h1>
        <p className="app-tagline">
          Mark your leaves directly on the calendar — per-day rate, deductions &amp; net pay update automatically.
        </p>
      </header>

      <main className="main-grid">
        <SmartCalendar
          year={viewYear}
          monthIndex={viewMonth}
          monthLeaves={monthLeaves}
          activeBrush={activeBrush}
          onBrushChange={setActiveBrush}
          onToggleDate={handleToggleDate}
          onPrevMonth={handlePrevMonth}
          onNextMonth={handleNextMonth}
          onJumpToday={handleJumpToday}
          onClearMonth={handleClearMonth}
          onToggleSecondFourthSat={handleToggleSecondFourthSat}
          isSecondFourthSatActive={isSecondFourthSatActive}
          weekendRule={weekendRule}
          breakdown={breakdown}
        />

        <SalaryPanel
          year={viewYear}
          monthIndex={viewMonth}
          monthlyIncomeInput={monthlyIncomeInput}
          onMonthlyIncomeChange={setMonthlyIncomeInput}
          currency={currency}
          onCurrencyChange={setCurrency}
          basisMode={basisMode}
          onBasisModeChange={setBasisMode}
          weekendRule={weekendRule}
          onWeekendRuleChange={setWeekendRule}
          freePaidLeaves={freePaidLeaves}
          onFreePaidLeavesChange={setFreePaidLeaves}
          breakdown={breakdown}
          onRemoveMarkedDate={handleRemoveMarkedDate}
        />
      </main>
    </div>
  );
}

