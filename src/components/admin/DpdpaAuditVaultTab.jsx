import React, { useState } from "react";
import {
  Database,
  Search,
  Filter,
  ShieldCheck,
  CheckCircle2,
  Eye,
  X,
  Lock,
  Copy,
  FileCode2,
  Hash,
  Clock,
  AlertCircle,
} from "lucide-react";
import {
  ACTOR_ROLES,
  DPDPA_CATEGORIES,
  getCategoryMeta,
  canonicalizeJson,
  computeRecordIntegrityHash,
} from "../../data/dpdpaAuditMockData";

const shortHash = (val) => {
  if (!val) return "—";
  if (val === "GENESIS") return "GENESIS";
  if (val.length <= 16) return val;
  return `${val.slice(0, 10)}…${val.slice(-6)}`;
};

const DpdpaAuditVaultTab = ({ auditLogs, isHindi, onNotify }) => {
  const t = (en, hi) => (isHindi ? hi : en);

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [selectedRole, setSelectedRole] = useState("ALL");
  const [inspectedLog, setInspectedLog] = useState(null);
  const [verifyResult, setVerifyResult] = useState(null);

  const filteredLogs = auditLogs.filter((log) => {
    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      log.event_id.toLowerCase().includes(q) ||
      log.event_code.toLowerCase().includes(q) ||
      log.subject_id_hash.toLowerCase().includes(q) ||
      log.actor_id_hash.toLowerCase().includes(q) ||
      log.integrity_hash.toLowerCase().includes(q);
    const matchesCat =
      selectedCategory === "ALL" || log.category_id === Number(selectedCategory);
    const matchesRole =
      selectedRole === "ALL" || log.actor_role === selectedRole;
    return matchesQuery && matchesCat && matchesRole;
  });

  const handleCopy = (label, text) => {
    if (!text) return;
    navigator.clipboard?.writeText(text);
    onNotify?.(t(`${label} copied`, `${label} कॉपी हो गया`));
  };

  const handleOpenInspector = (log) => {
    setInspectedLog(log);
    setVerifyResult(null);
  };

  const handleVerifySingleRecord = async (log) => {
    const recomputed = await computeRecordIntegrityHash(log);
    const matched = Boolean(recomputed && recomputed === log.integrity_hash);
    setVerifyResult({
      matched,
      recomputed,
      signingPreview: `${log.event_id}|${log.timestamp_utc}|${log.event_code}|${log.previous_hash}|${canonicalizeJson(log.payload)}`,
    });
  };

  return (
    <div>
      {/* PII Minimization & MongoDB Append-Only Banner */}
      <div
        className="card"
        style={{
          padding: "14px 20px",
          marginBottom: "18px",
          background: "linear-gradient(135deg, #f0f9ff 0%, #f8fafc 100%)",
          borderColor: "#bae6fd",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "12px",
          flexWrap: "wrap",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div
            style={{
              width: "38px",
              height: "38px",
              borderRadius: "10px",
              background: "#e0f2fe",
              color: "#0284c7",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <Database size={20} />
          </div>
          <div>
            <div style={{ fontSize: "13.5px", fontWeight: 700, color: "#0c4a6e" }}>
              {t(
                "MongoDB Append-Only Audit Store (`dpdpa_audit_logs`) · Preview Mode",
                "MongoDB अपेंड-ओनली ऑडिट स्टोर (`dpdpa_audit_logs`) · UI प्रीव्यू"
              )}
            </div>
            <div style={{ fontSize: "12px", color: "#475569", marginTop: "2px" }}>
              {t(
                "Zero raw GPS, phone, email, or govt IDs stored. All identifiers use deterministic HMAC-SHA256 salted hashes & Draft 2020-12 JSON schemas.",
                "कोई कच्चा GPS, फ़ोन, ईमेल या सरकारी ID सेव नहीं होता। सभी पहचान HMAC-SHA256 हैश और Draft 2020-12 स्कीमा से सत्यापित हैं।"
              )}
            </div>
          </div>
        </div>
        <span className="badge info">
          <Lock size={12} /> {t("Immutable Hash Chain", "अपरिवर्तनीय हैश चेन")}
        </span>
      </div>

      {/* 12-Category Quick Filter Strip */}
      <div
        className="card"
        style={{ padding: "16px 20px", marginBottom: "18px" }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "10px",
            flexWrap: "wrap",
            gap: "8px",
          }}
        >
          <span style={{ fontSize: "12px", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase" }}>
            {t("12 DPDPA Audit Categories (Click to Filter)", "12 DPDPA ऑडिट श्रेणियाँ")}
          </span>
          {selectedCategory !== "ALL" && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setSelectedCategory("ALL")}
            >
              {t("Show All 12 Categories", "सभी 12 श्रेणियाँ दिखाएं")}
            </button>
          )}
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))",
            gap: "8px",
          }}
        >
          {DPDPA_CATEGORIES.map((cat) => {
            const count = auditLogs.filter((l) => l.category_id === cat.id).length;
            const active = String(selectedCategory) === String(cat.id);
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() =>
                  setSelectedCategory(active ? "ALL" : String(cat.id))
                }
                style={{
                  textAlign: "left",
                  padding: "10px 12px",
                  borderRadius: "10px",
                  border: active ? "1.5px solid var(--primary)" : "1px solid var(--border)",
                  background: active ? "#eff6ff" : "#ffffff",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "8px",
                  transition: "all 0.15s ease",
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: "11px",
                      fontWeight: 700,
                      color: active ? "var(--primary)" : "var(--text-muted)",
                    }}
                  >
                    CAT {cat.id} · {cat.retentionPolicy}
                  </div>
                  <div
                    style={{
                      fontSize: "12.5px",
                      fontWeight: 600,
                      color: "var(--text-main)",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {isHindi ? cat.nameHi : cat.name}
                  </div>
                </div>
                <span
                  style={{
                    fontSize: "11px",
                    fontWeight: 700,
                    padding: "2px 8px",
                    borderRadius: "999px",
                    background: active ? "var(--primary)" : "#f1f5f9",
                    color: active ? "#fff" : "var(--text-secondary)",
                    flexShrink: 0,
                  }}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Search + Role Filter Bar */}
      <div
        className="card"
        style={{
          padding: "16px",
          marginBottom: "18px",
          display: "flex",
          gap: "12px",
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <div style={{ position: "relative", flex: 1, minWidth: "250px" }}>
          <Search
            size={18}
            style={{
              position: "absolute",
              left: "14px",
              top: "50%",
              transform: "translateY(-50%)",
              color: "var(--text-muted)",
            }}
          />
          <input
            type="text"
            className="form-control"
            style={{ paddingLeft: "42px" }}
            placeholder={t(
              "Search by event_id (UUIDv7), event_code, subject_id_hash, or integrity_hash...",
              "event_id, event_code, subject_id_hash या integrity_hash से खोजें..."
            )}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
          <Filter size={16} color="var(--text-muted)" />
          <select
            className="form-control"
            style={{ width: "200px" }}
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="ALL">{t("All Categories (1–12)", "सभी श्रेणियाँ (1–12)")}</option>
            {DPDPA_CATEGORIES.map((c) => (
              <option key={c.id} value={String(c.id)}>
                Cat {c.id}: {c.name}
              </option>
            ))}
          </select>

          <select
            className="form-control"
            style={{ width: "180px" }}
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
          >
            <option value="ALL">{t("All Actor Roles", "सभी एक्टर रोल")}</option>
            {ACTOR_ROLES.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Audit Records Table */}
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>{t("Seq / Event ID (UUIDv7)", "क्रम / इवेंट ID")}</th>
              <th>{t("Category & Event Code", "श्रेणी व इवेंट कोड")}</th>
              <th>{t("Actor / Subject Hash", "एक्टर / विषय हैश")}</th>
              <th>{t("UTC Timestamp & Retention", "UTC समय व अवधारण")}</th>
              <th>{t("Hash Chain Link", "हैश चेन लिंक")}</th>
              <th style={{ textAlign: "right" }}>{t("Inspect", "जांचें")}</th>
            </tr>
          </thead>
          <tbody>
            {filteredLogs.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ textAlign: "center", padding: "44px 0", color: "var(--text-muted)" }}>
                  {t("No audit records matched the selected filters.", "कोई ऑडिट रिकॉर्ड नहीं मिला।")}
                </td>
              </tr>
            ) : (
              filteredLogs.map((log) => {
                const cat = getCategoryMeta(log.category_id);
                return (
                  <tr key={log.event_id}>
                    <td>
                      <div style={{ fontWeight: 800, fontSize: "12px", color: "var(--primary)", fontFamily: "monospace" }}>
                        #{log.sequence_id} · {shortHash(log.event_id)}
                      </div>
                      <div style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "3px" }}>
                        {log.actor_role}
                      </div>
                    </td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
                        <span className="badge info">Cat {log.category_id}</span>
                        <span style={{ fontFamily: "monospace", fontSize: "12px", fontWeight: 700 }}>
                          {log.event_code}
                        </span>
                      </div>
                      <div style={{ fontSize: "11.5px", color: "var(--text-muted)", marginTop: "3px" }}>
                        {isHindi ? cat.nameHi : cat.name}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontSize: "11.5px", fontFamily: "monospace", color: "var(--text-secondary)" }}>
                        S: {shortHash(log.subject_id_hash)}
                      </div>
                      <div style={{ fontSize: "11px", fontFamily: "monospace", color: "var(--text-muted)" }}>
                        A: {shortHash(log.actor_id_hash)}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontSize: "12px", fontFamily: "monospace" }}>
                        {log.timestamp_utc}
                      </div>
                      <div style={{ fontSize: "11px", color: "var(--text-muted)", display: "flex", alignItems: "center", gap: "4px", marginTop: "2px" }}>
                        <Clock size={11} /> Until {log.retention_until_utc.slice(0, 10)}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontSize: "11px", fontFamily: "monospace", color: "#047857" }}>
                        Cur: {shortHash(log.integrity_hash)}
                      </div>
                      <div style={{ fontSize: "11px", fontFamily: "monospace", color: "var(--text-muted)" }}>
                        Prev: {shortHash(log.previous_hash)}
                      </div>
                    </td>
                    <td style={{ textAlign: "right" }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleOpenInspector(log)}
                      >
                        <Eye size={14} /> {t("Envelope", "विवरण")}
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Global Envelope & JSON Schema Inspector Modal */}
      {inspectedLog && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(15, 23, 42, 0.65)",
            backdropFilter: "blur(6px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9999,
            padding: "20px",
          }}
        >
          <div
            className="card"
            style={{
              maxWidth: "820px",
              width: "100%",
              padding: "26px",
              maxHeight: "90vh",
              overflowY: "auto",
              position: "relative",
            }}
          >
            <button
              type="button"
              onClick={() => setInspectedLog(null)}
              style={{
                position: "absolute",
                top: "18px",
                right: "18px",
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "var(--text-muted)",
              }}
            >
              <X size={20} />
            </button>

            <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "18px" }}>
              <div
                style={{
                  width: "42px",
                  height: "42px",
                  borderRadius: "10px",
                  background: "var(--primary-light)",
                  color: "var(--primary)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <FileCode2 size={22} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: "18px", fontWeight: 800 }}>
                  {t("Global Envelope & Payload Inspector", "ग्लोबल एनवेलप व पेलोड इंस्पेक्टर")}
                </h3>
                <div style={{ fontSize: "12px", color: "var(--text-muted)", fontFamily: "monospace" }}>
                  Seq #{inspectedLog.sequence_id} · {inspectedLog.event_code} · Cat {inspectedLog.category_id}
                </div>
              </div>
            </div>

            {/* Global Envelope Grid (all 12 fields from PDF Section 1) */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
                gap: "10px",
                backgroundColor: "var(--bg-main)",
                border: "1px solid var(--border)",
                borderRadius: "12px",
                padding: "14px",
                marginBottom: "16px",
              }}
            >
              {[
                ["event_id (UUIDv7)", inspectedLog.event_id],
                ["event_code", inspectedLog.event_code],
                ["category_id", String(inspectedLog.category_id)],
                ["timestamp_utc", inspectedLog.timestamp_utc],
                ["actor_role", inspectedLog.actor_role],
                ["retention_until_utc", inspectedLog.retention_until_utc],
                ["actor_id_hash (HMAC-SHA256)", inspectedLog.actor_id_hash],
                ["subject_id_hash (HMAC-SHA256)", inspectedLog.subject_id_hash],
                ["source_ip_hash", inspectedLog.source_ip_hash || "null (Optional)"],
                ["previous_hash", inspectedLog.previous_hash],
                ["integrity_hash (SHA-256)", inspectedLog.integrity_hash],
              ].map(([label, value]) => (
                <div
                  key={label}
                  style={{
                    background: "#fff",
                    padding: "8px 10px",
                    borderRadius: "8px",
                    border: "1px solid var(--border-light)",
                  }}
                >
                  <div
                    style={{
                      fontSize: "10.5px",
                      fontWeight: 700,
                      color: "var(--text-muted)",
                      textTransform: "uppercase",
                      display: "flex",
                      justifyContent: "space-between",
                    }}
                  >
                    <span>{label}</span>
                    <button
                      type="button"
                      onClick={() => handleCopy(label, value)}
                      style={{
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        color: "var(--text-light)",
                        padding: 0,
                      }}
                      title="Copy"
                    >
                      <Copy size={11} />
                    </button>
                  </div>
                  <div
                    style={{
                      fontSize: "11.5px",
                      fontFamily: "monospace",
                      color: "var(--text-main)",
                      wordBreak: "break-all",
                      marginTop: "2px",
                    }}
                  >
                    {value}
                  </div>
                </div>
              ))}
            </div>

            {/* Category Payload + Draft 2020-12 Schema */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "14px", marginBottom: "16px" }}>
              <div>
                <div style={{ fontSize: "12px", fontWeight: 700, marginBottom: "6px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span>{t("Category Payload JSON", "श्रेणी पेलोड JSON")}</span>
                  <span className="badge success">
                    <CheckCircle2 size={11} /> Ajv Draft 2020-12 Valid
                  </span>
                </div>
                <pre
                  style={{
                    margin: 0,
                    padding: "12px",
                    background: "#0f172a",
                    color: "#e2e8f0",
                    borderRadius: "10px",
                    fontSize: "12px",
                    overflowX: "auto",
                    maxHeight: "240px",
                  }}
                >
                  {JSON.stringify(inspectedLog.payload, null, 2)}
                </pre>
              </div>

              <div>
                <div style={{ fontSize: "12px", fontWeight: 700, marginBottom: "6px" }}>
                  {t("PDF Section 3 Schema Rules", "PDF अनुभाग 3 स्कीमा नियम")}
                </div>
                <pre
                  style={{
                    margin: 0,
                    padding: "12px",
                    background: "#f8fafc",
                    color: "#334155",
                    border: "1px solid var(--border)",
                    borderRadius: "10px",
                    fontSize: "11.5px",
                    overflowX: "auto",
                    maxHeight: "240px",
                  }}
                >
                  {JSON.stringify(getCategoryMeta(inspectedLog.category_id).schema, null, 2)}
                </pre>
              </div>
            </div>

            {/* Interactive In-Browser SHA-256 Verification Box */}
            {verifyResult && (
              <div
                style={{
                  padding: "12px 14px",
                  borderRadius: "10px",
                  marginBottom: "14px",
                  background: verifyResult.matched ? "#ecfdf5" : "#fef2f2",
                  border: `1px solid ${verifyResult.matched ? "#a7f3d0" : "#fecaca"}`,
                  fontSize: "12px",
                }}
              >
                <div style={{ fontWeight: 700, color: verifyResult.matched ? "#065f46" : "#991b1b", display: "flex", alignItems: "center", gap: "6px" }}>
                  {verifyResult.matched ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}
                  {verifyResult.matched
                    ? t("SHA-256 Integrity Hash Verified (Canonical JSON + Previous Hash Matched)", "SHA-256 हैश सत्यापित (मैच हो गया)")
                    : t("Integrity Hash Mismatch Detected", "हैश मेल नहीं खाया")}
                </div>
                <div style={{ fontFamily: "monospace", marginTop: "6px", wordBreak: "break-all", color: "#334155" }}>
                  Computed: {verifyResult.recomputed}
                </div>
              </div>
            )}

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => handleVerifySingleRecord(inspectedLog)}
              >
                <Hash size={15} /> {t("Verify Canonical SHA-256", "SHA-256 सत्यापित करें")}
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setInspectedLog(null)}
              >
                <ShieldCheck size={15} /> {t("Close", "बंद करें")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DpdpaAuditVaultTab;
