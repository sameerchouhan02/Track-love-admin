import React, { useState, useEffect, useCallback } from "react";
import {
  ShieldCheck,
  Link2,
  CheckCircle2,
  AlertTriangle,
  Database,
  KeyRound,
  FileWarning,
  RefreshCw,
  Clock,
} from "lucide-react";
import { DPDPA_CATEGORIES } from "../../data/dpdpaAuditMockData";
import { adminApi } from "../../_config/api";

const shortHash = (val) => {
  if (!val) return "—";
  if (val === "GENESIS") return "GENESIS";
  if (val.length <= 18) return val;
  return `${val.slice(0, 12)}…${val.slice(-8)}`;
};

const DpdpaIntegrityTab = ({ auditLogs, isHindi, onNotify }) => {
  const t = (en, hi) => (isHindi ? hi : en);

  const [chainReport, setChainReport] = useState(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [deadLetterEvents, setDeadLetterEvents] = useState([]);
  const [loadingDeadLetter, setLoadingDeadLetter] = useState(false);

  const fetchDeadLetter = useCallback(async () => {
    setLoadingDeadLetter(true);
    try {
      const res = await adminApi.getDpdpaDeadLetterLogs();
      setDeadLetterEvents(res.data?.data || []);
    } catch (err) {
      onNotify?.(err.message || t("Failed to load dead-letter logs", "डेड-लेटर लॉग लोड नहीं हो पाए"));
    } finally {
      setLoadingDeadLetter(false);
    }
  }, [onNotify, isHindi]);

  useEffect(() => {
    fetchDeadLetter();
  }, [fetchDeadLetter]);

  const handleRunFullChainVerify = async () => {
    setIsVerifying(true);
    try {
      const res = await adminApi.verifyDpdpaAuditChain();
      const report = res.data?.data || { total: 0, validCount: 0, tamperedCount: 0, tampered: [] };
      const tamperedSeqSet = new Set((report.tampered || []).map((item) => item.sequence_id));
      const sorted = [...auditLogs].sort((a, b) => a.sequence_id - b.sequence_id);
      const rows = sorted.map((rec) => ({
        sequence_id: rec.sequence_id,
        event_code: rec.event_code,
        category_id: rec.category_id,
        previous_hash: rec.previous_hash,
        integrity_hash: rec.integrity_hash,
        ok: !tamperedSeqSet.has(rec.sequence_id),
      }));

      setChainReport({
        checkedAt: new Date().toISOString(),
        total: report.total,
        validCount: report.validCount,
        tamperedCount: report.tamperedCount,
        rows,
      });

      onNotify?.(
        t(
          `Hash chain verified: ${report.validCount}/${report.total} records intact`,
          `हैश चेन सत्यापित: ${report.validCount}/${report.total} रिकॉर्ड सुरक्षित`
        )
      );
    } catch (err) {
      onNotify?.(err.message || t("Chain verification failed", "चेन सत्यापन विफल रहा"));
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      {/* MongoDB Server Checklist Cards (PDF Section 4) */}
      <div className="grid-4" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))" }}>
        <div className="card" style={{ padding: "20px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "10px" }}>
            <div style={{ width: "40px", height: "40px", borderRadius: "10px", background: "#eff6ff", color: "#2563eb", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Database size={20} />
            </div>
            <span className="badge success">{t("MongoDB Append-Only", "MongoDB अपेंड-ओनली")}</span>
          </div>
          <div style={{ fontSize: "14px", fontWeight: 700 }}>
            {t("Collection & Role Isolation", "कलेक्शन व रोल आइसोलेशन")}
          </div>
          <p style={{ fontSize: "12.5px", color: "var(--text-muted)", margin: "6px 0 0", lineHeight: 1.5 }}>
            {t(
              "`dpdpa_audit_logs` blocks update/delete via Mongoose hooks; sequential writes serialized via Redis lock.",
              "`dpdpa_audit_logs` में अपडेट/डिलीट ब्लॉक हैं और Redis लॉक से सीक्वेंशियल चेन सुरक्षित रहती है।"
            )}
          </p>
        </div>

        <div className="card" style={{ padding: "20px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "10px" }}>
            <div style={{ width: "40px", height: "40px", borderRadius: "10px", background: "#ecfdf5", color: "#059669", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <KeyRound size={20} />
            </div>
            <span className="badge info">HMAC-SHA256</span>
          </div>
          <div style={{ fontSize: "14px", fontWeight: 700 }}>
            {t("Isolated Salt Management", "आइसोलेटेड सॉल्ट प्रबंधन")}
          </div>
          <p style={{ fontSize: "12.5px", color: "var(--text-muted)", margin: "6px 0 0", lineHeight: 1.5 }}>
            {t(
              "`DPDPA_AUDIT_HMAC_SALT` (32+ chars) hashes actor/subject/IP identifiers before storage.",
              "`DPDPA_AUDIT_HMAC_SALT` (32+ अक्षर) से actor/subject/IP पहचान हैश की जाती हैं।"
            )}
          </p>
        </div>

        <div className="card" style={{ padding: "20px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "10px" }}>
            <div style={{ width: "40px", height: "40px", borderRadius: "10px", background: "#fef3c7", color: "#d97706", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <FileWarning size={20} />
            </div>
            <span className="badge warning">{deadLetterEvents.length} {t("Dead-Letter", "डेड-लेटर")}</span>
          </div>
          <div style={{ fontSize: "14px", fontWeight: 700 }}>
            {t("Ajv Draft 2020-12 & Dead-Letter", "Ajv स्कीमा व डेड-लेटर")}
          </div>
          <p style={{ fontSize: "12.5px", color: "var(--text-muted)", margin: "6px 0 0", lineHeight: 1.5 }}>
            {t(
              "Malformed or failed events are rejected before DB write and recorded to NDJSON dead-letter queue.",
              "अमान्य इवेंट DB में जाने से पहले रिजेक्ट होकर NDJSON डेड-लेटर में दर्ज होते हैं।"
            )}
          </p>
        </div>
      </div>

      {/* Interactive Hash Chain Verifier */}
      <div className="card" style={{ padding: "22px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "12px",
            marginBottom: "14px",
          }}
        >
          <div>
            <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 800, display: "flex", alignItems: "center", gap: "8px" }}>
              <Link2 size={18} color="var(--primary)" />
              {t("Tamper-Evident SHA-256 Hash Chain Verifier", "SHA-256 हैश चेन सत्यापन")}
            </h3>
            <p style={{ margin: "4px 0 0", fontSize: "12.5px", color: "var(--text-muted)" }}>
              {t(
                "Runs server-side SHA-256 verification across all records in `dpdpa_audit_logs` from GENESIS to latest sequence.",
                "GENESIS से नवीनतम रिकॉर्ड तक सभी `dpdpa_audit_logs` की सर्वर-साइड SHA-256 चेन सत्यापित करता है।"
              )}
            </p>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleRunFullChainVerify}
            disabled={isVerifying}
          >
            <RefreshCw size={16} />
            {isVerifying
              ? t("Verifying...", "सत्यापन हो रहा है...")
              : t("Verify Full Hash Chain", "पूरी हैश चेन जांचें")}
          </button>
        </div>

        {chainReport && (
          <div>
            <div
              style={{
                padding: "12px 16px",
                borderRadius: "10px",
                marginBottom: "14px",
                background: chainReport.tamperedCount === 0 ? "#ecfdf5" : "#fef2f2",
                border: `1px solid ${chainReport.tamperedCount === 0 ? "#a7f3d0" : "#fecaca"}`,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "10px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 700, fontSize: "13px", color: chainReport.tamperedCount === 0 ? "#065f46" : "#991b1b" }}>
                {chainReport.tamperedCount === 0 ? <CheckCircle2 size={18} /> : <AlertTriangle size={18} />}
                {chainReport.tamperedCount === 0
                  ? t(
                      `CHAIN INTACT: ${chainReport.validCount}/${chainReport.total} records verified from GENESIS.`,
                      `चेन सुरक्षित: ${chainReport.validCount}/${chainReport.total} रिकॉर्ड सत्यापित।`
                    )
                  : t(
                      `TAMPER ALERT: ${chainReport.tamperedCount} record(s) failed verification.`,
                      `चेतावनी: ${chainReport.tamperedCount} रिकॉर्ड मेल नहीं खाए।`
                    )}
              </div>
              <span style={{ fontSize: "11.5px", fontFamily: "monospace", color: "var(--text-muted)" }}>
                Checked: {chainReport.checkedAt}
              </span>
            </div>

            {chainReport.rows.length > 0 && (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Seq #</th>
                      <th>Event Code</th>
                      <th>Previous Hash</th>
                      <th>Integrity Hash</th>
                      <th>Chain Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {chainReport.rows.map((r) => (
                      <tr key={r.sequence_id}>
                        <td style={{ fontWeight: 700, fontFamily: "monospace" }}>#{r.sequence_id}</td>
                        <td>
                          <span className="badge info" style={{ marginRight: "6px" }}>Cat {r.category_id}</span>
                          <span style={{ fontFamily: "monospace", fontSize: "12px", fontWeight: 600 }}>{r.event_code}</span>
                        </td>
                        <td style={{ fontFamily: "monospace", fontSize: "11.5px", color: "var(--text-muted)" }}>
                          {shortHash(r.previous_hash)}
                        </td>
                        <td style={{ fontFamily: "monospace", fontSize: "11.5px" }}>
                          {shortHash(r.integrity_hash)}
                        </td>
                        <td>
                          {r.ok ? (
                            <span className="badge success">
                              <CheckCircle2 size={12} /> Verified
                            </span>
                          ) : (
                            <span className="badge danger">
                              <AlertTriangle size={12} /> Mismatch
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 12-Category Retention Policy Matrix */}
      <div className="card" style={{ padding: "22px" }}>
        <h3 style={{ margin: "0 0 12px", fontSize: "16px", fontWeight: 800, display: "flex", alignItems: "center", gap: "8px" }}>
          <Clock size={18} color="var(--primary)" />
          {t("DPDPA 2023 & CERT-In Retention Matrix (12 Categories)", "DPDPA 2023 व CERT-In अवधारण नीति (12 श्रेणियाँ)")}
        </h3>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Cat</th>
                <th>{t("Category Name", "श्रेणी का नाम")}</th>
                <th>{t("Standard Event Codes", "मानक इवेंट कोड")}</th>
                <th>{t("Retention & Hot Storage", "अवधारण नीति")}</th>
              </tr>
            </thead>
            <tbody>
              {DPDPA_CATEGORIES.map((cat) => (
                <tr key={cat.id}>
                  <td style={{ fontWeight: 800, color: "var(--primary)" }}>#{cat.id}</td>
                  <td style={{ fontWeight: 600 }}>{isHindi ? cat.nameHi : cat.name}</td>
                  <td style={{ fontFamily: "monospace", fontSize: "11.5px", color: "var(--text-secondary)" }}>
                    {cat.eventCodes.join(", ")}
                  </td>
                  <td>
                    <span className={cat.retentionDays >= 1825 ? "badge warning" : "badge info"}>
                      <ShieldCheck size={12} /> {cat.retentionPolicy} ({cat.retentionDays}d)
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Dead-Letter NDJSON Queue */}
      <div className="card" style={{ padding: "22px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px", flexWrap: "wrap", gap: "10px" }}>
          <div>
            <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 800, display: "flex", alignItems: "center", gap: "8px" }}>
              <FileWarning size={18} color="#d97706" />
              {t("Schema Validation Dead-Letter Queue (NDJSON)", "स्कीमा सत्यापन डेड-लेटर कतार")}
            </h3>
            <p style={{ margin: "4px 0 0", fontSize: "12.5px", color: "var(--text-muted)" }}>
              {t(
                "Live entries from `DPDPA_DEAD_LETTER_FILE` rejected by Ajv Draft 2020-12 validation or write errors.",
                "`DPDPA_DEAD_LETTER_FILE` से अस्वीकृत या विफल इवेंट्स की लाइव सूची।"
              )}
            </p>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={fetchDeadLetter}
            disabled={loadingDeadLetter}
          >
            <RefreshCw size={14} /> {loadingDeadLetter ? t("Refreshing...", "लोड हो रहा है...") : t("Refresh", "रिफ्रेश")}
          </button>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>{t("Failed At (UTC)", "असफल समय (UTC)")}</th>
                <th>{t("Validation / Write Error", "त्रुटि विवरण")}</th>
                <th>{t("Rejected Input", "अस्वीकृत पेलोड")}</th>
              </tr>
            </thead>
            <tbody>
              {deadLetterEvents.length === 0 ? (
                <tr>
                  <td colSpan="3" style={{ textAlign: "center", padding: "28px 0", color: "var(--text-muted)" }}>
                    {t("No dead-letter audit failures recorded.", "कोई डेड-लेटर विफलता दर्ज नहीं है।")}
                  </td>
                </tr>
              ) : (
                deadLetterEvents.map((item, idx) => (
                  <tr key={idx}>
                    <td style={{ fontFamily: "monospace", fontSize: "12px", whiteSpace: "nowrap" }}>
                      {item.failed_at_utc}
                    </td>
                    <td style={{ color: "#b91c1c", fontSize: "12.5px", fontWeight: 600 }}>
                      {item.error}
                    </td>
                    <td>
                      <pre
                        style={{
                          margin: 0,
                          padding: "8px 10px",
                          background: "#f8fafc",
                          border: "1px solid var(--border)",
                          borderRadius: "8px",
                          fontSize: "11px",
                          maxWidth: "380px",
                          overflowX: "auto",
                        }}
                      >
                        {JSON.stringify(item.raw_input, null, 2)}
                      </pre>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DpdpaIntegrityTab;
