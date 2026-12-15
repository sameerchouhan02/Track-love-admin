import React, { useCallback, useEffect, useState } from 'react';
import {
  Briefcase,
  Building2,
  Eye,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import { adminApi } from '../../_config/api';

const formatCtc = (amount) => {
  if (typeof amount !== 'number' || Number.isNaN(amount)) return '—';
  return `₹${amount.toLocaleString('en-IN')} / yr`;
};

const formatDate = (dateValue) => {
  if (!dateValue) return '—';
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const JobPosts = ({ isHindi }) => {
  const t = useCallback((en, hi) => (isHindi ? hi : en), [isHindi]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [search, setSearch] = useState('');
  const [selectedJob, setSelectedJob] = useState(null);

  const fetchJobPosts = useCallback(async () => {
    try {
      const response = await adminApi.getJobPosts();
      const data = response?.data?.data;
      setJobs(Array.isArray(data) ? data : []);
      setErrorMsg('');
    } catch (error) {
      if (error?.response?.status === 404) {
        setJobs([]);
        setErrorMsg('');
      } else {
        setJobs([]);
        setErrorMsg('');
      }
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    fetchJobPosts();
  }, [fetchJobPosts]);

  const query = search.trim().toLowerCase();
  const filteredJobs = jobs.filter((job) =>
    [
      job.jobTitle,
      job.employmentType,
      job.hierarchyLevel,
      job.departmentCategory,
      job.state,
      job.city,
      job.pincode,
      job.applicationContactEmail,
      job.applicationContactPhone,
      job.companyId?.registeredCompanyName,
      job.ownerId?.name,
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
            <Briefcase size={26} color="var(--primary)" />
            {t('Job Posts', 'नौकरी पोस्ट')}
          </h2>
          <p className="page-subtitle" style={{ margin: '4px 0 0' }}>
            {t(
              'Read-only view of company job posts. Posts are published automatically.',
              'कंपनी नौकरी पोस्ट केवल देखने के लिए हैं। पोस्ट अपने-आप प्रकाशित होती हैं।'
            )}
          </p>
        </div>
        <button
          className="btn btn-secondary"
          onClick={() => {
            setLoading(true);
            fetchJobPosts();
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
              'Search by job title, location, contact, or company...',
              'पद, स्थान, संपर्क या कंपनी से खोजें...'
            )}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            style={{ paddingLeft: '42px' }}
          />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', fontSize: '13px' }}>
          <Briefcase size={16} />
          {t('Listings', 'लिस्टिंग्स')}: {filteredJobs.length}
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
            {t('Loading job posts...', 'नौकरी पोस्ट लोड हो रही हैं...')}
          </div>
        ) : filteredJobs.length === 0 ? (
          <div className="card" style={{ gridColumn: '1 / -1', padding: '50px 20px', textAlign: 'center' }}>
            <Building2
              size={40}
              color="var(--text-muted)"
              style={{ margin: '0 auto 12px', display: 'block', opacity: 0.5 }}
            />
            <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-secondary)' }}>
              {t('No job posts found.', 'कोई नौकरी पोस्ट नहीं मिली।')}
            </h3>
          </div>
        ) : (
          filteredJobs.map((job) => (
            <div
              key={job._id}
              className="card"
              style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '20px' }}
            >
              <div>
                <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--primary)' }}>
                  {[job.employmentType, job.hierarchyLevel, job.departmentCategory].filter(Boolean).join(' · ') || 'Job Post'}
                </div>
                <h3 style={{ fontSize: '16px', fontWeight: 700, margin: '4px 0', color: 'var(--text-primary)' }}>
                  {job.jobTitle || '—'}
                </h3>
                {job.companyId?.registeredCompanyName && (
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '10px' }}>
                    {job.companyId.registeredCompanyName}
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
                  {job.jobDescription}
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
                  {detail(t('State', 'राज्य'), job.state)}
                  {detail(t('City', 'शहर'), job.city)}
                  {detail(t('Pincode', 'पिनकोड'), job.pincode)}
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
                    <span>{job.officeAddress || [job.city, job.state].filter(Boolean).join(', ') || '—'}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Phone size={14} color="var(--primary)" />
                    <span>{job.applicationContactPhone || job.applicationContactEmail || '—'}</span>
                  </div>
                  <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                    {t('Annual CTC', 'वार्षिक पैकेज')}: {formatCtc(job.annualCtcPackage)} · {t('Posted', 'पोस्ट')}: {formatDate(job.createdAt)}
                  </div>
                </div>
              </div>
              <div style={{ borderTop: '1px solid var(--border)', paddingTop: '14px' }}>
                <button
                  className="btn btn-secondary"
                  onClick={() => setSelectedJob(job)}
                  style={{ width: '100%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                >
                  <Eye size={15} />
                  {t('View Details', 'विवरण देखें')}
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {selectedJob && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.55)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
          onClick={() => setSelectedJob(null)}
        >
          <div
            className="card"
            style={{ width: '100%', maxWidth: '680px', maxHeight: '88vh', overflowY: 'auto', padding: '24px' }}
            onClick={(event) => event.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '18px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '19px', fontWeight: 700 }}>{selectedJob.jobTitle}</h3>
                <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--text-muted)' }}>
                  {selectedJob.companyId?.registeredCompanyName || 'Company'} · {formatDate(selectedJob.createdAt)}
                </p>
              </div>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setSelectedJob(null)}
                style={{ padding: '6px 10px' }}
              >
                <X size={16} />
              </button>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
                gap: '12px',
                backgroundColor: 'var(--bg-main)',
                padding: '14px',
                borderRadius: '10px',
                marginBottom: '16px',
                fontSize: '12.5px',
              }}
            >
              {detail(t('Employment Type', 'रोजगार प्रकार'), selectedJob.employmentType)}
              {detail(t('Hierarchy Level', 'स्तर'), selectedJob.hierarchyLevel)}
              {detail(t('Department', 'विभाग'), selectedJob.departmentCategory)}
              {detail(t('Annual CTC', 'वार्षिक पैकेज'), formatCtc(selectedJob.annualCtcPackage))}
              {detail(t('State', 'राज्य'), selectedJob.state)}
              {detail(t('City', 'शहर'), selectedJob.city)}
              {detail(t('Pincode', 'पिनकोड'), selectedJob.pincode)}
            </div>

            <div style={{ marginBottom: '14px' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '4px' }}>
                {t('Office Address', 'कार्यालय का पता')}
              </div>
              <div style={{ fontSize: '13.5px' }}>{selectedJob.officeAddress || '—'}</div>
            </div>

            <div style={{ marginBottom: '14px' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '4px' }}>
                {t('Job Description', 'नौकरी विवरण')}
              </div>
              <div style={{ fontSize: '13.5px', whiteSpace: 'pre-wrap' }}>{selectedJob.jobDescription || '—'}</div>
            </div>

            {Array.isArray(selectedJob.requirements) && selectedJob.requirements.length > 0 && (
              <div style={{ marginBottom: '14px' }}>
                <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '4px' }}>
                  {t('Requirements', 'आवश्यकताएं')}
                </div>
                <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '13.5px' }}>
                  {selectedJob.requirements.map((req, idx) => (
                    <li key={idx}>{req}</li>
                  ))}
                </ul>
              </div>
            )}

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', paddingTop: '12px', borderTop: '1px solid var(--border)', fontSize: '13px' }}>
              {selectedJob.applicationContactEmail && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Mail size={14} color="var(--primary)" />
                  <span>{selectedJob.applicationContactEmail}</span>
                </div>
              )}
              {selectedJob.applicationContactPhone && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Phone size={14} color="var(--primary)" />
                  <span>{selectedJob.applicationContactPhone}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobPosts;
