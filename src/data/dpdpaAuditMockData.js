// Pure UI mock data & PDF-exact DPDPA Audit specifications (no backend/API calls).
// Aligned with "Backend Log Verification" (12 DPDPA Categories, Draft 2020-12 Schemas,
// Global Envelope, HMAC-SHA256 PII Minimization, and SHA-256 Hash Chain).

export const ACTOR_ROLES = [
  "DATA_PRINCIPAL",
  "GUARDIAN",
  "ADMIN",
  "SYSTEM_WEBHOOK",
  "PROCESSOR",
];

export const DPDPA_CATEGORIES = [
  {
    id: 1,
    name: "Privacy Notice Delivery",
    nameHi: "गोपनीयता सूचना वितरण",
    eventCodes: ["DPDPA_NOTICE_SERVED", "DPDPA_NOTICE_ACK"],
    retentionPolicy: "3 Years post-closure",
    retentionDays: 1095,
    hotStorageDays: null,
    requiredFields: ["notice_version", "language_code", "delivery_channel", "data_categories_listed"],
    schema: {
      $schema: "https://json-schema.org/draft/2020-12/schema",
      title: "Category1_PrivacyNoticePayload",
      type: "object",
      required: ["notice_version", "language_code", "delivery_channel", "data_categories_listed"],
      properties: {
        notice_version: { type: "string" },
        language_code: { type: "string", pattern: "^[a-z]{2}(-[A-Z]{2})?$" },
        delivery_channel: { type: "string", enum: ["APP_ONBOARDING", "IN_APP_BANNER", "WEB_PORTAL"] },
        data_categories_listed: { type: "array", items: { type: "string" } },
        acknowledged_at_utc: { type: "string", format: "date-time" },
      },
      additionalProperties: false,
    },
  },
  {
    id: 2,
    name: "Consent Lifecycle",
    nameHi: "सहमति जीवनचक्र",
    eventCodes: ["DPDPA_CONSENT_GRANTED", "DPDPA_CONSENT_MODIFIED", "DPDPA_CONSENT_WITHDRAWN"],
    retentionPolicy: "3 Years post-withdrawal",
    retentionDays: 1095,
    hotStorageDays: null,
    requiredFields: ["consent_receipt_id", "purpose_code", "status", "notice_version_ref"],
    schema: {
      $schema: "https://json-schema.org/draft/2020-12/schema",
      title: "Category2_ConsentLifecyclePayload",
      type: "object",
      required: ["consent_receipt_id", "purpose_code", "status", "notice_version_ref"],
      properties: {
        consent_receipt_id: { type: "string", format: "uuid" },
        purpose_code: {
          type: "string",
          enum: ["LIVE_LOCATION_TRACKING", "GEOFENCE_ALERTS", "WHATSAPP_SOS_DISPATCH", "CRASH_DIAGNOSTICS"],
        },
        status: { type: "string", enum: ["GRANTED", "WITHDRAWN", "EXPIRED"] },
        notice_version_ref: { type: "string" },
        ui_interaction_type: { type: "string", enum: ["EXPLICIT_TOGGLE_ON", "EXPLICIT_TOGGLE_OFF", "API_REVOCATION"] },
        linked_circle_id_hash: { type: "string" },
      },
      additionalProperties: false,
    },
  },
  {
    id: 3,
    name: "Verifiable Parental Consent (VPC)",
    nameHi: "सत्यापित अभिभावक सहमति (VPC)",
    eventCodes: ["DPDPA_VPC_INITIATED", "DPDPA_VPC_DIGILOCKER_VERIFIED", "DPDPA_VPC_FAILED"],
    retentionPolicy: "3 Years post-majority/closure",
    retentionDays: 1095,
    hotStorageDays: null,
    requiredFields: ["child_account_id_hash", "guardian_id_hash", "verification_method", "verification_status"],
    schema: {
      $schema: "https://json-schema.org/draft/2020-12/schema",
      title: "Category3_VerifiableParentalConsentPayload",
      type: "object",
      required: ["child_account_id_hash", "guardian_id_hash", "verification_method", "verification_status"],
      properties: {
        child_account_id_hash: { type: "string" },
        guardian_id_hash: { type: "string" },
        verification_method: {
          type: "string",
          enum: ["DIGILOCKER_OAUTH_TOKEN", "AADHAAR_XML_OFFLINE_HASH", "EXISTING_VERIFIED_GUARDIAN"],
        },
        verification_status: {
          type: "string",
          enum: ["VERIFIED", "REJECTED_AGE_UNDER_18", "TOKEN_EXPIRED", "FAILED"],
        },
        digilocker_txn_id: { type: "string" },
        parent_notification_sent: { type: "boolean" },
        notification_channel: { type: "string", enum: ["SMS", "EMAIL", "BOTH"] },
      },
      additionalProperties: false,
    },
  },
  {
    id: 4,
    name: "Data Principal Rights (Access/Correction)",
    nameHi: "डेटा प्रिंसिपल अधिकार",
    eventCodes: ["DPDPA_DSAR_EXPORTED", "DPDPA_DATA_CORRECTED", "DPDPA_NOMINEE_UPDATED"],
    retentionPolicy: "3 Years post-fulfillment",
    retentionDays: 1095,
    hotStorageDays: null,
    requiredFields: ["request_id", "right_type", "fulfillment_status"],
    schema: {
      $schema: "https://json-schema.org/draft/2020-12/schema",
      title: "Category4_DataPrincipalRightsPayload",
      type: "object",
      required: ["request_id", "right_type", "fulfillment_status"],
      properties: {
        request_id: { type: "string", format: "uuid" },
        right_type: { type: "string", enum: ["ACCESS_SUMMARY", "CORRECTION_UPDATE", "NOMINEE_ADD", "NOMINEE_REVOKE"] },
        fulfillment_status: { type: "string", enum: ["COMPLETED", "PENDING_VERIFICATION", "REJECTED"] },
        fields_modified: { type: "array", items: { type: "string" } },
        nominee_id_hash: { type: "string" },
      },
      additionalProperties: false,
    },
  },
  {
    id: 5,
    name: "Account Erasure & Cascade Purge",
    nameHi: "खाता विलोपन और कैस्केड पर्ज",
    eventCodes: ["DPDPA_ERASURE_REQUESTED", "DPDPA_CASCADE_EXECUTED", "DPDPA_WEBHOOK_ACK"],
    retentionPolicy: "3 Years post-erasure",
    retentionDays: 1095,
    hotStorageDays: null,
    requiredFields: ["erasure_job_id", "trigger_reason", "tables_purged", "processor_webhooks"],
    schema: {
      $schema: "https://json-schema.org/draft/2020-12/schema",
      title: "Category5_AccountErasurePayload",
      type: "object",
      required: ["erasure_job_id", "trigger_reason", "tables_purged", "processor_webhooks"],
      properties: {
        erasure_job_id: { type: "string", format: "uuid" },
        trigger_reason: {
          type: "string",
          enum: ["USER_REQUEST", "CONSENT_WITHDRAWN", "INACTIVITY_TTL", "GUARDIAN_REVOCATION"],
        },
        tables_purged: {
          type: "array",
          items: {
            type: "object",
            required: ["table_name", "rows_deleted"],
            properties: {
              table_name: { type: "string" },
              rows_deleted: { type: "integer", minimum: 0 },
            },
          },
        },
        processor_webhooks: {
          type: "array",
          items: {
            type: "object",
            required: ["processor_name", "webhook_status", "ack_timestamp_utc"],
            properties: {
              processor_name: { type: "string" },
              webhook_status: { type: "string", enum: ["ACK_200", "RETRYING", "FAILED"] },
              ack_timestamp_utc: { type: "string", format: "date-time" },
            },
          },
        },
      },
      additionalProperties: false,
    },
  },
  {
    id: 6,
    name: "Location & Background Telemetry",
    nameHi: "लोकेशन व टेलीमेट्री मेटाडेटा",
    eventCodes: ["DPDPA_LOC_SHARE_STARTED", "DPDPA_LOC_SHARE_PAUSED", "DPDPA_GEOFENCE_PURGED"],
    retentionPolicy: "1 Year (metadata only)",
    retentionDays: 365,
    hotStorageDays: null,
    requiredFields: ["session_id", "tracking_state", "precision_level", "authorized_recipients_count"],
    schema: {
      $schema: "https://json-schema.org/draft/2020-12/schema",
      title: "Category6_LocationTelemetryStatePayload",
      type: "object",
      required: ["session_id", "tracking_state", "precision_level", "authorized_recipients_count"],
      properties: {
        session_id: { type: "string", format: "uuid" },
        tracking_state: {
          type: "string",
          enum: ["LIVE_STARTED", "LIVE_PAUSED", "SOS_OVERRIDE_ACTIVE", "BACKGROUND_STOPPED"],
        },
        precision_level: { type: "string", enum: ["EXACT_GPS", "APPROXIMATE_CELL", "NONE"] },
        authorized_recipients_count: { type: "integer", minimum: 0 },
        ttl_hours: { type: "integer", minimum: 1 },
      },
      additionalProperties: false,
    },
  },
  {
    id: 7,
    name: "Admin Panel & RBAC Access",
    nameHi: "एडमिन पैनल व RBAC एक्सेस",
    eventCodes: ["DPDPA_ADMIN_LOGIN", "DPDPA_ADMIN_VIEW_RECORD", "DPDPA_TOKEN_SCOPE_DENIED"],
    retentionPolicy: "3 Years (180d hot)",
    retentionDays: 1095,
    hotStorageDays: 180,
    requiredFields: ["admin_session_id", "endpoint_accessed", "token_scope", "authorization_result"],
    schema: {
      $schema: "https://json-schema.org/draft/2020-12/schema",
      title: "Category7_AdminAccessPayload",
      type: "object",
      required: ["admin_session_id", "endpoint_accessed", "token_scope", "authorization_result"],
      properties: {
        admin_session_id: { type: "string", format: "uuid" },
        endpoint_accessed: { type: "string" },
        token_scope: { type: "string" },
        authorization_result: {
          type: "string",
          enum: ["ALLOWED", "DENIED_INSUFFICIENT_SCOPE", "DENIED_MFA_REQUIRED"],
        },
        ticket_reference_id: { type: "string" },
      },
      additionalProperties: false,
    },
  },
  {
    id: 8,
    name: "Physical Server Security & Auth",
    nameHi: "सर्वर सुरक्षा व प्रमाणीकरण",
    eventCodes: ["DPDPA_AUTH_MFA_SUCCESS", "DPDPA_AUTH_MFA_FAILED", "DPDPA_KEY_ROTATED"],
    retentionPolicy: "3 Years (180d hot)",
    retentionDays: 1095,
    hotStorageDays: 180,
    requiredFields: ["security_domain", "action", "outcome"],
    schema: {
      $schema: "https://json-schema.org/draft/2020-12/schema",
      title: "Category8_ServerSecurityPayload",
      type: "object",
      required: ["security_domain", "action", "outcome"],
      properties: {
        security_domain: {
          type: "string",
          enum: ["APP_AUTH_MFA", "ADMIN_MFA", "DB_ENCRYPTION_KEY", "PHYSICAL_HOST_SSH"],
        },
        action: { type: "string", enum: ["LOGIN_CHALLENGE", "TOTP_VERIFY", "KMS_KEY_ROTATE", "PRIVILEGE_ESCALATION"] },
        outcome: { type: "string", enum: ["SUCCESS", "FAILURE", "LOCKOUT_TRIGGERED"] },
        failure_reason: { type: "string" },
        key_version_id: { type: "string" },
      },
      additionalProperties: false,
    },
  },
  {
    id: 9,
    name: "Data Processor & API Sharing",
    nameHi: "डेटा प्रोसेसर व API साझाकरण",
    eventCodes: ["DPDPA_PROCESSOR_DISPATCH", "DPDPA_PROCESSOR_DPA_SYNC"],
    retentionPolicy: "3 Years",
    retentionDays: 1095,
    hotStorageDays: null,
    requiredFields: ["processor_name", "api_endpoint_tag", "purpose_code", "payload_fields_sent"],
    schema: {
      $schema: "https://json-schema.org/draft/2020-12/schema",
      title: "Category9_ProcessorSharingPayload",
      type: "object",
      required: ["processor_name", "api_endpoint_tag", "purpose_code", "payload_fields_sent"],
      properties: {
        processor_name: {
          type: "string",
          enum: ["GOOGLE_MAPS_PLATFORM", "WHATSAPP_CLOUD_API", "FIREBASE_FCM", "DIGILOCKER_API", "SMS_GATEWAY"],
        },
        api_endpoint_tag: { type: "string" },
        purpose_code: { type: "string" },
        payload_fields_sent: { type: "array", items: { type: "string" } },
        dpa_contract_version: { type: "string" },
      },
      additionalProperties: false,
    },
  },
  {
    id: 10,
    name: "Personal Data Breach & Incident",
    nameHi: "व्यक्तिगत डेटा उल्लंघन व घटना",
    eventCodes: ["DPDPA_BREACH_DETECTED", "DPDPA_DPBI_NOTIFIED", "DPDPA_USER_NOTIFIED"],
    retentionPolicy: "5 Years",
    retentionDays: 1825,
    hotStorageDays: 180,
    requiredFields: ["incident_id", "severity", "breach_stage", "estimated_affected_count"],
    schema: {
      $schema: "https://json-schema.org/draft/2020-12/schema",
      title: "Category10_DataBreachPayload",
      type: "object",
      required: ["incident_id", "severity", "breach_stage", "estimated_affected_count"],
      properties: {
        incident_id: { type: "string", format: "uuid" },
        severity: { type: "string", enum: ["LOW", "MEDIUM", "HIGH", "CRITICAL"] },
        breach_stage: {
          type: "string",
          enum: ["DETECTED", "CONTAINED", "DPBI_INTIMATED", "PRINCIPALS_NOTIFIED", "CLOSED"],
        },
        estimated_affected_count: { type: "integer", minimum: 0 },
        compromised_data_types: { type: "array", items: { type: "string" } },
        dpbi_reference_number: { type: "string" },
      },
      additionalProperties: false,
    },
  },
  {
    id: 11,
    name: "Grievance Redressal (DPO)",
    nameHi: "शिकायत निवारण (DPO)",
    eventCodes: ["DPDPA_GRIEVANCE_OPENED", "DPDPA_GRIEVANCE_ESCALATED", "DPDPA_GRIEVANCE_CLOSED"],
    retentionPolicy: "3 Years post-resolution",
    retentionDays: 1095,
    hotStorageDays: null,
    requiredFields: ["grievance_id", "issue_category", "ticket_status", "sla_deadline_utc"],
    schema: {
      $schema: "https://json-schema.org/draft/2020-12/schema",
      title: "Category11_GrievanceRedressalPayload",
      type: "object",
      required: ["grievance_id", "issue_category", "ticket_status", "sla_deadline_utc"],
      properties: {
        grievance_id: { type: "string", format: "uuid" },
        issue_category: {
          type: "string",
          enum: ["CONSENT_DISPUTE", "ERASURE_DELAY", "UNAUTHORIZED_TRACKING", "VPC_ISSUE", "OTHER"],
        },
        ticket_status: { type: "string", enum: ["OPENED", "IN_REVIEW", "RESOLVED", "ESCALATED_TO_DPBI"] },
        sla_deadline_utc: { type: "string", format: "date-time" },
        resolution_code: { type: "string" },
      },
      additionalProperties: false,
    },
  },
  {
    id: 12,
    name: "Automated Retention & Archival Purge",
    nameHi: "स्वचालित अवधारण व पर्ज",
    eventCodes: ["DPDPA_TTL_PURGE_RUN", "DPDPA_BACKUP_SCRUBBED"],
    retentionPolicy: "3 Years",
    retentionDays: 1095,
    hotStorageDays: null,
    requiredFields: ["cron_job_id", "target_store", "records_purged", "verification_checksum"],
    schema: {
      $schema: "https://json-schema.org/draft/2020-12/schema",
      title: "Category12_RetentionPurgePayload",
      type: "object",
      required: ["cron_job_id", "target_store", "records_purged", "verification_checksum"],
      properties: {
        cron_job_id: { type: "string", format: "uuid" },
        target_store: {
          type: "string",
          enum: ["PRIMARY_DB_LOCATION_HISTORY", "COLD_BACKUP_ARCHIVE", "EXPIRED_AUDIT_LOGS"],
        },
        retention_rule_applied: { type: "string" },
        records_purged: { type: "integer", minimum: 0 },
        verification_checksum: { type: "string" },
      },
      additionalProperties: false,
    },
  },
];

