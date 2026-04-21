import { useRef, useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, Upload, AlertTriangle } from "lucide-react";
import { loadTrips, saveTrips } from "@/lib/storage";
import { toast } from "sonner";
import type { Trip } from "@/types/trip";
import { PageHeader } from "@/components/presentation";

export default function BackupPage() {
  const [count, setCount] = useState(0);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => setCount(loadTrips().length), []);

  const handleExport = () => {
    const trips = loadTrips();
    const blob = new Blob([JSON.stringify(trips, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `opentrip-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Backup diunduh");
  };

  const handleImport = async (file: File) => {
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      if (!Array.isArray(data)) throw new Error("Format tidak valid");
      saveTrips(data as Trip[]);
      setCount(data.length);
      toast.success(`Berhasil impor ${data.length} trip`);
    } catch {
      toast.error("File backup tidak valid");
    }
  };

  const handleClear = () => {
    if (confirm("Hapus SEMUA data trip? Tindakan ini tidak bisa dibatalkan.")) {
      saveTrips([]);
      setCount(0);
      toast.success("Semua data dihapus");
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        eyebrow="Backup lokal"
        title="Kelola data browser"
        description="Export data secara berkala dan import kembali saat pindah perangkat atau setelah membersihkan cache."
      />

      <Card className="rounded-xl shadow-[var(--shadow-soft)]">
        <CardHeader>
          <CardTitle className="text-xl">Backup Data</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-xl border bg-muted/30 p-4">
            <p className="text-sm text-muted-foreground">
            Saat ini tersimpan <span className="font-bold text-foreground">{count} trip</span> di
            browser Anda. Backup berkala agar data aman saat ganti perangkat / clear cache.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Button onClick={handleExport} className="w-full">
              <Download className="h-4 w-4" /> Export Backup (JSON)
            </Button>
            <Button variant="outline" onClick={() => fileRef.current?.click()} className="w-full">
              <Upload className="h-4 w-4" /> Import Backup
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json"
              hidden
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleImport(f);
                e.target.value = "";
              }}
            />
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-xl border-destructive/30 shadow-[var(--shadow-soft)]">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl text-destructive">
            <AlertTriangle className="h-5 w-5" /> Zona Bahaya
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-3">
            Hapus semua data trip secara permanen.
          </p>
          <Button variant="destructive" onClick={handleClear}>
            Hapus Semua Data
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
