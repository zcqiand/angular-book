import { Component } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';

@Component({
  selector: 'app-nav-bar',
  imports: [MatToolbarModule],
  templateUrl: './nav-bar.html',
})
export class NavBar {
  readonly title = '实验室仪器预约';
}