export const getCategoryMeta = (catId) =>
  DPDPA_CATEGORIES.find((c) => c.id === Number(catId)) || DPDPA_CATEGORIES[0];

// Canonical JSON serializer matching PDF Section 3 (recursive key sorting)
export function canonicalizeJson(value) {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalizeJson(item)).join(",")}]`;
  }
  const sortedKeys = Object.keys(value).sort();
  const entries = sortedKeys.map(
    (key) => `${JSON.stringify(key)}:${canonicalizeJson(value[key])}`
  );
  return `{${entries.join(",")}}`;
}

// Browser-native Web Crypto SHA-256 helper for interactive UI verification
export async function sha256Hex(text) {
  if (typeof window !== "undefined" && window.crypto?.subtle) {
    const encoded = new TextEncoder().encode(text);
    const digest = await window.crypto.subtle.digest("SHA-256", encoded);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  return "";
}

export async function computeRecordIntegrityHash(record) {
  const canonicalPayload = canonicalizeJson(record.payload);
  const signingString = `${record.event_id}|${record.timestamp_utc}|${record.event_code}|${record.previous_hash}|${canonicalPayload}`;
  return sha256Hex(signingString);
}

// Deterministic pseudo-HMAC-style 64-hex display hashes for mock subjects/actors
const SUBJECT_PRIMARY_HASH = "8f4e2a91c0d7b53e6128a4f09d3c7e1b52a9f408c1d6e7b3a059c2d4e8f10a3b";
const SUBJECT_MINOR_HASH = "3b7c19e04a8f2d6c5019b8e73a4c6d2f9108e5a7c3b2d4f6091a8e7c5b3d2041";
const GUARDIAN_HASH = "d1904b7e3c5a8f216049e7b3c8a2d5f1049e8b7c6a3d2f1059e8b7c4a3d2f190";
const ADMIN_HASH = "a4c8e2109f3b7d560128e4a9c7b3d5f0218a9e4c7b3d5f0129a8e4c7b3d5f018";
const SYSTEM_HASH = "0000000000000000000000000000000000000000000000000000000000000001";
const IP_HASH_1 = "7c2e9a41b8d0f356e12a9c4b7d8e0f1234567890abcdef1234567890abcdef12";
const IP_HASH_2 = "5e1d8c30a7b9e245d019f8b3c6a7d9e0123456789abcdef0123456789abcdef0";

const RAW_SEED_AUDIT_EVENTS = [
  {
    sequence_id: 1,
    event_id: "019462a0-1001-7000-8000-000000000001",
    event_code: "DPDPA_NOTICE_SERVED",
    category_id: 1,
    timestamp_utc: "2026-10-08T08:15:10.124Z",
    actor_id_hash: SUBJECT_PRIMARY_HASH,
    actor_role: "DATA_PRINCIPAL",
    subject_id_hash: SUBJECT_PRIMARY_HASH,
    source_ip_hash: IP_HASH_1,
    retention_until_utc: "2029-10-07T08:15:10.124Z",
    payload: {
      notice_version: "v2.4.0",
      language_code: "hi-IN",
      delivery_channel: "APP_ONBOARDING",
      data_categories_listed: ["REALTIME_GPS", "DEVICE_BATTERY", "SOS_CONTACTS"],
      acknowledged_at_utc: "2026-10-08T08:15:42.810Z",
    },
  },
  {
    sequence_id: 2,
    event_id: "019462a0-2002-7000-8000-000000000002",
    event_code: "DPDPA_CONSENT_GRANTED",
    category_id: 2,
    timestamp_utc: "2026-10-08T08:16:04.512Z",
    actor_id_hash: SUBJECT_PRIMARY_HASH,
    actor_role: "DATA_PRINCIPAL",
    subject_id_hash: SUBJECT_PRIMARY_HASH,
    source_ip_hash: IP_HASH_1,
    retention_until_utc: "2029-10-07T08:16:04.512Z",
    payload: {
      consent_receipt_id: "c7f24b10-5c11-4f82-9a3e-1b2c3d4e5f02",
      purpose_code: "LIVE_LOCATION_TRACKING",
      status: "GRANTED",
      notice_version_ref: "v2.4.0",
      ui_interaction_type: "EXPLICIT_TOGGLE_ON",
      linked_circle_id_hash: "f0129a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b9c8d7e6f5a4b3c2d1e0f",
    },
  },
  {
    sequence_id: 3,
    event_id: "019462a0-3003-7000-8000-000000000003",
    event_code: "DPDPA_VPC_DIGILOCKER_VERIFIED",
    category_id: 3,
    timestamp_utc: "2026-10-08T09:02:19.045Z",
    actor_id_hash: GUARDIAN_HASH,
    actor_role: "GUARDIAN",
    subject_id_hash: SUBJECT_MINOR_HASH,
    source_ip_hash: IP_HASH_2,
    retention_until_utc: "2029-10-07T09:02:19.045Z",
    payload: {
      child_account_id_hash: SUBJECT_MINOR_HASH,
      guardian_id_hash: GUARDIAN_HASH,
      verification_method: "DIGILOCKER_OAUTH_TOKEN",
      verification_status: "VERIFIED",
      digilocker_txn_id: "DL-TXN-20261008-9941",
      parent_notification_sent: true,
      notification_channel: "SMS",
    },
  },
  {
    sequence_id: 4,
    event_id: "019462a0-4004-7000-8000-000000000004",
    event_code: "DPDPA_DSAR_EXPORTED",
    category_id: 4,
    timestamp_utc: "2026-10-09T11:20:33.400Z",
    actor_id_hash: SUBJECT_PRIMARY_HASH,
    actor_role: "DATA_PRINCIPAL",
    subject_id_hash: SUBJECT_PRIMARY_HASH,
    source_ip_hash: IP_HASH_1,
    retention_until_utc: "2029-10-08T11:20:33.400Z",
    payload: {
      request_id: "d8e35c21-6d22-4a93-8b4f-2c3d4e5f6a04",
      right_type: "ACCESS_SUMMARY",
      fulfillment_status: "COMPLETED",
      fields_modified: ["display_name", "emergency_contact_hash"],
    },
  },
  {
    sequence_id: 5,
    event_id: "019462a0-5005-7000-8000-000000000005",
    event_code: "DPDPA_CASCADE_EXECUTED",
    category_id: 5,
    timestamp_utc: "2026-10-09T14:05:11.902Z",
    actor_id_hash: SUBJECT_MINOR_HASH,
    actor_role: "GUARDIAN",
    subject_id_hash: SUBJECT_MINOR_HASH,
    source_ip_hash: IP_HASH_2,
    retention_until_utc: "2029-10-08T14:05:11.902Z",
    payload: {
      erasure_job_id: "e9f46d32-7e33-4b04-9c5a-3d4e5f6a7b05",
      trigger_reason: "GUARDIAN_REVOCATION",
      tables_purged: [
        { table_name: "users", rows_deleted: 1 },
        { table_name: "networks", rows_deleted: 4 },
        { table_name: "sos_alerts", rows_deleted: 2 },
      ],
      processor_webhooks: [
        { processor_name: "WHATSAPP_BSP", webhook_status: "ACK_200", ack_timestamp_utc: "2026-10-09T14:05:10.450Z" },
        { processor_name: "FIREBASE_FCM", webhook_status: "ACK_200", ack_timestamp_utc: "2026-10-09T14:05:11.120Z" },
      ],
    },
  },
  {
    sequence_id: 6,
    event_id: "019462a0-6006-7000-8000-000000000006",
    event_code: "DPDPA_LOC_SHARE_STARTED",
    category_id: 6,
    timestamp_utc: "2026-10-10T06:40:00.215Z",
    actor_id_hash: SUBJECT_PRIMARY_HASH,
    actor_role: "DATA_PRINCIPAL",
    subject_id_hash: SUBJECT_PRIMARY_HASH,
    source_ip_hash: IP_HASH_1,
    retention_until_utc: "2027-10-10T06:40:00.215Z",
    payload: {
      session_id: "f0a57e43-8f44-4c15-ad6b-4e5f6a7b8c06",
      tracking_state: "SOS_OVERRIDE_ACTIVE",
      precision_level: "EXACT_GPS",
      authorized_recipients_count: 3,
      ttl_hours: 24,
    },
  },
  {
    sequence_id: 7,
    event_id: "019462a0-7007-7000-8000-000000000007",
    event_code: "DPDPA_ADMIN_VIEW_RECORD",
    category_id: 7,
    timestamp_utc: "2026-10-10T09:18:45.678Z",
    actor_id_hash: ADMIN_HASH,
    actor_role: "ADMIN",
    subject_id_hash: SUBJECT_PRIMARY_HASH,
    source_ip_hash: IP_HASH_2,
    retention_until_utc: "2029-10-09T09:18:45.678Z",
    payload: {
      admin_session_id: "a1b68f54-9a55-4d26-be7c-5f6a7b8c9d07",
      endpoint_accessed: "/api/v1/admin/govt-requests/GOV-2026-0914/dossier",
      token_scope: "read:govt_disclosure_dossier",
      authorization_result: "ALLOWED",
      ticket_reference_id: "GOV-2026-0914",
    },
  },
  {
    sequence_id: 8,
    event_id: "019462a0-8008-7000-8000-000000000008",
    event_code: "DPDPA_AUTH_MFA_SUCCESS",
    category_id: 8,
    timestamp_utc: "2026-10-10T09:15:02.110Z",
    actor_id_hash: ADMIN_HASH,
    actor_role: "ADMIN",
    subject_id_hash: ADMIN_HASH,
    source_ip_hash: IP_HASH_2,
    retention_until_utc: "2029-10-09T09:15:02.110Z",
    payload: {
      security_domain: "ADMIN_MFA",
      action: "TOTP_VERIFY",
      outcome: "SUCCESS",
      key_version_id: "KMS-HMAC-V2026-10",
    },
  },
  {
    sequence_id: 9,
    event_id: "019462a0-9009-7000-8000-000000000009",
    event_code: "DPDPA_PROCESSOR_DISPATCH",
    category_id: 9,
    timestamp_utc: "2026-10-10T06:40:02.880Z",
    actor_id_hash: SYSTEM_HASH,
    actor_role: "PROCESSOR",
    subject_id_hash: SUBJECT_PRIMARY_HASH,
    retention_until_utc: "2029-10-09T06:40:02.880Z",
    payload: {
      processor_name: "WHATSAPP_CLOUD_API",
      api_endpoint_tag: "POST /messages",
      purpose_code: "WHATSAPP_SOS_DISPATCH",
      payload_fields_sent: ["recipient_phone_hash", "sos_template_id"],
      dpa_contract_version: "DPA-2026-01",
    },
  },
  {
    sequence_id: 10,
    event_id: "019462a0-a010-7000-8000-000000000010",
    event_code: "DPDPA_DPBI_NOTIFIED",
    category_id: 10,
    timestamp_utc: "2026-10-11T13:10:22.004Z",
    actor_id_hash: ADMIN_HASH,
    actor_role: "ADMIN",
    subject_id_hash: SYSTEM_HASH,
    source_ip_hash: IP_HASH_2,
    retention_until_utc: "2031-10-10T13:10:22.004Z",
    payload: {
      incident_id: "b2c79a65-0b66-4e37-cf8d-6a7b8c9d0e10",
      severity: "LOW",
      breach_stage: "DPBI_INTIMATED",
      estimated_affected_count: 0,
      compromised_data_types: ["NONE_CONFIRMED_DRILL"],
      dpbi_reference_number: "DPBI-INC-2026-0041",
    },
  },
  {
    sequence_id: 11,
    event_id: "019462a0-b011-7000-8000-000000000011",
    event_code: "DPDPA_GRIEVANCE_OPENED",
    category_id: 11,
    timestamp_utc: "2026-10-12T10:05:14.330Z",
    actor_id_hash: SUBJECT_PRIMARY_HASH,
    actor_role: "DATA_PRINCIPAL",
    subject_id_hash: SUBJECT_PRIMARY_HASH,
    source_ip_hash: IP_HASH_1,
    retention_until_utc: "2029-10-11T10:05:14.330Z",
    payload: {
      grievance_id: "c3d80b76-1c77-4f48-909e-7b8c9d0e1f11",
      issue_category: "CONSENT_DISPUTE",
      ticket_status: "OPENED",
      sla_deadline_utc: "2026-10-26T10:05:14.330Z",
    },
  },
  {
    sequence_id: 12,
    event_id: "019462a0-c012-7000-8000-000000000012",
    event_code: "DPDPA_TTL_PURGE_RUN",
    category_id: 12,
    timestamp_utc: "2026-10-13T00:00:05.102Z",
    actor_id_hash: SYSTEM_HASH,
    actor_role: "SYSTEM_WEBHOOK",
    subject_id_hash: SYSTEM_HASH,
    retention_until_utc: "2029-10-12T00:00:05.102Z",
    payload: {
      cron_job_id: "d4e91c87-2d88-4a59-a10f-8c9d0e1f2a12",
      target_store: "PRIMARY_DB_LOCATION_HISTORY",
      retention_rule_applied: "GPS_HISTORY_24_HOUR_TTL",
      records_purged: 1420,
      verification_checksum: "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08",
    },
  },
];

// Build genuinely linked SHA-256 hashes across the mock chain
export async function buildVerifiedSeedLogs() {
  const chained = [];
  let prevHash = "GENESIS";
  for (const item of RAW_SEED_AUDIT_EVENTS) {
    const record = { ...item, previous_hash: prevHash };
    const integrityHash = await computeRecordIntegrityHash(record);
    record.integrity_hash = integrityHash || `sha256_mock_${String(item.sequence_id).padStart(56, "0")}`;
    prevHash = record.integrity_hash;
    chained.push(record);
  }
  return chained;
}

// Synchronous initial fallback while async Web Crypto hashes resolve on mount
export const INITIAL_AUDIT_LOGS_SYNC = RAW_SEED_AUDIT_EVENTS.map((item, idx) => ({
  ...item,
  previous_hash: idx === 0 ? "GENESIS" : `pending_hash_${idx}`,
  integrity_hash: `pending_hash_${idx + 1}`,
}));

export const MOCK_DEAD_LETTER_EVENTS = [
  {
    failed_at_utc: "2026-10-12T16:22:09.412Z",
    error: "DPDPA Schema Validation Failed [Category 6]: data must NOT have additional properties (raw_latitude)",
    raw_input: {
      categoryId: 6,
      eventCode: "DPDPA_LOC_SHARE_STARTED",
      actorRole: "DATA_PRINCIPAL",
      payload: {
        session_id: "f0a57e43-8f44-4c15-ad6b-4e5f6a7b8c99",
        tracking_state: "LIVE_STARTED",
        precision_level: "EXACT_GPS",
        authorized_recipients_count: 2,
        raw_latitude: 28.6139,
      },
    },
  },
  {
    failed_at_utc: "2026-10-11T04:11:51.088Z",
    error: "DPDPA Schema Validation Failed [Category 2]: data must have required property 'notice_version_ref'",
    raw_input: {
      categoryId: 2,
      eventCode: "DPDPA_CONSENT_WITHDRAWN",
      actorRole: "DATA_PRINCIPAL",
      payload: {
        consent_receipt_id: "a8e31d10-1122-4a93-8b4f-2c3d4e5f6a00",
        purpose_code: "GEOFENCE_ALERTS",
        status: "WITHDRAWN",
      },
    },
  },
];

export const INITIAL_GOVT_REQUESTS = [
  {
    id: "GOV-2026-0914",
    requestType: "USER_SPECIFIC_DISCLOSURE",
    agency: "Cyber Crime Investigation Cell (CCIC)",
    department: "Ministry of Home Affairs / Delhi Police",
    officer: "Insp. Vikram Singhal (ID: DL-88412)",
    officialEmail: "dcp.cyber@delhipolice.gov.in",
    legalBasis: "Sec 91 Cr.P.C. / FIR #241/2026 (Urgent Distress)",
    targetPhone: "+91 98241-12346",
    subjectIdHash: SUBJECT_PRIMARY_HASH,
    requestedCategories: [1, 2, 6, 9, 11],
    dateFrom: "2026-10-08",
    dateTo: "2026-10-13",
    date: "10 Oct 2026, 14:30",
    dataScope: "Consent receipts, emergency SOS session metadata & processor dispatch proof (PII minimized)",
    status: "Completed",
    urgency: "Critical",
    chainStatus: "VERIFIED",
    hash: "4e8b19c0a2f7d41e83b6c09a12d45f7890e1c2b3a4d5f60718293a4b5c6d99a1",
    document: {
      name: "FIR_Sec91_Notice_Scan.pdf",
      size: "2.4 MB",
    },
  },
  {
    id: "GOV-2026-0882",
    requestType: "USER_SPECIFIC_DISCLOSURE",
    agency: "State Disaster Response Force (SDRF)",
    department: "Uttarakhand State Emergency Operations",
    officer: "Dy. SP Ananya Rawat (ID: UK-04192)",
    officialEmail: "operations@sdrf.uk.gov.in",
    legalBasis: "National Disaster Mgmt Act - Avalanche Search Operation",
    targetPhone: "+91 99120-88312",
    subjectIdHash: SUBJECT_PRIMARY_HASH,
    requestedCategories: [2, 6, 9],
    dateFrom: "2026-10-08",
    dateTo: "2026-10-10",
    date: "08 Oct 2026, 09:15",
    dataScope: "SOS override session state, precision level & authorized circle count metadata",
    status: "Completed",
    urgency: "High",
    chainStatus: "VERIFIED",
    hash: "7f3c91a4b2d8e501c6f4a9023e7d18b5c4a2f09e8d7c6b5a4f3e2d1c0b9a21b0",
    document: {
      name: "Disaster_Search_Warrant_Signed.pdf",
      size: "1.8 MB",
    },
  },
  {
    id: "GOV-2026-0795",
    requestType: "USER_SPECIFIC_DISCLOSURE",
    agency: "Anti-Trafficking Police Unit",
    department: "Maharashtra Police HQ, Mumbai",
    officer: "ACP Rakesh Kulkarni (ID: MH-55201)",
    officialEmail: "acp.trafficking@mahapolice.gov.in",
    legalBasis: "Judicial Magistrate Order #JM-2026/881",
    targetPhone: "+91 98450-22190",
    subjectIdHash: SUBJECT_MINOR_HASH,
    requestedCategories: [3, 5],
    dateFrom: "2026-10-01",
    dateTo: "2026-10-13",
    date: "02 Oct 2026, 18:40",
    dataScope: "Minor VPC DigiLocker verification status & cascade erasure webhook confirmations",
    status: "In Review",
    urgency: "High",
    chainStatus: "VERIFIED",
    hash: "Pending Dossier Sign-Off",
    document: {
      name: "Court_Order_JM_2026_881.pdf",
      size: "3.1 MB",
    },
  },
  {
    id: "DPBI-2026-0641",
    requestType: "DPBI_SYSTEM_AUDIT",
    agency: "Data Protection Board of India (DPBI)",
    department: "Statutory Compliance & Audit Desk",
    officer: "Adjudicating Officer M. Sundaram",
    officialEmail: "audit.inquiry@dpbi.gov.in",
    legalBasis: "DPDP Act 2023 Sec 27 Inquiry — Retention & Breach Audit",
    targetPhone: "System-Wide (All Principals)",
    subjectIdHash: "",
    requestedCategories: [7, 8, 10, 12],
    dateFrom: "2026-10-01",
    dateTo: "2026-10-14",
    date: "28 Sep 2026, 11:20",
    dataScope: "180-day hot security logs, RBAC enforcement, breach intimations & TTL purge checksums",
    status: "In Review",
    urgency: "Routine",
    chainStatus: "VERIFIED",
    hash: "Pending Dossier Sign-Off",
    document: {
      name: "DPBI_Section27_Audit_Notice.pdf",
      size: "950 KB",
    },
  },
];

export const SUBJECT_HASH_BY_PHONE_MOCK = {
  "+91 98241-12346": SUBJECT_PRIMARY_HASH,
  "+91 99120-88312": SUBJECT_PRIMARY_HASH,
  "+91 98450-22190": SUBJECT_MINOR_HASH,
};
