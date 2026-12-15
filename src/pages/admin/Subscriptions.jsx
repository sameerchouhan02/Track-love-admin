import React, { useState, useEffect, useCallback } from 'react';
import {
  Building2,
  TrendingUp,
  TrendingDown,
  Minus,
  Calendar,
  CheckCircle2,
  RefreshCw,
  Search,
  Layers
} from 'lucide-react';
import { apiClient, adminApi } from '../../_config/api';
import {
  normalizeFallbackActivations,
  buildSubscriptionAnalyticsFallback,
  matchesActivationPeriod
} from '../../utils/subscriptionMetrics';

const VIEW_TABS = [
  { key: 'monthly', labelEn: 'Month-wise', labelHi: 'मासिक (Month-wise)' },
  { key: 'quarterly', labelEn: 'Quarterly', labelHi: 'तिमाही (Quarterly)' },
  { key: 'yearly', labelEn: 'Yearly', labelHi: 'वार्षिक (Yearly)' }
];

const renderGrowthIndicator = (stat, t) => {
  const diff = stat?.diff || 0;
  const pct = stat?.growthPercent || 0;
  const sign = diff > 0 ? '+' : '';
  const diffText = `${sign}${diff}`;
  const pctText = `${sign}${pct}%`;

  if (diff > 0) {
    return (
      <span className="stat-trend trend-up">
        <TrendingUp size={13} /> {diffText} ({pctText}) {t('improved', 'सुधार')}
      </span>
    );
  }
  if (diff < 0) {
    return (
      <span className="stat-trend" style={{ background: '#fee2e2', color: '#991b1b' }}>
        <TrendingDown size={13} /> {diffText} ({pctText})
      </span>
    );
  }
  return (
    <span className="stat-trend trend-neutral">
      <Minus size={13} /> 0 (0%) {t('vs prev', 'पिछले से')}
    </span>
  );
};

