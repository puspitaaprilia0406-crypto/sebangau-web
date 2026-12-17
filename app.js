const LOKASI_SABANGAU = {
  nama: 'Taman Nasional Sebangau',
  lat: -2.5973711,
  lon: 113.6712027,
  sumberKoordinat: 'Google Maps — Taman Nasional Sebangau'
};

const ATURAN_RISIKO = [
  {
    kelas: 'Rendah',
    kriteria: 'WT > -0,40 m dan kelembapan tanah >= 50%',
    tindakan: 'Pantau rutin harian dan jaga sekat kanal tetap berfungsi.'
  },
  {
    kelas: 'Sedang',
    kriteria: '-0,60 m < WT <= -0,40 m atau (WT <= -0,40 m dengan curah hujan >= 0,02 dan SM >= 45%)',
    tindakan: 'Tingkatkan pengecekan muka air dan siapkan pompa/sekat kanal.'
  },
  {
    kelas: 'Tinggi',
    kriteria: '-0,85 m < WT <= -0,60 m dan curah hujan < 0,02',
    tindakan: 'Siagakan patroli darat di titik rawan dan cegah pembakaran lahan.'
  },
  {
    kelas: 'Ekstrem',
    kriteria: 'WT <= -0,85 m (jauh di bawah ambang -0,4 m) saat curah hujan minim / SM rendah',
    tindakan: 'Aktifkan siaga darurat kebakaran gambut dan patroli intensif.'
  }
];

let chartWT = null;
let petaObj = null;

function parseAngka(nilai) {
  if (nilai === undefined || nilai === null) return null;
  const bersih = String(nilai).replace(/^"+|"+$/g, '').trim().replace(',', '.');
  if (bersih === '' || bersih.toLowerCase() === 'nan') return null;
  const angka = Number(bersih);
  return Number.isFinite(angka) ? angka : null;
}

