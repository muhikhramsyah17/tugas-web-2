new Vue({
  el: "#app",
  data: {
    stokData: [],
    upbjjList: [],
    kategoriList: [],
    filters: {
      upbjj: "",
      kategori: "",
      menipis: false,
      kosong: false,
    },
    sortBy: "judul",
    showAddModal: false,
    editingId: null,
    formData: {
      kode: "",
      judul: "",
      kategori: "",
      upbjj: "",
      lokasiRak: "",
      harga: 0,
      qty: 0,
      safety: 0,
      catatanHTML: "",
    },
  },

  computed: {
    countSafeStock() {
      return this.stokData.filter(
        (item) => item.qty >= item.safety && item.qty > 0
      ).length;
    },
    countLowStock() {
      return this.stokData.filter(
        (item) => item.qty < item.safety && item.qty > 0
      ).length;
    },
    countEmptyStock() {
      return this.stokData.filter((item) => item.qty === 0).length;
    },
    filteredStok() {
      let filtered = this.stokData;

      if (this.filters.upbjj) {
        filtered = filtered.filter((item) => item.upbjj === this.filters.upbjj);
      }
      if (this.filters.kategori) {
        filtered = filtered.filter(
          (item) => item.kategori === this.filters.kategori
        );
      }
      if (this.filters.menipis) {
        filtered = filtered.filter(
          (item) => item.qty < item.safety && item.qty > 0
        );
      }
      if (this.filters.kosong) {
        filtered = filtered.filter((item) => item.qty === 0);
      }

      filtered.sort((a, b) => {
        if (this.sortBy === "judul") return a.judul.localeCompare(b.judul);
        if (this.sortBy === "qty") return b.qty - a.qty;
        if (this.sortBy === "harga") return b.harga - a.harga;
        return 0;
      });

      return filtered;
    },
  },

  mounted() {
    // Redirect if not logged in
    if (sessionStorage.getItem("sitta_login") !== "true") {
      window.location.href = "login.html";
      return;
    }

    // Load data from appData (dataBahanAjar.js)
    this.stokData = JSON.parse(JSON.stringify(appData.stok));
    this.upbjjList = appData.upbjjList;
    this.kategoriList = appData.kategoriList;
  },

  methods: {
    formatCurrency(value) {
      return new Intl.NumberFormat("id-ID").format(value);
    },
    getStatus(item) {
      if (item.qty === 0) return "Kosong";
      if (item.qty < item.safety) return "Menipis";
      return "Aman";
    },
    getStatusClass(item) {
      if (item.qty === 0) return "status-kosong";
      if (item.qty < item.safety) return "status-menipis";
      return "status-aman";
    },
    resetFilters() {
      this.filters = {
        upbjj: "",
        kategori: "",
        menipis: false,
        kosong: false,
      };
      this.sortBy = "judul";
    },
    editItem(item) {
      this.editingId = item.kode;
      this.formData = JSON.parse(JSON.stringify(item));
      this.showAddModal = true;
    },
    deleteItem(kode) {
      if (confirm("Hapus bahan ajar ini?")) {
        this.stokData = this.stokData.filter((item) => item.kode !== kode);
      }
    },
    closeModal() {
      this.showAddModal = false;
      this.editingId = null;
      this.resetForm();
    },
    resetForm() {
      this.formData = {
        kode: "",
        judul: "",
        kategori: "",
        upbjj: "",
        lokasiRak: "",
        harga: 0,
        qty: 0,
        safety: 0,
        catatanHTML: "",
      };
    },
    saveItem() {
      if (
        !this.formData.kode ||
        !this.formData.judul ||
        !this.formData.kategori ||
        !this.formData.upbjj
      ) {
        alert("Mohon isi semua field yang wajib");
        return;
      }

      if (this.editingId) {
        const index = this.stokData.findIndex(
          (item) => item.kode === this.editingId
        );
        if (index !== -1) {
          this.stokData.splice(
            index,
            1,
            JSON.parse(JSON.stringify(this.formData))
          );
        }
      } else {
        if (
          this.stokData.find((item) => item.kode === this.formData.kode)
        ) {
          alert("Kode bahan sudah ada");
          return;
        }
        this.stokData.push(JSON.parse(JSON.stringify(this.formData)));
      }

      this.closeModal();
    },

    logout() {
      sessionStorage.removeItem("sitta_user");
      sessionStorage.removeItem("sitta_login");
      window.location.href = "index.html";
    },
  },
});
