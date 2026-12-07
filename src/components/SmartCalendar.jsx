import React from 'react';
import { ChevronLeft, ChevronRight, RotateCcw, Calendar as CalendarIcon } from 'lucide-react';
import {
  MONTH_NAMES,
  WEEKDAY_LABELS,
  getDateKey,
  getDaysInMonth,
  getFirstWeekday,
  isWeekendDay,
} from '../utils/salaryMath';

const LEAVE_BRUSHES = [
  { id: 'free', label: 'Free Leave', badge: 'FL', hint: 'Office free off (e.g. 2nd/4th Sat), 0 deduction' },
  { id: 'full', label: 'Full Leave', badge: '1d', hint: 'Deducts 1 full day' },
  { id: 'half', label: 'Half Day', badge: '0.5d', hint: 'Deducts half day' },
  { id: 'paid', label: 'Paid Leave', badge: 'PL', hint: 'Tracked paid leave, 0 deduction' },
  { id: 'paid_half', label: 'Paid Half-Day', badge: 'PH', hint: 'Tracked paid half-day, 0 deduction' },
];

export default function SmartCalendar({
  year,
  monthIndex,
  monthLeaves,
  activeBrush,
  onBrushChange,
  onToggleDate,
  onPrevMonth,
  onNextMonth,
  onJumpToday,
  onClearMonth,
  onToggleSecondFourthSat,
  isSecondFourthSatActive,
  weekendRule,
  breakdown,
}) {
  const daysInMonth = getDaysInMonth(year, monthIndex);
  const firstWeekday = getFirstWeekday(year, monthIndex);

  const now = new Date();
  const isCurrentMonth = now.getFullYear() === year && now.getMonth() === monthIndex;
  const todayDay = now.getDate();

  const leadingBlanks = Array.from({ length: firstWeekday }, (_, idx) => idx);
  const days = Array.from({ length: daysInMonth }, (_, idx) => idx + 1);
  const markedCount = Object.keys(monthLeaves || {}).length;

  return (
    <section className="panel calendar-panel" aria-label="Smart Leave Calendar">
      <div className="panel-header">
        <div className="month-title-group">
          <CalendarIcon size={18} className="header-icon" />
          <div>
            <h2 className="panel-title">
              {MONTH_NAMES[monthIndex]} {year}
            </h2>
            <p className="panel-subtitle">
              Click any date to mark or unmark leave
            </p>
          </div>
        </div>

        <div className="calendar-nav">
          <button
            type="button"
            className="icon-btn"
            onClick={onPrevMonth}
            aria-label="Previous month"
            title="Previous month"
          >
            <ChevronLeft size={17} />
          </button>
          <button
            type="button"
            className="pill-btn"
            onClick={onJumpToday}
            disabled={isCurrentMonth}
            title="Jump to current month"
          >
            Today
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={onNextMonth}
            aria-label="Next month"
            title="Next month"
          >
            <ChevronRight size={17} />
          </button>
          <button
            type="button"
            className="pill-btn subtle-danger"
            onClick={onClearMonth}
            disabled={markedCount === 0}
            title="Clear all leaves in this month"
          >
            <RotateCcw size={13} />
            <span>Clear</span>
          </button>
        </div>
      </div>

      <div className="brush-toolbar" role="group" aria-label="Leave marking mode">
        <span className="brush-label">Mark Mode:</span>
        <div className="brush-options">
          {LEAVE_BRUSHES.map((brush) => {
            const active = activeBrush === brush.id;
            return (
              <button
                key={brush.id}
                type="button"
                className={`brush-btn brush-${brush.id} ${active ? 'is-active' : ''}`}
                onClick={() => onBrushChange(brush.id)}
                title={brush.hint}
              >
                <span className="brush-dot" />
                <span>{brush.label}</span>
                <span className="brush-tag">{brush.badge}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="calendar-stats-bar" aria-label="Month working days summary">
        <span className="cal-stat-pill">
          Total Days: <strong>{breakdown.totalDaysInMonth}</strong>
        </span>
        <span className="cal-stat-pill is-highlight">
          Total Working Days: <strong>{breakdown.workingDaysInMonth}</strong>
        </span>
        <span className="cal-stat-pill">
          Total Off: <strong>{breakdown.totalOffDays}</strong>
        </span>
        <span className="cal-stat-pill">
          Worked: <strong>{breakdown.workedDaysInMonth}</strong>
        </span>
        <button
          type="button"
          className={`cal-quick-sat-btn ${isSecondFourthSatActive ? 'is-active' : ''}`}
          onClick={onToggleSecondFourthSat}
          title="Quick mark/unmark 2nd & 4th Saturdays as Free Leave"
        >
          <span>2nd &amp; 4th Sat: {isSecondFourthSatActive ? 'Free ✓' : 'Mark Free'}</span>
        </button>
      </div>

      <div className="calendar-grid-wrap">
        <div className="weekday-row" aria-hidden="true">
          {WEEKDAY_LABELS.map((dayName) => (
            <div key={dayName} className="weekday-cell">
              {dayName}
            </div>
          ))}
        </div>

        <div className="days-grid" role="grid">
          {leadingBlanks.map((blank) => (
            <div key={`blank-${blank}`} className="day-cell day-blank" aria-hidden="true" />
          ))}

          {days.map((day) => {
            const dateKey = getDateKey(year, monthIndex, day);
            const leaveType = monthLeaves[dateKey] || null;
            const isToday = isCurrentMonth && day === todayDay;
            const isWeekend = isWeekendDay(year, monthIndex, day, weekendRule);

            const statusLabel =
              leaveType === 'free'
                ? 'FL'
                : leaveType === 'full'
                  ? '1d'
                  : leaveType === 'half'
                    ? '0.5d'
                    : leaveType === 'paid'
                      ? 'PL'
                      : leaveType === 'paid_half'
                        ? 'PH'
                        : isWeekend
                          ? 'OFF'
                          : '';

            return (
              <button
                key={dateKey}
                type="button"
                onClick={() => onToggleDate(dateKey)}
                className={[
                  'day-cell',
                  'day-btn',
                  leaveType ? `leave-${leaveType}` : '',
                  isToday ? 'is-today' : '',
                  isWeekend && !leaveType ? 'is-weekend' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                aria-pressed={Boolean(leaveType)}
                aria-label={`${day} ${MONTH_NAMES[monthIndex]} ${year}${leaveType ? `, marked ${leaveType} leave` : ''
                  }`}
              >
                <span className="day-number">{day}</span>
                {statusLabel ? (
                  <span className="day-badge">{statusLabel}</span>
                ) : (
                  <span className="day-dot-placeholder" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="calendar-legend">
        <div className="legend-item">
          <span className="legend-swatch swatch-free" />
          <span>Free Leave (FL · 0 Deduct)</span>
        </div>
        <div className="legend-item">
          <span className="legend-swatch swatch-full" />
          <span>Full Leave (1d)</span>
        </div>
        <div className="legend-item">
          <span className="legend-swatch swatch-half" />
          <span>Half Day (0.5d)</span>
        </div>
        <div className="legend-item">
          <span className="legend-swatch swatch-paid" />
          <span>Paid Leave (PL · 0 Deduct)</span>
        </div>
        <div className="legend-item">
          <span className="legend-swatch swatch-paid_half" />
          <span>Paid Half-Day (PH · 0 Deduct)</span>
        </div>
        <div className="legend-item">
          <span className="legend-swatch swatch-weekend" />
          <span>Weekly Off</span>
        </div>
      </div>
    </section>
  );
}

