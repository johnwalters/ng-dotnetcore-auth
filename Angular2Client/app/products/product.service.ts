import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { IProduct } from './product.model';
import { UserProfile } from '../user/user.profile';
import { CommonService } from '../shared/common.service';
@Injectable()
export class ProductService {
    constructor(private http: HttpClient, private profile: UserProfile, private common: CommonService) {}
    getProducts() {
        const token = this.profile.getProfile().token;
        return this.http.get<IProduct[]>(this.common.getBaseUrl() + '/product', token ? {headers:{Authorization:'Bearer ' + token}} : {});
    }
}
