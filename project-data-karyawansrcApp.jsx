import React, { useState, useEffect } from 'react';
import { UserPlus, Save, Trash2, MapPin, Building2, Menu, Download, Wifi, UploadCloud } from 'lucide-react';
import { initializeApp } from "firebase/app";
import { getAuth, signInAnonymously, onAuthStateChanged } from "firebase/auth";
import { getFirestore, collection, addDoc, updateDoc, deleteDoc, doc, onSnapshot, query, writeBatch } from "firebase/firestore";

// =========================================================================
// AREA EDIT CONFIG: GANTI BAGIAN INI DENGAN CONFIG FIREBASE ANDA SENDIRI
// =========================================================================
// Cara dapatnya: Buka Firebase Console -> Project Settings -> General -> Scroll ke bawah (Your Apps)
const firebaseConfig = {
  apiKey: "GANTI_DENGAN_API_KEY_ANDA",
  authDomain: "PROJECT_ID_ANDA.firebaseapp.com",
  projectId: "PROJECT_ID_ANDA",
  storageBucket: "PROJECT_ID_ANDA.appspot.com",
  messagingSenderId: "NOMOR_SENDER_ID",
  appId: "APP_ID_ANDA"
};
// =========================================================================

// Inisialisasi Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = "karyawan-app-v1"; // ID unik aplikasi

