declare global {
  interface Window {
    google: any;
  }
}

const SCOPES = [
  'https://www.googleapis.com/auth/calendar.readonly',
  'https://www.googleapis.com/auth/calendar.events',
].join(' ');

let tokenClient: any = null;

export function initTokenClient(callback: (token: string) => void): string | null {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  
  if (!clientId || clientId === 'YOUR_GOOGLE_CLIENT_ID_HERE') {
    console.error('Google Client ID not configured');
    return 'Google Client IDが設定されていません。.env.localファイルにVITE_GOOGLE_CLIENT_IDを設定してください。';
  }

  if (window.google && window.google.accounts) {
    tokenClient = window.google.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: SCOPES,
      callback: (response: any) => {
        if (response.access_token) {
          callback(response.access_token);
        }
      },
    });
    return null;
  }
  
  return 'Google Identity Servicesの読み込みに失敗しました。';
}

export function requestAccessToken(): string | null {
  if (tokenClient) {
    tokenClient.requestAccessToken();
    return null;
  } else {
    console.error('Token client not initialized');
    return 'Google認証が初期化されていません。Google Client IDを設定してください。';
  }
}

export function revokeToken(token: string) {
  window.google.accounts.oauth2.revoke(token, () => {
    console.log('Token revoked');
  });
}
