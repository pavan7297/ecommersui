import { Routes } from '@angular/router';
import { adminGuard, authGuard } from './core/guards';

export const routes: Routes = [
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () =>
      import('./pages/admin/admin-layout.component').then((m) => m.AdminLayoutComponent),
    children: [
      {
        path: '',
        title: 'Admin overview · Vibhava Foods',
        loadComponent: () =>
          import('./pages/admin/admin-dashboard.component').then((m) => m.AdminDashboardComponent),
      },
      {
        path: 'orders',
        title: 'Orders · Vibhava Foods admin',
        loadComponent: () =>
          import('./pages/admin/admin-orders.component').then((m) => m.AdminOrdersComponent),
      },
      {
        path: 'products',
        title: 'Products · Vibhava Foods admin',
        loadComponent: () =>
          import('./pages/admin/admin-products.component').then((m) => m.AdminProductsComponent),
      },
      {
        path: 'categories',
        title: 'Categories · Vibhava Foods admin',
        loadComponent: () =>
          import('./pages/admin/admin-categories.component').then((m) => m.AdminCategoriesComponent),
      },
      {
        path: 'banners',
        title: 'Banners · Vibhava Foods admin',
        loadComponent: () =>
          import('./pages/admin/admin-banners.component').then((m) => m.AdminBannersComponent),
      },
      {
        path: 'team',
        title: 'Kitchen team · Vibhava Foods admin',
        loadComponent: () =>
          import('./pages/admin/admin-team.component').then((m) => m.AdminTeamComponent),
      },
      { path: '**', redirectTo: '' },
    ],
  },
  {
    path: '',
    loadComponent: () =>
      import('./shared/storefront-layout.component').then((m) => m.StorefrontLayoutComponent),
    children: [
      {
        path: '',
        title: 'Vibhava Foods · The taste of home',
        loadComponent: () => import('./pages/home/home.component').then((m) => m.HomeComponent),
      },
      {
        path: 'shop',
        title: 'Shop the pantry · Vibhava Foods',
        loadComponent: () => import('./pages/shop/shop.component').then((m) => m.ShopComponent),
      },
      {
        path: 'product/:id',
        title: 'Product · Vibhava Foods',
        loadComponent: () =>
          import('./pages/product/product-detail.component').then((m) => m.ProductDetailComponent),
      },
      {
        path: 'cart',
        title: 'Your basket · Vibhava Foods',
        loadComponent: () => import('./pages/cart/cart.component').then((m) => m.CartComponent),
      },
      {
        path: 'checkout',
        title: 'Checkout · Vibhava Foods',
        loadComponent: () =>
          import('./pages/checkout/checkout.component').then((m) => m.CheckoutComponent),
      },
      {
        path: 'auth',
        title: 'Sign in · Vibhava Foods',
        loadComponent: () => import('./pages/auth/auth.component').then((m) => m.AuthComponent),
      },
      {
        path: 'account',
        title: 'My account · Vibhava Foods',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./pages/account/account.component').then((m) => m.AccountComponent),
      },
      {
        path: '**',
        title: 'Page not found · Vibhava Foods',
        loadComponent: () =>
          import('./pages/not-found/not-found.component').then((m) => m.NotFoundComponent),
      },
    ],
  },
];