// --- DATA AWAL (UNTUK SEEDING DATABASE) ---
const initialDataRaw = [
  // === Sektor Katapang (Data Import dari CSV) ===
  { sector: "Katapang", nama: "Rahmat Jafar K.", kp: "K", kursus: "-", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Katapang", nama: "Adika", kp: "K", kursus: "G", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Katapang", nama: "Raka", kp: "K", kursus: "I", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Katapang", nama: "Irwan", kp: "K", kursus: "✔", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Katapang", nama: "Misnoto", kp: "K", kursus: "✔", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Katapang", nama: "Suparman", kp: "K", kursus: "✔", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Katapang", nama: "Suryono", kp: "K", kursus: "G", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Katapang", nama: "Yudi", kp: "K", kursus: "G", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Katapang", nama: "Zainuddin Manshur", kp: "K", kursus: "G", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Katapang", nama: "Karim", kp: "K", kursus: "✔", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Katapang", nama: "Asep Saepulloh", kp: "K", kursus: "✔", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Katapang", nama: "Abay", kp: "K", kursus: "✔", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Katapang", nama: "Farhan", kp: "P", kursus: "✔", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Katapang", nama: "Fahri", kp: "P", kursus: "✔", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Katapang", nama: "Sandy", kp: "P", kursus: "✔", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Katapang", nama: "Handang", kp: "P", kursus: "-", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Katapang", nama: "Hendrik", kp: "P", kursus: "I", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Katapang", nama: "Agus", kp: "P", kursus: "✔", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Katapang", nama: "Theo", kp: "P", kursus: "I", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Katapang", nama: "Sunny", kp: "P", kursus: "A", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Katapang", nama: "Okta", kp: "P", kursus: "-", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },

  // === Sektor Soreang (Pindahan dari Margahayu - Status K) ===
  { sector: "Soreang", nama: "Anas", kp: "K", kursus: "-", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Soreang", nama: "Dede", kp: "K", kursus: "-", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Soreang", nama: "Iwan", kp: "K", kursus: "-", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Soreang", nama: "Maksum", kp: "K", kursus: "-", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Soreang", nama: "Rifky", kp: "K", kursus: "-", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Soreang", nama: "Wawan", kp: "K", kursus: "-", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Soreang", nama: "Risto", kp: "K", kursus: "-", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Soreang", nama: "Gunadi", kp: "K", kursus: "-", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },

  // === Sektor Margahayu (Sisa Karyawan - Status K) ===
  { sector: "Margahayu", nama: "Iwan Zay", kp: "K", kursus: "-", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Margahayu", nama: "Iman Indrakusumah", kp: "K", kursus: "-", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Margahayu", nama: "Luthfi Affandi", kp: "K", kursus: "-", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Margahayu", nama: "Abdullah", kp: "K", kursus: "-", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Margahayu", nama: "Agus Prastowo", kp: "K", kursus: "-", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Margahayu", nama: "Bilal", kp: "K", kursus: "-", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Margahayu", nama: "Jajang", kp: "K", kursus: "-", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Margahayu", nama: "Doni", kp: "K", kursus: "-", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Margahayu", nama: "Abdul Aziz", kp: "K", kursus: "-", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Margahayu", nama: "Hendra", kp: "K", kursus: "-", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },

  // === Sektor Soreang (Pindahan dari Margahayu - Status P) ===
  { sector: "Soreang", nama: "Deni", kp: "P", kursus: "-", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Soreang", nama: "Aris Suhendar", kp: "P", kursus: "-", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Soreang", nama: "Ade", kp: "P", kursus: "-", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Soreang", nama: "Ahmad Solihin", kp: "P", kursus: "-", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Soreang", nama: "Ahmad Syahrudin", kp: "P", kursus: "-", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Soreang", nama: "Deni Rofani", kp: "P", kursus: "-", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Soreang", nama: "Fikri", kp: "P", kursus: "-", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Soreang", nama: "Firman", kp: "P", kursus: "-", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Soreang", nama: "Ganjar", kp: "P", kursus: "-", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Soreang", nama: "Solihin", kp: "P", kursus: "-", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Soreang", nama: "Zaki", kp: "P", kursus: "-", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Soreang", nama: "Jupri", kp: "P", kursus: "-", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Soreang", nama: "Hari", kp: "P", kursus: "-", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Soreang", nama: "Ahmad Saehudin", kp: "P", kursus: "-", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Soreang", nama: "Kemal Mustafa", kp: "P", kursus: "-", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Soreang", nama: "Tedi", kp: "P", kursus: "-", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },

  // === Sektor Margahayu (Sisa Pelajar - Status P) ===
  { sector: "Margahayu", nama: "Ataya", kp: "P", kursus: "-", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Margahayu", nama: "Andri", kp: "P", kursus: "-", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Margahayu", nama: "Aban", kp: "P", kursus: "-", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Margahayu", nama: "Yofi", kp: "P", kursus: "-", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Margahayu", nama: "Sudrajat", kp: "P", kursus: "-", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Margahayu", nama: "Hudzwah", kp: "P", kursus: "-", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },
  { sector: "Margahayu", nama: "Ajat", kp: "P", kursus: "-", kontrol: "-", kontak: "-", lapGuru: "-", hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-" },

  // === Sektor Soreang (Data Lama) ===
  { sector: "Soreang", nama: "Iko Uwais", kp: "K", kursus: "G", kontrol: "✔", kontak: "08177766655", lapGuru: "✕", hs: "✔", jm: "✔", spp: "✕", buletinCetak: "Ya", buletinDigital: "-", kajian: "Jarang" },
];

const SECTORS = ["Katapang", "Margahayu", "Soreang"];
const OPTIONS_KP = ["K", "P"];
const OPTIONS_KURSUS = ["✔", "S", "I", "G", "T", "A", "-"];
const OPTIONS_CHECK = ["✔", "✕", "-"];

const App = () => {
  const [employees, setEmployees] = useState([]);
  const [activeSector, setActiveSector] = useState("Katapang");
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);

  // Authentikasi (Anonymous)
  useEffect(() => {
    signInAnonymously(auth).catch(err => console.error("Auth Error:", err));
    const unsubscribe = onAuthStateChanged(auth, (u) => setUser(u));
    return () => unsubscribe();
  }, []);

  // Real-time Data Listener
  useEffect(() => {
    if (!user) return;

    const q = query(collection(db, 'artifacts', appId, 'public', 'data', 'employees'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      // Sort berdasarkan createdAt
      data.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
      setEmployees(data);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching data:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  // Upload Data Awal (Batch Write)
  const handleSeedDatabase = async () => {
    if (!user) return;
    if (!window.confirm("Ini akan memasukkan semua data karyawan ke database. Lanjutkan?")) return;
    
    setIsUploading(true);
    try {
      const batch = writeBatch(db);
      initialDataRaw.forEach((item, index) => {
        const docRef = doc(collection(db, 'artifacts', appId, 'public', 'data', 'employees'));
        batch.set(docRef, { ...item, createdAt: Date.now() + index });
      });
      await batch.commit();
      alert("Berhasil! Data awal telah diupload.");
    } catch (e) {
      console.error(e);
      alert("Gagal mengupload data: " + e.message);
    } finally {
      setIsUploading(false);
    }
  };

  const filteredEmployees = employees.filter(emp => emp.sector === activeSector);

  const handleAddRow = async () => {
    if (!user) return;
    try {
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'employees'), {
        createdAt: Date.now(),
        sector: activeSector,
        nama: "", kp: "K", kursus: "-", kontrol: "-", kontak: "", lapGuru: "-",
        hs: "-", jm: "-", spp: "-", buletinCetak: "-", buletinDigital: "-", kajian: "-"
      });
    } catch (e) { alert(e.message); }
  };

  const handleUpdate = async (id, field, value) => {
    if (!user) return;
    const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'employees', id);
    await updateDoc(docRef, { [field]: value });
  };

  const handleDelete = async (id) => {
    if (!user) return;
    if(window.confirm("Hapus data ini?")) {
      await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'employees', id));
    }
  };

  const handleExportExcel = () => {
    const headers = ["No", "Sektor", "Nama", "K/P", "Kursus", "Kontrol", "Kontak", "Lap. Guru", "HS", "JM", "SPP", "Buletin Cetak", "Buletin Digital", "Kajian"];
    const csvContent = [
      headers.join(","),
      ...filteredEmployees.map((emp, index) => [
        index + 1, emp.sector, `"${emp.nama}"`, emp.kp, emp.kursus, emp.kontrol, `'${emp.kontak}`, 
        emp.lapGuru, emp.hs, emp.jm, emp.spp, `"${emp.buletinCetak}"`, `"${emp.buletinDigital}"`, `"${emp.kajian}"`
      ].join(","))
    ].join("\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([csvContent], { type: 'text/csv;charset=utf-8;' }));
    link.download = `Data_${activeSector}_${new Date().toISOString().slice(0,10)}.csv`;
    link.click();
  };

  const SelectCell = ({ value, options, onChange }) => (
    <select value={value || "-"} onChange={onChange} className={`w-full p-1 border-none bg-transparent focus:ring-2 focus:ring-[#178593] rounded text-center cursor-pointer ${value === "✕" ? "text-red-500 font-bold" : value === "✔" ? "text-green-600 font-bold" : "text-slate-700"}`}>
      {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
    </select>
  );

  return (
    <div className="flex h-screen bg-gray-100 font-sans text-slate-800 overflow-hidden">
      <div className={`${isSidebarOpen ? 'w-64' : 'w-0'} bg-[#0a4f5f] text-white transition-all duration-300 flex flex-col shadow-xl z-20`}>
        <div className="p-6 border-b border-[#126a75] flex items-center gap-3">
          <Building2 size={24} className="text-[#4fd1c5]" />
          <h2 className="font-bold text-lg tracking-wide whitespace-nowrap overflow-hidden">DATA PUSAT</h2>
        </div>
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          <div className="text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wider px-2">Pilih Sektor</div>
          {SECTORS.map(sector => (
            <button key={sector} onClick={() => setActiveSector(sector)} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${activeSector === sector ? 'bg-[#178593] text-white shadow-md translate-x-1' : 'text-gray-300 hover:bg-[#126a75] hover:text-white'}`}>
              <MapPin size={18} /> {sector}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-[#126a75] flex flex-col gap-2"><div className="flex items-center gap-2 text-xs text-green-300 bg-green-900/30 p-2 rounded"><Wifi size={14} /><span>Online</span></div></div>
      </div>
      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        <header className="bg-white shadow-sm border-b border-gray-200 p-4 flex justify-between items-center z-10">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(!isSidebarOpen)} className="p-2 hover:bg-gray-100 rounded text-slate-600"><Menu size={20} /></button>
            <div><h1 className="text-xl font-bold text-slate-800">Sektor {activeSector} <span className="bg-orange-100 text-orange-700 text-xs px-2 py-0.5 rounded-full border border-orange-200">{filteredEmployees.length}</span></h1></div>
          </div>
          <div className="flex gap-2">
            <button onClick={handleExportExcel} className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded text-sm font-medium shadow-sm"><Download size={18} /><span className="hidden sm:inline">Export Excel</span></button>
            <button onClick={handleAddRow} className="flex items-center gap-2 px-4 py-2 bg-[#178593] hover:bg-[#126a75] text-white rounded text-sm font-medium shadow-sm"><UserPlus size={18} /><span className="hidden sm:inline">Tambah Baris</span></button>
          </div>
        </header>
        <div className="flex-1 overflow-auto p-4 bg-gray-50 relative">
          {!loading && employees.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-50/90 z-20">
              <div className="bg-white p-8 rounded-xl shadow-2xl text-center max-w-md border border-gray-200">
                <UploadCloud size={64} className="mx-auto text-[#178593] mb-4" />
                <h3 className="text-xl font-bold text-gray-800 mb-2">Database Kosong</h3>
                <button onClick={handleSeedDatabase} disabled={isUploading} className="w-full py-3 bg-[#178593] hover:bg-[#126a75] text-white rounded-lg font-bold shadow-lg transition-all active:scale-95">{isUploading ? "Mengupload..." : "📥 Upload Data Awal"}</button>
              </div>
            </div>
          )}
          <div className="bg-white rounded-lg shadow border border-gray-200 min-w-[1000px]">
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 z-10 shadow-sm">
                <tr className="bg-[#fff9ee] text-slate-700 text-xs uppercase font-bold tracking-wider border-b border-orange-200">
                  <th className="p-3 w-10 text-center border-r border-orange-100">No</th>
                  <th className="p-3 min-w-[200px] border-r border-orange-100">Nama</th>
                  <th className="p-3 w-16 text-center border-r border-orange-100">K/P</th>
                  <th className="p-3 w-16 text-center border-r border-orange-100">Kursus</th>
                  <th className="p-3 w-20 text-center border-r border-orange-100">Kontrol</th>
                  <th className="p-3 min-w-[120px] border-r border-orange-100">Kontak</th>
                  <th className="p-3 w-24 text-center border-r border-orange-100">Lap. Guru</th>
                  <th className="p-3 w-16 text-center border-r border-orange-100">HS</th>
                  <th className="p-3 w-16 text-center border-r border-orange-100">JM</th>
                  <th className="p-3 w-16 text-center border-r border-orange-100">SPP</th>
                  <th className="p-3 min-w-[100px] border-r border-orange-100">Buletin Cetak</th>
                  <th className="p-3 min-w-[100px] border-r border-orange-100">Buletin Digital</th>
                  <th className="p-3 min-w-[100px] border-r border-orange-100">Kajian</th>
                  <th className="p-3 w-12 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm text-slate-600">
                {filteredEmployees.map((emp, index) => (
                  <tr key={emp.id} className="hover:bg-blue-50/30 transition-colors group">
                    <td className="p-2 text-center font-medium text-slate-400 border-r border-gray-100">{index + 1}</td>
                    <td className="p-2 border-r border-gray-100"><input type="text" value={emp.nama || ""} onChange={(e) => handleUpdate(emp.id, 'nama', e.target.value)} className="w-full px-2 py-1 bg-transparent focus:bg-white border-transparent focus:border-[#178593] rounded focus:outline-none" /></td>
                    <td className="p-2 text-center border-r border-gray-100"><select value={emp.kp || "K"} onChange={(e) => handleUpdate(emp.id, 'kp', e.target.value)} className={`w-full p-1 border-none font-bold rounded text-center cursor-pointer ${emp.kp === 'K' ? 'bg-blue-100 text-blue-700' : 'bg-pink-100 text-pink-700'}`}>{OPTIONS_KP.map(opt => <option key={opt} value={opt}>{opt}</option>)}</select></td>
                    <td className="p-2 text-center border-r border-gray-100"><SelectCell value={emp.kursus} options={OPTIONS_KURSUS} onChange={(e) => handleUpdate(emp.id, 'kursus', e.target.value)} /></td>
                    <td className="p-2 text-center border-r border-gray-100"><SelectCell value={emp.kontrol} options={OPTIONS_CHECK} onChange={(e) => handleUpdate(emp.id, 'kontrol', e.target.value)} /></td>
                    <td className="p-2 border-r border-gray-100"><input type="text" value={emp.kontak || ""} onChange={(e) => handleUpdate(emp.id, 'kontak', e.target.value)} className="w-full px-2 py-1 bg-transparent focus:bg-white border-transparent focus:border-[#178593] rounded focus:outline-none text-xs" /></td>
                    <td className="p-2 text-center border-r border-gray-100"><SelectCell value={emp.lapGuru} options={OPTIONS_CHECK} onChange={(e) => handleUpdate(emp.id, 'lapGuru', e.target.value)} /></td>
                    <td className="p-2 text-center border-r border-gray-100"><SelectCell value={emp.hs} options={OPTIONS_CHECK} onChange={(e) => handleUpdate(emp.id, 'hs', e.target.value)} /></td>
                    <td className="p-2 text-center border-r border-gray-100"><SelectCell value={emp.jm} options={OPTIONS_CHECK} onChange={(e) => handleUpdate(emp.id, 'jm', e.target.value)} /></td>
                    <td className="p-2 text-center border-r border-gray-100"><SelectCell value={emp.spp} options={OPTIONS_CHECK} onChange={(e) => handleUpdate(emp.id, 'spp', e.target.value)} /></td>
                    <td className="p-2 border-r border-gray-100"><input type="text" value={emp.buletinCetak || ""} onChange={(e) => handleUpdate(emp.id, 'buletinCetak', e.target.value)} className="w-full px-2 py-1 bg-transparent focus:bg-white border-transparent focus:border-[#178593] rounded focus:outline-none text-center" /></td>
                    <td className="p-2 border-r border-gray-100"><input type="text" value={emp.buletinDigital || ""} onChange={(e) => handleUpdate(emp.id, 'buletinDigital', e.target.value)} className="w-full px-2 py-1 bg-transparent focus:bg-white border-transparent focus:border-[#178593] rounded focus:outline-none text-center" /></td>
                    <td className="p-2 border-r border-gray-100"><input type="text" value={emp.kajian || ""} onChange={(e) => handleUpdate(emp.id, 'kajian', e.target.value)} className="w-full px-2 py-1 bg-transparent focus:bg-white border-transparent focus:border-[#178593] rounded focus:outline-none" /></td>
                    <td className="p-2 text-center"><button onClick={() => handleDelete(emp.id)} className="text-gray-300 hover:text-red-500 transition-colors p-1 rounded hover:bg-red-50"><Trash2 size={16} /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;