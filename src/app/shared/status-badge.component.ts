import { Component, computed, input } from '@angular/core';
import { OrderStatus } from '../core/models';
import { statusLabel, statusTone } from '../core/order-status';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-status-badge',
  imports: [IconComponent],
  template: `
    <span
      class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] ring-1 ring-inset"
      [class]="tone()"
    >
      <app-icon [name]="icon()" [size]="12" [strokeWidth]="2" />
      {{ label() }}
    </span>
  `,
})
export class StatusBadgeComponent {
  readonly status = input.required<OrderStatus>();
  readonly label = computed(() => statusLabel(this.status()));
  readonly tone = computed(() => statusTone(this.status()));
  readonly icon = computed(() => {
    switch (this.status()) {
      case 'PLACED':
        return 'clock';
      case 'CONFIRMED':
        return 'check-circle';
      case 'SHIPPED':
        return 'truck';
      case 'DELIVERED':
        return 'check';
      case 'CANCELLED':
        return 'x';
    }
  });
}
