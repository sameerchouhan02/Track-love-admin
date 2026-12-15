import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  Landmark,
  ShieldAlert,
  CheckCircle2,
  Clock,
  XCircle,
  Search,
  Plus,
  Download,
  FileText,
  Eye,
  Filter,
  X,
  Calendar,
  Building2,
  FileCheck2,
  UploadCloud,
  Mail,
  Trash2,
  ShieldCheck,
  Paperclip,
  Database,
  Link2,
  Lock,
  Check,
  RefreshCw,
} from "lucide-react";
import { DPDPA_CATEGORIES } from "../../data/dpdpaAuditMockData";
import { adminApi } from "../../_config/api";
import DpdpaAuditVaultTab from "../../components/admin/DpdpaAuditVaultTab";
import DpdpaIntegrityTab from "../../components/admin/DpdpaIntegrityTab";

const shortHash = (val) => {
  if (!val) return "—";
  if (val.length <= 22) return val;
  return `${val.slice(0, 12)}…${val.slice(-8)}`;
};

const normalizeRequest = (doc) => ({
  ...doc,
  id: doc.requestId || doc.id || doc._id,
  date: doc.receivedAt
    ? new Date(doc.receivedAt).toLocaleString([], {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : doc.date || "—",
});

const GovtRequests = ({ isHindi }) => {
  const t = (en, hi) => (isHindi ? hi : en);

  const [activeTab, setActiveTab] = useState("requests");
  const [auditLogs, setAuditLogs] = useState([]);
  const [requests, setRequests] = useState([]);
  const [isLoadingRequests, setIsLoadingRequests] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isInspectLoading, setIsInspectLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [matchedLogs, setMatchedLogs] = useState([]);
  const [matchedChain, setMatchedChain] = useState(null);
  const [expandedPayloadId, setExpandedPayloadId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  const [formData, setFormData] = useState({
    requestType: "USER_SPECIFIC_DISCLOSURE",
    officialEmail: "",
    receivedAt: "",
    agency: "",
    department: "",
    officer: "",
    badgeNumber: "",
    legalBasis: "",
    targetPhone: "",
    requestedCategories: [1, 2, 6],
    dateFrom: "",
    dateTo: "",
    dataScope: "",
    urgency: "Critical",
    documentFile: null,
  });

  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 3500);
  }, []);

  const fetchRequests = useCallback(async () => {
    setIsLoadingRequests(true);
    try {
      const res = await adminApi.getGovtRequests();
      const rows = (res.data?.data || []).map(normalizeRequest);
      setRequests(rows);
    } catch (err) {
      showToast(err.message || "Failed to load government requests");
    } finally {
      setIsLoadingRequests(false);
    }
  }, [showToast]);

  const fetchAuditLogs = useCallback(async () => {
    try {
      const res = await adminApi.getDpdpaAuditLogs({ limit: 100 });
      setAuditLogs(res.data?.data || []);
    } catch (err) {
      showToast(err.message || "Failed to load DPDPA audit logs");
    }
  }, [showToast]);

  useEffect(() => {
    fetchRequests();
    fetchAuditLogs();
  }, [fetchRequests, fetchAuditLogs]);

  // File upload handlers
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const fileUrl = URL.createObjectURL(file);
      setFormData((prev) => ({
        ...prev,
        documentFile: {
          name: file.name,
          size: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
          type: file.type,
          file,
          url: fileUrl,
        },
      }));
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      const fileUrl = URL.createObjectURL(file);
      setFormData((prev) => ({
        ...prev,
        documentFile: {
          name: file.name,
          size: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
          type: file.type,
          file,
          url: fileUrl,
        },
      }));
    }
  };

  const removeDocument = () => {
    setFormData((prev) => ({ ...prev, documentFile: null }));
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const toggleCategoryInForm = (catId) => {
    setFormData((prev) => {
      const exists = prev.requestedCategories.includes(catId);
      const next = exists
        ? prev.requestedCategories.filter((id) => id !== catId)
        : [...prev.requestedCategories, catId].sort((a, b) => a - b);
      return { ...prev, requestedCategories: next };
    });
  };

  const handleViewDocument = (doc) => {
    if (!doc?.url) {
      showToast(t("Document URL not available", "दस्तावेज़ URL उपलब्ध नहीं है"));
      return;
    }
    window.open(doc.url, "_blank", "noopener,noreferrer");
  };

  const handleOpenDetails = async (item) => {
    setSelectedRequest(item);
    setMatchedLogs([]);
    setMatchedChain(null);
    setExpandedPayloadId(null);
    setIsInspectLoading(true);
    try {
      const res = await adminApi.getGovtRequestAuditLogs(item.id);
      const payload = res.data?.data;
      if (payload?.request) setSelectedRequest(normalizeRequest(payload.request));
      setMatchedLogs(payload?.logs || []);
      setMatchedChain(payload?.chain || null);
      fetchAuditLogs();
    } catch (err) {
      showToast(err.message || t("Failed to fetch request audit logs", "ऑडिट लॉग लोड नहीं हो पाए"));
    } finally {
      setIsInspectLoading(false);
    }
  };

  const handleUpdateRequestStatus = async (reqId, newStatus) => {
    try {
      const res = await adminApi.updateGovtRequestStatus(reqId, newStatus);
      const updated = res.data?.data ? normalizeRequest(res.data.data) : null;
      if (updated) {
        setRequests((prev) => prev.map((r) => (r.id === reqId ? updated : r)));
        if (selectedRequest?.id === reqId) setSelectedRequest(updated);
      }
      showToast(
        newStatus === "Completed"
          ? t(`Request ${reqId} approved`, `अनुरोध ${reqId} स्वीकृत किया गया`)
          : t(`Request ${reqId} rejected`, `अनुरोध ${reqId} अस्वीकृत किया गया`)
      );
    } catch (err) {
      showToast(err.message || t("Failed to update status", "स्थिति अपडेट विफल"));
    }
  };

  const handleDownloadDossier = async (request) => {
    if (!request) return;
    try {
      const res = await adminApi.downloadGovtRequestDossier(request.id);
      const blob = new Blob([res.data], { type: "application/json;charset=utf-8" });
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = `DPDPA_Certified_Dossier_${request.id}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);

      await fetchRequests();
      showToast(t(`Certified DPDPA dossier downloaded (${request.id})`, `प्रमाणित DPDPA डोजियर डाउनलोड हो गया (${request.id})`));
    } catch (err) {
      showToast(err.message || t("Dossier download failed", "डोजियर डाउनलोड विफल"));
    }
  };

  const handleCreateRequest = async (e) => {
    e.preventDefault();
    if (!formData.agency || !formData.legalBasis || !formData.officialEmail) return;

    setIsSubmitting(true);
    try {
      const payload = new FormData();
      payload.append("requestType", formData.requestType);
      payload.append("officialEmail", formData.officialEmail);
      if (formData.receivedAt) payload.append("receivedAt", formData.receivedAt);
      payload.append("urgency", formData.urgency || "Critical");
      payload.append("agency", formData.agency);
      payload.append("department", formData.department || "");
      payload.append("officer", formData.officer || "");
      payload.append("badgeNumber", formData.badgeNumber || "");
      payload.append("legalBasis", formData.legalBasis);
      payload.append("targetPhone", formData.targetPhone || "");
      const cats =
        formData.requestedCategories.length > 0
          ? formData.requestedCategories
          : DPDPA_CATEGORIES.map((c) => c.id);
      payload.append("requestedCategories", JSON.stringify(cats));
      payload.append("dateFrom", formData.dateFrom || "");
      payload.append("dateTo", formData.dateTo || "");
      payload.append("dataScope", formData.dataScope || "");
      if (formData.documentFile?.file) {
        payload.append("document", formData.documentFile.file);
      }

      const res = await adminApi.createGovtRequest(payload);
      if (res.data?.data) {
        setRequests((prev) => [normalizeRequest(res.data.data), ...prev]);
      }

      setIsModalOpen(false);
      setFormData({
        requestType: "USER_SPECIFIC_DISCLOSURE",
        officialEmail: "",
        receivedAt: "",
        agency: "",
        department: "",
        officer: "",
        badgeNumber: "",
        legalBasis: "",
        targetPhone: "",
        requestedCategories: [1, 2, 6],
        dateFrom: "",
        dateTo: "",
        dataScope: "",
        urgency: "Critical",
        documentFile: null,
      });
      showToast(
        t(
          "Government notice saved to MongoDB compliance ledger",
          "सरकारी नोटिस MongoDB अनुपालन लेज़र में सेव किया गया"
        )
      );
    } catch (err) {
      showToast(err.message || t("Failed to record government notice", "नोटिस दर्ज करने में त्रुटि"));
    } finally {
      setIsSubmitting(false);
    }
  };

  const filtered = requests.filter((r) => {
    const q = search.toLowerCase();
    const matchesSearch =
      (r.id || "").toLowerCase().includes(q) ||
      (r.agency || "").toLowerCase().includes(q) ||
      (r.officer || "").toLowerCase().includes(q) ||
      (r.subjectIdHash || "").toLowerCase().includes(q);
    const matchesStatus = statusFilter === "ALL" || r.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalCount = requests.length;
  const completedCount = requests.filter((r) => r.status === "Completed").length;
  const inReviewCount = requests.filter((r) => r.status === "In Review").length;
  const rejectedCount = requests.filter((r) => r.status === "Rejected").length;

  return (
    <div className="content">
      {/* Toast Notification */}
      {toastMsg && (
        <div
          style={{
            position: "fixed",
            top: "24px",
            right: "24px",
            backgroundColor: "#0f172a",
            color: "#ffffff",
            border: "1px solid #10b981",
            padding: "12px 20px",
            borderRadius: "12px",
            boxShadow: "0 10px 25px rgba(0,0,0,0.3)",
            display: "flex",
            alignItems: "center",
            gap: "10px",
            zIndex: 10000,
            fontWeight: 600,
            fontSize: "13.5px",
          }}
        >
          <CheckCircle2 size={18} color="#10b981" />
          {toastMsg}
        </div>
      )}

      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "16px",
          flexWrap: "wrap",
          gap: "16px",
        }}
      >
        <div>
          <h2
            className="page-title"
            style={{ margin: 0, display: "flex", alignItems: "center", gap: "10px" }}
          >
            <Landmark size={26} color="var(--primary)" />
            {t(
              "DPDPA Audit Vault & Government Requests",
              "DPDPA ऑडिट वॉल्ट व सरकारी अनुरोध"
            )}
          </h2>
          <p className="page-subtitle" style={{ margin: "4px 0 0" }}>
            {t(
              "Tamper-evident 12-category DPDPA 2023 & CERT-In audit verification workspace and statutory disclosure gateway.",
              "DPDPA 2023 व CERT-In के 12-श्रेणी ऑडिट सत्यापन और सरकारी डेटा अनुरोध प्रेषण पोर्टल।"
            )}
          </p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              fetchRequests();
              fetchAuditLogs();
            }}
          >
            <RefreshCw size={14} /> {t("Refresh", "रिफ्रेश")}
          </button>
          {activeTab === "requests" && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setIsModalOpen(true)}
            >
              <Plus size={18} />
              {t("Log Compliance Request", "नया अनुरोध दर्ज करें")}
            </button>
          )}
        </div>
      </div>

      {/* 3-Tab Switcher Bar */}
      <div
        style={{
          display: "flex",
          gap: "8px",
          marginBottom: "22px",
          padding: "6px",
          background: "#ffffff",
          border: "1px solid var(--border)",
          borderRadius: "14px",
          width: "fit-content",
          maxWidth: "100%",
          flexWrap: "wrap",
        }}
      >
        {[
          {
            id: "requests",
            icon: Landmark,
            en: `Govt & DPBI Requests (${totalCount})`,
            hi: `सरकारी व DPBI अनुरोध (${totalCount})`,
          },
          {
            id: "vault",
            icon: Database,
            en: `12-Category Audit Vault (${auditLogs.length})`,
            hi: `12-श्रेणी ऑडिट वॉल्ट (${auditLogs.length})`,
          },
          {
            id: "integrity",
            icon: Link2,
            en: "Hash Chain, Retention & Dead-Letter",
            hi: "हैश चेन, अवधारण व डेड-लेटर",
          },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                padding: "9px 16px",
                borderRadius: "10px",
                border: "none",
                cursor: "pointer",
                fontSize: "13.5px",
                fontWeight: 700,
                fontFamily: "inherit",
                background: active ? "var(--primary-gradient)" : "transparent",
                color: active ? "#ffffff" : "var(--text-secondary)",
                boxShadow: active ? "0 4px 10px var(--primary-glow)" : "none",
                transition: "all 0.2s ease",
              }}
            >
              <Icon size={16} />
              {t(tab.en, tab.hi)}
            </button>
          );
        })}
      </div>

      {/* TAB 1: Govt & DPBI Disclosure Requests */}
      {activeTab === "requests" && (
        <div>
          {/* Metrics Row */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: "16px",
              marginBottom: "20px",
            }}
          >
            <div className="card" style={{ padding: "18px", display: "flex", alignItems: "center", gap: "14px" }}>
              <div style={{ width: "48px", height: "48px", borderRadius: "12px", backgroundColor: "#eff6ff", display: "flex", alignItems: "center", justifyContent: "center", color: "#2563eb" }}>
                <Landmark size={24} />
              </div>
              <div>
                <div style={{ fontSize: "12px", fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase" }}>
                  {t("Total Inquiries", "कुल अनुरोध")}
                </div>
                <div style={{ fontSize: "24px", fontWeight: 800, color: "var(--text-main)" }}>
                  {totalCount}
                </div>
              </div>
            </div>

            <div className="card" style={{ padding: "18px", display: "flex", alignItems: "center", gap: "14px" }}>
              <div style={{ width: "48px", height: "48px", borderRadius: "12px", backgroundColor: "#ecfdf5", display: "flex", alignItems: "center", justifyContent: "center", color: "#10b981" }}>
                <FileCheck2 size={24} />
              </div>
              <div>
                <div style={{ fontSize: "12px", fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase" }}>
                  {t("Complied & Released", "प्रदत्त / स्वीकृत")}
                </div>
                <div style={{ fontSize: "24px", fontWeight: 800, color: "#10b981" }}>
                  {completedCount}
                </div>
              </div>
            </div>

            <div className="card" style={{ padding: "18px", display: "flex", alignItems: "center", gap: "14px" }}>
              <div style={{ width: "48px", height: "48px", borderRadius: "12px", backgroundColor: "#fffbeb", display: "flex", alignItems: "center", justifyContent: "center", color: "#f59e0b" }}>
                <Clock size={24} />
              </div>
              <div>
                <div style={{ fontSize: "12px", fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase" }}>
                  {t("Legal Review Pending", "कानूनी समीक्षा में")}
                </div>
                <div style={{ fontSize: "24px", fontWeight: 800, color: "#f59e0b" }}>
                  {inReviewCount}
                </div>
              </div>
            </div>

            <div className="card" style={{ padding: "18px", display: "flex", alignItems: "center", gap: "14px" }}>
              <div style={{ width: "48px", height: "48px", borderRadius: "12px", backgroundColor: "#fef2f2", display: "flex", alignItems: "center", justifyContent: "center", color: "#ef4444" }}>
                <ShieldAlert size={24} />
              </div>
              <div>
                <div style={{ fontSize: "12px", fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase" }}>
                  {t("Denied / Unwarranted", "अस्वीकृत")}
                </div>
                <div style={{ fontSize: "24px", fontWeight: 800, color: "#ef4444" }}>
                  {rejectedCount}
                </div>
              </div>
            </div>
          </div>

          {/* Filter and Search Bar */}
          <div
            className="card"
            style={{
              padding: "16px",
              marginBottom: "20px",
              display: "flex",
              gap: "16px",
              alignItems: "center",
              flexWrap: "wrap",
              justifyContent: "space-between",
            }}
          >
            <div style={{ position: "relative", flex: 1, minWidth: "260px" }}>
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
                placeholder={t(
                  "Search by agency, case ID, officer, or subject_id_hash...",
                  "एजेंसी, केस ID, अधिकारी या subject_id_hash से खोजें..."
                )}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ paddingLeft: "42px" }}
              />
            </div>

            <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
              <Filter size={16} color="var(--text-muted)" />
              <select
                className="form-control"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                style={{ width: "170px", fontWeight: 500 }}
              >
                <option value="ALL">{t("All Statuses", "सभी स्थितियां")}</option>
                <option value="Completed">{t("Completed", "स्वीकृत / पूर्ण")}</option>
                <option value="In Review">{t("In Review", "समीक्षाधीन")}</option>
                <option value="Rejected">{t("Rejected", "अस्वीकृत")}</option>
              </select>
            </div>
          </div>

          {/* Main Requests Table */}
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>{t("Case Ref / Type", "केस संदर्भ / प्रकार")}</th>
                  <th>{t("Enforcement Agency", "कानून प्रवर्तन एजेंसी")}</th>
                  <th>{t("Legal Basis & Subject Hash", "कानूनी आधार व हैश")}</th>
                  <th>{t("DPDPA Categories", "DPDPA श्रेणियाँ")}</th>
                  <th>{t("Status", "स्थिति")}</th>
                  <th style={{ textAlign: "right" }}>{t("Actions", "कार्रवाई")}</th>
                </tr>
              </thead>
              <tbody>
                {isLoadingRequests ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: "center", padding: "40px 0", color: "var(--text-muted)" }}>
                      {t("Loading government disclosure requests...", "सरकारी अनुरोध लोड हो रहे हैं...")}
                    </td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: "center", padding: "50px 0" }}>
                      <Landmark
                        size={36}
                        color="var(--text-muted)"
                        style={{ margin: "0 auto 12px", display: "block", opacity: 0.5 }}
                      />
                      <span style={{ color: "var(--text-muted)", fontSize: "14px" }}>
                        {t(
                          "No government disclosure requests found.",
                          "कोई सरकारी अनुरोध रिकॉर्ड नहीं मिला।"
                        )}
                      </span>
                    </td>
                  </tr>
                ) : (
                  filtered.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <div style={{ fontWeight: 700, fontFamily: "monospace", color: "var(--primary)", fontSize: "13px" }}>
                          {item.id}
                        </div>
                        <div style={{ fontSize: "11px", color: "var(--text-muted)", display: "flex", alignItems: "center", gap: "4px", marginTop: "3px" }}>
                          <Calendar size={11} /> {item.date}
                        </div>
                        <div style={{ marginTop: "4px" }}>
                          <span className={item.requestType === "DPBI_SYSTEM_AUDIT" ? "badge warning" : "badge info"} style={{ fontSize: "10.5px" }}>
                            {item.requestType === "DPBI_SYSTEM_AUDIT"
                              ? t("DPBI Audit", "DPBI ऑडिट")
                              : t("User Disclosure", "उपयोगकर्ता डेटा")}
                          </span>
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600, color: "var(--text-main)" }}>{item.agency}</div>
                        <div style={{ fontSize: "12px", color: "var(--text-muted)" }}>{item.officer}</div>
                      </td>
                      <td>
                        <div style={{ fontSize: "12.5px", fontWeight: 600 }}>{item.legalBasis}</div>
                        <div style={{ fontSize: "11px", fontFamily: "monospace", color: "var(--text-muted)", marginTop: "3px" }}>
                          {item.subjectIdHash
                            ? `Subj: ${shortHash(item.subjectIdHash)}`
                            : t("Scope: System-Wide", "दायरा: सिस्टम-व्यापी")}
                        </div>
                      </td>
                      <td>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "4px", maxWidth: "230px" }}>
                          {(item.requestedCategories || []).map((cid) => (
                            <span key={cid} className="badge info" style={{ fontSize: "10.5px", padding: "2px 7px" }}>
                              Cat {cid}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td>
                        {item.status === "Completed" && (
                          <span className="badge success">
                            <CheckCircle2 size={12} /> {t("Complied", "अनुपालन पूर्ण")}
                          </span>
                        )}
                        {item.status === "In Review" && (
                          <span className="badge warning">
                            <Clock size={12} /> {t("Under Review", "समीक्षा में")}
                          </span>
                        )}
                        {item.status === "Rejected" && (
                          <span className="badge danger">
                            <XCircle size={12} /> {t("Refused", "अस्वीकृत")}
                          </span>
                        )}
                      </td>
                      <td style={{ textAlign: "right" }}>
                        <div style={{ display: "inline-flex", gap: "8px" }}>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleOpenDetails(item)}
                            title="Inspect Matched DPDPA Audit Logs"
                          >
                            <Eye size={14} />
                            {t("Inspect", "जांचें")}
                          </button>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleDownloadDossier(item)}
                            title="Download Certified JSON Dossier"
                          >
                            <Download size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: 12-Category DPDPA Audit Vault */}
      {activeTab === "vault" && (
        <DpdpaAuditVaultTab
          auditLogs={auditLogs}
          isHindi={isHindi}
          onNotify={showToast}
        />
      )}

      {/* TAB 3: Hash Chain, Retention & Dead-Letter Monitor */}
      {activeTab === "integrity" && (
        <DpdpaIntegrityTab
          auditLogs={auditLogs}
          isHindi={isHindi}
          onNotify={showToast}
        />
      )}

      {/* Details & Matched DPDPA Audit Dossier Modal */}
      {selectedRequest && (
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
              padding: "28px",
              position: "relative",
              maxHeight: "92vh",
              overflowY: "auto",
            }}
          >
            <button
              type="button"
              onClick={() => setSelectedRequest(null)}
              style={{
                position: "absolute",
                top: "20px",
                right: "20px",
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "var(--text-muted)",
              }}
            >
              <X size={20} />
            </button>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px", marginBottom: "16px", paddingRight: "28px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div style={{ width: "42px", height: "42px", borderRadius: "10px", backgroundColor: "var(--primary-light)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--primary)" }}>
                  <FileText size={22} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: "18px", fontWeight: 800 }}>
                    {t("Statutory Audit Dossier & DPDPA Records", "वैधानिक ऑडिट डोजियर व DPDPA रिकॉर्ड")}
                  </h3>
                  <span style={{ fontSize: "12px", color: "var(--text-muted)", fontFamily: "monospace" }}>
                    {selectedRequest.id} · {selectedRequest.requestType}
                  </span>
                </div>
              </div>
              <span className={matchedChain?.tamperedCount > 0 ? "badge danger" : "badge success"}>
                <ShieldCheck size={13} />{" "}
                {matchedChain?.tamperedCount > 0
                  ? t("Chain Tamper Alert", "चेन चेतावनी")
                  : t("Hash Chain Verified", "हैश चेन सत्यापित")}
              </span>
            </div>

            {/* Metadata Grid */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "12px", backgroundColor: "var(--bg-main)", padding: "14px", borderRadius: "12px", marginBottom: "16px", border: "1px solid var(--border)" }}>
              <div>
                <span style={{ fontSize: "11px", color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 700 }}>{t("Requesting Agency", "एजेंसी")}</span>
                <div style={{ fontWeight: 600, marginTop: "2px", fontSize: "13px" }}>{selectedRequest.agency}</div>
              </div>
              <div>
                <span style={{ fontSize: "11px", color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 700 }}>{t("Investigating Officer", "अधिकारी")}</span>
                <div style={{ fontWeight: 600, marginTop: "2px", fontSize: "13px" }}>{selectedRequest.officer || "—"}</div>
              </div>
              <div>
                <span style={{ fontSize: "11px", color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 700 }}>{t("Official Govt Email", "आधिकारिक ईमेल")}</span>
                <div style={{ fontWeight: 600, marginTop: "2px", fontSize: "13px", color: "#2563eb" }}>{selectedRequest.officialEmail}</div>
              </div>
              <div>
                <span style={{ fontSize: "11px", color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 700 }}>{t("Statutory Reference", "कानूनी धारा")}</span>
                <div style={{ fontWeight: 600, marginTop: "2px", fontSize: "13px" }}>{selectedRequest.legalBasis}</div>
              </div>
              <div>
                <span style={{ fontSize: "11px", color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 700 }}>{t("Target Subject", "लक्षित विषय")}</span>
                <div style={{ fontWeight: 600, marginTop: "2px", fontSize: "13px" }}>{selectedRequest.targetPhone || "System-Wide"}</div>
              </div>
              <div>
                <span style={{ fontSize: "11px", color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 700 }}>{t("HMAC subject_id_hash", "HMAC subject_id_hash")}</span>
                <div style={{ fontWeight: 600, marginTop: "2px", fontSize: "11.5px", fontFamily: "monospace", wordBreak: "break-all" }}>
                  {selectedRequest.subjectIdHash ? shortHash(selectedRequest.subjectIdHash) : "System-Wide"}
                </div>
              </div>
            </div>

            {/* Attached Court Order Card */}
            {selectedRequest.document?.name && (
              <div style={{ marginBottom: "16px", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 16px", backgroundColor: "#f8fafc", border: "1px solid #cbd5e1", borderRadius: "10px", gap: "10px", flexWrap: "wrap" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <FileText size={20} color="#2563eb" />
                  <div>
                    <div style={{ fontSize: "13px", fontWeight: 700 }}>{selectedRequest.document.name}</div>
                    <div style={{ fontSize: "11px", color: "#64748b" }}>{selectedRequest.document.size} · {t("Attached Statutory Notice", "संलग्न आधिकारिक नोटिस")}</div>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => handleViewDocument(selectedRequest.document)}
                >
                  <Eye size={14} color="#2563eb" /> {t("View Notice", "नोटिस देखें")}
                </button>
              </div>
            )}

            {/* Matched DPDPA Audit Records */}
            <div style={{ marginBottom: "16px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px", flexWrap: "wrap", gap: "8px" }}>
                <span style={{ fontSize: "12px", fontWeight: 700, textTransform: "uppercase", color: "var(--text-muted)" }}>
                  {t(
                    `Matched DPDPA Audit Records (${matchedLogs.length})`,
                    `मिलान किए गए DPDPA ऑडिट रिकॉर्ड (${matchedLogs.length})`
                  )}
                </span>
                <span style={{ fontSize: "11px", color: "#059669", fontWeight: 600, display: "inline-flex", alignItems: "center", gap: "4px" }}>
                  <Lock size={11} /> {t("PII Minimized · Cat 7 Access Logged", "PII सुरक्षित · Cat 7 एक्सेस लॉग्ड")}
                </span>
              </div>

              <div style={{ border: "1px solid var(--border)", borderRadius: "12px", overflow: "hidden" }}>
                {isInspectLoading ? (
                  <div style={{ padding: "20px", textAlign: "center", fontSize: "13px", color: "var(--text-muted)" }}>
                    {t("Fetching & verifying DPDPA audit logs...", "DPDPA ऑडिट लॉग सत्यापित हो रहे हैं...")}
                  </div>
                ) : matchedLogs.length === 0 ? (
                  <div style={{ padding: "20px", textAlign: "center", fontSize: "13px", color: "var(--text-muted)" }}>
                    {t("No audit records matched the requested categories/subject.", "चयनित श्रेणियों के लिए कोई लॉग नहीं मिला।")}
                  </div>
                ) : (
                  matchedLogs.map((log) => {
                    const isExpanded = expandedPayloadId === log.event_id;
                    return (
                      <div key={log.event_id} style={{ borderBottom: "1px solid var(--border-light)", padding: "10px 14px", background: "#fff" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                            <span className="badge info">Cat {log.category_id}</span>
                            <span style={{ fontFamily: "monospace", fontSize: "12px", fontWeight: 700 }}>{log.event_code}</span>
                            <span style={{ fontFamily: "monospace", fontSize: "11px", color: "var(--text-muted)" }}>
                              {log.timestamp_utc}
                            </span>
                          </div>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            style={{ padding: "4px 10px", fontSize: "11.5px" }}
                            onClick={() => setExpandedPayloadId(isExpanded ? null : log.event_id)}
                          >
                            {isExpanded ? t("Hide Payload", "छुपाएं") : t("View Payload", "पेलोड देखें")}
                          </button>
                        </div>
                        <div style={{ fontFamily: "monospace", fontSize: "11px", color: "#047857", marginTop: "4px" }}>
                          integrity_hash: {shortHash(log.integrity_hash)} · prev: {shortHash(log.previous_hash)}
                        </div>
                        {isExpanded && (
                          <pre style={{ margin: "8px 0 0", padding: "10px", background: "#0f172a", color: "#e2e8f0", borderRadius: "8px", fontSize: "11.5px", overflowX: "auto" }}>
                            {JSON.stringify(log.payload, null, 2)}
                          </pre>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Dossier Checksum Box */}
            <div style={{ marginBottom: "18px" }}>
              <label style={{ fontSize: "11.5px", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", display: "block", marginBottom: "6px" }}>
                {t("Cryptographic Dossier Verification Hash", "क्रिप्टोग्राफिक डोजियर हैश")}
              </label>
              <div style={{ padding: "10px 12px", backgroundColor: "#0f172a", color: "#10b981", fontFamily: "monospace", fontSize: "12px", borderRadius: "8px", wordBreak: "break-all" }}>
                {selectedRequest.hash}
              </div>
            </div>

            {/* Modal Footer Actions */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                {selectedRequest.status !== "Completed" && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    style={{ color: "#047857", borderColor: "#a7f3d0", background: "#ecfdf5" }}
                    onClick={() => handleUpdateRequestStatus(selectedRequest.id, "Completed")}
                  >
                    <CheckCircle2 size={14} /> {t("Approve & Release", "स्वीकृत करें")}
                  </button>
                )}
                {selectedRequest.status !== "Rejected" && (
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => handleUpdateRequestStatus(selectedRequest.id, "Rejected")}
                  >
                    <XCircle size={14} /> {t("Reject Request", "अस्वीकार करें")}
                  </button>
                )}
              </div>

              <div style={{ display: "flex", gap: "10px" }}>
                <button type="button" className="btn btn-secondary" onClick={() => setSelectedRequest(null)}>
                  {t("Close", "बंद करें")}
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => handleDownloadDossier(selectedRequest)}
                >
                  <Download size={16} />
                  {t("Download Certified Dossier (JSON)", "प्रमाणित डोजियर डाउनलोड करें")}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Log Inward Government Notice & DPDPA Scope Modal */}
      {isModalOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(15, 23, 42, 0.7)",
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
              maxWidth: "780px",
              width: "100%",
              padding: "28px",
              position: "relative",
              maxHeight: "92vh",
              overflowY: "auto",
            }}
          >
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              style={{
                position: "absolute",
                top: "20px",
                right: "20px",
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "var(--text-muted)",
              }}
            >
              <X size={20} />
            </button>

            <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "18px" }}>
              <div style={{ width: "46px", height: "46px", borderRadius: "12px", backgroundColor: "#eff6ff", display: "flex", alignItems: "center", justifyContent: "center", color: "#2563eb" }}>
                <Mail size={24} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: "19px", fontWeight: 800 }}>
                  {t("Log Inward Government / DPBI Notice", "आधिकारिक सरकारी / DPBI नोटिस दर्ज करें")}
                </h3>
                <p style={{ margin: "3px 0 0", fontSize: "12.5px", color: "var(--text-muted)" }}>
                  {t(
                    "Record statutory requests, map target HMAC subject hash & select DPDPA audit categories (1–12).",
                    "सरकारी नोटिस दर्ज करें, लक्षित विषय हैश मैप करें और DPDPA ऑडिट श्रेणियाँ (1–12) चुनें।"
                  )}
                </p>
              </div>
            </div>

            <form onSubmit={handleCreateRequest} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div style={{ backgroundColor: "var(--bg-main)", border: "1px solid var(--border)", borderRadius: "12px", padding: "16px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px", fontSize: "13px", fontWeight: 700 }}>
                  <Mail size={16} color="#2563eb" />
                  {t("Request Classification & Official Source", "अनुरोध प्रकार व आधिकारिक स्रोत")}
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "12px" }}>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label" style={{ fontSize: "12px" }}>
                      {t("Request Type", "अनुरोध प्रकार")}
                    </label>
                    <select
                      className="form-control"
                      value={formData.requestType}
                      onChange={(e) => setFormData({ ...formData, requestType: e.target.value })}
                    >
                      <option value="USER_SPECIFIC_DISCLOSURE">
                        {t("User-Specific Disclosure (Phone/ID)", "व्यक्तिगत उपयोगकर्ता प्रकटीकरण")}
                      </option>
                      <option value="DPBI_SYSTEM_AUDIT">
                        {t("DPBI / System-Wide Compliance Audit", "DPBI / सिस्टम-व्यापी ऑडिट")}
                      </option>
                    </select>
                  </div>

                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label" style={{ fontSize: "12px" }}>
                      {t("Sender Official Govt Email ID", "प्रेषक का आधिकारिक ईमेल")} <span style={{ color: "#ef4444" }}>*</span>
                    </label>
                    <input
                      type="email"
                      className="form-control"
                      placeholder="e.g. dcp.cyber@delhipolice.gov.in"
                      required
                      value={formData.officialEmail}
                      onChange={(e) => setFormData({ ...formData, officialEmail: e.target.value })}
                    />
                  </div>

                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label" style={{ fontSize: "12px" }}>
                      {t("Received Date & Time", "प्राप्त होने की तारीख व समय")}
                    </label>
                    <input
                      type="datetime-local"
                      className="form-control"
                      value={formData.receivedAt}
                      onChange={(e) => setFormData({ ...formData, receivedAt: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div style={{ backgroundColor: "var(--bg-main)", border: "1px solid var(--border)", borderRadius: "12px", padding: "16px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px", fontSize: "13px", fontWeight: 700 }}>
                  <Building2 size={16} color="#2563eb" />
                  {t("Law Enforcement Agency & Officer Authority", "जांच एजेंसी व अधिकृत अधिकारी")}
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "12px" }}>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label" style={{ fontSize: "12px" }}>
                      {t("Requesting Agency / Force", "अनुरोधकर्ता एजेंसी")} <span style={{ color: "#ef4444" }}>*</span>
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. Cyber Crime Unit / DPBI"
                      required
                      value={formData.agency}
                      onChange={(e) => setFormData({ ...formData, agency: e.target.value })}
                    />
                  </div>

                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label" style={{ fontSize: "12px" }}>
                      {t("Investigating Officer Name", "जांच अधिकारी का नाम")}
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. Inspector R. K. Sharma"
                      value={formData.officer}
                      onChange={(e) => setFormData({ ...formData, officer: e.target.value })}
                    />
                  </div>

                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label" style={{ fontSize: "12px" }}>
                      {t("Officer Badge / Govt ID #", "बैज / सरकारी ID नं.")}
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. DL-88412"
                      value={formData.badgeNumber}
                      onChange={(e) => setFormData({ ...formData, badgeNumber: e.target.value })}
                    />
                  </div>

                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label" style={{ fontSize: "12px" }}>
                      {t("Notice Urgency", "प्राथमिकता")}
                    </label>
                    <select
                      className="form-control"
                      value={formData.urgency}
                      onChange={(e) => setFormData({ ...formData, urgency: e.target.value })}
                    >
                      <option value="Critical">{t("Critical (Immediate Distress)", "अति गंभीर")}</option>
                      <option value="High">{t("High (24-Hour Court Notice)", "उच्च")}</option>
                      <option value="Routine">{t("Routine (Statutory Inquiry)", "सामान्य")}</option>
                    </select>
                  </div>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "12px" }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label" style={{ fontSize: "12px" }}>
                    {t("Legal Section / FIR # / Warrant Ref", "कानूनी धारा / FIR / वारंट नं.")} <span style={{ color: "#ef4444" }}>*</span>
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Sec 91 Cr.P.C. / DPBI Sec 27"
                    required
                    value={formData.legalBasis}
                    onChange={(e) => setFormData({ ...formData, legalBasis: e.target.value })}
                  />
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label" style={{ fontSize: "12px" }}>
                    {t("Target Subject Phone / Email", "लक्षित उपयोगकर्ता फ़ोन / ईमेल")}
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    disabled={formData.requestType === "DPBI_SYSTEM_AUDIT"}
                    placeholder={
                      formData.requestType === "DPBI_SYSTEM_AUDIT"
                        ? t("Not required for System-Wide Audit", "सिस्टम-व्यापी ऑडिट के लिए आवश्यक नहीं")
                        : "e.g. +91 98241-12346"
                    }
                    value={formData.targetPhone}
                    onChange={(e) => setFormData({ ...formData, targetPhone: e.target.value })}
                  />
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label" style={{ fontSize: "12px" }}>{t("Audit From", "कब से")}</label>
                  <input
                    type="date"
                    className="form-control"
                    value={formData.dateFrom}
                    onChange={(e) => setFormData({ ...formData, dateFrom: e.target.value })}
                  />
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label" style={{ fontSize: "12px" }}>{t("Audit To", "कब तक")}</label>
                  <input
                    type="date"
                    className="form-control"
                    value={formData.dateTo}
                    onChange={(e) => setFormData({ ...formData, dateTo: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ backgroundColor: "var(--bg-main)", border: "1px solid var(--border)", borderRadius: "12px", padding: "14px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px", flexWrap: "wrap", gap: "8px" }}>
                  <span style={{ fontSize: "12px", fontWeight: 700 }}>
                    {t("Select DPDPA Audit Categories to Query (1–12)", "पूछताछ के लिए DPDPA श्रेणियाँ चुनें (1–12)")}
                  </span>
                  <div style={{ display: "flex", gap: "6px" }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() =>
                        setFormData((p) => ({
                          ...p,
                          requestedCategories: DPDPA_CATEGORIES.map((c) => c.id),
                        }))
                      }
                    >
                      {t("Select All", "सभी चुनें")}
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setFormData((p) => ({ ...p, requestedCategories: [] }))}
                    >
                      {t("Clear", "हटाएं")}
                    </button>
                  </div>
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                  {DPDPA_CATEGORIES.map((cat) => {
                    const checked = formData.requestedCategories.includes(cat.id);
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => toggleCategoryInForm(cat.id)}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "5px",
                          padding: "6px 10px",
                          borderRadius: "999px",
                          fontSize: "11.5px",
                          fontWeight: 600,
                          cursor: "pointer",
                          border: checked ? "1px solid var(--primary)" : "1px solid var(--border)",
                          background: checked ? "#e0f2fe" : "#ffffff",
                          color: checked ? "#0369a1" : "var(--text-secondary)",
                        }}
                      >
                        {checked && <Check size={12} />}
                        Cat {cat.id}: {isHindi ? cat.nameHi : cat.name}
                      </button>
                    );
                  })}
                </div>

                <div style={{ marginTop: "10px", fontSize: "11.5px", color: "#0369a1", display: "flex", alignItems: "center", gap: "6px" }}>
                  <Lock size={13} />
                  {t(
                    "PDF PII Minimization Rule: Audit vault stores HMAC-SHA256 hashes & Cat 6 session metadata only — zero raw GPS coordinates or plaintext PII.",
                    "PDF PII न्यूनीकरण नियम: ऑडिट वॉल्ट में केवल HMAC-SHA256 हैश व Cat 6 सत्र मेटाडेटा रहता है — कोई कच्चा GPS या सादा PII नहीं।"
                  )}
                </div>
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label" style={{ fontSize: "12px" }}>
                  {t("Requested Data Scope & Statutory Notes", "अनुरोधित डेटा का दायरा व टिप्पणी")}
                </label>
                <textarea
                  className="form-control"
                  rows="2"
                  style={{ minHeight: "74px" }}
                  placeholder={t(
                    "e.g. Consent receipts (Cat 2), DigiLocker VPC verification (Cat 3), and SOS session state metadata (Cat 6)...",
                    "उदा. सहमति रसीदें (Cat 2), DigiLocker VPC सत्यापन (Cat 3), और SOS सत्र मेटाडेटा (Cat 6)..."
                  )}
                  value={formData.dataScope}
                  onChange={(e) => setFormData({ ...formData, dataScope: e.target.value })}
                />
              </div>

              <div>
                <label className="form-label" style={{ fontSize: "12px", fontWeight: 700, display: "flex", alignItems: "center", gap: "6px" }}>
                  <Paperclip size={15} color="#2563eb" />
                  {t("Upload Official Court Order / Notice Document", "आधिकारिक अदालती आदेश / नोटिस अपलोड करें")}
                </label>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
                  style={{ display: "none" }}
                />

                {!formData.documentFile ? (
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    style={{
                      border: isDragging ? "2px dashed #2563eb" : "2px dashed #cbd5e1",
                      backgroundColor: isDragging ? "#eff6ff" : "var(--bg-main)",
                      borderRadius: "12px",
                      padding: "20px 16px",
                      textAlign: "center",
                      cursor: "pointer",
                    }}
                  >
                    <div style={{ width: "40px", height: "40px", borderRadius: "50%", backgroundColor: "#eff6ff", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 8px", color: "#2563eb" }}>
                      <UploadCloud size={22} />
                    </div>
                    <div style={{ fontSize: "13px", fontWeight: 600 }}>
                      {t("Click to upload or drag & drop official document scan", "दस्तावेज़ अपलोड करने के लिए क्लिक करें या यहाँ छोड़ें")}
                    </div>
                    <div style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "3px" }}>
                      {t("Supports PDF, PNG, JPG, DOCX (Up to 25MB)", "PDF, PNG, JPG या DOCX समर्थित (अधिकतम 25MB)")}
                    </div>
                  </div>
                ) : (
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 16px", backgroundColor: "#eff6ff", border: "1.5px solid #bfdbfe", borderRadius: "12px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      <FileText size={20} color="#2563eb" />
                      <div>
                        <div style={{ fontSize: "13px", fontWeight: 700, color: "#1e3a8a" }}>{formData.documentFile.name}</div>
                        <div style={{ fontSize: "11px", color: "#3b82f6" }}>{formData.documentFile.size} · {t("Ready for Upload", "तैयार")}</div>
                      </div>
                    </div>
                    <button type="button" className="btn btn-danger btn-sm" onClick={removeDocument}>
                      <Trash2 size={14} /> {t("Remove", "हटाएं")}
                    </button>
                  </div>
                )}
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "6px" }}>
                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>
                  {t("Cancel", "रद्द करें")}
                </button>
                <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                  <ShieldCheck size={18} />
                  {isSubmitting
                    ? t("Saving Notice...", "सेव हो रहा है...")
                    : t("Record Notice & Save Document", "नोटिस दर्ज करें")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default GovtRequests;
