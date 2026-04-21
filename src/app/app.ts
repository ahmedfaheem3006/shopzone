import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Navbar } from './components/navbar/navbar';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, Navbar],
  template: `
    <div class="bg-pattern"></div>
    <app-navbar />
    <main>
      <router-outlet />
    </main>
  `,
  styles: [
    `
      main {
        padding-top: 80px;
        min-height: 100vh;
      }
    `,
  ],
})
export class AppComponent {}
