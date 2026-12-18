import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { initials } from '../../core/visuals';
import { IconComponent } from '../../shared/icon.component';

interface TeamMember {
  name: string;
  role: string;
  focus: string;
  initials: string;
  tone: string;
  email: string;
}

@Component({
  selector: 'app-admin-team',
  imports: [RouterLink, IconComponent],
  templateUrl: './admin-team.component.html',
})
export class AdminTeamComponent {
  readonly auth = inject(AuthService);
  readonly initials = initials;

  readonly team: TeamMember[] = [
    {
      name: 'Lakshmi Iyer',
      role: 'Kitchen lead',
      focus: 'Recipes, batch planning and quality checks.',
      initials: 'LI',
      tone: 'bg-brand-900 text-cream-50',
      email: 'lakshmi@vibhavafoods.com',
    },
    {
      name: 'Arjun Hegde',
      role: 'Packing & dispatch',
      focus: 'Sealing, labelling and courier handover.',
      initials: 'AH',
      tone: 'bg-saffron-500 text-white',
      email: 'arjun@vibhavafoods.com',
    },
    {
      name: 'Nandini Rao',
      role: 'Customer care',
      focus: 'Order updates, returns and special requests.',
      initials: 'NR',
      tone: 'bg-emerald-700 text-white',
      email: 'care@vibhavafoods.com',
    },
    {
      name: 'Vikram Shetty',
      role: 'Sourcing',
      focus: 'Seasonal produce, spices and packaging partners.',
      initials: 'VS',
      tone: 'bg-violet-700 text-white',
      email: 'vikram@vibhavafoods.com',
    },
  ];

  readonly responsibilities = [
    { icon: 'chef', title: 'Batch quality', copy: 'Every batch is tasted and signed off before it is sealed.' },
    { icon: 'box', title: 'Packing standards', copy: 'Jars are wrapped, cushioned and checked against each order.' },
    { icon: 'truck', title: 'Dispatch window', copy: 'Courier pickups happen every Tuesday and Friday afternoon.' },
    { icon: 'phone', title: 'Customer response', copy: 'Care queries are answered within one working day.' },
  ];
}
