// Amanzi Africa — Google Drive folder importer.
// Google OAuth is read-only. Tokens are held in memory and never written to storage.
// The API key is a public browser key; use a key restricted by HTTP referrer and API.

const AMANZI_GOOGLE_OAUTH_CLIENT_ID = "659007704618-a8nfmmnb0c62u5p2or62n48i78431nok.apps.googleusercontent.com";
const AMANZI_GOOGLE_CLOUD_PROJECT_NUMBER = "659007704618";
const AMANZI_GOOGLE_DRIVE_SCOPE = "https://www.googleapis.com/auth/drive.readonly";
const AMANZI_GOOGLE_API_KEY_STORAGE = "amanzi_google_drive_browser_api_key";
let amanziDriveTokenClient = null;
let amanziDriveAccessToken = null;
let amanziDrivePickerReady = null;

function loadAmanziGoogleScript(src, id) {
  return new Promise((resolve, reject) => {
    if (document.getElementById(id)) {
      const existing = document.getElementById(id);
      if (existing.dataset.loaded === "true") return resolve();
      existing.addEventListener("load", resolve, { once: true });
      existing.addEventListener("error", reject, { once: true });
      return;
    }
    const script = document.createElement("script");
    script.id = id;
    script.src = src;
    script.async = true;
    script.defer = true;
    script.onload = () => { script.dataset.loaded = "true"; resolve(); };
    script.onerror = () => reject(new Error("Google sign-in services could not be loaded. Check your connection and try again."));
    document.head.appendChild(script);
  });
}

async function ensureAmanziDrivePicker() {
  if (amanziDrivePickerReady) return amanziDrivePickerReady;
  amanziDrivePickerReady = (async () => {
    await loadAmanziGoogleScript("https://accounts.google.com/gsi/client", "amanzi-google-identity");
    await loadAmanziGoogleScript("https://apis.google.com/js/api.js", "amanzi-google-picker");
    await new Promise((resolve, reject) => {
      if (!window.gapi) return reject(new Error("Google Picker could not initialise."));
      window.gapi.load("picker", { callback: resolve, onerror: () => reject(new Error("Google Picker could not initialise.")) });
    });
    if (!window.google?.accounts?.oauth2 || !window.google?.picker) {
      throw new Error("Google Drive sign-in or Picker did not load. Please try again.");
    }
  })().catch((error) => {
    amanziDrivePickerReady = null;
    throw error;
  });
  return amanziDrivePickerReady;
}

function getAmanziDriveAccessToken() {
  return new Promise((resolve, reject) => {
    // Create a fresh token client for each request so its callback is bound to
    // the current Promise. Reusing the first client leaves later requests
    // waiting on an already-settled Promise after the first connection.
    amanziDriveTokenClient = window.google.accounts.oauth2.initTokenClient({
      client_id: AMANZI_GOOGLE_OAUTH_CLIENT_ID,
      scope: AMANZI_GOOGLE_DRIVE_SCOPE,
      callback: (response) => {
        if (response?.error || !response?.access_token) {
          reject(new Error(response?.error_description || response?.error || "Google Drive authorisation was not completed."));
          return;
        }
        amanziDriveAccessToken = response.access_token;
        resolve(response.access_token);
      },
      error_callback: (error) => reject(new Error(error?.message || "Google sign-in was cancelled or blocked."))
    });
    amanziDriveTokenClient.requestAccessToken({ prompt: amanziDriveAccessToken ? "" : "consent" });
  });
}

function showAmanziDriveStatus(message, isError = false) {
  const status = document.getElementById("aa-drive-import-status");
  if (status) {
    status.textContent = message;
    status.style.color = isError ? "#842d26" : "";
  }
}

