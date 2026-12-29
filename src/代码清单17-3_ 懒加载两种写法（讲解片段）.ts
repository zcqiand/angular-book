// 写法一：懒加载单个组件，地址命中时 import() 取回组件文件
{ path: 'admin', loadComponent: () => import('./admin/admin-page').then((m) => m.AdminPage) },
// 写法二：懒加载一组子路由，地址命中时取回子路由表再继续匹配
{ path: 'admin', loadChildren: () => import('./admin/admin.routes').then((m) => m.ADMIN_ROUTES) },