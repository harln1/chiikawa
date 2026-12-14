// 정적 페이지용 저장소 (원본은 Spring JPA + MySQL)
// 보는 사람 브라우저(localStorage)에 저장됨
const KEY = "chiikawa-products";
const FLASH = "chiikawa-flash";

function loadProducts() {
    try {
        const saved = localStorage.getItem(KEY);
        if (saved) return JSON.parse(saved);
    } catch (e) {}
    return INITIAL_PRODUCTS.map(p => ({ ...p }));
}
function saveProducts(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {}
}
function resetProducts() {
    try { localStorage.removeItem(KEY); } catch (e) {}
}
// 리다이렉트 후 한 번만 보여주는 메시지 (addFlashAttribute 흉내)
function setFlash(type, text) {
    try { sessionStorage.setItem(FLASH, JSON.stringify({ type, text })); } catch (e) {}
}
function takeFlash() {
    try {
        const f = sessionStorage.getItem(FLASH);
        sessionStorage.removeItem(FLASH);
        return f ? JSON.parse(f) : null;
    } catch (e) { return null; }
}
function isSoldout(p) { return p.quantity === 0 ? 1 : 0; }
function nextId(list) { return list.reduce((m, p) => Math.max(m, p.id), 0) + 1; }
