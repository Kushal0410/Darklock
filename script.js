const encryptPage = document.getElementById("encryptPage");
const decryptPage = document.getElementById("decryptPage");

function showEncrypt() {
  encryptPage.classList.remove("hidden");
  decryptPage.classList.add("hidden");
}

function showDecrypt() {
  decryptPage.classList.remove("hidden");
  encryptPage.classList.add("hidden");
}

function copyText(id) {
  const el = document.getElementById(id);
  el.select();
  navigator.clipboard.writeText(el.value);
  alert("Copied!");
}

async function getKey(password, salt) {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    enc.encode(password),
    "PBKDF2",
    false,
    ["deriveKey"]
  );

  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

async function encryptMessage() {
  const text = plainText.value;
  const password = encKey.value;
  if (!text || !password) return alert("Message and key required");

  const iv = crypto.getRandomValues(new Uint8Array(12));
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await getKey(password, salt);

  const encrypted = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    new TextEncoder().encode(text)
  );

  const combined = new Uint8Array([...salt, ...iv, ...new Uint8Array(encrypted)]);
  encryptedResult.value = btoa(String.fromCharCode(...combined));
}

async function decryptMessage() {
  const data = encryptedText.value;
  const password = decKey.value;
  if (!data || !password) return alert("Encrypted text and key required");

  const raw = Uint8Array.from(atob(data), c => c.charCodeAt(0));
  const salt = raw.slice(0, 16);
  const iv = raw.slice(16, 28);
  const encrypted = raw.slice(28);

  const key = await getKey(password, salt);
  const decrypted = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv },
    key,
    encrypted
  );

  decryptedResult.value = new TextDecoder().decode(decrypted);
}
