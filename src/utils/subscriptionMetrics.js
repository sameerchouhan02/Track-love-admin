const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const QUARTER_LABELS = ['Q1 (Jan–Mar)', 'Q2 (Apr–Jun)', 'Q3 (Jul–Sep)', 'Q4 (Oct–Dec)'];

export const computeGrowthStats = (count, previousCount) => {
  const diff = count - previousCount;
  let growthPercent = 0;
  if (previousCount > 0) {
    growthPercent = Math.round((diff / previousCount) * 1000) / 10;
  } else if (count > 0) {
    growthPercent = 100;
  }
  return {
    count,
    previousCount,
    diff,
    growthPercent,
    trend: diff > 0 ? 'up' : diff < 0 ? 'down' : 'flat',
  };
};

export const normalizeFallbackActivations = (profiles = [], users = []) => {
  const uniqueMap = new Map();

  for (const profile of profiles) {
    const owner = profile.ownerId && typeof profile.ownerId === 'object' ? profile.ownerId : {};
    const paymentStatus = profile.paymentDetails?.status || profile.profilePayment?.status;
    const isPaid = paymentStatus === 'paid' || Boolean(owner.isCompanyPaymentCompleted);
    const isApproved =
      profile.status === 'approved' ||
      owner.companyProfileStatus === 'approved' ||
      owner.role === 'company';

    if (!isPaid && !isApproved) continue;

    const dedupeKey = String(owner._id || profile.ownerId || profile._id);
    if (uniqueMap.has(dedupeKey)) continue;

    const paidAt = profile.paymentDetails?.paidAt || profile.profilePayment?.paidAt || owner.subscription?.paidAt;
    const rawDate = paidAt || (profile.status === 'approved' ? profile.updatedAt || profile.createdAt : profile.createdAt);
    const parsedDate = rawDate ? new Date(rawDate) : null;

    uniqueMap.set(dedupeKey, {
      id: String(profile._id),
      ownerId: dedupeKey,
      companyName: profile.registeredCompanyName || owner.name || 'Unnamed Company',
      companyType: profile.companyType || 'Company',
      gstNumber: profile.gstNumber || '',
      ownerName: owner.name || 'N/A',
      ownerEmail: owner.email || '',
      ownerPhone: owner.phone || '',
      planName: isPaid ? 'Company Profile' : 'Verified Company',
      paymentStatus: isPaid ? 'paid' : (paymentStatus || 'unpaid'),
      transactionId:
        profile.paymentDetails?.transactionId ||
        profile.profilePayment?.paymentId ||
        owner.subscription?.paymentId ||
        '',
      approvalStatus: profile.status || 'pending',
      isPaid,
      isApproved,
      activatedAt: parsedDate && !Number.isNaN(parsedDate.getTime()) ? parsedDate.toISOString() : null,
    });
  }

  for (const user of users) {
    const isPaid = Boolean(user.isCompanyPaymentCompleted || user.subscription?.status === 'active');
    const isApproved =
      user.role === 'company' ||
      user.companyProfileStatus === 'approved' ||
      Boolean(user.companyVerifiedStatus);

    if (!isPaid && !isApproved) continue;

    const dedupeKey = String(user._id);
    if (uniqueMap.has(dedupeKey)) continue;

    const rawDate = user.subscription?.paidAt || user.createdAt;
    const parsedDate = rawDate ? new Date(rawDate) : null;

    uniqueMap.set(dedupeKey, {
      id: dedupeKey,
      ownerId: dedupeKey,
      companyName: user.name || 'Unnamed Company',
      companyType: 'Company',
      gstNumber: '',
      ownerName: user.name || 'N/A',
      ownerEmail: user.email || '',
      ownerPhone: user.phone || '',
      planName: user.subscription?.planName || (isPaid ? 'Company Profile' : 'Verified Company'),
      paymentStatus: isPaid ? 'paid' : 'unpaid',
      transactionId: user.subscription?.paymentId || user.subscription?.orderId || '',
      approvalStatus: user.companyProfileStatus || (isApproved ? 'approved' : 'pending'),
      isPaid,
      isApproved,
      activatedAt: parsedDate && !Number.isNaN(parsedDate.getTime()) ? parsedDate.toISOString() : null,
    });
  }

  return Array.from(uniqueMap.values()).sort((a, b) => {
    const timeA = a.activatedAt ? new Date(a.activatedAt).getTime() : 0;
    const timeB = b.activatedAt ? new Date(b.activatedAt).getTime() : 0;
    return timeB - timeA;
  });
};