function parseCSV(teksCSV) {
  const baris = teksCSV.replace(/^\uFEFF/, '').trim().split(/\r?\n/);
  const header = baris[0].split(',').map((h) => h.replace(/^"+|"+$/g, '').trim());
  const data = [];

  for (let i = 1; i < baris.length; i++) {
    const rawLine = baris[i].trim();
    if (!rawLine) continue;

    const kolom =
      rawLine.match(/(".*?"|[^",\s]+(?=\s*,|\s*$)|(?<=,)\s*(?=,)|^(?=,)|(?<=,)$)/g) ||
      rawLine.split(',');
    const row = {};

    header.forEach((namaKolom, idx) => {
      const mentah = (kolom[idx] ?? '').replace(/^"+|"+$/g, '').trim();
      if (namaKolom === 'day-') {
        row.day = parseInt(mentah, 10);
      } else {
        row[namaKolom] = parseAngka(mentah);
      }
    });

    if (Number.isFinite(row.day)) {
      data.push(row);
    }
  }
  return data;
}

function imputasiLinier(arr) {
  const hasil = [...arr];
  const n = hasil.length;
  for (let i = 0; i < n; i++) {
    if (hasil[i] === null) {
      let kiri = i - 1;
      while (kiri >= 0 && hasil[kiri] === null) kiri--;
      let kanan = i + 1;
      while (kanan < n && hasil[kanan] === null) kanan++;

      if (kiri >= 0 && kanan < n) {
        const rasio = (i - kiri) / (kanan - kiri);
        hasil[i] = hasil[kiri] + rasio * (hasil[kanan] - hasil[kiri]);
      } else if (kiri >= 0) {
        hasil[i] = hasil[kiri];
      } else if (kanan < n) {
        hasil[i] = hasil[kanan];
      }
    }
  }
  return hasil;
}

function imputasiMovingAverage(arr, jendela) {
  const win = jendela || 3;
  const hasil = [...arr];
  for (let i = 0; i < hasil.length; i++) {
    if (hasil[i] === null) {
      const kumpulan = [];
      for (let j = Math.max(0, i - win); j < i; j++) {
        if (hasil[j] !== null) kumpulan.push(hasil[j]);
      }
      if (kumpulan.length > 0) {
        hasil[i] = kumpulan.reduce((a, b) => a + b, 0) / kumpulan.length;
      }
    }
  }
  return hasil;
}

function hitungMetrik(nilaiAsli, nilaiPrediksi) {
  let sumSq = 0;
  let sumApe = 0;
  let countApe = 0;
  for (let i = 0; i < nilaiAsli.length; i++) {
    const err = nilaiAsli[i] - nilaiPrediksi[i];
    sumSq += err * err;
    if (nilaiAsli[i] !== 0) {
      sumApe += Math.abs(err / nilaiAsli[i]);
      countApe++;
    }
  }
  return {
    rmse: Math.sqrt(sumSq / nilaiAsli.length),
    mape: countApe > 0 ? (sumApe / countApe) * 100 : 0
  };
}

function tampilkanEvaluasi(data) {
  const asli = data.map((d) => d['Water Table']);
  const indeksValid = [];
  asli.forEach((v, idx) => {
    if (v !== null) indeksValid.push(idx);
  });

  const jumlahUji = Math.max(1, Math.round(indeksValid.length * 0.1));
  const acak = [...indeksValid].sort(() => Math.random() - 0.5).slice(0, jumlahUji);

  const disamarkan = [...asli];
  acak.forEach((idx) => {
    disamarkan[idx] = null;
  });

  const predLinier = imputasiLinier(disamarkan);
  const predMA = imputasiMovingAverage(disamarkan, 3);

  const yTrue = acak.map((idx) => asli[idx]);
  const mLin = hitungMetrik(yTrue, acak.map((idx) => predLinier[idx]));
  const mMA = hitungMetrik(yTrue, acak.map((idx) => predMA[idx]));
  const terbaik = mLin.rmse <= mMA.rmse ? 'Linier' : 'MA';

  document.getElementById('hasil-evaluasi').innerHTML = `
    <tr>
      <td>Interpolasi Linier</td>
      <td>${mLin.rmse.toFixed(4)}</td>
      <td>${mLin.mape.toFixed(2)}%</td>
      <td>${terbaik === 'Linier' ? '<strong>Terbaik</strong>' : 'Pembanding'}</td>
    </tr>
    <tr>
      <td>Moving Average (3 hari)</td>
      <td>${mMA.rmse.toFixed(4)}</td>
      <td>${mMA.mape.toFixed(2)}%</td>
      <td>${terbaik === 'MA' ? '<strong>Terbaik</strong>' : 'Pembanding'}</td>
    </tr>
  `;
}

function proyeksiWT(wtImputasi, hariTerakhir, h, nTitik) {
  const horizon = h || 4;
  const N = Math.min(nTitik || 14, wtImputasi.length);
  const yHist = wtImputasi.slice(-N);
  const xHist = Array.from({ length: N }, (_, idx) => hariTerakhir - N + 1 + idx);

  const meanX = xHist.reduce((a, b) => a + b, 0) / N;
  const meanY = yHist.reduce((a, b) => a + b, 0) / N;

  let num = 0;
  let den = 0;
  for (let i = 0; i < N; i++) {
    const dx = xHist[i] - meanX;
    const dy = yHist[i] - meanY;
    num += dx * dy;
    den += dx * dx;
  }

  const slope = den !== 0 ? num / den : 0;
  const intercept = meanY - slope * meanX;

  const hasil = [];
  for (let step = 1; step <= horizon; step++) {
    const day = hariTerakhir + step;
    const wt = slope * day + intercept;
    hasil.push({ step, day, wt });
  }
  return { slope, hasil };
}

function klasifikasiRisiko(wt, sm, rf) {
  const kelembapan = sm === null || sm === undefined ? 50 : sm;
  const hujan = rf === null || rf === undefined ? 0 : rf;

  if (wt === null || Number.isNaN(wt)) {
    return { kelas: 'Sedang', tindakan: ATURAN_RISIKO[1].tindakan };
  }
  if (wt > -0.4 && kelembapan >= 50) {
    return { kelas: 'Rendah', tindakan: ATURAN_RISIKO[0].tindakan };
  }
  if (wt > -0.6 || (wt <= -0.4 && hujan >= 0.02 && kelembapan >= 45)) {
    return { kelas: 'Sedang', tindakan: ATURAN_RISIKO[1].tindakan };
  }
  if (wt > -0.85 && hujan < 0.02) {
    return { kelas: 'Tinggi', tindakan: ATURAN_RISIKO[2].tindakan };
  }
  return { kelas: 'Ekstrem', tindakan: ATURAN_RISIKO[3].tindakan };
}

function tampilkanAturanRisiko() {
  document.getElementById('tabel-aturan').innerHTML = ATURAN_RISIKO.map(
    (item) => `
      <tr>
        <td><strong>${item.kelas}</strong></td>
        <td>${item.kriteria}</td>
        <td>${item.tindakan}</td>
      </tr>
    `
  ).join('');
}

function tampilkanTabel(barisData) {
  const tbody = document.getElementById('isi-tabel');
  tbody.innerHTML = '';
  const cols = ['Temperature', 'Water Table', 'Soil Moisture', 'Rainfall'];

  barisData.forEach((d) => {
    const tr = document.createElement('tr');
    const sel = cols
      .map((c) => {
        if (d[c] === null) return '<td><strong>KOSONG</strong></td>';
        return `<td>${d[c].toFixed(3)}</td>`;
      })
      .join('');
    tr.innerHTML = `<td>${d.day}</td>${sel}`;
    tbody.appendChild(tr);
  });
}

function gambarGrafikWT(data, linierWT, maWT) {
  const ctx = document.getElementById('grafikWT').getContext('2d');
  if (chartWT) chartWT.destroy();

  chartWT = new Chart(ctx, {
    type: 'line',
    data: {
      labels: data.map((d) => `Hari ${d.day}`),
      datasets: [
        {
          label: 'Data Asli WT (m)',
          data: data.map((d) => d['Water Table']),
          borderColor: '#0284c7',
          pointRadius: 2,
          spanGaps: false,
          tension: 0.2
        },
        {
          label: 'Imputasi Linier',
          data: linierWT,
          borderColor: '#16a34a',
          borderDash: [5, 5],
          pointRadius: 0,
          tension: 0.2
        },
        {
          label: 'Moving Average (3 hari)',
          data: maWT,
          borderColor: '#f59e0b',
          borderDash: [2, 4],
          pointRadius: 0,
          tension: 0.2
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          title: { display: true, text: 'Kedalaman Muka Air Tanah (m)' }
        }
      }
    }
  });
}

function tampilkanPeta(statusTerakhir, proyeksiTerakhir) {
  if (typeof L === 'undefined') return;
  if (!petaObj) {
    petaObj = L.map('peta-sabangau').setView([LOKASI_SABANGAU.lat, LOKASI_SABANGAU.lon], 10);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(petaObj);
  }

  L.marker([LOKASI_SABANGAU.lat, LOKASI_SABANGAU.lon])
    .addTo(petaObj)
    .bindPopup(
      `<strong>${LOKASI_SABANGAU.nama}</strong><br/>
       Koordinat: ${LOKASI_SABANGAU.lat}, ${LOKASI_SABANGAU.lon}<br/>
       Status hari terakhir: <strong>${statusTerakhir.kelas}</strong><br/>
       Proyeksi h=4 (Hari ${proyeksiTerakhir.day}): <strong>${proyeksiTerakhir.wt.toFixed(3)} m</strong><br/>
       <em>Sumber koordinat: ${LOKASI_SABANGAU.sumberKoordinat}</em>`
    )
    .openPopup();
}

function tampilkanMetodologi() {
  document.getElementById('metodologi-teks').innerHTML = `
    <p>
      Aplikasi web statis ini mengolah dataset sabangau_sample.csv (192 pengamatan harian variabel Temperature,
      Water Table, Soil Moisture, dan Rainfall di kawasan gambut Sabangau, Kalimantan Tengah). Seluruh proses
      berjalan di peramban tanpa backend maupun database, mengikuti pendekatan risiko kebakaran gambut (ambang
      kritis muka air tanah -0,4 m sesuai PP No. 57 Tahun 2016 dan horizon proyeksi h = 4) serta konsep modul
      Syam'ani (2025) tentang interpolasi deret waktu, uji akurasi RMSE/MAPE, klasifikasi kelas keparahan, dan
      visualisasi peta interaktif. Titik pengamatan merujuk pada Taman Nasional Sebangau (-2.5973711, 113.6712027)
      berdasarkan Google Maps — Taman Nasional Sebangau.
    </p>
    <p>
      Kekosongan data diisi dengan interpolasi linier dan moving average 3 hari, lalu dievaluasi dengan menyembunyikan
      acak sekitar 10% data valid. Proyeksi muka air tanah h = 4 langkah ke depan memakai regresi linier 14 hari
      terakhir dengan asumsi tren jangka pendek berlanjut linier. Model sederhana ini belum mencakup seluruh
      dinamika hidrologi dan cuaca ekstrem, sehingga <strong>aplikasi ini bukan alat peringatan resmi</strong>.
    </p>
  `;
}

async function muatData() {
  const statusEl = document.getElementById('status-data');
  try {
    const respon = await fetch('sabangau_sample.csv');
    if (!respon.ok) throw new Error('Gagal membaca sabangau_sample.csv');
    const data = parseCSV(await respon.text());

    const kosongWT = data.filter((d) => d['Water Table'] === null).length;
    const kosongTemp = data.filter((d) => d['Temperature'] === null).length;
    statusEl.textContent = `Memuat ${data.length} hari data. Data hilang — Water Table: ${kosongWT} hari, Temperature: ${kosongTemp} hari.`;

    const asliWT = data.map((d) => d['Water Table']);
    const linierWT = imputasiLinier(asliWT);
    const maWT = imputasiMovingAverage(asliWT, 3);

    tampilkanTabel(data.slice(0, 20));
    gambarGrafikWT(data, linierWT, maWT);
    tampilkanEvaluasi(data);
    document.getElementById('btn-uji').onclick = () => tampilkanEvaluasi(data);

    const hariTerakhir = data[data.length - 1].day;
    const { slope, hasil: proy } = proyeksiWT(linierWT, hariTerakhir, 4, 14);
    document.getElementById('alasan-proyeksi').textContent =
      `Regresi linier 14 hari terakhir (kemiringan ${slope.toFixed(5)} m/hari) dipilih karena sederhana, cepat dihitung di peramban, dan menangkap arah perubahan jangka pendek.`;

    document.getElementById('tabel-proyeksi').innerHTML = proy
      .map((p) => {
        const st = klasifikasiRisiko(p.wt, 50, 0);
        return `
          <tr>
            <td>h = +${p.step}</td>
            <td>Hari ${p.day}</td>
            <td>${p.wt.toFixed(3)} m</td>
            <td><strong>${st.kelas}</strong></td>
          </tr>
        `;
      })
      .join('');

    tampilkanAturanRisiko();

    const barisTerakhir = data[data.length - 1];
    const wtAkhir = linierWT[linierWT.length - 1];
    const statusAkhir = klasifikasiRisiko(wtAkhir, barisTerakhir['Soil Moisture'], barisTerakhir['Rainfall']);

    document.getElementById('ringkasan-risiko').textContent =
      `Status Hari Terakhir (Hari ${hariTerakhir}): ${statusAkhir.kelas} — WT ${wtAkhir.toFixed(3)} m (${statusAkhir.tindakan})`;

    tampilkanPeta(statusAkhir, proy[proy.length - 1]);
    tampilkanMetodologi();
  } catch (err) {
    statusEl.textContent = `Error: ${err.message}`;
  }
}

muatData();