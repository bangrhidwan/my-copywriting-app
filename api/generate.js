import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { produk, audience, deskripsi, tone } = req.body;

  if (!produk || !audience) {
    return res.status(400).json({ error: 'Produk dan audience harus diisi' });
  }

  const prompt = `
Kamu adalah seorang copywriter handal yang menguasai psikologi manusia dan framework "19 Pintu Psikologi untuk Mempengaruhi Orang Lain".

Framework ini terdiri dari 3 lapis motivasi manusia:
- SURVIVAL (6 pintu): Aman vs Terancam, Sehat vs Sakit, Kenyang vs Lapar, Tidur/Istirahat Nyaman vs Capek/Lelah, Seks & Kebutuhan Biologis, Keuangan Terjamin vs Kekurangan
- EGO (7 pintu): Status/Prestise/Gaya Hidup Mewah, Bangga vs Malu, Pengakuan & Validasi, Diterima vs Ditolak, Cinta & Relationship, Tampil & Eksis vs FOMO, Kontrol vs Tidak Berdaya
- MAKNA (6 pintu): Hubungan dengan Tuhan & Akhirat, Pertumbuhan Diri, Warisan & Legacy, Kontribusi & Kebermanfaatan, Amanah & Tanggung Jawab, Visi & Tujuan Hidup

PRODUK: ${produk}
TARGET AUDIENCE: ${audience}
DESKRIPSI: ${deskripsi || 'tidak ada deskripsi tambahan'}
TONE: ${tone}

Tugasmu: Untuk SETIAP pintu, buatkan 2 versi copy — SURGA (menjual hasil/mimpi/kesenangan) dan NERAKA (menyentuh rasa sakit/ketakutan/masalah).

Setiap versi terdiri dari:
- headline: kalimat pendek yang kuat dan menggigit (max 15 kata)
- body: 1-2 kalimat pendukung yang memperkuat headline (max 30 kata)

Sesuaikan dengan tone "${tone}" dan relevan dengan produk "${produk}" untuk audience "${audience}".

Respond ONLY dengan JSON valid seperti ini, tanpa preamble atau backtick:
{
  "survival": [
    {"pintu": "Aman vs Terancam", "surga": {"headline": "...", "body": "..."}, "neraka": {"headline": "...", "body": "..."}},
    ...6 items
  ],
  "ego": [
    {"pintu": "Status, Prestise & Gaya Hidup Mewah", "surga": {"headline": "...", "body": "..."}, "neraka": {"headline": "...", "body": "..."}},
    ...7 items
  ],
  "makna": [
    {"pintu": "Hubungan dengan Tuhan & Akhirat", "surga": {"headline": "...", "body": "..."}, "neraka": {"headline": "...", "body": "..."}},
    ...6 items
  ]
}`;

  try {
    const response = await anthropic.messages.create({
      model: 'claude-3-haiku-20240307',
      max_tokens: 4000,
      messages: [{ role: 'user', content: prompt }],
    });

    const raw = response.content[0].text;
    const clean = raw.replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(clean);
    return res.status(200).json(parsed);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Gagal memproses permintaan' });
  }
}