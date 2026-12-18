import { DatePipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { apiMessage } from '../../core/api-error';
import { BannerService } from '../../core/banner.service';
import { Banner } from '../../core/models';
import { ToastService } from '../../core/toast.service';
import { HERO_IMAGE } from '../../core/visuals';
import { EmptyStateComponent } from '../../shared/empty-state.component';
import { IconComponent } from '../../shared/icon.component';

@Component({
  selector: 'app-admin-banners',
  imports: [ReactiveFormsModule, DatePipe, IconComponent, EmptyStateComponent],
  templateUrl: './admin-banners.component.html',
})
export class AdminBannersComponent implements OnInit {
  readonly banners = inject(BannerService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  readonly formOpen = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly saving = signal(false);
  readonly deletingId = signal<number | null>(null);
  readonly error = signal<string | null>(null);
  readonly failedImages = signal<number[]>([]);
  readonly fallbackImage = HERO_IMAGE;

  readonly form = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(120)]],
    subtitle: [''],
    imageUrl: ['', [Validators.required, Validators.pattern(/^https?:\/\/.+/)]],
    linkUrl: [''],
    active: [true],
    sortOrder: [0],
  });

  ngOnInit(): void {
    this.banners.loadAll();
  }

  get field() {
    return this.form.controls;
  }

  image(banner: Banner): string {
    if (this.failedImages().includes(banner.id) || !banner.imageUrl) return this.fallbackImage;
    return banner.imageUrl;
  }

  markFailed(id: number): void {
    this.failedImages.update((ids) => (ids.includes(id) ? ids : [...ids, id]));
  }

  openCreate(): void {
    this.editingId.set(null);
    this.formOpen.set(true);
    this.error.set(null);
    this.form.reset({
      title: '',
      subtitle: '',
      imageUrl: '',
      linkUrl: '/shop',
      active: true,
      sortOrder: this.banners.banners().length,
    });
  }

  openEdit(banner: Banner): void {
    this.editingId.set(banner.id);
    this.formOpen.set(true);
    this.error.set(null);
    this.form.reset({
      title: banner.title,
      subtitle: banner.subtitle ?? '',
      imageUrl: banner.imageUrl,
      linkUrl: banner.linkUrl ?? '',
      active: banner.active,
      sortOrder: banner.sortOrder,
    });
  }

  closeForm(): void {
    this.formOpen.set(false);
    this.error.set(null);
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.error.set('Please check the highlighted fields.');
      return;
    }
    const value = this.form.getRawValue();
    const request = {
      title: value.title.trim(),
      subtitle: value.subtitle.trim() || null,
      imageUrl: value.imageUrl.trim(),
      linkUrl: value.linkUrl.trim() || null,
      active: value.active,
      sortOrder: Number(value.sortOrder),
    };

    this.saving.set(true);
    this.error.set(null);
    const id = this.editingId();
    const action = id
      ? this.banners.update(id, request)
      : this.banners.create(request);

    action.subscribe({
      next: () => {
        this.saving.set(false);
        this.formOpen.set(false);
        this.toast.success(id ? 'Banner updated.' : 'Banner published.');
      },
      error: (err) => {
        this.saving.set(false);
        this.error.set(apiMessage(err, 'We could not save this banner.'));
      },
    });
  }

  toggleActive(banner: Banner): void {
    this.banners
      .update(banner.id, {
        title: banner.title,
        subtitle: banner.subtitle,
        imageUrl: banner.imageUrl,
        linkUrl: banner.linkUrl,
        active: !banner.active,
        sortOrder: banner.sortOrder,
      })
      .subscribe({
        next: () => this.toast.success(banner.active ? 'Banner hidden from the storefront.' : 'Banner is now live.'),
        error: (err) => this.toast.error(apiMessage(err, 'We could not update this banner.')),
      });
  }

  remove(banner: Banner): void {
    if (!confirm(`Delete the banner “${banner.title}”?`)) return;
    this.deletingId.set(banner.id);
    this.banners.remove(banner.id).subscribe({
      next: () => {
        this.deletingId.set(null);
        this.toast.success('Banner deleted.');
      },
      error: (err) => {
        this.deletingId.set(null);
        this.toast.error(apiMessage(err, 'We could not delete this banner.'));
      },
    });
  }
}
