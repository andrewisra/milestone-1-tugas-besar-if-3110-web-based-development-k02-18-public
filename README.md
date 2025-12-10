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
- [Requirement](#requirement)
- [How to install](#how-to-install)
- [How to Run](#how-to-run)
- [Screenshots](#screenshots)
- [Struktur Repository](#struktur-repository)
- [Pembagian Tugas](#anggota-kelompok-dan-pembagian-tugas)


## Overview
-----------------
Nimonspedia adalah platform e-commerce berbasis web yang memungkinkan pengguna untuk berperan sebagai buyer (pembeli) atau seller (penjual). Platform ini dibangun menggunakan PHP dengan arsitektur MVC (Model-View-Controller) dan menggunakan MySQL sebagai database.

### Fitur Utama
- **Autentikasi**: Login dan registrasi untuk buyer dan seller
- **Manajemen Produk**: Seller dapat menambah, mengedit, dan menghapus produk
- **Keranjang Belanja**: Buyer dapat menambahkan produk ke keranjang
- **Checkout**: Proses pembelian produk dengan sistem pembayaran
- **Manajemen Toko**: Seller dapat mengelola toko dan produk mereka
- **Riwayat Pesanan**: Tracking pesanan untuk buyer dan seller
- **Manajemen Saldo**: Sistem balance untuk transaksi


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

### Kredensial Admin (Development Only)
> ⚠️ **WARNING**: These are default credentials for development/testing purposes only. Change these credentials before deploying to production!

- **Email**: admin@gmail.com
- **Password**: admin

### Troubleshooting
- Jika port 8000 sudah digunakan, ubah port di `docker-compose.yml` pada bagian `ports: - "8000:80"`
- Jika terjadi error pada database, coba restart container: `docker-compose restart db`
- Untuk melihat log: `docker-compose logs -f`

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
  </table>
</div>

<br>

## Struktur repository
--------------------------
```
.
├── database/
│   └── schema.sql            
├── doc/                        
├── php/
│   ├── php.ini                
│   └── src/                  
│       ├── .htaccess          
│       ├── index.php            
│       ├── config/
│       │   └── db.php          
│       ├── controllers/       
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
│       ├── models/              
│       │   ├── CartItem.php
│       │   ├── CategoryModel.php
│       │   ├── Order.php
│       │   ├── Product.php
│       │   ├── Store.php
│       │   └── User.php
│       ├── public/           
│       │   ├── css/             
│       │   ├── js/             
│       │   └── uploads/        
│       └── views/               
│           ├── auth/           
│           ├── buyer/         
│           ├── cart/            
│           ├── checkout/        
│           ├── landing/        
│           ├── layouts/         
│           ├── product/         
│           ├── profile/         
│           ├── seller/          
│           └── store_detail/    
├── docker-compose.yml           
├── Dockerfile                   
└── README.md                    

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
