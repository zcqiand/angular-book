import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Clock } from './clock';
import { Greeting } from './greeting';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Clock, Greeting],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  readonly sampleCount = signal(128);
}
