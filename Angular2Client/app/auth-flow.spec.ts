import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import { CommonService } from './shared/common.service';
import { UserService } from './user/user.service';
import { UserProfile } from './user/user.profile';
import { ProductService } from './products/product.service';

describe('token authentication client', () => {
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({providers:[provideRouter([]), provideHttpClient(),
      provideHttpClientTesting(), CommonService, UserService, UserProfile, ProductService]});
  });
  it('registers, signs in, uses the token for products, and clears it on logout', () => {
    const user = TestBed.inject(UserService);
    const products = TestBed.inject(ProductService);
    const http = TestBed.inject(HttpTestingController);
    const base = 'http://localhost:58834/api';
    expect(user.isAuthenticated()).toBe(false);
    user.register('example@example.test','test','test').subscribe();
    const signup = http.expectOne(base + '/auth/register');
    expect(signup.request.body).toEqual({email:'example@example.test',password:'test',confirmPassword:'test'});
    signup.flush({});
    user.login('example@example.test','test').subscribe();
    http.expectOne(base + '/auth/token').flush({token:'mock-token',expiration:new Date(Date.now()+60000).toISOString(),claims:[
      {type:'nameid',value:'1'},{type:'sub',value:'example@example.test'},{type:'email',value:'example@example.test'}]});
    expect(user.isAuthenticated()).toBe(true);
    products.getProducts().subscribe();
    const call = http.expectOne(base + '/product');
    expect(call.request.headers.get('Authorization')).toBe('Bearer mock-token');
    call.flush([]);
    user.logout();
    expect(user.isAuthenticated()).toBe(false);
    expect(sessionStorage.getItem('access_token')).toBe(null);
    http.verify();
  });
  it('rejects an expired local session', () => {
    sessionStorage.setItem('access_token','mock-token');
    sessionStorage.setItem('expires_in',new Date(0).toISOString());
    expect(TestBed.inject(UserService).isAuthenticated()).toBe(false);
  });
});
