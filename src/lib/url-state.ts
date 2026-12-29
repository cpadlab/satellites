export function getUrlParam(name: string): string | null {
    return new URLSearchParams(window.location.search).get(name);
}

export function setUrlParams(params: Record<string, string | null>): void {
    const url = new URL(window.location.href);
    for (const [name, value] of Object.entries(params)) {
        if (value === null || value === "") url.searchParams.delete(name);
        else url.searchParams.set(name, value);
    }
    window.history.replaceState(null, "", url);
}