const Subscriptions = ({ isHindi }) => {
  const [periodView, setPeriodView] = useState('monthly'); // 'monthly', 'quarterly', 'yearly'
  const [selectedYear, setSelectedYear] = useState(() => new Date().getUTCFullYear());
  const [selectedPeriodKey, setSelectedPeriodKey] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const t = (en, hi) => (isHindi ? hi : en);

  const loadAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMsg('');

      try {
        const res = await adminApi.getSubscriptionsAnalytics({
          year: selectedYear,
          view: periodView
        });
        if (res.data?.success && res.data?.data) {
          setAnalytics(res.data.data);
          return;
        }
      } catch (err) {
        if (!/not found|404|Cannot GET/i.test(err?.message || '')) {
          throw err;
        }
      }

      // Fallback if remote server has not yet deployed /admin/subscriptions
      const [profilesRes, usersRes] = await Promise.all([
        apiClient.get('/admin/business-profiles'),
        adminApi.getUsers()
      ]);
      const profiles = profilesRes.data?.data || [];
      const users = usersRes.data?.data || [];
      const uniqueList = normalizeFallbackActivations(profiles, users);
      setAnalytics(buildSubscriptionAnalyticsFallback(uniqueList, selectedYear));
    } catch (err) {
      console.error('Subscriptions analytics request failed.');
      setErrorMsg(
        err?.message || (isHindi ? 'डेटा लोड करने में विफल।' : 'Failed to load company activation analytics.')
      );
    } finally {
      setLoading(false);
    }
  }, [selectedYear, periodView, isHindi]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const handleViewChange = (nextView) => {
    setPeriodView(nextView);
    setSelectedPeriodKey('');
  };

  const handleYearChange = (nextYear) => {
    setSelectedYear(Number(nextYear));
    setSelectedPeriodKey('');
  };

  const summary = analytics?.summary || {
    totalUniqueActivations: 0,
    paidActivations: 0,
    approvedCompanies: 0,
    thisMonth: { count: 0, previousCount: 0, diff: 0, growthPercent: 0, trend: 'flat' },
    thisQuarter: { count: 0, previousCount: 0, diff: 0, growthPercent: 0, trend: 'flat' },
    thisYear: { count: 0, previousCount: 0, diff: 0, growthPercent: 0, trend: 'flat' }
  };

  const availableYears = analytics?.availableYears?.length ? analytics.availableYears : [selectedYear];
  const breakdownRows =
    periodView === 'quarterly'
      ? (analytics?.quarterlyBreakdown || [])
      : periodView === 'yearly'
        ? (analytics?.yearlyBreakdown || [])
        : (analytics?.monthlyBreakdown || []);

  const maxBucketCount = Math.max(1, ...breakdownRows.map((row) => row.count || 0));
  const activationsList = analytics?.activations || [];

  const filteredActivations = activationsList.filter((item) => {
    const matchesPeriod = matchesActivationPeriod(item.activatedAt, periodView, selectedPeriodKey);
    const term = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !term ||
      (item.companyName && item.companyName.toLowerCase().includes(term)) ||
      (item.gstNumber && item.gstNumber.toLowerCase().includes(term)) ||
      (item.ownerName && item.ownerName.toLowerCase().includes(term)) ||
      (item.ownerEmail && item.ownerEmail.toLowerCase().includes(term)) ||
      (item.transactionId && item.transactionId.toLowerCase().includes(term));
    return matchesPeriod && matchesSearch;
  });

  const activePeriodLabel = breakdownRows.find((row) => row.key === selectedPeriodKey)?.label || '';

  return (
    <div className="content">
      {/* Page Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '20px' }}>
        <div>
          <h2 className="page-title" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Building2 size={26} color="#0284c7" />
            {t('Company Activations & Growth', 'कंपनी एक्टिवेशन और ग्रोथ')}
          </h2>
          <p className="page-subtitle" style={{ margin: '4px 0 0 0' }}>
            {t(
              'Unique activated companies, improvement over previous periods, and Month / Quarter / Year breakdowns.',
              'यूनिक सक्रिय कंपनियाँ, पिछले समय की तुलना में सुधार, और मासिक / तिमाही / वार्षिक विश्लेषण देखें।'
            )}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <select
            className="form-control"
            value={selectedYear}
            onChange={(e) => handleYearChange(e.target.value)}
            style={{ width: 'auto', padding: '8px 14px', fontSize: '13.5px', fontWeight: '600' }}
            disabled={loading}
          >
            {availableYears.map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={loadAnalytics}
            disabled={loading}
            style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <RefreshCw size={15} className={loading ? 'spin' : ''} />
            {t('Refresh', 'रिफ्रेश')}
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="card" style={{ padding: '16px 20px', marginBottom: '20px', borderLeft: '4px solid #ef4444', color: '#991b1b', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
          <span>{errorMsg}</span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={loadAnalytics}>
            {t('Try again', 'फिर से कोशिश करें')}
          </button>
        </div>
      )}

      {/* 4 Core Unique Activation & Growth Cards */}
      <div className="grid-4" style={{ marginBottom: '24px' }}>
        <div className="card stat-card" style={{ background: 'var(--primary-gradient)', color: 'white', border: 'none' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span style={{ fontSize: '12.5px', fontWeight: '600', color: 'rgba(255,255,255,0.85)', letterSpacing: '0.4px', textTransform: 'uppercase' }}>
              {t('Total Unique Activations', 'कुल यूनिक एक्टिवेशन')}
            </span>
            <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Building2 size={18} />
            </div>
          </div>
          <span style={{ fontSize: '32px', fontWeight: '800', letterSpacing: '-0.8px' }}>
            {loading && !analytics ? '...' : summary.totalUniqueActivations.toLocaleString()}
          </span>
          <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.9)', marginTop: '8px' }}>
            {summary.paidActivations} {t('paid', 'भुगतान')} • {summary.approvedCompanies} {t('approved', 'स्वीकृत')}
          </span>
        </div>

        <div className="card stat-card">
          <div className="stat-header">
            <span className="stat-title">{t('This Month', 'इस महीने')}</span>
            <div className="stat-icon-box" style={{ background: '#e0f2fe', color: '#0284c7' }}>
              <Calendar size={20} />
            </div>
          </div>
          <span className="stat-value">
            {loading && !analytics ? '...' : summary.thisMonth.count.toLocaleString()}
          </span>
          {renderGrowthIndicator(summary.thisMonth, t)}
        </div>

        <div className="card stat-card">
          <div className="stat-header">
            <span className="stat-title">{t('This Quarter', 'इस तिमाही')}</span>
            <div className="stat-icon-box" style={{ background: '#d1fae5', color: '#059669' }}>
              <Layers size={20} />
            </div>
          </div>
          <span className="stat-value">
            {loading && !analytics ? '...' : summary.thisQuarter.count.toLocaleString()}
          </span>
          {renderGrowthIndicator(summary.thisQuarter, t)}
        </div>

        <div className="card stat-card">
          <div className="stat-header">
            <span className="stat-title">{t('This Year', 'इस वर्ष')}</span>
            <div className="stat-icon-box" style={{ background: '#ede9fe', color: '#6d28d9' }}>
              <CheckCircle2 size={20} />
            </div>
          </div>
          <span className="stat-value">
            {loading && !analytics ? '...' : summary.thisYear.count.toLocaleString()}
          </span>
          {renderGrowthIndicator(summary.thisYear, t)}
        </div>
      </div>

      {/* Month-wise / Quarterly / Yearly Breakdown Table */}
      <div className="table-container" style={{ marginBottom: '24px' }}>
        <div style={{ padding: '18px 22px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h3 className="section-title" style={{ margin: 0 }}>
              {t('Activation Improvement Breakdown', 'एक्टिवेशन ग्रोथ विवरण')}
            </h3>
            <p style={{ margin: '4px 0 0', fontSize: '12.5px', color: 'var(--text-muted)' }}>
              {t(
                'Click any row to filter the activated companies list below for that period.',
                'नीचे कंपनियों की सूची फ़िल्टर करने के लिए किसी भी अवधि पर क्लिक करें।'
              )}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {VIEW_TABS.map((tab) => {
              const isActive = periodView === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => handleViewChange(tab.key)}
                  style={{
                    padding: '8px 14px',
                    borderRadius: '8px',
                    fontSize: '13px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    border: isActive ? '1px solid transparent' : '1px solid var(--border)',
                    background: isActive ? '#0f172a' : '#ffffff',
                    color: isActive ? '#ffffff' : 'var(--text-main)'
                  }}
                >
                  {t(tab.labelEn, tab.labelHi)}
                </button>
              );
            })}
            {selectedPeriodKey && (
              <button
                type="button"
                onClick={() => setSelectedPeriodKey('')}
                className="btn btn-secondary btn-sm"
              >
                {t('Show All', 'सभी दिखाएं')}
              </button>
            )}
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>{t('Period', 'अवधि')}</th>
              <th>{t('Unique Activations', 'यूनिक एक्टिवेशन')}</th>
              <th style={{ minWidth: '160px' }}>{t('Volume Trend', 'स्तर')}</th>
              <th>{t('Paid / Approved', 'भुगतान / स्वीकृत')}</th>
              <th>{t('Improvement vs Prev', 'पिछली अवधि से सुधार')}</th>
            </tr>
          </thead>
          <tbody>
            {breakdownRows.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)' }}>
                  {loading ? t('Loading metrics...', 'मेट्रिक्स लोड हो रहे हैं...') : t('No period data available.', 'कोई डेटा उपलब्ध नहीं है।')}
                </td>
              </tr>
            ) : (
              breakdownRows.map((row) => {
                const isSelected = selectedPeriodKey === row.key;
                const widthPct = row.count > 0 ? Math.max(8, Math.round((row.count / maxBucketCount) * 100)) : 0;

                return (
                  <tr
                    key={row.key}
                    onClick={() => setSelectedPeriodKey(isSelected ? '' : row.key)}
                    style={{
                      cursor: 'pointer',
                      background: isSelected ? '#eff6ff' : undefined
                    }}
                  >
                    <td style={{ fontWeight: '700', color: isSelected ? '#0284c7' : 'var(--text-main)' }}>
                      {row.label}
                    </td>
                    <td style={{ fontWeight: '800', fontSize: '15px', color: '#0f172a' }}>
                      {row.count}
                    </td>
                    <td>
                      <div style={{ width: '100%', height: '8px', background: '#f1f5f9', borderRadius: '999px', overflow: 'hidden' }}>
                        <div
                          style={{
                            width: `${widthPct}%`,
                            height: '100%',
                            background: isSelected ? '#0284c7' : '#10b981',
                            borderRadius: '999px',
                            transition: 'width 0.25s ease'
                          }}
                        />
                      </div>
                    </td>
                    <td style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                      {row.paidCount} {t('paid', 'पेड')} / {row.approvedCount} {t('approved', 'स्वीकृत')}
                    </td>
                    <td>
                      {renderGrowthIndicator(row, t)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Unique Activated Companies Ledger */}
      <div className="table-container">
        <div style={{ padding: '18px 22px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h3 className="section-title" style={{ margin: 0 }}>
              {t('Unique Activated Companies', 'सक्रिय यूनिक कंपनियाँ')} ({filteredActivations.length})
            </h3>
            <p style={{ margin: '4px 0 0', fontSize: '12.5px', color: 'var(--text-muted)' }}>
              {activePeriodLabel
                ? t(`Filtered for ${activePeriodLabel}`, `${activePeriodLabel} के लिए फ़िल्टर किया गया`)
                : t('Deduplicated company activation records from real payments and verified profiles.', 'वास्तविक भुगतान और सत्यापित प्रोफ़ाइल से यूनिक कंपनी रिकॉर्ड।')}
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', background: '#f8fafc', borderRadius: '10px', padding: '8px 12px', border: '1px solid var(--border)', minWidth: '240px' }}>
            <Search size={16} color="var(--text-muted)" style={{ marginRight: '8px' }} />
            <input
              type="text"
              placeholder={t('Search company, GST, Txn ID...', 'कंपनी, GST, Txn ID से खोजें...')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%', fontSize: '13.5px', fontFamily: 'inherit' }}
            />
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>{t('Company', 'कंपनी')}</th>
              <th>{t('Owner', 'मालिक')}</th>
              <th>{t('GST Number', 'GST नंबर')}</th>
              <th>{t('Plan & Txn ID', 'योजना और Txn ID')}</th>
              <th>{t('Activation Date', 'एक्टिवेशन तिथि')}</th>
              <th>{t('Status', 'स्थिति')}</th>
            </tr>
          </thead>
          <tbody>
            {loading && !analytics ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                  {t('Loading activated companies...', 'कंपनियाँ लोड हो रही हैं...')}
                </td>
              </tr>
            ) : filteredActivations.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                  {t('No company activations found for this selection.', 'इस चयन के लिए कोई कंपनी एक्टिवेशन नहीं मिला।')}
                </td>
              </tr>
            ) : (
              filteredActivations.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div style={{ fontWeight: '700', fontSize: '14px', color: 'var(--text-main)' }}>
                      {item.companyName}
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                      {item.companyType}
                    </div>
                  </td>
                  <td>
                    <div style={{ fontSize: '13.5px', fontWeight: '600', color: 'var(--text-main)' }}>
                      {item.ownerName}
                    </div>
                    {item.ownerEmail && (
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                        {item.ownerEmail}
                      </div>
                    )}
                  </td>
                  <td style={{ fontSize: '13px', fontFamily: 'monospace', fontWeight: '600', color: '#1e293b' }}>
                    {item.gstNumber || t('N/A', 'उपलब्ध नहीं')}
                  </td>
                  <td>
                    <div style={{ fontSize: '13px', fontWeight: '600', color: '#0f172a' }}>
                      {item.planName}
                    </div>
                    <div style={{ fontSize: '12px', fontFamily: 'monospace', color: 'var(--text-muted)' }}>
                      {item.transactionId ? `Txn: ${item.transactionId}` : t('N/A', 'उपलब्ध नहीं')}
                    </div>
                  </td>
                  <td style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                    {item.activatedAt
                      ? new Date(item.activatedAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
                      : t('N/A', 'उपलब्ध नहीं')}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      <span className={`badge ${item.isPaid ? 'success' : 'warning'}`}>
                        <span className="badge-dot"></span>
                        {item.isPaid ? t('Paid', 'पेड') : t('Unpaid', 'अभुगतान')}
                      </span>
                      {item.isApproved && (
                        <span className="badge success">
                          {t('Approved', 'स्वीकृत')}
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Subscriptions;
