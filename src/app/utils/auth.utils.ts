export function getCookie(name: string): boolean {
    let token =  document.cookie.includes(name + "=");
    return token;
}
