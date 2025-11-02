# Milestone 1 - Nimonspedia

<h3 align="center">Group 18</h3>
<p align="center">
    NimonsPedia
    <br />
    <img width="150px" src="">
    <br />
    <a href="https://github.com/Labpro-22/milestone-1-tugas-besar-if-3110-web-based-development-k02-18">Releases</a>
    ·
    <a href="./doc/">Project Report and Documentation</a>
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
        <img src="dummy-link-login.png" width="400px" />
      </td>
      <td align="center">
        <h3><b>Register</b></h3>
        <img src="dummy-link-register.png" width="400px" />
      </td>
    </tr>
    <tr>
      <td align="center">
        <h3><b>Home</b></h3>
        <img src="dummy-link-home.png" width="400px" />
      </td>
      <td align="center">
        <h3><b>Detail Produk</b></h3>
        <img src="dummy-link-detail-produk.png" width="400px" />
      </td>
    </tr>
    <tr>
      <td align="center">
        <h3><b>Detail Store</b></h3>
        <img src="dummy-link-detail-store.png" width="400px" />
      </td>
      <td align="center">
        <h3><b>Shopping Cart</b></h3>
        <img src="dummy-link-shopping-cart.png" width="400px" />
      </td>
    </tr>
    <tr>
      <td align="center">
        <h3><b>Checkout</b></h3>
        <img src="dummy-link-checkout.png" width="400px" />
      </td>
      <td align="center">
        <h3><b>Order History</b></h3>
        <img src="dummy-link-order-history.png" width="400px" />
      </td>
    </tr>
    <tr>
      <td align="center">
        <h3><b>Profile</b></h3>
        <img src="dummy-link-profile.png" width="400px" />
      </td>
      <td align="center">
        <h3><b>Dashboard</b></h3>
        <img src="dummy-link-dashboard.png" width="400px" />
      </td>
    </tr>
    <tr>
      <td align="center">
        <h3><b>Product Management</b></h3>
        <img src="dummy-link-product-management.png" width="400px" />
      </td>
      <td align="center">
        <h3><b>Add Product</b></h3>
        <img src="dummy-link-add-product.png" width="400px" />
      </td>
    </tr>
    <tr>
      <td align="center">
        <h3><b>Edit Product</b></h3>
        <img src="dummy-link-edit-product.png" width="400px" />
      </td>
      <td align="center">
        <h3><b>Order Management</b></h3>
        <img src="dummy-link-order-management.png" width="400px" />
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
           &nbsp;&nbsp;- Task 1<br>
           &nbsp;&nbsp;- Task 2<br>
           <br>
           <b>Client Side</b><br>
           &nbsp;&nbsp;- Task 1<br>
           &nbsp;&nbsp;- Task 2
         </td>
         <td align="center">
           <div style="margin-right: 20px;">
           <a href="https://github.com/KennethRicardoC" ><img src="https://avatars.githubusercontent.com/u/166089884?v=4" width="48px;" alt=""/> 
             <br/> <sub><b> @KennethRicardoC </b></sub></a><br/>
           </div>
         </td>
       </tr>
       <tr align="center">
         <td>13523088</td>
         <td>Muhammad Aditya Rahmadeni</td>
         <td align="left">
           <b>Server Side</b><br>
           &nbsp;&nbsp;- Login<br>
           &nbsp;&nbsp;- Register<br>
           &nbsp;&nbsp;- Profile Edit<br>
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
           &nbsp;&nbsp;- Task 1<br>
           &nbsp;&nbsp;- Task 2<br>
           <br>
           <b>Client Side</b><br>
           &nbsp;&nbsp;- Task 1<br>
           &nbsp;&nbsp;- Task 2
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
