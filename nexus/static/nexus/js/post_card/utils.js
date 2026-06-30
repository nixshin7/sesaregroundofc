export let activePostId = null;
export let currentMediaType = 'image';

export function setActivePostId(val) {
    activePostId = val;
}

export function setCurrentMediaType(val) {
    currentMediaType = val;
}

export function getCookie(name) {
    const cookies = document.cookie.split(';');
    for (let cookie of cookies) {
        cookie = cookie.trim();
        if (cookie.startsWith(name + '=')) {
            return decodeURIComponent(cookie.split('=')[1]);
        }
    }
    return null;
}

export function getCSRFToken() {
    return getCookie('csrftoken');
}