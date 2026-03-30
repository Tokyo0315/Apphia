import { CanActivateChildFn } from '@angular/router';
import { Router } from '@angular/router';
import { inject } from '@angular/core';
import { getCookie } from '../utils/auth.utils';

export const Authentication: CanActivateChildFn = (route, state) => {
    const router = inject(Router);
    const token = getCookie('AccessToken');
    if (token) {
        return true;
    } else {
        return router.parseUrl('/login');
    }
};
