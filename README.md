# Milestone 1 - Nimonspedia

<h3 align="center">Group 18</h3>
<p align="center">
    <br />
    <img width="50%" height="50%" alt="image" src="https://github.com/user-attachments/assets/48f60c99-7a3a-4aa2-927a-f9e64ab9f912" />
    <br />
    <a href="https://github.com/Labpro-22/milestone-1-tugas-besar-if-3110-web-based-development-k02-18">Releases</a>
</p>


## Table of Contents <a name="table-of-contents"></a>

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Requirement](#requirement)
- [How to install](#how-to-install)
- [How to Run](#how-to-run)
- [Screenshots](#screenshots)
- [Struktur Repository](#struktur-repository)
- [Pembagian Tugas](#anggota-kelompok-dan-pembagian-tugas)


## Overview
-----------------
Nimonspedia adalah platform e-commerce berbasis web yang memungkinkan pengguna untuk berperan sebagai buyer (pembeli) atau seller (penjual). Platform ini dibangun menggunakan PHP dengan arsitektur MVC (Model-View-Controller) dan menggunakan MySQL sebagai database.

Nimonspedia v2.1 adalah evolusi dari platform e-commerce sebelumnya. Pada Milestone 2 ini, kami melakukan migrasi arsitektur dari Monolith PHP menjadi Hybrid Architecture.

Aplikasi ini sekarang menggabungkan:
1.  **Legacy PHP (Monolith)**: Menangani fitur inti (Home, Product, Cart, Profile) secara server-side rendering.
2.  **React (SPA)**: Menangani fitur interaktif tinggi (Admin Dashboard, Real-time Chat, Live Auction).
3.  **Node.js (Express & Socket.io)**: Backend service untuk API Admin, Feature Flags, dan WebSocket.
4.  **Nginx**: Reverse Proxy yang mengatur routing traffic antara PHP, React, dan Node.js.

### Alur Routing (Nginx)
- `/` -> PHP Container (Legacy Pages)
- `/admin`, `/chat`, `/auctions` -> React Container (Single Page Application)
- `/api/` -> Node.js Container (REST API)
- `/socket.io/` -> Node.js Container (WebSocket)

### Fitur Utama
- **Autentikasi**: Login dan registrasi untuk buyer dan seller
- **Manajemen Produk**: Seller dapat menambah, mengedit, dan menghapus produk
- **Keranjang Belanja**: Buyer dapat menambahkan produk ke keranjang
- **Checkout**: Proses pembelian produk dengan sistem pembayaran
- **Manajemen Toko**: Seller dapat mengelola toko dan produk mereka
- **Riwayat Pesanan**: Tracking pesanan untuk buyer dan seller
- **Manajemen Saldo**: Sistem balance untuk transaksi
-----------------
Selain fitur dasar e-commerce (M1), Milestone 2 menambahkan:
- **Admin Dashboard (SPA)**: 
  - Manajemen User dengan *Debounce Search*.
  - **Feature Flag Management**: Admin dapat mematikan/menyalakan fitur (Global atau Per-User) tanpa restart server.
- **Real-time Chat**: Komunikasi langsung antara Buyer dan Seller menggunakan WebSocket.
- **Live Auction**: Sistem lelang real-time dengan timer dan bidding otomatis via WebSocket.
- **Responsive UI**: Implementasi Tailwind CSS pada bagian React.
- **Improved Security**: Implementasi JWT dan proteksi route pada Admin Panel.

## Tech Stack
----------
- **Frontend**: PHP (Native), React + Vite + Tailwind CSS
- **Backend**: PHP 8.3, Node.js (Express + TypeScript)
- **Database**: MySQL 8.0
- **Infrastructure**: Docker, Docker Compose, Nginx

## Requirement
----------
- Docker Desktop (Windows)
- Docker Compose 

## How to install 
-----------------
1. Clone repository ini
   ```bash
   git clone https://github.com/Labpro-22/milestone-1-tugas-besar-if-3110-web-based-development-k02-18.git
   cd milestone-1-tugas-besar-if-3110-web-based-development-k02-18
   ```

2. Pastikan Docker Desktop sudah berjalan

3. Build dan jalankan container menggunakan Docker Compose
   ```bash
   docker-compose up -d --build
   ```

4. Tunggu hingga semua container selesai dijalankan. Database akan otomatis diinisialisasi dengan schema yang sudah disiapkan.

## How to Run
---------------
> [!IMPORTANT]
> Pastikan Docker sudah berjalan dan port 8000 serta 3307 tidak digunakan aplikasi lain

1. Jalankan aplikasi (jika belum berjalan)
   ```bash
   docker-compose up -d
   ```

2. Akses aplikasi melalui browser
   ```
   http://localhost:8000
   ```

3. Untuk menghentikan aplikasi
   ```bash
   docker-compose down
   ```

4. Untuk menghentikan aplikasi dan menghapus volume database (reset data)
   ```bash
   docker-compose down -v
   ```

### Informasi Database
- **Host**: localhost
- **Port**: 3307
- **Database**: wbd
- **Username**: root
- **Password**: secret

### Informasi Cara Akses
- Main App (PHP): http://localhost
- Admin Panel (React): http://localhost/admin/
- Lelang/Auction (React): http://localhost/auctions/
- Chat (React): http://localhost/chat/

### Troubleshooting
- Jika port 8000 sudah digunakan, ubah port di `docker-compose.yml` pada bagian `ports: - "8000:80"`
- Jika terjadi error pada database, coba restart container: `docker-compose restart db`
- Untuk melihat log: `docker-compose logs -f`
- Error ECONNREFUSED pada Node.js: Tunggu beberapa saat. Container Node.js dirancang untuk menunggu Database MySQL siap (Healthy) sebelum berjalan.
- Pastikan proses build di Docker sukses. Coba jalankan docker-compose build --no-cache nginx untuk memastikan semuanya dibuild ulang.

## Screenshots
-----------------------------

<div align="center">
  <table>
    <tr>
      <td align="center">
        <h3><b>Login</b></h3>
        <img src="https://github.com/user-attachments/assets/f66f844f-19d5-41f6-afe9-433a222f5f10" width="100%" />
      </td>
      <td align="center">
        <h3><b>Register</b></h3>
        <img src="https://github.com/user-attachments/assets/8e0be991-22d1-4e67-9ec6-b8786dc9b147" width="100%" />
      </td>
    </tr>
    <tr>
      <td align="center">
        <h3><b>Home</b></h3>
        <img src="https://github.com/user-attachments/assets/04832e6f-26f8-4e0e-a20e-dce1ad69d33d" width="100%" />
      </td>
      <td align="center">
        <h3><b>Detail Produk</b></h3>
        <img src="https://github.com/user-attachments/assets/9f41fcf2-8a5e-45c5-b378-1299c8b5dbe9" width="100%" />
      </td>
    </tr>
    <tr>
      <td align="center">
        <h3><b>Detail Store</b></h3>
        <img src="https://github.com/user-attachments/assets/c2c2d398-0812-4acd-b7fa-a439052c5d88" width="100%" />
      </td>
      <td align="center">
        <h3><b>Shopping Cart</b></h3>
        <img src="https://github.com/user-attachments/assets/6d0356e9-464d-4297-909c-62eb08d940d0" width="100%" />
      </td>
    </tr>
    <tr>
      <td align="center">
        <h3><b>Checkout</b></h3>
        <img src="https://github.com/user-attachments/assets/9967f8ac-6161-4df4-9c37-b7f0e60492d1" width="100%" />
      </td>
      <td align="center">
        <h3><b>Order History</b></h3>
        <img src="https://github.com/user-attachments/assets/213a4a24-a7b6-4acb-b563-e0f41785281e" width="100%" />
      </td>
    </tr>
    <tr>
      <td align="center">
        <h3><b>Profile</b></h3>
        <img src="https://github.com/user-attachments/assets/65d1f874-2380-4a1f-a11d-fc9f9e74762f" width="100%" />
      </td>
      <td align="center">
        <h3><b>Dashboard</b></h3>
        <img src="https://github.com/user-attachments/assets/12771a3b-a092-4d20-a5a1-2d6f63547925" width="100%" />
      </td>
    </tr>
    <tr>
      <td align="center">
        <h3><b>Product Management</b></h3>
        <img src="https://github.com/user-attachments/assets/9bea21e1-79f3-4d66-a5de-4d3d66185847" width="100%" />
      </td>
      <td align="center">
        <h3><b>Add Product</b></h3>
        <img src="https://github.com/user-attachments/assets/15bd284f-2ab6-4758-90a3-8abb31499cfb" width="100%" />
      </td>
    </tr>
    <tr>
      <td align="center">
        <h3><b>Edit Product</b></h3>
        <img src="https://github.com/user-attachments/assets/634e4f2c-7b44-4ae0-8422-59794ae58519" width="100%" />
      </td>
      <td align="center">
        <h3><b>Order Management</b></h3>
        <img src="https://github.com/user-attachments/assets/4c81da87-9cfd-4def-8e92-48d05de82584" width="100%" />
      </td>
    </tr>
        <tr>
      <td align="center">
        <h3><b>Feature Flag Global</b></h3>
        <img src="https://github.com/user-attachments/assets/d05bce7f-8c20-4ee5-97f1-37d565e69c0d" width="100%" />
      </td>
      <td align="center">
        <h3><b>Feature Flag User</b></h3>
        <img src="https://github.com/user-attachments/assets/f6f2ea24-457b-4f38-9fc0-708c8b780140" width="100%" />
      </td>
    </tr>
    <tr>
      <td align="center">
        <h3><b>Chatroom</b></h3>
        <img src="https://github.com/user-attachments/assets/a9bee9d8-76b4-487e-be7c-b9c26a99e96d"width="100%" />
      </td>
      <td align="center">
        <h3><b>Notification</b></h3>
        <img src="https://github.com/user-attachments/assets/55c00af0-42b6-4f38-915f-a758c306765e" width="100%" />
      </td>
    </tr>
  </table>
</div>

<br>

## Struktur repository
--------------------------
```
.
├── Dockerfile.nginx
├── README.md
├── database
│   └── schema.sql
├── debug.log
├── docker-compose.yml
├── nginx
│   └── nginx.conf
├── node
│   ├── Dockerfile
│   ├── package-lock.json
│   ├── package.json
│   ├── src
│   │   ├── app.ts
│   │   ├── confg
│   │   │   ├── db.ts
│   │   │   └── env.ts
│   │   ├── middleware
│   │   │   ├── adminJwt.ts
│   │   │   ├── auctionFeature.ts
│   │   │   ├── httpSessionAuth.ts
│   │   │   ├── rateLimiter.ts
│   │   │   ├── userAuth.ts
│   │   │   └── wsSessionAuth.ts
│   │   ├── routes
│   │   │   ├── admin.routes.ts
│   │   │   ├── auction.routes.ts
│   │   │   ├── chat.routes.ts
│   │   │   ├── flags.routes.ts
│   │   │   └── push.routes.ts
│   │   ├── server.ts
│   │   ├── services
│   │   │   ├── AdminServices.ts
│   │   │   ├── AuctionService.ts
│   │   │   ├── ChatService.ts
│   │   │   ├── FeatureFlagService.ts
│   │   │   └── PushService.ts
│   │   ├── socket
│   │   │   ├── auction.socket.ts
│   │   │   ├── chat.socket.ts
│   │   │   └── index.ts
│   │   └── utils
│   │       ├── jwt.ts
│   │       ├── pagination.ts
│   │       └── time.ts
│   └── tsconfig.json
├── php
│   ├── Dockerfile
│   ├── php.ini
│   └── src
│       ├── config
│       │   └── db.php
│       ├── controllers
│       │   ├── AuthController.php
│       │   ├── BalanceController.php
│       │   ├── BuyerOrderController.php
│       │   ├── CartController.php
│       │   ├── CheckoutController.php
│       │   ├── DashboardController.php
│       │   ├── OrderController.php
│       │   ├── ProductController.php
│       │   ├── ProfileController.php
│       │   └── StoreController.php
│       ├── index.php
│       ├── lib
│       │   └── htmlpurifier-4.15.0
│       ├── models
│       │   ├── CartItem.php
│       │   ├── CategoryModel.php
│       │   ├── Order.php
│       │   ├── Product.php
│       │   ├── Store.php
│       │   └── User.php
│       ├── public
│       │   ├── css
│       │   ├── js
│       │   └── uploads
│       └── views
│           ├── auth
│           ├── buyer
│           ├── cart
│           ├── checkout
│           ├── home.php
│           ├── landing
│           ├── layouts
│           ├── product
│           ├── profile
│           ├── seller
│           └── store_detail
└── react
    ├── index.html
    ├── package-lock.json
    ├── package.json
    ├── postcss.config.js
    ├── src
    │   ├── App.tsx
    │   ├── assets
    │   ├── components
    │   │   ├── admin
    │   │   ├── auction
    │   │   ├── chat
    │   │   ├── common
    │   │   └── layout
    │   ├── context
    │   │   ├── AdminAuthControl.tsx
    │   │   ├── AuthContext.tsx
    │   │   ├── ToastControl.tsx
    │   │   └── WebSocketContext.tsx
    │   ├── hooks
    │   │   ├── useAdminAuth.ts
    │   │   ├── useAuth.ts
    │   │   ├── useDebounce.ts
    │   │   └── useWebSocket.ts
    │   ├── index.css
    │   ├── main.tsx
    │   ├── pages
    │   │   ├── FeatureDisabledPage.tsx
    │   │   ├── admin
    │   │   ├── auctions
    │   │   └── chat
    │   ├── router
    │   │   └── index.tsx
    │   ├── service-worker.ts
    │   └── services
    │       ├── nodeApi.ts
    │       ├── phpApi.ts
    │       ├── pushClient.ts
    │       └── websocketClient.ts
    ├── tailwind.config.js
    ├── tsconfig.json
    └── vite.config.ts                

```

## Anggota Kelompok dan Pembagian Tugas
-----------------------------
 <div align="center" id="contributor">
   <strong>
     <h3>Group 18</h3>
     <table align="center">
       <tr align="center">
         <td>NIM</td>
         <td>Name</td>
         <td>Pembagian Tugas</td>
         <td>GitHub</td>
       </tr>
       <tr align="center">
         <td>13523022</td>
         <td>Kenneth Ricardo Chandra</td>
         <td align="left">
           <b>Server Side</b><br>
           &nbsp;&nbsp;- Checkout flow & order processing<br>
           &nbsp;&nbsp;- Seller dashboard & management logic<br>
           &nbsp;&nbsp;- Product category & pagination handling<br>
          <b>Feature: Real-time Chat</b><br>
            &nbsp;&nbsp;- Implementasi WebSocket untuk Chat Buyer-Seller<br>
            &nbsp;&nbsp;- React Frontend untuk Halaman Chat<br>
            &nbsp;&nbsp;- Node.js Backend logic untuk Chat Service<br>
            &nbsp;&nbsp;- Integrasi Feature Flag pada Chat
           <br>
           <b>Client Side</b><br>
           &nbsp;&nbsp;- Checkout Page<br>
           &nbsp;&nbsp;- Order History Page<br>
           &nbsp;&nbsp;- Dashboard Page<br>
           &nbsp;&nbsp;- Product Management Page<br>
           &nbsp;&nbsp;- Add Product Page<br>
           &nbsp;&nbsp;- Edit Product Page<br>
           &nbsp;&nbsp;- Order Management Page<br>
           &nbsp;&nbsp;- Store Detail Page
         </td>
         <td align="center">
           <div style="margin-right: 20px;">
           <a href="https://github.com/KennethRicardoC" ><img src="https://avatars.githubusercontent.com/u/166089884?v=4" width="48px;" alt=""/> 
             <br/> <sub><b> @KennethRicardoC </b></sub></a><br/>
           </div>
         </td>
       </tr>
       <tr align="center">
         <td>13523028</td>
         <td>Muhammad Aditya Rahmadeni</td>
         <td align="left">
           <b>Server Side</b><br>
           &nbsp;&nbsp;- Authentication flow & session/CSRF handling<br>
           &nbsp;&nbsp;- Profile management & validation<br>
           &nbsp;&nbsp;- Database schema setup & seed data<br>
           <b>Feature: Live Auction (Lelang)</b><br>
            &nbsp;&nbsp;- Implementasi WebSocket untuk Real-time Bidding<br>
            &nbsp;&nbsp;- React Frontend untuk Halaman Lelang<br>
            &nbsp;&nbsp;- Node.js Backend logic untuk Auction Timer & Logic<br>
            &nbsp;&nbsp;- Integrasi Feature Flag pada Auction
           <br>
           <b>Client Side</b><br>
           &nbsp;&nbsp;- Login Page<br>
           &nbsp;&nbsp;- Register Page<br>
           &nbsp;&nbsp;- Profile Page
         </td>
         <td align="center">
           <div style="margin-right: 20px;">
           <a href="https://github.com/Kurondt" ><img src="https://avatars.githubusercontent.com/u/68522463?v=4" width="48px;" alt=""/> 
             <br/> <sub><b> @Kurondt </b></sub></a><br/>
           </div>
         </td>
       </tr>
       <tr align="center">
         <td>13523110</td>
         <td>Andrew Isra Saputra DB</td>
         <td align="left">
           <b>Server Side</b><br>
           &nbsp;&nbsp;- Landing & product browsing logic<br>
           &nbsp;&nbsp;- Shopping cart operations<br>
           &nbsp;&nbsp;- User balance & top-up endpoints<br>
          <b>Feature: Admin & Infrastructure</b><br>
            &nbsp;&nbsp;- Setup Docker, Nginx (Reverse Proxy), & Environment<br>
            &nbsp;&nbsp;- React Frontend Admin Dashboard (User Mgmt)<br>
            &nbsp;&nbsp;- Node.js Backend untuk Admin API & Auth<br>
            &nbsp;&nbsp;- <b>System: Feature Flag Management</b> (Global & User)<br>
            &nbsp;&nbsp;- Implementasi Debounce Search & Pagination
           <br>
           <b>Client Side</b><br>
           &nbsp;&nbsp;- Home Page<br>
           &nbsp;&nbsp;- Product Detail Page<br>
           &nbsp;&nbsp;- Store Detail Page<br>
           &nbsp;&nbsp;- Shopping Cart Page
         </td>
         <td align="center">
           <div style="margin-right: 20px;">
           <a href="https://github.com/andrewisra" ><img src="https://avatars.githubusercontent.com/u/163720281?v=4" width="48px;" alt=""/> 
             <br/> <sub><b> @andrewisra </b></sub></a><br/>
           </div>
         </td>
       </tr>
     </table>
   </strong>
 </div>
 
<br>
