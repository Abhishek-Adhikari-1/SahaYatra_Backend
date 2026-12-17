import { API_PREFIX } from '../../core/config/http.constants.js';

export const ACCESS_TOKEN_ALGORITHM = 'HS256';
export const ACCESS_TOKEN_TTL_SECONDS = 15 * 60;
export const PLATFORM_ADMIN_ROLE = 'platform_admin';

export const SCHOOL_SESSION_TTL_SECONDS = 7 * 24 * 60 * 60;
export const PLATFORM_SESSION_TTL_SECONDS = 24 * 60 * 60;
export const ACCESS_COOKIE = 'sy_access';
export const REFRESH_COOKIE = 'sy_refresh';
export const SESSION_COOKIE = 'sy_session';
export const ACCESS_COOKIE_PATH = `/${API_PREFIX}`;
export const REFRESH_COOKIE_PATH = `${ACCESS_COOKIE_PATH}/auth`;
