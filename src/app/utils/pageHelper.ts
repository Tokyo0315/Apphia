import { inject, Injectable, model } from "@angular/core";
import * as CryptoJS from "crypto-js";

@Injectable({ providedIn: "root" })
export class PageService {
    private _page: any;

    setPage(page: any) {
        this._page = page;
    }

    getPage(): any {
        return this._page;
    }
}

@Injectable({ providedIn: "root" })
export class PageLoadCount {
    private _count: any;

    setCount(count: any) {
        this._count = count;
    }

    getCount(): any {
        return this._count;
    }
}

@Injectable({ providedIn: "root" })
export class Extract {
    private _user: any;
    private _userId: any;
    private _roles: any;

    private sharedKey = CryptoJS.enc.Utf8.parse("apphiawebsiteapiadminside@2026th");
    private sharedIv = CryptoJS.enc.Utf8.parse("sharedkeyvectors");

    setUser(user: any) {
        this._user = user;
    }

    getUser(): any {
        return this._user;
    }

    setUserId(userId: any) {
        this._userId = userId;
    }

    getUserId(): any {
        return this._userId;
    }

    setRoles(roles: any) {
        this._roles = roles;
    }

    getRoles(): any {
        return this._roles;
    }

    getShared(user: any) {
        const byte = CryptoJS.AES.decrypt(user, this.sharedKey, {
            iv: this.sharedIv,
            mode: CryptoJS.mode.CBC,
            padding: CryptoJS.pad.Pkcs7,
        });

        const decrypted = byte.toString(CryptoJS.enc.Utf8);

        const [userId, policyControls] = decrypted.split("|");

        return [userId, policyControls];
    }
}
