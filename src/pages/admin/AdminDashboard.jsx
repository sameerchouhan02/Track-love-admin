import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  CreditCard,
  Clock,
  ShieldAlert,
  TrendingUp,
  ArrowUpRight,
  ChevronUp,
  ChevronDown,
  Activity,
  FileCheck2
} from 'lucide-react';
import { adminApi, apiClient } from '../../_config/api';

const formatRelativeTime = (dateValue, t) => {
  if (!dateValue) return t('Recently', 'हाल ही में');
  const diffMs = Date.now() - new Date(dateValue).getTime();
  if (!Number.isFinite(diffMs) || diffMs < 0) return t('Just now', 'अभी');
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return t('Just now', 'अभी');
  if (mins < 60) return `${mins}m ${t('ago', 'पहले')}`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ${t('ago', 'पहले')}`;
  const days = Math.floor(hours / 24);
  return `${days}d ${t('ago', 'पहले')}`;
};

const AdminDashboard = ({ isHindi }) => {
  const navigate = useNavigate();
  const [totalUsers, setTotalUsers] = useState(null);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [paidSubscriptions, setPaidSubscriptions] = useState(null);
  const [loadingSubscriptions, setLoadingSubscriptions] = useState(true);
  const [pendingApprovals, setPendingApprovals] = useState(null);
  const [loadingApprovals, setLoadingApprovals] = useState(true);
  const [reportedCount, setReportedCount] = useState(null);
  const [loadingReports, setLoadingReports] = useState(true);
  const [recentActivities, setRecentActivities] = useState([]);
  const [loadingActivities, setLoadingActivities] = useState(true);
  const activityListRef = useRef(null);

  const scrollActivities = (direction) => {
    const el = activityListRef.current;
    if (!el) return;
    el.scrollBy({ top: direction === 'up' ? -180 : 180, behavior: 'smooth' });
  };

  const t = (en, hi) => (isHindi ? hi : en);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoadingUsers(true);
        setLoadingSubscriptions(true);
        setLoadingApprovals(true);
        setLoadingReports(true);
        setLoadingActivities(true);
        const [usersRes, subsRes, bizRes, reportsRes] = await Promise.allSettled([
          adminApi.getUsers(),
          adminApi.getSubscriptionsAnalytics(),
          apiClient.get('/admin/business-profiles'),
          adminApi.getOpportunityReports({ page: 1, limit: 5 }),
        ]);

        const activityItems = [];

        if (
          usersRes.status === 'fulfilled' &&
          usersRes.value?.data?.success &&
          Array.isArray(usersRes.value.data.data)
        ) {
          const usersList = usersRes.value.data.data;
          setTotalUsers(usersList.length);
          const latestUsers = [...usersList]
            .sort((a, b) => new Date(b?.createdAt || 0) - new Date(a?.createdAt || 0))
            .slice(0, 3);
          for (const u of latestUsers) {
            activityItems.push({
              id: `user-${u._id}`,
              type: 'user',
              title: `${u.name || u.phone || 'User'} registered`,
              subtitle: u.phone ? `Phone: ${u.phone}` : (u.email || 'New user account'),
              badge: 'Registered',
              badgeClass: 'success',
              createdAt: u.createdAt,
              route: '/users',
            });
          }
        }

        if (subsRes.status === 'fulfilled' && subsRes.value?.data?.success) {
          const summary = subsRes.value.data?.data?.summary || {};
          setPaidSubscriptions(
            typeof summary.paidActivations === 'number'
              ? summary.paidActivations
              : 0
          );
          const activations = Array.isArray(subsRes.value.data?.data?.activations)
            ? subsRes.value.data.data.activations
            : [];
          for (const act of activations.filter((item) => item?.isPaid).slice(0, 3)) {
            const companyLabel = act.companyName || act.ownerName || 'Company Profile';
            const amountLabel = act.amount ? `₹${act.amount}` : 'Paid';
            activityItems.push({
              id: `pay-${act.id || act.paymentId || act.orderId || companyLabel}`,
              type: 'payment',
              title: `${companyLabel} payment completed (${amountLabel})`,
              subtitle: act.ownerName || act.ownerEmail || 'Company profile fee paid',
              badge: 'Paid',
              badgeClass: 'success',
              createdAt: act.paidAt || act.activatedAt || act.createdAt,
            });
          }
        }

        if (bizRes.status === 'fulfilled' && bizRes.value?.data?.success) {
          const counts = bizRes.value.data?.counts;
          const bizList = Array.isArray(bizRes.value.data?.data) ? bizRes.value.data.data : [];
          if (typeof counts?.pending === 'number') {
            setPendingApprovals(counts.pending);
          } else {
            setPendingApprovals(
              bizList.filter((item) => item?.status === 'pending').length
            );
          }

          const latestBiz = [...bizList]
            .sort((a, b) => new Date(b?.createdAt || 0) - new Date(a?.createdAt || 0))
            .slice(0, 3);
          for (const b of latestBiz) {
            const status = b.status || 'pending';
            activityItems.push({
              id: `biz-${b._id}`,
              type: 'business',
              title: `${b.registeredCompanyName || 'Company Profile'} submitted`,
              subtitle: b.city || b.companyType || 'Business Profile KYC',
              badge: status.charAt(0).toUpperCase() + status.slice(1),
              badgeClass: status === 'approved' ? 'success' : (status === 'rejected' ? 'danger' : 'warning'),
              createdAt: b.createdAt,
              route: '/business-profiles',
            });
          }
        }

        if (reportsRes.status === 'fulfilled' && reportsRes.value?.data?.success) {
          const total = reportsRes.value.data?.pagination?.total;
          const reportsList = Array.isArray(reportsRes.value.data?.data)
            ? reportsRes.value.data.data
            : [];
          if (typeof total === 'number') {
            setReportedCount(total);
          } else {
            setReportedCount(reportsList.length);
          }

          for (const r of reportsList.slice(0, 3)) {
            activityItems.push({
              id: `rep-${r._id}`,
              type: 'report',
              title: r.reason || 'Fraud / Opportunity Report',
              subtitle: r.companyId?.registeredCompanyName || r.postType || 'Report filed for review',
              badge: 'Flagged',
              badgeClass: 'danger',
              createdAt: r.createdAt,
              route: '/opportunity-reports',
            });
          }
        }

        activityItems.sort(
          (a, b) => new Date(b?.createdAt || 0).getTime() - new Date(a?.createdAt || 0).getTime()
        );
        setRecentActivities(activityItems.slice(0, 4));
      } catch {
        console.error('Dashboard stats request failed.');
      } finally {
        setLoadingUsers(false);
        setLoadingSubscriptions(false);
        setLoadingApprovals(false);
        setLoadingReports(false);
        setLoadingActivities(false);
      }
    };

    fetchStats();
  }, []);

    const handleDownloadMetrics = () => {
    const rows = [
      ['Metric', 'Value', 'Trend / Status'],
      ['Total Users', totalUsers !== null ? totalUsers : 0, '+12.4% this month'],
      ['Active Subscriptions', 3892, '+5.1% this month'],
      ['Pending Approvals', 42, 'Action needed'],
      ['Reported Chats', 7, 'Urgent review'],
      ['GPS Location Stream Server', 'Operational', '98%'],
      ['Push Notification Dispatcher', 'Optimal', '92%'],
      ['Platform Uptime', '99.98% Up', 'Live System Active'],
      ['Exported At', new Date().toLocaleString('en-IN'), ''],
    ];

    const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const csvContent = rows.map((row) => row.map(escapeCsv).join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = `dashboard-metrics-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };
  return (
    <div className="content">
      {/* Welcome Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #090d16 0%, #1e293b 100%)',
        borderRadius: '20px',
        padding: '32px 36px',
        color: 'white',
        marginBottom: '28px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '20px',
        boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.3)',
        border: '1px solid rgba(255, 255, 255, 0.08)'
      }}>
        <div>
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '12px',
            fontWeight: '600',
            textTransform: 'uppercase',
            letterSpacing: '0.6px',
            background: 'rgba(14, 165, 233, 0.15)',
            color: '#38bdf8',
            padding: '4px 10px',
            borderRadius: '999px',
            marginBottom: '10px'
          }}>
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#38bdf8' }}></span>
            {t('Live System Active', 'लाइव सिस्टम सक्रिय')}
          </span>
          <h2 style={{ fontSize: '26px', fontWeight: '800', margin: '0 0 8px 0', letterSpacing: '-0.5px' }}>
            {t('Welcome back, Super Admin 👋', 'वापसी पर स्वागत है, सुपर एडमिन 👋')}
          </h2>
          <p style={{ color: '#94a3b8', fontSize: '14.5px', margin: 0, maxWidth: '580px', lineHeight: 1.5 }}>
            {t(
              'Here is the real-time operational overview of Track Loved Ones platform and user safety metrics today.',
              'ट्रैक लव्ड वन्स प्लेटफ़ॉर्म और उपयोगकर्ता सुरक्षा मेट्रिक्स का वास्तविक समय अवलोकन यहाँ है।'
            )}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
                    <button
            className="btn btn-primary"
            style={{ padding: '10px 18px', fontSize: '13.5px' }}
            onClick={handleDownloadMetrics}
          >
            {t('Download Metrics', 'मेट्रिक्स डाउनलोड')}
          </button>
        </div>
      </div>

      {/* 4 Core Stat Cards */}
      <div className="grid-4" style={{ marginBottom: '28px' }}>

        {/* Total Users */}
        <div
          className="card stat-card"
          role="button"
          tabIndex={0}
          onClick={() => navigate('/users')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              navigate('/users');
            }
          }}
          style={{ cursor: 'pointer' }}
        >
          <div className="stat-header">
            <span className="stat-title">{t('Total Users', 'कुल उपयोगकर्ता')}</span>
            <div className="stat-icon-box" style={{ background: '#e0f2fe', color: '#0284c7' }}>
              <Users size={22} />
            </div>
          </div>
          <span className="stat-value">{loadingUsers ? '...' : (totalUsers !== null ? totalUsers.toLocaleString() : '0')}</span>
          <span className="stat-trend trend-up">
            <ArrowUpRight size={14} /> {t('View all users', 'सभी उपयोगकर्ता देखें')}
          </span>
        </div>

        {/* Active Subscriptions */}
        <div
          className="card stat-card"
          role="button"
          tabIndex={0}
          onClick={() => navigate('/subscriptions')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              navigate('/subscriptions');
            }
          }}
          style={{ cursor: 'pointer' }}
        >
          <div className="stat-header">
            <span className="stat-title">{t('Active Subscriptions', 'सक्रिय सदस्यताएँ')}</span>
            <div className="stat-icon-box" style={{ background: '#d1fae5', color: '#059669' }}>
              <CreditCard size={22} />
            </div>
          </div>
          <span className="stat-value">
            {loadingSubscriptions
              ? '...'
              : (paidSubscriptions !== null ? paidSubscriptions.toLocaleString() : '0')}
          </span>
          <span className="stat-trend trend-up">
            <ArrowUpRight size={14} /> {t('Company profile paid', 'कंपनी प्रोफ़ाइल भुगतान')}
          </span>
        </div>

        {/* Pending Approvals */}
        <div
          className="card stat-card"
          role="button"
          tabIndex={0}
          onClick={() => navigate('/business-profiles')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              navigate('/business-profiles');
            }
          }}
          style={{ cursor: 'pointer' }}
        >
          <div className="stat-header">
            <span className="stat-title">{t('Pending Approvals', 'लंबित स्वीकृतियां')}</span>
            <div className="stat-icon-box" style={{ background: '#fef3c7', color: '#d97706' }}>
              <Clock size={22} />
            </div>
          </div>
          <span className="stat-value" style={{ color: '#b45309' }}>
            {loadingApprovals
              ? '...'
              : (pendingApprovals !== null ? pendingApprovals.toLocaleString() : '0')}
          </span>
          <span className="stat-trend trend-warning">
            <ArrowUpRight size={14} /> {t('Company profiles pending', 'कंपनी प्रोफ़ाइल लंबित')}
          </span>
        </div>

        {/* Reported Chats */}
        <div
          className="card stat-card"
          role="button"
          tabIndex={0}
          onClick={() => navigate('/opportunity-reports')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              navigate('/opportunity-reports');
            }
          }}
          style={{ cursor: 'pointer' }}
        >
          <div className="stat-header">
            <span className="stat-title">{t('Reported Chats', 'रिपोर्ट की गई चैट')}</span>
            <div className="stat-icon-box" style={{ background: '#fee2e2', color: '#dc2626' }}>
              <ShieldAlert size={22} />
            </div>
          </div>
          <span className="stat-value" style={{ color: '#dc2626' }}>
            {loadingReports
              ? '...'
              : (reportedCount !== null ? reportedCount.toLocaleString() : '0')}
          </span>
          <span className="stat-trend" style={{ background: '#fee2e2', color: '#991b1b' }}>
            <ArrowUpRight size={14} /> {t('View fraud reports', 'धोखाधड़ी रिपोर्ट देखें')}
          </span>
        </div>
      </div>

      {/* Activity & System Health Grid */}
      <div className="grid-2">
        {/* Recent Activity Card */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', gap: '10px' }}>
            <h3 className="section-title" style={{ margin: 0 }}>
              {t('Recent Activity', 'हाल की गतिविधि')}
            </h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '12.5px', color: 'var(--text-muted)', fontWeight: '600' }}>
                {loadingActivities ? '...' : `${recentActivities.length} ${t('items', 'गतिविधियाँ')}`}
              </span>
              <button
                type="button"
                aria-label="Scroll Up"
                onClick={() => scrollActivities('up')}
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '8px',
                  border: '1px solid var(--border)',
                  background: '#f8fafc',
                  color: 'var(--text)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <ChevronUp size={15} />
              </button>
              <button
                type="button"
                aria-label="Scroll Down"
                onClick={() => scrollActivities('down')}
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '8px',
                  border: '1px solid var(--border)',
                  background: '#f8fafc',
                  color: 'var(--text)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <ChevronDown size={15} />
              </button>
            </div>
          </div>

          <div
            ref={activityListRef}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              maxHeight: '320px',
              overflowY: 'auto',
              paddingRight: '4px',
            }}
          >
            {loadingActivities ? (
              <div style={{ fontSize: '13.5px', color: 'var(--text-muted)', padding: '12px' }}>
                {t('Loading recent activity...', 'हाल की गतिविधि लोड हो रही है...')}
              </div>
            ) : recentActivities.length === 0 ? (
              <div style={{ fontSize: '13.5px', color: 'var(--text-muted)', padding: '12px' }}>
                {t('No recent activity found.', 'कोई हाल की गतिविधि नहीं मिली।')}
              </div>
            ) : (
              recentActivities.map((item) => {
                const iconBg =
                  item.type === 'user'
                    ? '#dbeafe'
                    : item.type === 'business'
                      ? '#fef3c7'
                      : item.type === 'payment'
                        ? '#d1fae5'
                        : '#fee2e2';
                const iconColor =
                  item.type === 'user'
                    ? '#1e40af'
                    : item.type === 'business'
                      ? '#b45309'
                      : item.type === 'payment'
                        ? '#059669'
                        : '#991b1b';

                return (
                  <div
                    key={item.id}
                    style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '12px', borderRadius: '12px', background: '#f8fafc', border: '1px solid #f1f5f9' }}
                  >
                    <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: iconBg, color: iconColor, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {item.type === 'user' ? (
                        <Users size={18} />
                      ) : item.type === 'business' ? (
                        <FileCheck2 size={18} />
                      ) : item.type === 'payment' ? (
                        <CreditCard size={18} />
                      ) : (
                        <ShieldAlert size={18} />
                      )}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '13.5px', fontWeight: '600' }}>{item.title}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                        {item.subtitle} • {formatRelativeTime(item.createdAt, t)}
                      </div>
                    </div>
                    <span className={`badge ${item.badgeClass}`}>{item.badge}</span>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* System Health Overview Card */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
            <h3 className="section-title" style={{ margin: 0 }}>
              {t('Platform Status & Health', 'प्लेटफ़ॉर्म स्थिति और स्वास्थ्य')}
            </h3>
            <span className="badge success">
              <span className="badge-dot"></span> 99.98% Up
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13.5px', fontWeight: '600', marginBottom: '6px' }}>
                <span>GPS Location Stream Server</span>
                <span style={{ color: 'var(--success)' }}>Operational</span>
              </div>
              <div style={{ height: '6px', background: '#f1f5f9', borderRadius: '999px', overflow: 'hidden' }}>
                <div style={{ width: '98%', height: '100%', background: 'var(--success)', borderRadius: '999px' }}></div>
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13.5px', fontWeight: '600', marginBottom: '6px' }}>
                <span>Push Notification Dispatcher</span>
                <span style={{ color: 'var(--success)' }}>Optimal</span>
              </div>
              <div style={{ height: '6px', background: '#f1f5f9', borderRadius: '999px', overflow: 'hidden' }}>
                <div style={{ width: '92%', height: '100%', background: 'var(--primary)', borderRadius: '999px' }}></div>
              </div>
            </div>

            <div style={{ marginTop: '8px', padding: '14px', borderRadius: '12px', background: '#f8fafc', border: '1px dashed var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: '13px', fontWeight: '700' }}>
                  {t('SOS Alert Relay', 'SOS अलर्ट रिले')}
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  {t('Dispatches SOS alerts to registered emergency contacts', 'पंजीकृत आपातकालीन संपर्कों को SOS अलर्ट भेजता है')}
                </div>
              </div>
              <Activity size={20} color="var(--primary)" />
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default AdminDashboard;