export const buildSubscriptionAnalyticsFallback = (activations = [], selectedYear = new Date().getUTCFullYear()) => {
  const monthBuckets = new Map();
  const quarterBuckets = new Map();
  const yearBuckets = new Map();

  const addBucket = (map, key, item) => {
    const cur = map.get(key) || { total: 0, paidCount: 0, approvedCount: 0 };
    cur.total += 1;
    if (item.isPaid) cur.paidCount += 1;
    if (item.isApproved) cur.approvedCount += 1;
    map.set(key, cur);
  };

  for (const item of activations) {
    if (!item.activatedAt) continue;
    const d = new Date(item.activatedAt);
    const y = d.getUTCFullYear();
    const m = d.getUTCMonth() + 1;
    const q = Math.floor((m - 1) / 3) + 1;
    addBucket(monthBuckets, `${y}-${String(m).padStart(2, '0')}`, item);
    addBucket(quarterBuckets, `${y}-Q${q}`, item);
    addBucket(yearBuckets, y, item);
  }

  const monthlyBreakdown = MONTH_NAMES.map((shortLabel, idx) => {
    const month = idx + 1;
    const key = `${selectedYear}-${String(month).padStart(2, '0')}`;
    const prevY = month === 1 ? selectedYear - 1 : selectedYear;
    const prevM = month === 1 ? 12 : month - 1;
    const bucket = monthBuckets.get(key) || { total: 0, paidCount: 0, approvedCount: 0 };
    const prevBucket = monthBuckets.get(`${prevY}-${String(prevM).padStart(2, '0')}`) || { total: 0 };
    return {
      key,
      year: selectedYear,
      month,
      shortLabel,
      label: `${shortLabel} ${selectedYear}`,
      ...bucket,
      ...computeGrowthStats(bucket.total, prevBucket.total),
    };
  });

  const quarterlyBreakdown = [1, 2, 3, 4].map((quarter) => {
    const key = `${selectedYear}-Q${quarter}`;
    const prevY = quarter === 1 ? selectedYear - 1 : selectedYear;
    const prevQ = quarter === 1 ? 4 : quarter - 1;
    const bucket = quarterBuckets.get(key) || { total: 0, paidCount: 0, approvedCount: 0 };
    const prevBucket = quarterBuckets.get(`${prevY}-Q${prevQ}`) || { total: 0 };
    return {
      key,
      year: selectedYear,
      quarter,
      shortLabel: `Q${quarter}`,
      label: `${QUARTER_LABELS[quarter - 1]} ${selectedYear}`,
      ...bucket,
      ...computeGrowthStats(bucket.total, prevBucket.total),
    };
  });

  const sortedYears = Array.from(
    new Set([selectedYear, new Date().getUTCFullYear(), ...yearBuckets.keys()])
  ).sort((a, b) => a - b);

  const yearlyBreakdown = sortedYears.map((year) => {
    const bucket = yearBuckets.get(year) || { total: 0, paidCount: 0, approvedCount: 0 };
    const prevBucket = yearBuckets.get(year - 1) || { total: 0 };
    return {
      key: String(year),
      year,
      shortLabel: String(year),
      label: String(year),
      ...bucket,
      ...computeGrowthStats(bucket.total, prevBucket.total),
    };
  });

  const now = new Date();
  const curY = now.getUTCFullYear();
  const curM = now.getUTCMonth() + 1;
  const curQ = Math.floor((curM - 1) / 3) + 1;
  const prevMY = curM === 1 ? curY - 1 : curY;
  const prevMN = curM === 1 ? 12 : curM - 1;
  const prevQY = curQ === 1 ? curY - 1 : curY;
  const prevQN = curQ === 1 ? 4 : curQ - 1;

  return {
    selectedYear,
    summary: {
      totalUniqueActivations: activations.length,
      paidActivations: activations.filter((item) => item.isPaid).length,
      approvedCompanies: activations.filter((item) => item.isApproved).length,
      thisMonth: computeGrowthStats(
        (monthBuckets.get(`${curY}-${String(curM).padStart(2, '0')}`) || { total: 0 }).total,
        (monthBuckets.get(`${prevMY}-${String(prevMN).padStart(2, '0')}`) || { total: 0 }).total
      ),
      thisQuarter: computeGrowthStats(
        (quarterBuckets.get(`${curY}-Q${curQ}`) || { total: 0 }).total,
        (quarterBuckets.get(`${prevQY}-Q${prevQN}`) || { total: 0 }).total
      ),
      thisYear: computeGrowthStats(
        (yearBuckets.get(curY) || { total: 0 }).total,
        (yearBuckets.get(curY - 1) || { total: 0 }).total
      ),
    },
    availableYears: sortedYears.slice().reverse(),
    monthlyBreakdown,
    quarterlyBreakdown,
    yearlyBreakdown,
    activations,
  };
};

export const matchesActivationPeriod = (activatedAt, periodView, periodKey) => {
  if (!periodKey) return true;
  if (!activatedAt) return false;
  const date = new Date(activatedAt);
  if (Number.isNaN(date.getTime())) return false;

  const year = date.getUTCFullYear();
  const month = date.getUTCMonth() + 1;
  const quarter = Math.floor((month - 1) / 3) + 1;

  if (periodView === 'monthly') {
    return `${year}-${String(month).padStart(2, '0')}` === periodKey;
  }
  if (periodView === 'quarterly') {
    return `${year}-Q${quarter}` === periodKey;
  }
  if (periodView === 'yearly') {
    return String(year) === periodKey;
  }
  return true;
};
