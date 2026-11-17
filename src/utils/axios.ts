import axios from "axios";
import {
  askReplacementRelease,
  isReplacementReleaseAnswer,
  REPLACEMENT_RELEASE_CANCELLED_CODE,
  REPLACEMENT_RELEASE_HEADER,
} from "@/components/replacement-release/replacementReleaseConfirmation";

const baseURL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api";

const axiosInstance = axios.create({
  baseURL,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// Request interceptor for API calls
axiosInstance.interceptors.request.use(
  (config) => {
    // Add Authorization token header from localStorage if not present
    if (!config.headers.Authorization) {
      const rawToken = localStorage.getItem("jwt_access_token");
      if (rawToken) {
        try {
          const token = JSON.parse(rawToken);
          if (token) {
            config.headers.Authorization = `Bearer ${token}`;
          }
        } catch {
          config.headers.Authorization = `Bearer ${rawToken}`;
        }
      }
    }

    // Add Company ID header from localStorage for multi-tenancy
    const activeCompanyId = localStorage.getItem("activeCompanyId");
    if (activeCompanyId) {
      config.headers["X-Company-ID"] = activeCompanyId;
    }

    // Log requests during development
    if (import.meta.env.DEV) {
      console.log(
        `[API Request] ${config.method?.toUpperCase()} ${config.url} [Company: ${activeCompanyId || "NONE"}]`,
      );
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// Response interceptor for API calls
axiosInstance.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    // A movement that takes replacement heifers to Invernada: the user confirms it and the same
    // request goes again, confirmed; cancelled, nothing moved and the screen gets the reason.
    const config = error.config;
    if (
      error.response?.status === 409 &&
      config &&
      isReplacementReleaseAnswer(error.response.data) &&
      config.headers?.[REPLACEMENT_RELEASE_HEADER] !== "1"
    ) {
      const confirmed = await askReplacementRelease(error.response.data);

      if (confirmed) {
        config.headers[REPLACEMENT_RELEASE_HEADER] = "1";
        return axiosInstance.request(config);
      }

      error.response.data = {
        code: REPLACEMENT_RELEASE_CANCELLED_CODE,
        message: "Movimiento cancelado: no se movió ningún animal.",
      };
      return Promise.reject(error);
    }

    // Handle global errors here (e.g. 401 unauthorized)
    if (error.response) {
      console.error(
        `[API Error] ${error.response.status}:`,
        error.response.data,
      );
    } else if (error.request) {
      console.error("[API Error] No response received from server");
    } else {
      console.error("[API Error]", error.message);
    }
    return Promise.reject(error);
  },
);

/**
 * Function to set global headers (e.g. Token, Company ID)
 */
export const setGlobalHeaders = (headers: Record<string, string>) => {
  Object.keys(headers).forEach((key) => {
    axiosInstance.defaults.headers.common[key] = headers[key];
  });
};

/**
 * Function to remove global headers
 */
export const removeGlobalHeaders = (keys: string[]) => {
  keys.forEach((key) => {
    delete axiosInstance.defaults.headers.common[key];
  });
};

/**
 * Function to get current global headers
 */
export const getGlobalHeaders = (): Record<string, string> => {
  return axiosInstance.defaults.headers.common as Record<string, string>;
};

export default axiosInstance;
