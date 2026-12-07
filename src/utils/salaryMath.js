export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const CURRENCIES = {
  INR: { code: 'INR', symbol: '₹', locale: 'en-IN', label: 'INR (₹)' },
  USD: { code: 'USD', symbol: '$', locale: 'en-US', label: 'USD ($)' },
  EUR: { code: 'EUR', symbol: '€', locale: 'en-IE', label: 'EUR (€)' },
  GBP: { code: 'GBP', symbol: '£', locale: 'en-GB', label: 'GBP (£)' },
};

export function getMonthKey(year, monthIndex) {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
}

export function getDateKey(year, monthIndex, day) {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function getSecondAndFourthSaturdays(year, monthIndex) {
  const daysInMonth = getDaysInMonth(year, monthIndex);
  const saturdays = [];
  for (let d = 1; d <= daysInMonth; d += 1) {
    if (new Date(year, monthIndex, d).getDay() === 6) {
      saturdays.push(getDateKey(year, monthIndex, d));
    }
  }
  const result = [];
  if (saturdays[1]) result.push(saturdays[1]);
  if (saturdays[3]) result.push(saturdays[3]);
  return result;
}

export function getDaysInMonth(year, monthIndex) {
  return new Date(year, monthIndex + 1, 0).getDate();
}

export function getFirstWeekday(year, monthIndex) {
  return new Date(year, monthIndex, 1).getDay();
}

export function isWeekendDay(year, monthIndex, day, weekendRule) {
  const dow = new Date(year, monthIndex, day).getDay();
  if (weekendRule === 'sun') return dow === 0;
  if (weekendRule === 'sat_sun') return dow === 0 || dow === 6;
  return false;
}

export function formatMoney(amount, currencyCode = 'INR') {
  const cfg = CURRENCIES[currencyCode] || CURRENCIES.INR;
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat(cfg.locale, {
    style: 'currency',
    currency: cfg.code,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safe);
}

/**
 * Computes automated per-day pay, leave counts, deduction, and net salary.
 */
export function calculateSalaryBreakdown({
  monthlyIncome,
  year,
  monthIndex,
  monthLeaves = {},
  basisMode = 'calendar',
  weekendRule = 'sun',
  freePaidLeaves = 0,
}) {
  const totalDaysInMonth = getDaysInMonth(year, monthIndex);
  let weekendDaysCount = 0;
  let freeOffOnWorkingDays = 0;
  let fullLeaveCount = 0;
  let halfLeaveCount = 0;
  let paidMarkedCount = 0;
  let paidHalfCount = 0;
  let freeLeaveCount = 0;
  const markedDates = [];

  for (let d = 1; d <= totalDaysInMonth; d += 1) {
    const key = getDateKey(year, monthIndex, d);
    const type = monthLeaves[key];
    const isWeekend = isWeekendDay(year, monthIndex, d, weekendRule);

    if (isWeekend) {
      weekendDaysCount += 1;
    } else if (type === 'free') {
      freeOffOnWorkingDays += 1;
    }

    if (!type) continue;

    if (type === 'full') {
      fullLeaveCount += 1;
      markedDates.push({ dateKey: key, day: d, type, weight: 1 });
    } else if (type === 'half') {
      halfLeaveCount += 1;
      markedDates.push({ dateKey: key, day: d, type, weight: 0.5 });
    } else if (type === 'paid') {
      paidMarkedCount += 1;
      markedDates.push({ dateKey: key, day: d, type, weight: 0 });
    } else if (type === 'paid_half') {
      paidHalfCount += 1;
      markedDates.push({ dateKey: key, day: d, type, weight: 0 });
    } else if (type === 'free') {
      freeLeaveCount += 1;
      markedDates.push({ dateKey: key, day: d, type, weight: 0 });
    }
  }

  const totalOffDays = weekendDaysCount + freeOffOnWorkingDays;
  const workingDaysInMonth = Math.max(1, totalDaysInMonth - totalOffDays);
  const basisDays = basisMode === 'working' ? workingDaysInMonth : totalDaysInMonth;

  const income = Math.max(0, Number(monthlyIncome) || 0);
  const perDayPay = basisDays > 0 ? income / basisDays : 0;
  const perHourPay = perDayPay / 8;

  const totalUnpaidRaw = fullLeaveCount + halfLeaveCount * 0.5;
  const allowance = Math.max(0, Number(freePaidLeaves) || 0);
  const chargeableLeaveDays = Math.max(0, totalUnpaidRaw - allowance);
  const coveredByAllowance = Math.min(totalUnpaidRaw, allowance);

  const rawDeduction = chargeableLeaveDays * perDayPay;
  const totalDeduction = Math.min(income, rawDeduction);
  const netSalary = Math.max(0, income - totalDeduction);
  const attendedDays = Math.max(0, basisDays - totalUnpaidRaw);
  const workedDaysInMonth = Math.max(0, workingDaysInMonth - totalUnpaidRaw);
  const paidLeaveDaysTotal = paidMarkedCount + paidHalfCount * 0.5;
  const totalMarkedDays = totalUnpaidRaw + paidLeaveDaysTotal;
  const deductionPercent = income > 0 ? (totalDeduction / income) * 100 : 0;

  return {
    totalDaysInMonth,
    weekendDaysCount,
    freeOffOnWorkingDays,
    totalOffDays,
    workingDaysInMonth,
    workedDaysInMonth,
    basisDays,
    income,
    perDayPay,
    perHourPay,
    fullLeaveCount,
    halfLeaveCount,
    paidMarkedCount,
    paidHalfCount,
    paidLeaveDaysTotal,
    freeLeaveCount,
    totalUnpaidRaw,
    coveredByAllowance,
    chargeableLeaveDays,
    totalMarkedDays,
    totalDeduction,
    netSalary,
    attendedDays,
    deductionPercent,
    markedDates,
  };
}

