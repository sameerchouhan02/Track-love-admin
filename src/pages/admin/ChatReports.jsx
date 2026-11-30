import React, { useState } from 'react';
import { ShieldAlert, Radio, Send, CheckCircle2, AlertCircle, Users } from 'lucide-react';
import { apiClient } from '../../_config/api';

const BROADCAST_AUDIENCES = [
  {
    value: 'all',
    labelEn: 'All Users',
    labelHi: 'सभी उपयोगकर्ता (All Users)',
    ctaEn: 'Send Firebase Push to All Users',
    ctaHi: 'सभी उपयोगकर्ताओं को Firebase सूचना भेजें',
  },
  {
    value: 'adults',
    labelEn: 'Only Adults',
    labelHi: 'केवल वयस्क (Only Adults)',
    ctaEn: 'Send Firebase Push to Adults',
    ctaHi: 'वयस्क उपयोगकर्ताओं को Firebase सूचना भेजें',
  },
  {
    value: 'child',
    labelEn: 'Only Child',
    labelHi: 'केवल बच्चे (Only Child)',
    ctaEn: 'Send Firebase Push to Child Users',
    ctaHi: 'चाइल्ड उपयोगकर्ताओं को Firebase सूचना भेजें',
  },
  {
    value: 'company',
    labelEn: 'Only Company',
    labelHi: 'केवल कंपनी (Only Company)',
    ctaEn: 'Send Firebase Push to Companies',
    ctaHi: 'कंपनी उपयोगकर्ताओं को Firebase सूचना भेजें',
  },
];

