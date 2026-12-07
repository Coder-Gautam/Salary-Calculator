import React, { useState } from 'react';
import {
  Wallet,
  TrendingDown,
  CalendarCheck2,
  Coins,
  Copy,
  Check,
  X,
  SlidersHorizontal,
} from 'lucide-react';
import { CURRENCIES, MONTH_NAMES, formatMoney } from '../utils/salaryMath';

const QUICK_SALARIES = [25000, 40000, 60000, 85000, 120000];

export default function SalaryPanel({
  year,
  monthIndex,
  monthlyIncomeInput,
  onMonthlyIncomeChange,
  currency,
  onCurrencyChange,
  basisMode,
  onBasisModeChange,
  weekendRule,
  onWeekendRuleChange,
  freePaidLeaves,
  onFreePaidLeavesChange,
  breakdown,
  onRemoveMarkedDate,
}) {
  const [copied, setCopied] = useState(false);

  const retentionPercent =
    breakdown.income > 0
      ? Math.max(0, Math.min(100, (breakdown.netSalary / breakdown.income) * 100))
      : 100;

  const handleCopySummary = async () => {
    const monthTitle = `${MONTH_NAMES[monthIndex]} ${year}`;
    const datesText =
      breakdown.markedDates.length > 0
        ? breakdown.markedDates
            .map((item) => `${item.day} ${MONTH_NAMES[monthIndex].slice(0, 3)} (${item.type})`)
            .join(', ')
        : 'None';

    const summary = [
      `Salary Summary — ${monthTitle}`,
      `Total Days: ${breakdown.totalDaysInMonth} | Total Working Days: ${breakdown.workingDaysInMonth} | Days Worked: ${breakdown.workedDaysInMonth}`,
      `Monthly Income: ${formatMoney(breakdown.income, currency)}`,
      `Per Day Rate (${breakdown.basisDays} ${basisMode === 'working' ? 'working' : 'calendar'} days): ${formatMoney(breakdown.perDayPay, currency)}`,
      `Leaves Marked: ${breakdown.totalUnpaidRaw} unpaid / ${breakdown.paidLeaveDaysTotal} paid / ${breakdown.freeLeaveCount} free (${datesText})`,
      `Total Deduction: -${formatMoney(breakdown.totalDeduction, currency)}`,
      `Net Payable Salary: ${formatMoney(breakdown.netSalary, currency)}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored if clipboard permission unavailable
    }
  };

  return (
    <section className="panel salary-panel" aria-label="Automated Salary Calculator">
      <div className="panel-header">
        <div className="month-title-group">
          <Wallet size={18} className="header-icon" />
          <div>
            <h2 className="panel-title">Salary Breakdown</h2>
            <p className="panel-subtitle">
              Auto-updates per day &amp; deductions as you mark leaves
            </p>
          </div>
        </div>

        <button
          type="button"
          className="pill-btn"
          onClick={handleCopySummary}
          title="Copy monthly salary summary"
        >
          {copied ? <Check size={14} /> : <Copy size={14} />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>

      {/* Income Input Card */}
      <div className="income-box">
        <div className="income-top-row">
          <label htmlFor="monthly-income-input" className="field-label">
            Total Monthly Income
          </label>
          <select
            aria-label="Currency"
            className="currency-select"
            value={currency}
            onChange={(e) => onCurrencyChange(e.target.value)}
          >
            {Object.values(CURRENCIES).map((c) => (
              <option key={c.code} value={c.code}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        <div className="income-input-wrap">
          <span className="currency-prefix">
            {(CURRENCIES[currency] || CURRENCIES.INR).symbol}
          </span>
          <input
            id="monthly-income-input"
            type="number"
            min="0"
            step="100"
            inputMode="decimal"
            placeholder="e.g. 50000"
            value={monthlyIncomeInput}
            onChange={(e) => onMonthlyIncomeChange(e.target.value)}
            className="income-input"
          />
        </div>

        <div className="quick-chips" aria-label="Quick salary presets">
          {QUICK_SALARIES.map((amt) => (
            <button
              key={amt}
              type="button"
              className={`chip-btn ${Number(monthlyIncomeInput) === amt ? 'is-selected' : ''}`}
              onClick={() => onMonthlyIncomeChange(String(amt))}
            >
              {(CURRENCIES[currency] || CURRENCIES.INR).symbol}
              {(amt / 1000).toFixed(0)}k
            </button>
          ))}
        </div>
      </div>

      {/* Smart Payroll Settings */}
      <div className="settings-box">
        <div className="settings-title-row">
          <SlidersHorizontal size={14} />
          <span>Calculation Rules</span>
        </div>

        <div className="settings-grid">
          <div className="setting-item">
            <span className="setting-label">Per-Day Basis</span>
            <div className="segmented-control">
              <button
                type="button"
                className={basisMode === 'calendar' ? 'is-active' : ''}
                onClick={() => onBasisModeChange('calendar')}
              >
                All Days ({breakdown.totalDaysInMonth})
              </button>
              <button
                type="button"
                className={basisMode === 'working' ? 'is-active' : ''}
                onClick={() => onBasisModeChange('working')}
              >
                Working ({breakdown.workingDaysInMonth})
              </button>
            </div>
          </div>

          <div className="setting-item">
            <span className="setting-label">Weekly Off</span>
            <div className="segmented-control">
              <button
                type="button"
                className={weekendRule === 'sun' ? 'is-active' : ''}
                onClick={() => onWeekendRuleChange('sun')}
              >
                Sun Only
              </button>
              <button
                type="button"
                className={weekendRule === 'sat_sun' ? 'is-active' : ''}
                onClick={() => onWeekendRuleChange('sat_sun')}
              >
                Sat &amp; Sun
              </button>
            </div>
          </div>

          <div className="setting-item">
            <label htmlFor="free-paid-leaves" className="setting-label">
              Monthly Free Paid Leaves
            </label>
            <div className="stepper-wrap">
              <button
                type="button"
                className="stepper-btn"
                onClick={() => onFreePaidLeavesChange(Math.max(0, freePaidLeaves - 0.5))}
                aria-label="Decrease free paid leaves"
              >
                -
              </button>
              <input
                id="free-paid-leaves"
                type="number"
                min="0"
                max="31"
                step="0.5"
                value={freePaidLeaves}
                onChange={(e) =>
                  onFreePaidLeavesChange(Math.max(0, Number(e.target.value) || 0))
                }
                className="stepper-input"
              />
              <button
                type="button"
                className="stepper-btn"
                onClick={() => onFreePaidLeavesChange(Math.min(31, freePaidLeaves + 0.5))}
                aria-label="Increase free paid leaves"
              >
                +
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Working Days Overview */}
      <div className="days-overview-grid" aria-label="Working days overview">
        <div className="day-stat-box">
          <span className="day-stat-label">Total Days</span>
          <strong className="day-stat-val">{breakdown.totalDaysInMonth}</strong>
          <span className="day-stat-sub">{MONTH_NAMES[monthIndex].slice(0, 3)} {year}</span>
        </div>
        <div className="day-stat-box is-working-highlight">
          <span className="day-stat-label">Total Working Days</span>
          <strong className="day-stat-val">{breakdown.workingDaysInMonth}</strong>
          <span className="day-stat-sub">
            {breakdown.totalOffDays} total off ({breakdown.weekendDaysCount} wknd
            {breakdown.freeOffOnWorkingDays > 0 ? ` + ${breakdown.freeOffOnWorkingDays} free` : ''})
          </span>
        </div>
        <div className="day-stat-box">
          <span className="day-stat-label">Days Worked</span>
          <strong className="day-stat-val">{breakdown.workedDaysInMonth}</strong>
          <span className="day-stat-sub">After {breakdown.totalUnpaidRaw}d leave</span>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-head">
            <Coins size={15} />
            <span>Per Day Earning</span>
          </div>
          <div className="metric-value">
            {formatMoney(breakdown.perDayPay, currency)}
          </div>
          <div className="metric-sub">
            {formatMoney(breakdown.perHourPay, currency)} / hr (8h) · {breakdown.basisDays}d basis
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-head">
            <CalendarCheck2 size={15} />
            <span>Leaves Marked</span>
          </div>
          <div className="metric-value">
            {breakdown.totalUnpaidRaw} {breakdown.totalUnpaidRaw === 1 ? 'Day' : 'Days'}
          </div>
          <div className="metric-sub">
            {breakdown.chargeableLeaveDays} deducted
            {breakdown.coveredByAllowance > 0
              ? ` · ${breakdown.coveredByAllowance} free`
              : ''}
            {breakdown.paidLeaveDaysTotal > 0 ? ` · ${breakdown.paidLeaveDaysTotal} PL` : ''}
            {breakdown.freeLeaveCount > 0 ? ` · ${breakdown.freeLeaveCount} FL` : ''}
          </div>
        </div>

        <div className="metric-card metric-deduction">
          <div className="metric-head">
            <TrendingDown size={15} />
            <span>Total Deduction</span>
          </div>
          <div className="metric-value">
            -{formatMoney(breakdown.totalDeduction, currency)}
          </div>
          <div className="metric-sub">
            {breakdown.deductionPercent.toFixed(1)}% of monthly income
          </div>
        </div>

        <div className="metric-card metric-net">
          <div className="metric-head">
            <Wallet size={15} />
            <span>Net Payable</span>
          </div>
          <div className="metric-value">
            {formatMoney(breakdown.netSalary, currency)}
          </div>
          <div className="metric-sub">
            {breakdown.attendedDays} / {breakdown.basisDays} paid days
          </div>
        </div>
      </div>

      {/* Retention Progress Bar */}
      <div className="retention-box">
        <div className="retention-labels">
          <span>Salary Retained</span>
          <span>{retentionPercent.toFixed(1)}%</span>
        </div>
        <div className="retention-track" role="progressbar" aria-valuenow={Math.round(retentionPercent)} aria-valuemin="0" aria-valuemax="100">
          <div className="retention-fill" style={{ width: `${retentionPercent}%` }} />
        </div>
        <p className="formula-note">
          {formatMoney(breakdown.income, currency)} ÷ {breakdown.basisDays} days ={' '}
          <strong>{formatMoney(breakdown.perDayPay, currency)}/day</strong>
          {breakdown.chargeableLeaveDays > 0
            ? ` · ${breakdown.chargeableLeaveDays}d × ${formatMoney(breakdown.perDayPay, currency)} = -${formatMoney(breakdown.totalDeduction, currency)}`
            : ' · No salary deduction'}
        </p>
      </div>

      {/* Marked Dates Pill List */}
      <div className="marked-dates-box">
        <div className="marked-dates-header">
          <span>Marked Dates ({breakdown.markedDates.length})</span>
        </div>
        {breakdown.markedDates.length === 0 ? (
          <p className="empty-marked-note">
            No leaves marked in {MONTH_NAMES[monthIndex]}. Tap dates on the calendar to add.
          </p>
        ) : (
          <div className="marked-pills">
            {breakdown.markedDates.map((item) => (
              <span key={item.dateKey} className={`date-pill pill-${item.type}`}>
                <span>
                  {item.day} {MONTH_NAMES[monthIndex].slice(0, 3)} ·{' '}
                  {item.type === 'free'
                    ? 'FL'
                    : item.type === 'full'
                      ? '1d'
                      : item.type === 'half'
                        ? '0.5d'
                        : item.type === 'paid_half'
                          ? 'PH'
                          : 'PL'}
                </span>
                <button
                  type="button"
                  onClick={() => onRemoveMarkedDate(item.dateKey)}
                  aria-label={`Remove leave on ${item.day} ${MONTH_NAMES[monthIndex]}`}
                >
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

