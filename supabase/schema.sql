-- Skema database (sudah dijalankan di project eloa-siber).
create table bidang (id text primary key, nama text not null, warna text not null, deskripsi text not null,
  referensi jsonb not null default '[]', urutan int not null);
create table ilmu (id bigint generated always as identity primary key, bidang_id text not null references bidang on delete cascade,
  nama text not null, segera jsonb not null default '[]', urutan int not null);
create table pelajaran (id text primary key, ilmu_id bigint not null references ilmu on delete cascade,
  judul text not null, menit int not null, konten jsonb not null, urutan int not null);

-- Semua orang boleh membaca, tidak ada yang boleh menulis dari browser.
-- Admin menambah materi lewat dashboard Supabase.
alter table bidang enable row level security;
alter table ilmu enable row level security;
alter table pelajaran enable row level security;
create policy "baca bidang" on bidang for select using (true);
create policy "baca ilmu" on ilmu for select using (true);
create policy "baca pelajaran" on pelajaran for select using (true);

create table buku_bab (id text primary key, buku_id text not null, buku_judul text not null,
  urutan int not null, judul text not null, isi text not null);
alter table buku_bab enable row level security;
create policy "baca buku" on buku_bab for select using (true);
