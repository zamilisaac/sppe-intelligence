# Syarikat Ejen AI: SPPE Intelligence

Ejen AI yang menjaga, menguji dan melaporkan projek ini secara berjadual. Manusia hanya **meluluskan**.

**Pelulus:** @zamilisaac. Hanya Pelulus boleh meluluskan merge PR, deploy, keputusan dan mesej keluar.

**Satu tempat untuk Pelulus: AIOS → Projek → SPPE-I** (https://claude.ai/artifact/PUkL8j8ThYk1rL95Kx49vi). Semua laporan, notis dan permohonan kelulusan ejen dihantar ke situ, dan Pelulus tekan Lulus atau Tolak. Butiran ada dalam [AIOS.md](AIOS.md).

## Struktur: Gelung Kaizen

Struktur penuh ada dalam **[SYARIKAT.md](SYARIKAT.md)**: carta organisasi, 8 peranan, gelung, format serahan dan jadual. Brief projek ada dalam **[BRIEF.md](BRIEF.md)**.

- **Peringkat:** Pelulus → 🧭 Chief of Staff → 📋 Pengurus Program.
- **Pekerja:** 🔎 Penyelidik Data · 🛠 Pembina · 🧪 Penguji · 🔍 Penyemak · 📐 Ahli Ekonomi · 🔧 Penambah Baik. Setiap pekerja ialah sub-ejen dalam `.claude/agents/`.
- **Pengajaran:** dikumpul dalam `ops/LESSONS.md`. Hanya Penambah Baik menulisnya.
- **Mesyuarat Kaizen:** setiap Isnin, dalam laporan Chief of Staff. Cadangannya hanya digunakan selepas Pelulus meluluskannya.
- **Kemudian (Fasa 4, perlu kelulusan IT):** 🛡 Pemeriksa Keselamatan dan mesej keluar.

## Di mana semuanya

Repo ini **awam**, dan push ke `main` terus dideploy ke laman. Sebab itu fail yang ditulis ejen secara berkala disimpan di cawangan berasingan, iaitu **`agents/ops`**:
- cawangan itu tidak pernah di-merge dan tidak dideploy;
- setiap commit ke cawangan itu memakai `[skip ci]`.

| Fail (cawangan `agents/ops`) | Isi | Ditulis oleh |
|---|---|---|
| `ops/STATE.md` | keutamaan minggu ini, risiko terbuka, keputusan menunggu | Chief of Staff |
| `ops/DECISIONS.md` | keputusan Pelulus (tarikh, keputusan, sebab) | Pelulus, atau ejen yang menyalin keputusan bertulis Pelulus |
| `ops/LOG.md` | log setiap tindakan ejen (tambah sahaja) | semua ejen |
| `ops/qa/latest.md`, `ops/qa/history/` | hasil QA terkini dan arkib setiap larian | QA |
| `ops/reports/YYYY-Www.md` | laporan mingguan | Chief of Staff |
| `ops/LESSONS.md` | pengajaran (satu baris setiap satu) | Penambah Baik sahaja |
| `ops/kaizen/metrik.md` | pusingan dan lulus kali pertama bagi setiap tugas | Pengurus Program |
| `ops/PAUSE` | jika wujud, semua ejen berhenti | Pelulus |

Dalam cawangan `main` (fail ini) pula ada:
- piagam ini;
- prompt penuh setiap ejen, dalam `ops/prompts/`;
- arahan ujian `bash tests/run-all.sh`.

Laporan mingguan, hasil QA, laporan PM dan semua permohonan kelulusan dihantar ke **AIOS → SPPE-I**, bukan GitHub Issue.

## Suis henti

Ada dua cara menghentikan semua ejen serta-merta:
- buka mana-mana issue dan letak label **`agents:pause`**;
- atau cipta fail `ops/PAUSE` di cawangan `agents/ops`.

Ejen akan hanya mencatat dalam log bahawa ia dihentikan, kemudian berhenti.

## Peraturan semua ejen

1. Tiada push ke `main`. Semua perubahan kod melalui branch dan PR. Pengecualian: data DOSM yang lulus pengesahan dan ujian diterbitkan automatik oleh semakan GitHub (keputusan Pelulus, 24 Nov 2026). Merge dan deploy hanya oleh Pelulus, atau oleh ejen selepas item kelulusan yang tepat berstatus `lulus` dalam AIOS.
2. Tiada perubahan pada data produksi atau tetapan live (Cloudflare, rahsia, workflow deploy) tanpa kelulusan bertulis Pelulus.
3. Tiada mesej keluar kepada sesiapa selain Pelulus, dan kepada Pelulus hanya melalui AIOS. Ejen hanya mendraf.
4. Tiada rahsia, e-mel atau nama pengguna dalam kod, issue, PR atau laporan. Repo ini awam.
5. Setiap tindakan direkod dalam `ops/LOG.md`.
6. Suis henti dipatuhi serta-merta.
7. Jika tidak pasti, hantar item kelulusan ke AIOS. Jangan teka.
8. Lapor dengan jujur: ujian gagal ditulis sebagai gagal, beserta output.
9. Maksimum 3 percubaan bagi satu tugas. Selepas itu, eskalasi kepada Chief of Staff.

Peraturan khusus projek ini:
- Jangan sekali-kali mereka data. Jika data tiada, tulis bahawa ia tiada.
- Paparan BM hanya dalam BM, paparan EN hanya dalam EN.
- Analisis gaji dalam laporan masih KIV.

## Ujian

```bash
bash tests/run-all.sh
```

Arahan ini menjalankan semua suite Playwright, ujian saluran DOSM dan semakan laman live, kemudian menulis ringkasan ke `ops/qa/run-latest.md`.

- **Laman live:** halaman awam, data DOSM, Makmal Data dan laporan terbuka kepada umum. Radar Data dan APInya (serta fail dalaman seperti draf surat berita) memerlukan log masuk Microsoft MPC. Ujian memastikan halaman awam terbuka dan Radar Data kekal terkunci.
- **Ujian penuh:** dijalankan pada salinan kod `main`.
- **Kegagalan yang diterima:** disenaraikan dalam `tests/known-failures.txt`, dan hanya boleh diubah melalui PR.
