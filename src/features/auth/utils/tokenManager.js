// The access token is short-lived and kept in memory for synchronous reads by
// the axios client, with localStorage only as a reload fallback. The refresh
// token is deliberately absent here: it lives in an httpOnly cookie so page
// scripts (and any XSS) cannot read it.
let accessToken = localStorage.getItem("skillhub-access-token");

export const setAccessToken = (token) => {
    accessToken = token;
    localStorage.setItem("skillhub-access-token", token);
};

export const getAccessToken = () => {
    return accessToken;
};

export const clearAccessToken = () => {
    accessToken = null;
    localStorage.removeItem("skillhub-access-token");
};

export const initializeAccessToken = () => {
    accessToken = localStorage.getItem("skillhub-access-token");
};
