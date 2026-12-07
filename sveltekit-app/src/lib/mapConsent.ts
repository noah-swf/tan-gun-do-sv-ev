// Speichert die Einwilligung zum Laden von Google Maps dauerhaft im Browser (localStorage).
// Die Einwilligung läuft nach CONSENT_MAX_AGE_MS ab und kann jederzeit widerrufen werden (Art. 7 Abs. 3 DSGVO).

const STORAGE_KEY = 'map-consent';
const CONSENT_MAX_AGE_MS = 365 * 24 * 60 * 60 * 1000; // 12 Monate

type StoredConsent = { granted: true; timestamp: number };

export function hasMapConsent(): boolean {
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (!raw) return false;
		const parsed = JSON.parse(raw) as Partial<StoredConsent>;
		if (parsed.granted !== true || typeof parsed.timestamp !== 'number') return false;
		if (Date.now() - parsed.timestamp > CONSENT_MAX_AGE_MS) {
			localStorage.removeItem(STORAGE_KEY);
			return false;
		}
		return true;
	} catch {
		return false;
	}
}

export function grantMapConsent(): void {
	try {
		const value: StoredConsent = { granted: true, timestamp: Date.now() };
		localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
	} catch {
		// Speicher nicht verfügbar (z. B. blockiert) – Karte wird dann nur für diesen Aufruf geladen.
	}
}

export function revokeMapConsent(): void {
	try {
		localStorage.removeItem(STORAGE_KEY);
		// Alten Schlüssel aus der früheren sessionStorage-Variante ebenfalls entfernen
		sessionStorage.removeItem(STORAGE_KEY);
	} catch {
		// ignorieren
	}
}
