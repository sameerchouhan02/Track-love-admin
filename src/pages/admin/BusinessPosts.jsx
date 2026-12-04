import React, { useEffect, useState, useCallback } from 'react';
import {
  Building2,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Clock,
  MapPin,
  Phone,
  ShieldCheck,
  Eye,
  Briefcase,
  X,
  RefreshCw,
} from 'lucide-react';
import { adminApi } from '../../_config/api';

const BusinessPosts = ({ isHindi }) => {
  const t = (en, hi) => (isHindi ? hi : en);

  const [posts, setPosts] = useState([]);
  const [counts, setCounts] = useState({ total: 0, pending: 0, approved: 0, rejected: 0 });
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedPost, setSelectedPost] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [submittingId, setSubmittingId] = useState(null);
  const [toastMsg, setToastMsg] = useState('');

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3000);
  };

  const fetchOpportunities = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await adminApi.getBusinessOpportunities();
      const payload = res?.data;
      setPosts(Array.isArray(payload?.data) ? payload.data : []);
      if (payload?.counts) {
        setCounts(payload.counts);
      }
    } catch (err) {
      setErrorMsg(
        err?.response?.data?.message ||
          t('Failed to load business opportunities.', 'व्यावसायिक अवसर लोड करने में विफल।')
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOpportunities();
  }, [fetchOpportunities]);

  const handleStatusChange = async (id, approvalStatus, reason = '') => {
    setSubmittingId(id);
    try {
      const res = await adminApi.updateBusinessOpportunityStatus(id, {
        approvalStatus,
        ...(approvalStatus === 'rejected' ? { rejectionReason: reason.trim() } : {}),
      });
      const updated = res?.data?.data;
      setPosts((prev) =>
        prev.map((p) => (p._id === id ? { ...p, ...updated, approvalStatus } : p))
      );
      if (selectedPost && selectedPost._id === id) {
        setSelectedPost((prev) => ({ ...prev, ...updated, approvalStatus }));
      }
      setCounts((prev) => {
        const current = posts.find((p) => p._id === id)?.approvalStatus || 'pending';
        if (current === approvalStatus) return prev;
        return {
          ...prev,
          [current]: Math.max(0, (prev[current] || 0) - 1),
          [approvalStatus]: (prev[approvalStatus] || 0) + 1,
        };
      });
      showToast(
        approvalStatus === 'approved'
          ? t('Business opportunity approved & published!', 'व्यावसायिक अवसर स्वीकृत और प्रकाशित किया गया!')
          : t('Business opportunity rejected.', 'व्यावसायिक अवसर अस्वीकृत किया गया।')
      );
      setRejectTarget(null);
      setRejectionReason('');
    } catch (err) {
      showToast(
        err?.response?.data?.message ||
          t('Failed to update status.', 'स्थिति अपडेट करने में विफल।')
      );
    } finally {
      setSubmittingId(null);
    }
  };

  const filteredPosts = posts.filter((p) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (p.opportunityHeadline || '').toLowerCase().includes(q) ||
      (p.opportunityType || '').toLowerCase().includes(q) ||
      (p.companyType || '').toLowerCase().includes(q) ||
      (p.state || '').toLowerCase().includes(q) ||
      (p.city || '').toLowerCase().includes(q) ||
      (p.pincode || '').toLowerCase().includes(q) ||
      (p.contactPersonName || '').toLowerCase().includes(q) ||
      (p.companyId?.businessName || '').toLowerCase().includes(q);
    const currentApproval = p.approvalStatus || 'pending';
    const matchesStatus = statusFilter === 'ALL' || currentApproval === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const pendingCount = posts.filter((p) => (p.approvalStatus || 'pending') === 'pending').length;
  const approvedCount = posts.filter((p) => p.approvalStatus === 'approved').length;
  const rejectedCount = posts.filter((p) => p.approvalStatus === 'rejected').length;

  return (
    <div className="content">
      {/* Toast Alert */}
      {toastMsg && (
        <div
          style={{
            position: 'fixed',
            top: '24px',
            right: '24px',
            backgroundColor: '#0f172a',
            color: '#ffffff',
            border: '1px solid #10b981',
            padding: '12px 20px',
            borderRadius: '12px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.3)',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            zIndex: 9999,
            fontWeight: 600,
            fontSize: '14px',
          }}
        >
          <CheckCircle2 size={18} color="#10b981" />
          {toastMsg}
        </div>
      )}

      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '8px',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div>
          <h2 className="page-title" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Building2 size={26} color="var(--primary)" />
            {t('Business Opportunities Moderation', 'व्यावसायिक अवसर मॉडरेशन')}
          </h2>
          <p className="page-subtitle" style={{ margin: '4px 0 0' }}>
            {t(
              'New business opportunities stay pending until manually reviewed and approved by an admin.',
              'नए व्यावसायिक अवसर एडमिन द्वारा समीक्षा और स्वीकृति तक लंबित रहते हैं।'
            )}
          </p>
        </div>
        <button
          className="btn btn-secondary"
          onClick={fetchOpportunities}
          disabled={loading}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
        >
          <RefreshCw size={15} />
          {t('Refresh', 'रीफ्रेश')}
        </button>
      </div>

      {/* Metrics Row */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '16px',
        margin: '20px 0 24px',
        }}
      >
        <div
          className="card"
          role="button"
          tabIndex={0}
          onClick={() => setStatusFilter('ALL')}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setStatusFilter('ALL'); }}
          style={{
            padding: '18px',
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
            cursor: 'pointer',
            border: statusFilter === 'ALL' ? '2px solid #2563eb' : undefined,
          }}
        >
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '12px',
              backgroundColor: '#eff6ff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#2563eb',
            }}
          >
            <Briefcase size={24} />
          </div>
          <div>
            <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              {t('Total Listings', 'कुल लिस्टिंग्स')}
            </div>
            <div style={{ fontSize: '24px', fontWeight: 800, color: 'var(--text-primary)' }}>{posts.length}</div>
          </div>
        </div>

        <div
          className="card"
          role="button"
          tabIndex={0}
          onClick={() => setStatusFilter('pending')}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setStatusFilter('pending'); }}
          style={{
            padding: '18px',
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
            cursor: 'pointer',
            border: statusFilter === 'pending' ? '2px solid #f59e0b' : undefined,
          }}
        >
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '12px',
              backgroundColor: '#fffbeb',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#f59e0b',
            }}
          >
            <Clock size={24} />
          </div>
          <div>
            <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              {t('Pending Approval', 'अनुमोदन हेतु लंबित')}
            </div>
            <div style={{ fontSize: '24px', fontWeight: 800, color: '#f59e0b' }}>{pendingCount}</div>
          </div>
        </div>

        <div
          className="card"
          role="button"
          tabIndex={0}
          onClick={() => setStatusFilter('approved')}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setStatusFilter('approved'); }}
          style={{
            padding: '18px',
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
            cursor: 'pointer',
            border: statusFilter === 'approved' ? '2px solid #10b981' : undefined,
          }}
        >
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '12px',
              backgroundColor: '#ecfdf5',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#10b981',
            }}
          >
            <ShieldCheck size={24} />
          </div>
          <div>
            <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              {t('Approved & Live', 'स्वीकृत और सक्रिय')}
            </div>
            <div style={{ fontSize: '24px', fontWeight: 800, color: '#10b981' }}>{approvedCount}</div>
          </div>
        </div>

        <div
          className="card"
          role="button"
          tabIndex={0}
          onClick={() => setStatusFilter('rejected')}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setStatusFilter('rejected'); }}
          style={{
            padding: '18px',
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
            cursor: 'pointer',
            border: statusFilter === 'rejected' ? '2px solid #ef4444' : undefined,
          }}
        >
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '12px',
              backgroundColor: '#fef2f2',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ef4444',
            }}
          >
            <XCircle size={24} />
          </div>
          <div>
            <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              {t('Rejected', 'अस्वीकृत')}
            </div>
            <div style={{ fontSize: '24px', fontWeight: 800, color: '#ef4444' }}>{rejectedCount}</div>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div
        className="card"
        style={{
          padding: '16px',
          marginBottom: '20px',
          display: 'flex',
          gap: '16px',
          alignItems: 'center',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ position: 'relative', flex: '1', minWidth: '260px' }}>
          <Search
            size={18}
            style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
          />
          <input
            type="text"
            className="form-control"
            placeholder={t(
              'Search by headline, state, city, pincode, or company...',
              'शीर्षक, राज्य, शहर, पिनकोड या कंपनी से खोजें...'
            )}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: '42px' }}
          />
        </div>

        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <Filter size={16} color="var(--text-muted)" />
          <select
            className="form-control"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ width: '180px', fontWeight: 500 }}
          >
            <option value="ALL">{t('All Statuses', 'सभी स्थितियां')}</option>
            <option value="pending">{t('Pending Approval', 'लंबित')}</option>
            <option value="approved">{t('Approved', 'स्वीकृत')}</option>
            <option value="rejected">{t('Rejected', 'अस्वीकृत')}</option>
          </select>
        </div>
      </div>

      {errorMsg && (
        <div className="card" style={{ padding: '16px', marginBottom: '20px', color: '#ef4444', fontWeight: 600 }}>
          {errorMsg}
        </div>
      )}

      {/* Posts Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '20px' }}>
        {loading ? (
          <div className="card" style={{ gridColumn: '1 / -1', padding: '50px 20px', textAlign: 'center' }}>
            {t('Loading business opportunities...', 'व्यावसायिक अवसर लोड हो रहे हैं...')}
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="card" style={{ gridColumn: '1 / -1', padding: '50px 20px', textAlign: 'center' }}>
            <Building2 size={40} color="var(--text-muted)" style={{ margin: '0 auto 12px', display: 'block', opacity: 0.5 }} />
            <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-secondary)' }}>
              {t('No business opportunities match the filter.', 'कोई व्यावसायिक अवसर नहीं मिला।')}
            </h3>
          </div>
        ) : (
          filteredPosts.map((post) => {
            const approval = post.approvalStatus || 'pending';
            return (
              <div
                key={post._id}
                className="card"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  padding: '20px',
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px', gap: '10px' }}>
                    <div>
                      <span style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--primary)', letterSpacing: '0.5px' }}>
                        {post.opportunityType || post.companyType}
                      </span>
                      <h3 style={{ fontSize: '16px', fontWeight: 700, margin: '4px 0 0', color: 'var(--text-primary)' }}>
                        {post.opportunityHeadline}
                      </h3>
                      {post.companyId?.businessName && (
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
                          {post.companyId.businessName}
                        </div>
                      )}
                    </div>
                    <div>
                      {approval === 'approved' && (
                        <span className="badge badge-success" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <CheckCircle2 size={12} /> {t('Approved', 'स्वीकृत')}
                        </span>
                      )}
                      {approval === 'pending' && (
                        <span className="badge badge-warning" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <Clock size={12} /> {t('Pending', 'लंबित')}
                        </span>
                      )}
                      {approval === 'rejected' && (
                        <span className="badge badge-danger" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <XCircle size={12} /> {t('Rejected', 'अस्वीकृत')}
                        </span>
                      )}
                    </div>
                  </div>

                  <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '14px', minHeight: '40px' }}>
                    {post.opportunityDescription}
                  </p>

                  {/* Separate State, City, Pincode */}
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(3, 1fr)',
                      gap: '8px',
                      backgroundColor: 'var(--bg-main)',
                      padding: '10px 12px',
                      borderRadius: '10px',
                      marginBottom: '12px',
                      fontSize: '12px',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
                        {t('State', 'राज्य')}
                      </div>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{post.state || '—'}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
                        {t('City', 'शहर')}
                      </div>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{post.city || '—'}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
                        {t('Pincode', 'पिनकोड')}
                      </div>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{post.pincode || '—'}</div>
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '6px',
                      fontSize: '12px',
                      color: 'var(--text-muted)',
                      backgroundColor: 'var(--bg-main)',
                      padding: '12px',
                      borderRadius: '10px',
                      marginBottom: '16px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <MapPin size={14} color="var(--primary)" />
                      <span>{post.address}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Phone size={14} color="var(--primary)" />
                      <span>
                        {post.contactPersonName} ({post.mobileNumber})
                      </span>
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginTop: '4px',
                        paddingTop: '4px',
                        borderTop: '1px solid var(--border)',
                      }}
                    >
                      <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                        {t('Investment', 'निवेश')}: {post.requiredInvest || '—'}
                      </span>
                      <span style={{ fontWeight: 600, color: 'var(--primary)' }}>
                        {post.expectedReturn}
                      </span>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px', borderTop: '1px solid var(--border)', paddingTop: '14px' }}>
                  <button
                    className="btn btn-secondary"
                    onClick={() => setSelectedPost(post)}
                    style={{ flex: 1, padding: '8px', fontSize: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                  >
                    <Eye size={14} />
                    {t('Inspect', 'जांचें')}
                  </button>
                  {approval !== 'approved' && (
                    <button
                      className="btn btn-primary"
                      disabled={submittingId === post._id}
                      onClick={() => handleStatusChange(post._id, 'approved')}
                      style={{
                        flex: 1,
                        padding: '8px',
                        fontSize: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        backgroundColor: '#10b981',
                        borderColor: '#10b981',
                      }}
                    >
                      <CheckCircle2 size={14} />
                      {t('Approve', 'स्वीकृत')}
                    </button>
                  )}
                  {approval !== 'rejected' && (
                    <button
                      className="btn btn-danger"
                      disabled={submittingId === post._id}
                      onClick={() => {
                        setRejectTarget(post);
                        setRejectionReason('');
                      }}
                      style={{ padding: '8px 12px', fontSize: '12px' }}
                      title={t('Reject Opportunity', 'अस्वीकृत करें')}
                    >
                      <XCircle size={14} />
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Details Modal */}
      {selectedPost && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            backgroundColor: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '20px',
          }}
        >
          <div className="card" style={{ maxWidth: '620px', width: '100%', padding: '28px', position: 'relative' }}>
            <button
              onClick={() => setSelectedPost(null)}
              style={{ position: 'absolute', top: '20px', right: '20px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
            >
              <X size={20} />
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              <div
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '12px',
                  backgroundColor: 'var(--primary-light)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--primary)',
                }}
              >
                <Building2 size={24} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700 }}>{selectedPost.opportunityHeadline}</h3>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  {selectedPost.opportunityType} • {selectedPost.companyType}
                </span>
              </div>
            </div>

            <div style={{ backgroundColor: 'var(--bg-main)', padding: '16px', borderRadius: '12px', marginBottom: '16px', fontSize: '13px' }}>
              <p style={{ margin: 0, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{selectedPost.opportunityDescription}</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '14px', marginBottom: '16px', fontSize: '13px' }}>
              <div>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>
                  {t('State', 'राज्य')}
                </span>
                <div style={{ fontWeight: 600 }}>{selectedPost.state || '—'}</div>
              </div>
              <div>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>
                  {t('City', 'शहर')}
                </span>
                <div style={{ fontWeight: 600 }}>{selectedPost.city || '—'}</div>
              </div>
              <div>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>
                  {t('Pincode', 'पिनकोड')}
                </span>
                <div style={{ fontWeight: 600 }}>{selectedPost.pincode || '—'}</div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '20px', fontSize: '13px' }}>
              <div>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>
                  {t('Contact Person', 'संपर्क व्यक्ति')}
                </span>
                <div style={{ fontWeight: 600 }}>{selectedPost.contactPersonName}</div>
              </div>
              <div>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>
                  {t('Direct Contact', 'संपर्क')}
                </span>
                <div style={{ fontWeight: 600 }}>
                  {selectedPost.mobileNumber} • {selectedPost.businessEmail}
                </div>
              </div>
              <div>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>
                  {t('Address', 'पता')}
                </span>
                <div style={{ fontWeight: 600 }}>{selectedPost.address}</div>
              </div>
              <div>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>
                  {t('Approval Status', 'अनुमोदन स्थिति')}
                </span>
                <div style={{ fontWeight: 600, textTransform: 'capitalize' }}>
                  {selectedPost.approvalStatus || 'pending'}
                </div>
              </div>
            </div>

            {selectedPost.rejectionReason && (
              <div style={{ backgroundColor: '#fef2f2', color: '#b91c1c', padding: '12px', borderRadius: '10px', marginBottom: '16px', fontSize: '13px' }}>
                <strong>{t('Rejection Reason', 'अस्वीकृति कारण')}:</strong> {selectedPost.rejectionReason}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button className="btn btn-secondary" onClick={() => setSelectedPost(null)}>
                {t('Close', 'बंद करें')}
              </button>
              {(selectedPost.approvalStatus || 'pending') !== 'approved' && (
                <button
                  className="btn btn-primary"
                  disabled={submittingId === selectedPost._id}
                  onClick={() => handleStatusChange(selectedPost._id, 'approved')}
                  style={{ backgroundColor: '#10b981', borderColor: '#10b981' }}
                >
                  <CheckCircle2 size={16} />
                  {t('Approve & Publish', 'स्वीकृत व प्रकाशित करें')}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Reject Reason Modal */}
      {rejectTarget && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            backgroundColor: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10000,
            padding: '20px',
          }}
        >
          <div className="card" style={{ maxWidth: '460px', width: '100%', padding: '24px' }}>
            <h3 style={{ margin: '0 0 8px', fontSize: '17px', fontWeight: 700 }}>
              {t('Reject Business Opportunity', 'व्यावसायिक अवसर अस्वीकृत करें')}
            </h3>
            <p style={{ margin: '0 0 14px', fontSize: '13px', color: 'var(--text-secondary)' }}>
              {rejectTarget.opportunityHeadline}
            </p>
            <textarea
              className="form-control"
              rows={3}
              placeholder={t('Enter rejection reason (min 3 chars)...', 'अस्वीकृति का कारण लिखें...')}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              style={{ marginBottom: '16px' }}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button className="btn btn-secondary" onClick={() => setRejectTarget(null)}>
                {t('Cancel', 'रद्द करें')}
              </button>
              <button
                className="btn btn-danger"
                disabled={submittingId === rejectTarget._id || rejectionReason.trim().length < 3}
                onClick={() => handleStatusChange(rejectTarget._id, 'rejected', rejectionReason)}
              >
                {t('Confirm Reject', 'अस्वीकृत करें')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BusinessPosts;
