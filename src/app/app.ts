import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ServerStatusService } from './core/server-status.service';
import { ThemeService } from './core/theme.service';
import { IconComponent } from './shared/icon.component';
import { ThemeSwitcherComponent } from './shared/theme-switcher.component';

@Component({
  host: {
    '[class.server-offline]': 'serverStatus.offline()',
  },
  imports: [RouterOutlet, IconComponent, ThemeSwitcherComponent],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  /** Instantiate at the root so the saved template is applied on boot. */
  private readonly theme = inject(ThemeService);

  /** Instantiate at the root so the health probe runs for the whole session. */
  readonly serverStatus = inject(ServerStatusService);
}