function safeAmanziDriveName(value) {
  return String(value || "file").replace(/[\\/:*?"<>|]/g, "_").replace(/^\.+|\.+$/g, "").trim() || "file";
}

async function listAmanziDriveChildren(folderId, token, apiKey) {
  const files = [];
  let pageToken = "";
  do {
    const params = new URLSearchParams({
      q: "'" + folderId.replace(/'/g, "\\'") + "' in parents and trashed = false",
      fields: "nextPageToken,files(id,name,mimeType,size)",
      pageSize: "1000",
      supportsAllDrives: "true",
      includeItemsFromAllDrives: "true",
      key: apiKey
    });
    if (pageToken) params.set("pageToken", pageToken);
    const response = await fetch("https://www.googleapis.com/drive/v3/files?" + params.toString(), {
      headers: { Authorization: "Bearer " + token }
    });
    if (!response.ok) {
      const detail = await response.json().catch(() => ({}));
      throw new Error(detail?.error?.message || "Google Drive could not list the selected folder.");
    }
    const data = await response.json();
    files.push(...(data.files || []));
    pageToken = data.nextPageToken || "";
  } while (pageToken);
  return files;
}

async function collectAmanziDriveFiles(folderId, token, apiKey, depth = 0) {
  if (depth > 12) throw new Error("A selected folder contains too many nested folder levels to process safely.");
  const children = await listAmanziDriveChildren(folderId, token, apiKey);
  const collected = [];
  for (const item of children) {
    if (item.mimeType === "application/vnd.google-apps.folder") {
      collected.push(...await collectAmanziDriveFiles(item.id, token, apiKey, depth + 1));
    } else {
      collected.push(item);
    }
  }
  return collected;
}

function driveExportDetails(item) {
  const native = {
    "application/vnd.google-apps.document": {
      mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      extension: ".docx"
    },
    "application/vnd.google-apps.spreadsheet": {
      mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      extension: ".xlsx"
    }
  };
  return native[item.mimeType] || null;
}

async function downloadAmanziDriveFile(item, token, apiKey) {
  const exportDetails = driveExportDetails(item);
  let url;
  let fileName = safeAmanziDriveName(item.name);
  let mimeType = item.mimeType || "application/octet-stream";
  if (exportDetails) {
    url = "https://www.googleapis.com/drive/v3/files/" + encodeURIComponent(item.id) +
      "/export?mimeType=" + encodeURIComponent(exportDetails.mime) + "&key=" + encodeURIComponent(apiKey);
    if (!fileName.toLowerCase().endsWith(exportDetails.extension)) fileName += exportDetails.extension;
    mimeType = exportDetails.mime;
  } else {
    url = "https://www.googleapis.com/drive/v3/files/" + encodeURIComponent(item.id) +
      "?alt=media&key=" + encodeURIComponent(apiKey);
  }
  const response = await fetch(url, { headers: { Authorization: "Bearer " + token } });
  if (!response.ok) {
    const detail = await response.json().catch(() => ({}));
    throw new Error(detail?.error?.message || "Could not download " + fileName);
  }
  const blob = await response.blob();
  if (blob.size > 10 * 1024 * 1024) throw new Error(fileName + " exceeds the 10 MB per-file limit.");
  const extension = fileName.split(".").pop().toLowerCase();
  if (!["pdf", "jpg", "jpeg", "png", "webp", "xlsx", "xls", "doc", "docx"].includes(extension)) {
    throw new Error(fileName + " is not a supported Amanzi document type.");
  }
  return new File([blob], fileName, { type: mimeType === "application/octet-stream" ? blob.type : mimeType });
}

async function importAmanziDriveFolder(selectedFolder, token, apiKey, button) {
  showAmanziDriveStatus("Reading the selected Google Drive folder and its subfolders…");
  const childFolders = (await listAmanziDriveChildren(selectedFolder.id, token, apiKey))
    .filter((item) => item.mimeType === "application/vnd.google-apps.folder");
  if (!childFolders.length) throw new Error("No client folders were found directly inside the selected parent folder.");

  const normalize = (value) => String(value || "").normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
  const plans = [];
  for (let index = 0; index < childFolders.length; index += 1) {
    const folder = childFolders[index];
    showAmanziDriveStatus("Scanning client folder " + (index + 1) + " of " + childFolders.length + ": " + folder.name);
    const driveFiles = await collectAmanziDriveFiles(folder.id, token, apiKey);
    const matches = workspaceData.clients.filter((record) =>
      [record.client_name, record.organisation_name].some((value) => normalize(value) === normalize(folder.name))
    );
    plans.push({ name: folder.name, files: driveFiles, matches });
  }

  const ambiguous = plans.filter((plan) => plan.matches.length > 1);
  if (ambiguous.length) throw new Error("Import paused. These folder names match multiple client records: " + ambiguous.map((item) => item.name).join(", ") + ". Resolve those records in Clients first.");
  const filesToImport = plans.reduce((sum, plan) => sum + plan.files.length, 0);
  const emptyFolders = plans.filter((plan) => !plan.files.length).length;
  const newCount = plans.filter((plan) => plan.matches.length === 0 && plan.files.length > 0).length;
  const matchedCount = plans.filter((plan) => plan.matches.length === 1 && plan.files.length > 0).length;
  if (!filesToImport) throw new Error("The selected client folders contain no files to import.");
  if (!window.confirm(
    "Review Google Drive import\n\nParent folder: " + selectedFolder.name +
    "\nClient folders: " + plans.length + "\nDocuments found: " + filesToImport +
    "\nExact existing client matches: " + matchedCount +
    "\nNew prospective client records: " + newCount +
    "\nEmpty folders skipped: " + emptyFolders +
    "\n\nOnly supported documents up to 10 MB each will be copied. Continue?"
  )) {
    showAmanziDriveStatus("Import cancelled. No documents were copied.");
    return;
  }

  let created = 0, reused = 0, uploaded = 0, skipped = 0;
  const failures = [];
  const originalText = button.textContent;
  button.disabled = true;
  try {
    for (let p = 0; p < plans.length; p += 1) {
      const plan = plans[p];
      if (!plan.files.length) continue;
      let record = plan.matches[0] || null;
      if (record) {
        reused += 1;
      } else {
        showAmanziDriveStatus("Creating prospective client record for " + plan.name + "…");
        const { data, error } = await client.from("clients").insert({
          client_name: plan.name,
          country: "Kenya",
          client_status: "prospective"
        }).select("id,client_name,organisation_name,email,user_id").single();
        if (error || !data) {
          failures.push(plan.name + ": could not create client record — " + (error?.message || "no record returned"));
          continue;
        }
        record = data;
        workspaceData.clients.unshift(data);
        created += 1;
      }

      for (let f = 0; f < plan.files.length; f += 1) {
        const driveFile = plan.files[f];
        button.textContent = "Importing " + plan.name + " (" + (f + 1) + "/" + plan.files.length + ")";
        showAmanziDriveStatus("Copying " + driveFile.name + " into private Amanzi storage…");
        try {
          const file = await downloadAmanziDriveFile(driveFile, token, apiKey);
          const result = await uploadClientDocument(record.id, file, "other", file.name);
          if (result.success) uploaded += 1;
          else failures.push(plan.name + " / " + driveFile.name + ": " + result.error);
        } catch (error) {
          skipped += 1;
          failures.push(plan.name + " / " + driveFile.name + ": " + (error.message || "could not import"));
        }
      }
    }
  } finally {
    button.disabled = false;
    button.textContent = originalText;
  }
  await loadWorkspaceData();
  renderSection("documents");
  const summary = "Google Drive import finished: " + created + " new prospective client(s), " +
    reused + " existing client record(s) matched, " + uploaded + " document(s) copied privately, " +
    skipped + " file(s) skipped or failed.";
  showAmanziDriveStatus(summary + (failures.length ? " First issues: " + failures.slice(0, 4).join(" | ") : ""));
  showMessage(summary + (failures.length ? " Some files need review: " + failures.slice(0, 4).join(" | ") : ""), failures.length ? "error" : "success");
}

function attachGoogleDriveImport() {
  const button = document.getElementById("aa-drive-select-folder");
  const apiKeyInput = document.getElementById("aa-drive-api-key");
  const clearButton = document.getElementById("aa-drive-clear-key");
  if (!button || button.dataset.bound === "true") return;
  button.dataset.bound = "true";
  if (apiKeyInput) apiKeyInput.value = localStorage.getItem(AMANZI_GOOGLE_API_KEY_STORAGE) || "";

  clearButton?.addEventListener("click", () => {
    localStorage.removeItem(AMANZI_GOOGLE_API_KEY_STORAGE);
    if (apiKeyInput) apiKeyInput.value = "";
    showAmanziDriveStatus("Saved API key cleared from this browser.");
  });

  button.addEventListener("click", async () => {
    const apiKey = (apiKeyInput?.value || "").trim();
    if (!apiKey) {
      showAmanziDriveStatus("Paste the newly regenerated, HTTP-referrer-restricted Google API key first.", true);
      apiKeyInput?.focus();
      return;
    }
    if (workspaceData.clients.length === 0) {
      showAmanziDriveStatus("Add or import at least one client record before importing Drive documents.", true);
      return;
    }
    button.disabled = true;
    const originalText = button.textContent;
    button.textContent = "Connecting to Google Drive…";
    try {
      await ensureAmanziDrivePicker();
      localStorage.setItem(AMANZI_GOOGLE_API_KEY_STORAGE, apiKey);
      const token = await getAmanziDriveAccessToken();
      await new Promise((resolve, reject) => {
        const view = new window.google.picker.DocsView(window.google.picker.ViewId.FOLDERS)
          .setIncludeFolders(true)
          .setSelectFolderEnabled(true)
          .setMimeTypes("application/vnd.google-apps.folder");
        const picker = new window.google.picker.PickerBuilder()
          .addView(view)
          .setOAuthToken(token)
          .setDeveloperKey(apiKey)
          .setAppId(AMANZI_GOOGLE_CLOUD_PROJECT_NUMBER)
          .setTitle("Select the parent folder containing your client folders")
          .setCallback(async (data) => {
            if (data.action === window.google.picker.Action.CANCEL) {
              showAmanziDriveStatus("Google Drive selection cancelled.");
              resolve();
              return;
            }
            if (data.action !== window.google.picker.Action.PICKED || !data.docs?.length) return;
            try {
              await importAmanziDriveFolder(data.docs[0], token, apiKey, button);
              resolve();
            } catch (error) {
              showAmanziDriveStatus(error.message || "Google Drive import could not be completed.", true);
              showMessage(error.message || "Google Drive import could not be completed.", "error");
              resolve();
            }
          })
          .build();
        picker.setVisible(true);
      });
    } catch (error) {
      showAmanziDriveStatus(error.message || "Could not connect to Google Drive.", true);
      showMessage(error.message || "Could not connect to Google Drive.", "error");
    } finally {
      button.disabled = false;
      button.textContent = originalText;
    }
  });
}
