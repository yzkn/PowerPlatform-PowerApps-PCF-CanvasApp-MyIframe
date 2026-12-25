export type UrlResult = { url: string; error?: undefined } | { url?: undefined; error: "Empty" | "Invalid" | "NotAllowed" };

/**
 * Splits the allowed domains into lower-case host names. "*.example.com" allows the subdomains of example.com.
 * Returns null if nothing is specified. Entries that are not host names are ignored, so an array can be empty.
 */
export function parseDomains(text: string | null | undefined): string[] | null {
	const entries = (text ?? "").split(/[\s,;]+/).filter((entry) => entry !== "");
	if (entries.length === 0) {
		return null;
	}
	const domains: string[] = [];
	for (const entry of entries) {
		const wildcard = entry.startsWith("*.");
		const name = wildcard ? entry.slice(2) : entry;
		if (/[/\\?#@:*%]/.test(name)) {
			continue;
		}
		try {
			// Normalizes the case and internationalized domain names
			domains.push((wildcard ? "*." : "") + new URL("https://" + name).hostname);
		} catch {
			// Not a host name
		}
	}
	return domains;
}

/**
 * Accepts only absolute https URLs. If domains are specified, the host must match one of them.
 */
export function checkUrl(text: string | null | undefined, domains: string[] | null): UrlResult {
	const value = (text ?? "").trim();
	if (value === "") {
		return { error: "Empty" };
	}
	let url: URL;
	try {
		url = new URL(value);
	} catch {
		return { error: "Invalid" };
	}
	if (url.protocol !== "https:" || url.username !== "" || url.password !== "") {
		return { error: "Invalid" };
	}
	const host = url.hostname;
	const allowed = domains === null || domains.some((domain) => (domain.startsWith("*.") ? host.endsWith(domain.slice(1)) : host === domain));
	return allowed ? { url: url.href } : { error: "NotAllowed" };
}
