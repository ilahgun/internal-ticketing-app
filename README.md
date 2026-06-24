# Internal Ticketing App

Internal Ticketing App adalah aplikasi fullstack sederhana untuk membuat dan mengelola tiket kendala internal perusahaan. User dapat membuat tiket dan memberikan komentar, sedangkan Admin/IT Support dapat melihat semua tiket, mengubah status, memberikan komentar, dan melihat dashboard ringkasan tiket.

## Tech Stack

### Frontend

- Next.js
- TypeScript
- Tailwind CSS

### Backend

- NestJS
- Prisma ORM
- JWT Authentication
- Bcrypt

### Database

- PostgreSQL

## Fitur

### Authentication

- Login
- Logout
- JWT token
- Role-based access untuk Admin dan User

### User

- Melihat dashboard tiket miliknya
- Melihat daftar tiket miliknya
- Membuat tiket baru
- Melihat detail tiket
- Menambahkan komentar

### Admin / IT Support

- Melihat semua tiket
- Mengubah status tiket
- Menambahkan komentar
- Assign tiket ke user/staff
- Melihat dashboard ringkasan tiket

### Ticket Management

- Search berdasarkan judul
- Filter berdasarkan status
- Filter berdasarkan kategori
- Pagination sederhana
- Badge status dan prioritas
- Activity log perubahan ticket

## Akun Demo

### Admin

Email: admin@example.com  
Password: password

### User

Email: user@example.com  
Password: password

## Database

Database PostgreSQL tidak disertakan dalam repository. Untuk membuat database lokal, buat database bernama `ticketing_app`, lalu jalankan:

``bash
cd backend
npx prisma migrate dev
npx prisma db seed

## Cara Menjalankan Backend

Masuk ke folder backend:

``bash
cd backend
npm install

### Buat File .env

Isi file .env

DATABASE_URL="postgresql://postgres:password@localhost:5432/ticketing_app?schema=public"
JWT_SECRET="secret_key"
PORT=3001

### Jalankan Migration

``bash
npx prisma migrate dev
npx prisma generate

### Jalankan Seeder

npx prisma db seed

### Jalankan Backend

npm run start:dev

### Backend Berjalan di

http://localhost:3001

## Cara Menjalankan Frontend

Masuk ke folder frontend:

``bash
cd frontend
npm install

### Buat File .env.local

Isi file .env.local

NEXT_PUBLIC_API_URL=http://localhost:3001

### Jalankan Frontend

``bash
npm run dev

### Frontend Berjalan di

http://localhost:3000

## Endpoint Utama

POST /auth/login
GET /auth/me
GET /tickets
POST /tickets
GET /tickets/:id
PATCH /tickets/:id/status
PATCH /tickets/:id/assign
POST /tickets/:id/comments
GET /dashboard/summary

## Fitur Yang Sudah Selesai

- Login dan logout
- Role-based access
- Dashboard Admin dan User
- CRUD dasar ticket
- Create ticket dengan attachment optional
- List ticket dengan search, filter, dan pagination
- Detail ticket
- Comment ticket
- Update status ticket oleh Admin
- Activity log ticket
- UI responsive sederhana

## Fitur Yang Belum Selesai

- Export Excel/PDF
- Notifikasi realtime
- Unit test
- Swagger documentation

## Penggunaan AI Tools

Project ini dibantu menggunakan ChatGPT untuk:

- Membantu debugging error Prisma, DTO, dan TypeScript
- Membantu membuat halaman login, dashboard, ticket list, create ticket, dan detail ticket

Seluruh kode tetap dijalankan, dites, dan disesuaikan secara manual selama proses pengerjaan.