const ChatReports = ({ isHindi }) => {
  const [announcement, setAnnouncement] = useState('');
  const [targetAudience, setTargetAudience] = useState('all');
  const [broadcasted, setBroadcasted] = useState(false);
  const [successInfo, setSuccessInfo] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const t = (en, hi) => (isHindi ? hi : en);
  const selectedAudienceMeta =
    BROADCAST_AUDIENCES.find((item) => item.value === targetAudience) || BROADCAST_AUDIENCES[0];

  const handleBroadcast = async (e) => {
    e.preventDefault();
    if (!announcement.trim()) return;

    try {
      setIsSending(true);
      setErrorMsg('');

      // Backend API ko Firebase Push Notification bhejne ki request
      const res = await apiClient.post('/sos/broadcast', {
        title: '🚨 EMERGENCY SAFETY ALERT',
        message: announcement.trim(),
        severity: 'critical',
        targetAudience,
      });

      if (res.data?.success) {
        setSuccessInfo(res.data.message || 'Firebase Push notification sent successfully!');
        setBroadcasted(true);
        setAnnouncement('');
        setTimeout(() => setBroadcasted(false), 5000);
      }
    } catch (err) {
      console.error('Emergency broadcast failed.');
      setErrorMsg(err?.response?.data?.message || err?.message || 'Failed to send notification');
      setTimeout(() => setErrorMsg(''), 4000);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="content">
      {/* Success Toast */}
      {broadcasted && (
        <div style={{
          position: 'fixed',
          top: '24px',
          right: '24px',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '14px 20px',
          borderRadius: '12px',
          background: '#10b981',
          color: '#ffffff',
          boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.2)',
          fontSize: '14.5px',
          fontWeight: '600',
          animation: 'pageEnter 0.25s ease-out'
        }}>
          <CheckCircle2 size={20} />
          <span>{successInfo || t('Broadcast notification sent to all users!', 'सभी उपयोगकर्ताओं को सूचना भेजी गई!')}</span>
        </div>
      )}

      {/* Error Toast */}
      {errorMsg && (
        <div style={{
          position: 'fixed',
          top: '24px',
          right: '24px',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '14px 20px',
          borderRadius: '12px',
          background: '#ef4444',
          color: '#ffffff',
          boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.2)',
          fontSize: '14.5px',
          fontWeight: '600',
          animation: 'pageEnter 0.25s ease-out'
        }}>
          <AlertCircle size={20} />
          <span>{errorMsg}</span>
        </div>
      )}

      <div style={{ marginBottom: '8px' }}>
        <h2 className="page-title">{t('Communications & Emergency Broadcast', 'संचार और आपातकालीन प्रसारण')}</h2>
        <p className="page-subtitle">
          {t('Review community safety flags and push instant Firebase notifications to all users.', 'उपयोगकर्ता सुरक्षा और सभी उपयोगकर्ताओं को त्वरित सूचनाएं भेजें।')}
        </p>
      </div>
      
      <div className="grid-2">
        {/* Reported Chats Section */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#fee2e2', color: '#dc2626', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ShieldAlert size={20} />
            </div>
            <h3 className="section-title" style={{ margin: 0 }}>
              {t('Reported Chats', 'रिपोर्ट की गई चैट')}
            </h3>
          </div>

          <p style={{ fontSize: '13.5px', color: 'var(--text-muted)', marginBottom: '20px' }}>
            {t('Review conversations flagged by users for abuse or policy violations.', 'दुर्व्यवहार के लिए रिपोर्ट की गई बातचीत की समीक्षा करें।')}
          </p>

          <div className="empty-state" style={{ flex: 1, padding: '40px 20px' }}>
            <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: '#dcfce7', color: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
              <CheckCircle2 size={32} />
            </div>
            <div style={{ fontSize: '16px', fontWeight: '700', color: 'var(--text-main)', marginBottom: '4px' }}>
              {t('All Caught Up!', 'सब कुछ साफ़ है!')}
            </div>
            <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
              {t('Zero pending chat abuse reports requiring moderation.', 'कोई लंबित रिपोर्ट नहीं।')}
            </div>
          </div>
        </div>

        {/* Global Broadcast Section */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#e0f2fe', color: '#0284c7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Radio size={20} />
            </div>
            <h3 className="section-title" style={{ margin: 0 }}>
              {t('Global Emergency Broadcast', 'वैश्विक आपातकालीन प्रसारण')}
            </h3>
          </div>

          <p style={{ fontSize: '13.5px', color: 'var(--text-muted)', marginBottom: '20px' }}>
            {t(
              'Push an instant Firebase popup notification with sound to all users or a selected user group.',
              'सभी उपयोगकर्ताओं या चुने हुए ग्रुप (Adults, Child, Company) को तुरंत सूचना भेजें।'
            )}
          </p>

          <form onSubmit={handleBroadcast}>
            <div className="form-group" style={{ marginBottom: '14px' }}>
              <label
                htmlFor="broadcast-audience"
                className="form-label"
                style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <Users size={15} color="#0284c7" />
                <span>{t('Target Audience (Filter)', 'लक्षित उपयोगकर्ता (फ़िल्टर)')}</span>
              </label>
              <select
                id="broadcast-audience"
                className="form-control"
                value={targetAudience}
                onChange={(e) => setTargetAudience(e.target.value)}
                disabled={isSending}
              >
                {BROADCAST_AUDIENCES.map((item) => (
                  <option key={item.value} value={item.value}>
                    {t(item.labelEn, item.labelHi)}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">{t('Emergency Announcement Message', 'आपातकालीन संदेश')}</label>
              <textarea 
                className="form-control"
                placeholder={t(
                  `Type emergency message for ${selectedAudienceMeta.labelEn.toLowerCase()}...`,
                  `${selectedAudienceMeta.labelHi} के लिए संदेश लिखें...`
                )}
                value={announcement}
                onChange={(e) => setAnnouncement(e.target.value)}
                required
                style={{ minHeight: '130px' }}
              ></textarea>
            </div>
            <button 
              type="submit" 
              className="btn btn-primary" 
              disabled={isSending}
              style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
            >
              {isSending ? (
                <>Broadcasting Notification via Firebase...</>
              ) : (
                <>
                  <Send size={16} />
                  {t(selectedAudienceMeta.ctaEn, selectedAudienceMeta.ctaHi)}
                </>
              )}
            </button>
          </form>
        </div>

      </div>
    </div>
  );
};

export default ChatReports;
