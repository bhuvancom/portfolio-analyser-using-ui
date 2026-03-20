const apiUrl = process.env.API_URL || 'http://${window.location.hostname}:8080';
export const environment = {
  production: false,
  apiUrl: `${apiUrl}/api/advisor`
};
