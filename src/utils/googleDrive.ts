/**
 * Google Drive API Client Integration
 * Handles Google OAuth implicit flow, profile identification, and multipart uploads.
 */

export interface GoogleUserProfile {
  email: string;
  name?: string;
  picture?: string;
}

// Default Google OAuth Client ID for the app domain
export const DEFAULT_CLIENT_ID = '964297835333-u6vpsg0qf3p95unld92u01j2d771lkcg.apps.googleusercontent.com';

/**
 * Directs the browser/iframe to initiate Google OAuth 2.0 Authorization Flow.
 */
export function initiateGoogleOAuth(clientIdToUse?: string) {
  const clientId = clientIdToUse || DEFAULT_CLIENT_ID;
  const redirectUri = window.location.origin;
  
  const params = {
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'token',
    scope: 'https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/userinfo.email',
    state: 'photobill_drive_auth',
    prompt: 'select_account'
  };

  const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?${new URLSearchParams(params).toString()}`;
  window.location.href = authUrl;
}

/**
 * Checks the URL hash for access token parameters and extracts them.
 */
export function parseOAuthHash(): { accessToken: string; state: string } | null {
  const hash = window.location.hash;
  if (!hash) return null;

  const params = new URLSearchParams(hash.substring(1)); // strip '#'
  const accessToken = params.get('access_token');
  const state = params.get('state');

  if (accessToken && state === 'photobill_drive_auth') {
    // Clear hash cleanly in browser address bar
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
    return { accessToken, state };
  }

  return null;
}

/**
 * Fetches user profile matching the access token.
 */
export async function fetchUserProfile(accessToken: string): Promise<GoogleUserProfile | null> {
  try {
    const res = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!res.ok) throw new Error('Failed to fetch user profile');
    return await res.json();
  } catch (err) {
    console.error('Error fetching Google User Profile:', err);
    return null;
  }
}

/**
 * Searches Google Drive to see if an autosave file already exists.
 * Returns the file ID if found, otherwise null.
 */
export async function findAutosaveFile(accessToken: string, fileName = 'photobill_pro_autosave.json'): Promise<string | null> {
  try {
    const q = `name = '${fileName}' and trashed = false`;
    const res = await fetch(`https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(q)}&fields=files(id,name)`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!res.ok) throw new Error('Error searching Drive');
    const data = await res.json();
    if (data.files && data.files.length > 0) {
      return data.files[0].id;
    }
    return null;
  } catch (err) {
    console.error('Error finding file on Google Drive:', err);
    return null;
  }
}

/**
 * Creates/Updates the autosave file on Google Drive.
 */
export async function saveToGoogleDrive(
  accessToken: string,
  backupPayload: Record<string, any>,
  fileName = 'photobill_pro_autosave.json'
): Promise<{ success: boolean; fileId?: string; error?: string }> {
  try {
    const existingFileId = await findAutosaveFile(accessToken, fileName);
    const serializedData = JSON.stringify(backupPayload, null, 2);

    if (existingFileId) {
      // Update existing file: PATCH /upload/drive/v3/files/fileId
      const updateRes = await fetch(
        `https://www.googleapis.com/upload/drive/v3/files/${existingFileId}?uploadType=media`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: serializedData,
        }
      );

      if (!updateRes.ok) throw new Error(`Update failed: ${updateRes.statusText}`);
      return { success: true, fileId: existingFileId };
    } else {
      // Create a brand new file with Metadata and Media using Multipart upload
      const boundary = 'photobill_pro_drive_boundary';
      const delimiter = `\r\n--${boundary}\r\n`;
      const closeDelimiter = `\r\n--${boundary}--`;

      const metadata = {
        name: fileName,
        mimeType: 'application/json',
        description: 'Auto-saved database state for PhotoBill Pro photography dashboard.',
      };

      const multipartBody =
        delimiter +
        'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
        JSON.stringify(metadata) +
        delimiter +
        'Content-Type: application/json\r\n\r\n' +
        serializedData +
        closeDelimiter;

      const createRes = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': `multipart/related; boundary=${boundary}`,
        },
        body: multipartBody,
      });

      if (!createRes.ok) throw new Error(`Creation failed: ${createRes.statusText}`);
      const responseData = await createRes.json();
      return { success: true, fileId: responseData.id };
    }
  } catch (err: any) {
    console.error('Error saving to Google Drive:', err);
    return { success: false, error: err.message || 'Unknown integration error' };
  }
}
