import React, { useCallback, useEffect, useState } from 'react';
import {
  Building2,
  Briefcase,
  Eye,
  MapPin,
  Phone,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import { adminApi } from '../../_config/api';

const BusinessPosts = ({ isHindi }) => {
  const t = useCallback((en, hi) => (isHindi ? hi : en), [isHindi]);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [search, setSearch] = useState('');
  const [selectedPost, setSelectedPost] = useState(null);

  const fetchOpportunities = useCallback(async () => {
    try {
      const response = await adminApi.getBusinessOpportunities();
      const data = response?.data?.data;
      setPosts(Array.isArray(data) ? data : []);
      setErrorMsg('');
    } catch (error) {
      setErrorMsg(
        error?.response?.data?.message ||
          t('Failed to load business opportunities.', 'व्यावसायिक अवसर लोड करने में विफल।')
      );
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    fetchOpportunities();
  }, [fetchOpportunities]);

  const query = search.trim().toLowerCase();
  const filteredPosts = posts.filter((post) =>
    [
      post.opportunityHeadline,
      post.opportunityType,
      post.companyType,
      post.state,
      post.city,
      post.pincode,
      post.contactPersonName,
      post.companyId?.businessName,
    ].some((value) => (value || '').toLowerCase().includes(query))
  );

  const detail = (label, value) => (
    <div key={label}>
      <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>
        {label}
      </div>
      <div style={{ fontWeight: 600, overflowWrap: 'anywhere' }}>{value || '—'}</div>
    </div>
  );

  return (
    <div className="content">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '20px',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div>
          <h2 className="page-title" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Building2 size={26} color="var(--primary)" />
            {t('Business Opportunities', 'व्यावसायिक अवसर')}
          </h2>
          <p className="page-subtitle" style={{ margin: '4px 0 0' }}>
            {t(
              'Read-only view of business opportunity posts. Posts are published automatically.',
              'व्यावसायिक अवसर पोस्ट केवल देखने के लिए हैं। पोस्ट अपने-आप प्रकाशित होती हैं।'
            )}
          </p>
        </div>
        <button
          className="btn btn-secondary"
          onClick={() => {
            setLoading(true);
            fetchOpportunities();
          }}
          disabled={loading}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
        >
          <RefreshCw size={15} />
          {t('Refresh', 'रीफ्रेश')}
        </button>
      </div>

      <div
        className="card"
        style={{
          padding: '16px',
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ position: 'relative', flex: 1, minWidth: '260px' }}>
          <Search
            size={18}
            style={{
              position: 'absolute',
              left: '14px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-muted)',
            }}
          />
          <input
            type="text"
            className="form-control"
            placeholder={t(
              'Search by headline, location, contact, or company...',
              'शीर्षक, स्थान, संपर्क या कंपनी से खोजें...'
            )}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            style={{ paddingLeft: '42px' }}
          />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', fontSize: '13px' }}>
          <Briefcase size={16} />
          {t('Listings', 'लिस्टिंग्स')}: {filteredPosts.length}
        </div>
      </div>

      {errorMsg && (
        <div className="card" style={{ padding: '16px', marginBottom: '20px', color: '#ef4444', fontWeight: 600 }}>
          {errorMsg}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '20px' }}>
        {loading ? (
          <div className="card" style={{ gridColumn: '1 / -1', padding: '50px 20px', textAlign: 'center' }}>
            {t('Loading business opportunities...', 'व्यावसायिक अवसर लोड हो रहे हैं...')}
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="card" style={{ gridColumn: '1 / -1', padding: '50px 20px', textAlign: 'center' }}>
            <Building2
              size={40}
              color="var(--text-muted)"
              style={{ margin: '0 auto 12px', display: 'block', opacity: 0.5 }}
            />
            <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-secondary)' }}>
              {t('No business opportunities found.', 'कोई व्यावसायिक अवसर नहीं मिला।')}
            </h3>
          </div>
        ) : (
          filteredPosts.map((post) => (
            <div
              key={post._id}
              className="card"
              style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '20px' }}
            >
              <div>
                <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--primary)' }}>
                  {post.opportunityType || post.companyType}
                </div>
                <h3 style={{ fontSize: '16px', fontWeight: 700, margin: '4px 0', color: 'var(--text-primary)' }}>
                  {post.opportunityHeadline || '—'}
                </h3>
                {post.companyId?.businessName && (
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '10px' }}>
                    {post.companyId.businessName}
                  </div>
                )}
                <p
                  style={{
                    fontSize: '13px',
                    color: 'var(--text-secondary)',
                    lineHeight: 1.5,
                    marginBottom: '14px',
                    whiteSpace: 'pre-wrap',
                  }}
                >
                  {post.opportunityDescription}
                </p>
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
                  {detail(t('State', 'राज्य'), post.state)}
                  {detail(t('City', 'शहर'), post.city)}
                  {detail(t('Pincode', 'पिनकोड'), post.pincode)}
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
                    <span>{post.address || '—'}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Phone size={14} color="var(--primary)" />
                    <span>{post.contactPersonName} ({post.mobileNumber})</span>
                  </div>
                  <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                    {t('Investment', 'निवेश')}: {post.requiredInvest || '—'} · {t('Return', 'रिटर्न')}: {post.expectedReturn || '—'}
                  </div>
                </div>
              </div>
              <div style={{ borderTop: '1px solid var(--border)', paddingTop: '14px' }}>
                <button
                  className="btn btn-secondary"
                  onClick={() => setSelectedPost(post)}
                  style={{
                    width: '100%',
                    padding: '8px',
                    fontSize: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                  }}
                >
                  <Eye size={14} />
                  {t('View Details', 'विवरण देखें')}
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {selectedPost && (
        <div
          onClick={(event) => {
            if (event.target === event.currentTarget) setSelectedPost(null);
          }}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '20px',
          }}
        >
          <div
            className="card"
            style={{ maxWidth: '720px', width: '100%', maxHeight: '90vh', overflowY: 'auto', padding: '28px', position: 'relative' }}
          >
            <button
              aria-label={t('Close details', 'विवरण बंद करें')}
              onClick={() => setSelectedPost(null)}
              style={{
                position: 'absolute',
                top: '20px',
                right: '20px',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--text-muted)',
              }}
            >
              <X size={20} />
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px', paddingRight: '24px' }}>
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
                  flexShrink: 0,
                }}
              >
                <Building2 size={24} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700 }}>{selectedPost.opportunityHeadline}</h3>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  {selectedPost.opportunityType} · {selectedPost.companyType}
                </span>
              </div>
            </div>

            <div style={{ backgroundColor: 'var(--bg-main)', padding: '16px', borderRadius: '12px', marginBottom: '18px' }}>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600, marginBottom: '6px' }}>
                {t('Description', 'विवरण')}
              </div>
              <p style={{ margin: 0, color: 'var(--text-secondary)', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                {selectedPost.opportunityDescription || '—'}
              </p>
            </div>

            <h4 style={{ margin: '0 0 12px', fontSize: '14px' }}>{t('Opportunity Details', 'अवसर का विवरण')}</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '14px', marginBottom: '20px', fontSize: '13px' }}>
              {detail(t('Opportunity Type', 'अवसर का प्रकार'), selectedPost.opportunityType)}
              {detail(t('Company Type', 'कंपनी का प्रकार'), selectedPost.companyType)}
              {detail(t('Investment Required', 'आवश्यक निवेश'), selectedPost.requiredInvest)}
              {detail(t('Area', 'क्षेत्रफल'), selectedPost.area)}
              {detail(t('Expected Return', 'अपेक्षित रिटर्न'), selectedPost.expectedReturn)}
              {detail(t('Listing Status', 'लिस्टिंग स्थिति'), selectedPost.status)}
              {detail(t('State', 'राज्य'), selectedPost.state)}
              {detail(t('City', 'शहर'), selectedPost.city)}
              {detail(t('Pincode', 'पिनकोड'), selectedPost.pincode)}
              {detail(t('Address', 'पता'), selectedPost.address)}
            </div>

            <h4 style={{ margin: '0 0 12px', fontSize: '14px' }}>{t('Contact Details', 'संपर्क विवरण')}</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '14px', marginBottom: '20px', fontSize: '13px' }}>
              {detail(t('Contact Person', 'संपर्क व्यक्ति'), selectedPost.contactPersonName)}
              {detail(t('Mobile Number', 'मोबाइल नंबर'), selectedPost.mobileNumber)}
              {detail(t('Business Email', 'व्यावसायिक ईमेल'), selectedPost.businessEmail)}
            </div>

            <h4 style={{ margin: '0 0 12px', fontSize: '14px' }}>{t('Company & Owner', 'कंपनी और मालिक')}</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '14px', marginBottom: '20px', fontSize: '13px' }}>
              {detail(t('Business Name', 'व्यवसाय का नाम'), selectedPost.companyId?.businessName)}
              {detail(t('GST Number', 'जीएसटी नंबर'), selectedPost.companyId?.gstNumber)}
              {detail(t('Business Category', 'व्यवसाय श्रेणी'), selectedPost.companyId?.category)}
              {detail(t('Company Profile Status', 'कंपनी प्रोफ़ाइल स्थिति'), selectedPost.companyId?.status)}
              {detail(t('Owner Name', 'मालिक का नाम'), selectedPost.ownerId?.name)}
              {detail(t('Owner Email', 'मालिक का ईमेल'), selectedPost.ownerId?.email)}
              {detail(t('Owner Phone', 'मालिक का फ़ोन'), selectedPost.ownerId?.phone)}
              {detail(
                t('Created', 'बनाया गया'),
                selectedPost.createdAt ? new Date(selectedPost.createdAt).toLocaleString() : '—'
              )}
            </div>

            {selectedPost.closingComment && (
              <div style={{ backgroundColor: 'var(--bg-main)', padding: '12px', borderRadius: '10px', marginBottom: '16px', fontSize: '13px' }}>
                <strong>{t('Closing Comment', 'बंद करने की टिप्पणी')}:</strong> {selectedPost.closingComment}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary" onClick={() => setSelectedPost(null)}>
                {t('Close', 'बंद करें')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BusinessPosts;
