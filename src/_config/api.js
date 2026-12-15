// apiClient.js
import axios from "axios";
import { handleResponse } from "./authService";

// const BACKEND_URL = "https://loveable-backend-5qi0.onrender.com/api/v1";
// const BACKEND_URL = "https://api.tracklovedones.com/api/v1";
const BACKEND_URL = "http://localhost:3002/api/v1";

/**
 * Configured Axios Instance
 */
export const apiClient = axios.create({
  baseURL: BACKEND_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request Interceptor: Automatically attach Bearer token
apiClient.interceptors.request.use(
  (config) => {
    const adminToken = localStorage.getItem("admin_token");
    let userToken = null;

    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        userToken = JSON.parse(storedUser)?.token;
      } catch {
        // invalid JSON in localStorage
      }
    }

    const token = adminToken || userToken;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Format error messages
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = error.config?.url || "";
    if (
      error.response?.status === 401 &&
      /^\/admin(?:\/|$)/.test(requestUrl)
    ) {
      localStorage.removeItem("admin_token");
      localStorage.removeItem("admin_logged_in");
      localStorage.removeItem("admin_user_data");
      if (window.location.pathname !== "/login") {
        window.location.assign("/login");
      }
    }

    const message =
      error.response?.data?.message || error.message || "Request failed";
    console.error("API request failed.", {
      statusCode: error.response?.status,
    });
    return Promise.reject(new Error(message));
  }
);

/**
 * Admin API Endpoints
 */
export const adminApi = {
  // 1. Admin Authentication
  login: (email, password) =>
    apiClient.post("/admin_login", { email, password }),

  // 2. Users Management
  getUsers: () => apiClient.get("/admin/users"),
  toggleBlockUser: (userId) =>
    apiClient.patch(`/admin/user/${userId}/toggle-block`),

  // 3. Law & Legal Content
  publishLawContent: (formData) =>
    apiClient.post("/admin/law", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  addLegalVideo: (data) => apiClient.post("/admin/law/video", data),
  uploadLegalPdf: (formData) =>
    apiClient.post("/admin/law/pdf", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  getLawContent: (params = {}) => apiClient.get("/law-content", { params }),
  deleteLawContent: (id) => apiClient.delete(`/admin/law/${id}`),

  // 👇 Ye lines add karni hain:
  // 4. Admin Profile Management
  getProfile: () => apiClient.get("/admin/profile"),
  updateProfile: (formData) =>
    apiClient.put("/admin/profile", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  changePassword: (data) => apiClient.put("/admin/change-password", data),

  // 5. Job & Business Opportunity Fraud Reports
  getOpportunityReports: (params = {}) => apiClient.get("/admin/opportunity-reports", { params }),
  deleteReportedPost: (postType, id) => apiClient.delete(`/admin/posts/${postType}/${id}`),

  getBusinessOpportunities: () => apiClient.get("/admin/business-opportunities"),
  getJobPosts: (params = {}) => apiClient.get("/admin/job-posts", { params }),

  getGrievances: () => apiClient.get("/admin/grievances"),
  updateGrievanceStatus: (id, data) => apiClient.patch(`/admin/grievance/${id}/status`, data),
  getSubscriptionsAnalytics: (params = {}) => apiClient.get("/admin/subscriptions", { params }),

  // 6. DPDPA Audit Vault & Government Disclosure Requests
  getGovtRequests: (params = {}) => apiClient.get("/admin/govt-requests", { params }),
  createGovtRequest: (formData) =>
    apiClient.post("/admin/govt-requests", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  getGovtRequestAuditLogs: (id) => apiClient.get(`/admin/govt-requests/${id}/audit-logs`),
  updateGovtRequestStatus: (id, status) =>
    apiClient.patch(`/admin/govt-requests/${id}/status`, { status }),
  downloadGovtRequestDossier: (id) =>
    apiClient.get(`/admin/govt-requests/${id}/dossier`, { responseType: "blob" }),
  getDpdpaAuditLogs: (params = {}) => apiClient.get("/admin/dpdpa-audit-logs", { params }),
  verifyDpdpaAuditChain: () => apiClient.get("/admin/dpdpa-audit-logs/verify-chain"),
  getDpdpaDeadLetterLogs: () => apiClient.get("/admin/dpdpa-audit-logs/dead-letter"),
};


/**
 * Generic request helper using axios
 */
export const makeRequest = async (
  method,
  url,
  data = {},
  headers = {},
  isFile = false
) => {
  try {
    const config = {
      method: method.toLowerCase(),
      url,
      headers: {
        ...(isFile
          ? { "Content-Type": "multipart/form-data" }
          : { "Content-Type": "application/json" }),
        ...headers,
      },
    };

    if (method.toLowerCase() === "get") {
      config.params = data;
    } else {
      config.data = isFile ? data : data;
    }

    const response = await apiClient(config);
    return handleResponse(response.data);
  } catch (error) {
    const message = error.message || "Request failed";
    console.error("API request failed.");
    throw new Error(message);
  }
};

/**
 * Authenticated request helper
 */
export const makeRequestAuth = async (
  method,
  url,
  data = {},
  isFile = false
) => {
  return makeRequest(method, url, data, {}, isFile);
};

/**
 * File upload helper using axios
 */
export const uploadFiles = async ({
  files = [],
  endpoint = "/uploadImage",
  fieldName = "files",
  isMultiple = true,
}) => {
  if (!files.length) throw new Error("No file selected.");

  const formData = new FormData();
  if (isMultiple) {
    files.forEach((file) => {
      formData.append(fieldName, file);
    });
  } else {
    formData.append(fieldName, files[0]);
  }

  try {
    const res = await apiClient.post(endpoint, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return res.data;
  } catch (err) {
    const message = err.message || "Upload failed";
    console.error("File upload request failed.");
    throw new Error(message);
  }
};

export default apiClient;
