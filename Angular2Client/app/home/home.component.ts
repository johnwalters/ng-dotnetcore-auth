import { Component } from '@angular/core';

@Component({
    standalone: false,
    templateUrl: './home.component.html'
})
export class HomeComponent {
    public pageTitle: string = 'Welcome to AngularJS 2 Token based Authentication using Asp.net Core Web API and JSON Web Token';
}