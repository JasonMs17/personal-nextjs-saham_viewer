# Emiten Database MCP Server

MCP (Model Context Protocol) server untuk query data emiten dari Supabase database.

## Instalasi

1. Install dependencies:
```bash
pip install -r mcp_server/requirements.txt
```

2. Pastikan environment variables sudah set:
```bash
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_anon_key
```

## Available Tools

### 1. search_emiten(kode_or_nama, limit)
Search emiten by kode (code) or nama (name).

**Parameters:**
- `kode_or_nama`: Kode emiten (e.g., 'YULE') atau nama perusahaan
- `limit`: Jumlah hasil maksimal (default: 10)

**Example:**
```
search_emiten("YULE", 10)
search_emiten("Unilever", 5)
```

**Returns:**
- Kode emiten
- Nama emiten
- Sektor
- Industri
- Papan pencatatan

---

### 2. get_emiten_detail(kode_emiten)
Get lengkap detail emiten termasuk profil, direksi, komisaris, dan pemegang saham utama.

**Parameters:**
- `kode_emiten`: Kode emiten (e.g., 'YULE')

**Returns:**
- Profil perusahaan (nama, sektor, industri, kontak, alamat)
- Daftar direktur dengan jabatan
- Daftar komisaris dengan status independen
- Top 10 pemegang saham dengan persentase

---

### 3. list_emiten_by_sector(sector, limit)
List semua emiten dalam sektor tertentu.

**Parameters:**
- `sector`: Nama sektor (e.g., 'Perdagangan, Jasa & Investasi')
- `limit`: Jumlah hasil maksimal (default: 20)

**Returns:**
- Daftar emiten dalam sektor
- Informasi industri dan papan

---

### 4. get_emiten_directors(kode_emiten)
Get semua direktur dari emiten tertentu.

**Parameters:**
- `kode_emiten`: Kode emiten (e.g., 'YULE')

**Returns:**
- Daftar direktur dengan jabatan mereka

---

### 5. get_major_shareholders(kode_emiten, top_n)
Get pemegang saham utama dengan persentase kepemilikan terbesar.

**Parameters:**
- `kode_emiten`: Kode emiten (e.g., 'YULE')
- `top_n`: Jumlah pemegang saham teratas (default: 10)

**Returns:**
- Nama pemegang saham
- Kategori (individu, korporat, dll)
- Persentase kepemilikan
- Status pengendali

---

### 6. search_by_industry(industry, limit)
Search emiten berdasarkan industri.

**Parameters:**
- `industry`: Nama industri (e.g., 'Perdagangan Eceran')
- `limit`: Jumlah hasil maksimal (default: 20)

**Returns:**
- Daftar emiten dalam industri
- Informasi sektor dan papan

---

## Contoh Penggunaan dengan Claude/Agent

```
"Cari emiten YULE dan berikan detail lengkapnya"
→ Akan menggunakan: search_emiten("YULE") + get_emiten_detail("YULE")

"Siapa direktur dari PT Unilever Indonesia?"
→ Akan menggunakan: search_emiten("Unilever") + get_emiten_directors(kode)

"Berapa persentase kepemilikan saham dari PT YULE?"
→ Akan menggunakan: search_emiten("YULE") + get_major_shareholders(kode)

"List semua perusahaan di sektor Keuangan"
→ Akan menggunakan: list_emiten_by_sector("Keuangan")
```

## Architecture

```
MCP Server (FastMCP)
    ↓
Supabase Client
    ↓
emiten_detail Table
    ├─ kode_emiten (primary key)
    └─ raw_data (JSON)
        ├─ Profiles
        ├─ Direktur
        ├─ Komisaris
        └─ PemegangSaham
```

## Troubleshooting

**"Database not initialized"**
- Pastikan environment variables sudah di-set
- Cek kembali URL dan API key Supabase

**"No results found"**
- Pastikan search term benar (case-insensitive)
- Coba search dengan variasi nama

**Connection timeout**
- Cek koneksi internet
- Pastikan Supabase server accessible
