import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { throwError, tap } from 'rxjs';
import { CommonService } from '../shared/common.service';
import { UserProfile } from './user.profile';
import { IProfile } from './user.model';

@Injectable()
export class UserService {
    redirectUrl: string;
    constructor(private http: HttpClient, private authProfile: UserProfile, private common: CommonService) {}
    isAuthenticated() {
        const profile = this.authProfile.getProfile();
        return Boolean(profile.token && Date.parse(profile.expiration) > Date.now());
    }
    isAuthorized() { return this.isAuthenticated(); }
    login(email: string, password: string) {
        if (!email || !password) return throwError(() => new Error('Email and password required.'));
        return this.http.post<IProfile>(this.common.getBaseUrl() + '/auth/token', {grant_type:'password', email, password})
          .pipe(tap(profile => this.authProfile.setProfile(profile)));
    }
    register(email: string, password: string, confirmPassword: string) {
        if (!email || !password) return throwError(() => new Error('Email and password required.'));
        return this.http.post(this.common.getBaseUrl() + '/auth/register', {email,password,confirmPassword});
    }
    logout() { this.authProfile.resetProfile(); }
}
