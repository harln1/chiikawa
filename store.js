// 정적 페이지용 저장소 (원본은 Spring JPA + MySQL)
// 방문자: data.js 의 상품을 보기만 함
// 편집 모드(?edit): 브라우저에 임시 저장 → data.js 내려받기 → GitHub에 올리면 모두에게 반영
const DRAFT = "chiikawa-draft";
const MODE = "chiikawa-editmode";
const FLASH = "chiikawa-flash";

function isEditMode() {
    try {
        if (new URLSearchParams(location.search).has("edit")) sessionStorage.setItem(MODE, "1");
        return sessionStorage.getItem(MODE) === "1";
    } catch (e) { return false; }
}
function endEditMode() {
    try { sessionStorage.removeItem(MODE); } catch (e) {}
}
function loadProducts() {
    if (isEditMode()) {
        try {
            const saved = localStorage.getItem(DRAFT);
            if (saved) return JSON.parse(saved);
        } catch (e) {}
    }
    return INITIAL_PRODUCTS.map(p => ({ ...p }));
}
function saveProducts(list) {
    try {
        localStorage.setItem(DRAFT, JSON.stringify(list));
        return true;
    } catch (e) {
        alert("브라우저 저장 공간이 가득 찼어요. 사진을 줄이거나 몇 개 빼주세요.");
        return false;
    }
}
function discardDraft() {
    try { localStorage.removeItem(DRAFT); } catch (e) {}
}
function hasDraft() {
    try { return !!localStorage.getItem(DRAFT); } catch (e) { return false; }
}
// 지금 목록을 data.js 파일로 내려받기
function exportDataJs(list) {
    const text = "// 처음에 보여줄 상품 (편집 모드에서 내려받은 파일)\n"
        + "const INITIAL_PRODUCTS = " + JSON.stringify(list, null, 4) + ";\n";
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "text/javascript" }));
    a.download = "data.js";
    a.click();
    URL.revokeObjectURL(a.href);
}
// 사진을 작게 줄여서 글자(data URL)로 바꾸기
function resizeImage(file, max = 400) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
            const scale = Math.min(1, max / Math.max(img.width, img.height));
            const c = document.createElement("canvas");
            c.width = Math.round(img.width * scale);
            c.height = Math.round(img.height * scale);
            const ctx = c.getContext("2d");
            ctx.fillStyle = "#fff";
            ctx.fillRect(0, 0, c.width, c.height);
            ctx.drawImage(img, 0, 0, c.width, c.height);
            URL.revokeObjectURL(img.src);
            resolve(c.toDataURL("image/jpeg", 0.8));
        };
        img.onerror = reject;
        img.src = URL.createObjectURL(file);
    });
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
function validate(name, priceRaw, qtyRaw) {
    const price = Number(priceRaw), quantity = Number(qtyRaw);
    if (!name || name.length > 50 || priceRaw === "" || qtyRaw === "" || price < 0 || quantity < 0) return null;
    return { price, quantity };
}
