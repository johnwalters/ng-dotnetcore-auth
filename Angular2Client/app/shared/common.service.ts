import { Injectable } from '@angular/core';
@Injectable()
export class CommonService {
    getBaseUrl() { return 'http://localhost:58834/api'; }
}
