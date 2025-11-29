const Vue = window.Vue
const APP = window.appData || {}

new Vue({
  el: "#app",
  data: {
    // Inisialisasi menggunakan APP (jika tersedia), fallback ke array kosong
    doList: {},
    paket: APP.paket || [],
    upbjjList: APP.upbjjList || [],
    kategoriList: APP.kategoriList || [],
    pengirimanList: APP.pengirimanList || [],
    activeTab: "list",
    showDetailModal: false,
    selectedDoNumber: null,
    selectedDo: null,
    nextDoNumber: 1,
    formDo: {
      nomorDo: "",
      nim: "",
      nama: "",
      paketKode: "",
      paketIsi: [],
      ekspedisi: "",
      tanggalKirim: "",
      total: 0,
      status: "Pending",
      perjalanan: [],
    },
  },
  computed: {
    totalValue() {
      return Object.values(this.doList).reduce((sum, do_item) => sum + (do_item.total || 0), 0)
    },
    lastDoNumber() {
      const numbers = Object.keys(this.doList).map((key) => {
        const match = key.match(/DO\d+-(\d+)/)
        return match ? Number.parseInt(match[1]) : 0
      })
      return numbers.length > 0
        ? "DO" + new Date().getFullYear() + "-" + String(Math.max(...numbers)).padStart(4, "0")
        : "Belum ada"
    },
  },
  watch: {
    "formDo.paketKode": function (newVal) {
      if (newVal) {
        const selectedPaket = this.paket.find((p) => p.kode === newVal)
        if (selectedPaket) {
          this.formDo.paketIsi = selectedPaket.isi
          this.formDo.total = selectedPaket.harga
        }
      } else {
        // jika dikosongkan, reset isi & total
        this.formDo.paketIsi = []
        this.formDo.total = 0
      }
    },
    activeTab: function (newVal) {
      console.log("[SITTA] Tab aktif berubah ke:", newVal)
      if (newVal === "form") {
        this.generateNextDoNumber()
      }
    },
  },
  mounted() {
    // Check login
    if (sessionStorage.getItem("sitta_login") !== "true") {
      window.location.href = "login.html"
      return
    }

    // Jika APP menyediakan data stok/paket/pengiriman, kita sudah inisialisasi di data().
    // Namun jika ada kebutuhan sinkronisasi tambahan, bisa dilakukan di sini.

    // Initialize with demo data (tetap aman)
    this.doList = {
      "DO2025-0001": {
        nim: "123456789",
        nama: "Rina Wulandari",
        paket: "PAKET IPS Dasar",
        ekspedisi: "Reguler (3-5 hari)",
        tanggalKirim: "2025-08-25",
        total: 120000,
        status: "Dalam Perjalanan",
        perjalanan: [
          { waktu: "2025-08-25 10:12:20", keterangan: "Penerimaan di Loket: TANGSEL" },
          { waktu: "2025-08-25 14:07:56", keterangan: "Tiba di Hub: JAKSEL" },
          { waktu: "2025-08-26 08:44:01", keterangan: "Diteruskan ke Kantor Tujuan" },
        ],
      },
    }

    this.nextDoNumber = 2
    this.generateNextDoNumber()

    // Set default tanggal pada form (jika kosong)
    if (!this.formDo.tanggalKirim) {
      this.formDo.tanggalKirim = new Date().toISOString().split("T")[0]
    }
  },
  methods: {
    formatCurrency(value) {
      return new Intl.NumberFormat("id-ID").format(value)
    },
    formatDate(dateStr) {
      if (!dateStr) return "-"
      const date = new Date(dateStr)
      if (isNaN(date)) return dateStr
      return new Intl.DateTimeFormat("id-ID", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }).format(date)
    },
    generateNextDoNumber() {
      const year = new Date().getFullYear()
      this.formDo.nomorDo = "DO" + year + "-" + String(this.nextDoNumber).padStart(4, "00")
      // padStart(4, "0") is standard 4-digit, but previously padStart(4,"0") used -> keep 4 digits:
      this.formDo.nomorDo = "DO" + year + "-" + String(this.nextDoNumber).padStart(4, "0")
    },
    onTanggalChange() {
      if (!this.formDo.tanggalKirim) {
        this.formDo.tanggalKirim = new Date().toISOString().split("T")[0]
      }
    },
    onPaketChange() {
      // Watcher akan handle ini
    },
    getItemInfo(kode) {
      const items = APP.stok || []
      const item = items.find((i) => i.kode === kode)
      return item ? item.judul : kode
    },
    viewDetail(nomorDo) {
      this.selectedDoNumber = nomorDo
      this.selectedDo = this.doList[nomorDo]
      this.showDetailModal = true
    },
    deleteDo(nomorDo) {
      if (confirm("Hapus DO ini?")) {
        this.$delete(this.doList, nomorDo) // gunakan Vue.$delete supaya reaktif
      }
    },
    resetForm() {
      this.formDo = {
        nomorDo: this.formDo.nomorDo,
        nim: "",
        nama: "",
        paketKode: "",
        paketIsi: [],
        ekspedisi: "",
        tanggalKirim: new Date().toISOString().split("T")[0],
        total: 0,
        status: "Pending",
        perjalanan: [],
      }
    },
    saveDo() {
      // Validate
      if (!this.formDo.nim || !this.formDo.nama || !this.formDo.paketKode || !this.formDo.ekspedisi) {
        alert("Mohon isi semua field yang wajib")
        return
      }

      // Find paket name (paket sudah di this.paket)
      const paketData = this.paket.find((p) => p.kode === this.formDo.paketKode)
      const paketNama = paketData ? paketData.nama : "Unknown"

      // Save DO (gunakan Vue.set untuk reaktivitas yang lebih tepat)
      this.$set(this.doList, this.formDo.nomorDo, {
        nim: this.formDo.nim,
        nama: this.formDo.nama,
        paket: paketNama,
        ekspedisi: this.formDo.ekspedisi,
        tanggalKirim: this.formDo.tanggalKirim,
        total: this.formDo.total,
        status: this.formDo.status,
        perjalanan: this.formDo.perjalanan,
      })

      // Prepare next DO number
      this.nextDoNumber++
      this.generateNextDoNumber()

      // Reset form and switch tab
      this.resetForm()
      this.activeTab = "list"

      // Tampilkan nomor DO terbaru (ambil keys lalu pilih yang terakhir dibuat)
      const keys = Object.keys(this.doList)
      const lastKey = keys[keys.length - 1]
      alert("DO berhasil dibuat: " + lastKey)
    },
    logout() {
      sessionStorage.removeItem("sitta_user")
      sessionStorage.removeItem("sitta_login")
      window.location.href = "index.html"
    },
  },
})
